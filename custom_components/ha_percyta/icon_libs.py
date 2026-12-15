"""Icon-Bibliotheken (v1.3.0): Welche Icon-Kürzel nutzen Dashboards und Entitäten – und welche sind installiert?

Icons mit Kürzel (``mdi:home``, ``phu:light``, ``hue:bulb``) kommen aus Icon-Bibliotheken. MDI bringt das
Frontend mit; andere Bibliotheken (meist per Marketplace/HACS) melden sich im Browser über
``window.customIcons["<kürzel>"]`` bzw. ``window.customIconsets["<kürzel>"]`` an.

* ``collect_usage``: Icons mit Kürzel aus Dashboards (Schlüssel ``icon``, ``*_icon``, ``icon_*``) und aus den
  Entitäten-Einstellungen.
* ``file_icon_info``: Ist eine JS-Datei eine Icon-Bibliothek, und welche Kürzel meldet sie an?
* ``scan_installed``: Alle Icon-Bibliotheken in ``/config/www`` (samt Marketplace-Ordner) und
  ``/config/custom_components`` (im Executor, mit Zwischenspeicher je Datei).

Alles hier ist lesend.
"""

from __future__ import annotations

import os
import re
from collections.abc import Iterable, Mapping
from typing import Any

BUILTIN = frozenset({"mdi", "hass"})  # bringt das Frontend selbst mit
ICON_RE = re.compile(r"^([a-z0-9][a-z0-9_-]{0,31}):([a-z0-9][a-z0-9_.:-]{0,120})$")
PREFIX_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,31}$")
_LIB_HINT = re.compile(r"customIcon(?:s|sets)\b")
# Eine Bibliothek *trägt ein* (window.customIcons["x"] = …, customIcons.x = …, customIcons[p] = …) –
# Karten, die customIcons nur lesen (Icons anzeigen), sind keine Icon-Bibliothek.
_LIB_ASSIGN = re.compile(
    r"customIcon(?:s|sets)\s*(?:\[[^\]\n]{1,80}\]|\.[A-Za-z_$][\w$]*)\s*=(?![=>])"
    r"|Object\.assign\(\s*(?:window\.|globalThis\.|self\.)?customIcon(?:s|sets)\b")
_OWN_DIR = "custom_components/ha_percyta"
_LIB_PATTERNS = (
    re.compile(r"customIcon(?:s|sets)\s*\[\s*[\"'`]([a-z0-9][a-z0-9_-]{0,31})[\"'`]\s*\]", re.I),
    re.compile(r"customIcon(?:s|sets)\.([a-z][a-z0-9_]{0,31})\s*=(?!=)", re.I),
)
MAX_JS_BYTES = 6 * 1024 * 1024
MAX_FILES = 6000
MAX_ICONS_PER_PREFIX = 300
MAX_WHERE = 3
_SKIP_DIRS = frozenset({"node_modules", "__pycache__", ".git", "translations", "brand"})

# Zwischenspeicher je Datei: (Größe, Änderungszeit) → (Icon-Bibliothek?, Kürzel)
_CACHE: dict[str, tuple[tuple[int, int], bool, frozenset[str]]] = {}


def _templ(value: str) -> bool:
    return "{{" in value or "{%" in value or "${" in value or "[[[" in value


def is_icon_key(key: str) -> bool:
    k = key.lower()
    return k == "icon" or k.endswith("_icon") or k.startswith("icon_")


def split_icon(value: Any) -> tuple[str, str] | None:
    """'phu:light' → ('phu', 'light'); sonst None (Vorlagen, Bild-URLs, leere Werte)."""
    if not isinstance(value, str):
        return None
    v = value.strip().lower()
    if not v or _templ(v) or "/" in v:
        return None
    m = ICON_RE.match(v)
    return (m.group(1), m.group(2)) if m else None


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


def _view_title(path: str, cfg: Mapping[str, Any]) -> str:
    for p in path.split("/"):
        if p.startswith("views["):
            try:
                idx = int(p[6:-1])
                v = (cfg.get("views") or [])[idx]
                return str((v.get("title") or v.get("path") or idx + 1) if isinstance(v, Mapping) else idx + 1)
            except (ValueError, IndexError, TypeError):
                return ""
    return ""


def collect_usage(dashboards: Iterable[Mapping[str, Any]], entity_icons: Iterable[tuple[str, str]]) -> dict[str, Any]:
    """{kürzel: {"n": Anzahl Verwendungen, "icons": {icon: [Fundstellen]}}}.

    ``dashboards``: [{"id", "title", "cfg"}]; ``entity_icons``: [(entity_id, icon)] aus den Entitäten-Einstellungen.
    """
    used: dict[str, dict[str, Any]] = {}

    def add(prefix: str, icon: str, where: str) -> None:
        slot = used.setdefault(prefix, {"n": 0, "icons": {}})
        slot["n"] += 1
        icons = slot["icons"]
        if icon not in icons:
            if len(icons) >= MAX_ICONS_PER_PREFIX:
                return
            icons[icon] = []
        if where and where not in icons[icon] and len(icons[icon]) < MAX_WHERE:
            icons[icon].append(where)

    for dash in dashboards or []:
        cfg = dash.get("cfg") or {}
        if not isinstance(cfg, Mapping) or cfg.get("strategy"):
            continue
        title = str(dash.get("title") or dash.get("id") or "")
        nodes: list[tuple[str, str, Any]] = []
        _walk(cfg, "", nodes)
        for path, key, value in nodes:
            if not is_icon_key(key):
                continue
            parts = split_icon(value)
            if parts is None:
                continue
            view = _view_title(path, cfg)
            add(parts[0], f"{parts[0]}:{parts[1]}", title + (" › " + view if view else ""))
    for entity_id, icon in entity_icons or []:
        parts = split_icon(icon)
        if parts is not None:
            add(parts[0], f"{parts[0]}:{parts[1]}", str(entity_id))
    return used


