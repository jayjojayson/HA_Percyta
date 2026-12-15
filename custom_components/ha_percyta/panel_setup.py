"""Registrierung des HA-Percyta-Report-Panels und des WebSocket-Befehls."""

from __future__ import annotations

import logging
import os
import time
from typing import Any

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .automation_test import async_test_automation
from .build_envs import BuildEnvError, async_esphome_info, async_esphome_job, async_esphome_start
from .hacs_tools import HacsError, async_hacs_remove
from .ai import AI_SUPPORTED, tool_catalog
from .ai import API_ID as AI_API_ID
from .care import care_summary
from .findings import TYPE_SOURCES
from .const import (
    APP_NAME,
    CONF_ALLOW_REVEAL,
    CONF_IGNORE_LABELS,
    DB_MAX_IDS,
    DEFAULT_ALLOW_REVEAL,
    DOMAIN,
    PANEL_ICON,
    PANEL_LOGO_URL,
    PANEL_STATIC_URL,
    PANEL_TITLE,
    PANEL_URL_PATH,
    REVEAL_RATE_LIMIT,
    REVEAL_RATE_WINDOW,
    SIGNAL_SCAN_PROGRESS,
    VERSION,
    WS_TYPE_AUTOMATION_TEST,
    WS_TYPE_CONFIG_DELETE,
    WS_TYPE_DB_BACKUP,
    WS_TYPE_DB_BACKUP_DELETE,
    WS_TYPE_DB_CLEANUP,
    WS_TYPE_DB_CLEANUP_PREVIEW,
    WS_TYPE_DB_INFO,
    WS_TYPE_DB_LIST,
    WS_TYPE_DB_LOG,
    WS_TYPE_DB_PURGE,
    WS_TYPE_DB_RENAME,
    WS_TYPE_DB_REPLACE,
    WS_TYPE_DEVICE_REMOVE,
    WS_TYPE_ENTITY_DISABLE,
    WS_TYPE_ENTRY_RELOAD,
    WS_TYPE_JOB_STATUS,
    WS_TYPE_LOG_ACK,
    WS_TYPE_ORPHAN_OK,
    WS_TYPE_CARE_HISTORY,
    WS_TYPE_BUILD_ENV,
    WS_TYPE_TTS_CLEAR,
    WS_TYPE_HACS_REMOVE,
    WS_TYPE_CARE_SUMMARY,
    WS_TYPE_SETTINGS_GET,
    WS_TYPE_SETTINGS_SET,
    CARD_STATIC_URL,
    WS_TYPE_PENDING_CLEANUP,
    WS_TYPE_REGISTRY_REMOVE,
    WS_TYPE_REPORT,
    WS_TYPE_RESOLVED_CLEAR,
    WS_TYPE_REVEAL_SECRET,
    WS_TYPE_SCAN_SUBSCRIBE,
    WS_TYPE_SET_FINDING_STATE,
    WS_TYPE_SET_IGNORE_LABELS,
    WS_TYPE_SET_OVERRIDE,
    WS_TYPE_TOKEN_REVOKE,
)
from .coordinator import HAPercytaCoordinator
from .db_tools import DbToolError, DbTools
from .report import generate_report
from .scanner import resolve_secret_value

_LOGGER = logging.getLogger(__name__)

_WS_FLAG = "_ws_registered"
_TOOLS = "_tools"
_REVEAL_HITS = "_reveal_hits"

EMPTY_REPORT = (
    f"# 🛡️ {APP_NAME}\n\nNoch kein Scan-Ergebnis vorhanden.\n\n"
    "Bitte oben **Neu scannen** drücken oder den Button "
    "*HA Percyta Scan starten* nutzen."
)


def _get_coordinator(hass: HomeAssistant) -> HAPercytaCoordinator | None:
    for value in hass.data.get(DOMAIN, {}).values():
        if isinstance(value, HAPercytaCoordinator):
            return value
    return None


