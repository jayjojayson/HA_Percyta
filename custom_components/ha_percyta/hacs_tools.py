"""Aus dem Marketplace (HACS) installierte Integrationen und Dashboard-Cards: ungenutzte finden und deinstallieren.

Ab Home Assistant 2026.11 ist HACS als „Marketplace“ (Domain ``marketplace``) fest eingebaut – das Objekt liegt dann
in ``runtime_data`` seines Config-Entrys. Ältere Installationen mit HACS als eigener Integration nutzen ``hass.data["hacs"]``.
Beide haben dieselben Bausteine (``repositories.list_all``, ``get_by_id``, ``uninstall()``, ``data.async_write()``).

* Integration ungenutzt: Home Assistant hat die Domain nicht geladen (auch nicht per YAML) und es gibt
  keinen Config-Entry dafür.
* Card genutzt: Ein in Dashboards (bzw. Automationen, Skripten, Themes) verwendeter Typ ``custom:<typ>`` steht in
  ihren JavaScript-Dateien, passt zu ihrem Namen bzw. Dateinamen (``mushroom`` → ``mushroom-entity-card``) oder eines
  ihrer Elemente kommt im Text vor (z. B. ``card_mod``). Viele Cards sind minifiziert – deshalb wird vom genutzten Typ
  aus gesucht und nicht nur von den angemeldeten Elementen.
* Meldet sich die Card für die Kartenauswahl an (``customCards`` …), zählen nur diese eigenen Typen – Erwähnungen
  fremder Typen (z. B. unterstützte Cards) zählen dann nicht.
* Card ungenutzt: nur, wenn sich ihr Kartentyp erkennen lässt und nirgends vorkommt. Erweiterungen ohne eigenen
  Kartentyp oder ein nicht lesbares Dashboard ergeben „unklar“ – dann wird nichts als ungenutzt gemeldet.
* Deinstallieren: genau wie ``marketplace/repository/uninstall`` bzw. ``hacs/repository/remove`` (entfernt Dateien und
  bei Cards auch die Dashboard-Ressource).
"""

from __future__ import annotations

import json
import logging
import os
import re
from typing import Any

from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

KEEP_DOMAINS = {"hacs", "marketplace", "ha_percyta"}
MARKETPLACE = "marketplace"
_MAX_JS_BYTES = 6 * 1024 * 1024
_ID_RE = re.compile(r"^\d{1,20}$")
_EL = r"([a-z][a-z0-9]*(?:-[a-z0-9]+)+)"
_ELEMENT_PATTERNS = [
    re.compile(r"customElements\.define\(\s*[\"'`]" + _EL + r"[\"'`]"),
    re.compile(r"customElements\.get\(\s*[\"'`]" + _EL + r"[\"'`]\s*\)\s*\|\|\s*customElements\.define"),
    re.compile(r"customElement\(\s*[\"'`]" + _EL + r"[\"'`]\s*\)"),
]
# Einträge für den Karten-Dialog (window.customCards/-Badges/-CardFeatures) – auch als „(… || []).push“.
_REGISTRY_PATTERN = re.compile(
    r"custom(?:Cards|Badges|CardFeatures)[^;]{0,40}?\.push\(\s*\{[^}]{0,300}?type\s*:\s*[\"'`](?:custom:)?" + _EL + r"[\"'`]", re.S)
_TYPE_SUFFIX = re.compile(r"-(card|cards|row|badge|chart|graph|layout|panel|feature|features|entities|tile)$")
_USED_TYPE = re.compile(r"custom:([a-z0-9][a-z0-9_.-]*[a-z0-9])")
_STEM_STOP = {"card", "cards", "custom", "lovelace", "frontend", "plugin", "home-assistant", "homeassistant", "dashboard"}


class HacsError(Exception):
    """Fehler mit Code für das Panel."""

    def __init__(self, code: str, message: str = "") -> None:
        super().__init__(message or code)
        self.code = code


def _source(hass: HomeAssistant) -> tuple[Any, str | None]:
    """Marketplace (eingebaut ab HA 2026.11) bzw. HACS (Custom-Integration) – mit Name der Quelle."""
    try:
        entries = hass.config_entries.async_entries(MARKETPLACE)
    except Exception:  # noqa: BLE001
        entries = []
    for entry in entries or []:
        state = getattr(getattr(entry, "state", None), "value", getattr(entry, "state", None))
        mgr = getattr(entry, "runtime_data", None)
        if str(state) == "loaded" and mgr is not None and hasattr(mgr, "repositories"):
            return mgr, MARKETPLACE
    hacs = hass.data.get("hacs")
    if hacs is not None and hasattr(hacs, "repositories"):
        return hacs, "hacs"
    return None, None


