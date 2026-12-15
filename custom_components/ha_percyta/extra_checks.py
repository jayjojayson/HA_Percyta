"""Zusätzliche Prüfungen (v1.3.0) – Ideen aus Spook, eigene Umsetzung. Alles hier ist lesend.

* Öffentliche Dateien in ``/config/www`` (ohne Anmeldung unter ``/local/`` abrufbar).
* Dashboards: Icons, die das Frontend nicht hat; Themes, die es nicht gibt; Links auf Ansichten bzw.
  Dashboards, die es nicht gibt; Sichtbarkeit für Benutzer, die es nicht mehr gibt.
* Batterien, die fast leer sind (eigener Befund in ``findings.py``).
"""

from __future__ import annotations

import json
import logging
import os
from collections.abc import Mapping
from typing import Any
from urllib.parse import unquote

_LOGGER = logging.getLogger(__name__)

# Dateitypen, die nicht öffentlich liegen sollten (Konfiguration, Daten, Logs, Dokumente, Schlüssel, Archive).
SENSITIVE_EXT = frozenset({
    ".yaml", ".yml", ".json", ".db", ".sqlite", ".sqlite3", ".log", ".txt", ".csv", ".pdf", ".doc", ".docx",
    ".xls", ".xlsx", ".odt", ".ods", ".key", ".pem", ".crt", ".p12", ".pfx", ".env", ".bak", ".zip", ".tar",
    ".gz", ".tgz", ".7z", ".rar", ".sql", ".conf", ".ini", ".cfg", ".xml", ".vcf", ".ics", ".gpx", ".kml",
})
# Dateien, die ein Frontend lädt: ein Ordner damit ist eine Karte oder ein Theme – gewollt öffentlich.
FRONTEND_CODE = frozenset({".js", ".mjs", ".cjs", ".css", ".map"})
SKIP_NAMES = frozenset({".ds_store", "thumbs.db", ".gitkeep", "desktop.ini"})
MARKET_DIR = "community"
MAX_WWW_FILES = 20000
MAX_LISTED = 200
OK_THEMES = frozenset({"", "backend-selected", "default", "none"})


def scan_www(config_dir: str, usage_text: str) -> dict[str, Any] | None:
    """Dateien in /config/www: heikle Dateitypen und solche, auf die nichts verweist (im Executor)."""
    root = os.path.realpath(os.path.join(config_dir, "www"))
    if not os.path.isdir(root):
        return {"exists": False, "files": 0, "bytes": 0, "sensitive": [], "unused": []}
    text = usage_text.lower()
    sensitive: list[dict[str, Any]] = []
    unused: list[dict[str, Any]] = []
    files = total = 0
    for dirpath, dirnames, filenames in os.walk(root):
        rel_dir = os.path.relpath(dirpath, root)
        if rel_dir == ".":
            dirnames[:] = [d for d in dirnames if d != MARKET_DIR]
        dirnames[:] = [d for d in dirnames if not d.startswith(".")]
        # Ordner mit Frontend-Code (Karte, Theme) gelten als gewollt öffentlich – samt Bildern darin.
        code_dir = rel_dir != "." and any(os.path.splitext(f)[1].lower() in FRONTEND_CODE for f in filenames)
        for name in filenames:
            if name.lower() in SKIP_NAMES:
                continue
            files += 1
            if files > MAX_WWW_FILES:
                break
            path = os.path.join(dirpath, name)
            try:
                size = os.path.getsize(path)
            except OSError:
                continue
            total += size
            ext = os.path.splitext(name)[1].lower()
            rel = os.path.relpath(path, root).replace(os.sep, "/")
            if ext in FRONTEND_CODE:
                continue
            entry = {"path": rel, "bytes": size}
            if ext in SENSITIVE_EXT:
                if len(sensitive) < MAX_LISTED:
                    sensitive.append(entry)
                continue
            if code_dir:
                continue
            low = rel.lower()
            if ("/local/" + low) in text or ("local/" + low) in text or unquote(low) in text:
                continue
            if len(unused) < MAX_LISTED:
                unused.append(entry)
        if files > MAX_WWW_FILES:
            break
    return {"exists": True, "files": files, "bytes": total, "sensitive": sensitive, "unused": unused,
            "truncated": files > MAX_WWW_FILES}