@callback
def _register_ws(hass: HomeAssistant) -> None:
    """WebSocket-Befehl zum Abrufen des Reports registrieren (einmalig)."""
    if hass.data.get(DOMAIN, {}).get(_WS_FLAG):
        return

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_REPORT})
    @websocket_api.require_admin
    @callback
    def ws_get_report(hass, connection, msg):
        coordinator = _get_coordinator(hass)
        data = coordinator.data if coordinator else None
        if coordinator is not None and data is None:
            coordinator.request_first_scan()  # Panel geöffnet → ersten Scan nicht länger aufschieben
        connection.send_result(
            msg["id"],
            {
                "data": data,
                "markdown": generate_report(data) if data else EMPTY_REPORT,
                "generated_at": data.get("generated_at") if data else None,
                "version": VERSION,
            },
        )

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_SET_OVERRIDE,
            vol.Required("entry_id"): str,
            vol.Optional("level"): vol.Any(None, str),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_set_override(hass, connection, msg):
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(
                msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet."
            )
            return
        result = await coordinator.async_set_override(
            msg["entry_id"], msg.get("level")
        )
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_REVEAL_SECRET,
            vol.Required("entry_id"): vol.All(str, vol.Length(min=1, max=64)),
            vol.Required("source"): vol.In(["data", "options"]),
            vol.Required("key"): vol.All(str, vol.Length(min=1, max=200)),
            vol.Optional("purpose", default="show"): vol.In(["show", "copy"]),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_reveal_secret(hass, connection, msg):
        """Klartext eines erkannten Secrets – nur Admins, auf Klick, begrenzt und protokolliert.

        * Abschaltbar über die Option "Klartext-Anzeige erlauben".
        * Höchstens REVEAL_RATE_LIMIT Abrufe je Benutzer in REVEAL_RATE_WINDOW Sekunden.
        * Nur Felder, die als Secret erkannt werden (keine beliebige Konfiguration).
        * Jeder Abruf landet im Protokoll (ohne den Wert) und im HA-Log.
        """
        coordinator = _get_coordinator(hass)
        user = connection.user
        user_name = getattr(user, "name", None) or getattr(user, "id", "?")
        if coordinator is None or not coordinator.entry.options.get(
            CONF_ALLOW_REVEAL, DEFAULT_ALLOW_REVEAL
        ):
            connection.send_error(msg["id"], "not_allowed", "Klartext-Anzeige ist deaktiviert.")
            return
        hits = hass.data.setdefault(DOMAIN, {}).setdefault(_REVEAL_HITS, {})
        now = time.monotonic()
        recent = [t for t in hits.get(user.id, []) if now - t < REVEAL_RATE_WINDOW]
        if len(recent) >= REVEAL_RATE_LIMIT:
            hits[user.id] = recent
            connection.send_error(msg["id"], "rate_limited", "Zu viele Abrufe – bitte kurz warten.")
            return
        recent.append(now)
        hits[user.id] = recent

        entry = hass.config_entries.async_get_entry(msg["entry_id"])
        value = (
            resolve_secret_value(getattr(entry, msg["source"], None), msg["key"])
            if entry is not None
            else None
        )
        tools = _get_tools(hass)
        target = f"{entry.domain if entry else '?'} / {msg['source']}.{msg['key']}"
        if tools is not None:
            await tools.async_log(user_name, "secret_" + msg["purpose"], value is not None, target=target)
        if value is None:
            connection.send_error(msg["id"], "not_found", "Secret nicht gefunden.")
            return
        _LOGGER.warning("HA Percyta: Secret %s wurde von %s abgerufen (%s)", target, user_name, msg["purpose"])
        connection.send_result(msg["id"], {"value": value})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_SET_FINDING_STATE,
            vol.Required("ids"): vol.All([str], vol.Length(min=1, max=500)),
            vol.Required("status"): vol.In(["open", "known", "snoozed", "hidden"]),
            vol.Optional("days"): vol.All(int, vol.Range(min=1, max=365)),
            vol.Optional("note"): vol.All(str, vol.Length(max=200)),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_set_finding_state(hass, connection, msg):
        """Status von Befunden ändern (betrifft nur Percytas eigene Liste, nicht HA)."""
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(
                msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet."
            )
            return
        result = await coordinator.async_set_finding_state(
            msg["ids"], msg["status"], msg.get("days"), msg.get("note")
        )
        connection.send_result(msg["id"], result)

    # ------------------------------------------------------------------ #
    # Datenbank-Werkzeuge
    # ------------------------------------------------------------------ #
    backup_choice = vol.In(["db_copy", "db_copy_replace", "ha_backup", "skip"])
    entity_list = vol.All([vol.All(str, vol.Length(min=3, max=255))], vol.Length(min=1, max=DB_MAX_IDS))

    async def _run(connection, msg, coro_fn):
        tools = _get_tools(hass)
        if tools is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        user = getattr(connection.user, "name", None) or getattr(connection.user, "id", None)
        await tools.async_ready()
        try:
            if msg.get("background"):
                # Als Hintergrund-Auftrag starten; das Panel fragt den Fortschritt ab.
                params = {k: v for k, v in msg.items() if k in ("ids", "old", "new", "kind", "keep_days", "scopes", "repack", "mode", "purge_scopes")}
                if msg.get("purge_ids"):
                    params["count"] = len(msg["purge_ids"])
                if "ids" in params:
                    params["count"] = len(params["ids"])
                    params["ids"] = params["ids"][:20]
                job = tools.start_job(msg["type"].split("/", 1)[-1], lambda: coro_fn(tools, user), params)
                connection.send_result(msg["id"], {"job": job})
                return
            result = await coro_fn(tools, user)
        except DbToolError as err:
            connection.send_result(msg["id"], {"error": err.code, "message": str(err), "params": err.params})
            return
        except Exception as err:  # noqa: BLE001
            _LOGGER.exception("HA Percyta: Datenbank-Aktion fehlgeschlagen")
            connection.send_result(msg["id"], {"error": "action_failed", "message": str(err)})
            return
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_DB_INFO, vol.Optional("ids", default=[]): vol.All([str], vol.Length(max=50))}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_info(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_info(msg["ids"]))

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_DB_BACKUP, vol.Optional("background", default=False): bool, vol.Required("kind"): vol.In(["db_copy", "db_copy_replace", "ha_backup"])}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_backup(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_backup(msg["kind"], u))

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_DB_BACKUP_DELETE, vol.Required("name"): vol.All(str, vol.Length(max=64))}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_backup_delete(hass, connection, msg):
        async def _do(t, u):
            await t.async_delete_copy(msg["name"], u)
            return {"success": True}

        await _run(connection, msg, _do)

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DB_PURGE, vol.Optional("background", default=False): bool,
            vol.Required("ids"): entity_list,
            vol.Required("scopes"): vol.All(
                [vol.In(["states", "statistics", "statistics_short", "statistics_long"])], vol.Length(min=1, max=4)
            ),
            vol.Optional("keep_days", default=0): vol.All(int, vol.Range(min=0, max=3650)),
            vol.Required("backup"): backup_choice,
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_purge(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_purge(msg["ids"], msg["scopes"], msg["backup"], u, msg["keep_days"]))

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_DB_LIST})
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_list(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_list())

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DB_CLEANUP, vol.Optional("background", default=False): bool,
            vol.Required("keep_days"): vol.All(int, vol.Range(min=1, max=3650)),
            vol.Optional("repack", default=False): bool,
            vol.Optional("mode", default="purge"): vol.In(["purge", "repack"]),
            # Veraltet (löschte alle Datenleichen) – wird ignoriert, nur noch aus Kompatibilität erlaubt.
            vol.Optional("purge_orphans", default=False): bool,
            vol.Optional("purge_ids", default=[]): vol.All([vol.All(str, vol.Length(min=3, max=255))], vol.Length(max=2000)),
            vol.Optional("purge_scopes", default=[]): vol.All(
                [vol.In(["states", "statistics_short", "statistics_long"])], vol.Length(max=3)
            ),
            vol.Required("backup"): backup_choice,
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_cleanup(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_cleanup(msg["keep_days"], msg["repack"], msg["backup"], u,
                                                              repack_only=msg.get("mode") == "repack",
                                                              purge_ids=msg.get("purge_ids") or [],
                                                              purge_scopes=msg.get("purge_scopes") or []))

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_DB_CLEANUP_PREVIEW, vol.Required("keep_days"): vol.All(int, vol.Range(min=1, max=3650))}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_cleanup_preview(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_cleanup_preview(msg["keep_days"]))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_REGISTRY_REMOVE, vol.Optional("background", default=False): bool,
            vol.Required("ids"): entity_list,
            vol.Optional("purge_data", default=False): bool,
            vol.Required("backup"): backup_choice,
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_registry_remove(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_registry_remove(msg["ids"], msg["purge_data"], msg["backup"], u))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_TOKEN_REVOKE,
            vol.Required("token_id"): vol.All(str, vol.Length(min=1, max=128)),
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_token_revoke(hass, connection, msg):
        own = getattr(connection, "refresh_token_id", None)
        await _run(connection, msg, lambda t, u: t.async_revoke_token(msg["token_id"], own, u))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DB_RENAME, vol.Optional("background", default=False): bool,
            vol.Required("old"): vol.All(str, vol.Length(max=255)),
            vol.Required("new"): vol.All(str, vol.Length(max=255)),
            vol.Required("backup"): backup_choice,
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_rename(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_rename(msg["old"], msg["new"], msg["backup"], u))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DB_REPLACE, vol.Optional("background", default=False): bool,
            vol.Required("old"): vol.All(str, vol.Length(max=255)),
            vol.Required("new"): vol.All(str, vol.Length(max=255)),
            vol.Optional("remove_old", default=False): bool,
            vol.Optional("purge_new", default=False): bool,
            vol.Optional("force", default=False): bool,
            vol.Required("backup"): backup_choice,
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_replace(hass, connection, msg):
        await _run(
            connection, msg,
            lambda t, u: t.async_replace(
                msg["old"], msg["new"], remove_old=msg["remove_old"], purge_new=msg["purge_new"],
                force=msg["force"], backup=msg["backup"], user=u,
            ),
        )

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_JOB_STATUS})
    @websocket_api.require_admin
    @callback
    def ws_job_status(hass, connection, msg):
        tools = _get_tools(hass)
        connection.send_result(msg["id"], {"job": tools.job_public() if tools else None})

    websocket_api.async_register_command(hass, ws_job_status)

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DB_LOG,
            vol.Optional("clear"): True,
            vol.Optional("keep_days"): vol.All(vol.Coerce(int), vol.Range(min=0, max=365)),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_db_log(hass, connection, msg):
        tools = _get_tools(hass)
        if tools is None:
            connection.send_result(msg["id"], {"entries": [], "keep_days": 0})
            return
        await tools.async_ready()
        removed = None
        if msg.get("clear"):
            removed = await tools.async_log_clear()
        if "keep_days" in msg:
            await tools.async_log_keep(msg["keep_days"])
        connection.send_result(msg["id"], {"entries": list(reversed(tools.audit)), "keep_days": tools.log_keep_days,
                                           "removed": removed})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_SET_IGNORE_LABELS,
            vol.Required("labels"): vol.All([vol.All(str, vol.Length(min=1, max=100))], vol.Length(max=50)),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_set_ignore_labels(hass, connection, msg):
        """Labels, deren Objekte nicht bewertet werden – wie in den Optionen der Integration."""
        entries = hass.config_entries.async_entries(DOMAIN)
        if not entries:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        entry = entries[0]
        labels = list(dict.fromkeys(msg["labels"]))
        options = dict(entry.options)
        options[CONF_IGNORE_LABELS] = labels
        # Gespeichert wie über „Konfigurieren“. Nur die Labels geändert → kein Neuladen der
        # Integration, der Update-Listener startet lediglich einen neuen Scan.
        hass.config_entries.async_update_entry(entry, options=options)
        connection.send_result(msg["id"], {"success": True, "labels": labels})

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_ENTITY_DISABLE, vol.Required("ids"): entity_list, vol.Required("confirm"): True}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_entity_disable(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_disable_entities(msg["ids"], u))

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_ENTRY_RELOAD, vol.Required("entry_id"): vol.All(str, vol.Length(min=1, max=64))}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_entry_reload(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_reload_entry(msg["entry_id"], u))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_DEVICE_REMOVE, vol.Optional("background", default=False): bool,
            vol.Required("ids"): vol.All([vol.All(str, vol.Length(min=1, max=64))], vol.Length(min=1, max=200)),
            vol.Required("backup"): vol.In(["ha_backup", "skip"]),
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_device_remove(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_remove_devices(msg["ids"], msg["backup"], u))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_CONFIG_DELETE,
            vol.Required("kind"): vol.In(["area", "floor", "label", "blueprint"]),
            vol.Required("ids"): vol.All([vol.All(str, vol.Length(min=1, max=255))], vol.Length(min=1, max=200)),
            vol.Required("backup"): vol.In(["ha_backup", "skip"]),
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_config_delete(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_config_delete(msg["kind"], msg["ids"], msg["backup"], u))

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_PENDING_CLEANUP})
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_pending_cleanup(hass, connection, msg):
        await _run(connection, msg, lambda t, u: t.async_pending_info())

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_SCAN_SUBSCRIBE})
    @websocket_api.require_admin
    @callback
    def ws_scan_subscribe(hass, connection, msg):
        """Scan-Fortschritt abonnieren: erst der aktuelle Stand, dann jede Änderung."""

        @callback
        def forward(status):
            connection.send_message(websocket_api.event_message(msg["id"], status))

        connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_SCAN_PROGRESS, forward)
        connection.send_result(msg["id"])
        coordinator = _get_coordinator(hass)
        forward(coordinator.scan_status() if coordinator else {"running": False})

    @websocket_api.websocket_command(
        {vol.Required("type"): WS_TYPE_AUTOMATION_TEST, vol.Required("entity_id"): vol.All(str, vol.Length(min=12, max=255))}
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_automation_test(hass, connection, msg):
        try:
            result = await async_test_automation(hass, msg["entity_id"], getattr(connection.user, "id", None))
        except Exception as err:  # noqa: BLE001
            _LOGGER.exception("HA Percyta: Automation-Test fehlgeschlagen")
            result = {"error": "action_failed", "message": str(err)}
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_RESOLVED_CLEAR})
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_resolved_clear(hass, connection, msg):
        """Liste „Zuletzt behoben“ leeren (offene Befunde bleiben unverändert)."""
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        connection.send_result(msg["id"], await coordinator.async_clear_resolved())

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_LOG_ACK,
            vol.Required("keys"): vol.All([vol.All(str, vol.Match(r"^[0-9a-f]{16}$"))], vol.Length(min=1, max=500)),
            vol.Optional("ack", default=True): bool,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_log_ack(hass, connection, msg):
        """Fehler aus dem System-Log quittieren bzw. wieder öffnen (nur Percytas eigene Liste)."""
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        connection.send_result(msg["id"], await coordinator.async_ack_log(msg["keys"], msg["ack"]))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_ORPHAN_OK,
            vol.Required("ids"): vol.All([vol.All(str, vol.Match(r"^[a-z0-9_]+\.[a-z0-9_]+$"))], vol.Length(min=1, max=500)),
            vol.Optional("ok", default=True): bool,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_orphan_ok(hass, connection, msg):
        """Datenleichen als gewollt markieren bzw. die Markierung aufheben (nur Percytas eigene Liste)."""
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        connection.send_result(msg["id"], await coordinator.async_orphan_ok(msg["ids"], msg["ok"]))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_CARE_HISTORY,
            vol.Optional("add"): {
                vol.Required("t"): vol.All(str, vol.Length(min=10, max=40)),
                vol.Required("s"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
            },
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_care_history(hass, connection, msg):
        """Verlauf des Pflegebedarfs (nur Percytas eigener Speicher)."""
        coordinator = _get_coordinator(hass)
        if coordinator is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        connection.send_result(msg["id"], await coordinator.async_care_history(msg.get("add")))

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_BUILD_ENV,
            vol.Required("action"): vol.In(["info", "reset", "prune", "job"]),
            vol.Optional("job_id"): vol.All(str, vol.Length(min=1, max=80)),
            vol.Optional("confirm"): bool,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_build_env(hass, connection, msg):
        """ESPHome Device Builder: Info, Build-Umgebung zurücksetzen, Veraltetes entfernen, Auftragsstand."""
        action = msg["action"]
        user = getattr(connection.user, "name", None) or getattr(connection.user, "id", None)
        try:
            if action == "info":
                result = await async_esphome_info(hass)
            elif action == "job":
                result = await async_esphome_job(hass, msg.get("job_id") or "")
            else:
                if not msg.get("confirm"):
                    connection.send_result(msg["id"], {"error": "confirm_required"})
                    return
                result = await async_esphome_start(hass, action)
                tools = _get_tools(hass)
                if tools is not None:
                    await tools.async_log(user, "esphome_" + action, True, target="ESPHome Device Builder")
                _LOGGER.warning("HA Percyta: ESPHome %s von %s gestartet", "Build-Umgebung zurücksetzen" if action == "reset" else "Veraltetes entfernen", user)
        except BuildEnvError as err:
            if action in ("reset", "prune"):
                tools = _get_tools(hass)
                if tools is not None:
                    await tools.async_log(user, "esphome_" + action, False, target="ESPHome Device Builder", error=err.code)
            connection.send_result(msg["id"], {"error": err.code, "message": str(err) if str(err) != err.code else ""})
            return
        except Exception as err:  # noqa: BLE001
            _LOGGER.exception("HA Percyta: ESPHome-Aktion fehlgeschlagen")
            connection.send_result(msg["id"], {"error": "action_failed", "message": str(err)})
            return
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_TTS_CLEAR})
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_tts_clear(hass, connection, msg):
        """TTS-Cache leeren – über die Home-Assistant-Aktion tts.clear_cache."""
        user = getattr(connection.user, "name", None) or getattr(connection.user, "id", None)
        tools = _get_tools(hass)
        if not hass.services.has_service("tts", "clear_cache"):
            connection.send_result(msg["id"], {"error": "tts_unavailable"})
            return
        try:
            await hass.services.async_call("tts", "clear_cache", {}, blocking=True, context=connection.context(msg))
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("HA Percyta: TTS-Cache leeren fehlgeschlagen: %s", err)
            if tools is not None:
                await tools.async_log(user, "tts_clear", False, error=str(err)[:200])
            connection.send_result(msg["id"], {"error": "action_failed", "message": str(err)})
            return
        if tools is not None:
            await tools.async_log(user, "tts_clear", True, target="tts.clear_cache")
        connection.send_result(msg["id"], {"ok": True})

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_CARE_SUMMARY})
    @websocket_api.async_response
    async def ws_care_summary(hass, connection, msg):
        """Pflege-Center für Card und Badge. Nicht-Admins bekommen nur Wert und Stufe."""
        coordinator = _get_coordinator(hass)
        data = getattr(coordinator, "data", None) if coordinator is not None else None
        admin = bool(getattr(connection.user, "is_admin", False))
        try:
            out = care_summary(hass, data, full=admin)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Pflegebedarf nicht berechenbar: %s", err)
            out = {"ready": False}
        if admin and coordinator is not None:
            out["history"] = list(getattr(coordinator, "care_history", []) or [])[-60:]
        out["admin"] = admin
        connection.send_result(msg["id"], out)

    @websocket_api.websocket_command({vol.Required("type"): WS_TYPE_SETTINGS_GET})
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_settings_get(hass, connection, msg):
        """Einstellungen (KI-Zugriff, Prüfungen) samt Werkzeug-Liste für die Panel-Seiten."""
        settings = hass.data.get(DOMAIN, {}).get("_settings")
        if settings is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        await settings.async_ready()
        connection.send_result(msg["id"], {
            "settings": settings.data,
            "ai_supported": AI_SUPPORTED,
            "ai_tools": tool_catalog(),
            "ai_selected_in": _llm_selected_in(hass),
            "ai_mcp": _mcp_status(hass),
            "check_types": sorted(TYPE_SOURCES),
        })

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_SETTINGS_SET,
            vol.Required("section"): vol.In(["ai", "checks"]),
            vol.Required("values"): dict,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_settings_set(hass, connection, msg):
        """Einstellungen ändern (Werte werden geprüft und auf erlaubte Inhalte begrenzt)."""
        user = getattr(connection.user, "name", None) or getattr(connection.user, "id", None)
        settings = hass.data.get(DOMAIN, {}).get("_settings")
        if settings is None:
            connection.send_error(msg["id"], "not_ready", "HA Percyta ist nicht eingerichtet.")
            return
        before = dict(settings.data.get(msg["section"]) or {})
        data = await settings.async_update(msg["section"], msg["values"])
        after = data.get(msg["section"]) or {}
        tools = _get_tools(hass)
        if tools is not None:
            changed = sorted(k for k in after if after.get(k) != before.get(k))
            await tools.async_log(user, "settings_" + msg["section"], True, target=", ".join(changed) or None,
                                  ai_enabled=after.get("enabled") if msg["section"] == "ai" else None,
                                  ai_changes=after.get("allow_changes") if msg["section"] == "ai" else None)
        connection.send_result(msg["id"], {"settings": data})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): WS_TYPE_HACS_REMOVE,
            vol.Required("repository"): vol.All(str, vol.Match(r"^\d{1,20}$")),
            vol.Required("confirm"): True,
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_hacs_remove(hass, connection, msg):
        """Aus HACS installierte Integration/Card deinstallieren (wie in HACS selbst)."""
        user = getattr(connection.user, "name", None) or getattr(connection.user, "id", None)
        tools = _get_tools(hass)
        try:
            result = await async_hacs_remove(hass, msg["repository"])
        except HacsError as err:
            if tools is not None:
                await tools.async_log(user, "hacs_remove", False, target=msg["repository"], error=err.code)
            connection.send_result(msg["id"], {"error": err.code, "message": str(err) if str(err) != err.code else ""})
            return
        if tools is not None:
            await tools.async_log(user, "hacs_remove", True, target=result.get("name"))
        _LOGGER.warning("HA Percyta: %s über HACS deinstalliert von %s", result.get("name"), user)
        coordinator = _get_coordinator(hass)
        if coordinator is not None:
            hass.async_create_task(coordinator.async_request_refresh())
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_percyta/icon_libs_seen",
            vol.Required("prefixes"): vol.All([vol.All(str, vol.Length(min=1, max=32))], vol.Length(max=100)),
        }
    )
    @websocket_api.require_admin
    @websocket_api.async_response
    async def ws_icon_libs_seen(hass, connection, msg):
        """Icon-Bibliotheken, die im Browser angemeldet sind (window.customIcons) – gelten 30 Tage als installiert."""
        settings = hass.data.get(DOMAIN, {}).get("_settings")
        changed = False
        if settings is not None:
            changed = await settings.async_mark_icon_libs(msg["prefixes"])
        connection.send_result(msg["id"], {"changed": changed})

    for handler in (ws_scan_subscribe, ws_automation_test, ws_resolved_clear, ws_log_ack, ws_orphan_ok, ws_care_history, ws_build_env, ws_tts_clear, ws_hacs_remove,
                    ws_care_summary, ws_settings_get, ws_settings_set, ws_icon_libs_seen):
        websocket_api.async_register_command(hass, handler)

    for handler in (ws_entity_disable, ws_entry_reload, ws_device_remove, ws_config_delete, ws_pending_cleanup):
        websocket_api.async_register_command(hass, handler)

    for handler in (ws_db_info, ws_db_backup, ws_db_backup_delete, ws_db_purge, ws_db_rename, ws_db_replace, ws_db_log,
                    ws_db_list, ws_db_cleanup, ws_db_cleanup_preview, ws_registry_remove, ws_token_revoke):
        websocket_api.async_register_command(hass, handler)

    websocket_api.async_register_command(hass, ws_get_report)
    websocket_api.async_register_command(hass, ws_set_finding_state)
    websocket_api.async_register_command(hass, ws_reveal_secret)
    websocket_api.async_register_command(hass, ws_set_override)
    websocket_api.async_register_command(hass, ws_set_ignore_labels)
    hass.data.setdefault(DOMAIN, {})[_WS_FLAG] = True