def _hacs(hass: HomeAssistant):
    return _source(hass)[0]


def _repo_info(repo: Any) -> dict[str, Any] | None:
    data = getattr(repo, "data", None)
    if data is None or not getattr(data, "installed", False):
        return None
    category = str(getattr(data, "category", "") or "")
    if category not in ("integration", "plugin"):
        return None
    try:
        local = repo.content.path.local
    except Exception:  # noqa: BLE001
        local = None
    return {
        "id": str(getattr(data, "id", "")),
        "category": category,
        "name": str(getattr(repo, "display_name", None) or getattr(data, "full_name", "") or ""),
        "full_name": str(getattr(data, "full_name", "") or ""),
        "domain": str(getattr(data, "domain", "") or "") or None,
        "version": str(getattr(repo, "display_installed_version", "") or "") or None,
        "file_name": str(getattr(data, "file_name", "") or "") or None,
        "local": str(local) if local else None,
    }


def _integration_used(hass: HomeAssistant, domain: str | None) -> tuple[bool | None, str]:
    if not domain:
        return None, "no_domain"
    if hass.config_entries.async_entries(domain):
        return True, "entry"
    for comp in hass.config.components:
        if comp == domain or comp.startswith(domain + ".") or comp.endswith("." + domain):
            return True, "loaded"
    return False, "not_loaded"


# Zwischenspeicher je JS-Datei: angemeldete Elemente und schon geprüfte Typen – unveränderte Dateien
# (gleiche Größe und Änderungszeit) werden beim nächsten Scan nicht neu gelesen.
_FILE_CACHE: dict[str, dict[str, Any]] = {}
_FILE_CACHE_MAX = 3000


def _file_info(fpath: str, size: int, mtime: int, used_types: list[str]) -> dict[str, Any]:
    """Elemente, Registry-Typen und gefundene genutzte Typen einer JS-Datei (mit Zwischenspeicher)."""
    key = (size, mtime)
    entry = _FILE_CACHE.get(fpath)
    if entry is None or entry["key"] != key:
        entry = {"key": key, "names": None, "registry": None, "checked": {}}
    missing = [t for t in used_types if t not in entry["checked"]]
    if entry["names"] is None or missing:
        try:
            with open(fpath, encoding="utf-8", errors="ignore") as fh:
                text = fh.read()
        except OSError:
            return {"names": set(), "registry": set(), "matched": set()}
        if entry["names"] is None:
            names: set[str] = set()
            for pat in _ELEMENT_PATTERNS:
                names.update(m.group(1) for m in pat.finditer(text))
            entry["names"] = names
            entry["registry"] = {m.group(1) for m in _REGISTRY_PATTERN.finditer(text)}
        for t in missing:
            # Erst der schnelle Textvergleich, die genaue Prüfung (Wortgrenzen) nur bei einem Treffer.
            hit = t in text and re.search(r"(?<![a-z0-9_-])" + re.escape(t) + r"(?![a-z0-9_-])", text) is not None
            entry["checked"][t] = hit
        if len(_FILE_CACHE) >= _FILE_CACHE_MAX and fpath not in _FILE_CACHE:
            _FILE_CACHE.clear()
        _FILE_CACHE[fpath] = entry
    return {"names": entry["names"], "registry": entry["registry"],
            "matched": {t for t in used_types if entry["checked"].get(t)}}


def _scan_plugin_dir(path: str | None, config_dir: str, used_types: list[str],
                     stems: set[str] | None = None) -> dict[str, Any]:
    """Elemente/Kartentypen aus den JS-Dateien einer Card, darin vorkommende genutzte Typen, Größe (im Executor).

    Passt ein genutzter Typ schon zum Namen der Card, werden ihre Dateien nicht gelesen (nur die Größe bestimmt).
    """
    out: dict[str, Any] = {"elements": [], "registry": [], "types": [], "matched": [], "bytes": None}
    if not path:
        return out
    real = os.path.realpath(path)
    base = os.path.realpath(os.path.join(config_dir, "www"))
    if not (real == base or real.startswith(base + os.sep)) or not os.path.isdir(real):
        return out
    js_files: list[tuple[str, int, int]] = []
    total = 0
    for root, _dirs, files in os.walk(real):
        for fname in files:
            fpath = os.path.join(root, fname)
            try:
                st = os.stat(fpath)
            except OSError:
                continue
            total += st.st_size
            if fname.endswith((".js", ".mjs")) and st.st_size <= _MAX_JS_BYTES:
                js_files.append((fpath, st.st_size, st.st_mtime_ns))
    out["bytes"] = total
    if stems and any(t == s or t.startswith(s + "-") for t in used_types for s in stems):
        out["stem_hit"] = True
        return out
    names: set[str] = set()
    registry: set[str] = set()
    matched: set[str] = set()
    for fpath, size, mtime in js_files:
        info = _file_info(fpath, size, mtime, used_types)
        names |= info["names"]
        registry |= info["registry"]
        matched |= info["matched"]
    skip = ("ha-", "hui-", "mwc-", "paper-", "app-")
    elements = sorted(n for n in names | registry if not n.startswith(skip))
    out["elements"] = elements
    out["registry"] = sorted(n for n in registry if not n.startswith(skip))
    out["types"] = sorted(n for n in elements if _TYPE_SUFFIX.search(n))
    out["matched"] = sorted(matched)
    return out


