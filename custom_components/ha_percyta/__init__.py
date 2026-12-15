"""HA Percyta – Home Assistant Permissions & Privacy Scanner.

Scannt Integrationen, Add-ons, Custom-Cards, Blueprints, Benutzer, Tokens sowie
gespeicherte API-Keys/Secrets und bewertet System-Zugriffe (GPS, Kamera, Root …).
Zusätzlich werden Speicher-, CPU- und RAM-Auslastung erfasst.
Läuft vollständig lokal innerhalb von Home Assistant – ohne Token, ohne REST-API.
"""

from __future__ import annotations

import asyncio
import logging

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CoreState, HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers.start import async_at_started

from .const import CONF_IGNORE_LABELS, DOMAIN, FIRST_SCAN_DELAY, SERVICE_EXPORT, SERVICE_SCAN
from .coordinator import HAPercytaCoordinator
from .ai import async_guard_ai, async_setup_ai
from .panel_setup import _get_tools, async_remove_frontend, async_setup_frontend
from .settings import PercytaSettings
from .report import generate_report

_LOGGER = logging.getLogger(__name__)

PLATFORMS = ["sensor", "button", "select"]


def _has_coordinator(hass: HomeAssistant) -> bool:
    """Prüft, ob noch mindestens ein Coordinator (= Entry) aktiv ist."""
    return any(
        isinstance(v, HAPercytaCoordinator) for v in hass.data.get(DOMAIN, {}).values()
    )


async def _async_frontend(hass: HomeAssistant) -> None:
    """Panel, WebSocket-Befehle und Datenbank-Werkzeuge bereitstellen.

    Ein Fehler hier darf die Integration nie stoppen – er wird aber deutlich protokolliert.
    """
    try:
        await async_setup_frontend(hass)
    except Exception:  # noqa: BLE001
        _LOGGER.exception("HA Percyta: Panel konnte nicht eingerichtet werden")


def _options_key(options: dict) -> dict:
    """Optionen ohne die, die keinen Neustart der Integration brauchen."""
    return {k: v for k, v in dict(options).items() if k != CONF_IGNORE_LABELS}


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Integration aus einem Config-Entry aufsetzen.

    Home Assistant wartet beim Start auf jede Integration. Deshalb passiert hier nur das
    Nötigste ohne Datei-Zugriffe: Sensoren, Dienste und WebSocket-Befehle. Panel,
    gespeicherte Stände und der erste Scan folgen im Hintergrund.
    """
    coordinator = HAPercytaCoordinator(hass, entry)
    coordinator.options_seen = _options_key(entry.options)
    starting = hass.state is not CoreState.running

    domain_data = hass.data.setdefault(DOMAIN, {})
    domain_data[entry.entry_id] = coordinator
    # Einstellungen aus dem Panel (KI-Zugriff, Prüfungen) – geladen im Hintergrund.
    settings = domain_data.get("_settings")
    if settings is None:
        settings = domain_data["_settings"] = PercytaSettings(hass)
    # KI-Schnittstelle (ab HA 2026.11). Ohne Freigabe im Panel gibt sie keine Werkzeuge heraus.
    if "_ai_unreg" not in domain_data:
        domain_data["_ai_unreg"] = async_setup_ai(hass)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    _register_services(hass)

    async def _prepare() -> None:
        # Panel (inkl. WebSocket-Befehle) und gespeicherte Stände – parallel, im Hintergrund.
        await asyncio.gather(_async_frontend(hass), coordinator.async_ready(), settings.async_load())
        tools = _get_tools(hass)
        if tools is not None:
            await tools.async_ready()

    entry.async_create_background_task(hass, _prepare(), "ha_percyta_prepare")

    async def _first_scan() -> None:
        # Kein Scan während Home Assistant startet. Der erste Scan läuft, sobald das Panel
        # geöffnet wird – spätestens FIRST_SCAN_DELAY Sekunden nach dem Start (None = nur
        # beim Öffnen). Beim Neuladen der Integration sofort.
        if starting:
            try:
                async with asyncio.timeout(FIRST_SCAN_DELAY):
                    await coordinator.first_scan_wanted.wait()
            except TimeoutError:
                pass
        if coordinator.data is None and not coordinator.scanning:
            await coordinator.async_refresh()
        coordinator.first_scan_done = True

    async def _at_started(_hass: HomeAssistant) -> None:
        entry.async_create_background_task(hass, _first_scan(), "ha_percyta_first_scan")

    entry.async_on_unload(async_at_started(hass, _at_started))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Integration entladen."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        hass.data[DOMAIN].pop(entry.entry_id, None)
        if not _has_coordinator(hass):
            unreg = hass.data[DOMAIN].pop("_ai_unreg", None)
            if callable(unreg):
                unreg()
            hass.services.async_remove(DOMAIN, SERVICE_SCAN)
            hass.services.async_remove(DOMAIN, SERVICE_EXPORT)
            # Beim Neuladen bleibt das Panel stehen (sonst verschwindet es kurz aus der
            # Seitenleiste – oder ganz, wenn das erneute Einrichten scheitert). Entfernt
            # wird es nur, wenn die Integration deaktiviert oder gelöscht wird.
            if entry.disabled_by:
                async_remove_frontend(hass)
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Integration gelöscht → Panel aus der Seitenleiste entfernen."""
    if not _has_coordinator(hass):
        async_remove_frontend(hass)


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Nach Options-Änderung neu laden (z. B. Intervall/Auto-Scan).

    Ändern sich nur die ignorierten Labels, genügt ein neuer Scan – ohne Neuladen.
    """
    coordinator = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if isinstance(coordinator, HAPercytaCoordinator) and coordinator.options_seen == _options_key(entry.options):
        await coordinator.async_request_refresh()
        return
    await hass.config_entries.async_reload(entry.entry_id)


def _get_coordinator(hass: HomeAssistant) -> HAPercytaCoordinator | None:
    """Ersten verfügbaren Coordinator zurückgeben."""
    for value in hass.data.get(DOMAIN, {}).values():
        if isinstance(value, HAPercytaCoordinator):
            return value
    return None


def _register_services(hass: HomeAssistant) -> None:
    """Services registrieren (nur einmal)."""
    if hass.services.has_service(DOMAIN, SERVICE_SCAN):
        return

    async def handle_scan(call: ServiceCall) -> dict:
        await async_guard_ai(hass, call.context, "scan", f"{DOMAIN}.{SERVICE_SCAN}")
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            return {"error": "HA Percyta ist nicht eingerichtet."}
        await coordinator.async_request_refresh()
        data = coordinator.data or {}
        return {
            "counts": data.get("counts", {}),
            "report_path": data.get("report_path"),
        }

    async def handle_export(call: ServiceCall) -> dict:
        await async_guard_ai(hass, call.context, "export", f"{DOMAIN}.{SERVICE_EXPORT}")
        coordinator = _get_coordinator(hass)
        if coordinator is None or not coordinator.data:
            return {"error": "Noch keine Scan-Daten vorhanden. Erst 'scan' ausführen."}
        markdown = await hass.async_add_executor_job(
            generate_report, coordinator.data
        )
        return {
            "report_path": coordinator.data.get("report_path"),
            "markdown": markdown,
        }

    hass.services.async_register(
        DOMAIN,
        SERVICE_SCAN,
        handle_scan,
        schema=vol.Schema({}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT,
        handle_export,
        schema=vol.Schema({}),
        supports_response=SupportsResponse.ONLY,
    )
