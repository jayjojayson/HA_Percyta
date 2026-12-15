"""Einstellungen von HA Percyta, die im Panel geändert werden (eigener Speicher).

* ``ai``: KI-Zugriff – Hauptschalter (aus), Änderungen erlauben (aus), abgeschaltete Werkzeuge.
* ``checks``: abgeschaltete Prüfungen (Befund-Arten) und Ausnahmen (Etagen, Bereiche, einzelne Objekte).
"""

from __future__ import annotations

import asyncio
import logging
import re
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = "ha_percyta.settings"
STORAGE_VERSION = 1
MAX_LIST = 500
_REF_RE = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$|^device:[0-9a-f]{20,40}$|^dashboard:[a-z0-9_-]{1,64}$|^area:[a-z0-9_]{1,64}$")
_ID_RE = re.compile(r"^[a-z0-9_]{1,64}$")
_ICON_LIB_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,31}$")
_ICON_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,31}:[a-z0-9][a-z0-9_.:-]{0,120}$")
SEEN_DAYS = 30  # im Browser gesehene Icon-Bibliotheken gelten so lange als installiert
MAX_SEEN = 100


def _clean_list(values: Any, pattern: re.Pattern[str]) -> list[str]:
    out: list[str] = []
    for v in values or []:
        s = str(v).strip()
        if s and pattern.match(s) and s not in out:
            out.append(s)
        if len(out) >= MAX_LIST:
            break
    return out


def default_settings() -> dict[str, Any]:
    return {
        "ai": {"enabled": False, "allow_changes": False, "tools_off": []},
        "checks": {"types_off": [], "except_floors": [], "except_areas": [], "except_refs": [],
                   "except_icon_libs": [], "except_icons": []},
        "seen_icon_libs": {},
    }


def normalize(raw: Any) -> dict[str, Any]:
    """Gespeicherte bzw. gesendete Einstellungen auf erlaubte Werte bringen."""
    base = default_settings()
    raw = raw if isinstance(raw, dict) else {}
    ai = raw.get("ai") if isinstance(raw.get("ai"), dict) else {}
    checks = raw.get("checks") if isinstance(raw.get("checks"), dict) else {}
    base["ai"]["enabled"] = bool(ai.get("enabled", False))
    base["ai"]["allow_changes"] = bool(ai.get("allow_changes", False))
    base["ai"]["tools_off"] = _clean_list(ai.get("tools_off"), _ID_RE)
    base["checks"]["types_off"] = _clean_list(checks.get("types_off"), _ID_RE)
    base["checks"]["except_floors"] = _clean_list(checks.get("except_floors"), _ID_RE)
    base["checks"]["except_areas"] = _clean_list(checks.get("except_areas"), _ID_RE)
    base["checks"]["except_refs"] = _clean_list(checks.get("except_refs"), _REF_RE)
    base["checks"]["except_icon_libs"] = _clean_list([str(x).lower() for x in checks.get("except_icon_libs") or []], _ICON_LIB_RE)
    base["checks"]["except_icons"] = _clean_list([str(x).lower() for x in checks.get("except_icons") or []], _ICON_RE)
    seen = raw.get("seen_icon_libs") if isinstance(raw.get("seen_icon_libs"), dict) else {}
    base["seen_icon_libs"] = {str(k): str(v) for k, v in list(seen.items())[:MAX_SEEN]
                              if _ICON_LIB_RE.match(str(k)) and isinstance(v, str) and len(v) <= 40}
    return base


class PercytaSettings:
    """Lädt/speichert die Einstellungen; Zugriff ohne Warten über ``data``."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.data: dict[str, Any] = default_settings()
        self._ready = asyncio.Event()
        self._lock = asyncio.Lock()
        self._listeners: list = []

    async def async_load(self) -> None:
        try:
            self.data = normalize(await self._store.async_load())
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Einstellungen nicht lesbar, Standard wird genutzt: %s", err)
            self.data = default_settings()
        self._ready.set()

    async def async_ready(self) -> None:
        await self._ready.wait()

    @property
    def ai(self) -> dict[str, Any]:
        return self.data["ai"]

    @property
    def checks(self) -> dict[str, Any]:
        return self.data["checks"]

    def seen_icon_libs(self) -> list[str]:
        """Icon-Bibliotheken, die der Browser in den letzten 30 Tagen gemeldet hat."""
        from datetime import datetime, timedelta, timezone  # noqa: PLC0415

        limit = datetime.now(timezone.utc) - timedelta(days=SEEN_DAYS)
        out = []
        for prefix, at in (self.data.get("seen_icon_libs") or {}).items():
            try:
                when = datetime.fromisoformat(at)
            except ValueError:
                continue
            if when.tzinfo is None:
                when = when.replace(tzinfo=timezone.utc)
            if when >= limit:
                out.append(prefix)
        return sorted(out)

    async def async_mark_icon_libs(self, prefixes: list[str]) -> bool:
        """Vom Browser gemeldete Icon-Bibliotheken merken (höchstens einmal am Tag je Kürzel speichern)."""
        from datetime import datetime, timedelta, timezone  # noqa: PLC0415

        await self.async_ready()
        now = datetime.now(timezone.utc)
        seen = dict(self.data.get("seen_icon_libs") or {})
        changed = False
        for p in prefixes or []:
            p = str(p).lower()
            if not _ICON_LIB_RE.match(p):
                continue
            try:
                last = datetime.fromisoformat(seen.get(p, ""))
            except ValueError:
                last = None
            if last is None or now - last > timedelta(days=1):
                seen[p] = now.isoformat(timespec="seconds")
                changed = True
        if not changed:
            return False
        async with self._lock:
            # die zuletzt gesehenen behalten, wenn es zu viele werden
            keep = dict(sorted(seen.items(), key=lambda kv: kv[1], reverse=True)[:MAX_SEEN])
            self.data = normalize({**self.data, "seen_icon_libs": keep})
            await self._store.async_save(self.data)
        return True

    def add_listener(self, cb) -> None:
        self._listeners.append(cb)

    async def async_update(self, section: str, values: dict[str, Any]) -> dict[str, Any]:
        """Teil der Einstellungen ändern (``section`` = "ai" oder "checks")."""
        await self.async_ready()
        if section not in ("ai", "checks"):
            raise ValueError(section)
        async with self._lock:
            merged = {**self.data, section: {**self.data[section], **(values or {})}}
            self.data = normalize(merged)
            await self._store.async_save(self.data)
        for cb in list(self._listeners):
            try:
                cb(section)
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Einstellungs-Hinweis fehlgeschlagen: %s", err)
        return self.data
