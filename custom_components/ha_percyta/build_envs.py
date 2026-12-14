"""Build-Umgebungen von ESPHome und Tessera: Größe anzeigen, ESPHome zurücksetzen.

* Größen: aus der Speicher-Übersicht des Supervisors (Daten-Ordner der App und dessen Unterordner).
* ESPHome Device Builder: Zurücksetzen („Clean All“) bzw. Veraltetes entfernen („prune“) über dieselbe
  Schnittstelle, die auch die ESPHome-Integration von Home Assistant nutzt (Adresse aus deren Dashboard-Info).
  Nur der neue Device Builder (WebSocket ``/ws``) wird unterstützt.
* Tessera nimmt solche Befehle nur über die eigene Oberfläche an (Schutz der App) – HA Percyta zeigt dort nur die
  Größe und verlinkt die Einstellung in Tessera.
"""

from __future__ import annotations

import asyncio
import itertools
import logging
import re
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

_LOGGER = logging.getLogger(__name__)

TESSERA_SUFFIX = "esp_screen_manager"
# „Veraltetes entfernen“ (esphome prune) gibt es ab ESPHome 2026.12 mit Device Builder 1.29.
PRUNE_SINCE = (2026, 12)
PRUNE_BUILDER_SINCE = (1, 29)
_WS_TIMEOUT = 15
_JOB_ID_RE = re.compile(r"^[A-Za-z0-9_.:-]{1,80}$")
_msg_ids = itertools.count(1)


class BuildEnvError(Exception):
    """Fehler mit Code für das Panel."""

    def __init__(self, code: str, message: str = "") -> None:
        super().__init__(message or code)
        self.code = code


def _is_esphome(slug: str) -> bool:
    return slug == "esphome" or slug.endswith("_esphome") or slug.endswith("_esphome-dev") or slug.endswith("_esphome-beta")


def _is_tessera(slug: str) -> bool:
    return slug.endswith(TESSERA_SUFFIX)


def _dashboard(hass: HomeAssistant):
    """Dashboard-Info der ESPHome-Integration (Adresse des Device Builders) – oder None."""
    # Nur wenn die ESPHome-Integration geladen ist (sonst wäre der Import blockierend und unnötig).
    if "esphome" not in getattr(hass.config, "components", ()):
        return None
    try:
        from homeassistant.components.esphome.dashboard import async_get_dashboard  # noqa: PLC0415
    except Exception:  # noqa: BLE001 – ESPHome-Integration nicht vorhanden
        return None
    try:
        return async_get_dashboard(hass)
    except Exception:  # noqa: BLE001
        return None


def collect_build_envs(hass: HomeAssistant, addons: list[dict[str, Any]], parts: dict[str, list[dict[str, Any]]]) -> list[dict[str, Any]]:
    """ESPHome- und Tessera-Apps mit Größe ihres Daten-Ordners (für den Scan)."""
    dash = _dashboard(hass)
    dash_slug = getattr(dash, "addon_slug", None) if dash is not None else None
    items: list[dict[str, Any]] = []
    for addon in addons or []:
        slug = str(addon.get("slug") or "")
        if not slug:
            continue
        if _is_esphome(slug) or (dash_slug and slug == dash_slug):
            kind = "esphome"
        elif _is_tessera(slug):
            kind = "tessera"
        else:
            continue
        sub = sorted(parts.get(slug) or [], key=lambda p: p.get("bytes") or 0, reverse=True)
        items.append({
            "kind": kind,
            "slug": slug,
            "name": addon.get("name") or slug,
            "version": addon.get("version"),
            "state": addon.get("state"),
            "data_bytes": addon.get("size_data"),
            "parts": sub[:8],
            # Seit HA 2026.12 liegt die Oberfläche einer App unter /<slug> (früher /hassio/ingress/<slug>).
            "panel": f"/{slug}",
            "dashboard": bool(kind == "esphome" and dash_slug == slug),
        })
    items.sort(key=lambda i: (i["kind"] != "esphome", i["name"].lower()))
    return items


def _can_prune(info: dict[str, Any]) -> bool:
    return (_version_tuple(info.get("esphome_version")) >= PRUNE_SINCE
            and _version_tuple(info.get("server_version")) >= PRUNE_BUILDER_SINCE)


def _version_tuple(text: Any) -> tuple[int, int]:
    m = re.match(r"^\s*(\d+)\.(\d+)", str(text or ""))
    return (int(m.group(1)), int(m.group(2))) if m else (0, 0)