def _scan_plugins(infos: list[dict[str, Any]], config_dir: str, used_types: list[str]) -> list[dict[str, Any]]:
    """Alle Cards in einem Executor-Lauf."""
    return [_scan_plugin_dir(info["local"], config_dir, used_types, _stems(info)) for info in infos]


def _stems(info: dict[str, Any]) -> set[str]:
    """Namen, unter denen die Typen einer Card meist beginnen (Dateiname, Repository-Name)."""
    out = set()
    raw = [info.get("file_name") or "", (info.get("full_name") or "").rsplit("/", 1)[-1]]
    for name in raw:
        stem = name.lower()
        for ext in (".js", ".mjs", ".min"):
            if stem.endswith(ext):
                stem = stem[: -len(ext)]
        for pre in ("lovelace-", "ha-", "hass-", "homeassistant-"):
            if stem.startswith(pre):
                stem = stem[len(pre):]
        stem = stem.replace("_", "-").strip("-")
        if len(stem) >= 5 and stem not in _STEM_STOP:
            out.add(stem)
    return out


def _usage_text(config_dir: str, dashboards: list[str], themes: Any) -> str:
    """Text, in dem nach Card-Elementen gesucht wird: Dashboards, Automationen, Skripte, Themes (im Executor)."""
    parts = list(dashboards)
    for fname in ("automations.yaml", "scripts.yaml"):
        try:
            with open(os.path.join(config_dir, fname), encoding="utf-8", errors="ignore") as fh:
                parts.append(fh.read(4 * 1024 * 1024))
        except OSError:
            pass
    if themes:
        try:
            parts.append(json.dumps(themes, default=str))
        except Exception:  # noqa: BLE001
            pass
    return "\n".join(parts).lower()


def _used_types(text: str) -> list[str]:
    return sorted({m.group(1) for m in _USED_TYPE.finditer(text)})


def _plugin_used(scan: dict[str, Any], stems: set[str], used_types: list[str], text: str,
                 complete: bool, icon_lib: dict[str, Any] | None = None,
                 icons_used: set[str] | None = None) -> tuple[bool | None, str]:
    used = set(used_types)
    # Icon-Bibliothek (v1.3.0): genutzt, sobald ein Icon mit ihrem Kürzel in einem Dashboard oder an einer Entität steht.
    lib_prefixes = set((icon_lib or {}).get("prefixes") or [])
    if icon_lib is not None and lib_prefixes & (icons_used or set()):
        return True, "icons_used"
    if scan.get("stem_hit"):
        return True, "found"
    for t in used_types:
        if any(t == s or t.startswith(s + "-") for s in stems):
            return True, "found"
    for name in scan.get("elements") or []:
        if name in text or name.replace("-", "_") in text:
            return True, "found"
    registry = scan.get("registry") or []
    if registry:
        # Eigene Typen aus der Kartenauswahl sind eindeutig – fremde Typen im Code zählen dann nicht.
        if used.intersection(registry):
            return True, "found"
    elif scan.get("matched"):
        # Kein eigener Eintrag (z. B. minifiziert oder Erweiterung): ein genutzter Typ steht im Code.
        return True, "found"
    elif not scan.get("types"):
        if icon_lib is not None:
            # Icon-Bibliothek ohne Karten: mit bekanntem Kürzel ungenutzt, sonst unklar.
            if not lib_prefixes:
                return None, "icon_lib"
            return (False, "icons_not_used") if complete else (None, "dash_incomplete")
        return None, "no_elements"
    if not complete:
        return None, "dash_incomplete"
    return False, "not_found"


