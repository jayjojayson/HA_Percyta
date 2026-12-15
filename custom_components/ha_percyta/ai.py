"""KI-Anbindung von HA Percyta: eine eigene LLM-Schnittstelle für Home Assistant.

Wählbar in einem KI-Assistenten (OpenAI, Anthropic, Google, Ollama …) oder im MCP-Server von Home
Assistant. Was die KI darf, entscheidet der Nutzer im Panel unter „KI-Zugriff“:

* Hauptschalter – standardmäßig AUS (dann gibt es keine Werkzeuge).
* Nur lesen – Standard. Änderungen (Scan starten, Befund-Status, Integration neu laden …) erst,
  wenn „Änderungen erlauben“ eingeschaltet ist.
* Jedes Werkzeug lässt sich einzeln abschalten.

Fest eingebaut (unabhängig von den Einstellungen):

* Nur angemeldete Administratoren (die Schnittstelle verlangt einen Admin; jedes Werkzeug prüft
  es bei jedem Aufruf erneut). Damit nie über Sprachassistenten ohne Benutzer.
* Secrets, API-Keys, Token-Werte und IP-Adressen gibt kein Werkzeug heraus – nur Anzahlen.
* Löschen/Entfernen gibt es über die KI nicht.
* Jeder Aufruf steht im Protokoll von HA Percyta.

Benötigt Home Assistant 2026.11 oder neuer (``ToolResult``, ``ToolAnnotations``, Admin-APIs, probatio).
"""

from __future__ import annotations

import json
import logging
import re
import sys
from collections.abc import Mapping
from datetime import datetime, timezone
from typing import Any

from homeassistant.core import HomeAssistant, callback

from .care import care_summary
from .const import DOMAIN, VERSION

_LOGGER = logging.getLogger(__name__)

try:  # Home Assistant 2026.11+ (Admin-API, ToolResult/ToolAnnotations, probatio-Schemas)
    import probatio as pb
    from homeassistant.helpers import llm

    AI_SUPPORTED = all(hasattr(llm, n) for n in ("ToolResult", "ToolAnnotations", "API", "APIInstance", "Tool")) \
        and hasattr(llm.API, "requires_admin")
except Exception:  # noqa: BLE001
    pb = None
    llm = None
    AI_SUPPORTED = False

API_ID = "ha_percyta"
API_NAME = "HA Percyta"
SETTINGS_KEY = "_settings"
MAX_TEXT = 300

# Kurzbeschreibung je Befund-Art (für das Modell; die Texte im Panel bleiben zweisprachig dort).
FINDING_HINTS: dict[str, str] = {
    "broken_reference": "Automation/script/scene references an entity that does not exist.",
    "integration_not_loaded": "An integration is set up but not running (setup error/retry).",
    "unavailable_entities": "Entities that are unavailable (devices offline or removed).",
    "orphaned_entities": "Entities left behind by an integration that no longer provides them.",
    "unused_automation": "Automation that has not run for a long time.",
    "unused_script": "Script that has not run for a long time.",
    "automation_invalid": "Automation/script with an invalid configuration.",
    "automation_errors": "Automation/script whose last runs ended with errors.",
    "automation_skipped": "Automation whose runs were skipped or aborted.",
    "automation_refs": "Automation/script references something that is missing.",
    "automations_off": "Automations that are switched off.",
    "db_orphans": "Database rows of entities that no longer exist.",
    "orphaned_devices": "Devices without entities or without an integration.",
    "stale_token": "Long-lived access token unused for a long time.",
    "high_risk_integration": "Integration with high-risk access (system, camera, GPS, cloud).",
    "privileged_app": "App (add-on) with privileged access to the host.",
    "backup_old": "Last backup is old.",
    "backup_missing": "No backup found.",
    "disk_high": "Disk is almost full.",
    "db_hotspot": "Entities that write a large share of the database.",
    "updates_available": "Updates are available.",
    "dashboard_refs": "Dashboards reference entities/devices/areas that do not exist.",
    "dashboard_resources": "Dashboard resources that are duplicated or missing.",
    "energy_refs": "Energy dashboard references entities that do not exist.",
    "area_sensor_refs": "Area settings reference sensors that do not exist.",
    "empty_areas": "Areas without devices or entities.",
    "empty_floors": "Floors without areas.",
    "unused_labels": "Labels that are not used anywhere.",
    "unused_blueprints": "Blueprints no automation or script uses.",
    "public_www_files": "Files in /config/www – reachable without login under /local/.",
    "low_batteries": "Battery-powered devices with low battery.",
    "dashboard_icons": "Dashboards use icons the frontend does not have.",
    "missing_icon_libs": "Dashboards or entities use icons of an icon library (e.g. installed via HACS) that is not installed (anymore).",
    "dashboard_themes": "Dashboards use themes that do not exist.",
    "dashboard_navigation": "Dashboard links to views that do not exist.",
    "removed_users": "Dashboards or automations reference users that no longer exist.",
}