def load_mdi_names() -> set[str] | None:
    """Namen der MDI-Icons, die das Frontend mitbringt (aus hass_frontend; im Executor)."""
    try:
        import hass_frontend  # noqa: PLC0415

        path = os.path.join(str(hass_frontend.where()), "static", "mdi", "iconList.json")
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("MDI-Icon-Liste nicht lesbar: %s", err)
        return None
    names = {str(x.get("name")) for x in data if isinstance(x, dict) and x.get("name")}
    for x in data:
        if isinstance(x, dict):
            names.update(str(a) for a in x.get("aliases") or [])
    return names or None


def _templ(value: str) -> bool:
    return "{{" in value or "{%" in value or "${" in value or "[[[" in value


def _walk(node: Any, path: str, out: list[tuple[str, str, Any]], depth: int = 0) -> None:
    if depth > 40:
        return
    if isinstance(node, Mapping):
        for key, value in node.items():
            out.append((path, str(key), value))
            _walk(value, f"{path}/{key}", out, depth + 1)
    elif isinstance(node, list):
        for i, value in enumerate(node[:2000]):
            _walk(value, f"{path}[{i}]", out, depth + 1)


def _where(path: str, cfg: Mapping[str, Any]) -> str:
    """'/views[2]/cards[0]/…' → 'Ansicht „Titel“ › Karte 1' (kurz)."""
    parts = path.split("/")
    view = None
    for p in parts:
        if p.startswith("views["):
            try:
                idx = int(p[6:-1])
                v = (cfg.get("views") or [])[idx]
                view = str((v.get("title") or v.get("path") or idx + 1) if isinstance(v, Mapping) else idx + 1)
            except (ValueError, IndexError, TypeError):
                view = None
    return view or ""


def dashboard_checks(dashboards: list[dict[str, Any]], *, mdi: set[str] | None, themes: set[str],
                     user_ids: set[str] | None, panels: set[str]) -> dict[str, list[dict[str, Any]]]:
    """Icons, Themes, Navigation und Benutzer in Dashboards prüfen.

    ``dashboards``: [{"id", "title", "cfg"}] (ohne Strategie-Dashboards).
    """
    out: dict[str, list[dict[str, Any]]] = {"icons": [], "themes": [], "navigation": [], "users": []}
    views: dict[str, set[str]] = {}
    for dash in dashboards:
        cfg = dash.get("cfg") or {}
        vset: set[str] = set()
        for i, v in enumerate(cfg.get("views") or []):
            vset.add(str(i))
            if isinstance(v, Mapping) and v.get("path"):
                vset.add(str(v["path"]))
        views[str(dash.get("id"))] = vset
    theme_names = {t.lower() for t in themes}
    for dash in dashboards:
        cfg = dash.get("cfg") or {}
        did, title = str(dash.get("id")), str(dash.get("title") or dash.get("id"))
        nodes: list[tuple[str, str, Any]] = []
        _walk(cfg, "", nodes)
        seen: set[tuple[str, str]] = set()

        def add(kind: str, value: str, path: str) -> None:
            if (kind, value) in seen or len(out[kind]) >= MAX_LISTED:
                return
            seen.add((kind, value))
            out[kind].append({"dashboard": did, "title": title, "value": value, "where": _where(path, cfg)})

        for path, key, value in nodes:
            if key == "icon" and isinstance(value, str) and mdi is not None and not _templ(value):
                v = value.strip()
                if v.startswith(("mdi:", "hass:")) and v.split(":", 1)[1] not in mdi:
                    add("icons", v, path)
            elif key == "theme" and isinstance(value, str) and not _templ(value):
                if value.strip().lower() not in OK_THEMES and value.strip().lower() not in theme_names:
                    add("themes", value.strip(), path)
            elif key == "navigation_path" and isinstance(value, str) and not _templ(value):
                nav = value.strip().split("?", 1)[0].split("#", 1)[0]
                if not nav.startswith("/"):
                    continue
                segs = [s for s in nav.split("/") if s]
                if not segs:
                    continue
                target = "lovelace" if segs[0] == "lovelace" else segs[0]
                if target in views:
                    if len(segs) > 1 and segs[1] not in views[target]:
                        add("navigation", value.strip(), path)
                elif target not in panels and target not in ("config", "profile", "developer-tools", "hassio", "media-browser",
                                                             "history", "logbook", "map", "energy", "todo", "calendar"):
                    add("navigation", value.strip(), path)
            elif user_ids is not None and key in ("user", "users"):
                # Ansicht: visible: [{user: <id>}] – Karte/Abschnitt: visibility: [{condition: user, users: [<id>]}]
                if key == "user" and "visible" not in path:
                    continue
                vals = value if isinstance(value, list) else [value]
                for uid in vals:
                    if isinstance(uid, str) and len(uid) >= 20 and uid not in user_ids:
                        add("users", uid, path)
    return out