def _llm_selected_in(hass: HomeAssistant) -> list[str]:
    """Wo die Schnittstelle „HA Percyta“ ausgewählt ist (KI-Assistenten, MCP-Server)."""
    out: list[str] = []
    for entry in hass.config_entries.async_entries():
        if entry.domain == "mcp_server":  # MCP-Server: eigener Status (_mcp_status)
            continue
        sources = [(entry.title, entry.options), (entry.title, entry.data)]
        for sub in (getattr(entry, "subentries", None) or {}).values():
            sources.append((getattr(sub, "title", None) or entry.title, getattr(sub, "data", None) or {}))
        for title, conf in sources:
            apis = conf.get("llm_hass_api") if isinstance(conf, dict) or hasattr(conf, "get") else None
            if isinstance(apis, str):
                apis = [apis]
            if isinstance(apis, (list, tuple)) and AI_API_ID in apis:
                name = f"{title} ({entry.domain})" if title else entry.domain
                if name not in out:
                    out.append(name)
    return out


def _mcp_status(hass: HomeAssistant) -> dict[str, Any]:
    """Stand des MCP-Servers von Home Assistant (für die Anleitung auf der Seite „KI-Zugriff“)."""
    try:
        from homeassistant.const import MAJOR_VERSION, MINOR_VERSION  # noqa: PLC0415

        own_url = (MAJOR_VERSION, MINOR_VERSION) >= (2026, 12)  # /api/mcp/<API-ID> gibt es ab 2026.12
    except Exception:  # noqa: BLE001
        own_url = False
    entries = hass.config_entries.async_entries("mcp_server")
    if not entries:
        return {"installed": False, "own_url": own_url, "api_id": AI_API_ID}
    entry = entries[0]
    data = entry.data or {}
    apis = data.get("llm_hass_api") or []
    if isinstance(apis, str):
        apis = [apis]
    state = getattr(entry.state, "value", str(entry.state))
    return {
        "installed": True,
        "loaded": state == "loaded",
        "all": bool(data.get("all_llm_apis")),
        "selected": AI_API_ID in apis,
        "read_only": bool(data.get("read_only")),
        "own_url": own_url,
        "api_id": AI_API_ID,
    }