# Werkzeug-Gruppen (für die Seite „KI-Zugriff“).
GROUPS = ("care", "findings", "search", "system", "security", "people", "log", "changes")


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _short(value: Any, n: int = MAX_TEXT) -> str:
    s = str(value if value is not None else "")
    return s if len(s) <= n else s[: n - 1] + "…"


def _data(hass: HomeAssistant) -> dict[str, Any] | None:
    from .panel_setup import _get_coordinator  # noqa: PLC0415 – vermeidet Import-Kreis

    coordinator = _get_coordinator(hass)
    data = getattr(coordinator, "data", None) if coordinator is not None else None
    return data if isinstance(data, dict) else None


def get_settings(hass: HomeAssistant):
    return hass.data.get(DOMAIN, {}).get(SETTINGS_KEY)


# ---------------------------------------------------------------------- #
# Werkzeuge
# ---------------------------------------------------------------------- #
class _Spec:
    """Beschreibung eines Werkzeugs (Name, Gruppe, ändert?, Parameter, Ausführung)."""

    def __init__(self, name: str, group: str, description: str, run, *, params: dict | None = None,
                 changes: bool = False, destructive: bool = False, idempotent: bool = True) -> None:
        self.name = name
        self.group = group
        self.description = description
        self.run = run
        self.params = params or {}
        self.changes = changes
        self.destructive = destructive
        self.idempotent = idempotent


def _paging(default: int = 25, maximum: int = 100) -> dict:
    return {
        pb.Optional("limit", description=f"Maximum entries (default {default}, max {maximum}).", default=default):
            pb.All(pb.Coerce(int), pb.Range(min=1, max=maximum)),
        pb.Optional("offset", description="Skip this many entries first (to read on).", default=0):
            pb.All(pb.Coerce(int), pb.Range(min=0, max=10000)),
    }


def _page(items: list[Any], args: dict[str, Any]) -> dict[str, Any]:
    limit, offset = int(args.get("limit", 25)), int(args.get("offset", 0))
    part = items[offset: offset + limit]
    out: dict[str, Any] = {"total": len(items), "offset": offset, "returned": len(part)}
    if offset + limit < len(items):
        out["next_offset"] = offset + limit
    return out | {"items": part}


def _no_data() -> dict[str, Any]:
    return {"error": "no_scan", "message": "HA Percyta has no scan yet. Try again in a minute or start a scan."}


# --- lesend ------------------------------------------------------------- #
async def _t_care(hass: HomeAssistant, args: dict[str, Any], _user) -> dict[str, Any]:
    d = _data(hass)
    if d is None:
        return _no_data()
    s = care_summary(hass, d, full=True)
    tiles = [{"key": t["key"], "count": t["n"], "open_task": t["todo"], "counts_towards_score": not (t["info"] or t["noTodo"])}
             for t in s.get("items", []) if not t["info"]]
    return {
        "maintenance_need_percent": s["score"],
        "meaning": "0 % = nothing to do; higher = more maintenance needed.",
        "level": s["level"],
        "open_tasks": s["todo"],
        "progress": f"{s['done']} of {s['total']} areas clean",
        "biggest_gain": s.get("top"),
        "areas": [p for p in s.get("parts", []) if p.get("pts")],
        "tiles": tiles,
        "scan_time": d.get("generated_at"),
        "panel": "/ha_percyta_report#care",
    }


def _finding_row(f: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": f.get("id"), "type": f.get("type"), "about": FINDING_HINTS.get(str(f.get("type")), ""),
        "category": f.get("category"), "severity": f.get("severity"), "status": f.get("status"),
        "subject": _short(f.get("subject"), 120), "subject_ref": f.get("subject_ref"),
        "objects": f.get("items_total", 0), "areas": f.get("areas") or [], "first_seen": f.get("first_seen"),
    }


