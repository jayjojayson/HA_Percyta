"""DataUpdateCoordinator für HA Percyta."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import os
import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .care import care_summary
from .const import (
    CARE_HISTORY_MAX,
    CONF_ALLOW_REVEAL,
    CONF_IGNORE_LABELS,
    CONF_INCLUDE_ADDONS,
    CONF_INCLUDE_ERRORS,
    CONF_INCLUDE_SECRETS,
    CONF_INCLUDE_STORAGE,
    CONF_OUTPUT_DIR,
    CONF_SCAN_AUTO_ENABLED,
    CONF_SCAN_AUTO_INTERVAL,
    CONF_WRITE_REPORT,
    DEFAULT_ALLOW_REVEAL,
    DEFAULT_INCLUDE_ADDONS,
    DEFAULT_INCLUDE_ERRORS,
    DEFAULT_INCLUDE_SECRETS,
    DEFAULT_INCLUDE_STORAGE,
    DEFAULT_OUTPUT_DIR,
    DEFAULT_SCAN_AUTO_ENABLED,
    DEFAULT_SCAN_AUTO_INTERVAL,
    DEFAULT_WRITE_REPORT,
    DOMAIN,
    EVENT_NEW_FINDINGS,
    FINDINGS_STORAGE_KEY,
    FINDINGS_STORAGE_VERSION,
    FINDING_STATUSES,
    HISTORY_NAMES,
    LOG_ACK_KEEP_DAYS,
    MAX_HISTORY,
    MAX_RESOLVED,
    ORPHAN_OK_MAX,
    OVERRIDES_STORAGE_KEY,
    OVERRIDES_STORAGE_VERSION,
    RESOLVED_KEEP_DAYS,
    RETIRED_FINDING_TYPES,
    RISK_LEVELS,
    SCAN_STEPS,
    SIGNAL_SCAN_PROGRESS,
    SNAPSHOT_ITEMS,
    SNAPSHOT_ITEM_KEYS,
    SNAPSHOT_STORAGE_KEY,
    SNAPSHOT_STORAGE_VERSION,
    SNOOZE_MAX_DAYS,
)
from .findings import _db_orphan_findings
from .report import generate_report
from .scanner import HAPercytaScanner

_LOGGER = logging.getLogger(__name__)

MAX_REPORT_FILES = 20  # so viele Markdown-Berichte bleiben im Ausgabeordner
REPORT_NAME_RE = re.compile(r"^ha_percyta_\d{8}_\d{6}\.md$")


class HAPercytaCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Koordiniert Scans und stellt die Ergebnisse den Entities bereit."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.entry = entry
        options = entry.options
        self.options_seen: dict[str, Any] = {}  # Optionen beim Einrichten (ohne ignorierte Labels)

        # Manuelle Risiko-Overrides (entry_id -> "low"/"medium"/"high").
        self._store: Store = Store(
            hass, OVERRIDES_STORAGE_VERSION, OVERRIDES_STORAGE_KEY
        )
        self.overrides: dict[str, str] = {}

        # Vergleichsstand für "Neu seit letztem Scan".
        self._snapshot_store: Store = Store(
            hass, SNAPSHOT_STORAGE_VERSION, SNAPSHOT_STORAGE_KEY
        )
        self._baseline: dict | None = None

        # Status der Befunde (bekannt/zurückgestellt/ausgeblendet), Erstbeobachtung
        # und zuletzt behobene Befunde.
        self._findings_store: Store = Store(
            hass, FINDINGS_STORAGE_VERSION, FINDINGS_STORAGE_KEY
        )
        self.finding_states: dict[str, dict[str, Any]] = {}
        # Quittierte Log-Fehler: Schlüssel → {"at": Zeitpunkt, "ts": letzter Zeitpunkt, "count": Anzahl}.
        self.log_acks: dict[str, dict[str, Any]] = {}
        # Datenleichen, die der Nutzer als gewollt markiert hat (Entität kommt z. B. wieder):
        # Entitäts-ID → {"at": Zeitpunkt}. Gilt dauerhaft, bis der Nutzer es zurücknimmt.
        self.orphan_ok: dict[str, dict[str, Any]] = {}
        # Verlauf des Pflegebedarfs: [{"t": Scan-Zeitpunkt, "s": Wert in %}], älteste zuerst.
        self.care_history: list[dict[str, Any]] = []
        self.resolved_findings: list[dict[str, Any]] = []
        # Gespeicherte Stände werden erst nach dem Start geladen (bremst den Start von HA nicht).
        self._loaded = False
        self._load_lock = asyncio.Lock()
        # Panel geöffnet, aber noch kein Scan-Ergebnis → ersten Scan vorziehen.
        self.first_scan_wanted = asyncio.Event()
        self.first_scan_done = False

        # Scan-Fortschritt fürs Panel: laufender Scan und Dauer je Schritt des letzten Scans.
        self._scan_run: dict[str, Any] | None = None
        self._scan_timings: dict[str, float] = {}
        self._scan_last: dict[str, Any] | None = None

        auto_enabled = options.get(CONF_SCAN_AUTO_ENABLED, DEFAULT_SCAN_AUTO_ENABLED)
        interval = options.get(CONF_SCAN_AUTO_INTERVAL, DEFAULT_SCAN_AUTO_INTERVAL)
        update_interval = timedelta(seconds=interval) if auto_enabled else None

        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=update_interval,
        )

    @property
    def _write_report(self) -> bool:
        return self.entry.options.get(CONF_WRITE_REPORT, DEFAULT_WRITE_REPORT)

    @property
    def _output_dir(self) -> str:
        return self.entry.options.get(CONF_OUTPUT_DIR, DEFAULT_OUTPUT_DIR)

    async def async_ready(self) -> None:
        """Gespeicherte Stände einmalig laden – vor jedem Scan und jeder Änderung."""
        if self._loaded:
            return
        async with self._load_lock:
            if self._loaded:
                return
            await asyncio.gather(
                self.async_load_overrides(),
                self.async_load_baseline(),
                self.async_load_finding_states(),
            )
            self._loaded = True

    @property
    def scanning(self) -> bool:
        """Läuft gerade ein Scan?"""
        return self._scan_run is not None

    @callback
    def request_first_scan(self) -> None:
        """Panel wurde geöffnet: ersten Scan anstoßen, falls noch keiner gelaufen ist."""
        if self.data is not None:
            return
        self.first_scan_wanted.set()
        if self.first_scan_done and not self.scanning:
            # Der erste Scan ist schon gelaufen, aber gescheitert → beim Öffnen erneut versuchen.
            self.hass.async_create_task(self.async_request_refresh())

    async def async_load_overrides(self) -> None:
        """Manuelle Risiko-Overrides aus dem Store laden."""
        try:
            data = await self._store.async_load()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Overrides konnten nicht geladen werden: %s", err)
            data = None
        overrides = (data or {}).get("overrides", {}) if isinstance(data, dict) else {}
        # Nur gültige Werte übernehmen.
        self.overrides = {
            str(k): v for k, v in overrides.items() if v in RISK_LEVELS
        }

    async def async_load_baseline(self) -> None:
        """Vergleichsstand für 'Neu seit letztem Scan' laden."""
        try:
            data = await self._snapshot_store.async_load()
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Snapshot konnte nicht geladen werden: %s", err)
            data = None
        self._baseline = data if isinstance(data, dict) else None

    @staticmethod
    def _card_ident(url: Any) -> str | None:
        """Identität einer Custom Card: URL ohne Query (z. B. ``?hacstag=…``).

        Der Query-Teil ändert sich bei jedem Update der Card – ohne ihn wird
        eine aktualisierte Card nicht fälschlich als "neu" gemeldet.
        """
        if not url:
            return None
        return str(url).split("?", 1)[0]

    @classmethod
    def _identities(cls, data: dict[str, Any]) -> dict[str, list]:
        return {
            "integrations": [
                i.get("entry_id") for i in data.get("integrations", []) if i.get("entry_id")
            ],
            "addons": [a.get("slug") for a in data.get("addons", []) if a.get("slug")],
            "custom_cards": [
                cls._card_ident(c.get("url"))
                for c in data.get("custom_cards", [])
                if c.get("url")
            ],
            "blueprints": [
                f"{b.get('domain')}/{b.get('path')}" for b in data.get("blueprints", [])
            ],
            "users": [u.get("id") for u in data.get("users", []) if u.get("id")],
        }

    async def _apply_new_since(self, data: dict[str, Any]) -> None:
        """Markiert neue Einträge gegenüber dem letzten Scan (is_new)."""
        baseline = self._baseline
        first = not isinstance(baseline, dict) or not baseline
        current = self._identities(data)
        new_total = 0
        new_items: list[dict[str, str]] = []
        new_by_type: dict[str, int] = {}

        def mark(items, key, idfn, namefn, normfn=None):
            nonlocal new_total
            base = set((baseline or {}).get(key, []) or [])
            if normfn is not None:
                # Ältere Vergleichsstände enthalten ggf. noch nicht normalisierte Werte.
                base = {normfn(value) for value in base}
            for item in items:
                ident = idfn(item)
                is_new = (not first) and ident is not None and ident not in base
                item["is_new"] = bool(is_new)
                if is_new:
                    new_total += 1
                    new_by_type[key] = new_by_type.get(key, 0) + 1
                    new_items.append({"type": key, "name": str(namefn(item) or ident)})

        def card_name(card):
            ident = self._card_ident(card.get("url")) or ""
            return ident.rstrip("/").rsplit("/", 1)[-1] or ident

        mark(
            data.get("integrations", []),
            "integrations",
            lambda i: i.get("entry_id"),
            lambda i: i.get("title") or i.get("domain"),
        )
        mark(
            data.get("addons", []),
            "addons",
            lambda a: a.get("slug"),
            lambda a: a.get("name") or a.get("slug"),
        )
        mark(
            data.get("custom_cards", []),
            "custom_cards",
            lambda c: self._card_ident(c.get("url")),
            card_name,
            self._card_ident,
        )
        mark(
            data.get("blueprints", []),
            "blueprints",
            lambda b: f"{b.get('domain')}/{b.get('path')}",
            lambda b: b.get("name") or b.get("path"),
        )
        mark(
            data.get("users", []),
            "users",
            lambda u: u.get("id"),
            lambda u: u.get("name"),
        )

        data["new_items"] = new_items
        data.setdefault("counts", {})["new_by_type"] = new_by_type
        data.setdefault("counts", {})["new_total"] = new_total
        data["new_since_available"] = not first

        self._baseline = current
        try:
            await self._snapshot_store.async_save(current)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Snapshot konnte nicht gespeichert werden: %s", err)

        if new_total > 0:
            self.hass.bus.async_fire(
                EVENT_NEW_FINDINGS,
                {"count": new_total, "by_type": new_by_type, "items": new_items},
            )

    async def async_set_override(self, entry_id: str, level: str | None) -> dict:
        """Setzt oder entfernt den manuellen Risiko-Override einer Integration."""
        await self.async_ready()
        if not entry_id:
            return {"error": "entry_id fehlt."}
        if level in RISK_LEVELS:
            self.overrides[entry_id] = level
        elif level in (None, "", "auto"):
            self.overrides.pop(entry_id, None)
        else:
            return {"error": f"Ungültige Stufe: {level}"}

        try:
            await self._store.async_save({"overrides": self.overrides})
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Override konnte nicht gespeichert werden: %s", err)
            return {"error": "Speichern fehlgeschlagen."}

        # Sofort in den aktuellen Daten übernehmen (Anzeige/Zähler stimmen direkt),
        # danach im Hintergrund neu scannen (Befunde wie "Integration mit hohem Risiko").
        self._apply_override_now(entry_id, self.overrides.get(entry_id))
        self.hass.async_create_task(self.async_request_refresh())
        return {"success": True, "entry_id": entry_id, "level": level or "auto"}

    def _apply_override_now(self, entry_id: str, level: str | None) -> None:
        data = self.data
        if not isinstance(data, dict):
            return
        integrations = data.get("integrations") or []
        changed = False
        for integ in integrations:
            if integ.get("entry_id") != entry_id:
                continue
            analysis = integ.setdefault("analysis", {})
            auto = analysis.get("risk_level_auto") or analysis.get("risk_level")
            analysis["risk_level_auto"] = auto
            analysis["risk_level"] = level or auto
            analysis["risk_overridden"] = bool(level)
            changed = True
        if not changed:
            return
        addon_high = sum(
            1 for a in data.get("addons") or [] if (a.get("analysis") or {}).get("risk_level") == "high"
        )
        high = sum(1 for i in integrations if (i.get("analysis") or {}).get("risk_level") == "high")
        medium = sum(1 for i in integrations if (i.get("analysis") or {}).get("risk_level") == "medium")
        counts = data.setdefault("counts", {})
        counts["high_risk"] = high + addon_high
        counts["medium_risk"] = medium
        counts["risk_total"] = high + medium + addon_high
        self.async_set_updated_data(data)

    # ------------------------------------------------------------------ #
    # Befunde: Status verwalten
    # ------------------------------------------------------------------ #
    async def async_load_finding_states(self) -> None:
        """Gespeicherten Befund-Status laden."""
        try:
            data = await self._findings_store.async_load()
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Befund-Status konnte nicht geladen werden: %s", err)
            data = None
        if not isinstance(data, dict):
            return
        states = data.get("states")
        if isinstance(states, dict):
            self.finding_states = {
                str(k): v for k, v in states.items() if isinstance(v, dict)
            }
        resolved = data.get("resolved")
        if isinstance(resolved, list):
            self.resolved_findings = [r for r in resolved if isinstance(r, dict)]
        ook = data.get("orphan_ok")
        if isinstance(ook, dict):
            self.orphan_ok = {str(k): v for k, v in ook.items() if isinstance(v, dict)}
        acks = data.get("log_acks")
        if isinstance(acks, dict):
            self.log_acks = {str(k): v for k, v in acks.items() if isinstance(v, dict)}
        hist = data.get("care_history")
        if isinstance(hist, list):
            self.care_history = [
                {"t": str(h["t"]), "s": int(h["s"])}
                for h in hist
                if isinstance(h, dict) and h.get("t") and isinstance(h.get("s"), (int, float))
            ][-CARE_HISTORY_MAX:]

    async def _save_finding_states(self) -> None:
        try:
            await self._findings_store.async_save(
                {"states": self.finding_states, "resolved": self.resolved_findings,
                 "log_acks": getattr(self, "log_acks", {}),
                 "orphan_ok": getattr(self, "orphan_ok", {}),
                 "care_history": getattr(self, "care_history", [])}
            )
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Befund-Status konnte nicht gespeichert werden: %s", err)

    @staticmethod
    def _parse_dt(value: Any) -> datetime | None:
        try:
            parsed = datetime.fromisoformat(str(value))
        except (TypeError, ValueError):
            return None
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)

    @staticmethod
    def _item_key(item: dict[str, Any]) -> str:
        return f"{item.get('kind') or ''}|{item.get('ref') or item.get('name') or ''}|{item.get('issue') or ''}"

    @classmethod
    def _snapshot(cls, finding: dict[str, Any]) -> dict[str, Any]:
        """Kompakte Kopie eines Befunds für 'Zuletzt behoben'."""
        items = []
        for item in (finding.get("items") or [])[:SNAPSHOT_ITEMS]:
            items.append({k: item.get(k) for k in SNAPSHOT_ITEM_KEYS if item.get(k) not in (None, "", [])})
        return {
            "category": finding.get("category"),
            "severity": finding.get("severity"),
            "confidence": finding.get("confidence"),
            "subject": finding.get("subject"),
            "subject_type": finding.get("subject_type"),
            "subject_ref": finding.get("subject_ref"),
            "params": dict(finding.get("params") or {}),
            "details": dict(finding.get("details") or {}),
            "link": finding.get("link"),
            "items": items,
            "items_total": finding.get("items_total") or 0,
        }

    def _track_finding(self, state: dict[str, Any], finding: dict[str, Any], now_iso: str) -> bool:
        """Hält Änderungen eines offenen Befunds fest (Objekte, Schwere).

        Gibt zurück, ob sich der gespeicherte Stand geändert hat.
        """
        refs = sorted({self._item_key(i) for i in finding.get("items") or []})
        sig = {"refs": refs, "severity": finding.get("severity"), "total": finding.get("items_total") or 0}
        old = state.get("sig")
        state["snap"] = self._snapshot(finding)
        if old == sig:
            return False
        state["sig"] = sig
        if old is None:
            return True  # erste Beobachtung (oder Update von einer älteren Version)
        names = {self._item_key(i): str(i.get("name") or i.get("ref") or "") for i in finding.get("items") or []}
        old_refs = set(old.get("refs") or [])
        added = [names.get(r) or r.split("|")[1] for r in refs if r not in old_refs]
        removed = [r.split("|")[1] for r in old_refs if r not in set(refs)]
        event: dict[str, Any] = {"at": now_iso}
        if added:
            event["added"] = added[:HISTORY_NAMES]
        if removed:
            event["removed"] = sorted(removed)[:HISTORY_NAMES]
        if old.get("severity") != sig["severity"]:
            event["sev_from"], event["sev_to"] = old.get("severity"), sig["severity"]
        if old.get("total") != sig["total"]:
            event["total_from"], event["total_to"] = old.get("total"), sig["total"]
        if len(event) > 1:
            history = list(state.get("history") or [])
            history.append(event)
            state["history"] = history[-MAX_HISTORY:]
        return True

    def _apply_finding_states(self, data: dict[str, Any], *, track: bool) -> bool:
        """Legt Status/Erstbeobachtung auf die Befunde und aktualisiert die Zähler.

        ``track=True`` (nur nach einem Scan): verschwundene Befunde werden als
        "behoben" vermerkt. Gibt zurück, ob sich gespeicherte Daten geändert haben.
        """
        findings: list[dict[str, Any]] = data.get("findings") or []
        now = datetime.now(timezone.utc)
        now_iso = now.isoformat()
        changed = False
        current = set()

        for finding in findings:
            fid = finding["id"]
            current.add(fid)
            state = self.finding_states.get(fid)
            if state is None:
                state = {"first_seen": now_iso}
                self.finding_states[fid] = state
                changed = True
            if track and self._track_finding(state, finding, now_iso):
                changed = True
            status = state.get("status", "open")
            if status not in FINDING_STATUSES:
                status = "open"
            until = self._parse_dt(state.get("until"))
            if status == "snoozed" and until is not None and until <= now:
                # Rückstellung abgelaufen → wieder offen.
                for key in ("status", "until", "note"):
                    state.pop(key, None)
                status, until = "open", None
                changed = True
            finding["status"] = status
            finding["until"] = until.isoformat() if until else None
            finding["note"] = state.get("note")
            finding["first_seen"] = state.get("first_seen") or now_iso
            finding["history"] = list(state.get("history") or [])

        # Abgeschaffte Befund-Arten still entfernen (nicht als „behoben“ melden).
        for fid in [f for f in self.finding_states if f.split(":", 1)[0] in RETIRED_FINDING_TYPES]:
            self.finding_states.pop(fid, None)
            changed = True
        before = len(self.resolved_findings)
        self.resolved_findings = [r for r in self.resolved_findings if r.get("type") not in RETIRED_FINDING_TYPES]
        changed = changed or len(self.resolved_findings) != before

        if track:
            evaluated = set(data.get("findings_evaluated") or [])
            suppressed = set(data.get("findings_suppressed") or [])
            by_id = {f["id"]: f for f in findings}
            previous = {f["id"]: f for f in (getattr(self, "data", None) or {}).get("findings", [])}
            for fid in list(self.finding_states):
                if fid in by_id or fid in suppressed:
                    continue  # vorhanden bzw. nur vom Nutzer als gewollt markiert
                ftype = fid.split(":", 1)[0]
                if ftype not in evaluated:
                    continue  # Quelle in diesem Scan nicht auswertbar → nichts ableiten
                state = self.finding_states.pop(fid, None) or {}
                # Momentaufnahme des Befunds, wie er zuletzt aussah – damit sich
                # unter "Zuletzt behoben" nachvollziehen lässt, was behoben wurde.
                snap = dict(state.get("snap") or {})
                prev = previous.get(fid)
                if prev:
                    snap = self._snapshot(prev)
                entry = {
                    "id": fid,
                    "type": ftype,
                    "resolved_at": now_iso,
                    "first_seen": state.get("first_seen"),
                    "status": state.get("status", "open"),
                    "note": state.get("note"),
                    "history": list(state.get("history") or []),
                }
                entry.update({k: v for k, v in snap.items() if k not in entry or entry[k] is None})
                self.resolved_findings.append(entry)
                changed = True

        # "Zuletzt behoben": nur die letzten Tage, höchstens MAX_RESOLVED.
        cutoff = now - timedelta(days=RESOLVED_KEEP_DAYS)
        kept = [
            r for r in self.resolved_findings
            if (self._parse_dt(r.get("resolved_at")) or now) >= cutoff
        ]
        kept = kept[-MAX_RESOLVED:]
        if len(kept) != len(self.resolved_findings):
            changed = True
        self.resolved_findings = kept
        data["findings_resolved"] = list(reversed(kept))

        counts = data.setdefault("counts", {})
        open_f = [f for f in findings if f["status"] == "open"]
        counts["findings_open"] = len(open_f)
        counts["findings_high"] = sum(1 for f in open_f if f["severity"] == "high")
        counts["findings_known"] = sum(1 for f in findings if f["status"] == "known")
        counts["findings_snoozed"] = sum(1 for f in findings if f["status"] == "snoozed")
        counts["findings_hidden"] = sum(1 for f in findings if f["status"] == "hidden")
        by_cat: dict[str, int] = {}
        for f in open_f:
            by_cat[f["category"]] = by_cat.get(f["category"], 0) + 1
        counts["findings_by_category"] = by_cat
        # Pflegebedarf (Sensor, Dashboard-Card, KI) – nach jeder Änderung am Befund-Status neu.
        try:
            data["care"] = care_summary(self.hass, data, full=True)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Pflegebedarf nicht berechenbar: %s", err)
        return changed

    def _checks_settings(self) -> dict[str, Any]:
        settings = (self.hass.data.get(DOMAIN) or {}).get("_settings")
        out = dict(getattr(settings, "checks", None) or {})
        try:
            out["_seen_icon_libs"] = settings.seen_icon_libs() if settings is not None else []
        except Exception:  # noqa: BLE001
            out["_seen_icon_libs"] = []
        return out

    # ------------------------------------------------------------------ #
    # Log-Fehler quittieren (wie Befunde; kommt der Fehler wieder, ist er wieder offen)
    # ------------------------------------------------------------------ #
    @staticmethod
    def log_key(err: dict[str, Any]) -> str:
        raw = "|".join(str(err.get(k) or "") for k in ("name", "source", "message"))
        return hashlib.sha1(raw.encode("utf-8", "replace")).hexdigest()[:16]

    def _apply_log_acks(self, data: dict[str, Any]) -> bool:
        """Markiert quittierte Fehler; ein erneutes Auftreten hebt die Quittung auf."""
        changed = False
        seen: set[str] = set()
        open_n = 0
        for err in data.get("errors") or []:
            key = self.log_key(err)
            err["key"] = key
            seen.add(key)
            ack = self.log_acks.get(key)
            acked = False
            if ack:
                again = (str(err.get("timestamp") or "") > str(ack.get("ts") or "")
                         or int(err.get("count") or 1) > int(ack.get("count") or 1))
                if again:
                    self.log_acks.pop(key, None)  # wieder aufgetreten → wieder offen
                    changed = True
                else:
                    acked = True
            err["acked"] = acked
            if not acked:
                open_n += 1
        # Quittungen zu Fehlern, die nicht mehr im Log stehen (z. B. nach Neustart), nach einer Weile vergessen.
        limit = datetime.now(timezone.utc) - timedelta(days=LOG_ACK_KEEP_DAYS)
        for key in [k for k in self.log_acks if k not in seen]:
            at = self._parse_dt(self.log_acks[key].get("at"))
            if at is None or at < limit:
                self.log_acks.pop(key, None)
                changed = True
        counts = data.get("counts")
        if isinstance(counts, dict) and "errors" in counts:
            counts["errors"] = open_n
            counts["errors_acked"] = len(data.get("errors") or []) - open_n
        return changed

    async def async_ack_log(self, keys: list[str], ack: bool) -> dict:
        """Log-Fehler quittieren (ack=True) oder wieder öffnen (ack=False)."""
        await self.async_ready()
        data = self.data
        if not data:
            return {"error": "Noch kein Scan-Ergebnis vorhanden."}
        by_key = {self.log_key(e): e for e in data.get("errors") or []}
        now = datetime.now(timezone.utc).isoformat()
        updated = 0
        for key in keys:
            err = by_key.get(str(key))
            if err is None:
                continue
            if ack:
                self.log_acks[str(key)] = {"at": now, "ts": str(err.get("timestamp") or ""),
                                           "count": int(err.get("count") or 1)}
            else:
                self.log_acks.pop(str(key), None)
            updated += 1
        self._apply_log_acks(data)
        await self._save_finding_states()
        self.async_set_updated_data(data)
        return {"success": True, "updated": updated}

    # ------------------------------------------------------------------ #
    # Datenleichen als „gewollt“ markieren (z. B. Entität, die ihre Integration
    # zeitweise löscht und später wieder anlegt)
    # ------------------------------------------------------------------ #
    def _apply_orphan_ok(self, data: dict[str, Any]) -> None:
        """Markiert gewollte Datenleichen und rechnet Befund und Zähler ohne sie neu."""
        db = data.get("database")
        if not isinstance(db, dict) or not isinstance(db.get("orphans"), list):
            return
        orphans = db["orphans"]
        # Rohwerte einmal je Scan merken – das Markieren kann mehrfach neu rechnen.
        db.setdefault("orphans_total_all", db.get("orphans_total", len(orphans)))
        db.setdefault("orphans_rows_all", db.get("orphans_rows", 0))
        ok_rows = ok_n = 0
        for o in orphans:
            o["ok"] = str(o.get("id")) in self.orphan_ok
            if o["ok"]:
                ok_n += 1
                ok_rows += int(o.get("states") or 0) + int(o.get("stats") or 0)
        db["orphans_ok"] = ok_n
        db["orphans_total"] = max(0, int(db["orphans_total_all"] or 0) - ok_n)
        db["orphans_rows"] = max(0, int(db["orphans_rows_all"] or 0) - ok_rows)
        open_db = dict(db)
        open_db["orphans"] = [o for o in orphans if not o["ok"]]
        rebuilt = _db_orphan_findings({"database": open_db}) or []
        findings = [f for f in (data.get("findings") or []) if f.get("type") != "db_orphans"]
        findings.extend(rebuilt)
        data["findings"] = findings
        # Sind alle Datenleichen gewollt, fällt der Befund weg – das ist kein „Behoben“.
        data["findings_suppressed"] = ["db_orphans"] if (ok_n and not rebuilt) else []

    async def async_care_history(self, add: dict[str, Any] | None) -> dict:
        """Verlauf des Pflegebedarfs liefern; optional den Wert eines Scans ergänzen (einmal je Scan)."""
        await self.async_ready()
        if add:
            when = self._parse_dt(add.get("t"))
            score = add.get("s")
            if when is not None and isinstance(score, (int, float)) and 0 <= score <= 100:
                key = str(add["t"])
                if not any(h.get("t") == key for h in self.care_history):
                    self.care_history.append({"t": key, "s": int(round(score))})
                    epoch = datetime.min.replace(tzinfo=timezone.utc)
                    self.care_history.sort(key=lambda h: self._parse_dt(h.get("t")) or epoch)
                    self.care_history = self.care_history[-CARE_HISTORY_MAX:]
                    await self._save_finding_states()
        return {"history": list(self.care_history)}

    async def async_orphan_ok(self, ids: list[str], ok: bool) -> dict:
        """Datenleichen als gewollt markieren (ok=True) oder die Markierung aufheben."""
        await self.async_ready()
        data = self.data
        if not data:
            return {"error": "Noch kein Scan-Ergebnis vorhanden."}
        now = datetime.now(timezone.utc).isoformat()
        for eid in ids:
            if ok:
                self.orphan_ok[str(eid)] = {"at": now}
            else:
                self.orphan_ok.pop(str(eid), None)
        if len(self.orphan_ok) > ORPHAN_OK_MAX:
            oldest = sorted(self.orphan_ok, key=lambda k: str(self.orphan_ok[k].get("at") or ""))
            for k in oldest[: len(self.orphan_ok) - ORPHAN_OK_MAX]:
                self.orphan_ok.pop(k, None)
        self._apply_orphan_ok(data)
        self._apply_finding_states(data, track=False)
        await self._save_finding_states()
        self.async_set_updated_data(data)
        return {"success": True, "updated": len(ids)}

    async def async_clear_resolved(self) -> dict:
        """Leert die Liste „Zuletzt behoben“ (nur Percytas eigene Liste)."""
        await self.async_ready()
        removed = len(self.resolved_findings)
        self.resolved_findings = []
        await self._save_finding_states()
        if self.data:
            self.data["findings_resolved"] = []
            self.async_set_updated_data(self.data)
        return {"success": True, "removed": removed}

    async def async_set_finding_state(
        self,
        ids: list[str],
        status: str,
        days: int | None = None,
        note: str | None = None,
    ) -> dict:
        """Setzt den Status eines oder mehrerer Befunde (nur Percytas eigene Liste)."""
        await self.async_ready()
        if status not in FINDING_STATUSES:
            return {"error": f"Ungültiger Status: {status}"}
        data = self.data
        if not data:
            return {"error": "Noch kein Scan-Ergebnis vorhanden."}
        known_ids = {f["id"] for f in data.get("findings", [])}
        now = datetime.now(timezone.utc)
        until_iso = None
        if status == "snoozed":
            span = max(1, min(int(days or 30), SNOOZE_MAX_DAYS))
            until_iso = (now + timedelta(days=span)).isoformat()

        updated = 0
        for fid in ids:
            if fid not in known_ids:
                continue
            state = self.finding_states.setdefault(fid, {"first_seen": now.isoformat()})
            if status == "open":
                for key in ("status", "until", "note"):
                    state.pop(key, None)
            else:
                state["status"] = status
                state["changed_at"] = now.isoformat()
                if until_iso:
                    state["until"] = until_iso
                else:
                    state.pop("until", None)
                if note:
                    state["note"] = str(note)[:200]
                else:
                    state.pop("note", None)
            updated += 1

        self._apply_finding_states(data, track=False)
        await self._save_finding_states()
        self.async_set_updated_data(data)
        return {"success": True, "updated": updated, "status": status}

    # ------------------------------------------------------------------ #
    # Scan-Fortschritt
    # ------------------------------------------------------------------ #
    @callback
    def _scan_begin(self) -> None:
        now = time.monotonic()
        self._scan_run = {"t0": now, "step": None, "step_t": now, "done": {}}
        self._publish_scan()

    @callback
    def _scan_step(self, key: str) -> None:
        run = self._scan_run
        if run is None:
            return
        now = time.monotonic()
        if run["step"]:
            run["done"][run["step"]] = now - run["step_t"]
        run["step"] = key
        run["step_t"] = now
        self._publish_scan()

    @callback
    def _scan_end(self, ok: bool) -> None:
        run = self._scan_run
        if run is None:
            return
        now = time.monotonic()
        if run["step"]:
            run["done"][run["step"]] = now - run["step_t"]
        self._scan_run = None
        if ok:
            # Gemessene Dauer je Schritt → Schätzung für den nächsten Scan.
            self._scan_timings = {k: round(v, 3) for k, v in run["done"].items()}
        self._scan_last = {"running": False, "finished": True, "ok": ok,
                           "duration": round(now - run["t0"], 1)}
        self._publish_scan()

    def scan_status(self) -> dict[str, Any]:
        """Stand des laufenden Scans (oder Ergebnis des letzten) für das Panel."""
        run = self._scan_run
        if run is None:
            return dict(self._scan_last or {"running": False})
        now = time.monotonic()
        measured = bool(self._scan_timings)
        steps = [
            [key, round(max(0.05, self._scan_timings.get(key, default)) if measured else default, 3)]
            for key, default in SCAN_STEPS
        ]
        keys = [s[0] for s in steps]
        step = run["step"] or keys[0]
        return {
            "running": True,
            "elapsed": round(now - run["t0"], 2),
            "step": step,
            "index": keys.index(step) if step in keys else 0,
            "step_elapsed": round(now - run["step_t"], 2),
            "steps": steps,
            "measured": measured,
        }

    @callback
    def _publish_scan(self) -> None:
        async_dispatcher_send(self.hass, SIGNAL_SCAN_PROGRESS, self.scan_status())

    async def _async_update_data(self) -> dict[str, Any]:
        await self.async_ready()
        self._scan_begin()
        ok = False
        try:
            data = await self._async_scan()
            ok = True
            return data
        finally:
            self._scan_end(ok)

    async def _async_scan(self) -> dict[str, Any]:
        options = self.entry.options
        scanner = HAPercytaScanner(
            self.hass,
            include_addons=options.get(CONF_INCLUDE_ADDONS, DEFAULT_INCLUDE_ADDONS),
            include_secrets=options.get(
                CONF_INCLUDE_SECRETS, DEFAULT_INCLUDE_SECRETS
            ),
            include_errors=options.get(
                CONF_INCLUDE_ERRORS, DEFAULT_INCLUDE_ERRORS
            ),
            include_storage=options.get(
                CONF_INCLUDE_STORAGE, DEFAULT_INCLUDE_STORAGE
            ),
            overrides=self.overrides,
            ignore_labels=options.get(CONF_IGNORE_LABELS) or [],
            checks=self._checks_settings(),
            progress=self._scan_step,
        )

        try:
            data = await scanner.scan_all()
        except Exception as err:  # noqa: BLE001
            raise UpdateFailed(f"Scan fehlgeschlagen: {err}") from err
        self._scan_step("save")

        # Auto-Scan-Infos für die Anzeige (Letzter/Nächster Scan) mitgeben.
        data["auto_enabled"] = options.get(
            CONF_SCAN_AUTO_ENABLED, DEFAULT_SCAN_AUTO_ENABLED
        )
        data["auto_interval"] = options.get(
            CONF_SCAN_AUTO_INTERVAL, DEFAULT_SCAN_AUTO_INTERVAL
        )
        data["allow_reveal"] = bool(options.get(CONF_ALLOW_REVEAL, DEFAULT_ALLOW_REVEAL))

        # "Neu seit letztem Scan" markieren (nach jedem Scan wird der Stand fortgeschrieben).
        await self._apply_new_since(data)

        # Befund-Status (bekannt/zurückgestellt/ausgeblendet) auflegen, Behobenes vermerken.
        acks_changed = self._apply_log_acks(data)
        self._apply_orphan_ok(data)
        # Durch Ausnahmen ganz weggefallene Befunde gelten nicht als „behoben“.
        excepted = list(((data.get("findings_meta") or {}).get("excepted_ids")) or [])
        if excepted:
            data["findings_suppressed"] = list(data.get("findings_suppressed") or []) + excepted
        if self._apply_finding_states(data, track=True) or acks_changed:
            await self._save_finding_states()

        # Pflegebedarf im Verlauf festhalten (je Scan einmal) – auch ohne geöffnetes Panel.
        care = data.get("care") or {}
        if care.get("ready") and data.get("generated_at"):
            try:
                await self.async_care_history({"t": str(data["generated_at"]), "s": care.get("score")})
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Pflegebedarf nicht im Verlauf speicherbar: %s", err)

        if self._write_report:
            try:
                path = await self.hass.async_add_executor_job(
                    self._save_report, data
                )
                data["report_path"] = path
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Report konnte nicht geschrieben werden: %s", err)
                data["report_path"] = None

        return data

    def _save_report(self, data: dict[str, Any]) -> str:
        """Schreibt den Markdown-Report (läuft im Executor)."""
        report = generate_report(data)
        output_dir = self._output_dir
        if not os.path.isabs(output_dir):
            output_dir = self.hass.config.path(output_dir)
        os.makedirs(output_dir, exist_ok=True)
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        path = os.path.join(output_dir, f"ha_percyta_{timestamp}.md")
        with open(path, "w", encoding="utf-8") as file:
            file.write(report)
        _LOGGER.info("HA Percyta-Report geschrieben: %s", path)
        # Nur die letzten Berichte behalten (sonst wächst der Ordner bei jedem Scan).
        own = sorted(f for f in os.listdir(output_dir) if REPORT_NAME_RE.match(f))
        for old in own[:-MAX_REPORT_FILES]:
            try:
                os.remove(os.path.join(output_dir, old))
            except OSError:
                pass
        return path
