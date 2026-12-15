"""Pflegebedarf im Backend (für Sensor, Dashboard-Card und KI-Werkzeuge).

Rechnet genau wie das Panel (``_careItems``/``_careScore``): 0 % = alles in Ordnung, jeder
Bereich wird im Verhältnis zur Größe der Installation bewertet und mit einem festen Gewicht
gezählt. Alles hier ist lesend.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

# Bereich der Bewertung → Kachel im Pflege-Center (für „Das bringt am meisten“).
SCORE_TILE = {
    "sc_unav": "unav", "sc_int": "int", "sc_auto": "auto", "sc_orph": "rest", "sc_dbo": "dbo",
    "sc_bk": "bk", "sc_tok": "tok", "sc_rep": "rep", "sc_err": "err", "sc_upd": "upd", "sc_disk": None,
}
AUTO_PROBLEM_TYPES = ("automation_invalid", "automation_errors", "automation_skipped", "automation_refs")


def score_level(score: int) -> str:
    return "ok" if score <= 10 else "low" if score <= 35 else "mid" if score <= 60 else "high"


def _parse(value: Any) -> datetime | None:
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(str(value))
    except (TypeError, ValueError):
        return None
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _findings(d: dict[str, Any]) -> list[dict[str, Any]]:
    f = d.get("findings")
    return f if isinstance(f, list) else []


def unav_count(hass: HomeAssistant, d: dict[str, Any]) -> int:
    if isinstance(d.get("findings"), list):
        return sum(int(f.get("items_total") or 0) for f in _findings(d)
                   if f.get("type") == "unavailable_entities" and f.get("status") == "open")
    n = 0
    for st in hass.states.async_all():
        if st.state == "unavailable" and not st.attributes.get("restored") and st.domain not in ("automation", "script"):
            n += 1
    return n


def restored_ids(hass: HomeAssistant, d: dict[str, Any]) -> list[str]:
    hidden = set(((d.get("findings_meta") or {}).get("hidden_unavailable")) or [])
    closed = {f.get("subject_ref") for f in _findings(d) if f.get("type") == "orphaned_entities" and f.get("status") != "open"}
    try:
        ent_reg = er.async_get(hass)
    except Exception:  # noqa: BLE001
        ent_reg = None
    out = []
    for st in hass.states.async_all():
        if not st.attributes.get("restored") or st.entity_id in hidden:
            continue
        reg = ent_reg.async_get(st.entity_id) if ent_reg is not None else None
        platform = getattr(reg, "platform", None) or st.domain
        if platform in closed:
            continue
        out.append(st.entity_id)
    return out


def auto_problems(hass: HomeAssistant, d: dict[str, Any]) -> list[str]:
    refs: set[str] = set()
    for f in _findings(d):
        if f.get("status") != "open" or f.get("type") not in AUTO_PROBLEM_TYPES or f.get("severity") not in ("high", "medium"):
            continue
        ref = f.get("subject_ref") or f.get("id")
        st = hass.states.get(ref) if isinstance(ref, str) and "." in ref else None
        if st is not None and st.state == "off":
            continue
        refs.add(str(ref))
    return sorted(refs)


def _first(d: dict[str, Any], ftype: str) -> dict[str, Any] | None:
    return next((f for f in _findings(d) if f.get("type") == ftype and f.get("status") != "hidden"), None)


def care_items(hass: HomeAssistant, d: dict[str, Any], now: datetime | None = None) -> list[dict[str, Any]]:
    """Kacheln des Pflege-Centers (ohne Texte – die stehen im Panel bzw. in der Card)."""
    now = now or datetime.now(timezone.utc)
    c = d.get("counts") or {}
    db = d.get("database") or {}
    inv = d.get("inventory") or {}
    findings = d.get("findings")
    has_findings = isinstance(findings, list)
    devices = _first(d, "orphaned_devices")
    off = _first(d, "automations_off")
    failing = [f for f in _findings(d) if f.get("type") == "integration_not_loaded" and f.get("status") != "hidden"]
    hacs = d.get("hacs") or {}
    backup = d.get("backup") or {}
    bdate = _parse(backup.get("date"))
    backup_age = int((now - bdate).total_seconds() // 86400) if bdate else None
    db_file = next((x for x in (((d.get("system") or {}).get("storage") or {}).get("breakdown") or []) if x.get("type") == "db"), None)

    items: list[dict[str, Any]] = [
        {"key": "dbo", "n": int(db.get("orphans_total") or 0), "hide": not isinstance(db.get("orphans"), list)},
        {"key": "rest", "n": len(restored_ids(hass, d))},
        {"key": "dev", "n": int((devices or {}).get("items_total") or 0)},
        {"key": "unav", "n": unav_count(hass, d), "soft": True},
        {"key": "int", "n": len(failing)},
        {"key": "auto", "n": len(auto_problems(hass, d))},
        {"key": "conf", "n": sum(int(f.get("items_total") or 0) for f in _findings(d)
                                  if f.get("category") == "config" and f.get("status") == "open"),
         "soft": True, "noTodo": True, "hide": not has_findings},
        {"key": "off", "n": int((off or {}).get("items_total") or 0), "soft": True, "noTodo": True},
        {"key": "hacs", "n": sum(1 for i in hacs.get("items") or [] if i.get("used") is False),
         "soft": True, "noTodo": True, "hide": not hacs.get("available")},
        {"key": "fnd", "n": int(c.get("findings_open") or 0), "soft": True, "hide": not has_findings},
        {"key": "tok", "n": int(c.get("stale_tokens") or 0)},
        {"key": "rep", "n": int(inv.get("repairs_total") or 0), "hide": inv.get("repairs_total") is None},
        {"key": "err", "n": int(c.get("errors") or 0), "soft": True},
        {"key": "upd", "n": len(inv.get("updates") or []), "soft": True},
        {"key": "bk", "n": backup_age, "info": True, "warn": backup_age is None or backup_age >= 7},
        {"key": "db", "n": (db_file or {}).get("bytes"), "info": True},
    ]
    out = []
    for t in items:
        if t.pop("hide", False):
            continue
        t.setdefault("soft", False)
        t.setdefault("noTodo", False)
        t.setdefault("info", False)
        t["clean"] = not t["info"] and t["n"] == 0
        t["warnState"] = bool(t.get("warn")) or (not t["info"] and not t["clean"] and not t["soft"])
        t["todo"] = not t["info"] and not t["clean"] and not t["noTodo"]
        out.append(t)
    return out


def care_score(hass: HomeAssistant, d: dict[str, Any], now: datetime | None = None) -> dict[str, Any]:
    """Pflegebedarf 0–100 mit den einzelnen Bereichen (r = Anteil am vollen Gewicht)."""
    now = now or datetime.now(timezone.utc)
    c = d.get("counts") or {}
    inv = d.get("inventory") or {}
    db = d.get("database") or {}
    ents = int(c.get("total_entities") or 0) or len(hass.states.async_all()) or 1
    devs = int(c.get("total_devices") or 0) or 1
    open_f = [f for f in _findings(d) if f.get("status") == "open"]
    restored = len(restored_ids(hass, d))
    unavailable = unav_count(hass, d)
    failing = sum(1 for f in open_f if f.get("type") == "integration_not_loaded")
    integ = int(c.get("integrations") or 0) or 1
    autos = (int(inv.get("automations") or 0) + int(inv.get("scripts") or 0)) or 1
    autop = len(auto_problems(hass, d))
    orphan_devs = int((_first(d, "orphaned_devices") or {}).get("items_total") or 0)
    db_rows = (int(db.get("states_total") or 0) + int(db.get("statistics_long_total") or 0)
               + int(db.get("statistics_short_total") or 0)) or 1
    disk = ((d.get("system") or {}).get("disk") or {}).get("percent")
    bdate = _parse((d.get("backup") or {}).get("date"))
    b_age = (now - bdate).total_seconds() / 86400 if bdate else None
    tokens = int(c.get("tokens") or 0) or 1
    updates = c.get("updates_available")
    if updates is None:
        updates = len(inv.get("updates") or [])
    parts = [
        ("sc_unav", 20, unavailable / ents / 0.20),
        ("sc_int", 15, failing / integ / 0.10),
        ("sc_auto", 15, autop / autos / 0.20),
        ("sc_orph", 10, (restored / ents + orphan_devs / devs) / 0.05),
        ("sc_disk", 10, 0 if disk is None else (float(disk) - 80) / 15),
        ("sc_dbo", 5, int(db.get("orphans_rows") or 0) / db_rows / 0.20),
        ("sc_bk", 5, 1 if b_age is None else (b_age - 7) / 23),
        ("sc_tok", 5, int(c.get("stale_tokens") or 0) / tokens / 0.25),
        ("sc_rep", 5, int(inv.get("repairs_total") or 0) / 10),
        ("sc_err", 5, int(c.get("errors") or 0) / 20),
        ("sc_upd", 5, int(updates or 0) / 10),
    ]
    out = []
    total = 0.0
    for key, weight, r in parts:
        try:
            r = float(r)
        except (TypeError, ValueError):
            r = 0.0
        if r != r or r in (float("inf"), float("-inf")):  # NaN/∞
            r = 0.0
        r = max(0.0, min(1.0, r))
        total += weight * r
        out.append({"key": key, "w": weight, "r": round(r, 4), "pts": round(weight * r, 2), "tile": SCORE_TILE.get(key)})
    # Wie Math.round im Panel (0,5 rundet auf) – Pythons round() würde 44,5 zu 44 machen.
    score = min(100, int(math.floor(total + 0.5)))
    return {"score": score, "level": score_level(score), "parts": out}


def top_gain(score: dict[str, Any], min_pts: float = 1.0) -> dict[str, Any] | None:
    """Was den Pflegebedarf am stärksten senken würde („Das bringt am meisten“)."""
    best = max(score.get("parts") or [], key=lambda p: p.get("pts", 0), default=None)
    if not best or best.get("pts", 0) < min_pts:
        return None
    return {"key": best["key"], "tile": best.get("tile"), "pts": int(math.floor(best["pts"] + 0.5))}


def care_summary(hass: HomeAssistant, d: dict[str, Any] | None, *, full: bool = True) -> dict[str, Any]:
    """Zusammenfassung für Card, Sensor und KI. ``full=False``: nur Wert und Stufe (Nicht-Admins)."""
    if not d:
        return {"ready": False}
    now = datetime.now(timezone.utc)
    sc = care_score(hass, d, now)
    items = care_items(hass, d, now)
    scored = [t for t in items if not t["info"] and not t["noTodo"]]
    out: dict[str, Any] = {
        "ready": True,
        "score": sc["score"],
        "level": sc["level"],
        "todo": sum(1 for t in items if t["todo"]),
        "done": sum(1 for t in scored if t["clean"]),
        "total": len(scored),
        "generated_at": d.get("generated_at"),
    }
    if full:
        out["items"] = items
        out["parts"] = sc["parts"]
        out["top"] = top_gain(sc)
    return out