def _get_tools(hass: HomeAssistant) -> DbTools | None:
    return hass.data.get(DOMAIN, {}).get(_TOOLS)


async def async_setup_frontend(hass: HomeAssistant) -> None:
    """Statische JS-Datei ausliefern, WebSocket + Panel registrieren."""
    if _get_tools(hass) is None:

        def _changed() -> None:
            coordinator = _get_coordinator(hass)
            if coordinator is not None:
                hass.async_create_task(coordinator.async_request_refresh())

        # Das Protokoll lädt erst beim ersten Zugriff (async_ready) bzw. im Hintergrund.
        tools = DbTools(hass, on_change=_changed)
        hass.data.setdefault(DOMAIN, {})[_TOOLS] = tools
    try:
        _register_ws(hass)
    except Exception:  # noqa: BLE001
        _LOGGER.exception("HA Percyta: WebSocket-Befehle nicht registrierbar")

    js_path = os.path.join(
        os.path.dirname(__file__), "panel", "ha_percyta_panel.js"
    )

    logo_path = os.path.join(os.path.dirname(__file__), "brand", "icon.png")

    # Statische Ressourcen bereitstellen (Panel-Skript + Logo für die Überschrift) – nur einmal.
    domain_data = hass.data.setdefault(DOMAIN, {})
    card_path = os.path.join(os.path.dirname(__file__), "panel", "ha_percyta_card.js")
    static_paths = [] if domain_data.get("_static_ok") else [(PANEL_STATIC_URL, js_path), (CARD_STATIC_URL, card_path)]
    if static_paths and os.path.isfile(logo_path):
        static_paths.append((PANEL_LOGO_URL, logo_path))
    if static_paths:
        try:
            from homeassistant.components.http import StaticPathConfig

            await hass.http.async_register_static_paths(
                [StaticPathConfig(url, path, False) for url, path in static_paths]
            )
        except Exception:  # noqa: BLE001
            # Ältere Cores oder bereits registriert – Fallback / ignorieren.
            for url, path in static_paths:
                try:
                    hass.http.register_static_path(url, path, False)
                except Exception:  # noqa: BLE001
                    pass

    domain_data["_static_ok"] = True

    # Dashboard-Card + Badge: ohne Ressource in der Kartenauswahl (einmal je Start).
    if not domain_data.get("_card_url"):
        try:
            cmtime = int(await hass.async_add_executor_job(os.path.getmtime, card_path))
        except OSError:
            cmtime = 0
        card_url = f"{CARD_STATIC_URL}?v={VERSION}-{cmtime}"
        try:
            frontend.add_extra_js_url(hass, card_url)
            domain_data["_card_url"] = card_url
        except Exception:  # noqa: BLE001
            _LOGGER.exception("HA Percyta: Dashboard-Card nicht bereitstellbar")

    # Panel nur registrieren, wenn noch nicht vorhanden.
    if PANEL_URL_PATH in hass.data.get("frontend_panels", {}):
        return

    # Versionskennung in der Adresse: Nach einem Update lädt der Browser die neue Datei
    # statt einer zwischengespeicherten alten (Version + Änderungszeit der Datei).
    try:
        mtime = int(await hass.async_add_executor_job(os.path.getmtime, js_path))
    except OSError:
        mtime = 0
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="ha-percyta-panel",
        frontend_url_path=PANEL_URL_PATH,
        module_url=f"{PANEL_STATIC_URL}?v={VERSION}-{mtime}",
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        require_admin=True,
        embed_iframe=False,
    )


@callback
def async_remove_frontend(hass: HomeAssistant) -> None:
    """Panel wieder aus der Seitenleiste entfernen."""
    if PANEL_URL_PATH in hass.data.get("frontend_panels", {}):
        frontend.async_remove_panel(hass, PANEL_URL_PATH)
    card_url = hass.data.get(DOMAIN, {}).pop("_card_url", None)
    if card_url:
        try:
            frontend.remove_extra_js_url(hass, card_url)
        except Exception:  # noqa: BLE001
            pass