def file_icon_info(text: str) -> tuple[bool, set[str]]:
    """(Icon-Bibliothek?, angemeldete Kürzel) einer JS-Datei."""
    if not _LIB_HINT.search(text) or not _LIB_ASSIGN.search(text):
        return False, set()
    prefixes: set[str] = set()
    for pat in _LIB_PATTERNS:
        prefixes.update(m.group(1).lower() for m in pat.finditer(text))
    return True, {p for p in prefixes if PREFIX_RE.match(p)}


def quoted_prefixes(text: str, wanted: Iterable[str]) -> set[str]:
    """Kürzel, die als eigene Zeichenkette ("phu", 'phu', `phu`) in einer Icon-Bibliothek stehen."""
    out = set()
    for p in wanted:
        if p in text and re.search(r"[\"'`]" + re.escape(p) + r"[\"'`]", text):
            out.add(p)
    return out


def _source_label(rel: str) -> str:
    parts = rel.replace(os.sep, "/").split("/")
    if parts[0] == "www" and len(parts) > 2 and parts[1] == "community":
        return parts[2]
    if parts[0] == "custom_components" and len(parts) > 1:
        return "custom_components/" + parts[1]
    return "/".join(parts[:-1] if len(parts) > 1 else parts)


def scan_installed(config_dir: str, wanted: Iterable[str] = ()) -> dict[str, Any]:
    """Icon-Bibliotheken in www (inkl. Marketplace) und custom_components (im Executor).

    ``wanted``: genutzte Kürzel ohne erkannte Bibliothek – sie werden in Icon-Bibliotheken zusätzlich als
    Zeichenkette gesucht (z. B. wenn das Kürzel über eine Variable angemeldet wird).
    """
    wanted = {p for p in wanted if p not in BUILTIN}
    prefixes: dict[str, str] = {}
    libs: list[dict[str, Any]] = []
    lib_files: list[tuple[str, str]] = []
    files = 0
    for top in ("www", "custom_components"):
        root = os.path.realpath(os.path.join(config_dir, top))
        if not os.path.isdir(root):
            continue
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in _SKIP_DIRS]
            for name in filenames:
                if not name.endswith((".js", ".mjs")):
                    continue
                files += 1
                if files > MAX_FILES:
                    break
                path = os.path.join(dirpath, name)
                try:
                    st = os.stat(path)
                except OSError:
                    continue
                if st.st_size > MAX_JS_BYTES:
                    continue
                key = (st.st_size, st.st_mtime_ns)
                cached = _CACHE.get(path)
                if cached and cached[0] == key:
                    is_lib, found = cached[1], set(cached[2])
                else:
                    try:
                        with open(path, encoding="utf-8", errors="ignore") as fh:
                            text = fh.read()
                    except OSError:
                        continue
                    is_lib, found = file_icon_info(text)
                    if len(_CACHE) > MAX_FILES:
                        _CACHE.clear()
                    _CACHE[path] = (key, is_lib, frozenset(found))
                if not is_lib:
                    continue
                rel = os.path.relpath(path, config_dir)
                label = _source_label(rel)
                if label == _OWN_DIR:
                    continue
                lib_files.append((path, label))
                for p in found:
                    prefixes.setdefault(p, label)
                libs.append({"source": label, "file": rel.replace(os.sep, "/"), "prefixes": sorted(found)})
    # Noch offene Kürzel: in den Icon-Bibliotheken als Zeichenkette suchen.
    open_prefixes = wanted - set(prefixes)
    if open_prefixes:
        for path, label in lib_files:
            try:
                with open(path, encoding="utf-8", errors="ignore") as fh:
                    text = fh.read()
            except OSError:
                continue
            for p in quoted_prefixes(text, open_prefixes):
                prefixes.setdefault(p, label)
                for lib in libs:
                    if lib["source"] == label and p not in lib["prefixes"]:
                        lib["prefixes"].append(p)
            open_prefixes -= set(prefixes)
            if not open_prefixes:
                break
    # Je Quelle zusammenfassen (eine Bibliothek kann mehrere Dateien haben).
    merged: dict[str, dict[str, Any]] = {}
    for lib in libs:
        slot = merged.setdefault(lib["source"], {"source": lib["source"], "file": lib["file"], "prefixes": []})
        for p in lib["prefixes"]:
            if p not in slot["prefixes"]:
                slot["prefixes"].append(p)
    return {"prefixes": prefixes, "libs": sorted(merged.values(), key=lambda x: x["source"].lower())}


def missing_prefixes(used: Mapping[str, Any], installed: Iterable[str], seen: Iterable[str],
                     except_libs: Iterable[str] = (), except_icons: Iterable[str] = ()) -> dict[str, list[str]]:
    """{kürzel: [Icons]} für genutzte Kürzel ohne installierte Bibliothek (ohne Ausnahmen)."""
    known = set(BUILTIN) | set(installed) | set(seen)
    skip_libs = set(except_libs)
    skip_icons = set(except_icons)
    out: dict[str, list[str]] = {}
    for prefix, slot in (used or {}).items():
        if prefix in known or prefix in skip_libs:
            continue
        icons = [i for i in (slot.get("icons") or {}) if i not in skip_icons]
        if icons:
            out[prefix] = sorted(icons)
    return out