async def async_collect_hacs(hass: HomeAssistant, dashboards: list[str], complete: bool,
                             icons: dict[str, Any] | None = None) -> dict[str, Any]:
    """Aus HACS installierte Integrationen und Cards mit Nutzung (für den Scan).

    ``icons`` (v1.3.0): {"used": {Kürzel}, "libs": [{"source", "prefixes"}]} – Icon-Bibliotheken je Marketplace-Ordner.
    """
    icons_used = set((icons or {}).get("used") or [])
    libs_by_dir = {str(lib.get("source")): lib for lib in (icons or {}).get("libs") or []}
    hacs, source = _source(hass)
    if hacs is None:
        return {"available": False, "source": None, "items": [], "unused": 0}
    repos = []
    for repo in list(getattr(hacs.repositories, "list_all", []) or []):
        try:
            info = _repo_info(repo)
        except Exception:  # noqa: BLE001
            info = None
        if info:
            repos.append(info)
    config_dir = hass.config.config_dir
    themes = hass.data.get("frontend_themes")
    text = await hass.async_add_executor_job(_usage_text, config_dir, dashboards, themes)
    used_types = _used_types(text)
    plugins = [info for info in repos if info["category"] != "integration"]
    scans = await hass.async_add_executor_job(_scan_plugins, plugins, config_dir, used_types) if plugins else []
    scan_by_obj = {id(info): scan for info, scan in zip(plugins, scans)}
    items: list[dict[str, Any]] = []
    for info in repos:
        if info["category"] == "integration":
            if info["domain"] in KEEP_DOMAINS:
                continue
            used, reason = _integration_used(hass, info["domain"])
            item = {**info, "used": used, "reason": reason, "bytes": None, "elements": []}
        else:
            scan = scan_by_obj.get(id(info)) or {}
            lib = libs_by_dir.get(os.path.basename(str(info.get("local") or "").rstrip("/\\"))) if info.get("local") else None
            used, reason = _plugin_used(scan, _stems(info), used_types, text, complete, lib, icons_used)
            item = {**info, "used": used, "reason": reason, "bytes": scan.get("bytes"), "elements": (scan.get("elements") or [])[:12]}
            if lib is not None:
                item["icon_lib"] = True
                item["icon_prefixes"] = list(lib.get("prefixes") or [])[:10]
        item.pop("local", None)
        item.pop("file_name", None)
        items.append(item)
    order = {False: 0, None: 1, True: 2}
    items.sort(key=lambda i: (order[i["used"]], i["category"], i["name"].lower()))
    return {"available": True, "source": source, "items": items, "unused": sum(1 for i in items if i["used"] is False)}


async def async_hacs_remove(hass: HomeAssistant, repo_id: str) -> dict[str, Any]:
    """Eine aus HACS installierte Integration bzw. Card deinstallieren (wie ``hacs/repository/remove``)."""
    if not _ID_RE.match(repo_id or ""):
        raise HacsError("invalid")
    hacs, source = _source(hass)
    if hacs is None:
        raise HacsError("hacs_unavailable")
    try:
        repository = hacs.repositories.get_by_id(repo_id)
    except Exception:  # noqa: BLE001
        repository = None
    info = _repo_info(repository) if repository is not None else None
    if info is None:
        raise HacsError("hacs_not_installed")
    if info["category"] == "integration" and info["domain"] in KEEP_DOMAINS:
        raise HacsError("hacs_protected")
    if info["category"] == "integration":
        used, _reason = _integration_used(hass, info["domain"])
        if used:
            raise HacsError("hacs_in_use")
    if getattr(repository, "installing", False):
        raise HacsError("hacs_busy")
    try:
        repository.data.new = False
        # Wie der Marketplace selbst: GitHub nur fragen, wenn verbunden – was auf der Platte liegt, reicht.
        if source != MARKETPLACE or getattr(hacs, "github_connected", True):
            try:
                await repository.update_repository(ignore_issues=True, force=True)
            except Exception as err:  # noqa: BLE001 – wie HACS/Marketplace selbst: weiter mit dem Deinstallieren
                _LOGGER.debug("Marketplace/HACS: Aktualisieren vor dem Entfernen fehlgeschlagen: %s", err)
        await repository.uninstall()
        await hacs.data.async_write()
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("HA Percyta: Deinstallieren über Marketplace/HACS fehlgeschlagen (%s): %s", info["full_name"], err)
        raise HacsError("hacs_failed", str(err)) from err
    return {"ok": True, "source": source, "name": info["name"], "category": info["category"], "restart": info["category"] == "integration"}