class _Builder:
    """Kurze Verbindung zum WebSocket des ESPHome Device Builders."""

    def __init__(self, hass: HomeAssistant) -> None:
        dash = _dashboard(hass)
        url = getattr(dash, "url", None) if dash is not None else None
        if not url:
            raise BuildEnvError("esphome_no_dashboard")
        self._url = str(url).rstrip("/") + "/ws"
        self._session = async_get_clientsession(hass)
        self._ws = None
        self.info: dict[str, Any] = {}

    async def __aenter__(self) -> "_Builder":
        try:
            async with asyncio.timeout(_WS_TIMEOUT):
                self._ws = await self._session.ws_connect(self._url, autoping=True)
            msg = await self._ws.receive_json(timeout=_WS_TIMEOUT)
        except Exception as err:  # noqa: BLE001
            await self.__aexit__(None, None, None)
            raise BuildEnvError("esphome_unreachable", str(err)) from err
        if not isinstance(msg, dict) or "server_version" not in msg:
            await self.__aexit__(None, None, None)
            raise BuildEnvError("esphome_old")
        self.info = msg
        return self

    async def __aexit__(self, *exc: Any) -> None:
        if self._ws is not None:
            try:
                await self._ws.close()
            except Exception:  # noqa: BLE001
                pass
            self._ws = None

    async def command(self, command: str, args: dict[str, Any] | None = None, *, event: str | None = None) -> Any:
        """Befehl senden; Ergebnis (oder bei ``event`` die Daten dieses Ereignisses) zurückgeben."""
        mid = f"percyta-{next(_msg_ids)}"
        await self._ws.send_json({"command": command, "message_id": mid, "args": args or {}})
        loop = asyncio.get_running_loop()
        deadline = loop.time() + _WS_TIMEOUT
        while True:
            left = deadline - loop.time()
            if left <= 0:
                raise BuildEnvError("esphome_timeout")
            msg = await self._ws.receive_json(timeout=left)
            if not isinstance(msg, dict) or msg.get("message_id") != mid:
                continue
            if "error_code" in msg:
                code = str(msg.get("error_code"))
                if code.lower() == "unknown_command":
                    raise BuildEnvError("esphome_old")
                if code.lower() == "precondition_failed":
                    raise BuildEnvError("esphome_no_prune")
                raise BuildEnvError("esphome_failed", str(msg.get("details") or code))
            if event is not None:
                if msg.get("event") == event:
                    return msg.get("data")
                continue
            if "result" in msg or "event" not in msg:
                return msg.get("result")


def _job_public(job: Any) -> dict[str, Any] | None:
    if not isinstance(job, dict):
        return None
    out = job.get("output") or []
    return {
        "job_id": job.get("job_id"),
        "type": job.get("job_type"),
        "status": job.get("status"),
        "exit_code": job.get("exit_code"),
        "error": job.get("error"),
        "started_at": job.get("started_at"),
        "completed_at": job.get("completed_at"),
        "output": [str(line)[:300] for line in out[-12:]] if isinstance(out, list) else [],
    }


async def async_esphome_info(hass: HomeAssistant) -> dict[str, Any]:
    """Version des Device Builders, ob „Veraltetes entfernen“ geht, und – falls gemeldet – seine Speicherbelegung."""
    async with _Builder(hass) as b:
        info = {
            "server_version": b.info.get("server_version"),
            "esphome_version": b.info.get("esphome_version"),
            "prune": _can_prune(b.info),
            "disk_usage": None,
            "jobs_active": 0,
        }
        try:
            state = await b.command("subscribe_events", event="initial_state")
            if isinstance(state, dict):
                du = state.get("disk_usage")
                if isinstance(du, dict):
                    keys = ("builds_bytes", "toolchains_bytes", "cache_bytes", "remote_builds_bytes", "free_bytes", "total_bytes", "measured_at")
                    info["disk_usage"] = {k: du.get(k) for k in keys}
                jobs = state.get("firmware_jobs")
                if isinstance(jobs, list):
                    info["jobs_active"] = sum(1 for j in jobs if isinstance(j, dict) and j.get("status") in ("queued", "running"))
        except BuildEnvError:
            pass
        return info


async def async_esphome_start(hass: HomeAssistant, action: str) -> dict[str, Any]:
    """„reset“ (Build-Umgebung zurücksetzen) oder „prune“ (Veraltetes entfernen) beim Device Builder anstoßen."""
    command = {"reset": "firmware/reset_build_env", "prune": "firmware/prune_build_env"}.get(action)
    if command is None:
        raise BuildEnvError("invalid")
    async with _Builder(hass) as b:
        if action == "prune" and not _can_prune(b.info):
            raise BuildEnvError("esphome_no_prune")
        job = await b.command(command)
    public = _job_public(job)
    if public is None or not public.get("job_id"):
        raise BuildEnvError("esphome_failed")
    return {"job": public}


async def async_esphome_job(hass: HomeAssistant, job_id: str) -> dict[str, Any]:
    """Stand eines Auftrags beim Device Builder."""
    if not _JOB_ID_RE.match(job_id or ""):
        raise BuildEnvError("invalid")
    async with _Builder(hass) as b:
        job = await b.command("firmware/get_job", {"job_id": job_id})
    return {"job": _job_public(job)}
