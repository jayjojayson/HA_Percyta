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
        "checks": {"types_off": [], "except_floors": [], "except_areas": [], "except_refs": []},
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