async def _t_findings(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    rows = []
    for f in d.get("findings") or []:
        if args.get("status", "open") != "all" and f.get("status") != args.get("status", "open"):
            continue
        if args.get("category") and f.get("category") != args["category"]:
            continue
        if args.get("severity") and f.get("severity") != args["severity"]:
            continue
        if args.get("type") and f.get("type") != args["type"]:
            continue
        rows.append(_finding_row(f))
    return _page(rows, args)


async def _t_finding_detail(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    f = next((x for x in d.get("findings") or [] if x.get("id") == args["finding_id"]), None)
    if f is None:
        return {"error": "not_found", "message": "No finding with this id in the last scan."}
    items = [{"name": _short(i.get("name"), 120), "ref": i.get("ref"), "kind": i.get("kind"),
              "issue": _short(i.get("issue"), 160) if i.get("issue") else None, "area": i.get("area")}
             for i in (f.get("items") or [])]
    return _finding_row(f) | {"params": {k: v for k, v in (f.get("params") or {}).items() if isinstance(v, (str, int, float, bool))},
                              "link": f.get("link"), "items": items[:100], "items_shown": min(len(items), 100)}


def _match(q: str, *values: Any) -> bool:
    return any(q in str(v).lower() for v in values if v)


async def _t_search(hass, args, _user):
    d = _data(hass) or {}
    q = str(args["query"]).strip().lower()
    hits: list[dict[str, Any]] = []
    for i in d.get("integrations") or []:
        if _match(q, i.get("domain"), i.get("title")):
            hits.append({"kind": "integration", "name": i.get("title"), "id": i.get("domain"), "state": i.get("state"),
                         "risk": (i.get("analysis") or {}).get("risk_level")})
    for a in d.get("addons") or []:
        if _match(q, a.get("name"), a.get("slug")):
            hits.append({"kind": "app", "name": a.get("name"), "id": a.get("slug"), "state": a.get("state"),
                         "risk": (a.get("analysis") or {}).get("risk_level")})
    for f in d.get("findings") or []:
        names = [it.get("name") for it in f.get("items") or []] + [it.get("ref") for it in f.get("items") or []]
        if _match(q, f.get("subject"), f.get("subject_ref"), *names):
            hits.append({"kind": "finding", "name": _short(f.get("subject"), 120), "id": f.get("id"), "type": f.get("type"),
                         "status": f.get("status"), "severity": f.get("severity")})
    for c in d.get("custom_cards") or []:
        if _match(q, *(str(v) for v in c.values() if isinstance(v, str))):
            hits.append({"kind": "custom_card", "name": c.get("name") or c.get("file") or c.get("url")})
    for b in d.get("blueprints") or []:
        if _match(q, b.get("name"), b.get("path")):
            hits.append({"kind": "blueprint", "name": b.get("name"), "id": b.get("path")})
    for h in (d.get("hacs") or {}).get("items") or []:
        if _match(q, h.get("name"), h.get("full_name"), h.get("domain")):
            hits.append({"kind": "marketplace", "name": h.get("name"), "id": h.get("full_name"), "category": h.get("category"),
                         "used": h.get("used")})
    n = 0
    for st in hass.states.async_all():
        if n >= 200:
            break
        if _match(q, st.entity_id, st.attributes.get("friendly_name")):
            hits.append({"kind": "entity", "name": st.attributes.get("friendly_name") or st.entity_id, "id": st.entity_id,
                         "state": _short(st.state, 60)})
            n += 1
    return _page(hits, args)


async def _dashboard_texts(hass: HomeAssistant) -> list[tuple[str, str, str]]:
    out: list[tuple[str, str, str]] = []
    lovelace = hass.data.get("lovelace")
    dashboards = getattr(lovelace, "dashboards", None)
    if dashboards is None and isinstance(lovelace, dict):
        dashboards = lovelace.get("dashboards")
    if not isinstance(dashboards, Mapping):
        return out
    for key, dash in list(dashboards.items()):
        try:
            cfg = await dash.async_load(False)
        except Exception:  # noqa: BLE001
            continue
        if not isinstance(cfg, Mapping):
            continue
        url_path = getattr(dash, "url_path", None) or key or "lovelace"
        meta = getattr(dash, "config", None) or {}
        title = (meta.get("title") if isinstance(meta, Mapping) else None) or cfg.get("title") or url_path
        try:
            out.append((str(url_path), str(title), json.dumps(cfg, default=str)))
        except Exception:  # noqa: BLE001
            continue
    return out


async def _t_where_used(hass, args, _user):
    from .findings import _config_objects, _object_link  # noqa: PLC0415

    ref = str(args["ref"]).strip()
    rx = re.compile(r"(?<![a-z0-9_.])" + re.escape(ref) + r"(?![a-z0-9_])")
    used: list[dict[str, Any]] = []
    for kind, ent in _config_objects(hass):
        cfg = getattr(ent, "raw_config", None)
        if not isinstance(cfg, Mapping):
            continue
        try:
            text = json.dumps(cfg, default=str)
        except Exception:  # noqa: BLE001
            continue
        if rx.search(text):
            used.append({"kind": kind, "name": getattr(ent, "name", None) or getattr(ent, "entity_id", ""),
                         "id": getattr(ent, "entity_id", None), "link": _object_link(kind, ent)})
    for st in hass.states.async_all(("scene", "group")):
        members = st.attributes.get("entity_id") or []
        if isinstance(members, (list, tuple)) and ref in members:
            used.append({"kind": st.domain, "name": st.attributes.get("friendly_name") or st.entity_id, "id": st.entity_id})
    for url_path, title, text in await _dashboard_texts(hass):
        if rx.search(text):
            used.append({"kind": "dashboard", "name": title, "id": url_path, "link": f"/{url_path}"})
    d = _data(hass) or {}
    for f in d.get("findings") or []:
        if f.get("subject_ref") == ref or any(i.get("ref") == ref for i in f.get("items") or []):
            used.append({"kind": "percyta_finding", "name": _short(f.get("subject"), 120), "id": f.get("id"), "type": f.get("type")})
    return {"ref": ref, "used_by": used, "count": len(used),
            "note": "Automations, scripts, scenes, groups and dashboards; YAML packages not loaded as entities are not included."}


async def _t_integrations(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    rows = []
    for i in d.get("integrations") or []:
        a = i.get("analysis") or {}
        if args.get("risk") and a.get("risk_level") != args["risk"]:
            continue
        if args.get("custom_only") and not i.get("is_custom"):
            continue
        if args.get("query") and not _match(str(args["query"]).lower(), i.get("domain"), i.get("title")):
            continue
        rows.append({
            "domain": i.get("domain"), "title": i.get("title"), "state": i.get("state"), "custom": bool(i.get("is_custom")),
            "risk": a.get("risk_level"), "risk_set_by_user": bool(a.get("risk_overridden")),
            "access": [_short(x, 80) for x in a.get("system_access") or []], "data_flow": a.get("data_flow") or [],
            "external_access": bool(a.get("has_external_access")), "camera": bool(a.get("has_camera")), "gps": bool(a.get("has_gps")),
            # Nie die Secrets selbst – nur, ob/wie viele es gibt.
            "stored_secrets": len(a.get("secrets") or []),
            "entities": i.get("entity_count"), "devices": i.get("device_count"),
        })
    order = {"high": 0, "medium": 1, "low": 2}
    rows.sort(key=lambda r: (order.get(str(r["risk"]), 3), str(r["title"]).lower()))
    return _page(rows, args)


async def _t_apps(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    rows = []
    for a in d.get("addons") or []:
        an = a.get("analysis") or {}
        st = a.get("stats") or {}
        rows.append({"name": a.get("name"), "slug": a.get("slug"), "version": a.get("version"), "state": a.get("state"),
                     "risk": an.get("risk_level"), "access": [_short(x, 80) for x in an.get("system_access") or []],
                     "full_access": bool(an.get("full_access")), "host_network": bool(an.get("host_network")),
                     "cpu_percent": st.get("cpu_percent"), "memory_percent": st.get("memory_percent"),
                     "data_bytes": a.get("size_bytes")})
    return _page(rows, args)


async def _t_storage(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    sysd = d.get("system") or {}
    storage = sysd.get("storage") or {}
    db = d.get("database") or {}
    return {
        "disk": {k: (sysd.get("disk") or {}).get(k) for k in ("total", "used", "free", "percent")},
        "ram_percent": (sysd.get("ram") or {}).get("percent"), "cpu_percent": (sysd.get("cpu") or {}).get("percent"),
        "largest_folders": [{"name": x.get("name"), "bytes": x.get("bytes")} for x in (storage.get("breakdown") or [])[:15]],
        "custom_integrations": [{"domain": x.get("domain"), "bytes": x.get("bytes")} for x in (storage.get("custom_integrations") or [])[:20]],
        "database": {
            "engine": db.get("engine"), "states_rows": db.get("states_total"), "statistics_long_rows": db.get("statistics_long_total"),
            "statistics_short_rows": db.get("statistics_short_total"),
            "top_entities_by_rows": (db.get("states_top") or [])[: int(args.get("top", 10))],
            "orphaned_entities": db.get("orphans_total"), "orphaned_rows": db.get("orphans_rows"),
        },
        "build_files": [{"name": b.get("name"), "bytes": b.get("data_bytes")} for b in d.get("build_envs") or []],
        "backup": {"last": (d.get("backup") or {}).get("date"), "size": (d.get("backup") or {}).get("size")},
    }


async def _t_unused(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    types = ("orphaned_entities", "orphaned_devices", "unused_automation", "unused_script", "unused_blueprints",
             "unused_labels", "empty_areas", "empty_floors", "db_orphans")
    found = [_finding_row(f) for f in d.get("findings") or [] if f.get("type") in types and f.get("status") == "open"]
    hacs = d.get("hacs") or {}
    market = [{"name": h.get("name"), "repository": h.get("full_name"), "category": h.get("category"), "reason": h.get("reason")}
              for h in hacs.get("items") or [] if h.get("used") is False]
    return {"findings": found, "unused_from_marketplace": market,
            "note": "Use percyta_finding_detail with a finding id to see the objects."}


async def _t_users_tokens(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    users = [{"name": u.get("name"), "owner": bool(u.get("is_owner")), "active": bool(u.get("is_active")),
              "admin": "system-admin" in (u.get("groups") or []), "local_only": bool(u.get("local_only"))}
             for u in d.get("users") or [] if not u.get("system_generated")]
    # Ohne Token-Werte, IDs und IP-Adressen.
    tokens = [{"user": t.get("user"), "client": _short(t.get("client_name"), 80), "long_lived": bool(t.get("is_long_lived")),
               "never_used": bool(t.get("never_used")), "days_since_used": t.get("days_since_used"), "stale": bool(t.get("stale"))}
              for t in d.get("tokens") or [] if t.get("is_long_lived")]
    return {"users": users, "long_lived_tokens": tokens}


async def _t_errors(hass, args, _user):
    d = _data(hass)
    if d is None:
        return _no_data()
    rows = [{"level": e.get("level"), "logger": e.get("name"), "message": _short(e.get("message"), 240), "count": e.get("count"),
             "last": e.get("timestamp"), "acknowledged": bool(e.get("acked"))} for e in d.get("errors") or []]
    return _page(rows, args)


async def _t_actions(hass, args, _user):
    from .panel_setup import _get_tools  # noqa: PLC0415

    tools = _get_tools(hass)
    entries = list(reversed(getattr(tools, "audit", []) or [])) if tools is not None else []
    rows = [{"at": e.get("at"), "user": e.get("user"), "action": e.get("action"), "ok": e.get("ok"),
             "target": _short(e.get("target"), 120) if e.get("target") else None} for e in entries]
    return _page(rows, args)


async def _t_scan_info(hass, args, _user):
    from .panel_setup import _get_coordinator  # noqa: PLC0415

    coordinator = _get_coordinator(hass)
    d = _data(hass) or {}
    status = coordinator.scan_status() if coordinator is not None and hasattr(coordinator, "scan_status") else {}
    return {"last_scan": d.get("generated_at"), "running": bool(status.get("running")), "auto_scan": d.get("auto_enabled"),
            "interval": d.get("auto_interval"), "version": VERSION}


# --- ändernd (nur mit „Änderungen erlauben“) ------------------------------ #
async def _t_start_scan(hass, args, _user):
    from .panel_setup import _get_coordinator  # noqa: PLC0415

    coordinator = _get_coordinator(hass)
    if coordinator is None:
        return {"error": "not_ready"}
    if getattr(coordinator, "scanning", False):
        return {"ok": True, "message": "A scan is already running."}
    hass.async_create_task(coordinator.async_request_refresh())
    return {"ok": True, "message": "Scan started. Results are ready in about a minute."}


async def _t_finding_status(hass, args, _user):
    from .panel_setup import _get_coordinator  # noqa: PLC0415

    coordinator = _get_coordinator(hass)
    if coordinator is None:
        return {"error": "not_ready"}
    d = _data(hass) or {}
    ids = [i for i in args["finding_ids"] if any(f.get("id") == i for f in d.get("findings") or [])]
    if not ids:
        return {"error": "not_found", "message": "None of these finding ids exists in the last scan."}
    await coordinator.async_set_finding_state(ids, args["status"], args.get("days"), "KI")
    return {"ok": True, "changed": ids, "status": args["status"]}


async def _t_reload_integration(hass, args, _user):
    entry = hass.config_entries.async_get_entry(args["entry_id"])
    if entry is None:
        return {"error": "not_found", "message": "No integration entry with this id."}
    if entry.domain == DOMAIN:
        return {"error": "not_allowed", "message": "HA Percyta does not reload itself."}
    ok = await hass.config_entries.async_reload(entry.entry_id)
    return {"ok": bool(ok), "integration": entry.domain, "title": entry.title, "state": str(getattr(entry.state, "value", entry.state))}


async def _t_disable_entities(hass, args, _user):
    from homeassistant.helpers import entity_registry as er  # noqa: PLC0415

    reg = er.async_get(hass)
    done, skipped = [], []
    for eid in args["entity_ids"]:
        e = reg.async_get(eid)
        if e is None or e.disabled_by is not None or e.platform == DOMAIN:
            skipped.append(eid)
            continue
        reg.async_update_entity(eid, disabled_by=er.RegistryEntryDisabler.USER)
        done.append(eid)
    return {"ok": True, "disabled": done, "skipped": skipped,
            "note": "Disabled entities can be enabled again in Settings → Entities."}


async def _t_tts_clear(hass, args, _user):
    if not hass.services.has_service("tts", "clear_cache"):
        return {"error": "tts_unavailable"}
    await hass.services.async_call("tts", "clear_cache", {}, blocking=True)
    return {"ok": True}


def _specs() -> list[_Spec]:
    if pb is None:
        return []
    cat = pb.In(["security", "integrity", "orphans", "storage", "config", "automations"])
    sev = pb.In(["high", "medium", "low", "info"])
    status = pb.In(["open", "known", "snoozed", "hidden", "all"])
    eid = pb.All(str, pb.Match(r"^[a-z0-9_]+\.[a-z0-9_]+$"))
    return [
        _Spec("percyta_care_status", "care",
              "HA Percyta maintenance status of this Home Assistant: maintenance need in percent (0 = all fine), level, open "
              "tasks, what would help most, and the areas behind the value. Start here for 'is my home OK?'.", _t_care),
        _Spec("percyta_findings", "findings",
              "List HA Percyta findings (things worth a look: broken references, unavailable entities, failing integrations, "
              "risky access, unused items …). Filter by status/category/severity/type.", _t_findings,
              params={pb.Optional("status", description="open (default), known, snoozed, hidden or all", default="open"): status,
                      pb.Optional("category"): cat, pb.Optional("severity"): sev,
                      pb.Optional("type", description="Finding type, e.g. unavailable_entities"): pb.All(str, pb.Length(max=60)),
                      **_paging()}),
        _Spec("percyta_finding_detail", "findings", "Details and affected objects of one HA Percyta finding.", _t_finding_detail,
              params={pb.Required("finding_id", description="Id from percyta_findings"): pb.All(str, pb.Length(min=3, max=200))}),
        _Spec("percyta_search", "search",
              "Search across HA Percyta's view of this home: integrations, apps, findings, custom cards, blueprints, "
              "Marketplace items and entities.", _t_search,
              params={pb.Required("query", description="Search text"): pb.All(str, pb.Length(min=2, max=100)), **_paging(30)}),
        _Spec("percyta_where_used", "search",
              "Where is an entity (or other id) used? Lists automations, scripts, scenes, groups, dashboards and HA Percyta "
              "findings that reference it – useful before renaming or removing something.", _t_where_used,
              params={pb.Required("ref", description="entity_id or other id, e.g. light.kitchen"): pb.All(str, pb.Length(min=3, max=255))}),
        _Spec("percyta_integrations", "security",
              "Installed integrations with HA Percyta's risk rating and what they can access (system, camera, GPS, cloud). "
              "Never returns stored secrets – only how many there are.", _t_integrations,
              params={pb.Optional("risk"): pb.In(["high", "medium", "low"]), pb.Optional("custom_only", default=False): bool,
                      pb.Optional("query"): pb.All(str, pb.Length(max=60)), **_paging(30)}),
        _Spec("percyta_apps", "security", "Installed apps (add-ons) with risk rating, access, CPU/RAM and data size.", _t_apps,
              params=_paging(30)),
        _Spec("percyta_storage", "system",
              "Disk, RAM/CPU, largest folders, database size and the entities that write the most, build files and last backup.",
              _t_storage, params={pb.Optional("top", default=10): pb.All(pb.Coerce(int), pb.Range(min=1, max=30))}),
        _Spec("percyta_unused", "findings",
              "Leftovers: orphaned entities/devices, unused automations/scripts/blueprints/labels, empty areas, database orphans "
              "and unused Marketplace (HACS) integrations and cards.", _t_unused),
        _Spec("percyta_users_tokens", "people",
              "Users (name, admin, active, local only) and long-lived access tokens (client, last use, stale). "
              "Never returns token values, ids or IP addresses.", _t_users_tokens),
        _Spec("percyta_log_errors", "log", "Important errors and warnings from the Home Assistant log, as collected by HA Percyta.",
              _t_errors, params=_paging(20)),
        _Spec("percyta_recent_actions", "log", "What was changed with HA Percyta recently (its own action log).", _t_actions,
              params=_paging(20)),
        _Spec("percyta_scan_info", "care", "When HA Percyta last scanned, whether a scan runs, auto-scan settings.", _t_scan_info),
        # --- ändernd ---
        _Spec("percyta_start_scan", "changes", "Start a new HA Percyta scan (also when the person says 'run a scan in Percyta' or 'let Percyta scan'). The result is ready after about a minute; then use percyta_care_status or percyta_scan_info.", _t_start_scan, changes=True),
        _Spec("percyta_set_finding_status", "changes",
              "Mark HA Percyta findings as open, known, snoozed (for some days) or hidden. Only changes HA Percyta's own list.",
              _t_finding_status, changes=True,
              params={pb.Required("finding_ids"): pb.All([pb.All(str, pb.Length(min=3, max=200))], pb.Length(min=1, max=50)),
                      pb.Required("status"): pb.In(["open", "known", "snoozed", "hidden"]),
                      pb.Optional("days", description="Only for snoozed"): pb.All(pb.Coerce(int), pb.Range(min=1, max=365))}),
        _Spec("percyta_reload_integration", "changes", "Reload one integration entry (e.g. one that failed to set up).",
              _t_reload_integration, changes=True,
              params={pb.Required("entry_id", description="Config entry id (from Home Assistant)"): pb.All(str, pb.Length(min=5, max=64))}),
        _Spec("percyta_disable_entities", "changes",
              "Disable entities (they can be enabled again in Settings → Entities). Nothing is deleted.", _t_disable_entities,
              changes=True, params={pb.Required("entity_ids"): pb.All([eid], pb.Length(min=1, max=50))}),
        _Spec("percyta_clear_tts_cache", "changes", "Clear the text-to-speech cache (tts.clear_cache).", _t_tts_clear,
              changes=True, destructive=True),
    ]


TOOL_SPECS: list[_Spec] = []


def tool_catalog() -> list[dict[str, Any]]:
    """Für die Seite „KI-Zugriff“: alle Werkzeuge mit Gruppe und Art."""
    return [{"name": s.name, "group": s.group, "kind": ("removes" if s.destructive else "changes") if s.changes else "looks"}
            for s in TOOL_SPECS]


def why_off(hass: HomeAssistant, spec: _Spec) -> str | None:
    settings = get_settings(hass)
    ai = settings.ai if settings is not None else {"enabled": False}
    if not ai.get("enabled"):
        return "AI access is switched off in HA Percyta (Settings → AI access)."
    if spec.name in (ai.get("tools_off") or []):
        return "This tool is switched off in HA Percyta's AI access settings."
    if spec.changes and not ai.get("allow_changes"):
        return "HA Percyta only lets AI agents look, not change anything. The person can allow changes in HA Percyta."
    return None


if AI_SUPPORTED:

    class PercytaTool(llm.Tool):  # type: ignore[misc]
        """Ein Werkzeug von HA Percyta (prüft bei jedem Aufruf Admin + Einstellungen)."""

        integration = DOMAIN

        def __init__(self, spec: _Spec) -> None:
            self.spec = spec
            self.name = spec.name
            self.description = spec.description
            self.parameters = pb.Schema(spec.params)
            self.annotations = llm.ToolAnnotations(
                read_only=not spec.changes, destructive=spec.destructive, idempotent=spec.idempotent, open_world=False)

        async def async_call(self, hass, tool_input, llm_context):
            user_id = llm_context.context.user_id if llm_context.context else None
            user = await hass.auth.async_get_user(user_id) if user_id else None
            if user is None or not user.is_admin:
                # Abgewiesene Zugriffe stehen im Protokoll (sicherheitsrelevant).
                await _audit(hass, user, self.spec, False, {"type": "not_allowed"})
                return llm.ToolResult({"error": "not_allowed", "message": "HA Percyta's tools are for signed-in administrators only."}, True)
            if (reason := why_off(hass, self.spec)) is not None:
                await _audit(hass, user, self.spec, False, {"type": "switched_off"})
                return llm.ToolResult({"error": "switched_off", "message": reason}, True)
            try:
                args = self.parameters(tool_input.tool_args or {})
            except Exception as err:  # noqa: BLE001
                return llm.ToolResult({"error": "invalid_arguments", "message": _short(err, 200)}, True)
            ok, result = True, None
            try:
                result = await self.spec.run(hass, args, user)
                ok = not (isinstance(result, dict) and result.get("error"))
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("HA Percyta: KI-Werkzeug %s fehlgeschlagen: %s", self.name, err)
                ok, result = False, {"error": "failed", "message": _short(err, 200)}
            await _audit(hass, user, self.spec, ok, args)
            return llm.ToolResult(result if isinstance(result, dict) else {"result": result}, not ok)

    class PercytaAPI(llm.API):  # type: ignore[misc]
        """HA Percytas eigene Schnittstelle für KI-Assistenten (nur Admins)."""

        async def async_get_api_instance(self, llm_context):
            tools = [PercytaTool(s) for s in TOOL_SPECS if why_off(self.hass, s) is None]
            if tools:
                prompt = ("HA Percyta (the person may just say \"Percyta\") is a Home Assistant integration that checks "
                          "permissions, privacy, data and maintenance of this home. When the person mentions Percyta or HA Percyta, "
                          "use its percyta_* tools – never Home Assistant actions of the ha_percyta domain. Use its percyta_* tools for questions about what needs care, findings, where something "
                          "is used, risky integrations/apps, storage/database and leftovers. Start with percyta_care_status.")
                if not any(t.spec.changes for t in tools):
                    prompt += " The person allowed HA Percyta's tools only to look, not to change anything."
            else:
                prompt = "HA Percyta's AI access is switched off. The person can switch it on in HA Percyta (Settings → AI access)."
            return llm.APIInstance(api=self, api_prompt=prompt, llm_context=llm_context, tools=tools)


async def _audit(hass: HomeAssistant, user, spec: _Spec, ok: bool, args: dict[str, Any]) -> None:
    from .panel_setup import _get_tools  # noqa: PLC0415

    tools = _get_tools(hass)
    if tools is None:
        return
    target = None
    for key in ("query", "ref", "finding_id", "entry_id", "type", "category"):
        if args.get(key):
            target = _short(args[key], 80)
            break
    if target is None and args.get("finding_ids"):
        target = ", ".join(map(str, args["finding_ids"][:5]))
    if target is None and args.get("entity_ids"):
        target = ", ".join(map(str, args["entity_ids"][:5]))
    try:
        await tools.async_log(getattr(user, "name", None) or getattr(user, "id", None), "ai_tool", ok,
                              tool=spec.name, target=spec.name + (" · " + target if target else ""),
                              changes=spec.changes or None)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("KI-Aufruf nicht protokollierbar: %s", err)


# ---------------------------------------------------------------------- #
# Sperre für Dienste/Entitäten von HA Percyta, wenn eine KI sie aufruft
# ---------------------------------------------------------------------- #
# Home Assistant hat eigene KI-Werkzeuge (z. B. „Home Assistant“ mit call_action, Assist mit
# Intents, Skript-Werkzeuge). Damit könnte eine KI ha_percyta.scan, ha_percyta.export, den Scan-Knopf
# oder die Intervall-Auswahl auch an der Schnittstelle „HA Percyta“ vorbei aufrufen. Solche Aufrufe
# kommen immer aus dem async_call eines llm.Tool bzw. llm.APIInstance (blocking, in derselben
# Aufrufkette) – das prüfen wir hier und wenden dieselben Einstellungen an wie für die eigenen Werkzeuge.
def _ai_caller_types() -> tuple[type, ...]:
    try:
        from homeassistant.helpers import llm as _llm  # noqa: PLC0415
    except Exception:  # noqa: BLE001
        return ()
    return tuple(t for t in (getattr(_llm, "Tool", None), getattr(_llm, "APIInstance", None)) if isinstance(t, type))


def called_by_ai() -> bool:
    """True, wenn der laufende Aufruf aus einem KI-Werkzeug von Home Assistant kommt (MCP, Assist, call_action …)."""
    types = _ai_caller_types()
    if not types:
        return False
    try:
        frame = sys._getframe(1)  # noqa: SLF001
    except Exception:  # noqa: BLE001
        return False
    for _ in range(400):
        if frame is None:
            break
        try:
            obj = frame.f_locals.get("self")
        except Exception:  # noqa: BLE001
            obj = None
        if obj is not None and isinstance(obj, types):
            return True
        frame = frame.f_back
    return False


def ai_block_reason(hass: HomeAssistant, what: str) -> str | None:
    """Grund, warum eine KI diesen Weg nicht nutzen darf – oder None.

    what: "scan" (Dienst ha_percyta.scan / Scan-Knopf), "export" (Bericht), "interval" (Auswahl Scan-Intervall).
    """
    settings = get_settings(hass)
    ai = settings.ai if settings is not None else {"enabled": False}
    if what == "export":
        return ("HA Percyta gives its report to AI agents only through its own percyta_* tools "
                "(no secrets, tokens or IP addresses). Use those instead.")
    if not ai.get("enabled"):
        return "AI access is switched off in HA Percyta (Settings → AI access)."
    if not ai.get("allow_changes"):
        return ("HA Percyta only lets AI agents look, not change anything – this also applies to its actions, "
                "button and select. The person can allow changes in HA Percyta.")
    if what == "scan" and "percyta_start_scan" in (ai.get("tools_off") or []):
        return "Starting a scan is switched off in HA Percyta's AI access settings."
    if what == "interval":
        return "The scan interval can only be changed by the person in HA Percyta, not by an AI agent."
    return None


async def async_guard_ai(hass: HomeAssistant, context: Any, what: str, label: str) -> None:
    """Wirft HomeAssistantError, wenn eine KI diesen Weg nicht nutzen darf (abgewiesene Versuche ins Protokoll)."""
    if not called_by_ai():
        return
    reason = ai_block_reason(hass, what)
    if reason is None:
        return
    from homeassistant.exceptions import HomeAssistantError  # noqa: PLC0415

    from .panel_setup import _get_tools  # noqa: PLC0415

    user = None
    try:
        user_id = getattr(context, "user_id", None)
        user = await hass.auth.async_get_user(user_id) if user_id else None
    except Exception:  # noqa: BLE001
        user = None
    tools = _get_tools(hass)
    if tools is not None:
        try:
            await tools.async_log(getattr(user, "name", None) or getattr(user, "id", None), "ai_tool", False,
                                  tool=label, target=label + " · not_allowed", changes=(what != "export") or None)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("KI-Aufruf nicht protokollierbar: %s", err)
    _LOGGER.info("HA Percyta: KI-Aufruf von %s abgewiesen", label)
    raise HomeAssistantError(reason)


@callback
def async_setup_ai(hass: HomeAssistant):
    """KI-Schnittstelle anmelden (nur ab HA 2026.11). Gibt die Abmeldung zurück (oder None)."""
    if not AI_SUPPORTED:
        _LOGGER.debug("KI-Anbindung braucht Home Assistant 2026.11 oder neuer")
        return None
    if not TOOL_SPECS:
        TOOL_SPECS.extend(_specs())
    try:
        return llm.async_register_api(hass, PercytaAPI(hass=hass, id=API_ID, name=API_NAME, requires_admin=True))
    except Exception as err:  # noqa: BLE001 – z. B. schon angemeldet
        _LOGGER.debug("KI-Schnittstelle nicht anmeldbar: %s", err)
        return None
