// HA Percyta Report-Panel – moderne, gerenderte Ansicht des Scan-Reports in Home Assistant.

const RISK_LABEL = { high: "HIGH", medium: "MEDIUM", low: "LOW" };
const RISK_SEV = { high: 3, medium: 2, low: 1 };
const LS_MODE = "hapercyta_view_mode"; // "single" | "accordion"
const LS_WIDTH = "hapercyta_view_width"; // "full" | "narrow"
const LS_PK_VIEW = "hapercyta_picker_view"; // "chips" | "list" – Darstellung der Auswahl in Dialogen
const LS_VIEW = "hapercyta_view_state"; // offene Boxen, Sortierung, Erklär-Card
const LOGO_URL = "/ha_percyta_static/logo.png";

// Übersetzungen (Oberfläche folgt der HA-Sprache; de sonst en).
// Gruppen der Boxen auf der Übersicht (Reihenfolge = Anzeige).
const SECTION_GROUPS = [
  ["grp_security", ["integrations", "addons", "sysaccess", "cloud", "secrets", "users", "tokens"]],
  ["grp_system", ["system", "inventory", "findings", "database", "buildenv", "hacs", "errors", "cards", "blueprints"]],
];
// Material-Design-Icons von Home Assistant je Box (Fallback: Emoji aus dem Titel).
const SECTION_ICONS = {
  integrations: "mdi:puzzle-outline", addons: "mdi:apps", sysaccess: "mdi:cog-outline", cloud: "mdi:cloud-upload-outline",
  secrets: "mdi:lock-outline", users: "mdi:account-multiple-outline", tokens: "mdi:key-outline", system: "mdi:harddisk",
  inventory: "mdi:chart-box-outline", findings: "mdi:compass-outline", database: "mdi:database-outline",
  errors: "mdi:alert-circle-outline", cards: "mdi:cards-outline", blueprints: "mdi:floor-plan", buildenv: "mdi:chip", hacs: "mdi:storefront-outline",
};

const STR = {
  de: {
    dl_md_title: "Als Markdown herunterladen", dl_html_title: "Als HTML herunterladen",
    rescan: "Neu scannen", scanning: "Scanne …", sidebar_toggle: "Seitenleiste ein-/ausblenden",
    to_top: "Nach oben", loading: "Lade Report …", load_error: "Fehler beim Laden: ",
    no_result: "Noch kein Scan-Ergebnis vorhanden.", press_rescan: "Der erste Scan startet automatisch, sobald Home Assistant fertig gestartet ist – oder oben auf „Neu scannen“ drücken.", first_scan_run: "Der erste Scan läuft – das Ergebnis erscheint gleich von selbst.",
    as_of: "Stand: ", new_since: "🆕 {n} neu seit letztem Scan",
    k_integrations: "Integrationen", k_devices: "Geräte", k_entities: "Entitäten", k_apps: "Apps",
    k_cards: "Custom Cards", k_blueprints: "Blueprints", k_users: "Benutzer", k_tokens: "Tokens",
    k_high: "High Risk", k_medium: "Medium Risk", k_secrets: "API-Keys / Secrets",
    k_cloud: "Cloud-Integrationen", k_stale: "Ungenutzte Tokens",
    riskdist: "Risiko-Verteilung (Integrationen + Apps)", total: "gesamt",
    why: "ℹ️ Warum?", why_hide: "ℹ️ Erklärung ausblenden",
    why_intro: "So wird eingestuft – die höchste zutreffende Stufe gewinnt:",
    crit_high: "GPS-/Standortzugriff, Kamerazugriff oder Root-/System-/Supervisor-Rechte.",
    crit_medium: "externer/Cloud-Datenfluss, gespeicherte Secrets oder ein Systembezug.",
    crit_low: "keine sensiblen Zugriffe erkannt.",
    cur_intro: "Aktuell tragen dazu bei:", f_cam: "Kamera", f_ext: "Cloud/Extern", f_sysrel: "Systembezug",
    low_none: "keine sensiblen Zugriffe", examples_high: "Beispiele High:", more: "weitere",
    why_note: "Hinweis: Eine Integration kann mehrere Faktoren erfüllen (Mehrfachnennung möglich); Apps zählen nur in die High-Wertung ein.",
    search_ph: "Alles durchsuchen…", search_clear: "Suche leeren",
    seg_single: "Einzeln", seg_single_t: "Boxen einzeln öffnen",
    seg_accordion: "Akkordeon", seg_accordion_t: "Beim Öffnen schließt sich die vorherige Box",
    width_narrow: "▭ Schmale Ansicht", width_wide: "⇔ Breite Ansicht", width_t: "Breite umschalten",
    expand_all: "▼ Alle ausklappen", collapse_all: "▲ Alle einklappen",
    sec_system: "💾 Speicher & System", sec_integrations: "📦 Installierte Integrationen",
    sec_apps: "🧩 Apps", sec_cards: "🃏 Custom Cards", sec_blueprints: "📐 Blueprints",
    sec_sysaccess: "⚙️ System-Zugriffe & Datenfluss", sec_cloud: "☁️ Cloud-Datenfluss",
    sec_secrets: "🔐 API-Keys, Tokens & Secrets", sec_users: "👤 Benutzer & Berechtigungen",
    sec_tokens: "🔑 Access Tokens", sec_errors: "❗ Wichtige Fehler (System-Log)",
    sub_categories: "🗄️ Systemspeicher nach Kategorie",
    sub_consumers: "📂 Größte Speicher-Verbraucher (unter /config)",
    sub_custom_int: "🧩 Speicherbedarf der Custom-Integrationen", sub_app_res: "🧩 App-Ressourcen (Laufzeit)",
    c_disk_used: "Speicher belegt", c_disk_free: "Speicher frei", c_ram: "RAM", c_cpu: "CPU",
    src: "Quelle: ", cores: "Kerne", apps_ram: "Apps: ", swap: "🔁 Swap: ",
    swap_expl: "Auslagerungsspeicher: Teil der Festplatte, den das System als Reserve nutzt, wenn der RAM knapp wird – deutlich langsamer als RAM. Hohe Swap-Nutzung bei gleichzeitig hoher RAM-Auslastung kann das System verlangsamen.",
    th_risk: "Risiko", th_domain: "Domain", th_title: "Titel", th_state: "Zustand", th_source: "Quelle",
    th_access: "Zugriffe", th_entities: "Entities", th_devices: "Geräte", th_adjust: "Anpassen",
    th_category: "Kategorie", th_used: "Belegt", th_share: "Anteil", th_area: "Bereich", th_size: "Größe",
    th_integration: "Integration", th_app: "App", th_version: "Version", th_sysaccess: "System-Zugriffe",
    th_dataflow: "Datenfluss", th_target: "Ziel/Zugriff", th_type: "Typ", th_url: "URL", th_name: "Name",
    th_author: "Autor", th_owner: "Owner", th_active: "Aktiv", th_system: "System", th_groups: "Gruppen",
    th_user: "Benutzer", th_client: "Client", th_last_used: "Letzte Nutzung", th_status: "Status",
    th_time: "Zeit", th_count: "Anzahl", th_message: "Meldung", th_field: "Feld", th_value: "Wert",
    empty_integrations: "Keine Integrationen gefunden.", empty_apps_sup: "Keine Apps installiert.",
    empty_apps_core: "Kein Supervisor – Apps nicht verfügbar (HA Core).",
    empty_cards: "Keine Custom-Card-Ressourcen gefunden.", empty_blueprints: "Keine Blueprints gefunden.",
    empty_sysaccess: "Keine systemrelevanten Zugriffe erkannt.",
    cloud_hint: "Diese Integrationen tauschen Daten mit externen/Cloud-Diensten aus.",
    empty_cloud: "Kein externer/Cloud-Datenfluss erkannt.",
    empty_secrets: "Keine gespeicherten Credentials gefunden.", empty_users: "Keine Benutzer gefunden.",
    empty_tokens: "Keine Tokens gefunden.", extern: "extern", chip_extern: "Extern", chip_cam: "Kamera",
    chip_custom: "Custom", chip_secret: "{n} Secret", chip_new: "NEU",
    ov_auto: "Automatisch", ov_title: "Risiko-Einstufung manuell setzen",
    ov_mark: "manuell gesetzt (automatisch: {auto})",
    yes: "Ja", no: "Nein", tok_never: "nie genutzt", tok_unused: "{d}d ungenutzt", tok_ok: "ok",
    tok_never_ts: "nie", tok_longlived: "long-lived",
    tok_hint: "⚠️ {n} Long-Lived-Token nie oder lange nicht genutzt – im Profil prüfen/widerrufen.",
    open_in_ha: "In Home Assistant öffnen", jump_title: "Zur Box springen",
    new_title: "Neu seit letztem Scan", new_toggle_t: "Details ein-/ausblenden",
    nt_integrations_1: "Integration", nt_integrations_n: "Integrationen", nt_addons_1: "App", nt_addons_n: "Apps",
    nt_cards_1: "Custom Card", nt_cards_n: "Custom Cards", nt_blueprints_1: "Blueprint", nt_blueprints_n: "Blueprints",
    nt_users_1: "Benutzer", nt_users_n: "Benutzer",
    th_app_size: "Daten",
    app_size_hint: "Daten = App-Daten + App-Konfiguration laut Supervisor. Das Docker-Image der App ist darin nicht enthalten.",
    sec_inventory: "📊 Bestand & Zustand",
    i_automations: "Automationen", i_scripts: "Skripte", i_scenes: "Szenen", i_helpers: "Helfer",
    i_areas: "Bereiche", i_floors: "Etagen", i_labels: "Labels", i_unavailable: "Nicht verfügbar",
    i_updates: "Updates verfügbar", i_hidden: "versteckt", i_of_states: "von {n} Entitäten",
    i_up_to_date: "alles aktuell", i_disabled_c: "Deaktivierte Entitäten",
    sub_updates: "⬆️ Verfügbare Updates", sub_unavail: "⚠️ Nicht verfügbare Entitäten nach Integration",
    sub_domains: "🔢 Entitäten nach Domain", th_installed: "Installiert", th_latest: "Verfügbar",
    sub_disabled: "🚫 Deaktivierte Entitäten nach Integration",
    sec_reveal: "👁 Anzeigen", sec_hide: "🙈 Verbergen", sec_reveal_t: "Wert vollständig anzeigen",
    sec_reveal_err: "Wert konnte nicht gelesen werden",
    sec_database: "🗄️ Datenbank (Recorder)",
    db_states: "📈 Zustände: Entitäten mit den meisten Einträgen",
    db_stats: "📊 Langzeitstatistik: Statistiken mit den meisten Einträgen",
    th_entity: "Entität", th_rows: "Einträge", th_statistic: "Statistik-ID", th_lts: "Langzeit", th_sts: "Kurzzeit (5 min)",
    db_c_states: "Zustände", db_c_lts: "Langzeitstatistik", db_c_sts: "Kurzzeitstatistik", db_c_size: "Datenbank-Datei",
    db_rows_of: "Einträge von {n} Entitäten", db_rows_stats: "Einträge von {n} Statistiken", db_rows: "Einträge",
    db_hint: "Gezählt werden Einträge (Zeilen) in der Recorder-Datenbank – je mehr Einträge, desto mehr Platz belegt die Entität. Zustände werden nach der eingestellten Aufbewahrungszeit gelöscht, Langzeitstatistiken dagegen nie: Sie wachsen dauerhaft um einen Eintrag pro Stunde. Die Auswertung wird höchstens einmal pro Stunde neu berechnet.",
    db_as_of: "Stand der Auswertung: ", db_pending: "Die Datenbank-Auswertung läuft noch – bitte in ein paar Minuten erneut scannen.",
    open_history: "Verlauf in Home Assistant öffnen",
    backup_last: "💾 Letztes HA-Backup: ", backup_none: "💾 Kein HA-Backup gefunden",
    ago_now: "gerade eben", ago_min: "vor {n} Min.", ago_h: "vor {n} Std.", ago_d1: "vor 1 Tag", ago_d: "vor {n} Tagen",
  },
  en: {
    dl_md_title: "Download as Markdown", dl_html_title: "Download as HTML",
    rescan: "Rescan", scanning: "Scanning …", sidebar_toggle: "Toggle sidebar",
    to_top: "Back to top", loading: "Loading report …", load_error: "Error loading: ",
    no_result: "No scan result yet.", press_rescan: "The first scan starts automatically as soon as Home Assistant has finished starting – or press “Rescan” above.", first_scan_run: "The first scan is running – the result appears by itself in a moment.",
    as_of: "As of: ", new_since: "🆕 {n} new since last scan",
    k_integrations: "Integrations", k_devices: "Devices", k_entities: "Entities", k_apps: "Apps",
    k_cards: "Custom Cards", k_blueprints: "Blueprints", k_users: "Users", k_tokens: "Tokens",
    k_high: "High Risk", k_medium: "Medium Risk", k_secrets: "API keys / secrets",
    k_cloud: "Cloud integrations", k_stale: "Unused tokens",
    riskdist: "Risk distribution (integrations + apps)", total: "total",
    why: "ℹ️ Why?", why_hide: "ℹ️ Hide explanation",
    why_intro: "How it's rated – the highest matching level wins:",
    crit_high: "GPS/location access, camera access or root/system/supervisor rights.",
    crit_medium: "external/cloud data flow, stored secrets or a system relation.",
    crit_low: "no sensitive access detected.",
    cur_intro: "Currently contributing:", f_cam: "Camera", f_ext: "Cloud/External", f_sysrel: "System relation",
    low_none: "no sensitive access", examples_high: "High examples:", more: "more",
    why_note: "Note: an integration can meet several factors (multiple counting possible); apps only count toward the High rating.",
    search_ph: "Search everything…", search_clear: "Clear search",
    seg_single: "Single", seg_single_t: "Open boxes individually",
    seg_accordion: "Accordion", seg_accordion_t: "Opening one closes the previous box",
    width_narrow: "▭ Narrow view", width_wide: "⇔ Wide view", width_t: "Toggle width",
    expand_all: "▼ Expand all", collapse_all: "▲ Collapse all",
    sec_system: "💾 Storage & System", sec_integrations: "📦 Installed integrations",
    sec_apps: "🧩 Apps", sec_cards: "🃏 Custom Cards", sec_blueprints: "📐 Blueprints",
    sec_sysaccess: "⚙️ System access & data flow", sec_cloud: "☁️ Cloud data flow",
    sec_secrets: "🔐 API keys, tokens & secrets", sec_users: "👤 Users & permissions",
    sec_tokens: "🔑 Access tokens", sec_errors: "❗ Important errors (system log)",
    sub_categories: "🗄️ System storage by category",
    sub_consumers: "📂 Largest storage consumers (under /config)",
    sub_custom_int: "🧩 Storage footprint of custom integrations", sub_app_res: "🧩 App resources (runtime)",
    c_disk_used: "Disk used", c_disk_free: "Disk free", c_ram: "RAM", c_cpu: "CPU",
    src: "Source: ", cores: "cores", apps_ram: "Apps: ", swap: "🔁 Swap: ",
    swap_expl: "Swap space: part of the disk the system uses as a reserve when RAM runs low – noticeably slower than RAM. High swap use together with high RAM usage can slow the system down.",
    th_risk: "Risk", th_domain: "Domain", th_title: "Title", th_state: "State", th_source: "Source",
    th_access: "Access", th_entities: "Entities", th_devices: "Devices", th_adjust: "Adjust",
    th_category: "Category", th_used: "Used", th_share: "Share", th_area: "Area", th_size: "Size",
    th_integration: "Integration", th_app: "App", th_version: "Version", th_sysaccess: "System access",
    th_dataflow: "Data flow", th_target: "Target/access", th_type: "Type", th_url: "URL", th_name: "Name",
    th_author: "Author", th_owner: "Owner", th_active: "Active", th_system: "System", th_groups: "Groups",
    th_user: "User", th_client: "Client", th_last_used: "Last used", th_status: "Status",
    th_time: "Time", th_count: "Count", th_message: "Message", th_field: "Field", th_value: "Value",
    empty_integrations: "No integrations found.", empty_apps_sup: "No apps installed.",
    empty_apps_core: "No Supervisor – apps unavailable (HA Core).",
    empty_cards: "No custom card resources found.", empty_blueprints: "No blueprints found.",
    empty_sysaccess: "No system-relevant access detected.",
    cloud_hint: "These integrations exchange data with external/cloud services.",
    empty_cloud: "No external/cloud data flow detected.",
    empty_secrets: "No stored credentials found.", empty_users: "No users found.",
    empty_tokens: "No tokens found.", extern: "external", chip_extern: "External", chip_cam: "Camera",
    chip_custom: "Custom", chip_secret: "{n} secret", chip_new: "NEW",
    ov_auto: "Automatic", ov_title: "Set risk level manually",
    ov_mark: "manually set (automatic: {auto})",
    yes: "Yes", no: "No", tok_never: "never used", tok_unused: "{d}d unused", tok_ok: "ok",
    tok_never_ts: "never", tok_longlived: "long-lived",
    tok_hint: "⚠️ {n} long-lived tokens never or long unused – review/revoke in your profile.",
    open_in_ha: "Open in Home Assistant", jump_title: "Jump to section",
    new_title: "New since last scan", new_toggle_t: "Show/hide details",
    nt_integrations_1: "integration", nt_integrations_n: "integrations", nt_addons_1: "app", nt_addons_n: "apps",
    nt_cards_1: "custom card", nt_cards_n: "custom cards", nt_blueprints_1: "blueprint", nt_blueprints_n: "blueprints",
    nt_users_1: "user", nt_users_n: "users",
    th_app_size: "Data",
    app_size_hint: "Data = app data + app configuration as reported by the Supervisor. The app's Docker image is not included.",
    sec_inventory: "📊 Inventory & Health",
    i_automations: "Automations", i_scripts: "Scripts", i_scenes: "Scenes", i_helpers: "Helpers",
    i_areas: "Areas", i_floors: "floors", i_labels: "labels", i_unavailable: "Unavailable",
    i_updates: "Updates available", i_hidden: "hidden", i_of_states: "of {n} entities",
    i_up_to_date: "all up to date", i_disabled_c: "Disabled entities",
    sub_updates: "⬆️ Available updates", sub_unavail: "⚠️ Unavailable entities by integration",
    sub_domains: "🔢 Entities by domain", th_installed: "Installed", th_latest: "Available",
    sub_disabled: "🚫 Disabled entities by integration",
    sec_reveal: "👁 Show", sec_hide: "🙈 Hide", sec_reveal_t: "Show the full value",
    sec_reveal_err: "The value could not be read",
    sec_database: "🗄️ Database (Recorder)",
    db_states: "📈 States: entities with the most rows",
    db_stats: "📊 Long-term statistics: statistics with the most rows",
    th_entity: "Entity", th_rows: "Rows", th_statistic: "Statistic ID", th_lts: "Long-term", th_sts: "Short-term (5 min)",
    db_c_states: "States", db_c_lts: "Long-term statistics", db_c_sts: "Short-term statistics", db_c_size: "Database file",
    db_rows_of: "rows from {n} entities", db_rows_stats: "rows from {n} statistics", db_rows: "rows",
    db_hint: "Counted are rows in the recorder database – the more rows, the more space an entity uses. States are purged after the configured retention period, long-term statistics never are: they grow by one row per hour forever. The analysis is recalculated at most once per hour.",
    db_as_of: "Analysis as of: ", db_pending: "The database analysis is still running – please rescan in a few minutes.",
    open_history: "Open history in Home Assistant",
    backup_last: "💾 Last HA backup: ", backup_none: "💾 No HA backup found",
    ago_now: "just now", ago_min: "{n} min ago", ago_h: "{n} h ago", ago_d1: "1 day ago", ago_d: "{n} days ago",
  },
};

// ---------- Befunde: Konstanten und Texte ----------
const SEV_ORDER = { high: 0, medium: 1, low: 2, info: 3 };
const CATEGORIES = ["security", "automations", "integrity", "orphans", "config", "storage"];
const CAT_ICON = { security: "🛡️", automations: "🤖", integrity: "🔗", orphans: "🧹", config: "🧩", storage: "💾" };
// Home-Assistant-Icons (mdi) statt Emojis – das Emoji bleibt Ersatz (ohne HA bzw. im HTML-Export).
const CAT_MDI = {
  all: "mdi:compass-outline", security: "mdi:shield-outline", automations: "mdi:robot-outline", integrity: "mdi:link-variant",
  orphans: "mdi:broom", config: "mdi:view-dashboard-edit-outline", storage: "mdi:content-save-outline",
};
const CARE_MDI = {
  dbo: "mdi:database-remove-outline", hacs: "mdi:package-variant-closed-remove", rest: "mdi:ghost-outline", dev: "mdi:cellphone-off", unav: "mdi:lan-disconnect",
  int: "mdi:power-plug-off-outline", auto: "mdi:robot-confused-outline", conf: "mdi:view-dashboard-edit-outline",
  off: "mdi:pause-circle-outline", fnd: "mdi:compass-outline", tok: "mdi:key-alert-outline", rep: "mdi:tools",
  err: "mdi:alert-circle-outline", upd: "mdi:update", bk: "mdi:backup-restore", pbk: "mdi:folder-zip-outline",
  db: "mdi:database-outline", cfg: "mdi:file-check-outline",
};
const TOOL_MDI = {
  "🔁": "mdi:swap-horizontal", "✏️": "mdi:rename-outline", "🗑️": "mdi:delete-sweep-outline", "🧹": "mdi:broom",
  "👻": "mdi:ghost-off-outline", "💾": "mdi:content-save-outline", "🗄️": "mdi:database-search-outline", "🧭": "mdi:compass-outline",
  "🔊": "mdi:account-voice", "🤖": "mdi:robot-outline", "🧪": "mdi:clipboard-check-outline",
};
const TYPE_ICON = {
  broken_reference: "🔗", integration_not_loaded: "🔌", unavailable_entities: "📡", orphaned_entities: "👻",
  unused_automation: "💤", unused_script: "💤", stale_token: "🗝️", high_risk_integration: "⚠️",
  privileged_app: "🧩", backup_old: "💾", backup_missing: "💾",
  disk_high: "🖴", db_hotspot: "🗄️", updates_available: "⬆️",
  dashboard_refs: "🖼️", dashboard_resources: "📦", energy_refs: "⚡", area_sensor_refs: "🌡️",
  empty_areas: "🏠", empty_floors: "🏢", unused_labels: "🏷️", unused_blueprints: "📘",
  public_www_files: "🌐", low_batteries: "🪫", dashboard_icons: "🖼️", missing_icon_libs: "🔣", dashboard_themes: "🎨", dashboard_navigation: "🧭", removed_users: "👤",
};
// v1.3.0: Prüfungen nach Bereich (Seite „Prüfungen & Ausnahmen“).
const CHECK_GROUPS = [
  ["security", ["high_risk_integration", "privileged_app", "stale_token", "backup_old", "backup_missing", "public_www_files"]],
  ["integrity", ["broken_reference", "integration_not_loaded", "unavailable_entities"]],
  ["automations", ["automation_invalid", "automation_errors", "automation_skipped", "automation_refs", "automations_off", "unused_automation", "unused_script"]],
  ["orphans", ["orphaned_entities", "orphaned_devices", "db_orphans"]],
  ["storage", ["disk_high", "db_hotspot", "updates_available", "low_batteries"]],
  ["config", ["dashboard_refs", "dashboard_resources", "dashboard_icons", "missing_icon_libs", "dashboard_themes", "dashboard_navigation", "removed_users",
    "energy_refs", "area_sensor_refs", "empty_areas", "empty_floors", "unused_labels", "unused_blueprints"]],
];
const AI_GROUP_MDI = { care: "mdi:broom", findings: "mdi:compass-outline", search: "mdi:magnify", system: "mdi:harddisk",
  security: "mdi:shield-lock-outline", people: "mdi:account-key-outline", log: "mdi:history", changes: "mdi:pencil-outline" };
// „Warum?“-Zeile → Kachel in „Aufräumen & Prüfen“ (Speicher: Bereich „Speicher & System“).
const SCORE_TILE = { sc_unav: "unav", sc_int: "int", sc_auto: "auto", sc_orph: "rest", sc_dbo: "dbo", sc_bk: "bk",
  sc_tok: "tok", sc_rep: "rep", sc_err: "err", sc_upd: "upd", sc_disk: null };
// Befunde, deren Objekte Percyta (wie „Löschen“ in HA) entfernen kann → Art für ha_percyta/config_delete.
const CONFIG_DELETE = { empty_areas: "area", empty_floors: "floor", unused_labels: "label", unused_blueprints: "blueprint" };
const STATUSES = ["open", "known", "snoozed", "hidden"];
const SNOOZE_DAYS = [7, 30, 90];

const FSTR = {
  de: {
    sec_findings: "🧭 Reports",
    f_all: "Alle", cat_security: "Sicherheit & Datenschutz", cat_integrity: "Defekte Verweise",
    cat_orphans: "Ungenutzt & verwaist", cat_storage: "Speicher & Wartung", cat_config: "Konfiguration",
    sev_high: "Hoch", sev_medium: "Mittel", sev_low: "Niedrig", sev_info: "Hinweis",
    sev_all: "Alle Schweregrade",
    st_open: "Offen", st_known: "Erlaubt", st_snoozed: "Zurückgestellt", st_hidden: "Ausgeblendet",
    st_open_t: "Wieder offen", st_known_t: "Als erlaubt markieren", st_snoozed_t: "Zurückstellen", st_hidden_t: "Ausblenden",
    snooze_for: "für {n} Tage", snooze_until: "bis {d}",
    f_select_page: "Alles auswählen", f_clear_sel: "Auswahl leeren", f_selected: "{n} ausgewählt",
    f_reopen: "Wieder öffnen", f_th_sev: "Schwere", f_th_finding: "Befund", f_th_cat: "Kategorie",
    f_th_affected: "Betroffen", f_th_since: "Seit",
    f_empty_open: "Keine offenen Befunde – alles in Ordnung. 🎉", f_empty_other: "Hier ist nichts eingetragen.",
    f_empty_filter: "Kein Befund passt zu den gewählten Filtern.",
    f_resolved: "Zuletzt behoben (letzte 30 Tage)", f_resolved_when: "behoben {a}",
    f_hint: "Erlaubt, zurückgestellt und ausgeblendet gilt nur in HA Percyta – in Home Assistant wird nichts geändert.",
    f_open: "Öffnen", f_back: "← Zur Übersicht", f_prev: "Vorheriger Befund", f_next: "Nächster Befund",
    f_gone_title: "Dieser Befund ist nicht mehr vorhanden", f_gone_text: "Er wurde vermutlich behoben. Beim nächsten Scan erscheint er unter „Zuletzt behoben“, falls er in der Liste verschwunden ist.",
    fd_tab_diag: "Diagnose", fd_tab_items: "Betroffene Objekte", fd_tab_tech: "Technische Daten",
    fd_found: "Beobachtung", fd_cause: "Mögliche Ursache", fd_impact: "Auswirkung", fd_fix: "So gehst du vor",
    fd_glance: "Auf einen Blick", fd_sev: "Schwere", fd_conf: "Gewissheit", fd_conf_t: "Wie sicher Percyta bei diesem Befund ist",
    fd_cat: "Kategorie", fd_since: "Erstmals beobachtet", fd_affected: "Betroffene Objekte", fd_status: "Status",
    fd_manage: "Status verwalten", fd_note_ph: "Notiz (optional), z. B. Grund",
    fd_note_label: "Notiz", fd_th_name: "Name", fd_th_id: "ID", fd_th_where: "Fundstelle", fd_th_version: "Version", fd_th_count: "Anzahl",
    fd_more: "… und {n} weitere (Liste auf {m} Einträge begrenzt)",
    fd_k_entity_id: "Entität", fd_k_domain: "Domain", fd_k_referenced_by: "Verwendet in", fd_k_entry_id: "Entry-ID",
    fd_k_state: "Zustand", fd_k_reason: "Grund", fd_k_unavailable: "Nicht verfügbar", fd_k_orphaned: "Verwaist",
    fd_k_last_triggered: "Zuletzt ausgelöst", fd_k_created_at: "Angelegt", fd_k_threshold_days: "Schwelle (Tage)",
    fd_k_user: "Benutzer", fd_k_client_name: "Name", fd_k_last_used_at: "Zuletzt verwendet", fd_k_last_used_ip: "Letzte IP",
    fd_k_iot_class: "IoT-Klasse", fd_k_custom: "Custom-Integration", fd_k_system_access: "Systemzugriffe", fd_k_data_flow: "Datenfluss",
    fd_k_slug: "Slug", fd_k_version: "Version", fd_k_access: "Rechte", fd_k_values: "Werte", fd_k_integrations: "Integrationen",
    fd_k_last_backup: "Letztes Backup", fd_k_name: "Name", fd_k_size: "Größe", fd_k_source: "Quelle",
    fd_k_percent: "Belegt (%)", fd_k_used: "Belegt", fd_k_total: "Gesamt", fd_k_free: "Frei",
    fd_k_rows: "Zeilen", fd_k_share_percent: "Anteil (%)", fd_k_states_total: "Zustände gesamt", fd_k_count: "Anzahl",
    r_gps: "Standortzugriff", r_camera: "Kamera", r_system: "System-/Root-Zugriff",
    p_full_access: "Vollzugriff (Root)", p_host_network: "Host-Netzwerk", p_role: "Supervisor-Rolle {r}", yes: "ja", no: "nein",
  },
  en: {
    sec_findings: "🧭 Reports",
    f_all: "All", cat_security: "Security & privacy", cat_integrity: "Broken references",
    cat_orphans: "Unused & orphaned", cat_storage: "Storage & upkeep", cat_config: "Configuration",
    sev_high: "High", sev_medium: "Medium", sev_low: "Low", sev_info: "Notice",
    sev_all: "All severities",
    st_open: "Open", st_known: "Allowed", st_snoozed: "Snoozed", st_hidden: "Hidden",
    st_open_t: "Reopen", st_known_t: "Mark as allowed", st_snoozed_t: "Snooze", st_hidden_t: "Hide",
    snooze_for: "for {n} days", snooze_until: "until {d}",
    f_select_page: "Select all", f_clear_sel: "Clear selection", f_selected: "{n} selected",
    f_reopen: "Reopen", f_th_sev: "Severity", f_th_finding: "Finding", f_th_cat: "Category",
    f_th_affected: "Affected", f_th_since: "Since",
    f_empty_open: "No open findings – all good. 🎉", f_empty_other: "Nothing here.",
    f_empty_filter: "No finding matches the selected filters.",
    f_resolved: "Recently resolved (last 30 days)", f_resolved_when: "resolved {a}",
    f_hint: "Allowed, snoozed and hidden only apply inside HA Percyta – nothing is changed in Home Assistant.",
    f_open: "Open", f_back: "← Back to overview", f_prev: "Previous finding", f_next: "Next finding",
    f_gone_title: "This finding no longer exists", f_gone_text: "It has probably been resolved. If it disappeared from the list it will show up under “Recently resolved” after the next scan.",
    fd_tab_diag: "Diagnosis", fd_tab_items: "Affected objects", fd_tab_tech: "Technical data",
    fd_found: "Observation", fd_cause: "Possible cause", fd_impact: "Impact", fd_fix: "What to do",
    fd_glance: "At a glance", fd_sev: "Severity", fd_conf: "Certainty", fd_conf_t: "How sure Percyta is about this finding",
    fd_cat: "Category", fd_since: "First observed", fd_affected: "Affected objects", fd_status: "Status",
    fd_manage: "Manage status", fd_note_ph: "Note (optional), e.g. reason",
    fd_note_label: "Note", fd_th_name: "Name", fd_th_id: "ID", fd_th_where: "Location", fd_th_version: "Version", fd_th_count: "Count",
    fd_more: "… and {n} more (list limited to {m} entries)",
    fd_k_entity_id: "Entity", fd_k_domain: "Domain", fd_k_referenced_by: "Used in", fd_k_entry_id: "Entry ID",
    fd_k_state: "State", fd_k_reason: "Reason", fd_k_unavailable: "Unavailable", fd_k_orphaned: "Orphaned",
    fd_k_last_triggered: "Last triggered", fd_k_created_at: "Created", fd_k_threshold_days: "Threshold (days)",
    fd_k_user: "User", fd_k_client_name: "Name", fd_k_last_used_at: "Last used", fd_k_last_used_ip: "Last IP",
    fd_k_iot_class: "IoT class", fd_k_custom: "Custom integration", fd_k_system_access: "System access", fd_k_data_flow: "Data flow",
    fd_k_slug: "Slug", fd_k_version: "Version", fd_k_access: "Permissions", fd_k_values: "Values", fd_k_integrations: "Integrations",
    fd_k_last_backup: "Last backup", fd_k_name: "Name", fd_k_size: "Size", fd_k_source: "Source",
    fd_k_percent: "Used (%)", fd_k_used: "Used", fd_k_total: "Total", fd_k_free: "Free",
    fd_k_rows: "Rows", fd_k_share_percent: "Share (%)", fd_k_states_total: "States total", fd_k_count: "Count",
    r_gps: "location access", r_camera: "camera", r_system: "system/root access",
    p_full_access: "full access (root)", p_host_network: "host network", p_role: "supervisor role {r}", yes: "yes", no: "no",
  },
};
Object.assign(STR.de, FSTR.de);
Object.assign(STR.en, FSTR.en);

// Diagnose-Texte je Befundtyp (Variablen in {…} werden aus den Befunddaten gefüllt).
const FDOC = {
  de: {
    broken_reference: {
      title: "Defekte Referenz",
      what: "Die Entität {subject} existiert nicht, wird aber in {count} Automation(en) oder Skript(en) verwendet.",
      cause: "Die Entität wurde gelöscht oder umbenannt, oder ihre Integration bzw. ihr Gerät wurde entfernt. Die Konfiguration verweist noch auf die alte ID.",
      impact: "An diesen Stellen läuft der Verweis ins Leere: Trigger lösen nie aus, Bedingungen sind nie erfüllt, Aktionen schlagen fehl oder werden übersprungen.",
      steps: [
        "Prüfe in der Entitätenliste, ob die Entität umbenannt wurde und wie sie jetzt heißt.",
        "Öffne unter „Betroffene Objekte“ die jeweilige Automation bzw. das Skript und ersetze die alte ID durch die neue – oder entferne den Verweis.",
        "Starte danach einen neuen Scan: Der Befund verschwindet und erscheint unter „Zuletzt behoben“.",
      ],
    },
    integration_not_loaded: {
      title: "Integration läuft nicht",
      what: "{subject} ist nicht geladen (Status: {state}). {count} Entität(en) sind dadurch nicht verfügbar.",
      cause: "Die Integration konnte nicht starten oder erreicht ihr Gerät bzw. ihren Dienst nicht (z. B. Gerät offline, Zugangsdaten abgelaufen, Netzwerkproblem).",
      impact: "Alle Entitäten dieser Integration fehlen; Automationen und Dashboards, die sie nutzen, funktionieren nicht wie gewünscht.",
      steps: [
        "Öffne die Integration und lies die Fehlermeldung am Eintrag.",
        "Prüfe Gerät, Netzwerk und Zugangsdaten; lade die Integration neu oder melde dich erneut an.",
        "Wird die Integration nicht mehr gebraucht, lösche den Eintrag.",
      ],
    },
    unavailable_entities: {
      title: "Nicht verfügbare Entitäten",
      what: "{count} Entität(en) von {subject} sind aktuell nicht verfügbar.",
      cause: "Das dahinterliegende Gerät oder der Dienst antwortet nicht (Batterie leer, außer Reichweite, offline) oder meldet die Entität nicht mehr.",
      impact: "Zustände fehlen; Automationen und Dashboards, die diese Entitäten nutzen, zeigen nichts an oder reagieren nicht.",
      steps: [
        "Prüfe die betroffenen Geräte (Strom, Batterie, Funkverbindung).",
        "Starte die Integration neu, wenn mehrere Geräte gleichzeitig betroffen sind.",
        "Dauerhaft entfernte Geräte in Home Assistant löschen, damit keine Karteileichen bleiben.",
      ],
    },
    orphaned_entities: {
      title: "Verwaiste Entitäten",
      what: "{count} Entität(en) von {subject} sind noch registriert, werden aber von keiner Integration mehr bereitgestellt.",
      cause: "Das Gerät oder die Integration wurde entfernt oder die Entität umbenannt; ihr Eintrag in der Entitäten-Registry ist übrig geblieben.",
      impact: "Sie belegen Namen und Registry-Einträge, liefern keine Werte und können Verweise in Automationen vortäuschen.",
      steps: [
        "Öffne die Entitätenliste, suche die unter „Betroffene Objekte“ genannten Einträge und lösche sie.",
        "Prüfe vorher, ob noch Automationen oder Dashboards auf sie verweisen.",
      ],
    },
    unused_automation: {
      title: "Lange nicht ausgelöst",
      what: "Die Automation wurde seit {days} Tagen nicht ausgelöst.",
      what_never: "Die Automation wurde seit ihrer Anlage (vor {days} Tagen) noch nie ausgelöst.",
      cause: "Die Trigger-Bedingungen treffen nie zu, der Auslöser existiert nicht mehr oder die Automation wird schlicht nicht mehr gebraucht.",
      impact: "Kein akuter Fehler, aber toter Ballast: Die Konfiguration wird unübersichtlicher und vermittelt falsche Sicherheit.",
      steps: [
        "Prüfe den Trigger: Gibt es das auslösende Ereignis (Entität, Zeit, Zustand) noch?",
        "Wird die Automation noch gebraucht (z. B. saisonal), markiere den Befund als „Erlaubt“.",
        "Sonst schalte sie aus und lösche sie nach einiger Zeit – oder blende den Befund hier aus.",
      ],
    },
    unused_script: {
      title: "Skript lange nicht ausgeführt",
      what: "Das Skript wurde seit {days} Tagen nicht ausgeführt.",
      what_never: "Das Skript wurde seit seiner Anlage (vor {days} Tagen) noch nie ausgeführt.",
      cause: "Kein Dashboard, keine Automation und niemand ruft das Skript noch auf.",
      impact: "Kein akuter Fehler, aber toter Ballast in der Konfiguration.",
      steps: [
        "Prüfe, ob Dashboards, Automationen oder Sprachassistenten das Skript noch aufrufen.",
        "Wird es nur selten gebraucht, markiere den Befund als „Erlaubt“.",
        "Sonst Skript löschen oder den Befund ausblenden.",
      ],
    },
    stale_token: {
      title: "Ungenutzter Zugriffstoken",
      what: "Der Langzeit-Token „{subject}“ von {user} wurde seit {days} Tagen nicht verwendet.",
      what_never: "Der Langzeit-Token „{subject}“ von {user} wurde noch nie verwendet.",
      cause: "Ein Langzeit-Token wurde für eine App, ein Skript oder einen Dienst angelegt, der ihn nicht (mehr) nutzt.",
      impact: "Ein gültiger, vergessener Token bleibt dauerhaft ein Zugang zu deinem Home Assistant – wer ihn kennt, braucht kein Passwort.",
      steps: [
        "Öffne die Sicherheitsseite des Benutzerprofils und prüfe, ob der Token noch gebraucht wird (Tokens anderer Benutzer sind nur in deren eigenem Profil sichtbar).",
        "Nicht mehr benötigt: Token widerrufen.",
        "Wird er nur selten gebraucht (z. B. Backup-Skript), markiere den Befund als „Erlaubt“.",
      ],
    },
    high_risk_integration: {
      title: "Integration mit hohem Risiko",
      what: "{subject} wurde als hohes Risiko eingestuft ({reasons}).",
      cause: "Die Integration greift auf besonders sensible Daten oder Systembereiche zu (Standort, Kamera, Root-/System-Rechte).",
      impact: "Das ist kein Fehler, aber ein erhöhtes Datenschutz- und Sicherheitsrisiko, falls die Integration kompromittiert wird oder Daten weitergibt.",
      steps: [
        "Prüfe, ob du die Integration wirklich brauchst und ob sie aus einer vertrauenswürdigen Quelle stammt.",
        "Beschränke Zugriffe, wo möglich (z. B. Kamera- oder Standort-Entitäten deaktivieren).",
        "Ist das Risiko für dich akzeptabel, ändere die Risikostufe im Bereich „Installierte Integrationen“ (Spalte „Anpassen“) oder markiere den Befund als „Erlaubt“.",
      ],
    },
    privileged_app: {
      title: "App mit weitreichenden Rechten",
      what: "{subject} hat erweiterte Rechte ({rights}).",
      cause: "Die App benötigt laut Konfiguration weitreichende Systemrechte, z. B. für Hardware-, Netzwerk- oder Supervisor-Zugriff.",
      impact: "Eine kompromittierte oder fehlerhafte App mit solchen Rechten kann das gesamte System beeinflussen.",
      steps: [
        "Prüfe, ob die App aus einer vertrauenswürdigen Quelle stammt und aktuell ist.",
        "Nicht mehr benötigte Apps stoppen und deinstallieren.",
        "Gehören die Rechte zum Zweck der App, markiere den Befund als „Erlaubt“.",
      ],
    },
    backup_old: {
      title: "Backup ist veraltet",
      what: "Das letzte Backup ist {days} Tage alt.",
      cause: "Es läuft keine (oder keine erfolgreiche) automatische Sicherung.",
      impact: "Bei einem Defekt oder Fehler gehen alle Änderungen seit dem letzten Backup verloren.",
      steps: [
        "Öffne die Backup-Seite und erstelle jetzt ein Backup.",
        "Richte automatische Backups ein und prüfe, ob sie wirklich laufen.",
        "Bewahre mindestens eine Kopie außerhalb des Geräts auf.",
      ],
    },
    backup_missing: {
      title: "Kein Backup gefunden",
      what: "Es wurde kein Home-Assistant-Backup gefunden.",
      cause: "Backups wurden nie eingerichtet oder gelöscht – oder HA Percyta kann die Backup-Quelle auf diesem System nicht lesen.",
      impact: "Ohne Backup lässt sich die Installation nach einem Defekt nicht wiederherstellen.",
      steps: [
        "Öffne die Backup-Seite und prüfe, ob dort Backups vorhanden sind.",
        "Falls nicht: Erstelle ein Backup und richte automatische Backups ein.",
      ],
    },
    disk_high: {
      title: "Speicherplatz wird knapp",
      what: "Der Systemspeicher ist zu {percent} % belegt.",
      cause: "Datenbank, Backups, Medien oder Logs haben viel Platz belegt.",
      impact: "Ist der Speicher voll, können Datenbank, Backups und Updates fehlschlagen – im Extremfall läuft Home Assistant nicht mehr sauber.",
      steps: [
        "Sieh im Bereich „Speicher & System“ nach den größten Verbrauchern.",
        "Lösche alte Backups und Medien; verkürze die Aufbewahrung des Recorders oder schließe große Entitäten aus.",
        "Verwende bei Bedarf einen größeren Datenträger.",
      ],
    },
    db_hotspot: {
      title: "Datenbank-Hotspot",
      what: "{subject} verursacht {share} % aller Zustandseinträge ({rows} Zeilen).",
      cause: "Die Entität ändert sich sehr oft (z. B. Leistungsmesser oder Messwerte im Sekundentakt).",
      impact: "Sie bläht die Datenbank auf, verlangsamt Verlauf und Logbuch und vergrößert Backups.",
      steps: [
        "Prüfe, ob die Aufzeichnung dieser Entität nötig ist.",
        "Schließe sie im Recorder aus oder reduziere die Aktualisierungsrate an der Quelle.",
        "Optional: Verkürze die Aufbewahrungsdauer des Recorders.",
      ],
    },
    updates_available: {
      title: "Updates verfügbar",
      what: "{count} Update(s) warten auf die Installation.",
      cause: "Neue Versionen von Home Assistant, Apps, Integrationen oder Geräten wurden veröffentlicht.",
      impact: "Updates enthalten oft Fehlerbehebungen und Sicherheitskorrekturen; veraltete Software bleibt angreifbar.",
      steps: [
        "Lies die Release-Notes (Link unter „Betroffene Objekte“).",
        "Erstelle ein Backup und installiere die Updates.",
        "Nicht gewünschte Updates kannst du im Update-Dialog überspringen.",
      ],
    },
  },
  en: {
    broken_reference: {
      title: "Broken reference",
      what: "The entity {subject} does not exist but is used in {count} automation(s) or script(s).",
      cause: "The entity was deleted or renamed, or its integration or device was removed. The configuration still points to the old ID.",
      impact: "These references lead nowhere: triggers never fire, conditions are never met, actions fail or are skipped.",
      steps: [
        "Check the entity list to see whether the entity was renamed and what it is called now.",
        "Under “Affected objects” open each automation or script and replace the old ID with the new one – or remove the reference.",
        "Then run a new scan: the finding disappears and shows up under “Recently resolved”.",
      ],
    },
    integration_not_loaded: {
      title: "Integration not running",
      what: "{subject} is not loaded (status: {state}). {count} entity(ies) are unavailable because of this.",
      cause: "The integration could not start or cannot reach its device or service (e.g. device offline, expired credentials, network problem).",
      impact: "All entities of this integration are missing; automations and dashboards that use them do not work as intended.",
      steps: [
        "Open the integration and read the error message on the entry.",
        "Check the device, network and credentials; reload the integration or sign in again.",
        "If the integration is no longer needed, delete the entry.",
      ],
    },
    unavailable_entities: {
      title: "Unavailable entities",
      what: "{count} entity(ies) of {subject} are currently unavailable.",
      cause: "The device or service behind them does not respond (battery empty, out of range, offline) or no longer reports the entity.",
      impact: "States are missing; automations and dashboards using these entities show nothing or do not react.",
      steps: [
        "Check the affected devices (power, battery, radio link).",
        "Restart the integration if several devices are affected at once.",
        "Delete permanently removed devices in Home Assistant so no leftovers remain.",
      ],
    },
    orphaned_entities: {
      title: "Orphaned entities",
      what: "{count} entity(ies) of {subject} are still registered but no longer provided by any integration.",
      cause: "The device or integration was removed or the entity was renamed; its entry in the entity registry was left behind.",
      impact: "They occupy names and registry entries, deliver no values and can fake references in automations.",
      steps: [
        "Open the entity list, find the entries named under “Affected objects” and delete them.",
        "Before that, check whether automations or dashboards still refer to them.",
      ],
    },
    unused_automation: {
      title: "Not triggered for a long time",
      what: "The automation has not been triggered for {days} days.",
      what_never: "The automation has never been triggered since it was created {days} days ago.",
      cause: "Its trigger conditions never match, the trigger no longer exists, or the automation is simply no longer needed.",
      impact: "Not an acute error, but dead weight: the configuration gets harder to oversee and gives a false sense of security.",
      steps: [
        "Check the trigger: does the triggering event (entity, time, state) still exist?",
        "If it is still needed (e.g. seasonal), mark the finding as “Allowed”.",
        "Otherwise turn it off and delete it after a while – or hide the finding here.",
      ],
    },
    unused_script: {
      title: "Script not run for a long time",
      what: "The script has not been run for {days} days.",
      what_never: "The script has never been run since it was created {days} days ago.",
      cause: "No dashboard, automation or person calls the script any more.",
      impact: "Not an acute error, but dead weight in the configuration.",
      steps: [
        "Check whether dashboards, automations or voice assistants still call the script.",
        "If it is only needed rarely, mark the finding as “Allowed”.",
        "Otherwise delete the script or hide the finding.",
      ],
    },
    stale_token: {
      title: "Unused access token",
      what: "The long-lived token “{subject}” of {user} has not been used for {days} days.",
      what_never: "The long-lived token “{subject}” of {user} has never been used.",
      cause: "A long-lived token was created for an app, script or service that does not (or no longer) use it.",
      impact: "A valid, forgotten token remains a permanent way into your Home Assistant – whoever knows it needs no password.",
      steps: [
        "Open the security page of the user profile and check whether the token is still needed (tokens of other users are only visible in their own profile).",
        "No longer needed: revoke the token.",
        "If it is only used rarely (e.g. a backup script), mark the finding as “Allowed”.",
      ],
    },
    high_risk_integration: {
      title: "High-risk integration",
      what: "{subject} was rated high risk ({reasons}).",
      cause: "The integration accesses particularly sensitive data or system areas (location, camera, root/system rights).",
      impact: "This is not an error, but an increased privacy and security risk if the integration is compromised or passes data on.",
      steps: [
        "Check whether you really need the integration and whether it comes from a trusted source.",
        "Limit access where possible (e.g. disable camera or location entities).",
        "If the risk is acceptable for you, change the risk level in “Installed integrations” (column “Adjust”) or mark the finding as “Allowed”.",
      ],
    },
    privileged_app: {
      title: "App with far-reaching rights",
      what: "{subject} has extended rights ({rights}).",
      cause: "According to its configuration the app needs far-reaching system rights, e.g. for hardware, network or Supervisor access.",
      impact: "A compromised or faulty app with such rights can affect the entire system.",
      steps: [
        "Check whether the app comes from a trusted source and is up to date.",
        "Stop and uninstall apps you no longer need.",
        "If the rights belong to the purpose of the app, mark the finding as “Allowed”.",
      ],
    },
    backup_old: {
      title: "Backup is outdated",
      what: "The last backup is {days} days old.",
      cause: "No (or no successful) automatic backup is running.",
      impact: "After a failure or mistake, all changes since the last backup are lost.",
      steps: [
        "Open the backup page and create a backup now.",
        "Set up automatic backups and check that they really run.",
        "Keep at least one copy outside the device.",
      ],
    },
    backup_missing: {
      title: "No backup found",
      what: "No Home Assistant backup was found.",
      cause: "Backups were never set up or were deleted – or HA Percyta cannot read the backup source on this system.",
      impact: "Without a backup the installation cannot be restored after a failure.",
      steps: [
        "Open the backup page and check whether backups exist there.",
        "If not: create a backup and set up automatic backups.",
      ],
    },
    disk_high: {
      title: "Storage is running low",
      what: "The system storage is {percent} % full.",
      cause: "Database, backups, media or logs use a lot of space.",
      impact: "If the storage is full, the database, backups and updates can fail – in the worst case Home Assistant no longer runs properly.",
      steps: [
        "Check “Storage & system” for the largest consumers.",
        "Delete old backups and media; shorten the recorder retention or exclude large entities.",
        "Use a larger drive if needed.",
      ],
    },
    db_hotspot: {
      title: "Database hotspot",
      what: "{subject} causes {share} % of all state rows ({rows} rows).",
      cause: "The entity changes very often (e.g. power meters or readings every second).",
      impact: "It bloats the database, slows down history and logbook and makes backups larger.",
      steps: [
        "Check whether recording this entity is necessary.",
        "Exclude it in the recorder or reduce the update rate at the source.",
        "Optionally: shorten the recorder retention period.",
      ],
    },
    updates_available: {
      title: "Updates available",
      what: "{count} update(s) are waiting to be installed.",
      cause: "New versions of Home Assistant, apps, integrations or devices were released.",
      impact: "Updates often contain bug fixes and security fixes; outdated software stays vulnerable.",
      steps: [
        "Read the release notes (link under “Affected objects”).",
        "Create a backup and install the updates.",
        "You can skip unwanted updates in the update dialog.",
      ],
    },
  },
};

// ---------- v1.2.2: Automationen, Verlauf, Datenbank-Werkzeuge, Secrets ----------
const XSTR = {
  de: {
    cat_automations: "Automationen & Skripte",
    obj_automation: "Die Automation", obj_script: "Das Skript",
    iss_missing: "Existiert nicht", iss_disabled: "Deaktiviert", iss_no_state: "Ohne Zustand (Integration nicht geladen?)",
    iss_orphaned: "Verwaist", iss_unavailable: "Nicht verfügbar", iss_missing_device: "Gerät existiert nicht",
    iss_missing_area: "Bereich existiert nicht", iss_unknown_action: "Aktion unbekannt", iss_error: "Fehler",
    iss_failed_single: "Lief noch (Modus single)", iss_failed_max_runs: "Max. Läufe erreicht",
    part_trigger: "Auslöser", part_condition: "Bedingung", part_action: "Aktion", part_blueprint: "Blueprint-Eingabe", part_other: "Sonstiges",
    kind_entity: "Entität", kind_template: "Template", kind_device: "Gerät", kind_area: "Bereich", kind_action: "Aktion",
    iss_duplicate: "Doppelt eingetragen",
    iss_missing_file: "Datei fehlt",
    iss_missing_temperature: "Temperatur-Sensor fehlt",
    iss_missing_humidity: "Feuchte-Sensor fehlt",
    iss_unknown_trigger_id: "Trigger-ID gibt es nicht",
    kind_resource: "Ressource",
    kind_floor: "Etage",
    kind_label: "Label",
    kind_blueprint: "Blueprint",
    kind_trigger_id: "Trigger-ID",
    lk_energy: "Energie-Dashboard öffnen",
    lk_resources: "Ressourcen öffnen",
    lk_labels: "Labels öffnen",
    lk_areas: "Bereiche öffnen",
    lk_blueprints: "Blueprints öffnen",
    lk_dashboard: "Dashboard öffnen",
    lk_energy_s: "Energie",
    lk_resources_s: "Ressourcen",
    lk_labels_s: "Labels",
    lk_areas_s: "Bereiche",
    lk_blueprints_s: "Blueprints",
    lk_dashboard_s: "Dashboard",
    cfd_btn: "🗑️ Löschen …",
    cfd_title_area: "🏠 Leere Bereiche löschen",
    cfd_title_floor: "🏢 Leere Etagen löschen",
    cfd_title_label: "🏷️ Ungenutzte Labels löschen",
    cfd_title_blueprint: "📘 Ungenutzte Blueprints löschen",
    cfd_what: "Was passiert beim Löschen?",
    cfd_w1: "Wirkt wie „Löschen“ in Home Assistant – das Objekt wird aus der Konfiguration entfernt (Blueprints: die YAML-Datei).",
    cfd_w2: "Vorher prüft Percyta erneut, ob es inzwischen verwendet wird. Dann wird nichts gelöscht.",
    cfd_w3: "Rückgängig nur über ein Backup – das HA-Backup ist deshalb vorausgewählt.",
    cfd_pick: "Auswahl",
    cfd_confirm: "Ausgewählte Objekte löschen.",
    cfd_run: "🗑️ Löschen",
    cc_conf: "Konfiguration & Dashboards",
    cc_conf_d: "Dashboards und Energie-Dashboard mit fehlenden Entitäten, doppelte Ressourcen, leere Bereiche/Etagen, ungenutzte Labels und Blueprints. Zählt nicht zum Pflegebedarf.",
    a_config_delete: "Konfiguration bereinigt",
    e_in_use: "Wird inzwischen verwendet – nichts gelöscht",
    fd_th_when: "Zeitpunkt", fd_th_issue: "Problem", fd_th_part: "Teil", fd_th_kind: "Art", fd_th_now: "Jetzt",
    lk_entity: "Entität öffnen",
    lk_finding: "Befund öffnen",
    lk_percyta: "In Percyta zeigen",
    lk_automation: "Automation bearbeiten",
    lk_trace: "Ablaufverfolgung öffnen",
    lk_script: "Skript bearbeiten",
    lk_automations: "Automationsliste öffnen",
    lk_scripts: "Skriptliste öffnen",
    lk_integration: "Integration öffnen",
    lk_device: "Gerät öffnen",
    lk_devices: "Geräteliste öffnen",
    lk_entities: "Entitätenliste öffnen",
    lk_area: "Bereich öffnen",
    lk_backup: "Backups öffnen",
    lk_updates: "Updates öffnen",
    lk_profile: "Profil › Sicherheit öffnen",
    lk_storage: "Speicher öffnen",
    lk_history: "Verlauf öffnen",
    lk_addon: "App öffnen",
    lk_repairs: "Reparaturen öffnen",
    lk_logs: "Protokolle öffnen",
    lk_web: "Webseite öffnen",
    lk_ha: "In Home Assistant öffnen",
    lk_entity_s: "Entität",
    lk_finding_s: "Befund",
    lk_percyta_s: "Zeigen",
    lk_automation_s: "Automation",
    lk_trace_s: "Ablauf",
    lk_script_s: "Skript",
    lk_automations_s: "Liste",
    lk_scripts_s: "Liste",
    lk_integration_s: "Integration",
    lk_device_s: "Gerät",
    lk_devices_s: "Liste",
    lk_entities_s: "Liste",
    lk_area_s: "Bereich",
    lk_backup_s: "Backups",
    lk_updates_s: "Updates",
    lk_profile_s: "Profil",
    lk_storage_s: "Speicher",
    lk_history_s: "Verlauf",
    lk_addon_s: "App",
    lk_repairs_s: "Reparaturen",
    lk_logs_s: "Protokolle",
    lk_web_s: "Web",
    lk_ha_s: "Öffnen",
    fd_more_why: "Warum & Auswirkung",
    fd_intent_t: "Gewollt so?",
    fd_th_area: "Bereich",
    f_area_all: "Alle Bereiche",
    f_label_all: "Alle Labels",
    f_supp: "Nicht bewertet: {parts}.",
    f_supp_label: "{n} Objekt(e) mit den Labels {l}",
    f_supp_safety: "{n} Schutz-Automation(en) (Wasser, Rauch, Alarm …) zählen nicht als „lange nicht ausgelöst“",
    fd_intent_cur: "Aktuell ignorierte Labels: {l}.",
    fh_labels: "Gewollte Ausnahmen markierst du in Home Assistant selbst: Integration, Gerät oder Entität deaktivieren – oder ein Label vergeben (z. B. „Saisonal“) und es unter „🏷️ Gewollte Ausnahmen mit Labels“ ankreuzen. Mit den Filtern Bereich und Label siehst du nur die Befunde eines Raums oder Labels.",
    fd_tab_history: "Verlauf", fd_hist_first: "Erstmals beobachtet", fd_hist_resolved: "Behoben",
    fd_hist_added: "Hinzugekommen: {n}", fd_hist_removed: "Entfallen: {n}", fd_hist_sev: "Schwere: {a} → {b}",
    fd_hist_total: "Betroffene Objekte: {a} → {b}", fd_hist_none: "Seit der ersten Beobachtung keine Änderung.",
    fd_k_validation_status: "Prüfstatus", fd_k_validation_error: "Fehlermeldung", fd_k_last_error: "Letzter Fehler",
    fd_k_last_step: "Fehlerhafter Schritt", fd_k_last_run: "Letzter Lauf", fd_k_runs_stored: "Gespeicherte Läufe",
    fd_k_runs_failed: "Davon fehlerhaft", fd_k_runs_skipped: "Davon übersprungen", fd_k_mode: "Modus", fd_k_active: "Aktiv",
    fd_k_blocked_by_conditions: "Durch Bedingungen blockiert", fd_k_last_blocked: "Zuletzt blockiert",
    fd_k_issue_missing: "Existiert nicht", fd_k_issue_disabled: "Deaktiviert", fd_k_issue_no_state: "Ohne Zustand",
    fd_k_issue_orphaned: "Verwaist", fd_k_issue_unavailable: "Nicht verfügbar", fd_k_issue_missing_device: "Gerät fehlt",
    fd_k_issue_missing_area: "Bereich fehlt", fd_k_issue_unknown_action: "Aktion unbekannt",
    r_resolved_badge: "✔ Behoben", r_resolved_at: "Behoben am", r_duration: "Bestand", r_title_prefix: "Behoben",
    r_was: "Was war das Problem?", r_now_ok: "Beim Scan am {d} war dieser Befund nicht mehr vorhanden – alle betroffenen Objekte sind seitdem in Ordnung.",
    r_no_snapshot: "Für Befunde, die vor Version 1.2.2 behoben wurden, sind keine Details gespeichert.",
    r_open_t: "Details anzeigen", r_back: "← Zur Übersicht", r_days: "{n} Tage", r_hours: "{n} Std.",
    r_now_missing: "fehlt weiterhin", r_now_ok_state: "ok",
    sec_hint_safe: "🔒 Werte werden serverseitig maskiert – Klartext gelangt nie in Report, Datei, Sensor oder HTML-Export. Anzeigen/Kopieren holt den Wert auf Klick (nur Admins, max. 10/min) und wird protokolliert; die Anzeige verschwindet nach 20 Sekunden automatisch.",
    sec_reveal_off: "Klartext-Anzeige ist in den Optionen deaktiviert.",
    sec_copy: "📋 Kopieren", sec_copy_t: "In die Zwischenablage kopieren (ohne Anzeige)", sec_copied: "✔ Kopiert",
    sec_rate: "Zu viele Abrufe – bitte kurz warten", sec_audit: "🧾 Protokoll: Abrufe von Secrets",
    sec_audit_empty: "Noch keine Abrufe protokolliert.", th_action: "Aktion", th_target: "Ziel", th_result: "Ergebnis",
    // Datenbank-Werkzeuge
    db_tools: "🛠️ Datenbank bearbeiten", db_warn: "⚠️ Änderungen an der Datenbank sind endgültig. Ist die Datenbank beschädigt, startet Home Assistant nicht mehr richtig – deshalb wird vor jeder Aktion standardmäßig eine Sicherung erstellt.",
    db_t_replace: "🔁 Entität ersetzen", db_t_replace_t: "Neues Gerät übernimmt Verlauf und Statistik des alten",
    db_t_rename: "✏️ Umbenennen", db_t_purge: "🗑️ Daten löschen", db_t_backup: "💾 Sicherungen", db_t_log: "📜 Protokoll",
    db_row_menu: "Aktionen", db_orphans: "🧟 Datenleichen (Daten ohne Entität)", db_orphans_hint: "Entitäts-IDs mit Verlauf oder Statistik in der Datenbank, die es in Home Assistant nicht mehr gibt. Typisch nach Gerätetausch, Umbenennung oder Löschen.",
    db_orphans_none: "Keine Datenleichen gefunden. 🎉",
    dbo_ok_t: "Gewollt – diese Entität kommt wieder (z. B. wenn ihre Integration sie zeitweise löscht). Zählt dann nicht mehr als Datenleiche.",
    dbo_unok_t: "Markierung aufheben – zählt wieder als Datenleiche", dbo_show_ok: "Gewollte anzeigen ({n})", dbo_hide_ok: "Gewollte ausblenden",
    dbo_ok_note: "✓ markiert eine Datenleiche als gewollt (z. B. Entitäten, die ihre Integration zeitweise löscht) – sie zählt dann nicht mehr mit.",
    dbo_all_ok: "✓ Alle Datenleichen sind als gewollt markiert.", dbo_col: "Gewollt",
    dbo_pv_hint: "✓ in der Spalte „Gewollt“: Die Datenleiche wird nicht gelöscht, sondern als gewollt markiert (z. B. Entitäten, die ihre Integration zeitweise löscht) – sie fällt aus der Auswahl und zählt nicht mehr mit. Zurücknehmen unter Datenbank → 🧟 Datenleichen → „Gewollte anzeigen“.", db_sel_delete: "🗑️ Ausgewählte löschen", db_sel_n: "{n} ausgewählt",
    th_states: "Zustände", th_stats: "Statistik",
    dlg_close: "Schließen", dlg_cancel: "Abbrechen", dlg_run: "Ausführen",
    dlg_running: "Wird ausgeführt … (inkl. Sicherung, das kann einige Minuten dauern)", dlg_done: "✔ Erledigt",
    dlg_done_bg: "✔ Auftrag angenommen – der Recorder arbeitet ihn im Hintergrund ab.", dlg_error: "❌ Fehler: ",
    dlg_old: "Alte Entität (deren Verlauf übernommen wird)", dlg_new: "Neue Entität (übernimmt die alte ID)",
    dlg_from: "Aktuelle ID", dlg_to: "Neue ID",
    dlg_replace_title: "🔁 Entität ersetzen – Verlauf & Statistik übernehmen",
    dlg_replace_intro: "Für den Gerätetausch: Die neue Entität bekommt die ID der alten. Verlauf und Langzeitstatistik laufen dadurch nahtlos weiter (z. B. im Energie-Dashboard). Ablauf: Sicherung → alte Entität aus der Registry entfernen → neue Entität auf die alte ID umbenennen.",
    dlg_replace_note: "Hinweis: Der Recorder schreibt dabei eine Warnung ins Log („Cannot migrate history … already in use“). Das ist erwartet – genau dadurch schreibt die neue Entität in den bestehenden Verlauf weiter.",
    dlg_remove_old: "Alte Entität aus der Entitäten-Registry entfernen (nötig, damit die ID frei wird)",
    dlg_purge_new: "Bisherigen (kurzen) Verlauf der neuen Entität löschen", dlg_force: "Warnungen übergehen (z. B. abweichende Einheit, alte Entität noch aktiv)",
    dlg_rename_title: "✏️ Entität / Verlauf umbenennen",
    dlg_rename_intro: "Benennt eine Entität samt Verlauf und Statistik um. Gibt es die Entität nicht mehr (nur noch Daten in der Datenbank), werden nur Verlauf und Statistik umbenannt. Die neue ID muss frei sein und darf noch keine Daten haben – sonst „Entität ersetzen“ verwenden.",
    dlg_purge_title: "🗑️ Daten aus der Datenbank löschen",
    dlg_purge_intro: "Wähle die Entitäten aus und entscheide dann einzeln, was gelöscht wird: Verlauf, Kurzzeitstatistik und/oder Langzeitstatistik. Die Entitäten selbst bleiben bestehen; laufende Entitäten zeichnen danach neu auf.",
    dlg_scope_states: "Verlauf (Zustände & Ereignisse)",
    dlg_backup_title: "Sicherung vor der Änderung", dlg_bk_copy: "Kopie der Datenbank-Datei erstellen (schnell, empfohlen)",
    dlg_bk_ha: "Home-Assistant-Backup erstellen", dlg_bk_skip: "Keine Sicherung – ich habe bereits ein aktuelles Backup",
    dlg_bk_ext: "Externe Datenbank (MariaDB/PostgreSQL): Ein HA-Teil-Backup enthält sie nicht. Mit Supervisor wird ein Voll-Backup erstellt – sonst bitte die Datenbank selbst sichern.",
    dlg_confirm: "Ich habe verstanden, dass diese Änderung nicht rückgängig gemacht werden kann (außer über die Sicherung).",
    dlg_pv_states: "Zustände", dlg_pv_stats: "Statistik (Langzeit / Kurzzeit)", dlg_pv_range: "Zeitraum",
    dlg_pv_entity: "Aktuell", dlg_pv_none: "keine Daten", dlg_pv_missing: "existiert nicht", dlg_pv_reg: "in Registry",
    w_unit: "⚠️ Einheit der Statistik ({a}) weicht von der neuen Entität ({b}) ab – Home Assistant meldet dann ein Statistik-Problem.",
    w_old_active: "⚠️ Die alte Entität ist noch aktiv ({s}). Ist das alte Gerät wirklich entfernt?",
    w_no_state_class: "⚠️ Die neue Entität hat keine state_class – die Langzeitstatistik wird dann nicht fortgeschrieben.",
    w_target_data: "⚠️ Die neue ID hat bereits Daten – Umbenennen würde sie nicht zusammenführen. Nutze „Entität ersetzen“.",
    w_old_nodata: "⚠️ Zur alten ID gibt es keine Daten in der Datenbank – es gibt nichts zu übernehmen.",
    w_same_domain: "⚠️ Beide IDs müssen dieselbe Domain haben (z. B. sensor.).",
    bk_title: "💾 Sicherungen der Datenbank", bk_intro: "Kopien der SQLite-Datenbank liegen unter /config/ha_percyta_db_backups (die letzten 2 werden behalten). Wiederherstellen: Home Assistant stoppen, Kopie als /config/home-assistant_v2.db zurückkopieren, Home Assistant starten.",
    bk_make_copy: "Datenbank jetzt kopieren", bk_make_ha: "HA-Backup jetzt erstellen", bk_none: "Noch keine Kopie vorhanden.",
    bk_delete: "Löschen", bk_not_sqlite: "Datei-Kopie nur bei SQLite möglich (aktuell: {e}).", th_created: "Erstellt",
    log_title: "📜 Protokoll der Datenbank-Aktionen", log_empty: "Noch keine Aktionen protokolliert.",
    a_backup: "Sicherung", a_backup_delete: "Sicherung gelöscht", a_purge: "Daten gelöscht", a_rename: "Umbenannt", a_replace: "Ersetzt",
    a_secret_show: "Secret angezeigt", a_secret_copy: "Secret kopiert", ok: "ok", failed: "fehlgeschlagen",
    e_recorder_unavailable: "Der Recorder ist nicht verfügbar.", e_migration: "Die Datenbank wird gerade migriert – bitte später erneut versuchen.",
    e_busy: "Es läuft bereits eine Datenbank-Aktion.", e_invalid_id: "Ungültige ID.", e_same_id: "Alte und neue ID sind gleich.",
    e_domain_mismatch: "Beide IDs müssen dieselbe Domain haben.", e_target_in_use: "Die neue ID ist bereits vergeben.",
    e_target_has_data: "Die neue ID hat bereits Daten – nutze „Entität ersetzen“.", e_no_data: "Zur alten ID gibt es keine Daten.",
    e_new_not_registered: "Die neue Entität steht nicht in der Entitäten-Registry (keine eindeutige ID) und kann nicht umbenannt werden.",
    e_old_registered: "Die alte Entität ist noch registriert – bitte „aus der Registry entfernen“ auswählen.",
    e_old_active: "Die alte Entität ist noch aktiv. Gerät entfernen oder „Warnungen übergehen“ wählen.",
    e_old_unmanaged: "Die alte Entität hat keine eindeutige ID (z. B. YAML) und kann nicht automatisch entfernt werden.",
    e_unit_mismatch: "Die Einheiten weichen ab. Mit „Warnungen übergehen“ trotzdem ausführen.",
    e_no_space: "Nicht genug freier Speicher für die Datenbank-Kopie.", e_not_sqlite: "Keine SQLite-Datenbank – bitte HA-Backup wählen.",
    e_backup_check_failed: "Die Kopie hat die Prüfung nicht bestanden – es wurde nichts geändert.",
    e_backup_failed: "Die Sicherung ist fehlgeschlagen – es wurde nichts geändert.", e_no_backup_service: "Kein Backup-Dienst verfügbar.",
    e_registry_refused: "Home Assistant hat die Umbenennung abgelehnt.", e_action_failed: "Aktion fehlgeschlagen.",
    // v1.2.2b: Auswahl & weitere Werkzeuge
    pk_search: "Suchen oder auswählen …", pk_open: "Liste öffnen", pk_loading: "Lade Liste aus der Datenbank …",
    pk_f_all: "Alle", pk_f_orphan: "🧟 Datenleichen", pk_f_restored: "👻 Verwaist", pk_f_stats: "📊 Mit Statistik", pk_f_norec: "🚫 Nicht aufgezeichnet",
    pk_all_domains: "Alle Domains", pk_remove: "Aus der Auswahl nehmen", pk_none_sel: "Noch nichts ausgewählt – unten suchen und anklicken.",
    pk_nothing: "Keine Treffer.", pk_count: "{n} Treffer (zeige {m})", pk_add_all: "Alle Treffer auswählen ({n})", pk_add_lim: "Erste {n} von {m} Treffern auswählen",
    pk_b_external: "externe Statistik", pk_b_orphan: "ohne Entität", pk_b_restored: "verwaist", pk_b_disabled: "deaktiviert", pk_b_norec: "nicht aufgezeichnet",
    pk_states: "Zustände", pk_stats: "Statistik", pk_ph_old: "Alte ID suchen (z. B. Datenleiche) …", pk_ph_new: "Neue Entität suchen …",
    dlg_ids_pick: "Entitäten / Statistiken auswählen (Mehrfachauswahl)", dlg_keep: "Umfang", dlg_keep_all: "Alles löschen",
    dlg_keep_n: "Nur Daten älter als {n} Tage löschen",
    w_purge_live: "ℹ️ {n} der ausgewählten Entitäten sind aktiv – sie zeichnen nach dem Löschen weiter auf.",
    dlg_reg_title: "👻 Verwaiste Entitäten entfernen", dlg_reg_intro: "Entfernt Einträge aus der Entitäten-Registry, die von keiner Integration mehr bereitgestellt werden (z. B. nach dem Entfernen eines Geräts). Aktive Entitäten sind gesperrt. Auf Wunsch werden auch ihr Verlauf und ihre Statistik gelöscht.",
    dlg_reg_pick: "Verwaiste / nicht verfügbare Entitäten auswählen", dlg_reg_purge: "Auch Verlauf und Statistik dieser Entitäten aus der Datenbank löschen",
    dlg_reg_note: "Die Entitäten-Registry liegt in .storage – sie ist im Home-Assistant-Backup enthalten, nicht in der Datenbank-Kopie.",
    db_t_cleanup: "🧹 Aufräumen", db_t_cleanup_t: "Alte Daten der ganzen Datenbank löschen und optional verkleinern",
    db_t_registry: "👻 Verwaiste Entitäten", db_t_registry_t: "Registry-Einträge ohne Integration entfernen",
    cl_title: "🧹 Datenbank aufräumen & verkleinern", cl_intro: "Löscht in der ganzen Datenbank alle Zustände, Ereignisse und Kurzzeitstatistiken, die älter als die gewählte Zeit sind (wie der nächtliche Recorder-Lauf, aber sofort). Langzeitstatistiken bleiben erhalten.",
    cl_days: "Aufbewahren", cl_repack: "Datenbank danach verkleinern (repack/VACUUM) – gibt Speicher frei, dauert länger und braucht vorübergehend freien Platz in Größe der Datenbank",
    cl_note: "Hinweis: Hat der Recorder eine kürzere Aufbewahrung eingestellt, löscht er ohnehin früher. Während des Verkleinerns kann Home Assistant kurz träge reagieren.",
    tk_title: "🔑 Zugriffstoken widerrufen", tk_intro: "Token „{c}“ von {u} wird sofort ungültig. Apps, Skripte oder Dienste, die ihn nutzen, verlieren den Zugriff.",
    tk_warn: "⚠️ Das lässt sich nicht rückgängig machen – bei Bedarf muss ein neuer Token erstellt werden. Den Token deiner aktuellen Sitzung kannst du hier nicht widerrufen.",
    tk_confirm: "Ich möchte diesen Token endgültig widerrufen.", tk_revoke: "🚫 Widerrufen",
    au_turn_on: "▶ Einschalten", au_turn_off: "⏸ Ausschalten", au_trigger: "▶ Jetzt testen", hs_purge_old: "🗑️ Alten Verlauf löschen",
    a_cleanup: "Datenbank aufgeräumt", a_registry_remove: "Entitäten entfernt", a_token_revoke: "Token widerrufen",
    e_not_supported: "Diese Home-Assistant-Version unterstützt das teilweise Löschen der Statistik nicht – bitte „Alles löschen“ wählen oder nur den Verlauf.",
    e_invalid_days: "Ungültige Anzahl Tage.", e_still_active: "Diese Entitäten sind noch aktiv und werden nicht entfernt", e_own_token: "Den Token der aktuellen Sitzung kannst du nicht widerrufen.", e_not_found: "Nicht gefunden.",
    // v1.2.2c
    dlg_scope_title: "Was soll gelöscht werden?",
    dlg_scope_states_h: "Zustandsverlauf, den du im Verlauf und Logbuch siehst.",
    dlg_scope_short: "Kurzzeitstatistik (5-Minuten-Werte)", dlg_scope_short_h: "Feine Werte der letzten Tage; der Recorder räumt sie ohnehin regelmäßig auf.",
    dlg_scope_long: "Langzeitstatistik (Stundenwerte, für immer)", dlg_scope_long_h: "Grundlage für Energie-Dashboard, Statistik-Karten und Jahresvergleiche – meist behalten!",
    w_long: "⚠️ Die Langzeitstatistik wird gelöscht. Für diese Entitäten fehlen danach Werte im Energie-Dashboard und in Langzeit-Diagrammen.",
    db_calm: "💡 Keine Sorge: Jeder Button öffnet zuerst nur ein Fenster. Dort wählst du in Ruhe aus, siehst eine Vorschau und entscheidest erst am Ende mit „Ausführen“, ob und wie gelöscht wird. Abbrechen geht jederzeit.",
    tk_box_t: "Was bedeutet „Widerrufen“?", tk_box_1: "Der Token wird sofort und endgültig ungültig.",
    tk_box_2: "Apps, Skripte oder Dienste, die ihn nutzen (z. B. Grafana, Node-RED, iOS-Kurzbefehle), verlieren sofort den Zugriff und brauchen einen neuen Token.",
    tk_box_3: "Es öffnet sich vorher ein Fenster zur Bestätigung. Deine eigene, aktuelle Anmeldung ist geschützt.",
    tk_what: "Was passiert beim Widerrufen?", tk_w1: "Der Token wird sofort gelöscht und ist danach ungültig.",
    tk_w2: "Alles, was mit diesem Token auf Home Assistant zugreift, wird ab sofort abgewiesen.",
    tk_w3: "Benutzer und andere Tokens bleiben unverändert.", tk_w4: "Wird der Zugang noch gebraucht: im Benutzerprofil (Sicherheit) einen neuen Langzeit-Token erstellen und dort eintragen.",
    sec_care: "🧽 Pflege-Center", rk_title: "Risiko & Datenschutz",
    cc_intro: "Alles auf einen Blick, was sich in deinem Home Assistant aufräumen oder verbessern lässt. Jeder Button öffnet zuerst ein Fenster mit Erklärung und Vorschau – geändert wird erst nach deiner Bestätigung.",
    cc_clean: "✓ Alles sauber", cc_btn_clean: "Aufräumen …", cc_btn_remove: "Entfernen …", cc_btn_review: "Prüfen …", cc_btn_reload: "Neu laden …",
    cc_btn_show: "Anzeigen", cc_btn_backup: "Sichern …", cc_btn_open: "Öffnen ↗", cc_days: "{n} Tage",
    cc_dbo: "Datenleichen in der Datenbank", cc_dbo_d: "{r} Zeilen von Entitäten, die es nicht mehr gibt.",
    cc_rest: "Verwaiste Entitäten", cc_rest_d: "Noch registriert, aber von keiner Integration mehr bereitgestellt.",
    cc_dev: "Verwaiste Geräte", cc_dev_d: "Geräte einer Integration, die gelöscht wurde.",
    cc_unav: "Nicht verfügbare Entitäten", cc_unav_d: "Dauerhaft tote Entitäten lassen sich deaktivieren oder – wie „Löschen“ in HA – ganz entfernen. Das räumt Listen, Geräte und Dashboards auf.",
    cc_int: "Integrationen mit Fehler", cc_int_d: "Laufen nicht – oft hilft ein Neuladen.",
    cc_auto: "Automationen mit Problemen", cc_auto_d: "Ungültig, fehlerhaft oder mit kaputten Verweisen.",
    cc_off: "Ausgeschaltete Automationen", cc_off_d: "Laufen nie – vergessen oder gewollt?",
    cc_tok: "Ungenutzte Zugriffstokens", cc_tok_d: "Vergessene Zugänge – am besten widerrufen.",
    cc_db: "Datenbank", cc_db_d: "Alte Daten löschen und die Datei verkleinern.",
    cc_bk: "Letztes HA-Backup",
    cc_upd: "Verfügbare Updates", cc_upd_d: "Wartende Updates für Home Assistant, Apps und Geräte.",
    ed_title: "📡 Nicht verfügbare Entitäten", ed_what: "Was passiert beim Deaktivieren?",
    ed_mode: "Was soll passieren?", ed_mode_disable: "Deaktivieren", ed_mode_disable_h: "Umkehrbar – Entität und Verlauf bleiben erhalten, sie wird nur ausgeblendet.",
    ed_mode_remove: "Aus Home Assistant entfernen", ed_mode_remove_h: "Wie „Löschen“ in den Entitäts-Einstellungen von HA – sie verschwindet auch unter ihrem Gerät.",
    rm_what: "Was passiert beim Entfernen?",
    rm_w1: "Die Entität wird aus der Entitäten-Registry gelöscht – genau wie mit „Löschen“ in den Entitäts-Einstellungen von Home Assistant. Sie verschwindet auch unter ihrem Gerät.",
    rm_w2: "Stellt die Integration die Entität weiterhin bereit (z. B. Gerät nur vorübergehend offline), legt sie sie beim nächsten Neuladen oder Neustart wieder an – dann besser deaktivieren.",
    rm_w3: "Optional werden auch Verlauf und Statistik gelöscht. Die Entitäten-Registry steckt im Home-Assistant-Backup – deshalb ist es als Sicherung vorausgewählt.",
    rm_confirm: "Ausgewählte Entitäten aus Home Assistant entfernen.", rm_run: "🗑️ Entfernen", rm_btn: "🗑️ Aus HA entfernen …", rm_notfound: "{n} ohne Registry-Eintrag ({ids}) – diese stammen meist aus YAML und lassen sich nur dort entfernen.",
    ed_w1: "Die Entität verschwindet aus Dashboards, Auswahllisten und dem Verlauf; es wird nichts mehr aufgezeichnet.",
    ed_w2: "Sie wird NICHT gelöscht – der bisherige Verlauf bleibt erhalten.",
    ed_w3: "Rückgängig jederzeit: Einstellungen › Entitäten › Filter „Deaktiviert“ › Entität öffnen › „Aktiviert“ einschalten.",
    ed_pick: "Nicht verfügbare Entitäten auswählen", ed_hidden1: "1 weitere nicht verfügbare Entität steht nicht in der Liste: Sie trägt ein ausgenommenes Label oder ihr Befund ist auf Erlaubt, Zurückgestellt oder Ausgeblendet gesetzt.", ed_hidden: "{n} weitere nicht verfügbare Entitäten stehen nicht in der Liste: Sie tragen ein ausgenommenes Label oder ihr Befund ist auf Erlaubt, Zurückgestellt oder Ausgeblendet gesetzt.", ed_confirm: "Ausgewählte Entitäten deaktivieren.", ed_run: "⏸ Deaktivieren",
    dv_title: "📵 Verwaiste Geräte entfernen", dv_what: "Was passiert beim Entfernen?",
    dv_w1: "Die Geräte werden aus der Geräte-Registry gelöscht – samt ihrer Entitäten.",
    dv_w2: "Nur Geräte, deren Integration es nicht mehr gibt, können entfernt werden; alles andere ist gesperrt.",
    dv_w3: "Richtest du die Integration später neu ein, legt sie ihre Geräte von selbst wieder an.",
    dv_pick: "Geräte auswählen", dv_ents: "{n} Entität(en)", dv_run: "🗑️ Geräte entfernen",
    rl_title: "🔌 Integrationen neu laden", rl_what: "Was passiert beim Neuladen?",
    rl_w1: "Die Integration wird beendet und neu gestartet – wie „Neu laden“ in Home Assistant. Einstellungen bleiben erhalten.",
    rl_w2: "Hilft bei kurzzeitigen Verbindungsproblemen. Klappt es nicht, öffne die Integration und lies die Fehlermeldung.",
    rl_w3: "Ein Klick auf den Namen oder „Öffnen“ führt direkt zur Integration in Home Assistant – dort steht die genaue Fehlermeldung und du kannst sie neu konfigurieren oder löschen.",
    clp_title: "Vorschau: gelöscht wird alles vor dem {d}", clp_states: "Verlauf (Zustände)", clp_events: "Ereignisse (Logbuch)",
    clp_short: "Kurzzeitstatistik (5-Minuten-Werte)", clp_long: "Langzeitstatistik (Stundenwerte)", clp_kept: "bleibt erhalten",
    clp_sum: "Zusammen werden {n} Zeilen gelöscht", clp_nothing: "Mit dieser Einstellung wird nichts gelöscht.", clp_est: "gibt ca. {s} in der Datenbank frei",
    clp_oldest: "Ältester Eintrag im Verlauf: {d}", clp_top: "Am meisten betroffen (Verlauf):", clp_rows: "{n} Zeilen",
    clp_note: "Die Platz-Angabe ist eine grobe Schätzung (Datenbankgröße ÷ Zeilenzahl). Die Datei wird erst mit „Danach verkleinern“ (oder der automatischen monatlichen Verkleinerung) kleiner.",
    copy_id: "ID kopieren", open_entity: "Entität in Home Assistant öffnen (Rechtsklick: Verlauf in neuem Tab)",
    rl_btn: "🔄 Neu laden", rl_open: "Öffnen ↗", rl_open_t: "Integration in Home Assistant öffnen",
    refreshing: "⟳ Daten werden aktualisiert …", dlg_pv_size: "Platz (ca.)",
    pv_est_sum: "Gibt zusammen ca. {s} in der Datenbank frei (grobe Schätzung: Datenbankgröße ÷ Zeilenzahl). Die Datei selbst wird erst kleiner, wenn sie verkleinert wird – Werkzeug „Aufräumen“ mit „Verkleinern“ oder die automatische Verkleinerung des Recorders am zweiten Sonntag im Monat (Standard, „auto_repack“). Bis dahin nutzt der Recorder den Platz für neue Daten.",
    pv_est_sum_max: "Gibt zusammen höchstens ca. {s} frei – mit „nur älter als …“ wird nur ein Teil gelöscht (grobe Schätzung). Die Datei selbst wird erst kleiner, wenn sie verkleinert wird (Werkzeug „Aufräumen“ mit „Verkleinern“).",
    a_entity_disable: "Entitäten deaktiviert", a_entry_reload: "Integration neu geladen", a_device_remove: "Geräte entfernt",
    e_device_in_use: "Diese Geräte gehören zu einer eingerichteten Integration und werden nicht entfernt", e_reload_failed: "Neuladen fehlgeschlagen.",
    cc_rep: "Offene Reparaturen", cc_rep_d: "Hinweise von Home Assistant selbst (Einstellungen › Reparaturen).",
    cc_err: "Wichtige Fehler im Log", cc_err_d: "Fehler und kritische Meldungen aus dem System-Log.",
    cc_cfg: "Konfiguration prüfen", cc_cfg_d: "YAML-Konfiguration testen – wie vor einem Neustart. Ändert nichts.", cc_btn_check: "Prüfen …",
    cfg_title: "🧪 Konfiguration prüfen", cfg_what: "Was passiert?", cfg_w1: "Home Assistant prüft configuration.yaml und alle eingebundenen Dateien – genau wie „Konfiguration prüfen“ vor einem Neustart.",
    cfg_w2: "Es wird nichts geändert und nichts neu gestartet.", cfg_running: "Prüfe Konfiguration …",
    cfg_ok: "✔ Konfiguration ist gültig – ein Neustart wäre sicher.", cfg_bad: "❌ Die Konfiguration enthält Fehler – vor einem Neustart beheben:",
    // v1.2.2d: Fortschritt & Pflege-Center-Seite
    pv_r_states: "Verlauf", pv_r_long: "Langzeitstatistik", pv_r_short: "Kurzzeitstatistik",
    jv_title: "Laufende Aktion", jv_details: "Details (Protokoll)", jv_done: "Fertig", jv_failed: "Fehlgeschlagen",
    jv_elapsed: "läuft seit {t}", jv_eta: "noch ca. {t}", jv_close_bg: "Schließen – läuft weiter",
    jv_hint: "Du kannst dieses Fenster schließen – die Aktion läuft in Home Assistant weiter. Den Stand siehst du oben in der Leiste (⏳) und kannst ihn dort jederzeit wieder öffnen.",
    jp_start: "Startet …", jp_count: "Zähle betroffene Zeilen", jp_bk_copy: "Sicherung: Datenbank wird kopiert", jp_bk_check: "Sicherung: Kopie wird geprüft",
    jp_ha_backup: "Home-Assistant-Backup wird erstellt", jp_purge: "Recorder löscht Daten", jp_apply: "Änderungen werden angewendet", jp_cleanup: "Datenbank wird aufgeräumt",
    ja_db_purge: "Daten löschen", ja_db_replace: "Entität ersetzen", ja_db_rename: "Umbenennen", ja_db_cleanup: "Datenbank aufräumen", ja_db_backup: "Sicherung",
    ja_registry_remove: "Verwaiste Entitäten entfernen", ja_device_remove: "Geräte entfernen", ja_: "Aktion",
    js_states: "Verlauf", js_statistics_short: "Kurzzeitstatistik", js_statistics_long: "Langzeitstatistik",
    jl_start: "▶ Gestartet: {action}", jl_count: "🔢 Zähle die betroffenen Zeilen für {n} ID(s) …", jl_count_done: "🔢 Zu löschen: {rows} Zeilen",
    jl_bk_copy: "💾 Sicherung: Kopie der Datenbank ({size}) …", jl_bk_check: "🔍 Prüfe die Kopie (PRAGMA quick_check) – bei großen Datenbanken dauert das einige Minuten …",
    jl_bk_done: "✔ Sicherung fertig: {name} ({size})", jl_bk_ha: "💾 Home-Assistant-Backup wird erstellt …", jl_bk_ha_done: "✔ HA-Backup erstellt {name}",
    jl_purge_start: "🗑️ Recorder löscht {rows} Zeilen ({scopes}) – in Etappen …", jl_purge_left: "   … noch {left} Zeilen übrig ({done} gelöscht)",
    jl_purge_stalled: "⚠️ Seit einer Minute keine Änderung – {left} Zeilen übrig. Der Recorder macht später weiter.",
    jl_purge_timeout: "⚠️ Beobachtung nach 60 Minuten beendet – der Recorder arbeitet im Hintergrund weiter.",
    jl_rn_registry: "✏️ Benenne {old} → {new} um (Verlauf zieht mit)", jl_rn_history: "✏️ Benenne Verlauf/Statistik {old} → {new} um",
    jl_rp_remove_old: "🧹 Entferne die alte Entität {old} aus der Registry", jl_rp_rename: "🔁 {new} übernimmt die ID {old}", jl_rp_purge_new: "🗑️ Lösche den kurzen Eigenverlauf von {new}",
    jl_cl_purge: "🧹 Recorder löscht alles älter als {days} Tage …", jl_cl_repack: "📦 Danach wird die Datenbank verkleinert (VACUUM) …",
    jl_rg_remove: "👻 Entferne {n} Entität(en) aus der Registry", jl_rg_purge: "🗑️ Lösche ihren Verlauf und ihre Statistik", jl_dv_remove: "📵 Entferne {n} Gerät(e)",
    jl_done: "✅ Fertig", jl_done_bg: "✅ Erledigt – der Recorder räumt im Hintergrund noch nach", jl_failed: "❌ Fehlgeschlagen: {code}",
    cc_open: "Pflege-Center öffnen", clr_t: "Was die Farben bedeuten", clr_ok: "Grün – alles in Ordnung: Hier ist nichts zu tun.", clr_warn: "Orange – offene Aufgabe oder mittleres Risiko: lohnt einen Blick.", clr_bad: "Rot – hohes Risiko oder Fehler: am besten zuerst ansehen.", clr_info: "Blau – Hinweis zum Prüfen: kein Fehler; ob etwas zu tun ist, entscheidest du selbst.", clr_none: "Grau – reine Information ohne Bewertung (z. B. Größe der Datenbank, letzte Sicherung).", clr_note: "Die Farben gelten für Kacheln, Zeilen, Kategorien und Zahlen – auf der Hauptseite wie im Pflege-Center.", clr_ring: "Der Ring des Pflegebedarfs hat eigene Stufen (siehe unten).", clr_todo: "Kräftiger, leuchtender Rahmen – offene Aufgabe, die in den Pflegebedarf einfließt.", clr_dash: "Gestrichelter Rahmen – zählt nicht zur Bewertung; ob etwas zu tun ist, entscheidest du selbst.", cc_noscore: "Zählt nicht zur Bewertung", cc_prog: "{a} von {b} erledigt", cc_hist_t: "Verlauf", cc_hist_cmp: "{a}: {o} % → jetzt {n} %", cc_hist_none: "wird ab jetzt bei jedem Scan ergänzt, den du in HA Percyta ansiehst.", cc_todo: "{n} Aufgaben offen", cc_all_ok: "✓ Alles in Ordnung",
    cc_l_findings: "Befunde", cc_l_db: "Datenbank (Recorder)", cc_h_todo: "🧽 Aufräumen & Prüfen", cc_h_system: "🩺 System & Wartung",
    cc_h_tools: "🛠️ Werkzeuge", cc_h_log: "📜 Letzte Aktionen",
    sc_row_t: "Zur Kachel in „Aufräumen & Prüfen“ springen",
    sc_row_disk_t: "Zum Bereich „Speicher & System“ springen",
    sc_click: "Tipp: Ein Klick auf einen Bereich springt zur passenden Kachel; der Button rechts öffnet direkt das Fenster dazu.",
    sc_vs_todo: "„Aufgaben offen“ zählt die Kacheln unter „Aufräumen & Prüfen“, bei denen etwas zu tun ist (ohne „Konfiguration & Dashboards“ und „Ausgeschaltete Automationen“ – das entscheidest du selbst). Die Punkte oben sind etwas anderes: die Gewichtung für den Pflegebedarf. Nicht jede Aufgabe bringt gleich viele Punkte, und Befunde zählen gar nicht zum Pflegebedarf.",
    cl_pend_scopes: "Welche Daten löschen?",
    cl_pend_none_sel: "Nichts ausgewählt – es wird nur verkleinert.",
    jl_cl_size_wal: " (zusätzlich belegt die WAL-Datei gerade {wal})",
    e_not_pending: "Nur Entitäten, die in HA Percyta entfernt wurden, können hier bereinigt werden",
    cl_orph: "Daten der in HA Percyta entfernten Entitäten löschen",
    cl_orph_none: "Keine in HA Percyta entfernten Entitäten mit übrig gebliebenen Daten – es wird nur verkleinert.",
    cl_orph_h: "Nur Entitäten, die du in HA Percyta entfernt hast (einzeln oder mit ihrem Gerät). Andere verwaiste Daten – z. B. Statistik fürs Energie-Dashboard – bleiben unangetastet. Auswahl und Datenarten bestimmst du.",
    jl_cl_file: "💽 Datei jetzt {size}{free}",
    jl_cl_file_free: " – davon ca. {free} ungenutzt (wird beim Verkleinern frei)",
    jl_cl_orphans: "🧹 Lösche die gewählten Daten von {n} in HA Percyta entfernten Entität(en):",
    jl_cl_orphans_none: "ℹ️ Langzeitstatistik bleibt erhalten (nicht ausgewählt).",
    jl_repack_tick: "   … Verkleinern läuft seit {t}{detail}",
    jl_repack_detail: " · Schritt 1/2: Kopie wird geschrieben (bisher {used})",
    jl_repack_wal: " · Schritt 2/2: Übertrag in die Datenbank (WAL {wal})",
    jl_repack_timeout: "⚠️ Nach einer Stunde noch nicht fertig – der Recorder arbeitet im Hintergrund weiter. Home Assistant bitte nicht neu starten.",
    jp_repack: "Datenbank wird verkleinert (VACUUM)",
    cl_wait_note: "Während des Verkleinerns zeigt das Protokoll alle 30 Sekunden den Stand. Home Assistant bitte nicht neu starten, bis „Fertig“ erscheint.",
    tp_broken_reference: "Entität",
    tp_integration_not_loaded: "Integration",
    tp_unavailable_entities: "Entitäten",
    tp_orphaned_entities: "Entitäten",
    tp_unused_automation: "Automation",
    tp_unused_script: "Skript",
    tp_stale_token: "Token",
    tp_high_risk_integration: "Integration",
    tp_privileged_app: "App",
    tp_backup_old: "Backup",
    tp_backup_missing: "Backup",
    tp_disk_high: "Speicher",
    tp_db_hotspot: "Datenbank",
    tp_db_orphans: "Datenbank",
    tp_updates_available: "Updates",
    tp_automations_off: "Automationen",
    tp_orphaned_devices: "Geräte",
    tp_automation: "Automation",
    tp_script: "Skript",
    tp_dashboard_refs: "Dashboard",
    tp_dashboard_resources: "Ressourcen",
    tp_energy_refs: "Energie",
    tp_area_sensor_refs: "Bereiche",
    tp_empty_areas: "Bereiche",
    tp_empty_floors: "Etagen",
    tp_unused_labels: "Labels",
    tp_unused_blueprints: "Blueprints",
    cl_mode: "Was soll passieren?",
    cl_mode_repack: "Aufgeräumtes bereinigen & verkleinern",
    cl_mode_repack_h: "Für nach dem Aufräumen im Pflege-Center: löscht – nur was du unten auswählst – die übrig gebliebenen Daten von Entitäten, die du in HA Percyta entfernt hast, und verkleinert danach die Datei. Erst dann wird der Platz wirklich frei.",
    cl_mode_purge: "Alte Daten löschen",
    cl_mode_purge_h: "Löscht in der ganzen Datenbank alles, was älter als der gewählte Zeitraum ist – optional mit Verkleinern.",
    cl_repack_note: "Verkleinern schreibt die Datenbank neu (VACUUM). Das kann bei großen Datenbanken einige Minuten dauern und braucht kurz freien Speicher in Größe der Datenbank.",
    cl_db_size: "Aktuelle Größe der Datenbank-Datei: {s}",
    jl_cl_repack_only: "📦 Verkleinere die Datenbank-Datei (aktuell {size}) – das kann bei großen Datenbanken länger dauern …",
    jv_repack: "🧹 Jetzt bereinigen & verkleinern …",
    lb_title: "🏷️ Gewollte Ausnahmen mit Labels – so geht's",
    lb_intro: "Manches ist absichtlich so: ein Drucker, der meist aus ist, die Weihnachtsbeleuchtung, ein Gerät in der Schublade, eine Wasser-Warnung, die nie auslösen soll. Damit solche Dinge nicht als Befund erscheinen, markierst du sie in Home Assistant mit einem Label. HA Percyta lässt dann alles mit diesem Label bei der Bewertung aus.",
    lb_s1: "Label anlegen: Einstellungen › Bereiche, Labels & Zonen › Labels › „Label erstellen“ – z. B. „Percyta ignorieren“ oder „Saisonal“.",
    lb_s2: "Label vergeben: am Gerät, an der Entität, am Bereich, an der Automation oder am Skript (jeweils in deren Einstellungen). Ein Label am Gerät gilt für alle seine Entitäten, ein Label am Bereich für alles in diesem Raum.",
    lb_s3: "Unten das Label ankreuzen und „Speichern & neu scannen“ wählen. Das ist dieselbe Einstellung wie in den Optionen der Integration und im Pflege-Center unter ⚙️ › „Prüfungen & Ausnahmen“.",
    lb_s4: "Nach dem Scan fehlen die Befunde dafür; über der Liste steht „Nicht bewertet: …“. Label wieder abwählen → alles wird wieder bewertet.",
    lb_note: "Das Label ändert in Home Assistant nichts – es ist nur eine Markierung. Deaktivierte Integrationen, Geräte und Entitäten bewertet HA Percyta ohnehin nicht.",
    lb_pick: "Diese Labels nicht bewerten:",
    lb_none: "In Home Assistant gibt es noch keine Labels – lege zuerst eines an (Schritt 1).",
    lb_save: "💾 Speichern & neu scannen",
    lb_saved: "Gespeichert – HA Percyta scannt neu. Die Liste aktualisiert sich gleich von selbst.",
    lb_open_labels: "Labels in HA öffnen",
    lb_open_opts: "Optionen der Integration",
    lb_cur_none: "Aktuell werden alle Labels bewertet.",
    lb_n: "{n} Befund(e)",
    jl_item: "   • {id}: {parts}{size}",
    jl_item_more: "   • … und {n} weitere",
    jl_p_states: "{n} Verlauf",
    jl_p_short: "{n} Kurzzeit",
    jl_p_long: "{n} Langzeit",
    jl_est_space: "💽 Das gibt in der Datenbank ca. {size} frei (Schätzung)",
    jl_result: "🧮 Ergebnis: {rows} Zeilen gelöscht{size}",
    jl_result_size: " · ca. {size} in der Datenbank frei",
    jl_repack_hint: "ℹ️ Die Datei wird erst kleiner nach „🧹 Datenbank aufräumen & verkleinern“ oder wenn Home Assistant sie am 2. Sonntag im Monat selbst verkleinert.",
    jl_cl_count: "🔢 Älter als gewählt: {states} Zustände, {events} Ereignisse, {short} Kurzzeit-Statistik – am meisten betroffen:",
    jl_cl_size: "📦 Datei vorher {before}, nachher {after} → {freed} frei{wal}",
    jl_rg_item: "   • entfernt: {id}",
    jl_rg_missing: "   • nicht in der Registry (übersprungen): {id}",
    jl_dv_item: "   • entfernt: {name}",
    jl_failed_msg: "   Meldung: {msg}",
    jl_failed_ids: "   Betroffen: {ids}",
    jl_failed_hint: "   → Was tun? Meldung lesen, Ursache beheben (z. B. Speicher freigeben, warten bis der Recorder fertig ist) und erneut starten. Mehr Details: Einstellungen › System › Protokolle.",
    sc_db_note: "💡 Datenbankgröße: Gelöschte Daten machen die Datenbank-Datei nicht sofort kleiner – der Platz wird intern frei und von neuen Daten wiederverwendet. Kleiner wird die Datei erst nach „🧹 Datenbank aufräumen & verkleinern“ (mit Häkchen Verkleinern) oder wenn Home Assistant sie selbst verkleinert: automatisch am zweiten Sonntag jedes Monats nach dem nächtlichen Aufräumen (Recorder-Option auto_repack).",
    sc_db_btn: "🧹 Jetzt aufräumen & verkleinern …",
    log_page: "Seite {p} / {n} · {t} Einträge",
    log_prev: "‹ Neuere",
    log_next: "Ältere ›",
    log_clear: "🗑️ Verlauf leeren",
    log_clear_sure: "Wirklich leeren?",
    log_keep: "Automatisch löschen:",
    log_keep_0: "nie",
    log_keep_n: "nach {n} Tagen",
    log_cleared: "{n} Einträge gelöscht.",
    log_sec_note: "Das Sicherheitsprotokoll zu Secrets (Anzeigen/Kopieren) bleibt erhalten.",
    ct_replace: "Gerät getauscht? Neue Entität übernimmt Verlauf & Statistik.", ct_rename: "Entität samt Verlauf auf eine neue ID umbenennen.",
    ct_purge: "Verlauf, Kurz- oder Langzeitstatistik gezielt löschen.", ct_cleanup: "Alles älter als N Tage löschen, Datei verkleinern.",
    ct_registry: "Registry-Einträge ohne Integration entfernen.", ct_backup: "Datenbank kopieren oder HA-Backup erstellen.",
    ct_db: "Größte Verbraucher, Datenleichen, Statistiken.", ct_findings: "Alle Befunde mit Diagnose und Anleitung.",
    cc_ring_n: "Pflegebedarf {n} % – je kleiner, desto besser. „Warum?“ zeigt, wie der Wert entsteht.", cc_ring_lbl: "Bedarf",
    sc_lvl_ok: "Kein Pflegebedarf", sc_lvl_low: "Geringer Pflegebedarf", sc_lvl_mid: "Mittlerer Pflegebedarf", sc_lvl_high: "Hoher Pflegebedarf",
    sc_unav: "Nicht verfügbare Entitäten", sc_int: "Integrationen mit Fehlern", sc_auto: "Automationen/Skripte mit Problemen",
    sc_orph: "Verwaiste Entitäten + Geräte", sc_disk: "Speicherbelegung", sc_dbo: "Datenleichen in der Datenbank", sc_bk: "Alter des letzten Backups",
    sc_tok: "Veraltete Tokens", sc_rep: "Offene Reparaturen", sc_err: "Fehler im Log", sc_upd: "Ausstehende Updates", sc_none: "keins",
    sc_intro: "Der Pflegebedarf zeigt, wie viel in deinem System zu tun ist – 0 % heißt: alles in Ordnung. Jeder Bereich wird im Verhältnis zur Größe deiner Installation bewertet (z. B. nicht verfügbare Entitäten im Verhältnis zu allen Entitäten) und hat ein festes Höchstgewicht. Zusammen ergeben alle Bereiche höchstens 100 Punkte.",
    sc_h_area: "Bereich", sc_h_val: "Aktuell", sc_h_pts: "Punkte", sc_full: "Volles Gewicht ab {f}",
    sc_total: "Summe: {n} von 100 Punkten = Pflegebedarf in Prozent.",
    sc_scale: "Farben: bis 10 % grün · bis 35 % gelb · bis 60 % orange · darüber rot. Der Speicher zählt erst ab 80 % Belegung, das Backup erst ab 7 Tagen. Die Gewichtung ist eine Faustregel, kein offizieller Home-Assistant-Wert.",
    cc_fnd: "Befunde (Reports)", cc_fnd_d: "Alle offenen Befunde aus dem Scan – Sicherheit, Automationen, Datenbank und mehr.",
    k_secfind: "Sicherheits-Befunde",
    cc_bk_ago: "Erstellt {a}. Vor größeren Aufräumaktionen ein frisches Backup erstellen.", cc_bk_none: "Kein Backup gefunden – vor dem Aufräumen unbedingt eines erstellen.",
    pk_clear_all: "✕ Alle abwählen ({n})", pk_sel_n: "{n} ausgewählt", pk_view_list: "☰ Liste", pk_view_chips: "▦ Kacheln",
    pk_sel_search: "In Auswahl suchen …",
    pv_loading: "⏳ Vorschau wird geladen …", pv_slow: "Bei großen Datenbanken kann das einige Sekunden dauern.",
    pv_empty: "Bitte zuerst mindestens eine Entität auswählen – in der Liste anklicken oder die ID eintippen und Enter drücken.",
    pv_busy: "Ein anderer Auftrag läuft gerade – die Vorschau kann etwas länger dauern.",
    jl_bk_replaced: "♻️ {n} vorhandene Percyta-Kopie(n) gelöscht, um Platz zu schaffen",
    dlg_bk_replace: "Vorhandene Percyta-Kopie ersetzen (die alte Kopie wird erst gelöscht – spart Speicher)",
    bk_space: "Datenbank {db} · benötigt {need} · frei {free}",
    bk_space_left: "Datenbank {db} · benötigt {need} · frei {free} (+ {left} durch Reste abgebrochener Kopien, die eine neue Kopie zuerst löscht)",
    bk_left_t: "⚠️ Reste abgebrochener Kopien belegen {s}",
    bk_none_left: "Keine vollständige Kopie vorhanden – nur die Reste oben.",
    bk_other_t: "Weitere Dateien im Ordner ({n})", bk_other: "Nicht von Percyta angelegt – Percyta löscht oder verändert sie nicht.",
    bk_left: "Diese Dateien sind keine nutzbare Sicherung: Die Kopie wurde nicht fertig (z. B. Neustart oder Speicher voll während des Kopierens). Sie belegen nur Speicher und können gelöscht werden.",
    bk_space_low: "⚠️ Zu wenig freier Speicher für eine zusätzliche Kopie – empfohlen: „Vorhandene Percyta-Kopie ersetzen“ (ist vorausgewählt).",
    bk_space_none: "⚠️ Der freie Speicher reicht nicht für eine Kopie der Datenbank. Bitte Speicher freigeben (z. B. alte Backups unter Einstellungen → System → Backups löschen) oder ein HA-Backup an einem externen Speicherort erstellen.",
    ns_title: "💾 Nicht genug Speicherplatz für die Sicherung",
    ns_text: "Für die Kopie der Datenbank werden {need} benötigt, frei sind nur {free}. Es wurde nichts gelöscht oder verändert.",
    ns_hint: "Tipp: Percyta-Sicherungskopien liegen im Ordner /config/ha_percyta_db_backups. Löschst du sie hier, wird Speicher frei. Mit „Vorhandene Kopie ersetzen“ wird die alte Kopie automatisch durch eine aktuelle ersetzt.",
    ns_copies: "Vorhandene Percyta-Kopien ({n}, zusammen {s}):", ns_no_copies: "Es gibt keine Percyta-Kopien, die gelöscht werden könnten.",
    ns_replace: "♻️ Vorhandene Kopie ersetzen", ns_ha: "💾 HA-Backup verwenden", ns_chosen: "Auswahl übernommen – jetzt erneut „Ausführen“ klicken.",
    ns_ok_t: "✅ Jetzt ist genug Speicher frei", ns_ok: "Frei: {free}. Du kannst die Aktion jetzt erneut ausführen.",
    ns_text2: "Benötigt werden {need}, frei sind jetzt {free} – das reicht noch nicht.", bk_replace_btn: "♻️ Kopie ersetzen",
    grp_security: "Sicherheit & Datenschutz", grp_system: "System & Details",
    sm_integrations: "{n} installiert · {c} eigene", sm_installed: "{n} installiert", sm_sysaccess: "{n} mit Systembezug",
    sm_none: "keine", sm_secrets: "in {n} Integrationen", sm_users: "{a} Admin · {u} Benutzer", sm_tokens: "{l} Langzeit · {s} ungenutzt",
    sm_system: "RAM {r} · CPU {c}", sm_inventory: "{a} Automationen · {u} nicht verfügbar", sm_updates: "{n} Updates", sm_update1: "1 Update",
    sec_hacs: "📦 {src}: ungenutzte Integrationen & Cards", sm_hacs: "{u} ungenutzt von {n}", hacs_intro: "Alles, was du per {src} installiert hast – „mal eben ausprobieren“ hinterlässt oft Reste. Ungenutzt heißt: Die Integration ist nicht eingerichtet bzw. der Kartentyp der Card (custom:…) kommt in keinem Dashboard, keiner Automation, keinem Skript und keinem Theme vor. Bei „unklar“ konnte HA Percyta das nicht sicher feststellen.", hacs_th_kind: "Art", hacs_th_state: "Nutzung", hacs_cat_int: "Integration", hacs_cat_card: "Dashboard-Card", hacs_unused: "ungenutzt", hacs_used: "in Benutzung", hacs_unclear: "unklar", hacs_remove: "Deinstallieren …", hacs_none: "Per {src} sind keine Integrationen oder Cards installiert.", hacs_all_used: "✓ Alles, was per {src} installiert ist, wird genutzt.", hacs_r_entry: "Eingerichtet (Integrationseintrag vorhanden).", hacs_r_loaded: "Von Home Assistant geladen (z. B. per YAML).", hacs_r_not_loaded: "Nicht eingerichtet und nicht geladen.", hacs_r_no_domain: "Die Domain ist unbekannt – Nutzung unklar.", hacs_r_found: "Kommt in einem Dashboard, einer Automation, einem Skript oder Theme vor.", hacs_r_not_found: "Kommt in keinem Dashboard, keiner Automation, keinem Skript und keinem Theme vor.", hacs_r_no_elements: "Kein eigener Kartentyp erkennbar (z. B. eine Erweiterung oder ein Style-Modul) – Nutzung unklar.", hacs_r_dash_incomplete: "Nicht alle Dashboards waren lesbar – Nutzung unklar.", hacs_r_x: "", hacs_title: "📦 Per {src} deinstallieren", hacs_what: "Was passiert?", hacs_w_int: "{src} entfernt den Ordner der Integration unter custom_components – genau so, als würdest du sie dort selbst entfernen.", hacs_w_card: "{src} entfernt die Dateien der Card unter www/community und ihre Dashboard-Ressource – genau so, als würdest du sie dort selbst entfernen.", hacs_w_why_not_loaded: "Grund: Die Integration ist nicht eingerichtet und wird von Home Assistant nicht geladen.", hacs_w_why_not_found: "Grund: Die Card kommt in keinem Dashboard, keiner Automation, keinem Skript und keinem Theme vor.", hacs_w_why_no_domain: "Die Domain dieser Integration ist unbekannt – HA Percyta kann die Nutzung nicht prüfen.", hacs_w_why_no_elements: "Kein eigener Kartentyp erkennbar (z. B. eine Erweiterung oder ein Style-Modul) – HA Percyta kann die Nutzung nicht sicher prüfen.", hacs_w_why_dash_incomplete: "Nicht alle Dashboards waren lesbar – HA Percyta kann die Nutzung nicht sicher prüfen.", hacs_w_why_x: "", hacs_w_int_after: "Danach Home Assistant neu starten, damit die Integration ganz entladen ist.", hacs_w_card_after: "Danach das Browser-Fenster neu laden.", hacs_w_back: "Du kannst sie jederzeit wieder per {src} installieren.", hacs_unclear_warn: "Die Nutzung ist unklar – deinstalliere nur, wenn du sicher bist, dass du sie nicht mehr brauchst.", hacs_confirm: "Ich möchte das jetzt deinstallieren.", hacs_go: "Deinstallieren", hacs_done_int: "✔ Deinstalliert – bitte Home Assistant neu starten.", hacs_done_card: "✔ Deinstalliert – bitte das Browser-Fenster neu laden.", cc_hacs: "Ungenutzte Erweiterungen", cc_hacs_d: "Per Marketplace (HACS) installierte Integrationen und Cards, die nirgends genutzt werden. Zählt nicht zum Pflegebedarf.", a_hacs_remove: "Per Marketplace/HACS deinstalliert", e_hacs_unavailable: "Weder der Marketplace noch HACS ist geladen.", e_hacs_not_installed: "Nicht (mehr) per Marketplace/HACS installiert.", e_hacs_protected: "Der Marketplace, HACS und HA Percyta lassen sich hier nicht deinstallieren.", e_hacs_in_use: "Die Integration ist eingerichtet bzw. geladen – bitte erst in Home Assistant entfernen.", e_hacs_busy: "Das wird gerade installiert – bitte kurz warten.", e_hacs_failed: "Das Deinstallieren hat nicht geklappt.",
    tts_btn_title: "TTS-Cache leeren", tts_title: "🔊 TTS-Cache leeren", tts_intro: "Home Assistant speichert gesprochene Ansagen (Text-to-Speech) als Audiodateien unter /config/tts, damit dieselbe Ansage beim nächsten Mal schneller abgespielt wird. Über die Zeit sammelt sich da einiges an.", tts_what: "Was passiert?", tts_w1: "HA Percyta ruft die Home-Assistant-Aktion tts.clear_cache auf – genau wie in den Entwicklerwerkzeugen.", tts_w2: "Gelöscht werden nur die zwischengespeicherten Audiodateien; Einstellungen, Stimmen und Automationen bleiben.", tts_w3: "Die erste Ansage danach dauert einen Moment länger, weil sie neu erzeugt wird.", tts_size: "Aktuell belegt: {s}.", tts_go: "Leeren", ct_tts: "Zwischengespeicherte Sprachausgaben löschen – aktuell {s}.", ct_tts_na: "Zwischengespeicherte Sprachausgaben (Text-to-Speech) löschen.", a_tts_clear: "TTS-Cache geleert", e_tts_unavailable: "Die TTS-Integration ist nicht geladen – es gibt keinen TTS-Cache zu leeren.",
    sec_buildenv: "🧰 ESPHome & Build-Dateien", be_intro: "ESPHome und Tessera legen beim Kompilieren Build-Ordner, Toolchains und Caches an – die wachsen mit jedem Update. Zurücksetzen gibt den Platz frei, der nächste Build lädt das Nötige wieder herunter.", be_data: "Daten der App", be_running: "läuft", be_stopped: "gestoppt", be_reset: "Build-Umgebung zurücksetzen …", be_prune: "Veraltetes entfernen …", be_open_esphome: "ESPHome öffnen", be_open_tessera: "Tessera öffnen", be_ver: "Device Builder {s} · ESPHome {e}", be_du: "Builds {b} · Toolchains {t} · Cache {c}", be_jobs: "{n} Auftrag/Aufträge laufen", be_p_build: "Build-Ordner", be_p_idf: "ESP-IDF & Compile-Cache", be_p_pio: "PlatformIO", be_p_esphome: "ESPHome-Pakete", be_p_cache: "Cache", be_p_ext: "Externe Komponenten", be_p_storage: "Geräte-Infos", be_p_pkg: "Pakete", be_no_dash: "Die ESPHome-Integration kennt den Device Builder (noch) nicht – deshalb lässt er sich hier nicht zurücksetzen. Das geht direkt im ESPHome-Dashboard.", be_tessera_note: "Tessera räumt seine Build-Dateien selbst auf: in Tessera unter Einstellungen → Build-Dateien (nur die Build-Ordner oder alles, auf Wunsch automatisch nach jedem Build). Tessera nimmt diesen Befehl aus Sicherheitsgründen nur über die eigene Oberfläche an – deshalb führt der Button dorthin.", be_dlg_intro: "{n} belegt derzeit {s}.", be_w_jobs: "Laufende Kompilier- und Installationsaufträge in ESPHome werden dabei abgebrochen.", be_rs_title: "🧰 ESPHome: Build-Umgebung zurücksetzen", be_rs_what: "Was passiert?", be_rs_w1: "Gelöscht werden die Build-Ordner aller Geräte, die heruntergeladenen Toolchains (PlatformIO, ESP-IDF) und die Caches – wie „Clean All“ im ESPHome-Dashboard.", be_rs_w2: "Deine YAML-Konfigurationen, Secrets und Geräte-Infos bleiben unverändert.", be_rs_w3: "Der nächste Build je Gerät lädt die Toolchains neu herunter und kompiliert alles von vorn – das kann deutlich länger dauern, auf einem Raspberry Pi eine halbe Stunde und mehr.", be_rs_warn: "Hilft auch, wenn Builds nach einem ESPHome-Update mit seltsamen Fehlern abbrechen.", be_rs_confirm: "Ich habe verstanden, dass der nächste Build länger dauert.", be_rs_go: "Zurücksetzen", be_pr_title: "🧰 ESPHome: Veraltetes entfernen", be_pr_what: "Was passiert?", be_pr_w1: "Entfernt werden der Download-Cache von PlatformIO sowie ESP-IDF-, Arduino- und SDK-Versionen samt Toolchains, die diese ESPHome-Version nicht mehr nutzt („esphome prune“).", be_pr_w2: "Build-Ordner, YAML-Konfigurationen und Secrets bleiben.", be_pr_w3: "Geräte, die noch eine ältere Version verlangen, laden sie beim nächsten Build wieder herunter.", be_pr_warn: "Schonender als das Zurücksetzen – ideal nach ESPHome-Updates.", be_pr_confirm: "Ich möchte das Veraltete jetzt entfernen.", be_pr_go: "Entfernen", be_starting: "Auftrag wird an ESPHome übergeben …", be_queued: "Wartet in ESPHome … ({t})", be_running_job: "ESPHome räumt auf … ({t}) – du kannst das Fenster schließen, es läuft weiter.", be_done: "✔ Erledigt – die Größen werden neu gemessen.", be_failed: "ESPHome meldet einen Fehler", be_cancelled: "Der Auftrag wurde in ESPHome abgebrochen.", a_esphome_reset: "ESPHome: Build-Umgebung zurückgesetzt", a_esphome_prune: "ESPHome: Veraltetes entfernt", e_esphome_no_dashboard: "Die ESPHome-Integration kennt den Device Builder nicht.", e_esphome_unreachable: "ESPHome Device Builder nicht erreichbar – läuft die App?", e_esphome_old: "Diese Version des ESPHome Device Builders unterstützt das noch nicht – bitte ESPHome aktualisieren.", e_esphome_no_prune: "„Veraltetes entfernen“ gibt es erst ab ESPHome 2026.12.", e_esphome_timeout: "ESPHome hat nicht rechtzeitig geantwortet.", e_esphome_failed: "ESPHome hat den Auftrag abgelehnt.", e_confirm_required: "Bitte zuerst bestätigen.",
    sm_findings: "{h} hoch · {m} mittel · {l} niedrig", sm_database: "{r} Zeilen · {o} Datenleichen", sm_db_pending: "wird ausgewertet …",
    sm_errors: "letzter {a}",
    fh_title: "ℹ️ Was bedeuten Offen, Erlaubt, Zurückgestellt und Ausgeblendet?",
    fh_open: "Neu gefundene oder weiter bestehende Befunde. Sie zählen als „offene Befunde“ und erscheinen im Pflege-Center.",
    fh_known: "Du hast den Befund geprüft und akzeptierst ihn bewusst (z. B. eine gewollte Cloud-Integration). Er zählt nicht mehr als offen, wird aber bei jedem Scan weiter geprüft.",
    fh_snoozed: "Für 7, 30 oder 90 Tage beiseitegelegt. Danach wird der Befund automatisch wieder „Offen“, falls das Problem noch besteht.",
    fh_hidden: "Dauerhaft ausgeblendet – z. B. weil er für dich nicht zutrifft. Er bleibt so lange ausgeblendet, bis du ihn unter „Ausgeblendet“ wieder öffnest.",
    fh_note: "Der Status wird nur in HA Percyta gespeichert – in Home Assistant wird dadurch nichts geändert, gelöscht oder abgeschaltet. Ist ein Problem tatsächlich behoben, verschwindet der Befund beim nächsten Scan aus jedem Status und steht unter „Zuletzt behoben“. Mit „Wieder öffnen“ holst du einen Befund jederzeit zurück.",
    cc_pbk: "Letzte Percyta-Sicherung", cc_pbk_d: "Erstellt {a} · {n} Kopie(n), zusammen {s} in /config/ha_percyta_db_backups.",
    cc_pbk_none: "Noch keine Kopie – „Sichern …“ erstellt eine schnelle Kopie der Datenbank-Datei.",
    cc_pbk_left: "⚠️ Reste abgebrochener Kopien belegen {s} – unter „Sichern …“ löschen.",
    er_kind: "Einordnung", dg_dep_k: "📦 Abhängigkeit", dg_auth_k: "🔐 Anmeldung", dg_net_k: "📡 Erreichbarkeit", dg_tmpl_k: "🧩 Template",
    dg_entity_k: "🏷️ Entität", dg_code_k: "🐞 Programmfehler", dg_setup_k: "⚙️ Einrichtung", dg_fetch_k: "🔄 Datenabruf", dg_custom_k: "🧩 Eigene Integration", dg_generic_k: "❔ Unklar",
    er_title: "❗ Fehler im Detail", er_click: "Für Details, mögliche Ursache und Lösungsvorschläge auf einen Fehler klicken.",
    er_ack: "✓ Quittieren", er_ack_t: "Fehler quittieren – er wird ausgeblendet, bis er erneut auftritt", er_unack: "↺ Wieder öffnen",
    er_unack_t: "Quittung aufheben – der Fehler wird wieder gezählt", er_ack_all: "✓ Alle quittieren ({n})", er_ack_all_sure: "Wirklich alle quittieren?",
    er_show_acked: "Quittierte anzeigen ({n})", er_hide_acked: "Quittierte ausblenden",
    er_ack_note: "Quittierte Fehler erscheinen wieder, sobald sie erneut auftreten.",
    er_all_acked: "✓ Alle Fehler sind quittiert. Tritt einer erneut auf, erscheint er wieder.",
    er_msg: "Meldung", er_src: "Quelle", er_logger: "Logger", er_count: "Anzahl", er_last: "Zuletzt", er_first: "Zuerst", er_int: "Betroffene Integration",
    er_trace: "Technische Details (Traceback)", er_cause: "🔎 Mögliche Ursache", er_steps: "🛠️ Das kannst du tun",
    er_open_int: "Integration öffnen ↗", er_reload: "🔄 Integration neu laden", er_logs: "Protokolle öffnen ↗", er_copy: "📋 Meldung kopieren", er_copied: "✔ Kopiert",
    er_note: "Die Diagnose ist eine automatische Einschätzung anhand des Fehlertexts und kann danebenliegen. Im Zweifel hilft der vollständige Eintrag unter Einstellungen → System → Protokolle.",
    er_custom: "Eigene Integration (HACS)", er_core: "Home-Assistant-Integration", er_unknown: "nicht erkennbar",
    dg_dep_c: "Ein benötigtes Python-Paket konnte nicht installiert werden oder passt nicht zu einem anderen Paket (Versionskonflikt).",
    dg_dep_s: ["Integration (z. B. über HACS) auf die neueste Version aktualisieren.", "Prüfen, ob eine andere Integration dasselbe Paket in einer anderen Version verlangt.", "Wenn es bleibt: beim Entwickler der Integration melden (Issue mit der Meldung)."],
    dg_entity_c: "Eine Entität konnte nicht angelegt werden – oft weil es schon eine Entität mit derselben eindeutigen ID gibt oder die Integration ungültige Daten liefert.",
    dg_entity_s: ["Integration neu laden.", "Unter Einstellungen → Entitäten nach doppelten oder verwaisten Einträgen dieser Integration suchen und sie entfernen.", "Integration aktualisieren; hilft das nicht, den Fehler beim Entwickler melden."],
    dg_setup_c: "Die Integration konnte (Teile von) sich nicht starten. Häufig ist sie nicht mit der installierten Home-Assistant-Version kompatibel.",
    dg_setup_s: ["Integration auf die neueste Version aktualisieren.", "Integration neu laden oder Home Assistant neu starten.", "Changelog/Issues der Integration auf bekannte Probleme mit deiner HA-Version prüfen."],
    dg_code_c: "Ein Programmfehler in der Integration (z. B. AttributeError, TypeError, KeyError). Das liegt fast immer an der Integration selbst, nicht an deiner Konfiguration.",
    dg_code_s: ["Integration aktualisieren – solche Fehler werden oft schnell behoben.", "Integration neu laden.", "Wenn es bleibt: Fehler mit dem Traceback beim Entwickler melden."],
    dg_net_c: "Ein Gerät oder Online-Dienst war nicht erreichbar (Zeitüberschreitung oder Verbindungsfehler).",
    dg_net_s: ["Prüfen, ob das Gerät eingeschaltet und im Netzwerk erreichbar ist bzw. ob der Dienst gerade Störungen hat.", "Netzwerk/Internet und DNS prüfen; bei festen IP-Adressen prüfen, ob sich die Adresse geändert hat.", "Tritt der Fehler nur gelegentlich auf, ist er meist harmlos – die Integration versucht es erneut."],
    dg_auth_c: "Anmeldung abgelehnt (401/403) – Zugangsdaten, Token oder Berechtigung stimmen nicht (mehr).",
    dg_auth_s: ["Integration öffnen und neu authentifizieren (Zugangsdaten bzw. Token erneuern).", "Prüfen, ob sich Passwort oder API-Schlüssel beim Anbieter geändert haben.", "Integration danach neu laden."],
    dg_fetch_c: "Daten konnten bei einer Aktualisierung nicht abgerufen werden – meist ein vorübergehendes Problem der Datenquelle.",
    dg_fetch_s: ["Abwarten – die Integration versucht es beim nächsten Intervall erneut.", "Tritt es dauerhaft auf: Erreichbarkeit der Quelle prüfen und Integration neu laden."],
    dg_tmpl_c: "Ein Template verweist auf etwas, das es nicht gibt, oder rechnet mit einem ungültigen Wert.",
    dg_tmpl_s: ["Das Template (z. B. in einer Automation, einem Template-Sensor oder einer Karte) unter Entwicklerwerkzeuge → Template testen.", "Für fehlende Werte Standardwerte nutzen, z. B. | float(0) oder | default(…).", "Verweise auf umbenannte oder gelöschte Entitäten korrigieren."],
    dg_custom_c: "Fehler in einer eigenen (HACS-)Integration.",
    dg_custom_s: ["Integration über HACS aktualisieren.", "Integration neu laden.", "Wenn es bleibt: Fehler beim Entwickler melden."],
    dg_generic_c: "Aus dem Fehlertext lässt sich keine eindeutige Ursache ableiten.",
    dg_generic_s: ["Vollständigen Eintrag unter Einstellungen → System → Protokolle ansehen.", "Integration neu laden; hilft das nicht, Home Assistant neu starten.", "Nach der Meldung in den Issues der Integration oder im Community-Forum suchen."],
    e_no_scope: "Bitte auswählen, was gelöscht werden soll.", e_invalid_name: "Ungültiger Dateiname.", e_not_ready: "HA Percyta ist nicht eingerichtet.",
  },
  en: {
    cat_automations: "Automations & scripts",
    obj_automation: "The automation", obj_script: "The script",
    iss_missing: "Does not exist", iss_disabled: "Disabled", iss_no_state: "No state (integration not loaded?)",
    iss_orphaned: "Orphaned", iss_unavailable: "Unavailable", iss_missing_device: "Device does not exist",
    iss_missing_area: "Area does not exist", iss_unknown_action: "Unknown action", iss_error: "Error",
    iss_failed_single: "Still running (mode single)", iss_failed_max_runs: "Max runs reached",
    part_trigger: "Trigger", part_condition: "Condition", part_action: "Action", part_blueprint: "Blueprint input", part_other: "Other",
    kind_entity: "Entity", kind_template: "Template", kind_device: "Device", kind_area: "Area", kind_action: "Action",
    iss_duplicate: "Listed more than once",
    iss_missing_file: "File missing",
    iss_missing_temperature: "Temperature sensor missing",
    iss_missing_humidity: "Humidity sensor missing",
    iss_unknown_trigger_id: "Trigger ID does not exist",
    kind_resource: "Resource",
    kind_floor: "Floor",
    kind_label: "Label",
    kind_blueprint: "Blueprint",
    kind_trigger_id: "Trigger ID",
    lk_energy: "Open energy dashboard",
    lk_resources: "Open resources",
    lk_labels: "Open labels",
    lk_areas: "Open areas",
    lk_blueprints: "Open blueprints",
    lk_dashboard: "Open dashboard",
    lk_energy_s: "Energy",
    lk_resources_s: "Resources",
    lk_labels_s: "Labels",
    lk_areas_s: "Areas",
    lk_blueprints_s: "Blueprints",
    lk_dashboard_s: "Dashboard",
    cfd_btn: "🗑️ Delete …",
    cfd_title_area: "🏠 Delete empty areas",
    cfd_title_floor: "🏢 Delete empty floors",
    cfd_title_label: "🏷️ Delete unused labels",
    cfd_title_blueprint: "📘 Delete unused blueprints",
    cfd_what: "What happens when deleting?",
    cfd_w1: "Works like “Delete” in Home Assistant – the object is removed from the configuration (blueprints: the YAML file).",
    cfd_w2: "Percyta checks again whether it is in use by now. If so, nothing is deleted.",
    cfd_w3: "Can only be undone with a backup – so the HA backup is pre-selected.",
    cfd_pick: "Selection",
    cfd_confirm: "Delete the selected objects.",
    cfd_run: "🗑️ Delete",
    cc_conf: "Configuration & dashboards",
    cc_conf_d: "Dashboards and the energy dashboard with missing entities, duplicate resources, empty areas/floors, unused labels and blueprints. Not part of the maintenance need.",
    a_config_delete: "Configuration cleaned up",
    e_in_use: "In use by now – nothing deleted",
    fd_th_when: "Time", fd_th_issue: "Problem", fd_th_part: "Part", fd_th_kind: "Type", fd_th_now: "Now",
    lk_entity: "Open entity",
    lk_finding: "Open finding",
    lk_percyta: "Show in Percyta",
    lk_automation: "Edit automation",
    lk_trace: "Open trace",
    lk_script: "Edit script",
    lk_automations: "Open automation list",
    lk_scripts: "Open script list",
    lk_integration: "Open integration",
    lk_device: "Open device",
    lk_devices: "Open device list",
    lk_entities: "Open entity list",
    lk_area: "Open area",
    lk_backup: "Open backups",
    lk_updates: "Open updates",
    lk_profile: "Open profile › security",
    lk_storage: "Open storage",
    lk_history: "Open history",
    lk_addon: "Open app",
    lk_repairs: "Open repairs",
    lk_logs: "Open logs",
    lk_web: "Open web page",
    lk_ha: "Open in Home Assistant",
    lk_entity_s: "Entity",
    lk_finding_s: "Finding",
    lk_percyta_s: "Show",
    lk_automation_s: "Automation",
    lk_trace_s: "Trace",
    lk_script_s: "Script",
    lk_automations_s: "List",
    lk_scripts_s: "List",
    lk_integration_s: "Integration",
    lk_device_s: "Device",
    lk_devices_s: "List",
    lk_entities_s: "List",
    lk_area_s: "Area",
    lk_backup_s: "Backups",
    lk_updates_s: "Updates",
    lk_profile_s: "Profile",
    lk_storage_s: "Storage",
    lk_history_s: "History",
    lk_addon_s: "App",
    lk_repairs_s: "Repairs",
    lk_logs_s: "Logs",
    lk_web_s: "Web",
    lk_ha_s: "Open",
    fd_more_why: "Why & impact",
    fd_intent_t: "Intended?",
    fd_th_area: "Area",
    f_area_all: "All areas",
    f_label_all: "All labels",
    f_supp: "Not rated: {parts}.",
    f_supp_label: "{n} object(s) with the labels {l}",
    f_supp_safety: "{n} safety automation(s) (water, smoke, alarm …) don't count as “not triggered for a long time”",
    fd_intent_cur: "Currently ignored labels: {l}.",
    fh_labels: "You mark intended exceptions in Home Assistant itself: disable the integration, device or entity – or assign a label (e.g. “Seasonal”) and tick it under “🏷️ Intended exceptions with labels”. The Area and Label filters show only the findings of one room or label.",
    fd_tab_history: "History", fd_hist_first: "First observed", fd_hist_resolved: "Resolved",
    fd_hist_added: "Added: {n}", fd_hist_removed: "Gone: {n}", fd_hist_sev: "Severity: {a} → {b}",
    fd_hist_total: "Affected objects: {a} → {b}", fd_hist_none: "No change since it was first observed.",
    fd_k_validation_status: "Validation status", fd_k_validation_error: "Error message", fd_k_last_error: "Last error",
    fd_k_last_step: "Failing step", fd_k_last_run: "Last run", fd_k_runs_stored: "Stored runs",
    fd_k_runs_failed: "Of which failed", fd_k_runs_skipped: "Of which skipped", fd_k_mode: "Mode", fd_k_active: "Active",
    fd_k_blocked_by_conditions: "Blocked by conditions", fd_k_last_blocked: "Last blocked",
    fd_k_issue_missing: "Does not exist", fd_k_issue_disabled: "Disabled", fd_k_issue_no_state: "No state",
    fd_k_issue_orphaned: "Orphaned", fd_k_issue_unavailable: "Unavailable", fd_k_issue_missing_device: "Device missing",
    fd_k_issue_missing_area: "Area missing", fd_k_issue_unknown_action: "Unknown action",
    r_resolved_badge: "✔ Resolved", r_resolved_at: "Resolved on", r_duration: "Existed for", r_title_prefix: "Resolved",
    r_was: "What was the problem?", r_now_ok: "The scan on {d} no longer found this finding – all affected objects have been fine since.",
    r_no_snapshot: "No details are stored for findings resolved before version 1.2.2.",
    r_open_t: "Show details", r_back: "← Back to overview", r_days: "{n} days", r_hours: "{n} h",
    r_now_missing: "still missing", r_now_ok_state: "ok",
    sec_hint_safe: "🔒 Values are masked on the server – plain text never ends up in the report, file, sensor or HTML export. Show/copy fetches the value on click (admins only, max. 10/min) and is logged; the display disappears automatically after 20 seconds.",
    sec_reveal_off: "Showing plain text is disabled in the options.",
    sec_copy: "📋 Copy", sec_copy_t: "Copy to clipboard (without showing it)", sec_copied: "✔ Copied",
    sec_rate: "Too many requests – please wait a moment", sec_audit: "🧾 Log: secret access",
    sec_audit_empty: "No access logged yet.", th_action: "Action", th_target: "Target", th_result: "Result",
    db_tools: "🛠️ Edit database", db_warn: "⚠️ Changes to the database are permanent. If the database is damaged, Home Assistant no longer starts properly – that's why a backup is created before every action by default.",
    db_t_replace: "🔁 Replace entity", db_t_replace_t: "New device takes over history and statistics of the old one",
    db_t_rename: "✏️ Rename", db_t_purge: "🗑️ Delete data", db_t_backup: "💾 Backups", db_t_log: "📜 Log",
    db_row_menu: "Actions", db_orphans: "🧟 Orphaned data (data without entity)", db_orphans_hint: "Entity IDs with history or statistics in the database that no longer exist in Home Assistant. Typical after replacing a device, renaming or deleting.",
    db_orphans_none: "No orphaned data found. 🎉",
    dbo_ok_t: "Intended – this entity comes back (e.g. when its integration removes it for a while). It no longer counts as orphaned data.",
    dbo_unok_t: "Remove the mark – counts as orphaned data again", dbo_show_ok: "Show intended ({n})", dbo_hide_ok: "Hide intended",
    dbo_ok_note: "✓ marks orphaned data as intended (e.g. entities their integration removes for a while) – it no longer counts.",
    dbo_all_ok: "✓ All orphaned data is marked as intended.", dbo_col: "Intended",
    dbo_pv_hint: "✓ in the column “Intended”: the orphaned data is not deleted but marked as intended (e.g. entities their integration removes for a while) – it leaves the selection and no longer counts. Undo under Database → 🧟 Orphaned data → “Show intended”.", db_sel_delete: "🗑️ Delete selected", db_sel_n: "{n} selected",
    th_states: "States", th_stats: "Statistics",
    dlg_close: "Close", dlg_cancel: "Cancel", dlg_run: "Run",
    dlg_running: "Running … (incl. backup, this can take a few minutes)", dlg_done: "✔ Done",
    dlg_done_bg: "✔ Job accepted – the recorder processes it in the background.", dlg_error: "❌ Error: ",
    dlg_old: "Old entity (whose history is taken over)", dlg_new: "New entity (takes over the old ID)",
    dlg_from: "Current ID", dlg_to: "New ID",
    dlg_replace_title: "🔁 Replace entity – take over history & statistics",
    dlg_replace_intro: "For a device swap: the new entity gets the ID of the old one, so history and long-term statistics continue seamlessly (e.g. in the energy dashboard). Steps: backup → remove the old entity from the registry → rename the new entity to the old ID.",
    dlg_replace_note: "Note: the recorder writes a warning to the log (“Cannot migrate history … already in use”). That is expected – it is exactly why the new entity keeps writing into the existing history.",
    dlg_remove_old: "Remove the old entity from the entity registry (needed to free the ID)",
    dlg_purge_new: "Delete the new entity's previous (short) history", dlg_force: "Ignore warnings (e.g. different unit, old entity still active)",
    dlg_rename_title: "✏️ Rename entity / history",
    dlg_rename_intro: "Renames an entity together with its history and statistics. If the entity no longer exists (only data in the database), only history and statistics are renamed. The new ID must be free and must not have data yet – otherwise use “Replace entity”.",
    dlg_purge_title: "🗑️ Delete data from the database",
    dlg_purge_intro: "Select the entities and then decide separately what is deleted: history, short-term statistics and/or long-term statistics. The entities themselves remain; running entities start recording again.",
    dlg_scope_states: "History (states & events)",
    dlg_backup_title: "Backup before the change", dlg_bk_copy: "Copy the database file (fast, recommended)",
    dlg_bk_ha: "Create a Home Assistant backup", dlg_bk_skip: "No backup – I already have a recent one",
    dlg_bk_ext: "External database (MariaDB/PostgreSQL): a partial HA backup does not contain it. With Supervisor a full backup is created – otherwise please back up the database yourself.",
    dlg_confirm: "I understand that this change cannot be undone (except via the backup).",
    dlg_pv_states: "States", dlg_pv_stats: "Statistics (long / short)", dlg_pv_range: "Range",
    dlg_pv_entity: "Current", dlg_pv_none: "no data", dlg_pv_missing: "does not exist", dlg_pv_reg: "in registry",
    w_unit: "⚠️ The statistics unit ({a}) differs from the new entity ({b}) – Home Assistant will then report a statistics issue.",
    w_old_active: "⚠️ The old entity is still active ({s}). Is the old device really gone?",
    w_no_state_class: "⚠️ The new entity has no state_class – long-term statistics will not continue.",
    w_target_data: "⚠️ The new ID already has data – renaming would not merge it. Use “Replace entity”.",
    w_old_nodata: "⚠️ There is no data for the old ID in the database – nothing to take over.",
    w_same_domain: "⚠️ Both IDs must have the same domain (e.g. sensor.).",
    bk_title: "💾 Database backups", bk_intro: "Copies of the SQLite database are stored in /config/ha_percyta_db_backups (the last 2 are kept). To restore: stop Home Assistant, copy the file back to /config/home-assistant_v2.db, start Home Assistant.",
    bk_make_copy: "Copy database now", bk_make_ha: "Create HA backup now", bk_none: "No copy yet.",
    bk_delete: "Delete", bk_not_sqlite: "File copy only possible with SQLite (currently: {e}).", th_created: "Created",
    log_title: "📜 Log of database actions", log_empty: "No actions logged yet.",
    a_backup: "Backup", a_backup_delete: "Backup deleted", a_purge: "Data deleted", a_rename: "Renamed", a_replace: "Replaced",
    a_secret_show: "Secret shown", a_secret_copy: "Secret copied", ok: "ok", failed: "failed",
    e_recorder_unavailable: "The recorder is not available.", e_migration: "The database is being migrated – please try again later.",
    e_busy: "A database action is already running.", e_invalid_id: "Invalid ID.", e_same_id: "Old and new ID are identical.",
    e_domain_mismatch: "Both IDs must have the same domain.", e_target_in_use: "The new ID is already taken.",
    e_target_has_data: "The new ID already has data – use “Replace entity”.", e_no_data: "There is no data for the old ID.",
    e_new_not_registered: "The new entity is not in the entity registry (no unique ID) and cannot be renamed.",
    e_old_registered: "The old entity is still registered – please select “remove from the registry”.",
    e_old_active: "The old entity is still active. Remove the device or choose “ignore warnings”.",
    e_old_unmanaged: "The old entity has no unique ID (e.g. YAML) and cannot be removed automatically.",
    e_unit_mismatch: "The units differ. Run anyway with “ignore warnings”.",
    e_no_space: "Not enough free space for the database copy.", e_not_sqlite: "Not an SQLite database – please choose an HA backup.",
    e_backup_check_failed: "The copy failed the integrity check – nothing was changed.",
    e_backup_failed: "The backup failed – nothing was changed.", e_no_backup_service: "No backup service available.",
    e_registry_refused: "Home Assistant refused the rename.", e_action_failed: "Action failed.",
    pk_search: "Search or select …", pk_open: "Open list", pk_loading: "Loading list from the database …",
    pk_f_all: "All", pk_f_orphan: "🧟 Orphaned data", pk_f_restored: "👻 Orphaned", pk_f_stats: "📊 With statistics", pk_f_norec: "🚫 Not recorded",
    pk_all_domains: "All domains", pk_remove: "Remove from selection", pk_none_sel: "Nothing selected yet – search below and click.",
    pk_nothing: "No matches.", pk_count: "{n} matches (showing {m})", pk_add_all: "Select all matches ({n})", pk_add_lim: "Select first {n} of {m} matches",
    pk_b_external: "external statistic", pk_b_orphan: "no entity", pk_b_restored: "orphaned", pk_b_disabled: "disabled", pk_b_norec: "not recorded",
    pk_states: "states", pk_stats: "statistics", pk_ph_old: "Search old ID (e.g. orphaned data) …", pk_ph_new: "Search new entity …",
    dlg_ids_pick: "Select entities / statistics (multiple selection)", dlg_keep: "Scope", dlg_keep_all: "Delete everything",
    dlg_keep_n: "Only delete data older than {n} days",
    w_purge_live: "ℹ️ {n} of the selected entities are active – they keep recording after the deletion.",
    dlg_reg_title: "👻 Remove orphaned entities", dlg_reg_intro: "Removes entity registry entries that are no longer provided by any integration (e.g. after removing a device). Active entities are blocked. Optionally their history and statistics are deleted too.",
    dlg_reg_pick: "Select orphaned / unavailable entities", dlg_reg_purge: "Also delete the history and statistics of these entities from the database",
    dlg_reg_note: "The entity registry lives in .storage – it is part of the Home Assistant backup, not of the database copy.",
    db_t_cleanup: "🧹 Clean up", db_t_cleanup_t: "Delete old data of the whole database and optionally shrink it",
    db_t_registry: "👻 Orphaned entities", db_t_registry_t: "Remove registry entries without an integration",
    cl_title: "🧹 Clean up & shrink the database", cl_intro: "Deletes all states, events and short-term statistics older than the chosen period in the whole database (like the nightly recorder run, but now). Long-term statistics are kept.",
    cl_days: "Keep", cl_repack: "Shrink the database afterwards (repack/VACUUM) – frees disk space, takes longer and temporarily needs free space the size of the database",
    cl_note: "Note: if the recorder is set to a shorter retention it deletes earlier anyway. Home Assistant may react slowly while shrinking.",
    tk_title: "🔑 Revoke access token", tk_intro: "Token “{c}” of {u} becomes invalid immediately. Apps, scripts or services using it lose access.",
    tk_warn: "⚠️ This cannot be undone – a new token has to be created if needed. The token of your current session cannot be revoked here.",
    tk_confirm: "I want to revoke this token permanently.", tk_revoke: "🚫 Revoke",
    au_turn_on: "▶ Turn on", au_turn_off: "⏸ Turn off", au_trigger: "▶ Test now", hs_purge_old: "🗑️ Delete old history",
    a_cleanup: "Database cleaned up", a_registry_remove: "Entities removed", a_token_revoke: "Token revoked",
    e_not_supported: "This Home Assistant version does not support partially deleting statistics – choose “Delete everything” or only the history.",
    e_invalid_days: "Invalid number of days.", e_still_active: "These entities are still active and are not removed", e_own_token: "The token of the current session cannot be revoked.", e_not_found: "Not found.",
    dlg_scope_title: "What should be deleted?",
    dlg_scope_states_h: "State history you see in history and logbook.",
    dlg_scope_short: "Short-term statistics (5-minute values)", dlg_scope_short_h: "Fine-grained values of the last days; the recorder purges them regularly anyway.",
    dlg_scope_long: "Long-term statistics (hourly values, kept forever)", dlg_scope_long_h: "Basis for the energy dashboard, statistics cards and yearly comparisons – usually keep them!",
    w_long: "⚠️ Long-term statistics will be deleted. These entities will then have gaps in the energy dashboard and long-term charts.",
    db_calm: "💡 Don't worry: every button only opens a window first. There you select at your own pace, see a preview and only decide at the end with “Run” whether and how data is deleted. You can cancel at any time.",
    tk_box_t: "What does “Revoke” mean?", tk_box_1: "The token becomes invalid immediately and permanently.",
    tk_box_2: "Apps, scripts or services using it (e.g. Grafana, Node-RED, iOS Shortcuts) lose access immediately and need a new token.",
    tk_box_3: "A confirmation window opens first. Your own current login is protected.",
    tk_what: "What happens when revoking?", tk_w1: "The token is deleted immediately and is invalid afterwards.",
    tk_w2: "Anything accessing Home Assistant with this token is rejected from now on.",
    tk_w3: "The user and other tokens stay unchanged.", tk_w4: "If the access is still needed: create a new long-lived token in the user profile (Security) and enter it there.",
    sec_care: "🧽 Care center", rk_title: "Risk & privacy",
    cc_intro: "Everything at a glance that can be cleaned up or improved in your Home Assistant. Every button first opens a window with explanation and preview – nothing changes until you confirm.",
    cc_clean: "✓ All clean", cc_btn_clean: "Clean up …", cc_btn_remove: "Remove …", cc_btn_review: "Review …", cc_btn_reload: "Reload …",
    cc_btn_show: "Show", cc_btn_backup: "Back up …", cc_btn_open: "Open ↗", cc_days: "{n} days",
    cc_dbo: "Orphaned database data", cc_dbo_d: "{r} rows of entities that no longer exist.",
    cc_rest: "Orphaned entities", cc_rest_d: "Still registered, but no longer provided by any integration.",
    cc_dev: "Orphaned devices", cc_dev_d: "Devices of an integration that was deleted.",
    cc_unav: "Unavailable entities", cc_unav_d: "Permanently dead entities can be disabled or – like “Delete” in HA – removed completely. This tidies up lists, devices and dashboards.",
    cc_int: "Integrations with errors", cc_int_d: "Not running – a reload often helps.",
    cc_auto: "Automations with problems", cc_auto_d: "Invalid, failing or with broken references.",
    cc_off: "Automations turned off", cc_off_d: "Never run – forgotten or intended?",
    cc_tok: "Unused access tokens", cc_tok_d: "Forgotten access – best revoke them.",
    cc_db: "Database", cc_db_d: "Delete old data and shrink the file.",
    cc_bk: "Last HA backup",
    cc_upd: "Available updates", cc_upd_d: "Pending updates for Home Assistant, apps and devices.",
    ed_title: "📡 Unavailable entities", ed_what: "What happens when disabling?",
    ed_mode: "What should happen?", ed_mode_disable: "Disable", ed_mode_disable_h: "Reversible – the entity and its history are kept, it is only hidden.",
    ed_mode_remove: "Remove from Home Assistant", ed_mode_remove_h: "Like “Delete” in the entity settings of HA – it also disappears from its device.",
    rm_what: "What happens when removing?",
    rm_w1: "The entity is deleted from the entity registry – exactly like “Delete” in the entity settings of Home Assistant. It also disappears from its device.",
    rm_w2: "If the integration still provides the entity (e.g. the device is only offline for now), it creates it again with the next reload or restart – then disabling is the better choice.",
    rm_w3: "Optionally its history and statistics are deleted too. The entity registry is part of the Home Assistant backup – so that is pre-selected as backup.",
    rm_confirm: "Remove the selected entities from Home Assistant.", rm_run: "🗑️ Remove", rm_btn: "🗑️ Remove from HA …", rm_notfound: "{n} without registry entry ({ids}) – these usually come from YAML and can only be removed there.",
    ed_w1: "The entity disappears from dashboards, pickers and history; nothing is recorded any more.",
    ed_w2: "It is NOT deleted – the existing history is kept.",
    ed_w3: "Undo at any time: Settings › Entities › filter “Disabled” › open the entity › switch on “Enabled”.",
    ed_pick: "Select unavailable entities", ed_hidden1: "1 more unavailable entity is not listed: it carries an excluded label or its finding is set to Allowed, Snoozed or Hidden.", ed_hidden: "{n} more unavailable entities are not listed: they carry an excluded label or their finding is set to Allowed, Snoozed or Hidden.", ed_confirm: "Disable the selected entities.", ed_run: "⏸ Disable",
    dv_title: "📵 Remove orphaned devices", dv_what: "What happens when removing?",
    dv_w1: "The devices are deleted from the device registry – together with their entities.",
    dv_w2: "Only devices whose integration no longer exists can be removed; everything else is blocked.",
    dv_w3: "If you set the integration up again later, it recreates its devices by itself.",
    dv_pick: "Select devices", dv_ents: "{n} entity(ies)", dv_run: "🗑️ Remove devices",
    rl_title: "🔌 Reload integrations", rl_what: "What happens when reloading?",
    rl_w1: "The integration is stopped and started again – like “Reload” in Home Assistant. Settings are kept.",
    rl_w2: "Helps with temporary connection problems. If it does not work, open the integration and read the error message.",
    rl_w3: "Clicking the name or “Open” takes you straight to the integration in Home Assistant – it shows the exact error and lets you reconfigure or delete it.",
    clp_title: "Preview: everything before {d} is deleted", clp_states: "History (states)", clp_events: "Events (logbook)",
    clp_short: "Short-term statistics (5-minute values)", clp_long: "Long-term statistics (hourly values)", clp_kept: "kept",
    clp_sum: "{n} rows will be deleted in total", clp_nothing: "Nothing is deleted with this setting.", clp_est: "frees about {s} in the database",
    clp_oldest: "Oldest history entry: {d}", clp_top: "Most affected (history):", clp_rows: "{n} rows",
    clp_note: "The space value is a rough estimate (database size ÷ number of rows). The file only gets smaller with “Shrink afterwards” (or the automatic monthly repack).",
    copy_id: "Copy ID", open_entity: "Open the entity in Home Assistant (right-click: history in a new tab)",
    rl_btn: "🔄 Reload", rl_open: "Open ↗", rl_open_t: "Open the integration in Home Assistant",
    refreshing: "⟳ Updating data …", dlg_pv_size: "Space (approx.)",
    pv_est_sum: "Frees about {s} in the database in total (rough estimate: database size ÷ number of rows). The file itself only gets smaller once it is shrunk – tool “Clean up” with “Shrink” or the recorder's automatic repack on the second Sunday of the month (default, “auto_repack”). Until then the recorder reuses the space for new data.",
    pv_est_sum_max: "Frees at most about {s} in total – with “only older than …” only part is deleted (rough estimate). The file itself only gets smaller once it is shrunk (tool “Clean up” with “Shrink”).",
    a_entity_disable: "Entities disabled", a_entry_reload: "Integration reloaded", a_device_remove: "Devices removed",
    e_device_in_use: "These devices belong to an integration that is set up and are not removed", e_reload_failed: "Reload failed.",
    cc_rep: "Open repairs", cc_rep_d: "Notices from Home Assistant itself (Settings › Repairs).",
    cc_err: "Important log errors", cc_err_d: "Errors and critical messages from the system log.",
    cc_cfg: "Check configuration", cc_cfg_d: "Test the YAML configuration – like before a restart. Changes nothing.", cc_btn_check: "Check …",
    cfg_title: "🧪 Check configuration", cfg_what: "What happens?", cfg_w1: "Home Assistant checks configuration.yaml and all included files – exactly like “Check configuration” before a restart.",
    cfg_w2: "Nothing is changed and nothing is restarted.", cfg_running: "Checking configuration …",
    cfg_ok: "✔ Configuration is valid – a restart would be safe.", cfg_bad: "❌ The configuration has errors – fix them before restarting:",
    pv_r_states: "History", pv_r_long: "Long-term statistics", pv_r_short: "Short-term statistics",
    jv_title: "Running action", jv_details: "Details (log)", jv_done: "Done", jv_failed: "Failed",
    jv_elapsed: "running for {t}", jv_eta: "approx. {t} left", jv_close_bg: "Close – keeps running",
    jv_hint: "You can close this window – the action keeps running in Home Assistant. You see its progress in the top bar (⏳) and can reopen it there at any time.",
    jp_start: "Starting …", jp_count: "Counting affected rows", jp_bk_copy: "Backup: copying the database", jp_bk_check: "Backup: verifying the copy",
    jp_ha_backup: "Creating Home Assistant backup", jp_purge: "Recorder is deleting data", jp_apply: "Applying changes", jp_cleanup: "Cleaning up the database",
    ja_db_purge: "Delete data", ja_db_replace: "Replace entity", ja_db_rename: "Rename", ja_db_cleanup: "Clean up database", ja_db_backup: "Backup",
    ja_registry_remove: "Remove orphaned entities", ja_device_remove: "Remove devices", ja_: "Action",
    js_states: "history", js_statistics_short: "short-term statistics", js_statistics_long: "long-term statistics",
    jl_start: "▶ Started: {action}", jl_count: "🔢 Counting affected rows for {n} ID(s) …", jl_count_done: "🔢 To delete: {rows} rows",
    jl_bk_copy: "💾 Backup: copying the database ({size}) …", jl_bk_check: "🔍 Verifying the copy (PRAGMA quick_check) – takes a few minutes for large databases …",
    jl_bk_done: "✔ Backup done: {name} ({size})", jl_bk_ha: "💾 Creating Home Assistant backup …", jl_bk_ha_done: "✔ HA backup created {name}",
    jl_purge_start: "🗑️ Recorder deletes {rows} rows ({scopes}) – in batches …", jl_purge_left: "   … {left} rows left ({done} deleted)",
    jl_purge_stalled: "⚠️ No change for a minute – {left} rows left. The recorder continues later.",
    jl_purge_timeout: "⚠️ Watching stopped after 60 minutes – the recorder continues in the background.",
    jl_rn_registry: "✏️ Renaming {old} → {new} (history moves along)", jl_rn_history: "✏️ Renaming history/statistics {old} → {new}",
    jl_rp_remove_old: "🧹 Removing the old entity {old} from the registry", jl_rp_rename: "🔁 {new} takes over the ID {old}", jl_rp_purge_new: "🗑️ Deleting the short own history of {new}",
    jl_cl_purge: "🧹 Recorder deletes everything older than {days} days …", jl_cl_repack: "📦 Afterwards the database is shrunk (VACUUM) …",
    jl_rg_remove: "👻 Removing {n} entity(ies) from the registry", jl_rg_purge: "🗑️ Deleting their history and statistics", jl_dv_remove: "📵 Removing {n} device(s)",
    jl_done: "✅ Done", jl_done_bg: "✅ Done – the recorder is still tidying up in the background", jl_failed: "❌ Failed: {code}",
    cc_open: "Open care center", clr_t: "What the colours mean", clr_ok: "Green – all fine: nothing to do here.", clr_warn: "Orange – open task or medium risk: worth a look.", clr_bad: "Red – high risk or error: best look at it first.", clr_info: "Blue – note to check: not an error; you decide whether anything needs doing.", clr_none: "Grey – information only, no rating (e.g. database size, last backup).", clr_note: "The colours apply to tiles, lines, categories and numbers – on the main page as well as in the care center.", clr_ring: "The maintenance need ring has its own levels (see below).", clr_todo: "Strong frame with glow – open task that counts towards the maintenance need.", clr_dash: "Dashed frame – does not count towards the rating; you decide whether anything needs doing.", cc_noscore: "Does not count towards the rating", cc_prog: "{a} of {b} done", cc_hist_t: "Trend", cc_hist_cmp: "{a}: {o} % → now {n} %", cc_hist_none: "fills up from now on with every scan you view in HA Percyta.", cc_todo: "{n} open tasks", cc_all_ok: "✓ All good",
    cc_l_findings: "Findings", cc_l_db: "Database (Recorder)", cc_h_todo: "🧽 Clean up & check", cc_h_system: "🩺 System & upkeep",
    cc_h_tools: "🛠️ Tools", cc_h_log: "📜 Recent actions",
    sc_row_t: "Jump to the tile in “Clean up & check”",
    sc_row_disk_t: "Jump to “Storage & system”",
    sc_click: "Tip: click an area to jump to its tile; the button on the right opens its window directly.",
    sc_vs_todo: "“Open tasks” counts the tiles under “Clean up & check” that have something to do (without “Configuration & dashboards” and “Turned-off automations” – that is your decision). The points above are something else: the weighting for the maintenance need. Not every task brings the same points, and findings don't count towards the maintenance need at all.",
    cl_pend_scopes: "Which data to delete?",
    cl_pend_none_sel: "Nothing selected – only shrinking.",
    jl_cl_size_wal: " (the WAL file currently takes another {wal})",
    e_not_pending: "Only entities removed in HA Percyta can be cleaned up here",
    cl_orph: "Delete data of entities removed in HA Percyta",
    cl_orph_none: "No entities removed in HA Percyta with leftover data – only shrinking.",
    cl_orph_h: "Only entities you removed in HA Percyta (single or with their device). Other orphaned data – e.g. statistics for the energy dashboard – is not touched. You choose the selection and the data types.",
    jl_cl_file: "💽 File now {size}{free}",
    jl_cl_file_free: " – approx. {free} of it unused (freed by shrinking)",
    jl_cl_orphans: "🧹 Deleting the chosen data of {n} entit(y/ies) removed in HA Percyta:",
    jl_cl_orphans_none: "ℹ️ Long-term statistics are kept (not selected).",
    jl_repack_tick: "   … shrinking for {t}{detail}",
    jl_repack_detail: " · step 1/2: writing the copy ({used} so far)",
    jl_repack_wal: " · step 2/2: transferring into the database (WAL {wal})",
    jl_repack_timeout: "⚠️ Not finished after one hour – the recorder keeps working in the background. Please don't restart Home Assistant.",
    jp_repack: "Shrinking the database (VACUUM)",
    cl_wait_note: "While shrinking, the log shows the status every 30 seconds. Please don't restart Home Assistant until “Done” appears.",
    tp_broken_reference: "Entity",
    tp_integration_not_loaded: "Integration",
    tp_unavailable_entities: "Entities",
    tp_orphaned_entities: "Entities",
    tp_unused_automation: "Automation",
    tp_unused_script: "Script",
    tp_stale_token: "Token",
    tp_high_risk_integration: "Integration",
    tp_privileged_app: "App",
    tp_backup_old: "Backup",
    tp_backup_missing: "Backup",
    tp_disk_high: "Storage",
    tp_db_hotspot: "Database",
    tp_db_orphans: "Database",
    tp_updates_available: "Updates",
    tp_automations_off: "Automations",
    tp_orphaned_devices: "Devices",
    tp_automation: "Automation",
    tp_script: "Script",
    tp_dashboard_refs: "Dashboard",
    tp_dashboard_resources: "Resources",
    tp_energy_refs: "Energy",
    tp_area_sensor_refs: "Areas",
    tp_empty_areas: "Areas",
    tp_empty_floors: "Floors",
    tp_unused_labels: "Labels",
    tp_unused_blueprints: "Blueprints",
    cl_mode: "What should happen?",
    cl_mode_repack: "Clean up leftovers & shrink",
    cl_mode_repack_h: "For after cleaning up in the care center: deletes – only what you select below – the leftover data of entities you removed in HA Percyta, then shrinks the file. Only then is the space really freed.",
    cl_mode_purge: "Delete old data",
    cl_mode_purge_h: "Deletes everything older than the chosen period in the whole database – optionally with shrinking.",
    cl_repack_note: "Shrinking rewrites the database (VACUUM). With large databases this can take a few minutes and briefly needs free space the size of the database.",
    cl_db_size: "Current size of the database file: {s}",
    jl_cl_repack_only: "📦 Shrinking the database file (currently {size}) – this can take a while with large databases …",
    jv_repack: "🧹 Clean up & shrink now …",
    lb_title: "🏷️ Intended exceptions with labels – how it works",
    lb_intro: "Some things are intended: a printer that is usually off, the Christmas lights, a device in the drawer, a water alarm that should never fire. So they don't show up as findings, mark them in Home Assistant with a label. HA Percyta then leaves out everything with this label when rating.",
    lb_s1: "Create a label: Settings › Areas, labels & zones › Labels › “Create label” – e.g. “Percyta ignore” or “Seasonal”.",
    lb_s2: "Assign the label: to the device, entity, area, automation or script (in their settings). A label on a device applies to all its entities, a label on an area to everything in that room.",
    lb_s3: "Tick the label below and choose “Save & rescan”. This is the same setting as in the integration options and in the care center under ⚙️ › “Checks & exceptions”.",
    lb_s4: "After the scan the findings for it are gone; above the list it says “Not rated: …”. Untick the label → everything is rated again.",
    lb_note: "The label changes nothing in Home Assistant – it is only a marker. Disabled integrations, devices and entities are never rated by HA Percyta anyway.",
    lb_pick: "Don't rate these labels:",
    lb_none: "There are no labels in Home Assistant yet – create one first (step 1).",
    lb_save: "💾 Save & rescan",
    lb_saved: "Saved – HA Percyta rescans. The list updates on its own in a moment.",
    lb_open_labels: "Open labels in HA",
    lb_open_opts: "Integration options",
    lb_cur_none: "Currently all labels are rated.",
    lb_n: "{n} finding(s)",
    jl_item: "   • {id}: {parts}{size}",
    jl_item_more: "   • … and {n} more",
    jl_p_states: "{n} history",
    jl_p_short: "{n} short-term",
    jl_p_long: "{n} long-term",
    jl_est_space: "💽 This frees approx. {size} inside the database (estimate)",
    jl_result: "🧮 Result: {rows} rows deleted{size}",
    jl_result_size: " · approx. {size} freed in the database",
    jl_repack_hint: "ℹ️ The file only gets smaller after “🧹 Clean up & shrink the database” or when Home Assistant shrinks it itself on the 2nd Sunday of the month.",
    jl_cl_count: "🔢 Older than chosen: {states} states, {events} events, {short} short-term statistics – most affected:",
    jl_cl_size: "📦 File before {before}, after {after} → {freed} freed{wal}",
    jl_rg_item: "   • removed: {id}",
    jl_rg_missing: "   • not in the registry (skipped): {id}",
    jl_dv_item: "   • removed: {name}",
    jl_failed_msg: "   Message: {msg}",
    jl_failed_ids: "   Affected: {ids}",
    jl_failed_hint: "   → What to do? Read the message, fix the cause (e.g. free up space, wait until the recorder is done) and start again. More details: Settings › System › Logs.",
    sc_db_note: "💡 Database size: deleted data does not make the database file smaller right away – the space is freed inside and reused by new data. The file only shrinks after “🧹 Clean up & shrink the database” (with the shrink tick) or when Home Assistant shrinks it itself: automatically on the second Sunday of each month after the nightly purge (recorder option auto_repack).",
    sc_db_btn: "🧹 Clean up & shrink now …",
    log_page: "Page {p} / {n} · {t} entries",
    log_prev: "‹ Newer",
    log_next: "Older ›",
    log_clear: "🗑️ Clear history",
    log_clear_sure: "Really clear?",
    log_keep: "Delete automatically:",
    log_keep_0: "never",
    log_keep_n: "after {n} days",
    log_cleared: "{n} entries deleted.",
    log_sec_note: "The security log for secrets (show/copy) is kept.",
    ct_replace: "Replaced a device? The new entity takes over history & statistics.", ct_rename: "Rename an entity incl. history to a new ID.",
    ct_purge: "Delete history, short- or long-term statistics selectively.", ct_cleanup: "Delete everything older than N days, shrink the file.",
    ct_registry: "Remove registry entries without an integration.", ct_backup: "Copy the database or create an HA backup.",
    ct_db: "Largest consumers, orphaned data, statistics.", ct_findings: "All findings with diagnosis and instructions.",
    cc_ring_n: "Maintenance need {n} % – lower is better. “Why?” shows how the value is calculated.", cc_ring_lbl: "need",
    sc_lvl_ok: "No maintenance needed", sc_lvl_low: "Low maintenance need", sc_lvl_mid: "Medium maintenance need", sc_lvl_high: "High maintenance need",
    sc_unav: "Unavailable entities", sc_int: "Integrations with errors", sc_auto: "Automations/scripts with problems",
    sc_orph: "Orphaned entities + devices", sc_disk: "Disk usage", sc_dbo: "Orphaned data in the database", sc_bk: "Age of the last backup",
    sc_tok: "Stale tokens", sc_rep: "Open repairs", sc_err: "Errors in the log", sc_upd: "Pending updates", sc_none: "none",
    sc_intro: "The maintenance need shows how much there is to do in your system – 0 % means everything is fine. Each area is rated relative to the size of your installation (e.g. unavailable entities relative to all entities) and has a fixed maximum weight. All areas together add up to at most 100 points.",
    sc_h_area: "Area", sc_h_val: "Current", sc_h_pts: "Points", sc_full: "Full weight from {f}",
    sc_total: "Total: {n} of 100 points = maintenance need in percent.",
    sc_scale: "Colours: up to 10 % green · up to 35 % yellow · up to 60 % orange · above red. Disk only counts above 80 % usage, the backup only after 7 days. The weighting is a rule of thumb, not an official Home Assistant value.",
    cc_fnd: "Findings (reports)", cc_fnd_d: "All open findings from the scan – security, automations, database and more.",
    k_secfind: "Security findings",
    cc_bk_ago: "Created {a}. Create a fresh backup before bigger clean-ups.", cc_bk_none: "No backup found – create one before cleaning up.",
    pk_clear_all: "✕ Deselect all ({n})", pk_sel_n: "{n} selected", pk_view_list: "☰ List", pk_view_chips: "▦ Tiles",
    pk_sel_search: "Search selection …",
    pv_loading: "⏳ Loading preview …", pv_slow: "With large databases this can take a few seconds.",
    pv_empty: "Please select at least one entity first – click it in the list or type the ID and press Enter.",
    pv_busy: "Another job is running – the preview may take a little longer.",
    jl_bk_replaced: "♻️ Deleted {n} existing Percyta copy/copies to free space",
    dlg_bk_replace: "Replace the existing Percyta copy (the old copy is deleted first – saves space)",
    bk_space: "Database {db} · needed {need} · free {free}",
    bk_space_left: "Database {db} · needed {need} · free {free} (+ {left} used by leftovers of interrupted copies, which a new copy deletes first)",
    bk_left_t: "⚠️ Leftovers of interrupted copies use {s}",
    bk_none_left: "No complete copy – only the leftovers above.",
    bk_other_t: "Other files in the folder ({n})", bk_other: "Not created by Percyta – Percyta does not delete or change them.",
    bk_left: "These files are not a usable backup: the copy did not finish (e.g. a restart or a full disk while copying). They only use space and can be deleted.",
    bk_space_low: "⚠️ Not enough free space for an additional copy – recommended: “Replace the existing Percyta copy” (pre-selected).",
    bk_space_none: "⚠️ There is not enough free space for a copy of the database. Please free up space (e.g. delete old backups under Settings → System → Backups) or create an HA backup to an external location.",
    ns_title: "💾 Not enough space for the backup",
    ns_text: "The database copy needs {need}, but only {free} is free. Nothing was deleted or changed.",
    ns_hint: "Tip: Percyta backup copies are stored in /config/ha_percyta_db_backups. Deleting them here frees up space. With “Replace the existing copy” the old copy is automatically replaced by a current one.",
    ns_copies: "Existing Percyta copies ({n}, {s} in total):", ns_no_copies: "There are no Percyta copies that could be deleted.",
    ns_replace: "♻️ Replace existing copy", ns_ha: "💾 Use HA backup", ns_chosen: "Selection applied – now click “Run” again.",
    ns_ok_t: "✅ Enough free space now", ns_ok: "Free: {free}. You can run the action again now.",
    ns_text2: "{need} is needed, {free} is free now – that's not enough yet.", bk_replace_btn: "♻️ Replace copy",
    grp_security: "Security & privacy", grp_system: "System & details",
    sm_integrations: "{n} installed · {c} custom", sm_installed: "{n} installed", sm_sysaccess: "{n} with system access",
    sm_none: "none", sm_secrets: "in {n} integrations", sm_users: "{a} admin · {u} users", sm_tokens: "{l} long-lived · {s} unused",
    sm_system: "RAM {r} · CPU {c}", sm_inventory: "{a} automations · {u} unavailable", sm_updates: "{n} updates", sm_update1: "1 update",
    sec_hacs: "📦 {src}: unused integrations & cards", sm_hacs: "{u} unused of {n}", hacs_intro: "Everything you installed via {src} – “just trying it out” often leaves leftovers. Unused means: the integration is not set up, or the card’s type (custom:…) does not appear in any dashboard, automation, script or theme. “Unclear” means HA Percyta could not tell for sure.", hacs_th_kind: "Type", hacs_th_state: "Usage", hacs_cat_int: "Integration", hacs_cat_card: "Dashboard card", hacs_unused: "unused", hacs_used: "in use", hacs_unclear: "unclear", hacs_remove: "Uninstall …", hacs_none: "No integrations or cards are installed via {src}.", hacs_all_used: "✓ Everything installed via {src} is in use.", hacs_r_entry: "Set up (integration entry exists).", hacs_r_loaded: "Loaded by Home Assistant (e.g. via YAML).", hacs_r_not_loaded: "Not set up and not loaded.", hacs_r_no_domain: "The domain is unknown – usage unclear.", hacs_r_found: "Appears in a dashboard, automation, script or theme.", hacs_r_not_found: "Does not appear in any dashboard, automation, script or theme.", hacs_r_no_elements: "No card type of its own recognisable (e.g. an extension or style module) – usage unclear.", hacs_r_dash_incomplete: "Not all dashboards were readable – usage unclear.", hacs_r_x: "", hacs_title: "📦 Uninstall via {src}", hacs_what: "What happens?", hacs_w_int: "{src} removes the integration folder under custom_components – exactly as if you removed it there yourself.", hacs_w_card: "{src} removes the card files under www/community and its dashboard resource – exactly as if you removed it there yourself.", hacs_w_why_not_loaded: "Reason: the integration is not set up and not loaded by Home Assistant.", hacs_w_why_not_found: "Reason: the card does not appear in any dashboard, automation, script or theme.", hacs_w_why_no_domain: "This integration’s domain is unknown – HA Percyta cannot check its usage.", hacs_w_why_no_elements: "No card type of its own recognisable (e.g. an extension or style module) – HA Percyta cannot check its usage reliably.", hacs_w_why_dash_incomplete: "Not all dashboards were readable – HA Percyta cannot check its usage reliably.", hacs_w_why_x: "", hacs_w_int_after: "Then restart Home Assistant so the integration is fully unloaded.", hacs_w_card_after: "Then reload the browser window.", hacs_w_back: "You can reinstall it via {src} at any time.", hacs_unclear_warn: "Usage is unclear – only uninstall if you are sure you no longer need it.", hacs_confirm: "I want to uninstall this now.", hacs_go: "Uninstall", hacs_done_int: "✔ Uninstalled – please restart Home Assistant.", hacs_done_card: "✔ Uninstalled – please reload the browser window.", cc_hacs: "Unused extensions", cc_hacs_d: "Integrations and cards installed via the Marketplace (HACS) that are not used anywhere. Not part of the maintenance need.", a_hacs_remove: "Uninstalled via Marketplace/HACS", e_hacs_unavailable: "Neither the Marketplace nor HACS is loaded.", e_hacs_not_installed: "Not (or no longer) installed via Marketplace/HACS.", e_hacs_protected: "The Marketplace, HACS and HA Percyta cannot be uninstalled here.", e_hacs_in_use: "The integration is set up or loaded – please remove it in Home Assistant first.", e_hacs_busy: "This is being installed right now – please wait a moment.", e_hacs_failed: "Uninstalling did not work.",
    tts_btn_title: "Clear TTS cache", tts_title: "🔊 Clear TTS cache", tts_intro: "Home Assistant stores spoken announcements (text-to-speech) as audio files under /config/tts so the same announcement plays faster next time. Over time quite a lot builds up there.", tts_what: "What happens?", tts_w1: "HA Percyta calls the Home Assistant action tts.clear_cache – exactly like in the developer tools.", tts_w2: "Only the cached audio files are deleted; settings, voices and automations stay.", tts_w3: "The first announcement afterwards takes a moment longer because it is generated again.", tts_size: "Currently used: {s}.", tts_go: "Clear", ct_tts: "Delete cached speech output – currently {s}.", ct_tts_na: "Delete cached speech output (text-to-speech).", a_tts_clear: "TTS cache cleared", e_tts_unavailable: "The TTS integration is not loaded – there is no TTS cache to clear.",
    sec_buildenv: "🧰 ESPHome & build files", be_intro: "ESPHome and Tessera create build folders, toolchains and caches when compiling – they grow with every update. Resetting frees the space; the next build downloads what it needs again.", be_data: "app data", be_running: "running", be_stopped: "stopped", be_reset: "Reset build environment …", be_prune: "Remove outdated …", be_open_esphome: "Open ESPHome", be_open_tessera: "Open Tessera", be_ver: "Device Builder {s} · ESPHome {e}", be_du: "Builds {b} · toolchains {t} · cache {c}", be_jobs: "{n} job(s) running", be_p_build: "Build folders", be_p_idf: "ESP-IDF & compile cache", be_p_pio: "PlatformIO", be_p_esphome: "ESPHome packages", be_p_cache: "Cache", be_p_ext: "External components", be_p_storage: "Device info", be_p_pkg: "Packages", be_no_dash: "The ESPHome integration does not know the Device Builder (yet), so it cannot be reset from here. You can do it directly in the ESPHome dashboard.", be_tessera_note: "Tessera cleans up its build files itself: in Tessera under Settings → Build files (only the build folders or everything, optionally automatically after each build). For security, Tessera only accepts this command through its own interface – that is why the button takes you there.", be_dlg_intro: "{n} currently uses {s}.", be_w_jobs: "Running compile and install jobs in ESPHome are cancelled.", be_rs_title: "🧰 ESPHome: Reset build environment", be_rs_what: "What happens?", be_rs_w1: "Deletes the build folders of all devices, the downloaded toolchains (PlatformIO, ESP-IDF) and the caches – like “Clean All” in the ESPHome dashboard.", be_rs_w2: "Your YAML configurations, secrets and device info stay unchanged.", be_rs_w3: "The next build of each device downloads the toolchains again and compiles everything from scratch – this can take much longer, half an hour or more on a Raspberry Pi.", be_rs_warn: "Also helps when builds fail with strange errors after an ESPHome update.", be_rs_confirm: "I understand that the next build will take longer.", be_rs_go: "Reset", be_pr_title: "🧰 ESPHome: Remove outdated", be_pr_what: "What happens?", be_pr_w1: "Removes ESP-IDF, Arduino and SDK versions with their toolchains that this ESPHome version no longer uses, plus the PlatformIO download cache (“esphome prune”).", be_pr_w2: "Build folders, YAML configurations and secrets stay.", be_pr_w3: "Devices that still need an older version download it again on their next build.", be_pr_warn: "Gentler than a reset – ideal after ESPHome updates.", be_pr_confirm: "I want to remove the outdated files now.", be_pr_go: "Remove", be_starting: "Handing the job to ESPHome …", be_queued: "Waiting in ESPHome … ({t})", be_running_job: "ESPHome is cleaning up … ({t}) – you can close this window, it keeps running.", be_done: "✔ Done – sizes are being measured again.", be_failed: "ESPHome reports an error", be_cancelled: "The job was cancelled in ESPHome.", a_esphome_reset: "ESPHome: build environment reset", a_esphome_prune: "ESPHome: outdated files removed", e_esphome_no_dashboard: "The ESPHome integration does not know the Device Builder.", e_esphome_unreachable: "ESPHome Device Builder not reachable – is the app running?", e_esphome_old: "This version of ESPHome Device Builder does not support this yet – please update ESPHome.", e_esphome_no_prune: "“Remove outdated” requires ESPHome 2026.12 or newer.", e_esphome_timeout: "ESPHome did not answer in time.", e_esphome_failed: "ESPHome rejected the job.", e_confirm_required: "Please confirm first.",
    sm_findings: "{h} high · {m} medium · {l} low", sm_database: "{r} rows · {o} orphaned", sm_db_pending: "being analysed …",
    sm_errors: "latest {a}",
    fh_title: "ℹ️ What do Open, Allowed, Snoozed and Hidden mean?",
    fh_open: "Newly found or still existing findings. They count as “open findings” and appear in the care center.",
    fh_known: "You checked the finding and consciously accept it (e.g. an intended cloud integration). It no longer counts as open but is still checked with every scan.",
    fh_snoozed: "Put aside for 7, 30 or 90 days. Afterwards the finding automatically becomes “Open” again if the problem still exists.",
    fh_hidden: "Hidden permanently – e.g. because it does not apply to you. It stays hidden until you reopen it under “Hidden”.",
    fh_note: "The status is only stored in HA Percyta – nothing is changed, deleted or switched off in Home Assistant. When a problem is actually fixed, the finding disappears from every status with the next scan and is listed under “Recently resolved”. “Reopen” brings a finding back at any time.",
    cc_pbk: "Last Percyta backup", cc_pbk_d: "Created {a} · {n} copy/copies, {s} in total in /config/ha_percyta_db_backups.",
    cc_pbk_none: "No copy yet – “Back up …” creates a quick copy of the database file.",
    cc_pbk_left: "⚠️ Leftovers of interrupted copies use {s} – delete them under “Back up …”.",
    er_kind: "Category", dg_dep_k: "📦 Dependency", dg_auth_k: "🔐 Login", dg_net_k: "📡 Reachability", dg_tmpl_k: "🧩 Template",
    dg_entity_k: "🏷️ Entity", dg_code_k: "🐞 Code error", dg_setup_k: "⚙️ Setup", dg_fetch_k: "🔄 Data fetch", dg_custom_k: "🧩 Custom integration", dg_generic_k: "❔ Unclear",
    er_title: "❗ Error details", er_click: "Click an error for details, possible cause and suggested fixes.",
    er_ack: "✓ Acknowledge", er_ack_t: "Acknowledge the error – it is hidden until it occurs again", er_unack: "↺ Reopen",
    er_unack_t: "Remove the acknowledgement – the error counts again", er_ack_all: "✓ Acknowledge all ({n})", er_ack_all_sure: "Really acknowledge all?",
    er_show_acked: "Show acknowledged ({n})", er_hide_acked: "Hide acknowledged",
    er_ack_note: "Acknowledged errors show up again as soon as they occur again.",
    er_all_acked: "✓ All errors are acknowledged. If one occurs again, it shows up again.",
    er_msg: "Message", er_src: "Source", er_logger: "Logger", er_count: "Count", er_last: "Last", er_first: "First", er_int: "Affected integration",
    er_trace: "Technical details (traceback)", er_cause: "🔎 Possible cause", er_steps: "🛠️ What you can do",
    er_open_int: "Open integration ↗", er_reload: "🔄 Reload integration", er_logs: "Open logs ↗", er_copy: "📋 Copy message", er_copied: "✔ Copied",
    er_note: "The diagnosis is an automatic assessment based on the error text and may be wrong. If in doubt, see the full entry under Settings → System → Logs.",
    er_custom: "Custom integration (HACS)", er_core: "Home Assistant integration", er_unknown: "not detectable",
    dg_dep_c: "A required Python package could not be installed or conflicts with another package (version conflict).",
    dg_dep_s: ["Update the integration (e.g. via HACS) to the latest version.", "Check whether another integration requires the same package in a different version.", "If it persists: report it to the integration's developer (issue with the message)."],
    dg_entity_c: "An entity could not be created – often because an entity with the same unique ID already exists or the integration delivers invalid data.",
    dg_entity_s: ["Reload the integration.", "Look for duplicate or orphaned entries of this integration under Settings → Entities and remove them.", "Update the integration; if that doesn't help, report the error to the developer."],
    dg_setup_c: "The integration (or part of it) could not start. Often it is not compatible with the installed Home Assistant version.",
    dg_setup_s: ["Update the integration to the latest version.", "Reload the integration or restart Home Assistant.", "Check the integration's changelog/issues for known problems with your HA version."],
    dg_code_c: "A programming error in the integration (e.g. AttributeError, TypeError, KeyError). This is almost always caused by the integration itself, not by your configuration.",
    dg_code_s: ["Update the integration – such errors are often fixed quickly.", "Reload the integration.", "If it persists: report the error with the traceback to the developer."],
    dg_net_c: "A device or online service could not be reached (timeout or connection error).",
    dg_net_s: ["Check that the device is powered on and reachable on the network, or whether the service currently has an outage.", "Check network/internet and DNS; with fixed IP addresses check whether the address has changed.", "If the error only occurs occasionally it is usually harmless – the integration retries."],
    dg_auth_c: "Login rejected (401/403) – credentials, token or permission are not (or no longer) valid.",
    dg_auth_s: ["Open the integration and re-authenticate (renew credentials or token).", "Check whether the password or API key was changed at the provider.", "Reload the integration afterwards."],
    dg_fetch_c: "Data could not be fetched during an update – usually a temporary problem of the data source.",
    dg_fetch_s: ["Wait – the integration retries at the next interval.", "If it persists: check that the source is reachable and reload the integration."],
    dg_tmpl_c: "A template refers to something that doesn't exist or calculates with an invalid value.",
    dg_tmpl_s: ["Test the template (e.g. in an automation, a template sensor or a card) under Developer tools → Template.", "Use defaults for missing values, e.g. | float(0) or | default(…).", "Fix references to renamed or deleted entities."],
    dg_custom_c: "Error in a custom (HACS) integration.",
    dg_custom_s: ["Update the integration via HACS.", "Reload the integration.", "If it persists: report the error to the developer."],
    dg_generic_c: "No clear cause can be derived from the error text.",
    dg_generic_s: ["View the full entry under Settings → System → Logs.", "Reload the integration; if that doesn't help, restart Home Assistant.", "Search for the message in the integration's issues or the community forum."],
    e_no_scope: "Please choose what to delete.", e_invalid_name: "Invalid file name.", e_not_ready: "HA Percyta is not set up.",
  },
};
Object.assign(STR.de, XSTR.de);
Object.assign(STR.en, XSTR.en);

// ---------- v1.3.0: Card, KI-Zugriff, Prüfungen & Ausnahmen, neue Prüfungen ----------
const V13 = {
  de: {
    cc_top: "Das bringt am meisten", cc_top_h: "Der Bereich, der deinen Pflegebedarf gerade am stärksten erhöht.", cc_top_pts: "−{p} %", cc_top_go: "Hinschauen",
    cc_h_settings: "⚙️ Einstellungen", cc_cog_t: "Einstellungen des Pflege-Centers",
    ai_title: "KI-Zugriff", ck_title: "Prüfungen & Ausnahmen",
    ai_state_load: "…", ai_state_unsupported: "Braucht Home Assistant 2026.11 oder neuer.", ai_state_off: "Aus – keine KI hat Zugriff.",
    ai_state_read: "An – nur lesen.", ai_state_changes: "An – Änderungen erlaubt.",
    ck_state_all: "Alle Prüfungen aktiv, keine Ausnahmen.", ck_state_off: "{n} Prüfung(en) aus", ck_state_ex: "{n} Ausnahme(n)",
    ai_intro: "Hier legst du fest, was ein KI-Assistent über HA Percyta sehen und tun darf – zum Beispiel ChatGPT, Gemini oder ein lokales Modell, das du in Home Assistant eingerichtet hast. Ohne deine Freigabe bekommt die KI nichts.",
    ai_unsupported: "Die KI-Anbindung braucht Home Assistant 2026.11 oder neuer. Alles andere in HA Percyta funktioniert auch ohne.",
    ai_h_access: "Zugriff", ai_enable: "KI-Zugriff erlauben", ai_enable_h: "Aus: Die Schnittstelle „HA Percyta“ gibt keiner KI Werkzeuge – auch wenn sie in einem Assistenten ausgewählt ist.",
    ai_read: "Nur lesen (empfohlen)", ai_read_h: "Die KI kann nachschauen und erklären – aber nichts ändern.",
    ai_changes: "Änderungen erlauben", ai_changes_h: "Zusätzlich: Scan starten, Befund-Status setzen, Integration neu laden, Entitäten deaktivieren, TTS-Cache leeren. Löschen gibt es über die KI nie.",
    ai_h_tools: "Werkzeuge", ai_tools_h: "Jedes Werkzeug lässt sich einzeln abschalten. Abgeschaltete Werkzeuge bekommt die KI nicht – auch nicht mitten im Gespräch.",
    ai_tools_h_read: "Jedes Werkzeug lässt sich einzeln abschalten. Ändernde Werkzeuge sind erst mit „Änderungen erlauben“ verfügbar.",
    ai_kind_looks: "schaut nur", ai_kind_changes: "ändert", ai_kind_removes: "löscht Cache",
    ai_g_care: "Pflege-Center", ai_g_findings: "Befunde", ai_g_search: "Suche", ai_g_system: "System & Speicher", ai_g_security: "Sicherheit & Risiko",
    ai_g_people: "Benutzer & Tokens", ai_g_log: "Protokolle", ai_g_changes: "Änderungen",
    ai_h_use: "So kommt die KI an HA Percyta",
    ai_use_intro: "Ist der KI-Zugriff oben erlaubt, stellt HA Percyta seine Werkzeuge in Home Assistant als Schnittstelle „HA Percyta“ bereit. Wie eine KI sie bekommt, hängt davon ab, wo sie läuft:",
    ai_mcp_t: "KI-Programme außerhalb von Home Assistant (über MCP)",
    ai_mcp_h: "Programme, die das Model Context Protocol (MCP) können, verbinden sich mit dem MCP-Server von Home Assistant. Mit seiner Standard-Einstellung gibt er alle KI-Werkzeuge frei – HA Percyta ist dann automatisch dabei, du musst nichts extra auswählen.",
    ai_mcp_none: "Der MCP-Server ist noch nicht eingerichtet.", ai_mcp_setup: "MCP-Server einrichten",
    ai_mcp_off: "Der MCP-Server ist eingerichtet, aber gerade nicht geladen.",
    ai_mcp_all: "MCP-Server eingerichtet – HA Percyta ist über die Hauptadresse /api/mcp dabei (alle KI-Werkzeuge).",
    ai_mcp_sel: "MCP-Server eingerichtet – HA Percyta ist für die Hauptadresse /api/mcp ausgewählt.",
    ai_mcp_not: "MCP-Server eingerichtet – auf der Hauptadresse /api/mcp ist HA Percyta nicht freigegeben. Nutze die eigene Adresse unten oder gib in den Optionen des MCP-Servers alle KI-Werkzeuge bzw. HA Percyta frei.",
    ai_mcp_ha: "Hinweis: „Alle KI-Werkzeuge“ enthält auch das Set „Home Assistant“ von Home Assistant selbst. Damit kann eine KI als Administrator beliebige Aktionen ausführen (Licht, Skripte, Neustart …) – das regelt Home Assistant, nicht HA Percyta. Die Aktionen von HA Percyta selbst sind trotzdem nach deinen Einstellungen hier gesperrt. Soll die KI nur an HA Percyta, nutze die eigene Adresse unten.",
    ai_mcp_ro: "Die Hauptadresse steht im MCP-Server auf „Nur lesen“ – ändernde Werkzeuge von HA Percyta gibt es dort nicht. Für die eigene Adresse gilt nur die Einstellung hier.",
    ai_mcp_own: "Eigene Adresse nur mit den Werkzeugen von HA Percyta:", ai_mcp_copy: "Kopieren", ai_mcp_copied: "Kopiert ✓", ai_mcp_copy_fail: "Markiert – Strg/Cmd+C",
    ai_mcp_own_h: "Nur für Administratoren. Wie du dein Programm verbindest und anmeldest, steht in der Anleitung des MCP-Servers.",
    ai_mcp_docs: "Anleitung MCP-Server", ai_conv_open: "Geräte & Dienste öffnen", ai_mcp_open: "MCP-Server öffnen",
    ai_conv_t: "KI-Assistent in Home Assistant (Assist)",
    ai_conv_h: "Ein Gesprächsagent in Home Assistant (z. B. von OpenAI, Google, Anthropic oder Ollama) bekommt nur die KI-Werkzeuge, die bei ihm angehakt sind. Das legt Home Assistant so fest – HA Percyta kann sich dort nicht selbst eintragen.",
    ai_conv_s1: "Einstellungen › Geräte & Dienste › deine KI-Integration öffnen.",
    ai_conv_s2: "Beim Gesprächsagenten auf das Zahnrad (Konfigurieren) tippen.",
    ai_conv_s3: "Unter „KI-Werkzeuge“ (englisch „AI tools“) zusätzlich „HA Percyta“ anhaken und speichern.",
    ai_conv_warn: "Wichtig: Das klappt nur, wenn du als Administrator in der App oder im Browser mit dem Assistenten schreibst. Sprachgeräte haben keinen Benutzer – nutzt so ein Gerät einen Gesprächsagenten mit HA Percyta, lehnt Home Assistant die ganze Anfrage ab. Leg dafür am besten einen eigenen Gesprächsagenten nur für den Chat an.",
    ai_selected: "Angehakt bei: {l}", ai_not_selected: "Noch bei keinem Gesprächsagenten angehakt.",
    ai_try_t: "Danach einfach fragen", ai_try: "„Starte einen Scan in Percyta“ · „Lass Percyta einen Scan ausführen“ · „Was muss ich in meinem Home Assistant pflegen?“ · „Wo wird light.kueche verwendet?“ · „Welche Integrationen haben riskante Zugriffe?“",
    ai_try_off: "Der KI-Zugriff ist oben noch aus – bis dahin bekommt keine KI Werkzeuge von HA Percyta.",
    ai_try_read: "„Scan starten“ ist eine Änderung: Dafür oben „Änderungen erlauben“ wählen. Im Modus „Nur lesen“ arbeitet die KI mit dem Stand des letzten Scans.",
    ai_h_rules: "Immer so – egal was hier eingestellt ist",
    ai_rule1: "Secrets, API-Keys, Token-Werte und IP-Adressen gibt HA Percyta nie an eine KI – nur Anzahlen.",
    ai_rule2: "Nur angemeldete Administratoren – nie über Sprachassistenten ohne Benutzer.",
    ai_rule3: "Löschen und Entfernen gibt es über die KI nicht.",
    ai_rule4: "Jeder Aufruf steht im Protokoll (Aktionen-Verlauf) – abgewiesene Versuche auch.",
    ai_rule5: "Die KI sieht den Stand des letzten Scans; sie ändert nichts an deinen Daten, ohne dass du es erlaubst.",
    ai_rule6: "Auch über die allgemeinen KI-Werkzeuge von Home Assistant (z. B. „Home Assistant“ im MCP-Server oder Assist) halten sich die Aktionen ha_percyta.scan, der Scan-Knopf und die Intervall-Auswahl an diese Einstellungen. Den Bericht (ha_percyta.export) bekommt eine KI nie – nur über die Werkzeuge von HA Percyta.",
    ait_percyta_care_status: "Pflegebedarf & offene Aufgaben", aid_percyta_care_status: "Wert, Stufe, offene Aufgaben und was am meisten bringt.",
    ait_percyta_findings: "Befunde auflisten", aid_percyta_findings: "Gefiltert nach Status, Bereich und Schwere.",
    ait_percyta_finding_detail: "Befund im Detail", aid_percyta_finding_detail: "Betroffene Objekte eines Befunds.",
    ait_percyta_search: "Suche", aid_percyta_search: "Integrationen, Apps, Befunde, Cards, Blueprints und Entitäten.",
    ait_percyta_where_used: "Wo wird das genutzt?", aid_percyta_where_used: "Automationen, Skripte, Szenen, Gruppen und Dashboards zu einer Entität.",
    ait_percyta_integrations: "Integrationen & Risiko", aid_percyta_integrations: "Risiko und Zugriffe – Secrets nur als Anzahl.",
    ait_percyta_apps: "Apps & Risiko", aid_percyta_apps: "Risiko, Zugriffe, CPU/RAM und Größe.",
    ait_percyta_storage: "Speicher & Datenbank", aid_percyta_storage: "Belegung, größte Ordner, Datenbank, Backup.",
    ait_percyta_unused: "Reste & Ungenutztes", aid_percyta_unused: "Verwaistes, Ungenutztes und ungenutzte Erweiterungen.",
    ait_percyta_users_tokens: "Benutzer & Tokens", aid_percyta_users_tokens: "Namen, Rechte, Token-Nutzung – ohne Token-Werte und IPs.",
    ait_percyta_log_errors: "Fehler im Log", aid_percyta_log_errors: "Wichtige Fehler und Warnungen.",
    ait_percyta_recent_actions: "Letzte Aktionen", aid_percyta_recent_actions: "Was zuletzt mit HA Percyta geändert wurde.",
    ait_percyta_scan_info: "Scan-Status", aid_percyta_scan_info: "Letzter Scan, läuft gerade, automatische Scans.",
    ait_percyta_start_scan: "Scan starten", aid_percyta_start_scan: "Startet einen neuen Scan.",
    ait_percyta_set_finding_status: "Befund-Status setzen", aid_percyta_set_finding_status: "Offen, erlaubt, zurückgestellt oder ausgeblendet (nur in HA Percyta).",
    ait_percyta_reload_integration: "Integration neu laden", aid_percyta_reload_integration: "Z. B. eine Integration, die nicht startet.",
    ait_percyta_disable_entities: "Entitäten deaktivieren", aid_percyta_disable_entities: "Lässt sich unter Entitäten wieder aktivieren – nichts wird gelöscht.",
    ait_percyta_clear_tts_cache: "TTS-Cache leeren", aid_percyta_clear_tts_cache: "Gespeicherte Sprachansagen löschen.",
    set_saving: "Speichere …", set_saved: "Gespeichert",
    ck_intro: "Schalte Prüfungen ab, die dich nicht interessieren – und nimm Etagen, Bereiche oder einzelne Objekte aus – z. B. die Weihnachtsbeleuchtung oder einen Testbereich. Ausgeschaltetes zählt nicht zum Pflegebedarf und erscheint nicht als Befund.",
    ck_h_types: "Prüfungen", ck_types_h: "Haken weg = diese Prüfung läuft nicht mehr. Ihre Befunde verschwinden beim nächsten Scan (sie gelten nicht als „behoben“).",
    ck_h_except: "Ausnahmen", ck_except_h: "Objekte auf diesen Etagen, in diesen Bereichen bzw. diese einzelnen Objekte werden bei keiner Prüfung bewertet – auch Entitäten, die nur über ihr Gerät dort zugeordnet sind. Labels stellst du in der Box darunter ein.",
    ck_h_labels: "Labels", ck_labels_h: "Objekte mit diesen Labels werden bei keiner Prüfung bewertet. Ein Label am Gerät gilt für alle seine Entitäten, ein Label am Bereich für alles in diesem Raum. Das ist dieselbe Einstellung wie unter Reports › „🏷️ Gewollte Ausnahmen mit Labels“ und in den Optionen der Integration.",
    ck_no_labels: "In Home Assistant gibt es noch keine Labels.", ck_labels_wait: "Die Labels erscheinen nach dem ersten Scan.", ck_label_t: "{n} Befund(e) mit diesem Label",
    ck_labels_saved: "Labels gespeichert – HA Percyta scannt neu.", ck_state_lb: "{n} Label(s)",
    ck_floors: "Etagen", ck_no_floors: "Keine Etagen angelegt.", ck_floor_t: "Nimmt alle {n} Bereiche dieser Etage aus.", ck_via_floor: "Über die Etage ausgenommen",
    ck_areas: "Bereiche", ck_no_areas: "Keine Bereiche angelegt.", ck_objs: "Einzelne Objekte", ck_no_objs: "Noch keine.",
    ck_add_ph: "Entität, automation.…, dashboard:… oder device:…", ck_add: "Hinzufügen", ck_remove: "Entfernen",
    ck_save: "Speichern", ck_scan: "Jetzt neu scannen", ck_next_scan: "wirkt ab dem nächsten Scan.",
    a_ai_tool: "KI-Werkzeug", a_settings_ai: "KI-Zugriff geändert", a_settings_checks: "Prüfungen geändert",
    iss_public_sensitive: "Heikler Dateityp – öffentlich", iss_public_unused: "Öffentlich, nirgends genutzt", iss_battery_low: "Batterie fast leer",
    iss_missing_icon_lib: "Icon-Bibliothek fehlt", kind_icon_lib: "Icon-Bibliothek", tp_missing_icon_libs: "Icon-Bibliotheken",
    hacs_cat_icons: "Icon-Bibliothek", hacs_r_icons_used: "Icon-Bibliothek – ihre Icons werden in Dashboards oder an Entitäten genutzt.", hacs_r_icons_not_used: "Icon-Bibliothek – keines ihrer Icons kommt in Dashboards oder an Entitäten vor.", hacs_r_icon_lib: "Icon-Bibliothek, deren Kürzel HA Percyta nicht erkennt – Nutzung unklar.",
    hacs_w_why_icons_not_used: "Grund: Keines der Icons dieser Icon-Bibliothek kommt in einem Dashboard oder an einer Entität vor.", hacs_w_why_icon_lib: "Icon-Bibliothek, deren Kürzel HA Percyta nicht erkennt – HA Percyta kann die Nutzung nicht sicher prüfen.",
    ck_h_icons: "Icon-Bibliotheken", ck_icons_h: "Icons mit Kürzel (z. B. mdi:, phu:, hue:) kommen aus Icon-Bibliotheken. HA Percyta prüft MDI-Icons auf Namen, die es nicht gibt. Außerdem meldet es Icons, deren Bibliothek nicht (mehr) installiert ist. Gewollte Ausnahmen nimmst du hier aus – eine ganze Bibliothek oder einzelne Icons.",
    ck_icons_wait: "Die Icon-Bibliotheken erscheinen nach dem ersten Scan.", ck_icons_none: "In Dashboards und Entitäten stecken keine Icons mit Kürzel.",
    ck_il_builtin: "eingebaut", ck_il_inst: "installiert · {s}", ck_il_seen: "im Browser geladen", ck_il_missing: "nicht gefunden", ck_il_unused: "installiert, nicht genutzt · {s}",
    ck_il_n: "{i} Icons · {n}× genutzt", ck_il_except: "Ausnehmen", ck_il_excepted: "✓ Ausgenommen",
    ck_il_unknown: "Icon-Bibliothek ohne erkennbares Kürzel: {s}. Sie zählt als installiert, sobald du HA Percyta in einem Browser öffnest, in dem sie geladen ist (z. B. nach einem Dashboard).",
    ck_icons_single: "Einzelne Icons", ck_icons_add_ph: "z. B. mdi:old-icon oder phu:light", ck_icons_flagged: "Gemeldet: {l}",
    iss_unknown_icon: "Icon gibt es nicht", iss_unknown_theme: "Theme gibt es nicht", iss_unknown_view: "Ziel gibt es nicht", iss_removed_user: "Benutzer gelöscht",
    kind_file: "Datei", kind_dashboard_value: "Dashboard",
    tp_public_www_files: "Dateien", tp_low_batteries: "Batterien", tp_dashboard_icons: "Icons", tp_dashboard_themes: "Themes",
    tp_dashboard_navigation: "Links", tp_removed_users: "Benutzer",
    e_hacs_busy: "Das wird gerade installiert – bitte kurz warten.",
  },
  en: {
    cc_top: "Biggest gain", cc_top_h: "The area that raises your maintenance need the most right now.", cc_top_pts: "−{p} %", cc_top_go: "Take a look",
    cc_h_settings: "⚙️ Settings", cc_cog_t: "Care center settings",
    ai_title: "AI access", ck_title: "Checks & exceptions",
    ai_state_load: "…", ai_state_unsupported: "Needs Home Assistant 2026.11 or newer.", ai_state_off: "Off – no AI has access.",
    ai_state_read: "On – read only.", ai_state_changes: "On – changes allowed.",
    ck_state_all: "All checks active, no exceptions.", ck_state_off: "{n} check(s) off", ck_state_ex: "{n} exception(s)",
    ai_intro: "Decide what an AI assistant may see and do through HA Percyta – for example ChatGPT, Gemini or a local model you set up in Home Assistant. Without your permission the AI gets nothing.",
    ai_unsupported: "The AI connection needs Home Assistant 2026.11 or newer. Everything else in HA Percyta works without it.",
    ai_h_access: "Access", ai_enable: "Allow AI access", ai_enable_h: "Off: the “HA Percyta” API gives no tools to any AI – even if it is selected in an assistant.",
    ai_read: "Read only (recommended)", ai_read_h: "The AI can look things up and explain – but not change anything.",
    ai_changes: "Allow changes", ai_changes_h: "Additionally: start a scan, set finding status, reload an integration, disable entities, clear the TTS cache. Deleting is never possible through the AI.",
    ai_h_tools: "Tools", ai_tools_h: "Every tool can be switched off on its own. Switched-off tools are not given to the AI – not even in the middle of a conversation.",
    ai_tools_h_read: "Every tool can be switched off on its own. Changing tools are only available with “Allow changes”.",
    ai_kind_looks: "only looks", ai_kind_changes: "changes", ai_kind_removes: "clears cache",
    ai_g_care: "Care center", ai_g_findings: "Findings", ai_g_search: "Search", ai_g_system: "System & storage", ai_g_security: "Security & risk",
    ai_g_people: "Users & tokens", ai_g_log: "Logs", ai_g_changes: "Changes",
    ai_h_use: "How the AI gets to HA Percyta",
    ai_use_intro: "Once AI access is allowed above, HA Percyta provides its tools in Home Assistant as the interface “HA Percyta”. How an AI gets them depends on where it runs:",
    ai_mcp_t: "AI programs outside Home Assistant (via MCP)",
    ai_mcp_h: "Programs that speak the Model Context Protocol (MCP) connect to Home Assistant's MCP server. With its default setting it exposes all AI tools – HA Percyta is included automatically, you don't have to select anything.",
    ai_mcp_none: "The MCP server is not set up yet.", ai_mcp_setup: "Set up MCP server",
    ai_mcp_off: "The MCP server is set up but currently not loaded.",
    ai_mcp_all: "MCP server set up – HA Percyta is included on the main address /api/mcp (all AI tools).",
    ai_mcp_sel: "MCP server set up – HA Percyta is selected for the main address /api/mcp.",
    ai_mcp_not: "MCP server set up – HA Percyta is not exposed on the main address /api/mcp. Use its own address below, or expose all AI tools or HA Percyta in the MCP server options.",
    ai_mcp_ha: "Note: “all AI tools” also includes Home Assistant's own “Home Assistant” set. With it an AI can run any action as administrator (lights, scripts, restart …) – that is up to Home Assistant, not HA Percyta. HA Percyta's own actions are still locked according to your settings here. If the AI should only reach HA Percyta, use its own address below.",
    ai_mcp_ro: "The main address is set to “Read-only” in the MCP server – HA Percyta's changing tools are not available there. For its own address only the setting here applies.",
    ai_mcp_own: "Own address with only HA Percyta's tools:", ai_mcp_copy: "Copy", ai_mcp_copied: "Copied ✓", ai_mcp_copy_fail: "Selected – Ctrl/Cmd+C",
    ai_mcp_own_h: "Administrators only. How to connect and sign in your program is described in the MCP server documentation.",
    ai_mcp_docs: "MCP server docs", ai_conv_open: "Open devices & services", ai_mcp_open: "Open MCP server",
    ai_conv_t: "AI assistant in Home Assistant (Assist)",
    ai_conv_h: "A conversation agent in Home Assistant (e.g. from OpenAI, Google, Anthropic or Ollama) only gets the AI tools ticked in it. That's how Home Assistant works – HA Percyta can't add itself there.",
    ai_conv_s1: "Open Settings › Devices & services › your AI integration.",
    ai_conv_s2: "Tap the cog (Configure) on the conversation agent.",
    ai_conv_s3: "Under “AI tools”, also tick “HA Percyta” and save.",
    ai_conv_warn: "Important: this only works when you chat with the assistant as an administrator in the app or browser. Voice devices have no user – if such a device uses a conversation agent with HA Percyta, Home Assistant rejects the whole request. Best create a separate conversation agent just for chatting.",
    ai_selected: "Ticked in: {l}", ai_not_selected: "Not ticked in any conversation agent yet.",
    ai_try_t: "Then just ask", ai_try: "“Run a scan in Percyta” · “Let Percyta run a scan” · “What do I need to tidy up in my Home Assistant?” · “Where is light.kitchen used?” · “Which integrations have risky access?”",
    ai_try_off: "AI access is still off above – until then no AI gets tools from HA Percyta.",
    ai_try_read: "“Start scan” is a change: choose “Allow changes” above. In “Read only” mode the AI works with the result of the last scan.",
    ai_h_rules: "Always – whatever is set here",
    ai_rule1: "HA Percyta never gives secrets, API keys, token values or IP addresses to an AI – only counts.",
    ai_rule2: "Signed-in administrators only – never through voice assistants without a user.",
    ai_rule3: "Deleting and removing is not possible through the AI.",
    ai_rule4: "Every call is logged (action history) – refused attempts too.",
    ai_rule5: "The AI sees the last scan; it changes nothing in your data unless you allow it.",
    ai_rule6: "Also through Home Assistant's general AI tools (e.g. “Home Assistant” in the MCP server, or Assist) the action ha_percyta.scan, the scan button and the interval select follow these settings. An AI never gets the report (ha_percyta.export) – only through HA Percyta's tools.",
    ait_percyta_care_status: "Maintenance need & open tasks", aid_percyta_care_status: "Value, level, open tasks and the biggest gain.",
    ait_percyta_findings: "List findings", aid_percyta_findings: "Filtered by status, area and severity.",
    ait_percyta_finding_detail: "Finding details", aid_percyta_finding_detail: "Affected objects of a finding.",
    ait_percyta_search: "Search", aid_percyta_search: "Integrations, apps, findings, cards, blueprints and entities.",
    ait_percyta_where_used: "Where is it used?", aid_percyta_where_used: "Automations, scripts, scenes, groups and dashboards for an entity.",
    ait_percyta_integrations: "Integrations & risk", aid_percyta_integrations: "Risk and access – secrets only as a count.",
    ait_percyta_apps: "Apps & risk", aid_percyta_apps: "Risk, access, CPU/RAM and size.",
    ait_percyta_storage: "Storage & database", aid_percyta_storage: "Usage, largest folders, database, backup.",
    ait_percyta_unused: "Leftovers & unused", aid_percyta_unused: "Orphaned, unused and unused extensions.",
    ait_percyta_users_tokens: "Users & tokens", aid_percyta_users_tokens: "Names, rights, token usage – without token values and IPs.",
    ait_percyta_log_errors: "Log errors", aid_percyta_log_errors: "Important errors and warnings.",
    ait_percyta_recent_actions: "Recent actions", aid_percyta_recent_actions: "What was recently changed with HA Percyta.",
    ait_percyta_scan_info: "Scan status", aid_percyta_scan_info: "Last scan, running, automatic scans.",
    ait_percyta_start_scan: "Start scan", aid_percyta_start_scan: "Starts a new scan.",
    ait_percyta_set_finding_status: "Set finding status", aid_percyta_set_finding_status: "Open, allowed, snoozed or hidden (in HA Percyta only).",
    ait_percyta_reload_integration: "Reload integration", aid_percyta_reload_integration: "E.g. an integration that does not start.",
    ait_percyta_disable_entities: "Disable entities", aid_percyta_disable_entities: "Can be enabled again under Entities – nothing is deleted.",
    ait_percyta_clear_tts_cache: "Clear TTS cache", aid_percyta_clear_tts_cache: "Delete stored spoken announcements.",
    set_saving: "Saving …", set_saved: "Saved",
    ck_intro: "Switch off checks you do not care about and exclude floors, areas or single objects – e.g. the Christmas lights or a test area. Anything switched off does not count towards the maintenance need and does not show up as a finding.",
    ck_h_types: "Checks", ck_types_h: "Untick = this check no longer runs. Its findings disappear with the next scan (they do not count as “resolved”).",
    ck_h_except: "Exceptions", ck_except_h: "Objects on these floors, in these areas and these single objects are not rated by any check – also entities assigned there only through their device. You set labels in the box below.",
    ck_h_labels: "Labels", ck_labels_h: "Objects with these labels are not rated by any check. A label on a device applies to all its entities, a label on an area to everything in that room. This is the same setting as under Reports › “🏷️ Intended exceptions with labels” and in the integration options.",
    ck_no_labels: "There are no labels in Home Assistant yet.", ck_labels_wait: "The labels show up after the first scan.", ck_label_t: "{n} finding(s) with this label",
    ck_labels_saved: "Labels saved – HA Percyta rescans.", ck_state_lb: "{n} label(s)",
    ck_floors: "Floors", ck_no_floors: "No floors set up.", ck_floor_t: "Excludes all {n} areas on this floor.", ck_via_floor: "Excluded via its floor",
    ck_areas: "Areas", ck_no_areas: "No areas set up.", ck_objs: "Single objects", ck_no_objs: "None yet.",
    ck_add_ph: "Entity, automation.…, dashboard:… or device:…", ck_add: "Add", ck_remove: "Remove",
    ck_save: "Save", ck_scan: "Rescan now", ck_next_scan: "applies from the next scan.",
    a_ai_tool: "AI tool", a_settings_ai: "AI access changed", a_settings_checks: "Checks changed",
    iss_public_sensitive: "Sensitive file type – public", iss_public_unused: "Public, not used anywhere", iss_battery_low: "Battery almost empty",
    iss_missing_icon_lib: "Icon library missing", kind_icon_lib: "Icon library", tp_missing_icon_libs: "Icon libraries",
    hacs_cat_icons: "Icon library", hacs_r_icons_used: "Icon library – its icons are used in dashboards or on entities.", hacs_r_icons_not_used: "Icon library – none of its icons appears in dashboards or on entities.", hacs_r_icon_lib: "Icon library whose prefix HA Percyta cannot recognise – usage unclear.",
    hacs_w_why_icons_not_used: "Reason: none of this icon library's icons appears in a dashboard or on an entity.", hacs_w_why_icon_lib: "Icon library whose prefix HA Percyta cannot recognise – HA Percyta cannot check its usage reliably.",
    ck_h_icons: "Icon libraries", ck_icons_h: "Icons with a prefix (e.g. mdi:, phu:, hue:) come from icon libraries. HA Percyta checks MDI icons for names that do not exist and reports icons whose library is not installed (anymore). Exclude intended cases here – a whole library or single icons.",
    ck_icons_wait: "The icon libraries show up after the first scan.", ck_icons_none: "Dashboards and entities use no icons with a prefix.",
    ck_il_builtin: "built in", ck_il_inst: "installed · {s}", ck_il_seen: "loaded in the browser", ck_il_missing: "not found", ck_il_unused: "installed, not used · {s}",
    ck_il_n: "{i} icons · used {n}×", ck_il_except: "Exclude", ck_il_excepted: "✓ Excluded",
    ck_il_unknown: "Icon library without a recognisable prefix: {s}. It counts as installed as soon as you open HA Percyta in a browser where it is loaded (e.g. after a dashboard).",
    ck_icons_single: "Single icons", ck_icons_add_ph: "e.g. mdi:old-icon or phu:light", ck_icons_flagged: "Reported: {l}",
    iss_unknown_icon: "Icon does not exist", iss_unknown_theme: "Theme does not exist", iss_unknown_view: "Target does not exist", iss_removed_user: "User removed",
    kind_file: "File", kind_dashboard_value: "Dashboard",
    tp_public_www_files: "Files", tp_low_batteries: "Batteries", tp_dashboard_icons: "Icons", tp_dashboard_themes: "Themes",
    tp_dashboard_navigation: "Links", tp_removed_users: "Users",
    e_hacs_busy: "This is being installed right now – please wait a moment.",
  },
};
Object.assign(STR.de, V13.de);
Object.assign(STR.en, V13.en);

// ---------- v1.2.4: Zuletzt beobachtet, Automation testen, Scan-Fortschritt ----------
const YSTR = {
  de: {
    fd_last: "Zuletzt beobachtet", fd_last_event: "letztes Auftreten", fd_last_scan: "beim letzten Scan",
    fd_seen_first: "🔎 Erstmals beobachtet", fd_seen_last: "🕒 Zuletzt beobachtet",
    au_testing: "⏳ Test läuft …", au_retest: "▶ Erneut testen",
    au_test_t: "Löst die Automation ohne Bedingungen aus – die Aktionen laufen wirklich – und zeigt danach, ob der Lauf geklappt hat.",
    at_wait_t: "Test läuft", at_wait: "Die Automation wurde ohne Bedingungen ausgelöst. HA Percyta wartet auf das Ergebnis des Laufs (max. 30 s) …",
    at_ok_t: "Test erfolgreich", at_ok: "Die Automation lief ohne Fehler bis zum Ende durch{d}.",
    at_ok_scan: "Der Befund wird neu geprüft – nach dem Scan verschwindet er, wenn der letzte Lauf fehlerfrei war.",
    at_error_t: "Test fehlgeschlagen", at_error_step: "Abgebrochen bei Schritt {s}.",
    at_trigger_t: "Auslösen fehlgeschlagen",
    at_skipped_t: "Nicht ausgeführt", at_skipped: "Home Assistant hat den Lauf übersprungen ({x}) – die Automation lief vermutlich gerade schon (Modus „single“ oder max. Läufe erreicht).",
    at_stopped_t: "Vorzeitig beendet", at_stopped: "Der Lauf endete ohne Fehler, aber vor dem Ende der Aktionen ({x}).",
    at_running_t: "Läuft noch", at_running: "Nach {n} s noch nicht fertig – die Automation wartet vermutlich (Verzögerung, Warten auf Auslöser). Das Ergebnis steht in der Ablaufverfolgung.",
    at_no_run_t: "Kein Lauf erkannt", at_no_run: "Innerhalb von {n} s ist kein neuer Lauf in der Ablaufverfolgung erschienen.",
    at_off: "Die Automation ist ausgeschaltet – schalte sie ein und teste erneut.",
    at_started_t: "Ausgelöst – Ergebnis nicht auswertbar", at_started: "Die Automation hat keine ID (YAML ohne „id:“), deshalb führt Home Assistant keine Ablaufverfolgung, die HA Percyta auswerten könnte.",
    at_failed_t: "Test nicht möglich", e_invalid_entity: "Ungültige Entität.", at_open: "Ablauf öffnen", at_dur: " ({t})", at_at: "Getestet {t}",
    sp_title: "Scan läuft", sp_left: "noch ca. {t}", sp_soon: "gleich fertig", sp_stepn: "Schritt {i} von {n}",
    sp_done: "Scan fertig", sp_done_in: "in {t}", sp_failed: "Scan fehlgeschlagen", sp_new: "Neuen Stand anzeigen",
    sp_tip: "Fortschritt des laufenden Scans. Die Restzeit schätzt HA Percyta aus der Dauer der Schritte beim letzten Scan.",
    sp_first: "erster Scan – Dauer wird gemessen",
    ss_integrations: "Integrationen", ss_addons: "Apps", ss_cards: "Custom Cards", ss_blueprints: "Blueprints",
    ss_config: "Dashboards & Konfiguration", ss_users: "Benutzer & Tokens", ss_errors: "Protokoll", ss_system: "System & Speicher",
    nav_home: "Übersicht", nav_care: "Pflege-Center",
    lm_entity: "Entität öffnen", lm_stay: "Dialog – du bleibst im Panel", lm_leave: "hier öffnen – verlässt das Panel",
    lm_newtab: "In neuem Tab öffnen", lm_copy: "Link kopieren", lm_copy_id: "Entitäts-ID kopieren",
    lm_more: "Weitere Ziele", lm_logbook: "Logbuch", lm_int_devices: "Geräte dieser Integration", lm_int_entities: "Entitäten dieser Integration",
    lm_devices_list: "Geräteliste dieser Integration", lm_entities_list: "Entitätenliste dieser Integration", lm_addon_logs: "Protokoll der App",
    fd_solve: "👉 Direkt zur Lösung", fd_solve_all: "Alle {n} betroffenen Objekte ›",
    f_select_page_t: "Alle Befunde auswählen, die gerade in der Liste stehen (passend zu Filtern und Suche).",
    fr_note: "Behobene Befunde der letzten 30 Tage – ältere fallen automatisch weg.",
    fr_clear_t: "Leert nur diese Liste in HA Percyta. Offene Befunde und Home Assistant bleiben unverändert.",
    fq_ph: "In Befunden suchen – z. B. Entität, Automation, Gerät, Fehlermeldung …", fq_clear: "Suche leeren",
    fq_info: "{n} von {m} Befunden passen", fq_none: "Kein Befund passt zur Suche.", fq_hit_items: "Treffer in betroffenen Objekten: {x}",
    fq_hit_details: "Treffer in den technischen Daten",
    au_on_t: "Automation einschalten – sie reagiert dann wieder auf ihre Auslöser.", au_off_t: "Automation ausschalten – sie reagiert dann nicht mehr auf ihre Auslöser.",
    au_state_off: "⏸ Ausgeschaltet",
    ss_database: "Datenbank", ss_backup: "Backups", ss_inventory: "Bestand & Zustand", ss_findings: "Befunde", ss_save: "Speichern",
  },
  en: {
    fd_last: "Last observed", fd_last_event: "last occurrence", fd_last_scan: "in the last scan",
    fd_seen_first: "🔎 First observed", fd_seen_last: "🕒 Last observed",
    au_testing: "⏳ Testing …", au_retest: "▶ Test again",
    au_test_t: "Triggers the automation without conditions – the actions really run – and then shows whether the run worked.",
    at_wait_t: "Test running", at_wait: "The automation was triggered without conditions. HA Percyta is waiting for the result of the run (max. 30 s) …",
    at_ok_t: "Test passed", at_ok: "The automation ran to the end without errors{d}.",
    at_ok_scan: "The finding is checked again – after the scan it disappears if the last run had no error.",
    at_error_t: "Test failed", at_error_step: "Stopped at step {s}.",
    at_trigger_t: "Triggering failed",
    at_skipped_t: "Not run", at_skipped: "Home Assistant skipped the run ({x}) – the automation was probably already running (mode “single” or max. runs reached).",
    at_stopped_t: "Ended early", at_stopped: "The run ended without an error, but before the end of the actions ({x}).",
    at_running_t: "Still running", at_running: "Not finished after {n} s – the automation is probably waiting (delay, wait for trigger). The result is in the trace.",
    at_no_run_t: "No run detected", at_no_run: "No new run appeared in the trace within {n} s.",
    at_off: "The automation is turned off – turn it on and test again.",
    at_started_t: "Triggered – result not available", at_started: "The automation has no ID (YAML without “id:”), so Home Assistant keeps no trace HA Percyta could evaluate.",
    at_failed_t: "Test not possible", e_invalid_entity: "Invalid entity.", at_open: "Open trace", at_dur: " ({t})", at_at: "Tested {t}",
    sp_title: "Scan running", sp_left: "approx. {t} left", sp_soon: "almost done", sp_stepn: "Step {i} of {n}",
    sp_done: "Scan finished", sp_done_in: "in {t}", sp_failed: "Scan failed", sp_new: "Show new results",
    sp_tip: "Progress of the running scan. HA Percyta estimates the remaining time from how long each step took in the last scan.",
    sp_first: "first scan – measuring duration",
    ss_integrations: "Integrations", ss_addons: "Apps", ss_cards: "Custom cards", ss_blueprints: "Blueprints",
    ss_config: "Dashboards & configuration", ss_users: "Users & tokens", ss_errors: "Log", ss_system: "System & storage",
    nav_home: "Overview", nav_care: "Care center",
    lm_entity: "Open entity", lm_stay: "dialog – you stay in the panel", lm_leave: "open here – leaves the panel",
    lm_newtab: "Open in new tab", lm_copy: "Copy link", lm_copy_id: "Copy entity ID",
    lm_more: "More targets", lm_logbook: "Logbook", lm_int_devices: "Devices of this integration", lm_int_entities: "Entities of this integration",
    lm_devices_list: "Device list of this integration", lm_entities_list: "Entity list of this integration", lm_addon_logs: "App log",
    fd_solve: "👉 Straight to the fix", fd_solve_all: "All {n} affected objects ›",
    f_select_page_t: "Select every finding currently in the list (matching filters and search).",
    fr_note: "Findings resolved in the last 30 days – older ones drop off automatically.",
    fr_clear_t: "Clears only this list in HA Percyta. Open findings and Home Assistant stay unchanged.",
    fq_ph: "Search findings – e.g. entity, automation, device, error message …", fq_clear: "Clear search",
    fq_info: "{n} of {m} findings match", fq_none: "No finding matches the search.", fq_hit_items: "Match in affected objects: {x}",
    fq_hit_details: "Match in the technical data",
    au_on_t: "Turn the automation on – it reacts to its triggers again.", au_off_t: "Turn the automation off – it no longer reacts to its triggers.",
    au_state_off: "⏸ Turned off",
    ss_database: "Database", ss_backup: "Backups", ss_inventory: "Inventory & state", ss_findings: "Findings", ss_save: "Saving",
  },
};
Object.assign(STR.de, YSTR.de);
Object.assign(STR.en, YSTR.en);

const XDOC = {
  de: {
    automation_invalid: {
      title: "Konfiguration ungültig",
      what: "{Obj} „{subject}“ läuft nicht: Home Assistant hat die Konfiguration beim Laden abgelehnt. Meldung: {verror}",
      cause: "Ein Pflichtfeld fehlt, ein Auslöser, eine Bedingung oder eine Aktion ist falsch geschrieben, eine benötigte Integration fehlt – oder das zugrunde liegende Blueprint wurde gelöscht bzw. geändert.",
      impact: "Sie ist „nicht verfügbar“ und wird nie ausgeführt – auch nicht von Hand.",
      steps: [
        "Öffne sie im Editor – oben steht die genaue Fehlermeldung (auch unter Einstellungen › Reparaturen).",
        "Korrigiere den genannten Teil oder stelle das fehlende Blueprint bzw. die fehlende Integration wieder her.",
        "Speichern und neu scannen: Der Befund erscheint dann unter „Zuletzt behoben“.",
      ],
    },
    automation_errors: {
      title: "Fehler beim Ausführen",
      what: "{Obj} „{subject}“ ist beim letzten Lauf mit einem Fehler abgebrochen ({errors} von {runs} gespeicherten Läufen fehlerhaft). Letzte Meldung: {error}",
      changed: "Seit diesem Lauf wurde sie geändert (z. B. ein Teil mit enabled: false abgeschaltet). Ob der Fehler weg ist, zeigt erst der nächste Lauf – bis dahin ist der Befund nur „niedrig“. Home Assistant behält die alten Läufe, bis neue sie ersetzen.",
      cause: "Eine Aktion ist fehlgeschlagen – z. B. war ein Gerät nicht erreichbar, eine Entität fehlt, eine Aktion bekam einen ungültigen Wert oder ein Template wirft einen Fehler.",
      impact: "Alle Schritte nach dem fehlerhaften werden nicht mehr ausgeführt (außer bei continue_on_error).",
      steps: [
        "Öffne die Ablaufverfolgung (Trace) – der fehlerhafte Schritt ist dort rot markiert.",
        "Unter „Betroffene Objekte“ steht je Lauf die Meldung und der Schritt (Spalte ID, z. B. action/2).",
        "Behebe die Ursache; bei unzuverlässigen Geräten hilft „continue_on_error: true“ am Schritt.",
        "Teste die Automation (⋮ › Ausführen) und scanne danach neu.",
      ],
    },
    automation_skipped: {
      title: "Ausführung übersprungen",
      what: "{Obj} „{subject}“ wurde {count}× ausgelöst, während sie noch lief – diese Läufe wurden verworfen (Modus: {mode}).",
      cause: "Im Modus „single“ (Standard) wird ein neuer Auslöser ignoriert, solange noch ein Lauf aktiv ist – z. B. wegen einer Verzögerung (delay) oder eines wait_for_trigger. Bei „queued“/„parallel“ wurde die Höchstzahl (max) erreicht.",
      impact: "Auslöser gehen verloren; scheinbar reagiert sie „manchmal nicht“.",
      steps: [
        "Prüfe, ob lange Wartezeiten (delay, wait) nötig sind.",
        "Stelle den Modus passend ein: „restart“ (neu starten), „queued“ (nacheinander) oder „parallel“.",
        "Ist das Verhalten gewollt, markiere den Befund als „Erlaubt“.",
      ],
    },
    automation_refs: {
      title: "Problematische Verweise",
      what: "{Obj} „{subject}“ verweist auf {count} Objekt(e), die fehlen oder nicht funktionieren: {issues}.",
      cause: "Entitäten wurden gelöscht, umbenannt oder deaktiviert, Geräte entfernt, Integrationen deinstalliert (deren Aktionen gibt es dann nicht mehr) oder Geräte sind offline.",
      impact: "Auslöser feuern nicht, Bedingungen sind nie erfüllt, Aktionen schlagen fehl – sie läuft ins Leere oder nur teilweise.",
      steps: [
        "Öffne „Betroffene Objekte“: „Problem“ nennt den Grund, „Teil“ zeigt, ob Auslöser, Bedingung oder Aktion betroffen ist, „Fundstelle“ den genauen Pfad.",
        "Fehlende Entitäten: neue ID eintragen – „Öffnen“ führt zum passenden Befund „Defekte Referenz“.",
        "Deaktivierte Entitäten/Geräte wieder aktivieren oder den Verweis entfernen; unbekannte Aktionen: Integration (wieder) installieren oder die Aktion ersetzen.",
        "Nicht verfügbare Entitäten: Gerät prüfen (Strom, Funk, Batterie).",
      ],
    },
    automations_off: {
      title: "Ausgeschaltete Automationen",
      what: "{count} Automation(en) sind ausgeschaltet und laufen deshalb nie.",
      cause: "Sie wurden von Hand, per Skript/Automation oder über initial_state: off ausgeschaltet.",
      impact: "Kein Fehler – aber vergessene, ausgeschaltete Automationen sind ein häufiger Grund für „das lief doch früher“.",
      steps: [
        "Prüfe die Liste unter „Betroffene Objekte“: Seit wann ist welche Automation aus?",
        "Benötigte wieder einschalten, nicht mehr benötigte löschen.",
        "Ist alles so gewollt, markiere den Befund als „Erlaubt“.",
      ],
    },
    db_orphans: {
      title: "Datenleichen in der Datenbank",
      what: "{count} Entität(en), die es nicht mehr gibt, belegen noch {rows} Zeilen (Verlauf/Statistik) in der Datenbank.",
      cause: "Beim Löschen oder Umbenennen einer Entität bleibt ihre Langzeitstatistik dauerhaft erhalten; der Verlauf bleibt bis zum Ende der Aufbewahrungszeit.",
      impact: "Belegt Speicher, vergrößert Backups; alte Statistiken tauchen z. B. im Energie-Dashboard oder in Statistik-Karten auf.",
      steps: [
        "Öffne in der Box „Datenbank (Recorder)“ den Bereich „Datenleichen“ (Button oben rechts).",
        "Gehört eine Datenleiche zu einem ersetzten Gerät? Dann „Entität ersetzen“ – die neue Entität übernimmt Verlauf und Statistik.",
        "Sonst auswählen und löschen – vorher wird eine Sicherung erstellt.",
      ],
    },
  },
  en: {
    automation_invalid: {
      title: "Invalid configuration",
      what: "{Obj} “{subject}” does not run: Home Assistant rejected its configuration while loading. Message: {verror}",
      cause: "A required field is missing, a trigger, condition or action is misspelled, a required integration is missing – or the underlying blueprint was deleted or changed.",
      impact: "It is “unavailable” and never runs – not even manually.",
      steps: [
        "Open it in the editor – the exact error message is shown at the top (also under Settings › Repairs).",
        "Fix the mentioned part or restore the missing blueprint or integration.",
        "Save and rescan: the finding then shows up under “Recently resolved”.",
      ],
    },
    automation_errors: {
      title: "Error while running",
      what: "{Obj} “{subject}” stopped with an error on its last run ({errors} of {runs} stored runs failed). Last message: {error}",
      changed: "It has been changed since that run (e.g. a part switched off with enabled: false). Only the next run shows whether the error is gone – until then the finding is only “low”. Home Assistant keeps the old runs until new ones replace them.",
      cause: "An action failed – e.g. a device was unreachable, an entity is missing, an action got an invalid value or a template raises an error.",
      impact: "All steps after the failing one are not executed (unless continue_on_error is set).",
      steps: [
        "Open the trace – the failing step is highlighted in red.",
        "“Affected objects” lists the message and step per run (column ID, e.g. action/2).",
        "Fix the cause; for unreliable devices “continue_on_error: true” on the step helps.",
        "Test it (⋮ › Run) and rescan afterwards.",
      ],
    },
    automation_skipped: {
      title: "Runs skipped",
      what: "{Obj} “{subject}” was triggered {count}× while it was still running – these runs were dropped (mode: {mode}).",
      cause: "In mode “single” (default) a new trigger is ignored while a run is still active – e.g. because of a delay or wait_for_trigger. With “queued”/“parallel” the maximum (max) was reached.",
      impact: "Triggers get lost; it seems to “sometimes not react”.",
      steps: [
        "Check whether long waits (delay, wait) are necessary.",
        "Choose a suitable mode: “restart”, “queued” (one after another) or “parallel”.",
        "If the behaviour is intended, mark the finding as “Allowed”.",
      ],
    },
    automation_refs: {
      title: "Problematic references",
      what: "{Obj} “{subject}” refers to {count} object(s) that are missing or not working: {issues}.",
      cause: "Entities were deleted, renamed or disabled, devices removed, integrations uninstalled (their actions no longer exist) or devices are offline.",
      impact: "Triggers do not fire, conditions are never met, actions fail – it runs into nothing or only partially.",
      steps: [
        "Open “Affected objects”: “Problem” names the reason, “Part” shows whether a trigger, condition or action is affected, “Location” the exact path.",
        "Missing entities: enter the new ID – “Open” leads to the matching “Broken reference” finding.",
        "Re-enable disabled entities/devices or remove the reference; unknown actions: (re)install the integration or replace the action.",
        "Unavailable entities: check the device (power, radio, battery).",
      ],
    },
    automations_off: {
      title: "Automations turned off",
      what: "{count} automation(s) are turned off and therefore never run.",
      cause: "They were turned off manually, by a script/automation or via initial_state: off.",
      impact: "Not an error – but forgotten, disabled automations are a common reason for “this used to work”.",
      steps: [
        "Check the list under “Affected objects”: which automation has been off since when?",
        "Turn the needed ones back on, delete the ones no longer needed.",
        "If everything is intended, mark the finding as “Allowed”.",
      ],
    },
    db_orphans: {
      title: "Orphaned data in the database",
      what: "{count} entity(ies) that no longer exist still occupy {rows} rows (history/statistics) in the database.",
      cause: "When an entity is deleted or renamed, its long-term statistics are kept forever; history stays until the retention period ends.",
      impact: "Uses space, makes backups larger; old statistics show up e.g. in the energy dashboard or statistics cards.",
      steps: [
        "In the “Database (Recorder)” section open “Orphaned data” (button at the top right).",
        "Does an orphan belong to a replaced device? Use “Replace entity” – the new entity takes over history and statistics.",
        "Otherwise select and delete them – a backup is created first.",
      ],
    },
  },
};
Object.assign(FDOC.de, XDOC.de);
Object.assign(FDOC.en, XDOC.en);
Object.assign(FDOC.de, {"dashboard_refs": {"title": "Dashboard mit fehlenden Entitäten", "what": "Im Dashboard „{subject}“ zeigen {count} Karte(n)/Einträge auf Entitäten oder Bereiche, die es nicht mehr gibt.", "cause": "Die Entität wurde gelöscht oder umbenannt, das Dashboard verweist noch auf die alte ID.", "impact": "Die Karte zeigt einen Fehler oder bleibt leer.", "steps": ["Unter „Betroffene Objekte“ steht, in welcher Ansicht und Karte die ID steckt.", "Dashboard öffnen, Karte bearbeiten und die ID ersetzen oder entfernen."]}, "dashboard_resources": {"title": "Dashboard-Ressourcen prüfen", "what": "{count} Dashboard-Ressource(n) sind doppelt eingetragen oder ihre Datei fehlt.", "cause": "Doppelt: meist eine Custom Card, die nach einem Update mit neuer Versionsnummer (?v=…) erneut eingetragen wurde. Datei fehlt: die Karte wurde gelöscht, der Eintrag blieb.", "impact": "Doppelte Einträge laden die Karte mehrfach (Konflikte, langsamer). Fehlende Dateien erzeugen Fehler beim Laden.", "steps": ["Ressourcen öffnen (Einstellungen › Dashboards › ⋮ › Ressourcen).", "Bei doppelten Einträgen den älteren löschen, fehlende Dateien entfernen oder neu installieren."]}, "energy_refs": {"title": "Energie-Dashboard: Sensor fehlt", "what": "Das Energie-Dashboard nutzt {count} Sensor(en), die es nicht mehr gibt.", "cause": "Ein Zähler oder Preis-Sensor wurde gelöscht oder umbenannt.", "impact": "Diese Werte fehlen im Energie-Dashboard; Summen und Kosten stimmen nicht.", "steps": ["Energie-Einstellungen öffnen.", "Den alten Sensor durch den neuen ersetzen oder den Eintrag entfernen."]}, "area_sensor_refs": {"title": "Bereichs-Sensor fehlt", "what": "Bei {count} Bereich(en) ist ein Temperatur- oder Feuchte-Sensor eingetragen, den es nicht mehr gibt.", "cause": "Der Sensor wurde gelöscht oder umbenannt.", "impact": "Die Bereichs-Anzeige zeigt keinen Wert.", "steps": ["Bereich öffnen (Link unter „Betroffene Objekte“).", "Neuen Sensor wählen oder das Feld leeren."]}, "empty_areas": {"title": "Leere Bereiche", "what": "{count} Bereich(e) haben keine Geräte und Entitäten und werden in keiner Automation, keinem Skript und keinem Dashboard verwendet.", "cause": "Der Bereich wurde angelegt, aber nie genutzt – oder alles darin wurde verschoben oder gelöscht.", "impact": "Kein Fehler – nur Ballast in Listen und Auswahlfeldern.", "steps": ["Wird der Bereich noch gebraucht, „Erlaubt“ wählen.", "Sonst mit „🗑️ Löschen …“ entfernen."]}, "empty_floors": {"title": "Leere Etagen", "what": "{count} Etage(n) haben keine Bereiche und werden in keiner Automation und keinem Skript verwendet.", "cause": "Die Etage wurde angelegt, aber kein Bereich zugeordnet.", "impact": "Kein Fehler – nur Ballast.", "steps": ["Bereiche der Etage zuordnen oder „Erlaubt“ wählen.", "Sonst mit „🗑️ Löschen …“ entfernen."]}, "unused_labels": {"title": "Ungenutzte Labels", "what": "{count} Label(s) sind an nichts vergeben und werden in keiner Automation und keinem Skript verwendet.", "cause": "Das Label wurde angelegt, aber nicht (mehr) vergeben. Labels, die Percyta ignorieren soll, zählen als genutzt.", "impact": "Kein Fehler – nur Ballast in der Label-Auswahl.", "steps": ["Wird das Label noch gebraucht, „Erlaubt“ wählen.", "Sonst mit „🗑️ Löschen …“ entfernen."]}, "unused_blueprints": {"title": "Ungenutzte Blueprints", "what": "{count} Blueprint(s) werden von keiner Automation und keinem Skript verwendet.", "cause": "Der Blueprint wurde importiert, aber nicht (mehr) benutzt.", "impact": "Kein Fehler – nur Ballast im Blueprint-Ordner.", "steps": ["Wird er noch gebraucht, „Erlaubt“ wählen.", "Sonst mit „🗑️ Löschen …“ entfernen (löscht die YAML-Datei)."]}});
Object.assign(FDOC.en, {"dashboard_refs": {"title": "Dashboard with missing entities", "what": "In the dashboard “{subject}”, {count} card(s)/entries point to entities or areas that no longer exist.", "cause": "The entity was deleted or renamed; the dashboard still uses the old ID.", "impact": "The card shows an error or stays empty.", "steps": ["“Affected objects” shows the view and card that contain the ID.", "Open the dashboard, edit the card and replace or remove the ID."]}, "dashboard_resources": {"title": "Check dashboard resources", "what": "{count} dashboard resource(s) are listed more than once or their file is missing.", "cause": "Duplicate: usually a custom card added again with a new version (?v=…) after an update. File missing: the card was deleted, the entry stayed.", "impact": "Duplicates load the card several times (conflicts, slower). Missing files cause loading errors.", "steps": ["Open resources (Settings › Dashboards › ⋮ › Resources).", "Delete the older duplicate; remove or reinstall missing files."]}, "energy_refs": {"title": "Energy dashboard: sensor missing", "what": "The energy dashboard uses {count} sensor(s) that no longer exist.", "cause": "A meter or price sensor was deleted or renamed.", "impact": "These values are missing in the energy dashboard; totals and costs are wrong.", "steps": ["Open the energy settings.", "Replace the old sensor with the new one or remove the entry."]}, "area_sensor_refs": {"title": "Area sensor missing", "what": "{count} area(s) use a temperature or humidity sensor that no longer exists.", "cause": "The sensor was deleted or renamed.", "impact": "The area shows no value.", "steps": ["Open the area (link under “Affected objects”).", "Pick a new sensor or clear the field."]}, "empty_areas": {"title": "Empty areas", "what": "{count} area(s) have no devices and entities and are not used in any automation, script or dashboard.", "cause": "The area was created but never used – or everything in it was moved or deleted.", "impact": "No error – just clutter in lists and pickers.", "steps": ["Still needed? Choose “Allowed”.", "Otherwise remove it with “🗑️ Delete …”."]}, "empty_floors": {"title": "Empty floors", "what": "{count} floor(s) have no areas and are not used in any automation or script.", "cause": "The floor was created but no area was assigned.", "impact": "No error – just clutter.", "steps": ["Assign areas or choose “Allowed”.", "Otherwise remove it with “🗑️ Delete …”."]}, "unused_labels": {"title": "Unused labels", "what": "{count} label(s) are not assigned to anything and not used in any automation or script.", "cause": "The label was created but is not (or no longer) assigned. Labels Percyta should ignore count as used.", "impact": "No error – just clutter in the label picker.", "steps": ["Still needed? Choose “Allowed”.", "Otherwise remove it with “🗑️ Delete …”."]}, "unused_blueprints": {"title": "Unused blueprints", "what": "{count} blueprint(s) are not used by any automation or script.", "cause": "The blueprint was imported but is not (or no longer) used.", "impact": "No error – just clutter in the blueprint folder.", "steps": ["Still needed? Choose “Allowed”.", "Otherwise remove it with “🗑️ Delete …” (deletes the YAML file)."]}});
// v1.3.0
Object.assign(FDOC.de, {
  public_www_files: { title: "Öffentliche Dateien in www", what: "{count} Datei(en) in /config/www sind ohne Anmeldung unter /local/… abrufbar – {sensitive} davon sind heikle Dateitypen (Konfiguration, Daten, Logs, Dokumente, Schlüssel), {unused} weitere werden nirgends verwendet.", cause: "Alles in /config/www liefert Home Assistant ohne Anmeldung aus. Oft liegen dort Kopien, Kamera-Schnappschüsse oder Reste von alten Karten.", impact: "Wer die Adresse kennt oder errät, kann die Dateien abrufen – auch von außen, wenn Home Assistant aus dem Internet erreichbar ist.", steps: ["Heikle Dateien aus /config/www entfernen oder an einen nicht öffentlichen Ort verschieben.", "Ungenutzte Dateien löschen, wenn sie nicht mehr gebraucht werden.", "Bilder für Dashboards dürfen bleiben – dann „Erlaubt“ wählen."] },
  low_batteries: { title: "Batterien fast leer", what: "{count} Gerät(e) melden eine fast leere Batterie (unter {threshold} %).", cause: "Batteriebetriebene Sensoren, Schalter oder Schlösser.", impact: "Das Gerät fällt bald aus – Automationen, die darauf reagieren, laufen dann nicht mehr.", steps: ["Batterie tauschen.", "Unter „Betroffene Objekte“ steht der aktuelle Stand je Gerät."] },
  missing_icon_libs: { title: "Icon-Bibliothek fehlt", what: "{icons} Icon(s) mit {count} Kürzel(n) stammen aus einer Icon-Bibliothek, die HA Percyta nicht findet.", cause: "Die Icon-Bibliothek (meist per Marketplace/HACS installiert) wurde entfernt oder nie installiert – oder ihr Kürzel ist im Code nicht erkennbar und das Panel wurde seitdem nicht in einem Browser geöffnet, in dem sie geladen war.", impact: "Dashboards und Entitäten zeigen an diesen Stellen kein Icon.", steps: ["Unter „Betroffene Objekte“ steht, wo die Icons stecken.", "Bibliothek wieder installieren oder die Icons durch andere ersetzen.", "Ist das gewollt (z. B. eine Bibliothek, die HA Percyta nicht erkennt): unter Pflege-Center › ⚙️ › Prüfungen & Ausnahmen › Icon-Bibliotheken ausnehmen."] },
  dashboard_icons: { title: "Dashboards: Icon gibt es nicht", what: "{count} Icon(s) in Dashboards gibt es im Frontend nicht.", cause: "Tippfehler im Icon-Namen oder ein Icon, das in einer neueren MDI-Version umbenannt wurde.", impact: "An der Stelle erscheint kein Icon.", steps: ["Dashboard öffnen (unter „Betroffene Objekte“) und das Icon neu wählen.", "Gewollt (z. B. ein Icon, das erst eine neuere Frontend-Version kennt)? Unter Pflege-Center › ⚙️ › Prüfungen & Ausnahmen › Icon-Bibliotheken das Icon ausnehmen."] },
  dashboard_themes: { title: "Dashboards: Theme gibt es nicht", what: "{count} Theme(s), die in Dashboards eingetragen sind, gibt es nicht.", cause: "Das Theme wurde gelöscht oder umbenannt.", impact: "Die Ansicht oder Karte nutzt das Standard-Theme.", steps: ["Theme wieder installieren oder in der Ansicht/Karte ein vorhandenes wählen."] },
  dashboard_navigation: { title: "Dashboards: Link ins Leere", what: "{count} Link(s) in Dashboards führen zu Ansichten oder Dashboards, die es nicht gibt.", cause: "Die Ansicht wurde umbenannt oder gelöscht, der Link blieb.", impact: "Ein Tipp auf die Karte führt auf eine leere Seite.", steps: ["Karte bearbeiten und den Pfad (navigation_path) anpassen."] },
  removed_users: { title: "Dashboards: gelöschter Benutzer", what: "{count} Sichtbarkeits-Regel(n) in Dashboards nennen Benutzer, die es nicht mehr gibt.", cause: "Der Benutzer wurde gelöscht, die Regel blieb.", impact: "Kein Fehler – aber die Regel wirkt nicht mehr wie gedacht.", steps: ["Ansicht/Karte bearbeiten und die Sichtbarkeit anpassen."] },
});
Object.assign(FDOC.en, {
  public_www_files: { title: "Public files in www", what: "{count} file(s) in /config/www can be fetched without login under /local/… – {sensitive} of them are sensitive file types (configuration, data, logs, documents, keys), {unused} more are not used anywhere.", cause: "Home Assistant serves everything in /config/www without login. Copies, camera snapshots or leftovers of old cards often end up there.", impact: "Anyone who knows or guesses the address can fetch the files – also from outside if Home Assistant is reachable from the internet.", steps: ["Remove sensitive files from /config/www or move them to a non-public place.", "Delete unused files you no longer need.", "Images for dashboards may stay – then choose “Allowed”."] },
  low_batteries: { title: "Batteries almost empty", what: "{count} device(s) report an almost empty battery (below {threshold} %).", cause: "Battery-powered sensors, switches or locks.", impact: "The device will stop working soon – automations relying on it will not run.", steps: ["Replace the battery.", "“Affected objects” shows the current level per device."] },
  missing_icon_libs: { title: "Icon library missing", what: "{icons} icon(s) with {count} prefix(es) come from an icon library HA Percyta cannot find.", cause: "The icon library (usually installed via Marketplace/HACS) was removed or never installed – or its prefix cannot be recognised in its code and the panel has not been opened since in a browser where it was loaded.", impact: "Dashboards and entities show no icon at these places.", steps: ["“Affected objects” shows where the icons are used.", "Reinstall the library or replace the icons.", "Intended (e.g. a library HA Percyta does not recognise)? Exclude it under Care center › ⚙️ › Checks & exceptions › Icon libraries."] },
  dashboard_icons: { title: "Dashboards: icon does not exist", what: "{count} icon(s) in dashboards do not exist in the frontend.", cause: "A typo in the icon name or an icon renamed in a newer MDI version.", impact: "No icon is shown there.", steps: ["Open the dashboard (under “Affected objects”) and pick the icon again.", "Intended (e.g. an icon only a newer frontend knows)? Exclude the icon under Care center › ⚙️ › Checks & exceptions › Icon libraries."] },
  dashboard_themes: { title: "Dashboards: theme does not exist", what: "{count} theme(s) set in dashboards do not exist.", cause: "The theme was deleted or renamed.", impact: "The view or card uses the default theme.", steps: ["Reinstall the theme or pick an existing one in the view/card."] },
  dashboard_navigation: { title: "Dashboards: link to nowhere", what: "{count} link(s) in dashboards lead to views or dashboards that do not exist.", cause: "The view was renamed or deleted, the link stayed.", impact: "Tapping the card opens an empty page.", steps: ["Edit the card and fix the path (navigation_path)."] },
  removed_users: { title: "Dashboards: removed user", what: "{count} visibility rule(s) in dashboards name users that no longer exist.", cause: "The user was deleted, the rule stayed.", impact: "No error – but the rule no longer works as intended.", steps: ["Edit the view/card and adjust the visibility."] },
});

// „Gewollt so?“ – kurzer Hinweis, wie man gewollte Zustände mit HA-eigenen Mitteln kennzeichnet.
const INTENT = {
  de: {
    unavailable_entities: "Gerät nur zeitweise an (Drucker, Bewässerung)? Gib Gerät oder Bereich in Home Assistant ein Label und wähle es unter Reports › „🏷️ Gewollte Ausnahmen mit Labels“. Dauerhaft weg? Deaktivieren oder entfernen.",
    integration_not_loaded: "Gerät absichtlich aus oder in der Schublade? Integrationseintrag in Home Assistant deaktivieren (Integration › ⋮ › Deaktivieren) – deaktivierte Einträge zählen nicht.",
    unused_automation: "Soll sie möglichst nie auslösen (Wasser, Rauch, Alarm)? Solche Schutz-Automationen erkennt Percyta an der Geräteklasse der Auslöser und zählt sie nicht. Sonst: Label (Reports › „🏷️ Gewollte Ausnahmen mit Labels“) oder „Erlaubt“.",
    unused_script: "Nur selten gebraucht? Label (Reports › „🏷️ Gewollte Ausnahmen mit Labels“) oder „Erlaubt“.",
    automation_refs: "Gerät zeitweise aus? Entitäten mit einem ignorierten Label (Reports › „🏷️ Gewollte Ausnahmen mit Labels“) erscheinen hier nicht.",
    automations_off: "Bewusst aus? Dann ist das nur ein Hinweis – er zählt nicht zum Pflegebedarf.",
    empty_areas: "Für später angelegt? „Erlaubt“ wählen – oder dem Bereich ein ignoriertes Label geben.",
    unused_labels: "Labels, die Percyta ignorieren soll, gelten als genutzt und erscheinen hier nicht.",
  },
  en: {
    unavailable_entities: "Device only on now and then (printer, irrigation)? Give the device or area a label in Home Assistant and choose it under Reports › “🏷️ Intended exceptions with labels”. Gone for good? Disable or remove.",
    integration_not_loaded: "Device off or in the drawer on purpose? Disable the integration entry in Home Assistant (integration › ⋮ › Disable) – disabled entries don't count.",
    unused_automation: "Should it ideally never fire (water, smoke, alarm)? Percyta recognises such safety automations by the device class of their triggers and doesn't count them. Otherwise: label (Reports › “🏷️ Intended exceptions with labels”) or “Allowed”.",
    unused_script: "Only needed rarely? Label (Reports › “🏷️ Intended exceptions with labels”) or “Allowed”.",
    automation_refs: "Device off now and then? Entities with an ignored label (Reports › “🏷️ Intended exceptions with labels”) don't show up here.",
    automations_off: "Turned off on purpose? Then this is only a note – it doesn't count towards the maintenance need.",
    empty_areas: "Created for later? Choose “Allowed” – or give the area an ignored label.",
    unused_labels: "Labels Percyta should ignore count as used and don't show up here.",
  },
};

FDOC.de.unused_automation.blocked = "Laut den letzten Ablaufverfolgungen wurde sie {cond_blocked}× ausgelöst, aber ihre Bedingungen waren nicht erfüllt.";
FDOC.en.unused_automation.blocked = "According to the latest traces it was triggered {cond_blocked}× but its conditions were not met.";
FDOC.de.unused_script.blocked = FDOC.de.unused_automation.blocked;
FDOC.en.unused_script.blocked = FDOC.en.unused_automation.blocked;
Object.assign(TYPE_ICON, {
  automation_invalid: "⛔", automation_errors: "💥", automation_skipped: "⏭️", automation_refs: "🧷",
  automations_off: "⏸️", db_orphans: "🧟", orphaned_devices: "📵",
});
FDOC.de.orphaned_devices = {
  title: "Verwaiste Geräte",
  what: "{count} Gerät(e) gehören zu einer Integration, die es nicht mehr gibt.",
  cause: "Die Integration wurde gelöscht, aber ihre Geräteeinträge sind in der Geräte-Registry übrig geblieben.",
  impact: "Sie tauchen in Gerätelisten, Bereichen und Auswahlfeldern auf, liefern aber nichts mehr.",
  steps: [
    "Prüfe unter „Betroffene Objekte“, ob ein Gerät noch gebraucht wird (z. B. weil du die Integration neu einrichten willst).",
    "Nicht mehr benötigte Geräte mit „Geräte entfernen“ löschen – ihre Entitäten werden dabei mit entfernt.",
  ],
};
FDOC.en.orphaned_devices = {
  title: "Orphaned devices",
  what: "{count} device(s) belong to an integration that no longer exists.",
  cause: "The integration was deleted, but its device entries were left behind in the device registry.",
  impact: "They show up in device lists, areas and pickers but no longer deliver anything.",
  steps: [
    "Check under “Affected objects” whether a device is still needed (e.g. because you want to set the integration up again).",
    "Remove devices you no longer need with “Remove devices” – their entities are removed as well.",
  ],
};
const REVEAL_SECONDS = 20;
// Aktionen, die als Hintergrund-Auftrag mit Fortschritt laufen (Fenster darf geschlossen werden).
const JOB_TYPES = new Set(["ha_percyta/db_purge", "ha_percyta/db_replace", "ha_percyta/db_rename", "ha_percyta/db_cleanup",
  "ha_percyta/registry_remove", "ha_percyta/device_remove", "ha_percyta/db_backup"]); // so lange bleibt ein aufgedecktes Secret sichtbar

class HaPercytaPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._data = null;
    this._error = null;
    this._search = "";
    this._mode = "single";
    this._width = "full";
    this._suppressAccordion = false;
    this._autoScanPending = false;
    this._scrollHandler = (e) => this._evaluateTopButton(e);
    try {
      const m = window.localStorage.getItem(LS_MODE);
      if (m === "single" || m === "accordion") this._mode = m;
      const w = window.localStorage.getItem(LS_WIDTH);
      if (w === "full" || w === "narrow") this._width = w;
    } catch (e) {}
    // Zuletzt eingestellte Ansicht (bleibt auch erhalten, wenn man das Panel verlässt).
    this._storedView = this._readStoredView();
    this._sortMem = (this._storedView && this._storedView.sort) || {};
  }

  _readStoredView() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(LS_VIEW) || "null");
      if (!raw || typeof raw !== "object" || typeof raw.open !== "object" || !raw.open) return null;
      return { open: raw.open, why: !!raw.why, sort: raw.sort && typeof raw.sort === "object" ? raw.sort : {}, scroll: [] };
    } catch (e) {
      return null;
    }
  }

  // Ansicht speichern (kurz verzögert, damit mehrere Änderungen zusammengefasst werden).
  _queueSaveView() {
    clearTimeout(this._saveViewTimer);
    this._saveViewTimer = setTimeout(() => this._saveView(), 150);
  }

  _saveView() {
    // Während einer Suche öffnen sich Boxen automatisch – das ist keine gewählte Ansicht.
    if (this._search) return;
    const content = this.shadowRoot.getElementById("content");
    const view = content && this._captureView(content);
    if (!view) return;
    this._storedView = { open: view.open, why: view.why, sort: this._sortMem || {}, scroll: [] };
    try {
      window.localStorage.setItem(LS_VIEW, JSON.stringify({ open: view.open, why: view.why, sort: this._sortMem || {} }));
    } catch (e) {}
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) {
      this._built = true;
      this._build();
    }
    this._subscribeScan();
    this._maybeAutoScan();
    if (!this._iconLibTimer) this._iconLibTimer = setTimeout(() => this._reportIconLibs(), 4000);
  }

  set panel(panel) {
    this._panel = panel;
  }

  // Logo einmalig laden und als Data-URL halten (damit es auch im HTML-Download enthalten ist).
  _loadLogo() {
    if (this._logoRequested) return;
    this._logoRequested = true;
    fetch(LOGO_URL)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("logo"))))
      .then((blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      }))
      .then((dataUrl) => {
        this._logo = dataUrl;
        const slot = this.shadowRoot.querySelector(".title-logo-slot");
        if (slot) slot.replaceWith(this._logoNode());
      })
      .catch(() => {});
  }

  _logoNode() {
    if (this._logo) {
      return this._el("img", { class: "title-logo title-logo-slot", attrs: { src: this._logo, alt: "HA Percyta" } });
    }
    return this._el("span", { class: "title-logo-slot", text: "🛡️" });
  }

  connectedCallback() {
    this._loadLogo();
    window.addEventListener("scroll", this._scrollHandler, true);
    window.addEventListener("resize", this._scrollHandler);
    this._keyHandler = this._keyHandler || ((e) => {
      if (e.key !== "Escape") return;
      if (this._linkMenuEl) { this._closeLinkMenu(); return; }
      if (this._modal) { this._closeModal(); return; }
      if (!this._detailId && !this._resolvedKey && !this._page) return;
      const t = e.composedPath && e.composedPath()[0];
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || "")) return;
      this._closeDetail();
    });
    window.addEventListener("keydown", this._keyHandler);
    // Zurück-Taste (Maus/Browser) führt aus Unterseiten (Pflege-Center, Befund) zurück.
    this._popHandler = this._popHandler || ((e) => this._onPopState(e));
    window.addEventListener("popstate", this._popHandler);
    this._navDepth = (history.state && history.state.percyta) || 0;
    // Aufgedeckte Secrets verschwinden, sobald der Tab in den Hintergrund geht.
    this._visHandler = this._visHandler || (() => { if (document.hidden) this._hideSecrets(); });
    document.addEventListener("visibilitychange", this._visHandler);
    this._autoScanPending = true;
    // Sprungadressen (#care, #care:<Kachel>, #report:<Box>, #ai, #checks) – z. B. aus der Dashboard-Card.
    this._hashHandler = this._hashHandler || (() => setTimeout(() => this._applyHash(), 0));
    window.addEventListener("location-changed", this._hashHandler);
    window.addEventListener("hashchange", this._hashHandler);
    setTimeout(() => this._applyHash(), 0);
    if (this._hass) this._subscribeScan();
    this._maybeAutoScan();
  }

  disconnectedCallback() {
    // Beim Verlassen des Panels die aktuelle Ansicht sofort sichern.
    clearTimeout(this._saveViewTimer);
    if (this._built) this._saveView();
    window.removeEventListener("scroll", this._scrollHandler, true);
    window.removeEventListener("resize", this._scrollHandler);
    if (this._keyHandler) window.removeEventListener("keydown", this._keyHandler);
    if (this._popHandler) window.removeEventListener("popstate", this._popHandler);
    if (this._visHandler) document.removeEventListener("visibilitychange", this._visHandler);
    if (this._hashHandler) {
      window.removeEventListener("location-changed", this._hashHandler);
      window.removeEventListener("hashchange", this._hashHandler);
    }
    this._unsubscribeScan();
    this._closeLinkMenu();
    this._hideSecrets();
  }

  _maybeAutoScan() {
    if (!this._built || !this._hass || !this._autoScanPending) return;
    if (!this.isConnected) return;
    this._autoScanPending = false;
    // Zuerst letzten Stand zeigen, dann im Hintergrund neu scannen.
    this._loadReport().then(() => this._runScan());
  }

  // ---------- i18n ----------
  _lang() {
    const l =
      (this._hass && (this._hass.language || (this._hass.locale && this._hass.locale.language))) ||
      "en";
    return String(l).toLowerCase().startsWith("de") ? "de" : "en";
  }

  _t(key) {
    const L = this._lang();
    return (STR[L] && STR[L][key]) != null ? STR[L][key] : STR.en[key] != null ? STR.en[key] : key;
  }

  _ti(key, vars) {
    let s = this._t(key);
    for (const k in vars) s = s.replace("{" + k + "}", vars[k]);
    return s;
  }

  // Wie _ti, aber der Wert von {hl} wird als eigener, grün hervorgehobener Knoten eingesetzt.
  _tiNodes(key, vars, hl) {
    const rest = Object.assign({}, vars);
    delete rest[hl];
    let s = this._t(key);
    for (const k in rest) s = s.replace("{" + k + "}", rest[k]);
    const [before, ...after] = s.split("{" + hl + "}");
    if (!after.length) return [document.createTextNode(s)];
    return [document.createTextNode(before), this._el("b", { class: "est-hl", text: String(vars[hl]) }), document.createTextNode(after.join("{" + hl + "}"))];
  }

  // ---------- DOM-Helfer ----------
  _el(tag, opts = {}, children = []) {
    const node = document.createElement(tag);
    if (opts.class) node.className = opts.class;
    if (opts.text != null) node.textContent = opts.text;
    if (opts.attrs) for (const k in opts.attrs) node.setAttribute(k, opts.attrs[k]);
    if (opts.style) node.style.cssText = opts.style;
    for (const c of [].concat(children)) if (c) node.appendChild(c);
    return node;
  }

  _fmtBytes(n) {
    if (n == null || isNaN(n)) return "—";
    let v = Number(n);
    const units = ["B", "KB", "MB", "GB", "TB", "PB"];
    let i = 0;
    while (Math.abs(v) >= 1024 && i < units.length - 1) {
      v /= 1024;
      i++;
    }
    return v.toFixed(1) + " " + units[i];
  }

  _pct(n) {
    return n == null ? "—" : n + " %";
  }

  _num(v) {
    if (typeof v === "number") return isNaN(v) ? null : v;
    if (v == null) return null;
    const m = String(v).replace(/\s/g, "").match(/-?\d+(?:[.,]\d+)?/);
    if (!m) return null;
    const n = parseFloat(m[0].replace(",", "."));
    return isNaN(n) ? null : n;
  }

  _usageClass(percent) {
    if (percent == null) return "ok";
    if (percent >= 90) return "crit";
    if (percent >= 70) return "warn";
    return "ok";
  }

  _meter(percent, cls) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    return this._el("div", { class: "meter" }, [
      this._el("span", { class: cls || this._usageClass(percent), style: `width:${p}%` }),
    ]);
  }

  _sharePct(value, max) {
    if (!value || value <= 0) return 0;
    const r = Math.max(0, Math.min(1, value / (max || 1)));
    return Math.max(Math.sqrt(r) * 100, 2);
  }

  _riskBadge(level) {
    return this._el("span", { class: `badge risk-${level || "low"}`, text: RISK_LABEL[level] || "LOW" });
  }

  _chip(text, cls) {
    return this._el("span", { class: `chip ${cls || ""}`, text });
  }

  _newTag(item) {
    return item && item.is_new ? this._chip(this._t("chip_new"), "new") : null;
  }

  _cellWithNew(text, item) {
    const tag = this._newTag(item);
    if (!tag) return text;
    return {
      node: this._el("div", { style: "display:flex;align-items:center;gap:6px" }, [
        this._el("span", { text: text == null ? "" : String(text) }),
        tag,
      ]),
    };
  }

  _ago(date) {
    const mins = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
    if (mins < 2) return this._t("ago_now");
    if (mins < 90) return this._ti("ago_min", { n: mins });
    const hours = Math.round(mins / 60);
    if (hours < 36) return this._ti("ago_h", { n: hours });
    const days = Math.round(hours / 24);
    return days === 1 ? this._t("ago_d1") : this._ti("ago_d", { n: days });
  }

  // Infozeile "Letztes HA-Backup" unter der Versionszeile.
  _backupLine(d) {
    const b = d.backup;
    if (!b || !Object.keys(b).length) return null;
    let text;
    let old = false;
    if (!b.date) {
      text = this._t("backup_none");
      old = true;
    } else {
      const when = new Date(b.date);
      if (isNaN(when.getTime())) return null;
      const parts = [`${when.toLocaleString(this._lang())} (${this._ago(when)})`];
      if (b.size != null) parts.push(this._fmtBytes(b.size));
      if (b.name) parts.push(b.name);
      text = this._t("backup_last") + parts.join("  ·  ");
      old = Date.now() - when.getTime() > 7 * 86400000;
    }
    const line = this._el("div", { class: "backup-line clickable" + (old ? " warn" : ""), text, attrs: { title: this._t("open_in_ha") } });
    line.dataset.link = "/config/backup";
    line.addEventListener("click", () => this._navigate("/config/backup"));
    return line;
  }

  // Neue Einträge seit dem letzten Scan, gruppiert nach Art (mit Namen).
  _newGroups(d) {
    const cardName = (url) => {
      const base = String(url || "").split("?")[0].replace(/\/+$/, "");
      return base.split("/").pop() || base;
    };
    const defs = [
      ["integrations", "integrations", "📦", (i) => i.title || i.domain],
      ["addons", "addons", "🧩", (a) => a.name || a.slug],
      ["cards", "custom_cards", "🃏", (x) => cardName(x.url)],
      ["blueprints", "blueprints", "📐", (b) => b.name || b.path],
      ["users", "users", "👤", (u) => u.name],
    ];
    return defs
      .map(([key, prop, icon, nameFn]) => ({
        key,
        icon,
        names: (d[prop] || []).filter((x) => x && x.is_new).map((x) => String(nameFn(x) || "?")),
      }))
      .filter((g) => g.names.length);
  }

  _newPanel(groups) {
    const rows = groups.map((g) => {
      const label = this._el("span", {
        class: "np-type",
        text: `${g.icon} ${this._t("nt_" + g.key + "_n")} (${g.names.length})`,
        attrs: { title: this._t("jump_title") },
      });
      label.addEventListener("click", () => this._jumpTo(g.key));
      return this._el("div", { class: "np-row" }, [
        label,
        this._el("div", { class: "np-names" }, g.names.map((n) => this._chip(n, "new-item"))),
      ]);
    });
    return this._el("div", { class: "new-panel" }, [
      this._el("div", { class: "np-title", text: "🆕 " + this._t("new_title") }),
      ...rows,
    ]);
  }

  _statCard(icon, value, label, accent, target, mdi) {
    const card = this._el(
      "div",
      { class: `stat ${accent || ""}${target ? " clickable" : ""}`, attrs: target ? { title: this._t("jump_title") } : {} },
      [
        mdi ? this._ib(mdi, icon, "stat-ib") : this._el("div", { class: "stat-icon", text: icon }),
        this._el("div", { class: "stat-body" }, [
          this._el("div", { class: "stat-value", text: String(value) }),
          this._el("div", { class: "stat-label", text: label }),
        ]),
      ]
    );
    if (target) card.addEventListener("click", () => this._jumpTo(target));
    return card;
  }

  _section(title, count, bodyNode, open) {
    const summary = this._el("summary", { class: "sec-summary" }, [
      this._el("span", { class: "sec-title", text: title }),
      count != null ? this._el("span", { class: "sec-count", text: String(count) }) : null,
    ]);
    const details = this._el("details", { class: "section" }, [summary, bodyNode]);
    if (open) details.setAttribute("open", "");
    return details;
  }

  // ---------- Sortierbare Tabelle ----------
  _cellNode(cell) {
    const td = document.createElement("td");
    if (cell == null) {
      td.textContent = "";
    } else if (cell instanceof Node) {
      td.appendChild(cell);
    } else if (typeof cell === "object") {
      if (cell.node instanceof Node) td.appendChild(cell.node);
      else td.textContent = cell.text == null ? "" : String(cell.text);
      if (cell.nosrch) td.classList.add("nosrch");
    } else {
      td.textContent = String(cell);
    }
    return td;
  }

  _cellSortValue(cell) {
    if (cell && typeof cell === "object" && !(cell instanceof Node) && "sort" in cell) return cell.sort;
    if (cell instanceof Node) return cell.textContent || "";
    if (cell && typeof cell === "object")
      return cell.text != null ? String(cell.text) : cell.node ? cell.node.textContent : "";
    return cell == null ? "" : String(cell);
  }

  _table(headers, rows, opts = {}) {
    // Sortierung je Tabelle merken, damit sie eine Aktualisierung der Daten übersteht.
    const base = headers.join("|");
    this._tableSeq = this._tableSeq || {};
    this._tableSeq[base] = (this._tableSeq[base] || 0) + 1;
    const memKey = opts.memKey || base + "#" + this._tableSeq[base];
    const cols = opts.cols || [];
    this._sortMem = this._sortMem || {};
    const state = this._sortMem[memKey] || { idx: opts.sortIdx != null ? opts.sortIdx : -1, dir: opts.sortDir || "asc" };
    const tbody = document.createElement("tbody");

    const renderBody = () => {
      let data = rows.slice();
      if (state.idx >= 0) {
        const i = state.idx;
        data.sort((a, b) => {
          const av = this._cellSortValue(a[i]);
          const bv = this._cellSortValue(b[i]);
          const an = this._num(av);
          const bn = this._num(bv);
          let cmp;
          if (an != null && bn != null) cmp = an - bn;
          else cmp = String(av).localeCompare(String(bv), "de", { numeric: true, sensitivity: "base" });
          return state.dir === "asc" ? cmp : -cmp;
        });
      }
      tbody.replaceChildren();
      for (const cells of data) {
        const tr = document.createElement("tr");
        cells.forEach((cell, ci) => {
          const td = this._cellNode(cell);
          if (cols[ci] && cols[ci].cls) td.classList.add(cols[ci].cls);
          tr.appendChild(td);
        });
        // Ziel der ganzen Zeile (Rechtsklick → Link-Menü), z. B. Integration oder App.
        if (cells.link) { tr.dataset.link = cells.link; tr._lmCtx = cells.lmCtx; }
        tr.hidden = opts.noSearch ? false : !this._rowMatches(tr);
        tbody.appendChild(tr);
      }
    };

    const ths = headers.map((h, i) => {
      const col = cols[i] || {};
      if (col.nosort) return this._el("th", { class: col.cls || "", attrs: { "data-idx": String(i) } }, [this._el("span", { text: h })]);
      return this._el("th", { class: "sortable" + (col.cls ? " " + col.cls : ""), attrs: { "data-idx": String(i) } }, [
        this._el("span", { text: h }),
        this._el("span", { class: "sort-ind", text: "" }),
      ]);
    });
    const updateIndicators = () => {
      ths.forEach((th, i) => {
        const ind = th.querySelector(".sort-ind");
        if (!ind) return;
        ind.textContent = state.idx === i ? (state.dir === "asc" ? " ▲" : " ▼") : "";
        th.classList.toggle("active", state.idx === i);
      });
    };
    ths.forEach((th, i) => {
      if ((cols[i] || {}).nosort) return;
      th.addEventListener("click", () => {
        if (state.idx === i) state.dir = state.dir === "asc" ? "desc" : "asc";
        else {
          state.idx = i;
          state.dir = "asc";
        }
        this._sortMem[memKey] = state;
        this._queueSaveView();
        updateIndicators();
        renderBody();
      });
    });

    const thead = this._el("thead", {}, [this._el("tr", {}, ths)]);
    updateIndicators();
    renderBody();
    return this._el("div", { class: "table-wrap" + (rows.length > 25 ? " long" : "") }, [this._el("table", {}, [thead, tbody])]);
  }

  _build() {
    const style = document.createElement("style");
    style.textContent = `
      [hidden] { display:none !important; } /* „hidden“ gilt immer – auch bei Buttons mit eigener display-Regel */
      :host { display:block; height:100vh; height:100dvh; overflow:auto; overscroll-behavior:contain;
        /* Buttons etwas dunkler als die Primärfarbe (HA-Farbskala, Fallback: Primärfarbe) */
        --pc-btn:var(--ha-color-primary-40, var(--primary-color,#3f9dff));
        background:var(--primary-background-color); color:var(--primary-text-color);
        font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
      .toolbar { position:sticky; top:0; z-index:6; display:flex; align-items:center;
        gap:12px; height:56px; padding:0 20px; box-sizing:border-box;
        background:var(--app-header-background-color, var(--primary-color));
        color:var(--app-header-text-color,#fff); box-shadow:0 2px 10px rgba(0,0,0,.18); }
      .toolbar .title { flex:1; font-size:20px; font-weight:600; letter-spacing:.01em;
        display:flex; align-items:baseline; gap:8px; }
      .toolbar .title .app-ver { font-size:12px; font-weight:400; opacity:.8; }
      .toolbar .meta { font-size:13px; opacity:.85; margin-right:4px; }
      .toolbar button { cursor:pointer; border:none; border-radius:20px; padding:8px 16px;
        font-size:14px; background:rgba(255,255,255,.16); color:inherit; transition:background .12s; }
      .toolbar button:hover { background:rgba(255,255,255,.30); }
      .toolbar button[disabled] { opacity:.5; cursor:default; }
      .toolbar .menu-btn { font-size:18px; line-height:1; padding:8px 14px; }

      .content { padding:18px 22px 48px; box-sizing:border-box; position:relative; container:percyta / inline-size; }
      h1.report-title { font-size:24px; font-weight:600; margin:0 0 4px; display:flex; align-items:center; gap:10px; }
      .subline { color:var(--secondary-text-color); font-size:13px; margin-bottom:18px;
        display:flex; gap:14px; flex-wrap:wrap; align-items:center; }
      .sup-badge { padding:2px 10px; border-radius:12px; font-size:12px; font-weight:600;
        background:var(--success-color,#43a047); color:#fff; }
      .sup-badge.off { background:var(--secondary-text-color,#888); }
      .new-badge { padding:2px 10px; border-radius:12px; font-size:12px; font-weight:700;
        background:var(--info-color,#3f9dff); color:#fff; }
      .reveal-btn { border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b);
        color:var(--primary-text-color); border-radius:8px; padding:4px 10px; font-size:12px; cursor:pointer; white-space:nowrap; }
      .reveal-btn:hover { border-color:var(--primary-color,#03a9f4); }
      .reveal-btn[disabled] { opacity:.5; cursor:default; }
      .secret-val { word-break:break-all; }
      .title-logo { height:40px; width:40px; object-fit:contain; flex:none; }
      .backup-line { margin:-12px 0 16px; font-size:13px; color:var(--secondary-text-color); }
      .backup-line.clickable { cursor:pointer; width:fit-content; }
      .backup-line.clickable:hover { text-decoration:underline; }
      .backup-line.warn { color:var(--warning-color,#ffa600); }
      .sys-card.clickable { cursor:pointer; transition:transform .12s ease, border-color .12s ease; }
      .sys-card.clickable:hover { transform:translateY(-2px); border-color:var(--primary-color,#03a9f4); }
      .new-badge.clickable { cursor:pointer; user-select:none; }
      .new-badge.clickable:hover { filter:brightness(1.12); }
      .new-panel { margin:-6px 0 16px; padding:12px 16px; border-radius:14px;
        background:var(--card-background-color,#1c1c1c); border:1px solid var(--info-color,#3f9dff); }
      .new-panel[hidden] { display:none; }
      .np-title { font-size:13px; font-weight:700; margin-bottom:6px; }
      .np-row { display:flex; gap:12px; align-items:baseline; padding:4px 0; flex-wrap:wrap; }
      .np-type { min-width:150px; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; }
      .np-type:hover { text-decoration:underline; }
      .np-names { flex:1; min-width:200px; }
      .chip.new-item { background:var(--secondary-background-color,#2b2b2b); border:1px solid var(--divider-color); }
      .hint-line { padding:2px 14px 10px; font-size:12px; line-height:1.45; color:var(--secondary-text-color); font-style:italic; }

      .stat-grid { display:grid; gap:14px; margin-bottom:14px; }
      .grid-inv { grid-template-columns:repeat(4, 1fr); }
      .grid-sec { grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); }
      @media (min-width:1500px) { .grid-inv { grid-template-columns:repeat(8, 1fr); } }
      @media (max-width:1100px) { .grid-inv { grid-template-columns:repeat(2, 1fr); } }
      @media (max-width:560px) { .grid-inv { grid-template-columns:repeat(2, 1fr); } }
      .stat { display:flex; align-items:center; gap:13px; padding:15px 18px; border-radius:16px;
        background:var(--card-background-color,#1c1c1c); box-shadow:var(--ha-card-box-shadow, 0 2px 8px rgba(0,0,0,.20));
        border:1px solid var(--divider-color); transition:transform .12s ease, box-shadow .12s ease; }
      .stat:hover { transform:translateY(-2px); box-shadow:0 6px 18px rgba(0,0,0,.24); }
      .stat.accent-red { background:rgba(219,68,55,.16); border-color:rgba(219,68,55,.34); }
      .stat.accent-amber { background:rgba(255,166,0,.16); border-color:rgba(255,166,0,.34); }
      .stat.accent-orange { background:rgba(255,112,67,.17); border-color:rgba(255,112,67,.36); }
      .stat.accent-green { background:rgba(67,160,71,.15); border-color:rgba(67,160,71,.30); }
      .stat.clickable { cursor:pointer; }
      .stat.clickable:hover { border-color:var(--primary-color,#3f9dff); }
      .stat-icon { font-size:25px; line-height:1; flex:0 0 auto; }
      .stat-body { min-width:0; }
      .stat-value { font-size:25px; font-weight:700; line-height:1.1; }
      .stat-label { font-size:12.5px; color:var(--secondary-text-color); }

      .riskbar-card { background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color);
        border-radius:14px; padding:16px 18px; margin-bottom:16px; box-shadow:var(--ha-card-box-shadow,0 2px 6px rgba(0,0,0,.2)); }
      .riskbar-head { display:flex; justify-content:space-between; font-size:13px; color:var(--secondary-text-color); margin-bottom:8px; }
      .rb-head-right { display:flex; align-items:center; gap:10px; }
      .why-btn { border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b);
        color:var(--primary-text-color); border-radius:20px; padding:3px 12px; font-size:12.5px; cursor:pointer; transition:background .12s, color .12s; }
      .why-btn:hover { background:var(--divider-color); }
      .why-btn.active { background:var(--pc-btn); color:#fff; border-color:transparent; }
      .risk-why { margin-top:14px; padding-top:13px; border-top:1px dashed var(--divider-color); font-size:13px; animation:fadeIn .18s ease; }
      @keyframes fadeIn { from{opacity:0; transform:translateY(-4px);} to{opacity:1; transform:none;} }
      .risk-why .crit-row { display:flex; gap:9px; align-items:flex-start; margin:7px 0; line-height:1.45; }
      .risk-why .crit-row .cdot { width:11px; height:11px; border-radius:50%; margin-top:4px; flex:0 0 auto; }
      .risk-why .cur { margin-top:13px; }
      .risk-why .cur-line { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin:7px 0; }
      .risk-why .cur-line > b { min-width:82px; }
      .risk-why .note { color:var(--secondary-text-color); font-size:12px; margin-top:10px; }
      .riskbar { display:flex; height:14px; border-radius:8px; overflow:hidden; background:var(--divider-color); }
      .riskbar > span { display:block; }
      .riskbar .b-high { background:var(--error-color,#db4437); }
      .riskbar .b-medium { background:var(--warning-color,#ffa600); }
      .riskbar .b-low { background:var(--success-color,#43a047); }
      .legend { display:flex; gap:16px; margin-top:10px; font-size:12.5px; flex-wrap:wrap; }
      .legend span { display:inline-flex; align-items:center; gap:6px; }
      .dot { width:10px; height:10px; border-radius:50%; display:inline-block; }
      .dot.high{background:var(--error-color,#db4437);} .dot.medium{background:var(--warning-color,#ffa600);} .dot.low{background:var(--success-color,#43a047);}

      .viewbar { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin:2px 0 16px;
        padding:10px 14px; border-radius:12px; background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color); }
      .segmented { display:inline-flex; border:1px solid var(--divider-color); border-radius:10px; overflow:hidden; }
      .segmented button { border:none; background:transparent; color:var(--primary-text-color); padding:7px 14px;
        font-size:13.5px; cursor:pointer; transition:background .12s, color .12s; }
      .segmented button:not(:last-child){ border-right:1px solid var(--divider-color); }
      .segmented button.active { background:var(--pc-btn); color:#fff; font-weight:600; }
      .vb-btn { border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b);
        color:var(--primary-text-color); border-radius:10px; padding:7px 14px; font-size:13.5px; cursor:pointer;
        display:inline-flex; align-items:center; gap:7px; transition:background .12s; white-space:nowrap; }
      .vb-btn:hover { background:var(--divider-color); }
      .vb-search { flex:0 1 300px; min-width:150px; position:relative; display:flex; align-items:center; }
      .vb-search input { width:100%; box-sizing:border-box; padding:8px 30px 8px 32px; border-radius:10px;
        border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); font-size:13.5px; }
      .vb-search .vs-icon { position:absolute; left:10px; font-size:13px; opacity:.7; pointer-events:none; }
      .vb-search .vs-clear { position:absolute; right:8px; cursor:pointer; border:none; background:transparent;
        color:var(--secondary-text-color); font-size:16px; line-height:1; padding:2px 4px; display:none; }
      .vb-search .vs-clear.show { display:block; }

      .sections { display:grid; gap:14px; align-items:start; grid-template-columns:repeat(auto-fill, minmax(560px, 1fr)); }
      @media (max-width:620px) { .sections { grid-template-columns:1fr; } }
      .sections > details.section[open] { grid-column:1 / -1; }
      .content.narrow { max-width:1180px; margin-left:auto; margin-right:auto; }
      .content.narrow .sections { grid-template-columns:1fr; }
      .content.narrow .grid-inv { grid-template-columns:repeat(4,1fr); }

      details.section { background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color);
        border-radius:14px; margin:0; overflow:hidden; box-shadow:var(--ha-card-box-shadow,0 2px 6px rgba(0,0,0,.2)); transition:box-shadow .12s ease;
        scroll-margin-top:70px; }
      details.section[open] { box-shadow:0 6px 20px rgba(0,0,0,.22); }
      .sec-summary { cursor:pointer; list-style:none; display:flex; align-items:center; gap:10px; padding:15px 18px;
        font-size:16px; font-weight:600; user-select:none; transition:background .12s; }
      .sec-summary:hover { background:rgba(127,127,127,.06); }
      .sec-summary::-webkit-details-marker { display:none; }
      .sec-summary::before { content:"▸"; transition:transform .15s; color:var(--secondary-text-color); }
      details[open] > .sec-summary::before { transform:rotate(90deg); }
      .sec-count { margin-left:auto; background:var(--secondary-background-color,#2b2b2b); color:var(--secondary-text-color);
        border-radius:12px; padding:2px 10px; font-size:13px; font-weight:600; }
      /* Listen-Layout der Übersicht: Gruppen mit kompakten Zeilen */
      .sec-groups { display:flex; flex-direction:column; gap:18px; }
      .sec-group[hidden] { display:none; }
      .sec-group-title { font-size:12.5px; font-weight:600; color:var(--secondary-text-color); margin:0 0 7px 6px; letter-spacing:.02em; }
      .sections.grouped { display:flex; flex-direction:column; align-items:stretch; gap:0; border:1px solid var(--divider-color); border-radius:14px; overflow:hidden;
        background:var(--card-background-color,#1c1c1c); box-shadow:var(--ha-card-box-shadow,0 2px 6px rgba(0,0,0,.2)); }
      .sections.grouped > details.section { border:none; border-radius:0; box-shadow:none; background:transparent; }
      .sections.grouped > details.section:not([hidden]) ~ details.section:not([hidden]) { border-top:1px solid var(--divider-color); }
      .sections.grouped > details.section[open] { background:rgba(127,127,127,.03); }
      .sec-row > .sec-summary { padding:11px 16px; font-size:14.5px; gap:12px; }
      .sec-row > .sec-summary .sec-title { flex:0 0 auto; min-width:min(240px, 40%); }
      .sec-ico { --mdc-icon-size:20px; width:20px; height:20px; flex:none; display:inline-flex; align-items:center; justify-content:center;
        color:var(--secondary-text-color); font-size:16px; line-height:1; }
      .sec-sub { flex:1; min-width:0; font-size:13px; font-weight:400; color:var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .sec-count.lvl-ok { color:var(--success-color,#43a047); background:rgba(67,160,71,.14); }
      .sec-count.lvl-warn { color:var(--warning-color,#ffa600); background:rgba(255,166,0,.15); }
      .sec-count.lvl-bad { color:var(--error-color,#db4437); background:rgba(219,68,55,.15); }
      .sec-count.lvl-info { color:var(--info-color,#3f9dff); background:rgba(63,157,255,.15); }
      @media (max-width:620px) { .sec-row > .sec-summary .sec-title { min-width:0; flex:1; } .sec-sub { display:none; } }


      .table-wrap { overflow-x:auto; padding:0 10px 12px; }
      table { border-collapse:collapse; width:100%; font-size:13.5px; }
      th, td { text-align:left; padding:9px 12px; border-bottom:1px solid var(--divider-color); vertical-align:middle; }
      th { color:var(--secondary-text-color); font-weight:600; font-size:12.5px; text-transform:uppercase; letter-spacing:.03em; }
      th.sortable { cursor:pointer; white-space:nowrap; user-select:none; transition:color .12s; }
      th.sortable:hover { color:var(--primary-text-color); }
      th.sortable.active { color:var(--primary-color,#3f9dff); }
      .sort-ind { font-size:11px; }
      tbody tr:hover { background:rgba(127,127,127,.08); }
      td code, .mono { font-family:var(--code-font-family,monospace); background:var(--secondary-background-color,#2b2b2b);
        padding:1px 6px; border-radius:5px; font-size:12.5px; }

      .badge { font-size:11px; font-weight:700; padding:3px 9px; border-radius:10px; color:#fff; letter-spacing:.02em; }
      .risk-high{background:var(--error-color,#db4437);} .risk-medium{background:var(--warning-color,#ffa600);} .risk-low{background:var(--success-color,#43a047);}
      .chip { display:inline-block; font-size:11.5px; padding:3px 9px; border-radius:10px; margin:2px 4px 2px 0;
        background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); white-space:nowrap; }
      .chip.warn{background:rgba(255,166,0,.18); color:var(--warning-color,#ffa600);}
      .chip.danger{background:rgba(219,68,55,.18); color:var(--error-color,#db4437);}
      .chip.info{background:rgba(63,157,255,.16); color:var(--info-color,#3f9dff);}
      .chip.new{ background:var(--info-color,#3f9dff); color:#fff; font-weight:700; }
      .muted { color:var(--secondary-text-color); }
      .link-num { color:var(--primary-color,#3f9dff); cursor:pointer; font-weight:600; }
      .link-num:hover { text-decoration:underline; }
      .ov-select { background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color);
        border:1px solid var(--divider-color); border-radius:8px; padding:4px 8px; font-size:12.5px; cursor:pointer; }
      .ov-mark { color:var(--warning-color,#ffa600); font-size:12px; cursor:help; }
      .empty { padding:36px; text-align:center; color:var(--secondary-text-color); }
      .status { padding:40px; text-align:center; color:var(--secondary-text-color); }

      .sys-cards { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; padding:8px 12px 4px; }
      @media (max-width:900px){ .sys-cards{grid-template-columns:repeat(2,1fr);} }
      .sys-card { background:var(--secondary-background-color,#2b2b2b); border-radius:12px; padding:14px 16px; border:1px solid var(--divider-color); }
      .sys-card .lbl { font-size:12.5px; color:var(--secondary-text-color); display:flex; gap:6px; align-items:center; }
      .sys-card .val { font-size:23px; font-weight:700; margin-top:3px; }
      .sys-card .sub { font-size:12px; color:var(--secondary-text-color); margin-top:3px; }
      .meter { height:8px; border-radius:6px; background:var(--divider-color); overflow:hidden; margin-top:8px; }
      .meter > span { display:block; height:100%; }
      .meter .ok { background:var(--success-color,#43a047); }
      .meter .warn { background:var(--warning-color,#ffa600); }
      .meter .crit { background:var(--error-color,#db4437); }
      .sub-head { padding:10px 12px 4px; font-size:13px; font-weight:600; color:var(--secondary-text-color); }
      .swap-expl { padding:0 14px 8px; font-size:12px; line-height:1.45; color:var(--secondary-text-color); font-style:italic; }
      .bar-cell { min-width:120px; }

      /* ----- Befunde ----- */
      .sev { display:inline-flex; align-items:center; gap:6px; font-size:11.5px; font-weight:700; padding:3px 10px 3px 8px;
        border-radius:999px; white-space:nowrap; letter-spacing:.02em; }
      .sev-dot { width:8px; height:8px; border-radius:50%; background:currentColor; }
      .sev-high { background:rgba(219,68,55,.16); color:var(--error-color,#db4437); }
      .sev-medium { background:rgba(255,166,0,.16); color:var(--warning-color,#ffa600); }
      .sev-low { background:rgba(63,157,255,.16); color:var(--info-color,#3f9dff); }
      .sev-info { background:rgba(127,127,127,.18); color:var(--secondary-text-color,#9aa0aa); }
      .sev-ok { background:rgba(67,160,71,.16); color:var(--success-color,#43a047); }
      /* v1.3.0: Das bringt am meisten, Einstellungen */
      .cc-top { display:flex; align-items:center; gap:10px; margin-top:10px; padding:8px 10px; border-radius:10px;
        background:color-mix(in srgb, var(--primary-color) 10%, transparent); font-size:13px; max-width:620px; }
      .cc-top.compact { margin:8px 0 4px; cursor:pointer; padding:6px 10px; max-width:none; }
      .cc-top.compact .vb-btn { display:none; }
      .cc-top-ib { --ibc:var(--primary-color); }
      .cc-top-x { flex:1; min-width:0; } .cc-top-x small { display:block; color:var(--secondary-text-color); font-size:11.5px; }
      .cc-top-p { color:var(--primary-color); white-space:nowrap; }
      .set-hero { display:flex; gap:14px; align-items:flex-start; }
      .set-hero-ib { width:44px; height:44px; border-radius:12px; --mdc-icon-size:26px; --ibc:var(--primary-color); flex:none; }
      .set-card { margin-top:12px; }
      .set-h { margin:0 0 8px; font-size:15px; }
      .set-mode { display:grid; gap:8px; margin:10px 0 4px; }
      .set-mode.off { opacity:.55; }
      .set-radio { display:flex; gap:10px; align-items:flex-start; padding:10px 12px; border-radius:10px; border:1px solid var(--divider-color); cursor:pointer; }
      .set-radio.on { border-color:var(--primary-color); background:color-mix(in srgb, var(--primary-color) 8%, transparent); }
      .set-radio > span { display:flex; flex-direction:column; gap:2px; }
      .set-tools, .set-checks { display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:4px 16px; }
      .set-group { grid-column:1 / -1; display:flex; align-items:center; gap:8px; margin:10px 0 2px; font-size:13.5px; }
      .set-g-ib { width:26px; height:26px; border-radius:8px; --mdc-icon-size:16px; }
      .set-tool { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:3px 0; }
      .set-tool.blocked { opacity:.5; }
      .set-status { font-size:12.5px; margin-left:10px; color:var(--secondary-text-color); }
      .set-status.ok { color:var(--success-color,#43a047); } .set-status.bad { color:var(--error-color,#db4437); }
      .set-steps, .set-rules { margin:8px 0 0; padding-left:20px; line-height:1.6; font-size:13px; }
      .set-sub { font-weight:600; font-size:13px; margin:12px 0 6px; }
      .set-chips { display:flex; flex-wrap:wrap; gap:6px; }
      .set-libs { display:flex; flex-direction:column; gap:6px; }
      .set-lib { display:flex; align-items:center; gap:12px; padding:8px 10px; border-radius:10px; border:1px solid var(--divider-color); }
      .set-lib.tn-bad { border-color:color-mix(in srgb, var(--error-color,#db4437) 55%, transparent); }
      .set-lib.off { opacity:.65; }
      .set-lib-p { min-width:64px; font-weight:600; }
      .set-lib-txt { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; font-size:13px; }
      .set-lib-txt > span { overflow-wrap:anywhere; }
      @media (max-width:600px) { .set-lib { gap:8px; } .set-lib-p { min-width:0; } }
      .set-lib.tn-ok .set-lib-state { color:var(--success-color,#43a047); }
      .set-lib.tn-bad .set-lib-state { color:var(--error-color,#db4437); }
      .set-chip { border:1px solid var(--divider-color); background:none; color:var(--primary-text-color); border-radius:16px; padding:5px 12px; cursor:pointer; font:inherit; font-size:12.5px; }
      .set-chip.on { border-color:var(--primary-color); background:color-mix(in srgb, var(--primary-color) 14%, transparent); }
      .set-chip.via { border-style:dashed; border-color:var(--primary-color); color:var(--secondary-text-color); }
      .set-objs { display:grid; gap:4px; }
      .set-obj { display:flex; align-items:center; gap:10px; padding:4px 8px; border-radius:8px; background:color-mix(in srgb, var(--primary-text-color) 4%, transparent); }
      .set-obj > span:first-child { flex:1; min-width:0; }
      .set-add { display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; }
      .set-input { flex:1; min-width:220px; padding:7px 10px; border-radius:8px; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); font:inherit; }
      .set-input.bad { border-color:var(--error-color,#db4437); }
      .set-save { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
      .ok-line { color:var(--success-color,#43a047); font-size:13px; }
      .set-p { margin-top:6px; line-height:1.5; }
      .set-url { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:6px; }
      .set-url code { padding:6px 10px; border-radius:8px; background:var(--secondary-background-color,#2b2b2b); border:1px solid var(--divider-color);
        font-size:12.5px; word-break:break-all; user-select:all; }
      .hacs-ok { margin-top:8px; }
      .hacs-cell .muted { font-size:11.5px; }
      .small { font-size:12px; }

      .f-cats { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; padding:4px 12px 10px; }
      .f-cat { position:relative; overflow:hidden; cursor:pointer; user-select:none; padding:10px 12px 10px 16px; border-radius:12px;
        background:var(--secondary-background-color,#2b2b2b); border:1px solid var(--divider-color); transition:border-color .12s, transform .12s; }
      .f-cat::before { content:""; position:absolute; left:0; top:0; bottom:0; width:5px; background:var(--divider-color); }
      .f-cat.fc-high::before { background:var(--error-color,#db4437); }
      .f-cat.fc-high .f-cat-n { color:var(--error-color,#db4437); }
      .f-cat.fc-medium::before { background:var(--warning-color,#ffa600); }
      .f-cat.fc-medium .f-cat-n { color:var(--warning-color,#ffa600); }
      .f-cat.fc-low::before { background:var(--info-color,#3f9dff); }
      .f-cat.fc-low .f-cat-n { color:var(--info-color,#3f9dff); }
      .f-cat.fc-info::before { background:var(--secondary-text-color,#9aa0aa); }
      .f-cat.fc-info .f-cat-n { color:var(--secondary-text-color,#9aa0aa); }
      .f-cat:hover { transform:translateY(-1px); border-color:var(--primary-color,#3f9dff); }
      .f-cat.active { border-color:var(--primary-color,#3f9dff); box-shadow:inset 0 0 0 1px var(--primary-color,#3f9dff); }
      .f-cat-top { display:flex; align-items:center; justify-content:space-between; }
      .f-cat-icon { font-size:19px; }
      .f-cat-n { font-size:22px; font-weight:700; }
      .f-cat-label { font-size:12.5px; color:var(--secondary-text-color); margin-top:2px; }

      .f-tools { padding:2px 12px 8px; display:flex; flex-direction:column; gap:8px; }
      .f-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
      .f-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-left:auto; }
      .f-sel-info { font-size:13px; min-width:90px; }
      .vb-btn[disabled], .ov-select[disabled] { opacity:.45; cursor:default; }
      .vb-btn.small { padding:4px 10px; font-size:12.5px; }
      .f-list .table-wrap { padding-top:2px; }
      th.f-check, td.f-check { width:34px; padding-right:0; }
      th.f-go, td.f-go { width:34px; text-align:right; }
      .f-cb { width:16px; height:16px; cursor:pointer; accent-color:var(--primary-color,#3f9dff); }
      .f-title { font-weight:600; cursor:pointer; }
      .f-title:hover { color:var(--primary-color,#3f9dff); text-decoration:underline; }
      .f-sub { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:2px; font-size:12.5px; color:var(--secondary-text-color); }
      .f-subject { color:var(--primary-text-color); opacity:.85; }
      .f-go-btn { cursor:pointer; font-size:20px; line-height:1; color:var(--secondary-text-color); padding:2px 8px; border-radius:8px; }
      .f-go-btn:hover { background:var(--divider-color); color:var(--primary-text-color); }
      .f-resolved { padding:2px 14px 12px; }
      .f-res-row { display:flex; align-items:baseline; gap:10px; padding:6px 0; border-bottom:1px solid var(--divider-color); flex-wrap:wrap; }
      .f-res-ico { color:var(--success-color,#43a047); font-weight:700; }
      .f-res-title { font-weight:600; }
      .f-res-when { margin-left:auto; font-size:12.5px; }
      .f-resolved-box { margin:6px 12px 10px; box-shadow:none; background:var(--secondary-background-color,#2b2b2b); }
      .f-resolved-box .sec-summary { padding:11px 14px; font-size:14px; }

      .fd { max-width:1280px; margin:0 auto; }
      .fd-top { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
      .fd-crumb { font-size:13px; }
      .fd-nav { margin-left:auto; display:flex; align-items:center; gap:8px; }
      .fd-hero { position:relative; overflow:hidden; display:flex; align-items:center; gap:18px; padding:20px 22px 20px 28px;
        border-radius:16px; margin-bottom:16px; background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color);
        box-shadow:var(--ha-card-box-shadow,0 2px 8px rgba(0,0,0,.2)); }
      .fd-hero::before { content:""; position:absolute; left:0; top:0; bottom:0; width:7px; background:var(--sev); }
      .fd-ico { flex:none; width:60px; height:60px; border-radius:18px; display:flex; align-items:center; justify-content:center; font-size:30px;
        background:color-mix(in srgb, var(--sev) 16%, transparent); }
      .fd-hero-main { flex:1; min-width:0; }
      .fd-badges { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:6px; }
      .fd-title { margin:0 0 4px; font-size:23px; font-weight:700; }
      .fd-open { flex:none; cursor:pointer; border:none; border-radius:12px; padding:10px 18px; font-size:14px; font-weight:600;
        background:var(--pc-btn); color:#fff; }
      .fd-open:hover { filter:brightness(1.1); }
      a.fd-open, a.vb-btn, a.cc-open { text-decoration:none; display:inline-flex; align-items:center; gap:6px; }
      .id-cell { display:inline-flex; align-items:center; gap:4px; max-width:100%; }
      .id-link { color:var(--primary-color,#3f9dff); text-decoration:none; cursor:pointer; word-break:break-all; }
      .id-link:hover { text-decoration:underline; }
      .copy-btn { border:none; background:transparent; color:var(--secondary-text-color); cursor:pointer; padding:2px 4px; border-radius:6px;
        display:inline-flex; align-items:center; --mdc-icon-size:16px; font-size:13px; line-height:1; flex:none; }
      .copy-btn:hover { background:rgba(127,127,127,.15); color:var(--primary-text-color); }
      .copy-btn.ok { color:var(--success-color,#43a047); }
      .clp { padding:10px 12px; border-radius:10px; background:var(--secondary-background-color,#2b2b2b); margin:6px 0 10px; font-size:13px; }
      .clp .dlg-sub { margin-top:4px; }
      .clp-row { display:flex; justify-content:space-between; gap:12px; padding:3px 0; }
      .clp-row.keep b { color:var(--success-color,#43a047); }
      .clp-sum { margin:8px 0 4px; padding-top:6px; border-top:1px solid var(--divider-color); }
      .clp-top { max-height:180px; overflow:auto; }
      .clp-top .mono { word-break:break-all; }
      .fd-grid { display:grid; grid-template-columns:minmax(0, 2fr) minmax(280px, 1fr); gap:16px; align-items:start; }
      @media (max-width:980px) { .fd-grid { grid-template-columns:1fr; } .fd-hero { flex-wrap:wrap; } }
      .fd-card { background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color); border-radius:14px;
        padding:16px 18px; box-shadow:var(--ha-card-box-shadow,0 2px 6px rgba(0,0,0,.2)); }
      .fd-card h3 { margin:0 0 12px; font-size:15px; }
      .fd-side { display:flex; flex-direction:column; gap:16px; }
      .fd-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:16px; padding-bottom:12px; border-bottom:1px solid var(--divider-color); }
      .fd-tab { cursor:pointer; border:1px solid var(--divider-color); background:transparent; color:var(--primary-text-color);
        border-radius:999px; padding:6px 14px; font-size:13.5px; transition:background .12s; }
      .fd-tab:hover { background:var(--divider-color); }
      .fd-tab.active { background:var(--pc-btn); border-color:transparent; color:#fff; font-weight:600; }
      .fd-panel[hidden] { display:none; }
      .fd-steps { list-style:none; margin:0; padding:0; }
      .fd-step { display:grid; grid-template-columns:36px 1fr; gap:14px; position:relative; padding-bottom:20px; }
      .fd-step:last-child { padding-bottom:0; }
      .fd-step:not(:last-child)::before { content:""; position:absolute; left:17px; top:38px; bottom:2px; width:2px; background:var(--divider-color); }
      .fd-node { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:16px;
        background:var(--secondary-background-color,#2b2b2b); border:2px solid var(--divider-color); }
      .fd-step.fix .fd-node { border-color:var(--success-color,#43a047); }
      .fd-step-body h4 { margin:3px 0 4px; font-size:12px; letter-spacing:.06em; text-transform:uppercase; color:var(--secondary-text-color); }
      .fd-step-body p { margin:0; line-height:1.6; font-size:14px; }
      .fd-fixlist { margin:2px 0 0; padding-left:20px; line-height:1.65; font-size:14px; }
      .fd-fixlist li { margin-bottom:5px; }
      .fd-intent { margin:8px 0 4px; padding:8px 12px; border-radius:10px; font-size:13px; line-height:1.5;
        background:rgba(63,157,255,.08); border:1px solid rgba(63,157,255,.25); }
      .fd-more { margin-top:8px; }
      .fd-more > summary { cursor:pointer; font-size:13px; color:var(--secondary-text-color); user-select:none; }
      .fd-more > summary:hover { color:var(--primary-text-color); }
      .fd-more-b { padding:4px 0 0 2px; }
      .fd-more-b h5 { margin:8px 0 2px; font-size:13px; font-weight:600; }
      .fd-more-b p { margin:0; font-size:13.5px; line-height:1.55; color:var(--secondary-text-color); }
      .f-scope.active { border-color:var(--pc-btn); box-shadow:0 0 0 1px var(--pc-btn) inset; }
      .f-supp { padding:0 2px 8px; }
      .f-title-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
      .f-topic { display:inline-flex; align-items:center; gap:4px; padding:1px 8px; border-radius:999px; font-size:11.5px; font-weight:600;
        white-space:nowrap; border:1px solid currentColor; line-height:1.6; }
      .f-topic.fc-security { color:#ef6c6c; background:rgba(239,108,108,.12); }
      .f-topic.fc-automations { color:#5aa8ff; background:rgba(90,168,255,.12); }
      .f-topic.fc-integrity { color:#f0a43a; background:rgba(240,164,58,.12); }
      .f-topic.fc-orphans { color:#b58cf0; background:rgba(181,140,240,.12); }
      .f-topic.fc-config { color:#2fbfa8; background:rgba(47,191,168,.14); }
      .f-topic.fc-storage { color:#9aa4b2; background:rgba(154,164,178,.12); }
      .cl-mode { margin:2px 0 6px; }
      .cl-orph { margin:0 0 8px 26px; }
      .cc-block-h { display:flex; align-items:baseline; gap:10px; }
      .cc-block-aside { font-size:12.5px; font-weight:400; }
      .cc-tile.flash { animation:ccflash 1.4s ease-out; }
      @keyframes ccflash { 0% { box-shadow:0 0 0 3px rgba(255,166,0,.9); } 100% { box-shadow:0 0 0 0 rgba(255,166,0,0); } }
      .f-labels { margin-bottom:8px; }
      .f-labels .lb-p { margin:0 0 6px; line-height:1.55; }
      .f-labels .lb-steps { margin:4px 0 8px; padding-left:20px; line-height:1.6; }
      .lb-pick { margin-top:8px; padding-top:8px; border-top:1px solid var(--divider-color,rgba(127,127,127,.25)); }
      .lb-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:2px 12px; margin:4px 0 6px; }
      .lb-acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; align-items:center; }
      .jv-term .jv-l.err { color:var(--error-color,#ff6b6b); }
      .jv-term .jv-l.warn { color:var(--warning-color,#ffa600); }
      .jv-term .jv-l.ok { color:var(--success-color,#43a047); }
      .sc-db { margin-top:10px; padding:10px 12px; border-radius:10px; line-height:1.55; font-size:13px;
        background:rgba(63,157,255,.08); border:1px solid rgba(63,157,255,.25); display:flex; flex-direction:column; gap:8px; align-items:flex-start; }
      .log-bar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:0 0 4px; }
      .log-note { margin:0 0 8px; }
      .log-pager { display:flex; gap:10px; align-items:center; justify-content:center; margin-top:8px; }
      .danger-btn { border-color:var(--error-color,#db4437) !important; color:var(--error-color,#db4437) !important; }
      .fd-kv th.fd-k { width:34%; text-transform:none; letter-spacing:0; font-size:13px; }
      .fd-fact { display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-bottom:1px solid var(--divider-color); font-size:13.5px; }
      .fd-fact:last-child { border-bottom:none; }
      .fd-fact-l { color:var(--secondary-text-color); }
      .fd-fact-v { text-align:right; }
      .fd-conf { display:flex; align-items:center; gap:8px; justify-content:flex-end; }
      .fd-conf-bar { width:90px; height:7px; border-radius:6px; background:var(--divider-color); overflow:hidden; }
      .fd-conf-bar > span { display:block; height:100%; background:var(--primary-color,#3f9dff); }
      .fd-status-seg { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
      .fd-st { cursor:pointer; padding:9px 10px; font-size:13px; border-radius:10px; border:1px solid var(--divider-color);
        background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); transition:background .12s; }
      .fd-st:hover { background:var(--divider-color); }
      .fd-st.active { background:var(--pc-btn); color:#fff; border-color:transparent; font-weight:600; }
      .fd-manage-row { margin:10px 0 8px; }
      .fd-note { width:100%; box-sizing:border-box; padding:8px 10px; border-radius:10px; border:1px solid var(--divider-color);
        background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); font-size:13px; }
      .fd-gone { text-align:center; padding:40px 20px; }
      .fd-gone-ico { font-size:38px; color:var(--success-color,#43a047); }

      /* ----- v1.2.2 ----- */
      .f-res-row.clickable { cursor:pointer; border-radius:8px; padding:6px 8px; margin:0 -8px; align-items:center; }
      .f-res-row.clickable:hover, .f-res-row.clickable:focus { background:rgba(127,127,127,.10); outline:none; }
      .f-res-row .f-go-btn { font-size:18px; }
      .chip.ok-chip { background:rgba(67,160,71,.18); color:var(--success-color,#43a047); font-weight:700; }
      .res-ok { display:flex; gap:12px; align-items:flex-start; padding:12px 14px; margin-bottom:16px; border-radius:12px;
        background:rgba(67,160,71,.12); border:1px solid rgba(67,160,71,.35); }
      .res-ok p { margin:0; line-height:1.5; font-size:14px; }
      .res-ok-ico { font-size:20px; }
      .secret-val.shown { background:rgba(255,166,0,.18); }
      .secret-actions { display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end; }
      .safe-line { font-style:normal; }
      .db-toolbar { margin:6px 12px 10px; padding:10px 12px; border-radius:12px; border:1px solid rgba(255,166,0,.35); background:rgba(255,166,0,.07); }
      .db-warn { font-size:12.5px; line-height:1.45; margin-bottom:8px; }
      .db-tool-row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
      .db-tool-title { font-weight:700; font-size:13.5px; margin-right:4px; }
      .db-row-menu { padding:2px 6px; }
      .db-sel-bar { padding:2px 12px 8px; }
      .modal-back { position:fixed; inset:0; z-index:10000; background:rgba(0,0,0,.55); display:flex; align-items:flex-start; justify-content:center; padding:min(6vh, 48px) 16px 16px; box-sizing:border-box; }
      .modal { width:min(920px, 100%); max-height:calc(100vh - min(6vh, 48px) - 16px); display:flex; flex-direction:column; border-radius:16px;
        background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color); box-shadow:0 18px 50px rgba(0,0,0,.5); }
      .modal-head { display:flex; align-items:center; gap:10px; padding:14px 18px; border-bottom:1px solid var(--divider-color); }
      .modal-head h3 { margin:0; font-size:17px; flex:1; }
      .modal-x { border:none; background:transparent; color:var(--secondary-text-color); font-size:24px; cursor:pointer; line-height:1; }
      .modal-body { padding:14px 18px; overflow:auto; }
      .modal-foot { display:flex; gap:10px; justify-content:flex-end; padding:12px 18px; border-top:1px solid var(--divider-color); flex-wrap:wrap; }
      .modal-foot-left { margin-right:auto; display:flex; align-items:center; min-width:0; flex:1 1 260px; }
      .modal-foot-left .dlg-check { margin:0; font-size:13px; line-height:1.35; }
      .fd-open.danger { background:var(--error-color,#db4437); }
      .fd-open[disabled] { opacity:.45; cursor:default; filter:none; }
      .dlg-intro { margin:0 0 12px; line-height:1.5; font-size:13.5px; }
      .dlg-field { display:flex; flex-direction:column; gap:4px; margin-bottom:10px; font-size:13px; color:var(--secondary-text-color); }
      .dlg-check { display:flex; gap:8px; align-items:flex-start; margin:6px 0; font-size:13.5px; line-height:1.4; cursor:pointer; }
      .dlg-check input { margin-top:2px; accent-color:var(--primary-color,#3f9dff); }
      .dlg-sub { font-weight:700; font-size:13px; margin:12px 0 4px; }
      .dlg-backup { margin:8px 0; padding:8px 12px; border-radius:10px; background:var(--secondary-background-color,#2b2b2b); }
      .dlg-warn { margin:6px 0; padding:8px 10px; border-radius:8px; font-size:13px; line-height:1.4;
        background:rgba(255,166,0,.14); color:var(--primary-text-color); border:1px solid rgba(255,166,0,.35); }
      .dlg-preview .table-wrap { padding:0; margin:8px 0; }
      .dlg-preview table { font-size:12.5px; }
      .dlg-preview td .mono { word-break:break-all; }
      .dlg-status { margin-top:10px; font-size:13.5px; font-weight:600; }
      .dlg-status.busy { color:var(--info-color,#3f9dff); }
      .dlg-status.ok { color:var(--success-color,#43a047); }
      .dlg-status.err { color:var(--error-color,#db4437); }
      .dlg-ids { resize:vertical; font-family:var(--code-font-family,monospace); }
      .pk { position:relative; }
      .pk-field { display:flex; align-items:center; position:relative; }
      .pk-field .pk-input { padding-right:34px; }
      .pk-caret { position:absolute; right:6px; border:none; background:transparent; color:var(--secondary-text-color); font-size:15px; cursor:pointer; padding:4px 6px; }
      .pk-chips { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px; min-height:0; align-items:center; }
      .pk-chips:empty { display:none; }
      .pk-head { display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap; }
      .pk-head-info { flex:1; min-width:120px; }
      .pk-view { border:1px solid var(--divider-color); background:transparent; color:var(--primary-text-color); border-radius:999px; font-size:12px; padding:3px 10px; cursor:pointer; }
      .pk-view:hover { background:rgba(127,127,127,.14); }
      .pk-sel-search { flex:0 1 200px; min-width:120px; padding:4px 10px; border-radius:999px; border:1px solid var(--divider-color);
        background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); font-size:12px; }
      .pk-head [hidden] { display:none; }
      .pk-chips.list { display:block; max-height:320px; overflow:auto; border:1px solid var(--divider-color); border-radius:10px; }
      .pk-lrow { display:flex; align-items:center; gap:10px; padding:6px 6px 6px 12px; border-bottom:1px solid var(--divider-color); }
      .pk-lrow:last-child { border-bottom:none; }
      .pk-lrow:hover { background:rgba(127,127,127,.08); }
      .pk-lmain { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; }
      .pk-lname { font-size:13px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .pk-lid { font-size:11.5px; color:var(--secondary-text-color); word-break:break-all; align-self:flex-start; max-width:100%; }
      .pk-lnote { font-size:12px; color:var(--secondary-text-color); white-space:nowrap; }
      .pk-lrow .pk-x { font-size:18px; padding:2px 10px; border-radius:8px; }
      .pk-lrow .pk-x:hover { background:rgba(219,68,55,.15); color:var(--error-color,#db4437); }
      .pk-chip { display:inline-flex; align-items:center; gap:4px; font-size:12px; padding:3px 4px 3px 9px; border-radius:999px;
        background:rgba(63,157,255,.16); border:1px solid rgba(63,157,255,.35); }
      .pk-x { border:none; background:transparent; color:var(--secondary-text-color); cursor:pointer; font-size:15px; line-height:1; padding:0 4px; }
      .pk-panel { margin-top:4px; border:1px solid var(--divider-color); border-radius:10px; background:var(--secondary-background-color,#2b2b2b); overflow:hidden; }
      .pk-panel[hidden] { display:none; }
      .pk-bar { display:flex; flex-wrap:wrap; gap:6px; padding:8px; border-bottom:1px solid var(--divider-color); align-items:center; }
      .pk-f { border:1px solid var(--divider-color); background:transparent; color:var(--primary-text-color); border-radius:999px; padding:3px 10px; font-size:12px; cursor:pointer; }
      .pk-f.active { background:var(--pc-btn); color:#fff; border-color:transparent; }
      .pk-dom { margin-left:auto; }
      .pk-list { max-height:260px; overflow:auto; }
      .pk-row { display:flex; gap:10px; align-items:flex-start; padding:7px 10px; cursor:pointer; border-bottom:1px solid rgba(127,127,127,.12); }
      .pk-row:hover { background:rgba(127,127,127,.12); }
      .pk-row.sel { background:rgba(63,157,255,.14); }
      .pk-cb { font-size:16px; line-height:1.2; color:var(--primary-color,#3f9dff); }
      .pk-main { min-width:0; flex:1; }
      .pk-id { font-size:12.5px; word-break:break-all; }
      .pk-sub { display:flex; flex-wrap:wrap; gap:8px; font-size:11.5px; margin-top:2px; align-items:center; }
      .pk-badge { font-size:10.5px; padding:1px 7px; border-radius:999px; background:rgba(127,127,127,.2); color:var(--primary-text-color); }
      .pk-badge.warn { background:rgba(255,166,0,.2); color:var(--warning-color,#ffa600); }
      .pk-empty { padding:14px; text-align:center; font-size:13px; }
      .pk-foot { display:flex; gap:8px; align-items:center; padding:6px 8px; border-top:1px solid var(--divider-color); flex-wrap:wrap; }
      .pk-foot .muted { margin-right:auto; }
      .fd-hero-acts { display:flex; flex-direction:column; gap:8px; flex:none; }
      /* v1.2.4: Ergebnis „Jetzt testen“ */
      .at-card { display:flex; align-items:center; gap:14px; padding:12px 16px; margin:0 0 16px; border-radius:12px;
        border:1px solid var(--divider-color); background:var(--card-background-color); animation:atIn .25s ease; }
      .at-ok { background:rgba(67,160,71,.12); border-color:rgba(67,160,71,.5); }
      .at-error { background:rgba(219,68,55,.12); border-color:rgba(219,68,55,.55); }
      .at-warn { background:rgba(255,166,0,.11); border-color:rgba(255,166,0,.5); }
      .at-wait { background:rgba(63,157,255,.10); border-color:rgba(63,157,255,.4); }
      .at-ico { flex:none; width:30px; font-size:22px; text-align:center; }
      .at-wait .at-ico { width:22px; height:22px; margin:0 4px; box-sizing:border-box; border-radius:50%;
        border:3px solid rgba(63,157,255,.25); border-top-color:var(--info-color,#3f9dff); animation:atSpin .8s linear infinite; }
      .at-body { flex:1; min-width:0; }
      .at-title { font-weight:600; font-size:14px; margin-bottom:2px; }
      .at-line { font-size:13px; line-height:1.45; }
      .at-err { font-family:var(--code-font-family, monospace); font-size:12.5px; line-height:1.4; margin:3px 0;
        color:var(--error-color,#db4437); overflow-wrap:anywhere; }
      .at-meta { font-size:11.5px; color:var(--secondary-text-color); margin-top:4px; }
      .at-card .at-open { flex:none; text-decoration:none; color:inherit; }
      @keyframes atIn { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:none; } }
      @keyframes atSpin { to { transform:rotate(360deg); } }
      @media (max-width:620px) { .at-card { flex-wrap:wrap; } }
      /* v1.2.4: gleiche Spaltenaufteilung der Speicher-Tabellen */
      .tbl-split table { table-layout:fixed; width:100%; }
      .tbl-split th:nth-child(1), .tbl-split td:nth-child(1) { width:38%; overflow:hidden; text-overflow:ellipsis; }
      .tbl-split th:nth-child(2), .tbl-split td:nth-child(2) { width:18%; }
      .tbl-split th:nth-child(3), .tbl-split td:nth-child(3) { width:44%; }
      /* v1.2.4: Link-Menü (hier öffnen / neuer Tab / kopieren) */
      .link-menu { position:fixed; z-index:20000; min-width:230px; max-width:min(360px, calc(100vw - 16px)); padding:6px;
        border-radius:12px; background:var(--card-background-color,#1c1c1c); color:var(--primary-text-color);
        border:1px solid var(--divider-color); box-shadow:0 10px 32px rgba(0,0,0,.45); animation:lmIn .14s ease-out; }
      .lm-head { font-size:11px; color:var(--secondary-text-color); padding:4px 8px 6px; border-bottom:1px solid var(--divider-color);
        margin-bottom:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .lm-item { display:flex; align-items:center; gap:10px; width:100%; padding:7px 9px; border:none; border-radius:8px;
        background:transparent; color:inherit; font:inherit; font-size:13.5px; text-align:left; cursor:pointer; }
      .lm-item:hover, .lm-item:focus-visible { background:color-mix(in srgb, var(--pc-btn) 18%, transparent); outline:none; }
      .lm-ico { width:20px; text-align:center; flex:none; }
      .lm-txt { display:flex; flex-direction:column; min-width:0; }
      .lm-s { font-size:11px; color:var(--secondary-text-color); }
      .lm-row { display:flex; align-items:stretch; gap:2px; }
      .lm-row .lm-item { flex:1; min-width:0; }
      .lm-nt { flex:none; width:34px; border:none; border-radius:8px; background:transparent; color:var(--secondary-text-color);
        cursor:pointer; font-size:15px; }
      .lm-nt:hover, .lm-nt:focus-visible { background:color-mix(in srgb, var(--pc-btn) 18%, transparent); color:var(--primary-text-color); outline:none; }
      .lm-sep { font-size:10.5px; text-transform:uppercase; letter-spacing:.06em; color:var(--secondary-text-color); padding:8px 9px 3px; }
      .lm-sep.lm-line { padding:0; margin:4px 0; border-top:1px solid var(--divider-color); }
      .lm-l { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      @keyframes lmIn { from { opacity:0; transform:translateY(-4px) scale(.98); } to { opacity:1; transform:none; } }
      /* v1.2.4: Direkt zur Lösung (Ende der Diagnose) */
      .fd-solve { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:14px; padding:10px 12px; border-radius:10px;
        background:color-mix(in srgb, var(--pc-btn) 9%, transparent); border:1px dashed color-mix(in srgb, var(--pc-btn) 45%, transparent); }
      .fd-solve-h { font-size:12px; font-weight:600; letter-spacing:.04em; text-transform:uppercase; color:var(--secondary-text-color); margin-right:4px; }
      .fd-solve-btn { text-decoration:none; color:inherit; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .fd-solve-btn.first { background:var(--pc-btn); border-color:transparent; color:#fff; font-weight:600; }
      .fd-solve-btn.first:hover { filter:brightness(1.1); }
      /* v1.2.4: Schnell-Navigation in der Kopfzeile */
      .nav-seg { display:inline-flex; border-radius:20px; background:rgba(255,255,255,.10); padding:2px; gap:2px; }
      .toolbar .nav-seg .nav-btn { padding:5px 10px; border-radius:18px; background:transparent; line-height:0; }
      .toolbar .nav-seg .nav-btn:hover { background:rgba(255,255,255,.22); }
      .toolbar .nav-seg .nav-btn.active { background:rgba(255,255,255,.30); }
      .nav-btn ha-icon { --mdc-icon-size:20px; width:20px; height:20px; display:inline-block; }
      .f-resolved .log-bar { justify-content:space-between; margin:4px 0 6px; }
      /* v1.2.4: Suche in Befunden */
      .f-search { position:relative; flex:1 1 360px; max-width:620px; display:flex; align-items:center; }
      .f-search-ico { position:absolute; left:11px; font-size:13px; opacity:.6; pointer-events:none; }
      .f-search-in { width:100%; box-sizing:border-box; padding:8px 34px 8px 33px; border-radius:10px; font:inherit; font-size:13.5px;
        border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color);
        transition:border-color .15s, box-shadow .15s; }
      .f-search-in:focus { outline:none; border-color:var(--pc-btn); box-shadow:0 0 0 3px color-mix(in srgb, var(--pc-btn) 25%, transparent); }
      .f-search-in::-webkit-search-cancel-button { display:none; }
      .f-search-x { position:absolute; right:6px; width:24px; height:24px; border:none; border-radius:50%; cursor:pointer;
        background:transparent; color:var(--secondary-text-color); font-size:17px; line-height:1; display:none; }
      .f-search-x:hover { background:var(--divider-color); color:var(--primary-text-color); }
      .f-search.has-q .f-search-x { display:block; }
      .f-search.has-q .f-search-in { border-color:var(--pc-btn); }
      .f-search-info { font-size:12.5px; }
      .f-hit { display:inline-block; margin-left:8px; padding:1px 8px; border-radius:10px; font-size:11.5px; cursor:pointer;
        background:color-mix(in srgb, var(--pc-btn) 18%, transparent); border:1px solid color-mix(in srgb, var(--pc-btn) 45%, transparent);
        overflow-wrap:anywhere; animation:atIn .2s ease; }
      tr.q-hit > td { background:color-mix(in srgb, var(--pc-btn) 14%, transparent); }
      tr.q-hit > td:first-child { box-shadow:inset 3px 0 0 var(--pc-btn); }
      /* v1.2.4: Ein-/Ausschalten */
      .vb-btn.au-toggle.au-on { border-color:rgba(67,160,71,.6); }
      .vb-btn.busy { opacity:.7; cursor:progress; }
      .vb-btn.flash-ok { animation:flashOk 1s ease; }
      .vb-btn.flash-err { animation:flashErr 1s ease; }
      @keyframes flashOk { 0% { box-shadow:0 0 0 0 rgba(67,160,71,.7); } 100% { box-shadow:0 0 0 12px rgba(67,160,71,0); } }
      @keyframes flashErr { 0%, 100% { transform:none; } 25% { transform:translateX(-3px); } 75% { transform:translateX(3px); } }
      /* v1.2.4: IDs immer in einer Zeile */
      .id-cell { max-width:none; white-space:nowrap; }
      .id-cell > .mono, .id-cell > .id-link { white-space:nowrap; word-break:normal; overflow-wrap:normal; }
      /* v1.2.4: Animationen (nur beim ersten Aufbau einer Seite bzw. wenn sich Werte ändern) */
      .anim-in { animation:fadeUp .34s cubic-bezier(.2,.8,.2,1) both; animation-delay:var(--d, 0ms); }
      .anim-grow { animation:growX 1.6s cubic-bezier(.25,.8,.25,1) both; animation-delay:var(--d, 0ms); transform-origin:left center; }
      .anim-bump { animation:bump 1.2s ease; }
      .f-cat-n, .cc-n, .cc-ring-in b { display:inline-block; }
      .job-pill.done .sp-pct, .job-pill.error .sp-pct { font-size:12px; }
      @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
      @keyframes growX { from { transform:scaleX(0); } to { transform:scaleX(1); } }
      @keyframes bump { 0% { transform:scale(1); } 30% { transform:scale(1.18); color:var(--pc-btn); } 100% { transform:scale(1); } }
      .job-pill { display:inline-flex; align-items:center; gap:7px; }
      .job-pill .sp-ringw { width:22px; height:22px; }
      .job-pill .sp-ring { -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px));
        mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px)); }
      .job-pill .sp-pct { font-size:8px; }
      .job-pill.running .sp-ringw::after { content:""; position:absolute; inset:-3px; border-radius:50%;
        border:2px solid transparent; border-top-color:rgba(255,255,255,.55); animation:atSpin 1.1s linear infinite; }
      @media (prefers-reduced-motion: reduce) {
        .anim-in, .anim-grow, .anim-bump, .at-card, .scan-pill, .f-hit { animation:none !important; }
      }
      /* v1.2.4: Erstmals / Zuletzt beobachtet im Verlauf */
      .fd-seen { display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; margin:2px 0 16px; }
      .fd-seen-box { padding:10px 14px; border-radius:10px; background:var(--secondary-background-color,#2b2b2b);
        border:1px solid var(--divider-color); border-left:4px solid var(--divider-color); }
      .fd-seen-box:first-child { border-left-color:var(--pc-btn); }
      .fd-seen-l { font-size:12px; color:var(--secondary-text-color); }
      .fd-seen-v { font-size:15px; font-weight:600; margin:2px 0 1px; font-variant-numeric:tabular-nums; }
      /* v1.2.4: Scan-Fortschritt in der Kopfzeile */
      .scan-pill { display:flex; align-items:center; gap:9px; padding:3px 13px 3px 3px; border-radius:22px;
        background:rgba(255,255,255,.12); font-size:12px; line-height:1.25; max-width:270px; animation:atIn .25s ease;
        transition:background .25s; }
      .scan-pill[hidden] { display:none; }
      .sp-ringw { position:relative; flex:none; width:32px; height:32px; }
      .sp-ring { position:absolute; inset:0; border-radius:50%;
        background:conic-gradient(currentColor calc(var(--p, 0) * 1%), rgba(255,255,255,.18) 0);
        -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3.5px));
        mask:radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3.5px)); }
      .scan-pill.running .sp-ringw::after { content:""; position:absolute; inset:-3px; border-radius:50%;
        border:2px solid transparent; border-top-color:rgba(255,255,255,.55); animation:atSpin 1.1s linear infinite; }
      .sp-pct { position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
        font-size:10px; font-weight:700; font-variant-numeric:tabular-nums; }
      .sp-text { display:flex; flex-direction:column; min-width:0; }
      .sp-l1 { font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .sp-l2 { opacity:.82; white-space:nowrap; font-variant-numeric:tabular-nums; }
      .scan-pill.done { background:rgba(67,160,71,.38); }
      .scan-pill.done .sp-pct, .scan-pill.failed .sp-pct { font-size:14px; }
      .scan-pill.failed { background:rgba(219,68,55,.42); }
      .scan-pill.new { cursor:pointer; }
      .scan-pill.new:hover { background:rgba(67,160,71,.55); }
      .scan-pill.new .sp-l2 { text-decoration:underline; opacity:1; }
      .toolbar #scan.scanning[disabled] { opacity:1; }
      .toolbar #scan.scanning { background:linear-gradient(90deg, rgba(255,255,255,.30) 0 var(--sp, 0%), rgba(255,255,255,.10) var(--sp, 0%) 100%); }
      @media (max-width:760px) { .sp-text { display:none; } .scan-pill { padding:3px; } }
      @media (max-width:560px) {
        .toolbar { gap:6px; padding:0 10px; }
        .toolbar .title { font-size:17px; }
        .toolbar .title .app-ver, .toolbar .meta, .toolbar #dl-html, .toolbar #dl-md { display:none; }
        .toolbar .title { white-space:nowrap; min-width:0; overflow:hidden; text-overflow:ellipsis; }
        .toolbar button { white-space:nowrap; }
        .toolbar .nav-seg .nav-btn { padding:5px 8px; }
        .toolbar button { padding:7px 11px; }
      }
      .vb-btn.warn-btn { border-color:rgba(255,166,0,.5); }
      .db-calm { font-size:12.5px; line-height:1.45; margin:-2px 0 10px; padding:7px 10px; border-radius:8px;
        background:rgba(63,157,255,.10); border:1px solid rgba(63,157,255,.28); }
      .dlg-check-h { display:block; font-size:12px; color:var(--secondary-text-color); margin-top:1px; }
      .dlg-explain { margin:0 0 12px; padding:10px 14px; border-radius:10px; background:rgba(63,157,255,.10); border:1px solid rgba(63,157,255,.28); }
      .dlg-explain-t { font-weight:700; font-size:13.5px; margin-bottom:4px; }
      .dlg-explain ul { margin:0; padding-left:20px; font-size:13px; line-height:1.55; }
      .table-wrap + .dlg-explain, .dlg-explain + .muted { margin-top:6px; }
      details.section > div > .dlg-explain { margin:8px 12px 6px; }
      .cc-intro { padding:6px 14px 10px; font-size:13px; line-height:1.5; color:var(--secondary-text-color); }
      .cc-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px; padding:0 12px 14px; }
      /* Kachel in der Farbe ihres Zustands einfärben (grün = alles sauber, orange = offen, blau = Hinweis/prüfen).
         color-mix mischt die Statusfarbe in den Hintergrund des Themes – passt so zu hellem und dunklem Theme. */
      .cc-tile { --cc-c:var(--info-color,#3f9dff); --cc-a:11%;
        display:flex; flex-direction:column; gap:4px; padding:12px 14px; border-radius:12px; position:relative; overflow:hidden;
        background:var(--secondary-background-color,#2b2b2b);
        background:color-mix(in srgb, var(--cc-c) var(--cc-a), var(--secondary-background-color,#2b2b2b));
        border:1px solid var(--divider-color);
        border-color:color-mix(in srgb, var(--cc-c) 32%, transparent);
        transition:background-color .2s ease, border-color .2s ease; }
      .cc-tile.ok { --cc-c:var(--success-color,#43a047); --cc-a:13%; }
      .cc-tile.warn { --cc-c:var(--warning-color,#ffa600); --cc-a:16%; }
      .cc-tile:hover { --cc-a:20%; }
      .cc-tile.ok:hover { --cc-a:20%; }
      .cc-tile.warn:hover { --cc-a:24%; }
      .cc-top { display:flex; justify-content:space-between; align-items:center; }
      .cc-ico { font-size:20px; }
      .cc-n { font-size:20px; font-weight:700; }
      .cc-tile.ok .cc-n { color:var(--success-color,#43a047); }
      .cc-tile.warn .cc-n { color:var(--warning-color,#ffa600); }
      .cc-title { font-weight:600; font-size:13.5px; }
      .cc-desc { font-size:12px; line-height:1.4; color:var(--secondary-text-color); flex:1; }
      .cc-tile .vb-btn { align-self:flex-start; margin-top:6px; }
      .rl-list { display:flex; flex-direction:column; gap:8px; }
      .rl-title { display:flex; flex-direction:column; align-items:flex-start; gap:2px; min-width:0; border:none; background:transparent; color:var(--primary-text-color);
        padding:0; text-align:left; cursor:pointer; font:inherit; }
      .rl-title:hover .f-res-title { color:var(--primary-color,#3f9dff); text-decoration:underline; }
      .rl-title[disabled] { cursor:default; }
      .toolbar .meta.refreshing { color:var(--info-color,#3f9dff); opacity:1; }
      .rl-row { display:grid; grid-template-columns:1fr auto auto auto; gap:12px; align-items:center; padding:8px 10px; border-radius:10px; background:var(--secondary-background-color,#2b2b2b); }
      .ok-text { color:var(--success-color,#43a047); }
      .cfg-out { white-space:pre-wrap; word-break:break-word; font-family:var(--code-font-family,monospace); font-size:12.5px; line-height:1.5;
        background:var(--secondary-background-color,#2b2b2b); border-radius:10px; padding:10px 12px; max-height:320px; overflow:auto; }
      /* ----- Kopf: kompakte Kennzahlen, Risiko + Pflege-Center ----- */
      .stat-grid.kpi { grid-template-columns:repeat(8, minmax(0, 1fr)); gap:10px; margin-bottom:14px; }
      /* Tablet: 2 Reihen à 4 statt 7 + 1, Handy: 2 Spalten (nach Breite des Inhalts, nicht des Fensters) */
      @container percyta (max-width: 1200px) { .stat-grid.kpi { grid-template-columns:repeat(4, minmax(0, 1fr)); } }
      @container percyta (max-width: 540px) { .stat-grid.kpi { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
      .kpi .stat { padding:9px 12px; gap:10px; border-radius:12px; box-shadow:none; }
      .kpi .stat-icon { font-size:18px; }
      .kpi .stat-value { font-size:19px; }
      .kpi .stat-label { font-size:11.5px; line-height:1.25; }
      .hero-grid { display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1.25fr); gap:14px; margin-bottom:16px; align-items:stretch; }
      @media (max-width:1000px) { .hero-grid { grid-template-columns:1fr; } }
      .hero-grid > .riskbar-card { margin-bottom:0; }
      .rk-card { display:flex; flex-direction:column; gap:10px; }
      .rk-card .riskbar { margin-top:2px; }
      .rk-card .legend { margin-top:0; }
      .rk-shield { flex:none; width:58px; height:58px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:28px;
        background:rgba(63,157,255,.12); }
      .rk-list { padding-top:8px; border-top:1px dashed var(--divider-color); }
      .cc-p-n.bad { background:rgba(219,68,55,.18); color:var(--error-color,#db4437); }
      .cc-p-n.ok { background:rgba(67,160,71,.16); color:var(--success-color,#43a047); }
      .cc-preview { display:flex; flex-direction:column; gap:10px; }
      .cc-p-head { display:flex; align-items:center; gap:14px; }
      .cc-ring { --p:0; flex:none; width:58px; height:58px; border-radius:50%;
        background:conic-gradient(var(--success-color,#43a047) calc(var(--p) * 1%), var(--divider-color) 0); display:flex; align-items:center; justify-content:center; }
      .cc-ring-in { width:46px; height:46px; border-radius:50%; background:var(--card-background-color,#1c1c1c); display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.05; }
      .cc-ring-in b { font-size:13px; }
      .cc-ring-in span { font-size:9.5px; color:var(--secondary-text-color); }
      .cc-p-title { flex:1; min-width:0; }
      .cc-p-name { font-size:15px; font-weight:700; }
      .cc-p-sum { font-size:12.5px; font-weight:600; margin-top:2px; }
      .cc-p-sum.warn { color:var(--warning-color,#ffa600); }
      .cc-p-sum.ok { color:var(--success-color,#43a047); }
      .cc-open { flex:none; cursor:pointer; border:none; border-radius:10px; padding:8px 14px; font-size:13px; font-weight:600; background:var(--pc-btn); color:#fff; text-decoration:none; }
      .cc-open:hover { filter:brightness(1.1); }
      .cc-p-list { display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:4px 10px; }
      .cc-p-row { display:flex; align-items:center; gap:8px; padding:5px 8px; border-radius:8px; border:none; background:transparent; color:var(--primary-text-color);
        cursor:pointer; text-align:left; font-size:12.5px; }
      .cc-p-row:hover { background:rgba(127,127,127,.12); }
      .cc-p-ico { width:18px; text-align:center; }
      .cc-p-lbl { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .cc-p-row.ok .cc-p-lbl { color:var(--secondary-text-color); }
      .cc-p-ok { color:var(--success-color,#43a047); font-weight:700; }
      .cc-p-n { font-weight:700; font-size:12px; padding:1px 8px; border-radius:999px; background:rgba(63,157,255,.16); color:var(--info-color,#3f9dff); }
      .cc-p-n.warn { background:rgba(255,166,0,.18); color:var(--warning-color,#ffa600); }
      .cc-p-n.info { background:rgba(127,127,127,.18); color:var(--primary-text-color); }
      .cc-link { cursor:pointer; border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color);
        border-radius:999px; padding:4px 11px; font-size:12px; }
      .cc-link:hover { border-color:var(--primary-color,#3f9dff); }
      .care-page .cc-hero { align-items:center; padding-left:22px; }
      .cc-hero::before { display:none; }
      .care-page .cc-ring { width:72px; height:72px; }
      .care-page .cc-ring-in { width:58px; height:58px; }
      .care-page .cc-ring-in b { font-size:16px; }
      /* Pflegebedarf: Ring färbt sich nach Stufe, 0 % = grüner Ring */
      .cc-ring.lvl-ok { --c:var(--success-color,#43a047); --tr:rgba(67,160,71,.55); }
      .cc-ring.lvl-low { --c:#e6b800; --tr:rgba(230,184,0,.22); }
      .cc-ring.lvl-mid { --c:#ff8c1a; --tr:rgba(255,140,26,.22); }
      .cc-ring.lvl-high { --c:var(--error-color,#db4437); --tr:rgba(219,68,55,.22); }
      .cc-ring[class*="lvl-"] { background:conic-gradient(var(--c) calc(var(--p) * 1%), var(--tr) 0); }
      .cc-ring.lvl-ok .cc-ring-in b { color:var(--success-color,#43a047); }
      .cc-p-sum.lvl-ok { color:var(--success-color,#43a047); }
      .cc-p-sum.lvl-low { color:#d4a900; }
      .cc-p-sum.lvl-mid { color:#ff8c1a; }
      .cc-p-sum.lvl-high { color:var(--error-color,#db4437); }
      .cc-hero.lvl-ok { --sev:var(--success-color,#43a047); }
      .cc-hero.lvl-low { --sev:#e6b800; }
      .cc-hero.lvl-mid { --sev:#ff8c1a; }
      .cc-hero.lvl-high { --sev:var(--error-color,#db4437); }
      .cc-p-head { flex-wrap:wrap; }
      .cc-p-btns { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
      .sc-why { padding:12px 2px 2px; border-top:1px dashed var(--divider-color); font-size:13px; animation:fadeIn .18s ease; }
      .care-page .sc-why { padding:16px 18px; margin-bottom:16px; border-top:none; }
      .sc-row { display:grid; grid-template-columns:20px minmax(0,1.6fr) minmax(0,1.3fr) 70px 58px 112px; gap:8px; align-items:center; padding:4px 0; }
      .sc-row.sc-link { cursor:pointer; border-radius:8px; padding:4px 6px; margin:0 -6px; }
      .sc-row.sc-link:hover, .sc-row.sc-link:focus-visible { background:rgba(127,127,127,.12); outline:none; }
      .sc-act { justify-self:end; padding:3px 10px !important; font-size:12px !important; }
      .sc-row.sc-head { font-size:11.5px; text-transform:uppercase; letter-spacing:.03em; padding-bottom:2px; }
      .sc-row.ok .sc-lbl { color:var(--secondary-text-color); }
      .sc-lbl { overflow:hidden; text-overflow:ellipsis; }
      .sc-val { font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .sc-bar { height:7px; border-radius:99px; background:rgba(127,127,127,.18); overflow:hidden; }
      .sc-bar span { display:block; height:100%; border-radius:99px; background:var(--success-color,#43a047); }
      .sc-bar.lvl-mid span { background:#ff8c1a; }
      .sc-bar.lvl-high span { background:var(--error-color,#db4437); }
      .sc-bar.lvl-low span { background:#e6b800; }
      .sc-row.ok .sc-bar span { background:var(--success-color,#43a047); }
      .sc-pts { text-align:right; font-variant-numeric:tabular-nums; font-size:12px; font-weight:600; }
      .sc-total { margin-top:8px; padding-top:8px; border-top:1px solid var(--divider-color); }
      .sc-why .note { color:var(--secondary-text-color); font-size:12px; margin-top:8px; line-height:1.45; }
      @media (max-width:560px) { .sc-row { grid-template-columns:20px minmax(0,1fr) 54px auto; } .sc-val, .sc-bar, .sc-bar-h { display:none; } }
      details.section.cc-reports { margin:0 0 16px; }
      .f-help { margin:2px 0 10px; }
      .f-help > summary { cursor:pointer; font-size:13px; color:var(--secondary-text-color); padding:4px 0; }
      .f-help > summary:hover { color:var(--primary-text-color); }
      .f-help .dlg-explain { margin:6px 0 0; }
      /* v1.2.4: Infobox und Label-Box etwas eingerückt; Label-Box hervorgehoben (aktiv steuerbar) */
      .f-body > .f-help { margin-left:8px; margin-right:8px; }
      .f-body > .f-supp { margin-left:8px; }
      .f-body > .f-help.f-labels { padding:4px 12px; border-radius:10px;
        background:color-mix(in srgb, var(--pc-btn) 8%, transparent); border:1px solid color-mix(in srgb, var(--pc-btn) 40%, transparent);
        border-left:4px solid var(--pc-btn); }
      .f-body > .f-help.f-labels > summary { color:var(--primary-text-color); font-weight:600; font-size:13.5px; padding:6px 0; }
      .f-body > .f-help.f-labels[open] > summary { margin-bottom:2px; }
      .pk-clear { border:1px solid var(--divider-color); background:transparent; color:var(--secondary-text-color); border-radius:999px; font-size:12px; padding:3px 10px; cursor:pointer; }
      .pk-clear:hover { color:var(--primary-text-color); background:rgba(127,127,127,.14); }
      .dlg-preview.loading .table-wrap { opacity:.45; transition:opacity .2s; }
      .pv-loading { display:flex; flex-wrap:wrap; gap:4px 10px; align-items:baseline; font-size:13px; color:var(--info-color,#3f9dff); margin:6px 0; }
      .bk-space { margin-top:6px; }
      .ns-box { margin:10px 0; padding:10px 14px; border-radius:10px; font-size:13px; line-height:1.45; background:rgba(219,68,55,.08); border:1px solid rgba(219,68,55,.35); }
      .ns-title { font-weight:700; margin-bottom:4px; }
      .ns-box.ok { background:rgba(67,160,71,.08); border-color:rgba(67,160,71,.4); }
      .ns-row { display:flex; gap:10px; align-items:center; flex-wrap:wrap; padding:4px 0; border-bottom:1px solid var(--divider-color); }
      .bk-other { margin-top:14px; }
      .bk-left .ns-row span:first-child { word-break:break-all; }
      .ns-row .mono { flex:1; min-width:0; word-break:break-all; }
      .err-table tbody tr { cursor:pointer; }
      .err-table tbody tr:hover { background:rgba(127,127,127,.10); }
      .er-msg { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; word-break:break-word; }
      .err-table table { table-layout:fixed; width:100%; }
      .err-table th:nth-child(1) { width:13%; } .err-table th:nth-child(2) { width:22%; } .err-table th:nth-child(3) { width:7%; }
      .err-table th:nth-child(5) { width:17%; } .err-table th:nth-child(6) { width:96px; }
      .err-table td { overflow:hidden; }
      .err-table td .mono { word-break:break-all; }
      .err-table td:last-child { overflow:visible; text-align:right; padding-right:14px; }
      .er-bar { padding:2px 12px 6px; }
      .er-kind { font-size:12px; word-break:break-word; }
      .er-go { padding:2px 10px; }
      .est-hl { color:var(--success-color,#43a047); font-weight:600; font-style:normal; }
      .er-btns { display:inline-flex; gap:6px; align-items:center; white-space:nowrap; }
      tr:has(.dbo-isok) td:not(:last-child) { opacity:.5; }
      .err-table tr:has(.er-acked) td:not(:last-child) { opacity:.5; }
      .er-allacked { padding:8px 2px; }
      .er-message { padding:10px 12px; border-radius:10px; background:var(--secondary-background-color,#2b2b2b); margin-bottom:10px; word-break:break-word; }
      .er-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:6px 16px; margin-bottom:12px; font-size:13px; }
      .er-kv { display:flex; flex-direction:column; gap:1px; min-width:0; }
      .er-kv span:last-child { word-break:break-word; }
      .er-diag ol { margin:0; padding-left:20px; font-size:13px; line-height:1.55; }
      .er-trace summary { cursor:pointer; font-size:13px; margin:8px 0 4px; }
      .cc-block { margin-bottom:16px; }
      .cc-block .cc-grid { padding:0; }
      .cc-hero-wrap { position:relative; }
      .cc-hero-side { display:flex; flex-direction:column; align-items:flex-end; gap:12px; align-self:flex-start; flex:none; }
      .care-page .cc-hero { align-items:flex-start; }
      .care-page .cc-hero > .cc-ring, .care-page .cc-hero > :first-child { align-self:center; }
      @media (max-width:600px) {
        .care-page .cc-hero { flex-wrap:wrap; row-gap:14px; align-items:center; }
        .care-page .cc-hero > .fd-hero-main { flex-basis:100%; order:-1; }
        .care-page .cc-hero > .fd-hero-main > .fd-title { padding-right:44px; }
        .cc-hero-side { display:contents; }
        .care-page .cc-hero .cc-cog { position:absolute; top:12px; right:12px; z-index:2; }
      }
      .cc-cog { position:relative; width:40px; height:40px; border-radius:50%; display:inline-flex;
        align-items:center; justify-content:center; cursor:pointer; color:var(--secondary-text-color); font-size:19px; line-height:1;
        background:var(--secondary-background-color,#2b2b2b); border:1px solid var(--divider-color); --mdc-icon-size:22px;
        transition:color .15s, border-color .15s, transform .3s; }
      .cc-cog:hover, .cc-cog.open { color:var(--primary-color); border-color:var(--primary-color); }
      .cc-cog.open { transform:rotate(45deg); }
      .cc-cog:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
      .cc-cog-menu { position:absolute; top:64px; right:22px; z-index:5; width:min(340px, calc(100% - 24px)); padding:8px;
        display:flex; flex-direction:column; gap:4px; border-radius:14px; border:1px solid var(--divider-color);
        background:var(--card-background-color,#1c1c1c); box-shadow:0 10px 28px rgba(0,0,0,.35); }
      .cc-cog-menu[hidden] { display:none; }
      .cc-cog-h { padding:4px 8px 6px; }
      .cc-cog-item { display:flex; gap:12px; align-items:center; text-align:left; cursor:pointer; padding:10px; border-radius:10px;
        border:0; background:none; color:var(--primary-text-color); font:inherit; }
      .cc-cog-item:hover, .cc-cog-item:focus-visible { background:color-mix(in srgb, var(--primary-color) 12%, transparent); outline:none; }
      .cc-cog-item .cc-tool-ib { width:38px; height:38px; border-radius:11px; --mdc-icon-size:21px; flex:none; }
      .cc-tools { display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:10px; }
      .cc-tool { display:flex; gap:12px; align-items:flex-start; text-align:left; cursor:pointer; padding:12px 14px; border-radius:12px;
        border:1px solid var(--divider-color); background:var(--secondary-background-color,#2b2b2b); color:var(--primary-text-color); }
      .cc-tool:hover { border-color:var(--primary-color,#3f9dff); transform:translateY(-1px); }
      .cc-tool-ico { font-size:22px; }
      .cc-tool-txt { display:flex; flex-direction:column; gap:2px; font-size:12.5px; line-height:1.4; }
      .cc-tool-txt b { font-size:13.5px; }
      /* ----- Fortschritt / Protokoll ----- */
      .jv { margin-top:8px; padding:12px 14px; border-radius:12px; background:var(--secondary-background-color,#2b2b2b); border:1px solid var(--divider-color); }
      .jv.done { border-color:rgba(67,160,71,.5); }
      .jv.error { border-color:rgba(219,68,55,.5); }
      .jv-head { display:flex; align-items:center; gap:10px; justify-content:space-between; }
      .jv-phase { font-weight:700; font-size:13.5px; }
      .jv-toggle { border:none; background:transparent; color:var(--primary-color,#3f9dff); cursor:pointer; font-size:12.5px; padding:2px 4px; }
      .jv-bar { height:8px; border-radius:6px; background:var(--divider-color); overflow:hidden; margin:10px 0 6px; position:relative; }
      .jv-bar > span { display:block; height:100%; background:var(--primary-color,#3f9dff); transition:width .6s ease; }
      .jv.done .jv-bar > span { background:var(--success-color,#43a047); }
      .jv.error .jv-bar > span { background:var(--error-color,#db4437); }
      .jv-bar.indet > span { position:absolute; animation:jvIndet 1.4s ease-in-out infinite; }
      @keyframes jvIndet { 0% { left:-30%; } 100% { left:100%; } }
      .jv-meta { font-size:12.5px; }
      .jv-term { margin:10px 0 0; max-height:220px; overflow:auto; padding:10px 12px; border-radius:8px; background:#0b0e12; color:#c9f2c9;
        font-family:var(--code-font-family,monospace); font-size:12px; line-height:1.55; white-space:pre-wrap; word-break:break-word; }
      .jv-term[hidden] { display:none; }
      .jv-hint { font-size:12px; margin-top:8px; line-height:1.45; }
      .job-pill { font-weight:600; }
      .job-pill[hidden] { display:none; }
      .job-pill.running { background:rgba(255,166,0,.30) !important; }
      .job-pill.done { background:rgba(67,160,71,.35) !important; }
      .job-pill.error { background:rgba(219,68,55,.40) !important; }
      .pv-ranges { display:flex; flex-direction:column; gap:2px; white-space:nowrap; font-size:12.5px; }
      .pv-range { display:flex; gap:6px; }
      .to-top { position:fixed; right:26px; bottom:26px; z-index:9999; width:46px; height:46px; border-radius:50%;
        border:none; cursor:pointer; background:var(--pc-btn); color:#fff; font-size:22px; line-height:1;
        box-shadow:0 4px 16px rgba(0,0,0,.38); opacity:0; transform:translateY(14px); pointer-events:none;
        transition:opacity .18s ease, transform .18s ease; display:flex; align-items:center; justify-content:center; }
      .to-top.show { opacity:.92; transform:translateY(0); pointer-events:auto; }
      .to-top:hover { opacity:1; box-shadow:0 6px 20px rgba(0,0,0,.45); }

      /* ===== Design 1.2.9: Statusfarben, Icon-Badges, Glas-Kopfzeile, Platzhalter, Tabellen ===== */
      .ib { flex:none; width:32px; height:32px; border-radius:10px; display:inline-flex; align-items:center; justify-content:center;
        background:rgba(127,127,127,.16); background:color-mix(in srgb, var(--ibc, var(--primary-color,#3f9dff)) 18%, transparent);
        color:var(--ibc, var(--primary-color,#3f9dff)); --mdc-icon-size:19px; font-size:17px; line-height:1; }
      .cc-p-row, .sec-row, .f-cat { --ibc:var(--tc); }
      .rk-card .rk-ib { width:58px; height:58px; border-radius:50%; --mdc-icon-size:30px; font-size:28px; }
      .ib > .ib-i { display:inline-flex; align-items:center; justify-content:center; color:inherit; }
      .ib > .emoji { font-size:inherit; width:auto; height:auto; }
      /* Pflege-Center-Kacheln */
      .cc-tile .cc-ib { --ibc:var(--cc-c); width:36px; height:36px; border-radius:11px; --mdc-icon-size:20px;
        background:color-mix(in srgb, var(--cc-c) 24%, transparent); }
      .cc-tile .cc-top { align-items:center; margin-bottom:4px; }
      .cc-chip { align-self:flex-start; margin-top:6px; display:inline-flex; align-items:center; gap:4px; padding:4px 11px; border-radius:999px; font-size:12px; font-weight:600;
        color:var(--success-color,#43a047); background:rgba(67,160,71,.16); background:color-mix(in srgb, var(--success-color,#43a047) 18%, transparent); }
      /* Kennzahlen, Werkzeuge, Überschriften */
      .stat .stat-ib { width:38px; height:38px; border-radius:12px; --mdc-icon-size:21px; }
      .kpi .stat .stat-ib { width:32px; height:32px; border-radius:10px; --mdc-icon-size:18px; }
      .cc-tool .cc-tool-ib { width:38px; height:38px; border-radius:11px; --mdc-icon-size:21px; }
      .cc-block-h { align-items:center; }
      .cc-block-h .cc-h-ib { width:30px; height:30px; border-radius:9px; --mdc-icon-size:18px; }
      /* Befund-Kategorien: Kachel in der Farbe des schwersten Befunds */
      .f-cat { --tc:var(--secondary-text-color,#9aa0aa); --ta:0%; padding:10px 12px; background:var(--secondary-background-color,#2b2b2b);
        background:color-mix(in srgb, var(--tc) var(--ta), var(--secondary-background-color,#2b2b2b)); }
      .f-cat::before { display:none; }
      .f-cat.fc-high { --tc:var(--error-color,#db4437); --ta:14%; border-color:color-mix(in srgb, var(--tc) 32%, transparent); }
      .f-cat.fc-medium { --tc:var(--warning-color,#ffa600); --ta:15%; border-color:color-mix(in srgb, var(--tc) 32%, transparent); }
      .f-cat.fc-low { --tc:var(--info-color,#3f9dff); --ta:11%; border-color:color-mix(in srgb, var(--tc) 30%, transparent); }
      .f-cat.fc-info { --ta:9%; }
      .f-cats .f-cat:hover, .f-cats .f-cat.active { border-color:var(--primary-color,#3f9dff); }
      .f-cats .f-cat.active { box-shadow:inset 0 0 0 1px var(--primary-color,#3f9dff); }
      .f-cat .f-cat-ib { width:30px; height:30px; border-radius:9px; --mdc-icon-size:18px; }
      /* Zeilen der Übersicht in der Farbe ihres Status */
      .sec-row { --tc:var(--secondary-text-color,#9aa0aa); --ta:0%; }
      .sec-row.tn-ok { --tc:var(--success-color,#43a047); --ta:6%; }
      .sec-row.tn-warn { --tc:var(--warning-color,#ffa600); --ta:8%; }
      .sec-row.tn-bad { --tc:var(--error-color,#db4437); --ta:8%; }
      .sec-row.tn-info { --tc:var(--info-color,#3f9dff); --ta:6%; }
      .sections.grouped > details.sec-row > .sec-summary { background:color-mix(in srgb, var(--tc) var(--ta), transparent); }
      .sections.grouped > details.sec-row > .sec-summary:hover { background:color-mix(in srgb, var(--tc) calc(var(--ta) + 5%), transparent); }
      .sec-row > .sec-summary .sec-ico { width:30px; height:30px; border-radius:9px; --mdc-icon-size:18px; color:var(--tc);
        background:color-mix(in srgb, var(--tc) 16%, transparent); }
      /* Pflege-Center-Vorschau: Zeilen eingefärbt */
      .cc-p-row { --tc:var(--secondary-text-color,#9aa0aa); --ta:0%; padding:4px 8px 4px 4px; background:color-mix(in srgb, var(--tc) var(--ta), transparent); }
      .cc-p-row.tn-ok { --tc:var(--success-color,#43a047); --ta:7%; }
      .cc-p-row.tn-warn { --tc:var(--warning-color,#ffa600); --ta:11%; }
      .cc-p-row.tn-info { --tc:var(--info-color,#3f9dff); --ta:7%; }
      .cc-p-row.tn-bad { --tc:var(--error-color,#db4437); --ta:10%; }
      .toolbar .meta.refreshing { color:inherit; }
      .cc-p-row:hover { background:color-mix(in srgb, var(--tc) calc(var(--ta) + 8%), rgba(127,127,127,.08)); }
      .cc-p-row .cc-p-ib { width:24px; height:24px; border-radius:7px; --mdc-icon-size:15px; font-size:13px; }
      /* Fortschritt je Bereich */
      .cc-prog { display:flex; align-items:center; gap:8px; font-size:12px; font-weight:500; color:var(--secondary-text-color); }
      .cc-block-h .cc-prog { margin-left:auto; }
      .cc-prog-bar { width:140px; height:6px; border-radius:999px; overflow:hidden; background:rgba(127,127,127,.22); flex:none; }
      .cc-prog-bar > span { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--success-color,#43a047), #7bd88f); transition:width .6s ease; }
      .cc-prog.compact { margin-top:6px; }
      .cc-prog.compact .cc-prog-bar { width:110px; height:5px; }
      @media (max-width:620px) { .cc-block-h { flex-wrap:wrap; } .cc-block-h .cc-prog { margin-left:0; width:100%; } }
      /* Pflegebedarf-Ring: Farbverlauf entlang des Rings, leichtes Leuchten */
      .cc-ring.lvl-ok { --c0:#7bd88f; }
      .cc-ring.lvl-low { --c0:var(--success-color,#43a047); }
      .cc-ring.lvl-mid { --c0:#e6b800; }
      .cc-ring.lvl-high { --c0:#ff8c1a; }
      .cc-ring[class*="lvl-"] { background:conic-gradient(var(--c0) 0, var(--c) calc(var(--p) * 1%), var(--tr) 0);
        box-shadow:0 0 18px color-mix(in srgb, var(--c) 24%, transparent); }
      /* Verlauf des Pflegebedarfs */
      .cc-hist { --c:var(--success-color,#43a047); display:flex; align-items:center; gap:10px; margin-top:10px; flex-wrap:wrap; font-size:12.5px; }
      .cc-hist.lvl-low { --c:#e6b800; }
      .cc-hist.lvl-mid { --c:#ff8c1a; }
      .cc-hist.lvl-high { --c:var(--error-color,#db4437); }
      .cc-hist-lbl { font-weight:600; color:var(--secondary-text-color); }
      .cc-spark-wrap { position:relative; width:440px; max-width:100%; flex:0 1 440px; padding:4px 0; touch-action:pan-y; cursor:crosshair; }
      .cc-spark { display:block; width:100%; height:auto; aspect-ratio:440 / 44; overflow:visible; }
      .cc-spark-guide, .cc-spark-hot, .cc-spark-tip { opacity:0; transition:opacity .12s; pointer-events:none; }
      .cc-spark-wrap.hover .cc-spark-guide, .cc-spark-wrap.hover .cc-spark-hot, .cc-spark-wrap.hover .cc-spark-tip { opacity:1; }
      .cc-spark-guide { stroke:var(--c); stroke-width:1; stroke-dasharray:3 3; stroke-opacity:.7; vector-effect:non-scaling-stroke; }
      .cc-spark-hot { fill:var(--card-background-color,#1c1c1c); stroke:var(--c); stroke-width:2; vector-effect:non-scaling-stroke; }
      .cc-spark-tip { position:absolute; bottom:calc(100% + 4px); left:0; z-index:3; display:flex; flex-direction:column; gap:1px; white-space:nowrap;
        padding:5px 9px; border-radius:8px; font-size:12px; line-height:1.25; background:var(--card-background-color,#1c1c1c);
        border:1px solid var(--divider-color); box-shadow:0 4px 14px rgba(0,0,0,.3); }
      .cc-spark-tip b { color:var(--c); font-size:13px; }
      .cc-spark-tip span { color:var(--secondary-text-color); }
      .cc-spark-line { fill:none; stroke:var(--c); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
      .cc-spark-area { fill:var(--c); fill-opacity:.15; stroke:none; }
      .cc-spark-dot { fill:var(--c); }
      .cc-hist-cmp { color:var(--secondary-text-color); }
      /* Kopfzeile mit Glas-Effekt */
      @supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))) {
        .toolbar { background:color-mix(in srgb, var(--app-header-background-color, var(--primary-color,#03a9f4)) 80%, transparent);
          -webkit-backdrop-filter:saturate(1.6) blur(16px); backdrop-filter:saturate(1.6) blur(16px);
          box-shadow:0 1px 0 rgba(255,255,255,.06); transition:box-shadow .2s ease; }
        .toolbar.scrolled { box-shadow:0 1px 0 rgba(255,255,255,.06), 0 8px 26px rgba(0,0,0,.24); }
      }
      /* Platzhalter beim Laden */
      .sk { border-radius:12px; background:rgba(127,127,127,.12);
        background:linear-gradient(100deg, rgba(127,127,127,.10) 30%, rgba(127,127,127,.22) 50%, rgba(127,127,127,.10) 70%);
        background-size:300% 100%; animation:skShine 1.5s ease-in-out infinite; }
      @keyframes skShine { 0% { background-position:100% 0; } 100% { background-position:0 0; } }
      @media (prefers-reduced-motion: reduce) { .sk { animation:none; } }
      .sk-wrap { display:flex; flex-direction:column; gap:14px; }
      .sk-lbl { margin:0 0 -4px 2px; }
      .sk-kpi { display:grid; grid-template-columns:repeat(8, minmax(0, 1fr)); gap:10px; }
      @container percyta (max-width: 1200px) { .sk-kpi { grid-template-columns:repeat(4, minmax(0, 1fr)); } }
      @container percyta (max-width: 540px) { .sk-kpi { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
      .sk-kpi-i { height:54px; }
      .sk-hero { display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1.25fr); gap:14px; }
      @media (max-width:1000px) { .sk-hero { grid-template-columns:1fr; } }
      .sk-card { height:190px; border-radius:14px; }
      .sk-rows { display:flex; flex-direction:column; gap:6px; }
      .sk-row { height:44px; border-radius:10px; }
      .sk-line { height:14px; border-radius:6px; margin:8px 0; }
      .sk-line:nth-child(2) { width:85%; }
      .sk-line:nth-child(3) { width:65%; }
      .empty.compact { padding:18px 18px 14px; }
      /* Tabellen: etwas mehr Luft, dezente Streifen, Zeile beim Darüberfahren, feste Kopfzeile */
      th { position:sticky; top:0; z-index:1; background:var(--card-background-color,#1c1c1c); }
      .dlg-preview th { background:transparent; }
      td { padding:10px 12px; }
      tbody tr { transition:background-color .12s ease; }
      tbody tr:nth-child(even) { background:rgba(127,127,127,.035); }
      tbody tr:hover { background:rgba(127,127,127,.10); background:color-mix(in srgb, var(--primary-color,#3f9dff) 9%, transparent); }
      tbody tr:last-child > td { border-bottom:none; }
      .table-wrap.long { max-height:min(70vh, 720px); overflow:auto; }
      /* Detailseiten: kein farbiger Rand links – das Icon zeigt die Statusfarbe */
      .fd-hero::before { display:none; }
      .fd-hero { padding-left:22px; }
      /* System & Wartung: reine Information grau */
      .cc-tile.info { --cc-c:var(--secondary-text-color,#9aa0aa); --cc-a:8%; }
      .cc-tile.info:hover { --cc-a:13%; }
      /* Breite: Pflege-Center folgt „Breite/Schmale Ansicht“ der Übersicht */
      .content:not(.narrow) .fd.care-page { max-width:none; }
      /* Offene Aufgaben hervorheben */
      .cc-tile.todo { --cc-a:19%; border-color:color-mix(in srgb, var(--cc-c) 75%, transparent);
        box-shadow:0 0 0 1px color-mix(in srgb, var(--cc-c) 55%, transparent), 0 6px 20px color-mix(in srgb, var(--cc-c) 20%, transparent); }
      .cc-tile.todo.warn { --cc-a:24%; }
      .cc-tile.todo:hover { --cc-a:26%; }
      .cc-tile.todo.warn:hover { --cc-a:30%; }
      .cc-tile.todo .cc-title { font-weight:700; }
      /* Zählt nicht zur Bewertung: gestrichelter Rahmen */
      .cc-tile.noscore { border-style:dashed; border-color:color-mix(in srgb, var(--cc-c) 50%, transparent); --cc-a:7%; }
      .cc-tile.noscore:hover { --cc-a:11%; }
      .cc-p-row.todo { box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--tc) 55%, transparent); }
      .cc-p-row.noscore { box-shadow:inset 0 0 0 1px transparent; outline:1px dashed color-mix(in srgb, var(--tc) 45%, transparent); outline-offset:-1px; }
      .clr-sw.clr-todo { box-shadow:0 0 0 1px var(--c), 0 0 6px color-mix(in srgb, var(--c) 60%, transparent); }
      .clr-sw.clr-dash { border-style:dashed; background:transparent; }
      /* TTS-Cache: Löschen-Icon in der Zeile */
      .tts-cell { display:inline-flex; align-items:center; gap:8px; }
      .icon-del { display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; padding:0; border-radius:7px; cursor:pointer;
        border:1px solid var(--divider-color); background:transparent; color:var(--secondary-text-color); --mdc-icon-size:16px; font-size:13px; }
      .icon-del:hover { color:var(--error-color,#db4437); border-color:color-mix(in srgb, var(--error-color,#db4437) 55%, transparent);
        background:color-mix(in srgb, var(--error-color,#db4437) 12%, transparent); }
      .icon-del .sec-ico { width:auto; height:auto; color:inherit; --mdc-icon-size:16px; }
      /* ESPHome & Build-Dateien */
      .be-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:12px; margin-top:10px; }
      .be-card { display:flex; flex-direction:column; gap:10px; padding:14px; border-radius:12px; border:1px solid var(--divider-color);
        background:var(--secondary-background-color,#2b2b2b); }
      .be-head { display:flex; align-items:center; gap:12px; }
      .be-ib { width:40px; height:40px; border-radius:12px; --mdc-icon-size:22px; }
      .be-title { flex:1; min-width:0; }
      .be-name { font-weight:600; }
      .be-size { display:flex; flex-direction:column; align-items:flex-end; }
      .be-size b { font-size:20px; }
      .be-parts { display:flex; flex-wrap:wrap; gap:6px; }
      .be-part { display:inline-flex; gap:6px; align-items:baseline; padding:3px 9px; border-radius:999px; font-size:12px;
        background:rgba(127,127,127,.12); }
      .be-part-n { color:var(--secondary-text-color); }
      .be-note { font-size:12.5px; line-height:1.5; padding:8px 10px; border-radius:8px; background:rgba(127,127,127,.08); }
      .be-info.be-warn { color:var(--warning-color,#ffa600); }
      .be-acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:auto; }
      /* Legende der Statusfarben */
      .clr-legend { margin:12px 0 4px; padding:10px 12px; border-radius:10px; background:rgba(127,127,127,.06); border:1px solid var(--divider-color); }
      .clr-legend-t { font-weight:600; font-size:12.5px; margin-bottom:6px; }
      .clr-row { display:flex; gap:9px; align-items:baseline; font-size:12.5px; line-height:1.55; }
      .clr-sw { flex:none; width:12px; height:12px; border-radius:4px; transform:translateY(1px);
        background:color-mix(in srgb, var(--c) 35%, transparent); border:1px solid var(--c); }
      .clr-legend .note { margin-top:6px; }
    `;

    const bar = this._el("div", { class: "toolbar" }, [
      this._el("div", { class: "title" }, [
        this._el("span", { text: "HA Percyta" }),
        this._el("span", { class: "app-ver", attrs: { id: "app-ver" } }),
      ]),
      this._el("div", { class: "meta", attrs: { id: "meta" } }),
      this._el("button", { text: "⤓ MD", attrs: { id: "dl-md", title: this._t("dl_md_title") } }),
      this._el("button", { text: "⤓ HTML", attrs: { id: "dl-html", title: this._t("dl_html_title") } }),
      this._el("button", { class: "job-pill", attrs: { id: "job-pill", hidden: "", title: this._t("jv_title") } }),
      this._el("div", { class: "scan-pill", attrs: { id: "scan-pill", hidden: "" } }, [
        this._el("div", { class: "sp-ringw" }, [this._el("div", { class: "sp-ring" }), this._el("span", { class: "sp-pct" })]),
        this._el("div", { class: "sp-text" }, [this._el("span", { class: "sp-l1" }), this._el("span", { class: "sp-l2" })]),
      ]),
      this._el("button", { text: this._t("rescan"), attrs: { id: "scan" } }),
      this._el("div", { class: "nav-seg", attrs: { role: "group" } }, [
        this._el("button", { class: "nav-btn", attrs: { id: "nav-home", type: "button", title: this._t("nav_home"), "aria-label": this._t("nav_home") } },
          [this._el("ha-icon", { attrs: { icon: "mdi:view-dashboard-outline" } })]),
        this._el("button", { class: "nav-btn", attrs: { id: "nav-care", type: "button", title: this._t("nav_care"), "aria-label": this._t("nav_care") } },
          [this._el("ha-icon", { attrs: { icon: "mdi:broom" } })]),
      ]),
      this._el("button", { class: "menu-btn", text: "☰", attrs: { id: "toggle-menu", title: this._t("sidebar_toggle"), "aria-label": this._t("sidebar_toggle") } }),
    ]);
    const content = this._el("div", { class: "content", attrs: { id: "content" } }, [
      this._skeleton(this._t("loading")),
    ]);
    const toTop = this._el("button", { class: "to-top", text: "↑", attrs: { id: "to-top", title: this._t("to_top"), "aria-label": this._t("to_top") } });

    this.shadowRoot.append(style, bar, content, toTop);
    this.shadowRoot.getElementById("scan").addEventListener("click", () => this._runScan());
    this.shadowRoot.getElementById("job-pill").addEventListener("click", () => this._jobDialog());
    // Letzte Klickstelle (für die Position des Link-Menüs).
    this.shadowRoot.addEventListener("click", (e) => {
      this._lastClick = { x: e.clientX, y: e.clientY, el: e.target, t: performance.now() };
    }, true);
    // Rechtsklick auf ein Ziel in Home Assistant: dasselbe Menü (hier öffnen / neuer Tab / …).
    // Shift + Rechtsklick zeigt weiterhin das Menü des Browsers.
    this.shadowRoot.addEventListener("contextmenu", (e) => {
      if (e.shiftKey) return;
      const el = e.composedPath().find((n) => n && n.dataset && n.dataset.link);
      if (!el) return;
      const link = el.dataset.link;
      if (!(link.startsWith("#entity:") || this._isInternalPath(link))) return;
      e.preventDefault();
      this._lastClick = { x: e.clientX, y: e.clientY, el, t: performance.now() };
      this._linkMenu(link, el._lmCtx);
    });
    this.shadowRoot.getElementById("nav-home").addEventListener("click", () => this._navHome());
    this.shadowRoot.getElementById("nav-care").addEventListener("click", () => this._navCare());
    const scanPill = this.shadowRoot.getElementById("scan-pill");
    const openNew = () => {
      if (!this._scanNew) return;
      this._scanNew = false;
      this._scanDone = null;
      this._renderScanPill();
      this._loadReport(true);
    };
    scanPill.addEventListener("click", openNew);
    scanPill.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openNew(); } });
    this.shadowRoot.getElementById("dl-md").addEventListener("click", () => this._download("md"));
    this.shadowRoot.getElementById("dl-html").addEventListener("click", () => this._download("html"));
    this.shadowRoot.getElementById("toggle-menu").addEventListener("click", () => this._toggleHaMenu());
    toTop.addEventListener("click", () => this._scrollToTop());
    this.addEventListener("scroll", this._scrollHandler);
    const contentEl = this.shadowRoot.getElementById("content");
    contentEl.addEventListener("toggle", () => this._queueSaveView(), true);
    contentEl.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest(".why-btn")) this._queueSaveView();
    });
  }

  _scrollOffset(e) {
    let top = 0;
    const t = e && e.target;
    if (t && t.nodeType === 1 && typeof t.scrollTop === "number") top = t.scrollTop;
    const se = document.scrollingElement || document.documentElement;
    return Math.max(top, this.scrollTop || 0, (se && se.scrollTop) || 0, window.pageYOffset || 0);
  }

  _evaluateTopButton(e) {
    const btn = this.shadowRoot.getElementById("to-top");
    if (!btn) return;
    let show = this._scrollOffset(e) > 300;
    if (!show) {
      const anchor = this.shadowRoot.getElementById("top-anchor");
      if (anchor) show = anchor.getBoundingClientRect().top < -300;
    }
    btn.classList.toggle("show", show);
    const tb = this.shadowRoot.querySelector(".toolbar");
    if (tb) tb.classList.toggle("scrolled", this._scrollOffset(e) > 4);
  }

  _scrollToTop() {
    const anchor = this.shadowRoot.getElementById("top-anchor");
    if (anchor && anchor.scrollIntoView) anchor.scrollIntoView({ behavior: "smooth", block: "start" });
    try { this.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
  }

  _toggleHaMenu() {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  // Nur interne HA-Pfade (beginnen mit genau einem "/") – nie javascript:, data: o. Ä.
  _isInternalPath(path) {
    return typeof path === "string" && /^\/(?![\/\\])[^\s]*$/.test(path);
  }

  // Ziele in Home Assistant: immer erst ein kleines Menü – hier öffnen (verlässt das Panel),
  // im neuen Tab öffnen oder Link kopieren; bei einer Entität zusätzlich der Dialog im Panel.
  _navigate(path, ctx) {
    if (!this._isInternalPath(path)) return;
    this._linkMenu(path, ctx);
  }

  _navigateNow(path) {
    if (!this._isInternalPath(path)) return;
    try {
      history.pushState(null, "", path);
      window.dispatchEvent(new Event("location-changed"));
    } catch (e) {}
  }

  // Zieladresse für einen echten Link (Rechtsklick → „In neuem Tab öffnen“).
  _hrefFor(link) {
    if (!link || typeof link !== "string") return null;
    if (link.startsWith("#entity:")) return "/history?entity_id=" + encodeURIComponent(link.slice(8));
    if (link.startsWith("#")) return null;
    if (/^https?:\/\//i.test(link)) return link;
    return this._isInternalPath(link) ? link : null;
  }

  // Beschriftung, die sagt, WAS geöffnet wird (Entität, Automation, Integration, Liste …).
  _linkLabel(link, short) {
    const l = String(link || "");
    const map = [
      [/^#entity:/, "lk_entity"], [/^#finding:/, "lk_finding"], [/^#percyta:/, "lk_percyta"],
      [/^\/config\/(automation|script)\/trace\//, "lk_trace"], [/^\/config\/automation\/edit\//, "lk_automation"],
      [/^\/config\/script\/edit\//, "lk_script"], [/^\/config\/automation\/dashboard/, "lk_automations"], [/^\/config\/script\/dashboard/, "lk_scripts"],
      [/^\/config\/integrations\/integration\//, "lk_integration"], [/^\/config\/devices\/device\//, "lk_device"],
      [/^\/config\/devices\/dashboard/, "lk_devices"], [/^\/config\/entities/, "lk_entities"], [/^\/config\/areas\/area\//, "lk_area"],
      [/^\/config\/backup/, "lk_backup"], [/^\/config\/updates/, "lk_updates"], [/^\/profile\/security/, "lk_profile"],
      [/^\/config\/storage/, "lk_storage"], [/^\/history/, "lk_history"], [/^\/hassio\/addon\//, "lk_addon"],
      [/^\/config\/repairs/, "lk_repairs"], [/^\/config\/logs/, "lk_logs"], [/^https?:\/\//i, "lk_web"],
      [/^\/config\/energy/, "lk_energy"], [/^\/config\/lovelace\/resources/, "lk_resources"], [/^\/config\/labels/, "lk_labels"],
      [/^\/config\/areas\/dashboard/, "lk_areas"], [/^\/config\/blueprint/, "lk_blueprints"], [/^\/(?!config\/|profile|history|hassio)[a-z0-9_-]+$/i, "lk_dashboard"],
    ];
    const hit = map.find(([re]) => re.test(l));
    const key = (hit ? hit[1] : "lk_ha") + (short ? "_s" : "");
    const arrow = l.startsWith("#") && !l.startsWith("#entity:") ? " ›" : " ↗";
    return this._t(key) + arrow;
  }

  // Button als Link: Linksklick bleibt im Panel (wie bisher), Strg/Cmd-/Mittel-/Rechtsklick öffnet einen neuen Tab.
  _linkBtn(label, link, cls, before) {
    const href = this._hrefFor(link);
    const target = String(link || "").startsWith("#entity:") ? String(link).slice(8) : href;
    const attrs = href ? { href, rel: "noopener noreferrer" } : { type: "button" };
    if (target) attrs.title = target;
    const el = this._el(href ? "a" : "button", { class: cls, text: label, attrs });
    el.dataset.link = String(link || "");
    el.addEventListener("click", (e) => {
      if (href && (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0)) return; // Browser übernimmt (neuer Tab)
      e.preventDefault();
      if (before) before();
      this._openLink(link, el._lmCtx);
    });
    return el;
  }

  // Detail-Dialog einer Entität in Home Assistant öffnen (Einstellungen, Verlauf …).
  // Weitere sinnvolle Ziele zum Link (je nach Art): z. B. Integration → Geräte/Entitäten,
  // Liste einer Integration mit nur einem Gerät/einer Entität → genau dieses öffnen.
  _linkExtras(path, entity, ctx) {
    const ex = [];
    const lbl = (p) => this._linkLabel(p).replace(/\s*[↗›]$/, "");
    let m;
    if (entity) ex.push({ icon: "📖", label: this._t("lm_logbook"), path: "/logbook?entity_id=" + encodeURIComponent(entity) });
    if ((m = /^\/config\/integrations\/integration\/([a-z0-9_]+)/.exec(path))) {
      ex.push({ icon: "📟", label: this._t("lm_int_devices"), path: `/config/devices/dashboard?historyBack=1&domain=${m[1]}` });
      ex.push({ icon: "🔢", label: this._t("lm_int_entities"), path: `/config/entities?historyBack=1&domain=${m[1]}` });
    }
    const ce = /[?&]config_entry=([^&]+)/.exec(path);
    if (ce) {
      const entry = decodeURIComponent(ce[1]);
      if (path.startsWith("/config/entities")) ex.push({ icon: "📟", label: this._t("lm_devices_list"), path: `/config/devices/dashboard?historyBack=1&config_entry=${ce[1]}` });
      else if (path.startsWith("/config/devices/dashboard")) ex.push({ icon: "🔢", label: this._t("lm_entities_list"), path: `/config/entities?historyBack=1&config_entry=${ce[1]}` });
      if (ctx && ctx.domain) ex.push({ icon: "🧩", label: lbl("/config/integrations/integration/x"), path: `/config/integrations/integration/${ctx.domain}` });
      // Genau ein Gerät / eine Entität → direkt öffnen (aus den Registern im Browser).
      // config_entry_id ab HA 2026.10; ältere Versionen nur config_entries.
      const devs = Object.values((this._hass && this._hass.devices) || {})
        .filter((dv) => (dv.config_entry_id ? [dv.config_entry_id] : (dv.config_entries || [])).includes(entry));
      if (devs.length === 1) {
        const dv = devs[0];
        ex.unshift({ icon: "📟", label: `${lbl("/config/devices/device/x")} · ${dv.name_by_user || dv.name || dv.id}`, path: "/config/devices/device/" + dv.id });
      }
      if (ctx && ctx.domain && ctx.entities === 1) {
        const ents = Object.values((this._hass && this._hass.entities) || {}).filter((en) => en.platform === ctx.domain);
        if (ents.length === 1) ex.unshift({ icon: "🔎", label: `${this._t("lm_entity")} · ${ents[0].entity_id}`, sub: this._t("lm_stay"), fn: () => this._moreInfo(ents[0].entity_id) });
      }
    }
    if ((m = /^\/config\/(automation|script)\/edit\/([^?]+)$/.exec(path))) ex.push({ icon: "🧭", label: lbl(`/config/${m[1]}/trace/x`), path: `/config/${m[1]}/trace/${m[2]}` });
    if ((m = /^\/config\/(automation|script)\/trace\/([^?]+)$/.exec(path))) ex.push({ icon: "✏️", label: lbl(`/config/${m[1]}/edit/x`), path: `/config/${m[1]}/edit/${m[2]}` });
    if ((m = /^\/hassio\/addon\/([^/?]+)$/.exec(path))) ex.push({ icon: "📜", label: this._t("lm_addon_logs"), path: `/hassio/addon/${m[1]}/logs` });
    return ex;
  }

  _linkMenu(link, ctx) {
    this._closeLinkMenu();
    let path = link;
    let entity = null;
    if (link.startsWith("#entity:")) {
      entity = link.slice(8);
      path = "/history?entity_id=" + encodeURIComponent(entity);
    } else {
      const m = /^\/history\?entity_id=([^&]+)$/.exec(link);
      if (m) entity = decodeURIComponent(m[1]);
    }
    if (!this._isInternalPath(path)) return;
    const abs = (() => { try { return new URL(path, window.location.origin).href; } catch (e) { return path; } })();
    const items = [];
    const extras = this._linkExtras(path, entity, ctx);
    if (entity) items.push({ icon: "🔎", label: this._t("lm_entity"), sub: this._t("lm_stay"), fn: () => this._moreInfo(entity) });
    extras.filter((x) => x.fn).forEach((x) => items.push(x));
    const here = entity ? this._t("lk_history") : this._linkLabel(path).replace(/\s*[↗›]$/, "");
    items.push({ icon: "↪", label: here, sub: this._t("lm_leave"), path, main: true });
    items.push({ icon: "⧉", label: this._t("lm_newtab"), fn: () => window.open(abs, "_blank", "noopener") });
    const navX = extras.filter((x) => x.path);
    if (navX.length) items.push({ sep: this._t("lm_more") });
    navX.forEach((x) => items.push(x));
    items.push({ sep: "" });
    items.push({ icon: "📋", label: this._t(entity ? "lm_copy_id" : "lm_copy"), fn: () => {
      this._copyText(entity || abs);
    } });
    const menu = this._el("div", { class: "link-menu", attrs: { role: "menu" } }, [
      this._el("div", { class: "lm-head mono", text: entity || path, attrs: { title: abs } }),
    ]);
    const absOf = (p) => { try { return new URL(p, window.location.origin).href; } catch (e) { return p; } };
    items.forEach((it) => {
      if (it.sep != null) {
        menu.appendChild(this._el("div", { class: "lm-sep" + (it.sep ? "" : " lm-line"), text: it.sep }));
        return;
      }
      const b = this._el("button", { class: "lm-item", attrs: { type: "button", role: "menuitem", title: it.path ? it.path : "" } }, [
        this._el("span", { class: "lm-ico", text: it.icon }),
        this._el("span", { class: "lm-txt" }, [
          this._el("span", { class: "lm-l", text: it.label }),
          it.sub ? this._el("span", { class: "lm-s", text: it.sub }) : null,
        ]),
      ]);
      const run = it.path ? () => this._navigateNow(it.path) : it.fn;
      b.addEventListener("click", (e) => { e.stopPropagation(); this._closeLinkMenu(); run(); });
      if (!it.path || it.main) { menu.appendChild(b); return; }
      // Ziel in HA: rechts daneben „in neuem Tab“.
      const nt = this._el("button", { class: "lm-nt", text: "⧉", attrs: { type: "button", role: "menuitem", title: this._t("lm_newtab"), "aria-label": this._t("lm_newtab") + ": " + it.label } });
      nt.addEventListener("click", (e) => { e.stopPropagation(); this._closeLinkMenu(); window.open(absOf(it.path), "_blank", "noopener"); });
      menu.appendChild(this._el("div", { class: "lm-row" }, [b, nt]));
    });
    menu.addEventListener("keydown", (e) => {
      const btns = Array.from(menu.querySelectorAll(".lm-item, .lm-nt"));
      const i = btns.indexOf(this.shadowRoot.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); btns[(i + 1) % btns.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this._closeLinkMenu(); }
    });
    this.shadowRoot.appendChild(menu);
    // Position: an der Klickstelle bzw. unter dem auslösenden Element, im Fenster gehalten.
    const c = this._lastClick && performance.now() - this._lastClick.t < 1500 ? this._lastClick : null;
    let x = window.innerWidth / 2, y = window.innerHeight / 3;
    if (c && (c.x || c.y)) { x = c.x; y = c.y + 6; }
    else if (c && c.el && c.el.getBoundingClientRect) { const r = c.el.getBoundingClientRect(); x = r.left; y = r.bottom + 4; }
    const w = menu.offsetWidth, h = menu.offsetHeight;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    if (y + h > window.innerHeight - 8) y = Math.max(8, (c ? c.y - h - 6 : window.innerHeight - h - 8));
    menu.style.left = x + "px";
    menu.style.top = y + "px";
    this._linkMenuEl = menu;
    const first = menu.querySelector(".lm-item");
    if (first) first.focus({ preventScroll: true });
    this._lmOutside = (e) => { if (!e.composedPath().includes(menu)) this._closeLinkMenu(); };
    this._lmScroll = () => this._closeLinkMenu();
    setTimeout(() => {
      window.addEventListener("pointerdown", this._lmOutside, true);
      this.addEventListener("scroll", this._lmScroll, { passive: true });
      window.addEventListener("resize", this._lmScroll);
    }, 0);
  }

  _closeLinkMenu() {
    if (this._linkMenuEl) { this._linkMenuEl.remove(); this._linkMenuEl = null; }
    if (this._lmOutside) { window.removeEventListener("pointerdown", this._lmOutside, true); this._lmOutside = null; }
    if (this._lmScroll) { this.removeEventListener("scroll", this._lmScroll); window.removeEventListener("resize", this._lmScroll); this._lmScroll = null; }
  }

  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  // In die Zwischenablage kopieren. navigator.clipboard gibt es nur über HTTPS bzw. localhost –
  // wird Home Assistant per http:// geöffnet, hilft der klassische Weg über ein Textfeld (wie im HA-Frontend).
  async _copyText(text) {
    const str = String(text == null ? "" : text);
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(str); return true; }
    } catch (e) { /* weiter mit dem klassischen Weg */ }
    let ta = null;
    try {
      ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, str.length);
      return !!document.execCommand("copy");
    } catch (e) {
      return false;
    } finally {
      if (ta) ta.remove();
    }
  }

  _copyBtn(text) {
    const b = this._el("button", { class: "copy-btn", attrs: { type: "button", title: this._t("copy_id"), "aria-label": this._t("copy_id") } });
    const icon = () => (window.customElements && customElements.get("ha-icon")
      ? (() => { const i = document.createElement("ha-icon"); i.setAttribute("icon", "mdi:content-copy"); return i; })()
      : this._el("span", { text: "⧉" }));
    b.appendChild(icon());
    b.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        if (!(await this._copyText(text))) throw new Error("copy");
        b.classList.add("ok");
        b.replaceChildren(this._el("span", { text: "✓" }));
        setTimeout(() => { b.classList.remove("ok"); b.replaceChildren(icon()); }, 1500);
      } catch (err) {
        b.replaceChildren(this._el("span", { text: "⚠️" }));
      }
    });
    return b;
  }

  // ID in „Betroffene Objekte“: anklickbar (Entität → Detail-Dialog, Gerät/Bereich → HA-Seite) + Kopieren.
  _idCell(it, noLinks) {
    const ref = String(it.ref || "");
    if (!ref) return this._el("span", { class: "mono", text: "" });
    const missing = ["missing", "missing_device", "missing_area"].includes(it.issue);
    let link = null;
    if (!noLinks && !missing && it.kind !== "run" && it.kind !== "action") {
      if (it.kind === "device") link = "/config/devices/device/" + encodeURIComponent(ref);
      else if (it.kind === "area") link = "/config/areas/area/" + encodeURIComponent(ref);
      else if (/^[a-z0-9_]+\.[a-z0-9_]+$/.test(ref)) link = "#entity:" + ref;
    }
    const idEl = link ? this._linkBtn(ref, link, "mono id-link") : this._el("span", { class: "mono", text: ref });
    if (link) idEl.setAttribute("title", this._t(link.startsWith("#entity:") ? "open_entity" : "open_in_ha"));
    return this._el("span", { class: "id-cell" }, [idEl, this._copyBtn(ref)]);
  }

  _linkNum(n, path, ctx) {
    const el = this._el("span", { class: "link-num", text: String(n), attrs: { title: this._t("open_in_ha"), "data-link": path } });
    el._lmCtx = ctx;
    el.addEventListener("click", () => this._navigate(path, ctx));
    return el;
  }

  _jumpTo(key) {
    // Aus einer Detail- oder Unterseite heraus erst zurück zum Bericht.
    if (this._page || this._detailId || this._resolvedKey) return this._goReport(key);
    const keys = String(key).split("+");
    this._suppressAccordion = true;
    keys.forEach((k) => {
      // Ziel und alle umschließenden Boxen öffnen (z. B. Custom Cards in "Speicher & System").
      let el = this.shadowRoot.getElementById("sec-" + k);
      while (el) {
        if (!el.open) el.open = true;
        el = el.parentElement ? el.parentElement.closest("details") : null;
      }
    });
    // Akkordeon: alle anderen Boxen schließen. Die „toggle“-Ereignisse kommen erst später
    // (auch die vom Neuaufbau) – sie dürfen das Ziel nicht wieder zuklappen.
    if (this._mode === "accordion") {
      const tops = new Set(keys.map((k) => this._topSectionOf(this.shadowRoot.getElementById("sec-" + k))).filter(Boolean));
      if (tops.size) {
        this._topSections().forEach((d) => { if (!tops.has(d) && d.open) d.open = false; });
        this._jumpTargets = tops;
        clearTimeout(this._jumpTimer);
        this._jumpTimer = setTimeout(() => { this._jumpTargets = null; }, 500);
      }
    }
    this._suppressAccordion = false;
    this._updateExpandAllLabel();
    const first = this.shadowRoot.getElementById("sec-" + keys[0]);
    if (first) requestAnimationFrame(() => first.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  _download(kind) {
    if (!this._data) return;
    const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "");
    let blob, filename;
    if (kind === "md") {
      blob = new Blob([this._data.markdown || ""], { type: "text/markdown" });
      filename = `ha_percyta_report_${ts}.md`;
    } else {
      const styleText = this.shadowRoot.querySelector("style").textContent;
      const clone = this.shadowRoot.getElementById("content").cloneNode(true);
      clone.querySelectorAll(".filter, .viewbar, .reveal-btn, .secret-actions, .f-tools, .f-check, .f-go, .db-toolbar, .db-sel-bar, .audit-body, .copy-btn").forEach((n) => n.remove());
      clone.querySelectorAll(".secret-val[data-masked]").forEach((n) => (n.textContent = n.getAttribute("data-masked")));
      clone.querySelectorAll("[hidden]").forEach((el) => el.removeAttribute("hidden"));
      clone.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
      clone.querySelectorAll("ha-icon").forEach((i) => {
        const span = document.createElement("span");
        span.className = "sec-ico emoji";
        span.textContent = i.dataset.emoji || "";
        i.replaceWith(span);
      });
      const html =
        `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">` +
        `<title>HA Percyta Report</title><style>` +
        `body{margin:0;background:#111418;color:#e1e1e1;` +
        `--card-background-color:#1c1f26;--secondary-background-color:#2b2f38;` +
        `--divider-color:#3a3f4b;--secondary-text-color:#9aa0aa;--primary-text-color:#e1e1e1;}` +
        styleText +
        `</style></head><body>${clone.outerHTML}</body></html>`;
      blob = new Blob([html], { type: "text/html" });
      filename = `ha_percyta_report_${ts}.html`;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // onlyIfNew: nur übernehmen und neu zeichnen, wenn ein neuer Scan vorliegt.
  async _loadReport(onlyIfNew) {
    if (!this._hass) return false;
    try {
      const res = await this._hass.connection.sendMessagePromise({ type: "ha_percyta/report" });
      if (onlyIfNew && this._data && res && res.generated_at === this._data.generated_at) return false;
      this._data = res;
      this._error = null;
      this._loadCopies();
      this._syncCareHist();
      requestAnimationFrame(() => this._applyHash());
      if (!this._jobChecked) {
        this._jobChecked = true;
        this._ws({ type: "ha_percyta/job_status" }).then((r) => {
          if (r && r.job && r.job.status === "running") this._trackJob(r.job);
        });
      }
    } catch (err) {
      this._error = (err && err.message) || String(err);
    }
    this._render();
    return true;
  }

  // Nach einer Aktion: warten, bis Home Assistant neu gescannt hat, und dann den neuen
  // Stand zeigen (der Scan läuft im Hintergrund an; große Datenbanken brauchen etwas).
  // scan = true: Scan selbst anstoßen (Aktionen, die nicht über HA Percyta laufen).
  _refreshSoon(scan) {
    if (this._refreshRun) return this._refreshRun;
    this._refreshRun = (async () => {
      this._refreshing = true;
      this._updateMeta();
      try {
        if (scan) { try { await this._hass.callService("ha_percyta", "scan"); } catch (e) {} }
        const until = Date.now() + 120000;
        while (Date.now() < until && this.isConnected) {
          if (await this._loadReport(true)) break;
          await new Promise((r) => setTimeout(r, 2500));
        }
      } finally {
        this._refreshing = false;
        this._refreshRun = null;
        this._updateMeta();
      }
    })();
    return this._refreshRun;
  }

  _updateMeta() {
    const meta = this.shadowRoot && this.shadowRoot.getElementById("meta");
    if (!meta) return;
    const generated = this._data && this._data.generated_at;
    const base = generated ? this._t("as_of") + new Date(generated).toLocaleString() : "";
    meta.textContent = this._refreshing ? `${base}  ·  ${this._t("refreshing")}` : base;
    meta.classList.toggle("refreshing", !!this._refreshing);
  }

  // Percyta-Sicherungskopien (Datum, Größe) – für die Kachel „Letzte Percyta-Sicherung“.
  async _loadCopies() {
    const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
    const next = info && !info.error ? { sqlite: info.sqlite !== false, copies: info.copies || [], leftovers: info.leftovers || [] } : null;
    const changed = JSON.stringify(next) !== JSON.stringify(this._pcopies || null);
    this._pcopies = next;
    if (changed && this._data) this._render();
  }

  async _runScan() {
    const btn = this.shadowRoot.getElementById("scan");
    if (btn) { btn.setAttribute("disabled", ""); btn.textContent = this._t("scanning"); }
    this._scanOwn = true;
    try {
      try {
        await this._hass.callService("ha_percyta", "scan");
      } catch (e) {}
      // Kam der Scan-Wunsch kurz nach einem anderen Scan, startet HA ihn etwas später → abwarten.
      if (!(await this._loadReport(true))) await this._refreshSoon();
    } finally {
      this._scanOwn = false;
      if (btn) { btn.removeAttribute("disabled"); btn.textContent = this._t("rescan"); }
    }
  }

  // ---------- Scan-Fortschritt (Kopfzeile) ----------
  // Home Assistant meldet jeden Scan-Schritt über ein Abo; Prozent und Restzeit rechnet das Panel
  // aus der Dauer der Schritte beim letzten Scan hoch (Schätzung).
  async _subscribeScan() {
    if (this._scanUnsub || this._scanSubBusy || !this._hass || !this._hass.connection || !this.isConnected) return;
    this._scanSubBusy = true;
    try {
      this._scanUnsub = await this._hass.connection.subscribeMessage(
        (m) => this._onScanStatus(m), { type: "ha_percyta/scan_subscribe" });
      if (!this.isConnected) this._unsubscribeScan();
    } catch (e) {
      this._scanUnsub = null; // z. B. HA noch nicht neu gestartet (alter Code ohne Abo)
    } finally {
      this._scanSubBusy = false;
    }
  }

  _unsubscribeScan() {
    const unsub = this._scanUnsub;
    this._scanUnsub = null;
    if (unsub) { try { Promise.resolve(unsub()).catch(() => {}); } catch (e) {} }
    clearInterval(this._scanTimer);
    this._scanTimer = null;
  }

  _onScanStatus(st) {
    if (!st || typeof st !== "object") return;
    const prev = this._scanSt;
    if (st.running) {
      if (!prev || !prev.running || (st.elapsed || 0) < (prev.elapsed || 0) - 0.5) {
        // Neuer Scan
        this._scanPctMax = 0;
        this._scanGenStart = this._data && this._data.generated_at;
        this._scanDone = null;
        this._scanNew = false;
        clearTimeout(this._scanDoneTimer);
        if (!(this._data && this._data.data)) { this._scanSt = Object.assign({}, st, { recv: performance.now() }); this._render(); }
      }
      this._scanSt = Object.assign({}, st, { recv: performance.now() });
      if (!this._scanTimer) this._scanTimer = setInterval(() => this._renderScanPill(), 250);
      this._renderScanPill();
      return;
    }
    clearInterval(this._scanTimer);
    this._scanTimer = null;
    this._scanSt = null;
    // Erster Scan fertig (noch kein Ergebnis im Panel): Ergebnis direkt laden.
    if (prev && prev.running && st.finished && !(this._data && this._data.data)) {
      this._loadReport();
      this._renderScanPill();
      return;
    }
    // Nur das Ende eines Scans zeigen, den das Panel auch laufen gesehen hat.
    if (prev && prev.running && st.finished) {
      this._scanDone = { ok: st.ok !== false, duration: st.duration };
      clearTimeout(this._scanDoneTimer);
      this._scanDoneTimer = setTimeout(() => {
        const loaded = this._data && this._data.generated_at !== this._scanGenStart;
        // Eigener Scan oder Aktualisierung lädt den Stand selbst; sonst Hinweis „Neuen Stand anzeigen“.
        this._scanNew = !!(this._scanDone && this._scanDone.ok && !loaded && !this._scanOwn && !this._refreshRun);
        if (!this._scanNew) this._scanDone = null;
        this._renderScanPill();
        if (this._scanNew) this._scanDoneTimer = setTimeout(() => { this._scanNew = false; this._scanDone = null; this._renderScanPill(); }, 300000);
      }, 4000);
    }
    this._renderScanPill();
  }

  _scanProgress(st) {
    const dt = (performance.now() - st.recv) / 1000;
    const exp = (st.steps || []).map((s) => Math.max(0.05, Number(s[1]) || 0));
    if (!exp.length) return { pct: 1, remaining: null };
    const total = exp.reduce((a, b) => a + b, 0);
    const i = Math.max(0, Math.min(st.index || 0, exp.length - 1));
    const before = exp.slice(0, i).reduce((a, b) => a + b, 0);
    const cur = exp[i];
    const inStep = (st.step_elapsed || 0) + dt;
    const frac = Math.min(inStep / cur, 0.95);
    let pct = ((before + frac * cur) / total) * 100;
    pct = Math.max(this._scanPctMax || 0, Math.min(99, Math.max(1, pct)));
    this._scanPctMax = pct;
    const remaining = Math.max(0, cur - inStep) + exp.slice(i + 1).reduce((a, b) => a + b, 0);
    return { pct, remaining };
  }

  _fmtShortDur(sec) {
    sec = Math.max(0, Number(sec) || 0);
    if (sec > 20) sec = Math.round(sec / (sec > 60 ? 10 : 5)) * (sec > 60 ? 10 : 5);
    else sec = Math.round(sec);
    if (sec < 60) return `${sec} s`;
    const m = Math.floor(sec / 60), s = sec % 60;
    return s ? `${m} min ${s} s` : `${m} min`;
  }

  _renderScanPill() {
    const root = this.shadowRoot;
    const pill = root && root.getElementById("scan-pill");
    if (!pill) return;
    const btn = root.getElementById("scan");
    const ring = pill.querySelector(".sp-ring"), pctEl = pill.querySelector(".sp-pct");
    const l1 = pill.querySelector(".sp-l1"), l2 = pill.querySelector(".sp-l2");
    const st = this._scanSt;
    pill.removeAttribute("role");
    pill.removeAttribute("tabindex");
    if (st && st.running) {
      const p = this._scanProgress(st);
      const pct = Math.floor(p.pct);
      pill.className = "scan-pill running";
      pill.hidden = false;
      ring.style.setProperty("--p", p.pct.toFixed(1));
      pctEl.textContent = String(pct);
      l1.textContent = this._t("ss_" + st.step);
      const n = (st.steps || []).length;
      let eta;
      if (!st.measured) eta = this._ti("sp_stepn", { i: (st.index || 0) + 1, n });
      else if (p.remaining == null || p.remaining < 3) eta = this._t("sp_soon");
      else eta = this._ti("sp_left", { t: this._fmtShortDur(p.remaining) });
      l2.textContent = `${pct} % · ${eta}`;
      pill.title = `${this._t("sp_title")} · ${this._ti("sp_stepn", { i: (st.index || 0) + 1, n })}` +
        (st.measured ? "" : ` · ${this._t("sp_first")}`) + `\n${this._t("sp_tip")}`;
      if (btn) { btn.classList.add("scanning"); btn.style.setProperty("--sp", p.pct.toFixed(1) + "%"); }
      return;
    }
    if (btn) { btn.classList.remove("scanning"); btn.style.removeProperty("--sp"); }
    const done = this._scanDone;
    if (!done) { pill.hidden = true; pill.className = "scan-pill"; return; }
    pill.hidden = false;
    ring.style.setProperty("--p", "100");
    pctEl.textContent = done.ok ? "✓" : "!";
    l1.textContent = this._t(done.ok ? "sp_done" : "sp_failed");
    if (this._scanNew) {
      pill.className = "scan-pill done new";
      pill.setAttribute("role", "button");
      pill.setAttribute("tabindex", "0");
      l2.textContent = this._t("sp_new");
      pill.title = this._t("sp_new");
    } else {
      pill.className = "scan-pill " + (done.ok ? "done" : "failed");
      l2.textContent = done.duration != null ? this._ti("sp_done_in", { t: this._fmtShortDur(done.duration) }) : "";
      pill.title = "";
    }
  }

  // ---------- Ansicht-Modus ----------
  _topSections() {
    return Array.from(this.shadowRoot.querySelectorAll(".sections > details.section"));
  }

  _setMode(mode) {
    this._mode = mode;
    try { window.localStorage.setItem(LS_MODE, mode); } catch (e) {}
    const seg = this.shadowRoot.querySelector(".segmented");
    if (seg) seg.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    if (mode === "accordion") {
      const open = this._topSections().filter((d) => d.open);
      this._suppressAccordion = true;
      open.slice(1).forEach((d) => (d.open = false));
      this._suppressAccordion = false;
    }
  }

  _topSectionOf(el) {
    let t = el;
    while (t && t.parentElement && !t.parentElement.classList.contains("sections")) t = t.parentElement.closest("details");
    return t && t.parentElement ? t : null;
  }

  _onSectionToggle(details) {
    if (this._suppressAccordion) return;
    if (this._jumpTargets && !this._jumpTargets.has(details)) return; // Ereignis von vor dem Sprung
    if (this._mode !== "accordion" || !details.open) return;
    this._suppressAccordion = true;
    this._topSections().forEach((d) => { if (d !== details) d.open = false; });
    this._suppressAccordion = false;
    this._updateExpandAllLabel();
  }

  _updateExpandAllLabel() {
    const btn = this.shadowRoot.getElementById("expand-all");
    if (!btn) return;
    // Sobald mindestens eine Box offen ist, bietet der Button "Alle einklappen" an.
    const anyOpen = this._topSections().some((d) => d.open);
    btn.textContent = anyOpen ? this._t("collapse_all") : this._t("expand_all");
  }

  _toggleAll() {
    const sections = this._topSections();
    const anyOpen = sections.some((d) => d.open);
    this._suppressAccordion = true;
    sections.forEach((d) => (d.open = !anyOpen));
    this._suppressAccordion = false;
    this._updateExpandAllLabel();
  }

  _viewbar() {
    const seg = this._el("div", { class: "segmented" }, [
      this._el("button", { text: this._t("seg_single"), attrs: { "data-mode": "single", title: this._t("seg_single_t") } }),
      this._el("button", { text: this._t("seg_accordion"), attrs: { "data-mode": "accordion", title: this._t("seg_accordion_t") } }),
    ]);
    seg.querySelectorAll("button").forEach((b) => {
      if (b.dataset.mode === this._mode) b.classList.add("active");
      b.addEventListener("click", () => this._setMode(b.dataset.mode));
    });

    const input = this._el("input", { attrs: { type: "text", placeholder: this._t("search_ph"), value: this._search, id: "global-search" } });
    const clearBtn = this._el("button", { class: "vs-clear", text: "×", attrs: { title: this._t("search_clear") } });
    input.addEventListener("input", (e) => {
      this._search = (e.target.value || "").toLowerCase();
      clearBtn.classList.toggle("show", !!this._search);
      this._applySearch();
    });
    clearBtn.addEventListener("click", () => {
      this._search = "";
      input.value = "";
      clearBtn.classList.remove("show");
      this._applySearch();
      input.focus();
    });
    if (this._search) clearBtn.classList.add("show");
    const search = this._el("div", { class: "vb-search" }, [
      this._el("span", { class: "vs-icon", text: "🔍" }),
      input,
      clearBtn,
    ]);

    const widthBtn = this._el("button", { class: "vb-btn", attrs: { id: "width-toggle", title: this._t("width_t") } });
    widthBtn.addEventListener("click", () => this._setWidth(this._width === "narrow" ? "full" : "narrow"));

    const expandBtn = this._el("button", { class: "vb-btn", text: this._t("expand_all"), attrs: { id: "expand-all" } });
    expandBtn.addEventListener("click", () => this._toggleAll());

    return this._el("div", { class: "viewbar" }, [search, seg, widthBtn, expandBtn]);
  }

  _applyWidth() {
    const content = this.shadowRoot.getElementById("content");
    if (content) content.classList.toggle("narrow", this._width === "narrow");
    const btn = this.shadowRoot.getElementById("width-toggle");
    if (btn) btn.textContent = this._width === "narrow" ? this._t("width_wide") : this._t("width_narrow");
  }

  _setWidth(w) {
    this._width = w;
    try { window.localStorage.setItem(LS_WIDTH, w); } catch (e) {}
    this._applyWidth();
  }

  // ---------- Globale Suche ----------
  _rowMatches(tr) {
    if (!this._search) return true;
    let text = "";
    for (const td of tr.children) {
      if (td.classList && td.classList.contains("nosrch")) continue;
      text += " " + (td.textContent || "");
    }
    return text.toLowerCase().includes(this._search);
  }

  _setCount(det, n) {
    const pill = det.querySelector(".sec-count");
    if (!pill) return;
    if (det.dataset.origCount == null) det.dataset.origCount = pill.textContent;
    pill.textContent = String(n);
  }

  _restoreCount(det) {
    const pill = det.querySelector(".sec-count");
    if (!pill) return;
    if (det.dataset.origCount != null) {
      pill.textContent = det.dataset.origCount;
      delete det.dataset.origCount;
    }
  }

  _applySearch() {
    const q = this._search;
    this._suppressAccordion = true;
    for (const det of this._topSections()) {
      const bodies = det.querySelectorAll("tbody");
      if (!bodies.length) { det.hidden = !!q; continue; }
      let matches = 0;
      bodies.forEach((tb) =>
        tb.querySelectorAll("tr").forEach((tr) => {
          const m = this._rowMatches(tr);
          tr.hidden = !m;
          if (m) matches++;
        })
      );
      if (q) {
        det.hidden = matches === 0;
        if (matches > 0) det.open = true;
        this._setCount(det, matches);
        det.querySelectorAll("details.section").forEach((sub) => {
          const any = Array.from(sub.querySelectorAll("tbody tr")).some((tr) => !tr.hidden);
          if (any) sub.open = true;
        });
      } else {
        det.hidden = false;
        this._restoreCount(det);
      }
    }
    this._suppressAccordion = false;
    this.shadowRoot.querySelectorAll(".sec-group").forEach((g) => {
      g.hidden = !!q && !Array.from(g.querySelectorAll(".sections > details.section")).some((det) => !det.hidden);
    });
    this._updateExpandAllLabel();
  }

  // Schlüssel einer (auch verschachtelten) Box: IDs bzw. Titel entlang der Hierarchie.
  _detailsKey(det) {
    const parts = [];
    let el = det;
    while (el) {
      const title = el.querySelector(":scope > summary .sec-title");
      parts.unshift(el.id || (title ? title.textContent : "?"));
      el = el.parentElement ? el.parentElement.closest("details") : null;
    }
    return parts.join(" > ");
  }

  // Merkt sich die aktuelle Ansicht (offene Boxen, Scroll-Position, Erklär-Card).
  _captureView(content) {
    if (!content.querySelector(".sections")) return null;
    const open = {};
    content.querySelectorAll("details").forEach((det) => (open[this._detailsKey(det)] = det.open));
    const scroll = [];
    let node = content;
    while (node) {
      if (node.nodeType === 1 && node.scrollTop > 0) scroll.push([node, node.scrollTop]);
      node = node.parentNode || node.host;
    }
    const se = document.scrollingElement;
    if (se && se.scrollTop > 0 && !scroll.some((x) => x[0] === se)) scroll.push([se, se.scrollTop]);
    const why = content.querySelector(".risk-why");
    return { open, scroll, why: !!why && !why.hidden };
  }

  _restoreView(content, view) {
    if (!view) return;
    this._suppressAccordion = true;
    content.querySelectorAll("details").forEach((det) => {
      const key = this._detailsKey(det);
      if (key in view.open) det.open = view.open[key];
    });
    this._suppressAccordion = false;
    if (view.why) {
      const why = content.querySelector(".risk-why");
      const btn = content.querySelector(".why-btn");
      if (why && why.hidden && btn) btn.click();
    }
    view.scroll.forEach(([el, top]) => { el.scrollTop = top; });
  }

  _render() {
    this._renderView();
    this._updateNav();
    this._afterRender();
  }

  // ---------- Animationen ----------
  // Beim ersten Aufbau einer Seite: Kacheln blenden gestaffelt ein, Balken wachsen, Zahlen zählen hoch.
  // Danach (z. B. nach einem Scan) zählen nur Zahlen, die sich geändert haben, vom alten zum neuen Wert.
  // Schnell-Navigation in der Kopfzeile: Übersicht / Pflege-Center.
  _navHome() {
    if (!this._page && !this._detailId && !this._resolvedKey) { this._scrollToTop(); return; }
    this._unwindNav();
    this._returnPage = null;
    this._page = null;
    this._detailId = null;
    this._resolvedKey = null;
    this._render();
    this.scrollTop = 0;
  }

  _navCare() {
    if (this._page === "care") { this._scrollToTop(); return; }
    if (this._detailId || this._resolvedKey) {
      // Aus einer Detailseite: Verlaufseintrag behalten (Zurück führt dann zur Übersicht).
      this._returnPage = null;
      this._detailId = null;
      this._resolvedKey = null;
      this._page = "care";
      this._render();
      this.scrollTop = 0;
      return;
    }
    this._openCarePage();
  }

  _updateNav() {
    const root = this.shadowRoot;
    if (!root) return;
    const home = root.getElementById("nav-home"), care = root.getElementById("nav-care");
    if (home) home.classList.toggle("active", !this._page && !this._detailId && !this._resolvedKey);
    if (care) care.classList.toggle("active", this._page === "care");
  }

  _reducedMotion() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  _afterRender() {
    const content = this.shadowRoot && this.shadowRoot.getElementById("content");
    if (!content || !this._data || this._error) return;
    const view = this._page ? "page:" + this._page : this._resolvedKey ? "res:" + this._resolvedKey : this._detailId ? "det:" + this._detailId : "report";
    let intro = view !== this._lastView;
    if (view === "report") { intro = !this._reportIntro; this._reportIntro = true; }
    this._lastView = view;
    const now = performance.now();
    if (intro) {
      this._introT0 = now;
      this._introView = view;
    } else if (this._introView === view && now - (this._introT0 || 0) < 3000) {
      // Kurz nach dem ersten Aufbau neu gezeichnet (z. B. Sicherungen nachgeladen) → Animation fortsetzen.
      intro = true;
    }
    this._animate(content, intro, intro ? now - this._introT0 : 0);
    // Aus der Befund-Suche geöffnet: passende betroffene Objekte hervorheben.
    const dq = this._detailQ;
    if (dq && this._detailId === dq.id) {
      const words = String(dq.q || "").toLowerCase().split(/\s+/).filter(Boolean);
      content.querySelectorAll('.fd-panel[data-key="items"] tbody tr').forEach((tr) => {
        const txt = tr.textContent.toLowerCase();
        tr.classList.toggle("q-hit", words.length > 0 && words.some((w) => txt.includes(w)));
      });
    }
  }

  // elapsed: ms seit Beginn der Einstiegs-Animation (beim Neuzeichnen geht sie nahtlos weiter).
  _animate(root, intro, elapsed) {
    elapsed = elapsed || 0;
    if (!root) return;
    const reduced = this._reducedMotion();
    if (intro && !reduced) {
      // Große Hauptboxen zuerst und dicht gestaffelt (alle nach ca. 0,5 s da), kleine Kacheln gleich danach.
      const fade = (sel, step, cap, base) => {
        let i = 0;
        root.querySelectorAll(sel).forEach((el) => {
          el.classList.add("anim-in");
          el.style.setProperty("--d", base + Math.min(i++ * step, cap) - elapsed + "ms");
          el.addEventListener("animationend", () => el.classList.remove("anim-in"), { once: true });
        });
      };
      fade(".hero-grid > *, .fd-hero, .fd-card, .sections > details.section", 35, 210, 0);
      fade(".stat-grid .stat, .f-cat, .cc-tile", 25, 250, 0);
      let j = 0;
      root.querySelectorAll(".meter > span, .fd-conf-bar > span, .riskbar, .cc-prog-bar > span").forEach((el) => {
        el.classList.add("anim-grow");
        el.style.setProperty("--d", Math.min(150 + j++ * 40, 900) - elapsed + "ms");
        el.addEventListener("animationend", () => el.classList.remove("anim-grow"), { once: true });
      });
    }
    const mem = (this._countMem = this._countMem || {});
    const scope = (el) => (el.closest(".care-page") ? "c:" : el.closest(".cc-preview") ? "p:" : el.closest(".fd-wrap, .fd-grid") ? "d:" : "o:");
    const label = (el, sel) => { const n = el && el.querySelector(sel); return n ? n.textContent : ""; };
    const targets = [];
    root.querySelectorAll(".stat-value").forEach((el) => targets.push([el, "kpi:" + scope(el) + label(el.closest(".stat"), ".stat-label")]));
    root.querySelectorAll(".f-cat-n").forEach((el) => targets.push([el, "fcat:" + scope(el) + label(el.closest(".f-cat"), ".f-cat-label")]));
    root.querySelectorAll(".cc-tile .cc-n").forEach((el) => { const tl = el.closest(".cc-tile"); targets.push([el, "cc:" + scope(el) + ((tl && tl.dataset.key) || label(tl, ".cc-title"))]); });
    root.querySelectorAll(".cc-ring-in b").forEach((el) => targets.push([el, "ring:" + scope(el)]));
    targets.forEach(([el, key]) => {
      const m = /^(\d{1,3}(?:[.,\u202f\u00a0]\d{3})+|\d+)(\s?%)?$/.exec((el.textContent || "").trim());
      if (!m) { delete mem[key]; return; }
      const sepM = /[.,\u202f\u00a0]/.exec(m[1]);
      const val = parseInt(m[1].replace(/[.,\u202f\u00a0]/g, ""), 10);
      const fmt = (n) => (sepM ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sepM[0]) : String(n)) + (m[2] || "");
      const prev = mem[key];
      mem[key] = val;
      if (reduced) return;
      const ring = el.closest(".cc-ring");
      const onStep = ring ? (v) => ring.style.setProperty("--p", v.toFixed(1)) : null;
      if (intro) {
        if (val > 0 && elapsed < 2000) this._countUp(el, 0, val, fmt, onStep, performance.now() - elapsed);
      } else if (prev !== undefined && prev !== val) {
        this._countUp(el, prev, val, fmt, onStep);
        el.classList.remove("anim-bump");
        void el.offsetWidth;
        el.classList.add("anim-bump");
        setTimeout(() => el.classList.remove("anim-bump"), 1300);
      }
    });
  }

  _countUp(el, from, to, fmt, onStep, start) {
    const id = (el._cuId = (el._cuId || 0) + 1);
    const t0 = start || performance.now();
    const dur = Math.min(2000, 1100 + Math.abs(to - from) * 20);
    const step = (now) => {
      if (!el.isConnected || el._cuId !== id) return;
      const k = Math.min(1, (now - t0) / dur);
      const v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      el.textContent = fmt(Math.round(v));
      if (onStep) onStep(v);
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(from);
    if (onStep) onStep(from);
    requestAnimationFrame(step);
  }

  _renderView() {
    const content = this.shadowRoot.getElementById("content");
    const meta = this.shadowRoot.getElementById("meta");
    // Bei einer Aktualisierung (z. B. Scan im Hintergrund) bleibt die Ansicht erhalten.
    // Beim ersten Aufbau (z. B. nach Rückkehr von einer anderen HA-Seite) gilt die gespeicherte Ansicht.
    const view = this._captureView(content) || this._storedView;
    this._tableSeq = {};
    content.replaceChildren();
    this._hideSecrets();

    const ver = this._data && this._data.version;
    const av = this.shadowRoot.getElementById("app-ver");
    if (av) av.textContent = ver ? "v" + ver : "";

    if (this._error) {
      content.appendChild(this._el("div", { class: "empty", text: "⚠️ " + this._t("load_error") + this._error }));
      return;
    }

    const d = this._data && this._data.data;
    const generated = this._data && this._data.generated_at;
    meta.textContent = generated ? this._t("as_of") + new Date(generated).toLocaleString() : "";
    if (this._refreshing) this._updateMeta();

    content.appendChild(this._el("div", { attrs: { id: "top-anchor" }, style: "position:absolute;top:0;height:1px;width:1px" }));

    if (!d) {
      this._detailId = null;
      this._resolvedKey = null;
      this._page = null;
      const firstRun = !!(this._scanSt && this._scanSt.running);
      content.appendChild(
        this._el("div", { class: "empty" + (firstRun ? " compact" : "") }, [
          this._el("div", { style: "font-size:40px;margin-bottom:10px", text: "🛡️" }),
          this._el("div", { text: this._t("no_result") }),
          this._el("div", { class: "muted", style: "margin-top:6px", text: this._t(firstRun ? "first_scan_run" : "press_rescan") }),
        ])
      );
      if (firstRun) content.appendChild(this._skeleton());
      return;
    }

    // Detailansicht eines Befunds ersetzt den Bericht (Ansicht des Berichts bleibt gemerkt).
    const dlHtml = this.shadowRoot.getElementById("dl-html");
    if (dlHtml) dlHtml.hidden = !!(this._detailId || this._resolvedKey || this._page);
    if (this._page === "care") {
      content.appendChild(this._carePage(d));
      this._applyWidth(); // „Breite/Schmale Ansicht“ der Übersicht gilt auch hier
      return;
    }
    if (this._page === "ai" || this._page === "checks") {
      content.appendChild(this._page === "ai" ? this._aiPage() : this._checksPage(d));
      this._applyWidth();
      return;
    }
    if (this._resolvedKey) {
      const r = (d.findings_resolved || []).find((x) => this._resKey(x) === this._resolvedKey);
      content.appendChild(r ? this._resolvedView(d, r) : this._goneView());
      return;
    }
    if (this._detailId) {
      const found = (d.findings || []).find((x) => x.id === this._detailId);
      content.appendChild(found ? this._detailView(d, found) : this._goneView());
      return;
    }

    const c = d.counts || {};

    content.appendChild(this._el("h1", { class: "report-title" }, [
      this._logoNode(),
      this._el("span", { text: "Permissions, Privacy & Data" }),
    ]));
    const subline = [
      this._el("span", { text: "HA " + (d.ha_version || "?") }),
      this._el("span", { class: "sup-badge" + (d.is_supervisor ? "" : " off"), text: d.is_supervisor ? "Supervisor" : "HA Core" }),
    ];
    const newGroups = this._newGroups(d);
    const newCount = newGroups.reduce((sum, g) => sum + g.names.length, 0) || c.new_total || 0;
    let newPanel = null;
    if (newCount > 0) {
      const summary = newGroups
        .map((g) => `${g.names.length} ${this._t("nt_" + g.key + (g.names.length === 1 ? "_1" : "_n"))}`)
        .join(", ");
      const badge = this._el("span", {
        class: "new-badge" + (newGroups.length ? " clickable" : ""),
        text: this._ti("new_since", { n: newCount }) + (summary ? ": " + summary : ""),
        attrs: newGroups.length ? { title: this._t("new_toggle_t") } : {},
      });
      subline.push(badge);
      if (newGroups.length) {
        newPanel = this._newPanel(newGroups);
        newPanel.hidden = this._newOpen === false;
        badge.addEventListener("click", () => {
          this._newOpen = newPanel.hidden;
          newPanel.hidden = !newPanel.hidden;
        });
      }
    }
    content.appendChild(this._el("div", { class: "subline" }, subline));
    const backupLine = this._backupLine(d);
    if (backupLine) content.appendChild(backupLine);
    if (newPanel) content.appendChild(newPanel);

    const grid = this._el("div", { class: "stat-grid kpi" });
    grid.append(
      this._statCard("🖥️", c.total_devices || 0, this._t("k_devices"), "", null, "mdi:devices"),
      this._statCard("🔢", c.total_entities || 0, this._t("k_entities"), "", null, "mdi:shape-outline"),
      this._statCard("📦", c.integrations || 0, this._t("k_integrations"), "", "integrations", "mdi:puzzle-outline"),
      this._statCard("🧩", c.addons || 0, this._t("k_apps"), "", "addons", "mdi:apps"),
      this._statCard("🃏", c.custom_cards || 0, this._t("k_cards"), "", "cards", "mdi:cards-outline"),
      this._statCard("📐", c.blueprints || 0, this._t("k_blueprints"), "", "blueprints", "mdi:floor-plan"),
      this._statCard("👤", c.users || 0, this._t("k_users"), "", "users", "mdi:account-multiple-outline"),
      this._statCard("🔑", c.tokens || 0, this._t("k_tokens"), "", "tokens", "mdi:key-outline")
    );
    content.appendChild(grid);

    // Kopf: Risiko & Datenschutz links, Pflege-Center-Vorschau rechts.
    content.appendChild(this._el("div", { class: "hero-grid" }, [this._riskDistribution(d), this._carePreview(d)]));
    content.appendChild(this._viewbar());

    const systemSection = this._sectionSystem(d);
    const defs = [
      ["system", systemSection],
      ["inventory", this._sectionInventory(d)],
      ["findings", this._sectionFindings(d)],
      ["database", this._sectionDatabase(d)],
      ["buildenv", this._sectionBuildEnv(d)],
      ["hacs", this._sectionHacs(d)],
      ["integrations", this._sectionIntegrations(d)],
      ["addons", this._sectionAddons(d)],
      ["sysaccess", this._sectionSystemAccess(d)],
      ["cloud", this._sectionCloud(d)],
      ["secrets", this._sectionSecrets(d)],
      ["users", this._sectionUsers(d)],
      ["tokens", this._sectionTokens(d)],
    ];
    // Ohne System-Box (keine System-Daten) bleiben Custom Cards/Blueprints eigene Boxen.
    if (!systemSection) defs.push(["cards", this._sectionCards(d)], ["blueprints", this._sectionBlueprints(d)]);
    if ((d.errors || []).length) defs.push(["errors", this._sectionErrors(d)]);
    // Boxen als kompakte Zeilen in Gruppen (Icon · Titel · Kernaussage · Status).
    const nodes = {};
    for (const [key, node] of defs) {
      if (!node) continue;
      node.id = "sec-" + key;
      this._decorateSection(node, key, d);
      if (!view) node.open = false; // erster Aufbau: alles zugeklappt – die Zeilen sind die Übersicht
      nodes[key] = node;
    }
    const groups = this._el("div", { class: "sec-groups" });
    SECTION_GROUPS.forEach(([gKey, keys]) => {
      const list = keys.filter((k) => nodes[k]).map((k) => nodes[k]);
      if (!list.length) return;
      groups.appendChild(this._el("div", { class: "sec-group", attrs: { "data-group": gKey } }, [
        this._el("div", { class: "sec-group-title", text: this._t(gKey) }),
        this._el("div", { class: "sections grouped" }, list),
      ]));
    });
    content.appendChild(groups);

    this._topSections().forEach((det) =>
      det.addEventListener("toggle", () => {
        this._onSectionToggle(det);
        this._updateExpandAllLabel();
      })
    );
    this._restoreView(content, view);
    this._setMode(this._mode);
    this._applyWidth();
    if (this._search) this._applySearch();
    this._updateExpandAllLabel();
    if (view) view.scroll.forEach(([el, top]) => { el.scrollTop = top; });
  }

  // Icon im farbigen Badge (HA-Icon; ohne HA bzw. im HTML-Export das Emoji).
  _ib(mdi, emoji, cls) {
    const ic = this._icon(mdi, emoji);
    ic.classList.remove("sec-ico");
    ic.classList.add("ib-i");
    return this._el("span", { class: "ib" + (cls ? " " + cls : "") }, [ic]);
  }

  _icon(mdi, emoji) {
    if (mdi && window.customElements && customElements.get("ha-icon")) {
      const i = document.createElement("ha-icon");
      i.setAttribute("icon", mdi);
      i.className = "sec-ico";
      i.dataset.emoji = emoji || "";
      return i;
    }
    return this._el("span", { class: "sec-ico emoji", text: emoji || "•" });
  }

  // Kopfzeile einer Box im Listen-Layout: Icon · Titel · Kernaussage · Status-Badge.
  _decorateSection(det, key, d) {
    const sum = det.querySelector(":scope > summary");
    if (!sum) return;
    const titleEl = sum.querySelector(".sec-title");
    const countEl = sum.querySelector(".sec-count");
    const raw = titleEl ? titleEl.textContent : "";
    const m = raw.match(/^(\S+)\s+(.*)$/);
    const hasEmoji = !!m && !/[A-Za-z0-9ÄÖÜäöü]/.test(m[1]);
    const emoji = hasEmoji ? m[1] : "";
    const title = hasEmoji ? m[2] : raw;
    let meta = {};
    try { meta = this._sectionMeta(key, d) || {}; } catch (e) { meta = {}; }
    const badgeText = meta.badge != null ? String(meta.badge) : (countEl ? countEl.textContent : null);
    const parts = [
      this._icon(SECTION_ICONS[key], emoji),
      this._el("span", { class: "sec-title", text: title }),
      this._el("span", { class: "sec-sub", text: meta.sub || "" }),
    ];
    if (badgeText != null && badgeText !== "") parts.push(this._el("span", { class: "sec-count lvl-" + (meta.lvl || "none"), text: badgeText }));
    sum.replaceChildren(...parts);
    det.classList.add("sec-row", "tn-" + (meta.lvl || "none"));
  }

  // Kernaussage und Status je Box (aus den Scan-Daten).
  _sectionMeta(key, d) {
    const c = d.counts || {};
    const n = (x) => this._fmtInt(x || 0);
    const pct = (x) => (x == null ? "—" : Number(x).toLocaleString(this._lang(), { maximumFractionDigits: 0 }) + " %");
    const ints = d.integrations || [];
    const risk = (list, lvl) => list.filter((i) => (i.analysis || {}).risk_level === lvl).length;
    switch (key) {
      case "integrations": {
        const high = risk(ints, "high"), med = risk(ints, "medium");
        return { sub: this._ti("sm_integrations", { n: n(ints.length), c: n(ints.filter((i) => i.is_custom).length) }),
          badge: high ? `${high} high` : med ? `${med} medium` : "ok", lvl: high ? "bad" : med ? "warn" : "ok" };
      }
      case "addons": {
        const list = d.addons || [];
        const high = risk(list, "high");
        return { sub: this._ti("sm_installed", { n: n(list.length) }), badge: high ? `${high} high` : "ok", lvl: high ? "bad" : "ok" };
      }
      case "sysaccess": {
        const k = ints.filter((i) => ((i.analysis || {}).system_access || []).length).length;
        return { sub: this._ti("sm_sysaccess", { n: n(k) }), badge: n(k), lvl: "none" };
      }
      case "cloud": {
        const list = ints.filter((i) => (i.analysis || {}).has_external_access);
        const names = list.slice(0, 3).map((i) => i.title || i.domain).join(", ") + (list.length > 3 ? " …" : "");
        return { sub: list.length ? names : this._t("sm_none"), badge: n(list.length), lvl: list.length ? "info" : "ok" };
      }
      case "secrets": {
        const k = ints.filter((i) => ((i.analysis || {}).secrets || []).length).length;
        const total = c.secrets_found || 0;
        return { sub: k ? this._ti("sm_secrets", { n: n(k) }) : this._t("sm_none"), badge: n(total), lvl: total ? "warn" : "ok" };
      }
      case "users": {
        const list = (d.users || []).filter((u) => !u.system_generated);
        const admins = list.filter((u) => u.is_owner || (u.groups || []).includes("system-admin")).length;
        return { sub: this._ti("sm_users", { a: n(admins), u: n(list.length) }), badge: n(list.length), lvl: "none" };
      }
      case "tokens": {
        const list = d.tokens || [];
        const stale = c.stale_tokens || 0;
        return { sub: this._ti("sm_tokens", { l: n(list.filter((t) => t.is_long_lived).length), s: n(stale) }),
          badge: stale ? n(stale) : n(list.length), lvl: stale ? "bad" : "none" };
      }
      case "system": {
        const sys = d.system || {};
        const disk = (sys.disk || {}).percent;
        return { sub: this._ti("sm_system", { r: pct((sys.ram || {}).percent), c: pct((sys.cpu || {}).percent) }),
          badge: pct(disk), lvl: disk == null ? "none" : disk >= 90 ? "bad" : disk >= 80 ? "warn" : "ok" };
      }
      case "inventory": {
        const inv = d.inventory || {};
        const upd = (inv.updates || []).length;
        return { sub: this._ti("sm_inventory", { a: n(inv.automations), u: n(inv.unavailable) }),
          badge: upd ? this._ti(upd === 1 ? "sm_update1" : "sm_updates", { n: n(upd) }) : "ok", lvl: upd ? "info" : "ok" };
      }
      case "findings": {
        const open = (d.findings || []).filter((f) => f.status === "open");
        const by = (sv) => open.filter((f) => f.severity === sv).length;
        const h = by("high"), md = by("medium");
        return { sub: this._ti("sm_findings", { h: n(h), m: n(md), l: n(by("low") + by("info")) }),
          badge: n(open.length), lvl: h ? "bad" : md ? "warn" : open.length ? "info" : "ok" };
      }
      case "database": {
        const db = d.database || {};
        const file = (((d.system || {}).storage || {}).breakdown || []).find((x) => x.type === "db");
        if (db.pending) return { sub: this._t("sm_db_pending"), badge: file ? this._fmtBytes(file.bytes) : null, lvl: "none" };
        const rows = (db.states_total || 0) + (db.statistics_long_total || 0) + (db.statistics_short_total || 0);
        return { sub: this._ti("sm_database", { r: this._fmtCompact(rows), o: n(db.orphans_total) }),
          badge: file ? this._fmtBytes(file.bytes) : null, lvl: db.orphans_total ? "warn" : "none" };
      }
      case "hacs": {
        const h = d.hacs || {};
        const items = h.items || [];
        const un = items.filter((i) => i.used === false).length;
        return { sub: this._ti("sm_hacs", { u: un, n: items.length }), badge: n(un), lvl: un ? "info" : "ok" };
      }
      case "buildenv": {
        const list = d.build_envs || [];
        const total = list.reduce((a, i) => a + (i.data_bytes || 0), 0);
        return { sub: list.map((i) => i.name + (i.data_bytes ? " " + this._fmtBytes(i.data_bytes) : "")).join(" · "),
          badge: total ? this._fmtBytes(total) : n(list.length), lvl: total >= 5 * 1024 ** 3 ? "info" : "none" };
      }
      case "errors": {
        const list = (d.errors || []).filter((e) => !e.acked);
        const last = list.map((e) => e.timestamp).filter(Boolean).sort().pop();
        return { sub: last ? this._ti("sm_errors", { a: this._ago(new Date(last)) }) : "", badge: n(list.length), lvl: list.length ? "bad" : "ok" };
      }
      case "cards": case "blueprints": {
        const list = (key === "cards" ? d.custom_cards : d.blueprints) || [];
        const size = list.reduce((a, x) => a + (x.size_bytes || 0), 0);
        return { sub: size ? this._fmtBytes(size) : "", badge: n(list.length), lvl: "none" };
      }
      default:
        return {};
    }
  }

  _riskDistribution(d) {
    const items = (d.integrations || []).concat((d.addons || []).map((a) => ({ analysis: a.analysis })));
    const high = items.filter((i) => i.analysis.risk_level === "high").length;
    const medium = items.filter((i) => i.analysis.risk_level === "medium").length;
    const low = items.length - high - medium;
    const total = items.length || 1;
    const pct = (n) => (n / total) * 100 + "%";

    const bar = this._el("div", { class: "riskbar" }, [
      this._el("span", { class: "b-high", style: `width:${pct(high)}` }),
      this._el("span", { class: "b-medium", style: `width:${pct(medium)}` }),
      this._el("span", { class: "b-low", style: `width:${pct(low)}` }),
    ]);
    const legend = this._el("div", { class: "legend" }, [
      this._el("span", {}, [this._el("i", { class: "dot high" }), this._el("span", { text: `High (${high})` })]),
      this._el("span", {}, [this._el("i", { class: "dot medium" }), this._el("span", { text: `Medium (${medium})` })]),
      this._el("span", {}, [this._el("i", { class: "dot low" }), this._el("span", { text: `Low (${low})` })]),
    ]);

    const whyBtn = this._el("button", { class: "why-btn", text: this._t("why") });
    const explain = this._riskExplain(d, { high, medium, low });
    explain.hidden = true;
    whyBtn.addEventListener("click", () => {
      explain.hidden = !explain.hidden;
      whyBtn.classList.toggle("active", !explain.hidden);
      whyBtn.textContent = explain.hidden ? this._t("why") : this._t("why_hide");
    });

    // Sicherheits-Kennzahlen kompakt im selben Kasten (früher eigene Kachelreihe).
    const c = d.counts || {};
    // Nur Sicherheits- & Datenschutz-Befunde – alle anderen Befunde stehen im Pflege-Center.
    const secOpen = (d.findings || []).filter((f) => f.status === "open" && f.category === "security");
    const open = secOpen.length;
    const fcls = open === 0 ? "ok" : secOpen.some((f) => f.severity === "high") ? "bad" : "warn";
    const mini = [
      ["🔴", this._t("k_high"), c.high_risk || 0, c.high_risk ? "bad" : "ok", "integrations+addons", "mdi:alert-octagon-outline"],
      ["🟡", this._t("k_medium"), c.medium_risk || 0, c.medium_risk ? "warn" : "ok", "integrations+addons", "mdi:alert-outline"],
      ["🧭", this._t("k_secfind"), open, fcls, "findings", "mdi:compass-outline"],
      ["🔐", this._t("k_secrets"), c.secrets_found || 0, c.secrets_found ? "warn" : "ok", "secrets", "mdi:lock-outline"],
      ["☁️", this._t("k_cloud"), c.cloud || 0, c.cloud ? "info" : "ok", "cloud", "mdi:cloud-outline"],
      ["🗝️", this._t("k_stale"), c.stale_tokens || 0, c.stale_tokens ? "bad" : "ok", "tokens", "mdi:key-alert-outline"],
    ];
    const list = this._el("div", { class: "cc-p-list rk-list" }, mini.map(([icon, label, n, cls, target, mdi]) => {
      const row = this._el("button", { class: "cc-p-row tn-" + cls + (cls === "ok" ? " ok" : ""), attrs: { type: "button", title: this._t("jump_title") } }, [
        this._ib(mdi, icon, "cc-p-ib"),
        this._el("span", { class: "cc-p-lbl", text: label }),
        cls === "ok" && !n ? this._el("span", { class: "cc-p-ok", text: "✓" }) : this._el("span", { class: "cc-p-n " + cls, text: String(n) }),
      ]);
      row.addEventListener("click", () => (target === "findings" ? this._showFindings("security") : this._jumpTo(target)));
      return row;
    }));

    return this._el("div", { class: "riskbar-card rk-card" }, [
      this._el("div", { class: "cc-p-head" }, [
        this._ib("mdi:shield-half-full", "🛡️", "rk-ib"),
        this._el("div", { class: "cc-p-title" }, [
          this._el("div", { class: "cc-p-name", text: this._t("rk_title") }),
          this._el("div", { class: "muted small", text: `${this._t("riskdist")} · ${items.length} ${this._t("total")}` }),
        ]),
        whyBtn,
      ]),
      bar,
      legend,
      list,
      explain,
    ]);
  }

  // Erklärung der Statusfarben (in den „Warum?“-Erklärungen).
  _colorLegend(ring) {
    const row = (c, key) => this._el("div", { class: "clr-row" }, [
      this._el("span", { class: "clr-sw", style: `--c:${c}` }), this._el("span", { text: this._t(key) }),
    ]);
    return this._el("div", { class: "clr-legend" }, [
      this._el("div", { class: "clr-legend-t", text: this._t("clr_t") }),
      row("var(--success-color,#43a047)", "clr_ok"),
      row("var(--warning-color,#ffa600)", "clr_warn"),
      row("var(--error-color,#db4437)", "clr_bad"),
      row("var(--info-color,#3f9dff)", "clr_info"),
      row("var(--secondary-text-color,#9aa0aa)", "clr_none"),
      ring ? this._el("div", { class: "clr-row" }, [this._el("span", { class: "clr-sw clr-todo", style: "--c:var(--warning-color,#ffa600)" }), this._el("span", { text: this._t("clr_todo") })]) : null,
      ring ? this._el("div", { class: "clr-row" }, [this._el("span", { class: "clr-sw clr-dash", style: "--c:var(--info-color,#3f9dff)" }), this._el("span", { text: this._t("clr_dash") })]) : null,
      this._el("div", { class: "note", text: this._t("clr_note") + (ring ? " " + this._t("clr_ring") : "") }),
    ]);
  }

  _riskExplain(d, counts) {
    const ints = d.integrations || [];
    const highI = ints.filter((i) => i.analysis.risk_level === "high");
    const medI = ints.filter((i) => i.analysis.risk_level === "medium");
    const rx = /Root|System|Supervisor/;
    const f = {
      gps: highI.filter((i) => i.analysis.has_gps).length,
      cam: highI.filter((i) => i.analysis.has_camera).length,
      root: highI.filter((i) => (i.analysis.system_access || []).some((s) => rx.test(s))).length,
      appsHigh: (d.addons || []).filter((a) => a.analysis.risk_level === "high").length,
      ext: medI.filter((i) => i.analysis.has_external_access).length,
      sec: medI.filter((i) => i.analysis.has_secrets).length,
      sys: medI.filter((i) => (i.analysis.system_access || []).length && !i.analysis.has_external_access && !i.analysis.has_secrets).length,
    };

    const critRow = (level, label, text) =>
      this._el("div", { class: "crit-row" }, [
        this._el("span", { class: `cdot ${level}` }),
        this._el("div", {}, [this._el("b", { text: label + ": " }), this._el("span", { text })]),
      ]);
    const chips = (pairs) => {
      const nodes = pairs.filter((p) => p[1] > 0).map((p) => this._chip(`${p[0]} ×${p[1]}`, p[2]));
      return nodes.length ? nodes : [this._el("span", { class: "muted", text: "—" })];
    };
    const curLine = (dotCls, label, count, chipNodes) =>
      this._el("div", { class: "cur-line" }, [
        this._el("i", { class: `dot ${dotCls}` }),
        this._el("b", { text: `${label} (${count}):` }),
        ...chipNodes,
      ]);

    const parts = [
      this._el("div", { class: "muted", style: "margin-bottom:4px", text: this._t("why_intro") }),
      critRow("high", "🔴 High", this._t("crit_high")),
      critRow("medium", "🟡 Medium", this._t("crit_medium")),
      critRow("low", "🟢 Low", this._t("crit_low")),
      this._el("div", { class: "cur" }, [
        this._el("div", { class: "muted", style: "margin-bottom:2px", text: this._t("cur_intro") }),
        curLine("high", "High", counts.high,
          chips([["GPS", f.gps, "danger"], [this._t("f_cam"), f.cam, "danger"], ["Root/System", f.root, "danger"], [this._t("k_apps"), f.appsHigh, "danger"]])),
        curLine("medium", "Medium", counts.medium,
          chips([[this._t("f_ext"), f.ext, "info"], ["Secrets", f.sec, "warn"], [this._t("f_sysrel"), f.sys, "warn"]])),
        curLine("low", "Low", counts.low, [this._el("span", { class: "muted", text: this._t("low_none") })]),
      ]),
    ];
    if (highI.length) {
      parts.push(
        this._el("div", { class: "cur-line" }, [
          this._el("b", { text: this._t("examples_high") }),
          ...highI.slice(0, 5).map((i) => this._chip(i.domain, "danger")),
          highI.length > 5 ? this._el("span", { class: "muted", text: `+${highI.length - 5} ${this._t("more")}` }) : null,
        ])
      );
    }
    parts.push(this._el("div", { class: "note", text: this._t("why_note") }));
    parts.push(this._colorLegend());
    return this._el("div", { class: "risk-why" }, parts);
  }

  _sysCard(icon, label, value, sub, percent, path) {
    const card = this._el("div", { class: "sys-card" + (path ? " clickable" : ""), attrs: path ? { title: this._t("open_in_ha") } : {} }, [
      this._el("div", { class: "lbl" }, [this._el("span", { text: icon }), this._el("span", { text: label })]),
      this._el("div", { class: "val", text: value }),
      sub ? this._el("div", { class: "sub", text: sub }) : null,
      percent != null ? this._meter(percent) : null,
    ]);
    if (path) { card.dataset.link = path; card.addEventListener("click", () => this._navigate(path)); }
    return card;
  }

  _fmtInt(n) {
    if (n == null || isNaN(n)) return "—";
    try { return Number(n).toLocaleString(this._lang()); } catch (e) { return String(n); }
  }

  _sectionSystem(d) {
    const sys = d.system;
    if (!sys || (!sys.disk && !sys.ram && !sys.cpu)) return null;
    const disk = sys.disk || {}, ram = sys.ram || {}, swap = sys.swap || {}, cpu = sys.cpu || {}, load = sys.load || {}, storage = sys.storage || {};

    const addonRam = (d.addons || []).reduce((s, a) => s + ((a.stats && a.stats.memory_usage) || 0), 0);
    const ramSub = `${this._fmtBytes(ram.used)} / ${this._fmtBytes(ram.total)}` + (addonRam > 0 ? `  ·  ${this._t("apps_ram")}${this._fmtBytes(addonRam)}` : "");

    const cards = this._el("div", { class: "sys-cards" });
    cards.append(
      this._sysCard("🖴", this._t("c_disk_used"), this._pct(disk.percent), `${this._fmtBytes(disk.used)} / ${this._fmtBytes(disk.total)}`, disk.percent),
      this._sysCard("🟢", this._t("c_disk_free"), this._fmtBytes(disk.free), disk.source ? this._t("src") + disk.source : "", null),
      this._sysCard("🧠", this._t("c_ram"), this._pct(ram.percent), ramSub, ram.percent),
      this._sysCard("⚙️", this._t("c_cpu"), this._pct(cpu.percent),
        (cpu.count ? cpu.count + " " + this._t("cores") : "") + (load && load["1m"] != null ? `  ·  Load ${load["1m"]}/${load["5m"]}/${load["15m"]}` : ""),
        cpu.percent)
    );
    const parts = [cards];

    if (swap && swap.total) {
      parts.push(this._el("div", { class: "muted", style: "padding:6px 14px 2px;font-size:12.5px",
        text: `${this._t("swap")}${this._fmtBytes(swap.used)} / ${this._fmtBytes(swap.total)} (${this._pct(swap.percent)})` }));
      parts.push(this._el("div", { class: "swap-expl", text: this._t("swap_expl") }));
    }

    const cats = (sys.disk_categories || {}).children || [];
    if (cats.length) {
      const maxUsed = cats.reduce((m, x) => Math.max(m, x.used || 0), 0) || 1;
      const rows = cats.map((cat) => [
        cat.label || cat.id || "?",
        { text: this._fmtBytes(cat.used), sort: cat.used || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(cat.used, maxUsed), "ok")]), sort: cat.used || 0 },
      ]);
      parts.push(this._el("div", { class: "sub-head", text: this._t("sub_categories") }));
      const tb = this._table([this._t("th_category"), this._t("th_used"), this._t("th_share")], rows, { sortIdx: 1, sortDir: "desc" });
      tb.classList.add("tbl-split");
      parts.push(tb);
    }

    const breakdown = storage.breakdown || [];
    if (breakdown.length) {
      const maxRef = breakdown.reduce((m, i) => Math.max(m, i.bytes || 0), 0) || 1;
      const rows = breakdown.map((it) => [
        this._isTtsPath(it.path) ? { node: this._el("span", { class: "tts-cell" }, [
          this._el("span", { text: it.name || "?" }), this._ttsClearBtn(it.bytes)]), sort: it.name || "" } : it.name || "?",
        { text: this._fmtBytes(it.bytes), sort: it.bytes || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(it.bytes, maxRef), "ok")]), sort: it.bytes || 0 },
      ]);
      parts.push(this._el("div", { class: "sub-head", text: this._t("sub_consumers") }));
      const tb = this._table([this._t("th_area"), this._t("th_size"), this._t("th_share")], rows, { sortIdx: 1, sortDir: "desc" });
      tb.classList.add("tbl-split");
      parts.push(tb);
    }

    const custom = storage.custom_integrations || [];
    if (custom.length) {
      const rows = custom.map((it) => [
        this._el("span", { class: "mono", text: it.domain }),
        { text: this._fmtBytes(it.bytes), sort: it.bytes || 0 },
      ]);
      parts.push(this._section(this._t("sub_custom_int"), custom.length, this._table([this._t("th_integration"), this._t("th_size")], rows, { sortIdx: 1, sortDir: "desc" })));
    }

    const addonRows = (d.addons || []).filter((a) => (a.stats && Object.keys(a.stats).length) || a.size_bytes != null);
    if (addonRows.length) {
      const hasSize = addonRows.some((a) => a.size_bytes != null);
      const rows = addonRows.map((a) => {
        const s = a.stats || {};
        let ram_txt = this._fmtBytes(s.memory_usage);
        if (s.memory_limit) ram_txt += " / " + this._fmtBytes(s.memory_limit);
        const row = [
          a.name,
          { text: s.cpu_percent != null ? Number(s.cpu_percent).toFixed(1) + " %" : "—", sort: s.cpu_percent || 0 },
          { text: ram_txt, sort: s.memory_usage || 0 },
        ];
        if (hasSize) row.push(a.size_bytes != null ? { text: this._fmtBytes(a.size_bytes), sort: a.size_bytes } : { text: "—", sort: -1 });
        return row;
      });
      const headers = [this._t("th_app"), "CPU", "RAM"];
      if (hasSize) headers.push(this._t("th_app_size"));
      const body = this._el("div", {}, [
        this._table(headers, rows, { sortIdx: 2, sortDir: "desc" }),
        hasSize ? this._el("div", { class: "hint-line", text: this._t("app_size_hint") }) : null,
      ]);
      parts.push(this._section(this._t("sub_app_res"), addonRows.length, body));
    }

    // Custom Cards und Blueprints als aufklappbare Tabellen (wichtigste Info: Speichergröße).
    for (const [key, node] of [["cards", this._sectionCards(d)], ["blueprints", this._sectionBlueprints(d)]]) {
      node.id = "sec-" + key;
      parts.push(node);
    }

    return this._section(this._t("sec_system"), null, this._el("div", {}, parts), true);
  }

  _sectionInventory(d) {
    const inv = d.inventory;
    if (!inv || !Object.keys(inv).length) return null;
    const n = (v) => (v == null ? "—" : String(v));
    const updates = inv.updates || [];
    const areaSub = [
      inv.floors != null ? `${inv.floors} ${this._t("i_floors")}` : null,
      inv.labels != null ? `${inv.labels} ${this._t("i_labels")}` : null,
    ].filter(Boolean).join("  ·  ");
    const unavailPct = inv.states_total ? Math.round(((inv.unavailable || 0) / inv.states_total) * 1000) / 10 : null;

    const cards = this._el("div", { class: "sys-cards" });
    cards.append(
      this._sysCard("🤖", this._t("i_automations"), n(inv.automations), "", null, "/config/automation/dashboard"),
      this._sysCard("📜", this._t("i_scripts"), n(inv.scripts), "", null, "/config/script/dashboard"),
      this._sysCard("🎬", this._t("i_scenes"), n(inv.scenes), "", null, "/config/scene/dashboard"),
      this._sysCard("🧰", this._t("i_helpers"), n(inv.helpers), "", null, "/config/helpers"),
      this._sysCard("🏠", this._t("i_areas"), n(inv.areas), areaSub, null, "/config/areas/dashboard"),
      this._sysCard("⚠️", this._t("i_unavailable"), n(inv.unavailable),
        (inv.states_total ? this._ti("i_of_states", { n: inv.states_total }) + (unavailPct != null ? ` (${unavailPct} %)` : "") : ""), null, "/config/entities"),
      this._sysCard("🚫", this._t("i_disabled_c"), n(inv.disabled), `${n(inv.hidden)} ${this._t("i_hidden")}`, null, "/config/entities"),
      this._sysCard("⬆️", this._t("i_updates"), String(updates.length), updates.length ? "" : this._t("i_up_to_date"), null, "/config/updates")
    );
    const parts = [cards];

    if (updates.length) {
      const rows = updates.map((u) => [
        u.name || u.entity_id || "?",
        this._el("span", { class: "mono", text: n(u.installed) }),
        this._el("span", { class: "mono", text: n(u.latest) }),
      ]);
      parts.push(this._el("div", { class: "sub-head", text: this._t("sub_updates") }));
      parts.push(this._table([this._t("th_name"), this._t("th_installed"), this._t("th_latest")], rows));
    }

    const broken = inv.unavailable_by_integration || [];
    if (broken.length) {
      const maxB = broken.reduce((m, x) => Math.max(m, x.count || 0), 0) || 1;
      const rows = broken.map((x) => [
        this._el("span", { class: "mono", text: x.integration }),
        { text: String(x.count), sort: x.count || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(x.count, maxB), "warn")]), sort: x.count || 0 },
      ]);
      parts.push(this._el("div", { class: "sub-head", text: this._t("sub_unavail") }));
      parts.push(this._table([this._t("th_integration"), this._t("th_count"), this._t("th_share")], rows, { sortIdx: 1, sortDir: "desc" }));
    }

    const disabledRows = inv.disabled_by_integration || [];
    if (disabledRows.length) {
      const maxX = disabledRows.reduce((m, x) => Math.max(m, x.count || 0), 0) || 1;
      const rows = disabledRows.map((x) => [
        this._el("span", { class: "mono", text: x.integration }),
        { text: String(x.count), sort: x.count || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(x.count, maxX), "ok")]), sort: x.count || 0 },
      ]);
      parts.push(this._section(this._t("sub_disabled"), inv.disabled != null ? inv.disabled : disabledRows.length,
        this._table([this._t("th_integration"), this._t("th_count"), this._t("th_share")], rows, { sortIdx: 1, sortDir: "desc" })));
    }

    const domains = inv.domains || [];
    if (domains.length) {
      const maxD = domains.reduce((m, x) => Math.max(m, x.count || 0), 0) || 1;
      const rows = domains.map((x) => [
        this._el("span", { class: "mono", text: x.domain }),
        { text: String(x.count), sort: x.count || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(x.count, maxD), "ok")]), sort: x.count || 0 },
      ]);
      parts.push(this._section(this._t("sub_domains"), inv.domains_total || domains.length,
        this._table([this._t("th_domain"), this._t("th_count"), this._t("th_share")], rows, { sortIdx: 1, sortDir: "desc" })));
    }

    return this._section(this._t("sec_inventory"), null, this._el("div", {}, parts));
  }

  // ---------- Aus dem Marketplace (HA ≥ 2026.11) bzw. HACS: ungenutzte Integrationen & Cards ----------
  _hacsSrc(d) {
    return ((d || {}).hacs || {}).source === "hacs" ? "HACS" : "Marketplace";
  }

  _sectionHacs(d) {
    const h = d.hacs;
    if (!h || !h.available) return null;
    const items = h.items || [];
    const src = this._hacsSrc(d);
    const T = (k, o) => this._ti(k, Object.assign({ src }, o || {}));
    const sizes = {};
    (((d.system || {}).storage || {}).custom_integrations || []).forEach((x) => { sizes[x.domain] = x.bytes; });
    const state = (i) => (i.used === false ? ["medium", "hacs_unused"] : i.used === true ? ["ok", "hacs_used"] : ["info", "hacs_unclear"]);
    const rows = items.map((i) => {
      const [cls, key] = state(i);
      const bytes = i.category === "integration" ? sizes[i.domain] : i.bytes;
      const name = this._el("div", { class: "hacs-cell" }, [
        this._el("div", { text: i.name }),
        this._el("div", { class: "muted small", text: i.full_name }),
      ]);
      let act = "";
      if (i.used !== true) {
        const b = this._el("button", { class: "vb-btn small", text: T("hacs_remove") });
        b.addEventListener("click", () => this._hacsRemoveDialog(i, bytes, src));
        act = { node: b, sort: 0 };
      }
      return [
        { node: name, sort: i.name.toLowerCase() },
        T(i.category === "integration" ? "hacs_cat_int" : i.icon_lib ? "hacs_cat_icons" : "hacs_cat_card"),
        i.version || "—",
        { text: bytes != null ? this._fmtBytes(bytes) : "—", sort: bytes || 0 },
        { node: this._el("span", { class: "sev sev-" + cls, attrs: { title: T("hacs_r_" + (i.reason || "x")) } }, [this._el("span", { class: "sev-dot" }), this._el("span", { text: T(key) })]), sort: i.used === false ? 0 : i.used == null ? 1 : 2 },
        act,
      ];
    });
    const un = items.filter((i) => i.used === false).length;
    const body = this._el("div", {}, [
      this._el("div", { class: "hint-line", text: T("hacs_intro") }),
      items.length ? this._table([T("th_name"), T("hacs_th_kind"), T("th_version"), T("th_size"), T("hacs_th_state"), ""], rows, { sortIdx: 4, sortDir: "asc" })
        : this._el("div", { class: "muted", text: T("hacs_none") }),
      un ? null : this._el("div", { class: "muted small hacs-ok", text: T("hacs_all_used") }),
    ]);
    return this._section(T("sec_hacs"), un, body);
  }

  _hacsRemoveDialog(it, bytes, src) {
    const T = (k, o) => this._ti(k, Object.assign({ src }, o || {}));
    const card = it.category !== "integration";
    const body = this._el("div", { class: "dlg" }, [
      this._el("p", { class: "dlg-intro" }, [
        this._el("b", { text: it.name }), this._el("span", { class: "muted", text: " (" + it.full_name + (it.version ? ", " + it.version : "") + (bytes != null ? ", " + this._fmtBytes(bytes) : "") + ")" }),
      ]),
      this._explain(T("hacs_what"), [
        T(card ? "hacs_w_card" : "hacs_w_int"),
        T("hacs_w_why_" + (it.reason || "x")),
        T(card ? "hacs_w_card_after" : "hacs_w_int_after"),
        T("hacs_w_back"),
      ]),
      it.used == null ? this._el("div", { class: "dlg-warn", text: T("hacs_unclear_warn") }) : null,
    ]);
    const confirm = this._confirmCheck(T("hacs_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    body.append(confirm.node, status);
    const cancel = this._el("button", { class: "vb-btn", text: T("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: T("hacs_go") });
    run.disabled = true;
    cancel.addEventListener("click", () => this._closeModal());
    confirm.cb.addEventListener("change", () => { run.disabled = !confirm.cb.checked || this._modalBusy; });
    this._openModal(T("hacs_title"), body, [cancel, run]);
    run.addEventListener("click", () => {
      this._runModalAction({ type: "ha_percyta/hacs_remove", repository: String(it.id), confirm: true }, { run, cancel, status }, async (res) => {
        run.disabled = true;
        confirm.cb.disabled = true;
        status.className = "dlg-status ok";
        status.textContent = T(res && res.restart ? "hacs_done_int" : "hacs_done_card");
        this._refreshSoon(false);
      });
    });
  }

  // ---------- TTS-Cache leeren ----------
  _isTtsPath(path) {
    return typeof path === "string" && /[\\/]tts$/.test(path);
  }

  _ttsBytes(d) {
    const it = ((((d || {}).system || {}).storage || {}).breakdown || []).find((x) => this._isTtsPath(x.path));
    return it ? it.bytes || 0 : null;
  }

  _ttsClearBtn(bytes) {
    const b = this._el("button", { class: "icon-del", attrs: { type: "button", title: this._t("tts_btn_title"), "aria-label": this._t("tts_btn_title") } }, [
      this._icon("mdi:delete-outline", "🗑️"),
    ]);
    b.addEventListener("click", (e) => { e.stopPropagation(); this._ttsClearDialog(bytes); });
    return b;
  }

  _ttsClearDialog(bytes) {
    const body = this._el("div", { class: "dlg" }, [
      this._el("p", { class: "dlg-intro", text: this._t("tts_intro") }),
      this._explain(this._t("tts_what"), [this._t("tts_w1"), this._t("tts_w2"), this._t("tts_w3")]),
      bytes != null ? this._el("p", { class: "dlg-intro", text: this._ti("tts_size", { s: this._fmtBytes(bytes) }) }) : null,
    ]);
    const status = this._el("div", { class: "dlg-status" });
    body.append(status);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("tts_go") });
    cancel.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("tts_title"), body, [cancel, run]);
    run.addEventListener("click", () => {
      this._runModalAction({ type: "ha_percyta/tts_clear" }, { run, cancel, status }, async () => {
        run.disabled = true;
        this._refreshSoon(true); // Größe neu messen
      });
    });
  }

  // ---------- ESPHome & Build-Dateien ----------
  // ESPHome Device Builder: zurücksetzen bzw. Veraltetes entfernen (über die Schnittstelle, die auch die
  // ESPHome-Integration nutzt). Tessera: nur Größe + Link, weil Tessera das nur über die eigene Oberfläche annimmt.
  _sectionBuildEnv(d) {
    const items = d.build_envs || [];
    if (!items.length) return null;
    const PART = { build: "be_p_build", idf: "be_p_idf", platformio: "be_p_pio", esphome: "be_p_esphome", cache: "be_p_cache",
      platformio_cache: "be_p_cache", external_components: "be_p_ext", storage: "be_p_storage", packages: "be_p_pkg" };
    const cards = items.map((it) => {
      const esp = it.kind === "esphome";
      const parts = (it.parts || []).filter((p) => (p.bytes || 0) > 0).slice(0, 6).map((p) =>
        this._el("span", { class: "be-part", attrs: { title: p.name } }, [
          this._el("span", { class: "be-part-n", text: PART[p.name] ? this._t(PART[p.name]) : p.name }),
          this._el("b", { text: this._fmtBytes(p.bytes) }),
        ]));
      const acts = this._el("div", { class: "be-acts" });
      const info = this._el("div", { class: "be-info muted small" });
      if (esp && it.dashboard) {
        const reset = this._el("button", { class: "vb-btn small", text: this._t("be_reset") });
        reset.addEventListener("click", () => this._buildEnvDialog(it, "reset"));
        const prune = this._el("button", { class: "vb-btn small be-prune", text: this._t("be_prune") });
        prune.hidden = true;
        prune.addEventListener("click", () => this._buildEnvDialog(it, "prune"));
        acts.append(reset, prune);
        info.classList.add("be-esp-info");
        info.textContent = "…";
      }
      acts.append(this._linkBtn(this._t(esp ? "be_open_esphome" : "be_open_tessera") + " ↗", it.panel, "vb-btn small"));
      const note = esp ? (it.dashboard ? null : this._t("be_no_dash")) : this._t("be_tessera_note");
      return this._el("div", { class: "be-card", attrs: { "data-slug": it.slug } }, [
        this._el("div", { class: "be-head" }, [
          this._ib(esp ? "mdi:chip" : "mdi:view-grid-outline", esp ? "🔧" : "🖼️", "be-ib"),
          this._el("div", { class: "be-title" }, [
            this._el("div", { class: "be-name", text: it.name }),
            this._el("div", { class: "muted small", text: [it.version ? "v" + it.version : null, it.state === "started" ? this._t("be_running") : it.state ? this._t("be_stopped") : null].filter(Boolean).join(" · ") }),
          ]),
          this._el("div", { class: "be-size" }, [
            this._el("b", { text: it.data_bytes != null ? this._fmtBytes(it.data_bytes) : "—" }),
            this._el("span", { class: "muted small", text: this._t("be_data") }),
          ]),
        ]),
        parts.length ? this._el("div", { class: "be-parts" }, parts) : null,
        esp && it.dashboard ? info : null,
        note ? this._el("div", { class: "be-note", text: note }) : null,
        acts,
      ]);
    });
    if (items.some((i) => i.kind === "esphome" && i.dashboard)) this._loadBuildEnvInfo();
    const body = this._el("div", {}, [
      this._el("div", { class: "hint-line", text: this._t("be_intro") }),
      this._el("div", { class: "be-grid" }, cards),
    ]);
    return this._section(this._t("sec_buildenv"), null, body);
  }

  // Version des Device Builders, ob „Veraltetes entfernen“ geht, und seine Speicherbelegung (je Scan einmal).
  async _loadBuildEnvInfo() {
    const key = (this._data && this._data.generated_at) || "";
    if (this._beInfoKey === key && this._beInfo !== undefined) { this._applyBuildEnvInfo(); return; }
    if (this._beInfoBusy) return;
    this._beInfoBusy = true;
    const res = await this._ws({ type: "ha_percyta/build_env", action: "info" });
    this._beInfoBusy = false;
    this._beInfoKey = key;
    this._beInfo = res || { error: "action_failed" };
    this._applyBuildEnvInfo();
  }

  _applyBuildEnvInfo() {
    const r = this._beInfo;
    if (!r || !this.shadowRoot) return;
    this.shadowRoot.querySelectorAll(".be-esp-info").forEach((el) => {
      if (r.error) { el.textContent = this._errText(r); el.classList.add("be-warn"); return; }
      const du = r.disk_usage;
      el.textContent = [
        this._ti("be_ver", { s: r.server_version || "?", e: r.esphome_version || "?" }),
        du ? this._ti("be_du", { b: this._fmtBytes(du.builds_bytes || 0), t: this._fmtBytes(du.toolchains_bytes || 0), c: this._fmtBytes(du.cache_bytes || 0) }) : null,
        r.jobs_active ? this._ti("be_jobs", { n: r.jobs_active }) : null,
      ].filter(Boolean).join(" · ");
    });
    this.shadowRoot.querySelectorAll(".be-prune").forEach((b) => { b.hidden = !(r && r.prune); });
  }

  _buildEnvDialog(it, action) {
    const k = action === "prune" ? "be_pr" : "be_rs";
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t(k + "_what"), [this._t(k + "_w1"), this._t(k + "_w2"), this._t(k + "_w3"), this._t("be_w_jobs")]),
      this._el("p", { class: "dlg-intro", text: this._ti("be_dlg_intro", { n: it.name, s: it.data_bytes != null ? this._fmtBytes(it.data_bytes) : "—" }) }),
      this._el("div", { class: "dlg-warn", text: this._t(k + "_warn") }),
    ]);
    const confirm = this._confirmCheck(this._t(k + "_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    const out = this._el("pre", { class: "cfg-out" });
    out.hidden = true;
    body.append(confirm.node, status, out);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t(k + "_go") });
    run.disabled = true;
    cancel.addEventListener("click", () => this._closeModal());
    confirm.cb.addEventListener("change", () => { run.disabled = !confirm.cb.checked || this._modalBusy; });
    const modal = this._openModal(this._t(k + "_title"), body, [cancel, run]);
    run.addEventListener("click", async () => {
      run.disabled = true;
      confirm.cb.disabled = true;
      status.className = "dlg-status busy";
      status.textContent = this._t("be_starting");
      const res = await this._ws({ type: "ha_percyta/build_env", action, confirm: true });
      if (!res || res.error || !res.job) {
        status.className = "dlg-status err";
        status.textContent = this._t("dlg_error") + this._errText(res || { error: "action_failed" });
        confirm.cb.disabled = false;
        return;
      }
      cancel.textContent = this._t("dlg_close");
      const t0 = Date.now();
      let job = res.job;
      const show = () => {
        const st = job && job.status;
        const done = st === "completed" || st === "failed" || st === "cancelled";
        status.className = "dlg-status " + (st === "completed" ? "ok" : done ? "err" : "busy");
        status.textContent = st === "completed" ? this._t("be_done")
          : st === "failed" ? this._t("be_failed") + (job.error ? " (" + job.error + ")" : "")
          : st === "cancelled" ? this._t("be_cancelled")
          : this._ti(st === "running" ? "be_running_job" : "be_queued", { t: this._fmtDuration ? this._fmtDuration((Date.now() - t0) / 1000) : Math.round((Date.now() - t0) / 1000) + " s" });
        if (st === "failed" && (job.output || []).length) { out.textContent = job.output.join("\n"); out.hidden = false; }
        return done;
      };
      show();
      // Stand abfragen, solange das Fenster offen ist (der Auftrag läuft in ESPHome auch ohne das Fenster weiter).
      while (this._modal && this._modal.contains(modal) && Date.now() - t0 < 30 * 60 * 1000) {
        await new Promise((r) => setTimeout(r, 2500));
        const r = await this._ws({ type: "ha_percyta/build_env", action: "job", job_id: job.job_id });
        if (r && r.job) job = r.job;
        if (show()) {
          if (job.status === "completed") this._refreshSoon(true); // Größen neu messen
          break;
        }
      }
    });
  }

  _sectionDatabase(d) {
    const db = d.database;
    if (!db || !db.available) return null;
    if (db.pending) {
      return this._section(this._t("sec_database"), null, this._el("div", { class: "empty", text: this._t("db_pending") }));
    }
    const breakdown = ((d.system || {}).storage || {}).breakdown || [];
    const dbFile = breakdown.find((x) => x.type === "db");

    const cards = this._el("div", { class: "sys-cards" });
    cards.append(
      this._sysCard("📈", this._t("db_c_states"), this._fmtInt(db.states_total), this._ti("db_rows_of", { n: this._fmtInt(db.states_entities) }), null),
      this._sysCard("📊", this._t("db_c_lts"), this._fmtInt(db.statistics_long_total), this._ti("db_rows_stats", { n: this._fmtInt(db.statistics_ids) }), null),
      this._sysCard("⏱️", this._t("db_c_sts"), this._fmtInt(db.statistics_short_total), this._t("db_rows"), null),
      this._sysCard("🗄️", this._t("db_c_size"), dbFile ? this._fmtBytes(dbFile.bytes) : "—", db.engine || "", null)
    );
    const parts = [cards, this._el("div", { class: "hint-line", text: this._t("db_hint") }), this._dbToolbar(d)];

    const states = db.states_top || [];
    if (states.length) {
      const total = db.states_total || 0;
      const maxS = states.reduce((m, x) => Math.max(m, x.rows || 0), 0) || 1;
      const rows = states.map((x) => {
        const link = this._el("span", { class: "mono link-num", text: x.entity_id, attrs: { title: this._t("open_history") } });
        link.dataset.link = "#entity:" + x.entity_id;
        link.addEventListener("click", () => this._navigate("/history?entity_id=" + encodeURIComponent(x.entity_id)));
        return [
          { node: link, sort: x.entity_id },
          { text: this._fmtInt(x.rows), sort: x.rows || 0 },
          { text: total ? ((x.rows / total) * 100).toFixed(1) + " %" : "—", sort: x.rows || 0 },
          { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(x.rows, maxS), "ok")]), sort: x.rows || 0, nosrch: true },
          { node: this._dbRowMenu(x.entity_id), nosrch: true, sort: "" },
        ];
      });
      parts.push(this._el("div", { class: "sub-head", text: this._t("db_states") }));
      parts.push(this._table([this._t("th_entity"), this._t("th_rows"), "%", this._t("th_share"), ""], rows,
        { sortIdx: 1, sortDir: "desc", cols: [{}, {}, {}, {}, { cls: "f-go", nosort: true }] }));
    }

    const stats = db.statistics_top || [];
    if (stats.length) {
      const maxL = stats.reduce((m, x) => Math.max(m, x.long_term || 0), 0) || 1;
      const isEntity = (id) => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(String(id || ""));
      const statCell = (id) => {
        // Externe Statistiken (z. B. "energy:…") haben keine Entität und damit keinen Verlauf.
        if (!isEntity(id)) return this._el("span", { class: "mono", text: id });
        const link = this._el("span", { class: "mono link-num", text: id, attrs: { title: this._t("open_history") } });
        link.dataset.link = "#entity:" + id;
        link.addEventListener("click", () => this._navigate("/history?entity_id=" + encodeURIComponent(id)));
        return { node: link, sort: id };
      };
      const rows = stats.map((x) => [
        statCell(x.statistic_id),
        { text: this._fmtInt(x.long_term), sort: x.long_term || 0 },
        { text: this._fmtInt(x.short_term), sort: x.short_term || 0 },
        { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(x.long_term, maxL), "ok")]), sort: x.long_term || 0, nosrch: true },
        { node: this._dbRowMenu(x.statistic_id, !isEntity(x.statistic_id)), nosrch: true, sort: "" },
      ]);
      parts.push(this._section(this._t("db_stats"), stats.length,
        this._table([this._t("th_statistic"), this._t("th_lts"), this._t("th_sts"), this._t("th_share"), ""], rows,
          { sortIdx: 1, sortDir: "desc", cols: [{}, {}, {}, {}, { cls: "f-go", nosort: true }] })));
    }
    const orphans = this._dbOrphansSection(db);
    if (orphans) parts.push(orphans);

    if (db.generated_at) {
      const when = new Date(db.generated_at);
      if (!isNaN(when.getTime())) {
        parts.push(this._el("div", { class: "hint-line", text: this._t("db_as_of") + when.toLocaleString(this._lang()) }));
      }
    }
    return this._section(this._t("sec_database"), null, this._el("div", {}, parts));
  }

  _overrideSelect(i) {
    const a = i.analysis || {};
    const current = a.risk_overridden ? a.risk_level : "auto";
    const sel = this._el("select", { class: "ov-select", attrs: { title: this._t("ov_title") } });
    [["auto", this._t("ov_auto")], ["low", "🟢 Low"], ["medium", "🟡 Medium"], ["high", "🔴 High"]].forEach(([val, label]) => {
      const opt = this._el("option", { text: label, attrs: { value: val } });
      if (val === current) opt.setAttribute("selected", "");
      sel.appendChild(opt);
    });
    sel.addEventListener("change", (e) => this._setOverride(i.entry_id, e.target.value));
    return sel;
  }

  _riskCell(a) {
    const badge = this._riskBadge(a.risk_level);
    if (!a.risk_overridden) return { node: badge, sort: RISK_SEV[a.risk_level] || 0 };
    const auto = (a.risk_level_auto || "?").toUpperCase();
    const wrap = this._el("span", {}, [
      badge,
      this._el("span", { class: "ov-mark", text: " ✎", attrs: { title: this._ti("ov_mark", { auto }) } }),
    ]);
    return { node: wrap, sort: RISK_SEV[a.risk_level] || 0 };
  }

  _sectionIntegrations(d) {
    const list = d.integrations || [];
    const rows = list.map((i) => {
      const a = i.analysis || {};
      const chips = this._el("div", {}, [
        this._newTag(i),
        a.has_external_access ? this._chip(this._t("chip_extern"), "info") : null,
        a.has_gps ? this._chip("GPS", "danger") : null,
        a.has_camera ? this._chip(this._t("chip_cam"), "danger") : null,
        a.has_secrets ? this._chip(this._ti("chip_secret", { n: (a.secrets || []).length }), "warn") : null,
        i.is_custom ? this._chip(this._t("chip_custom")) : null,
      ]);
      const row = [
        this._riskCell(a),
        this._el("span", { class: "mono", text: i.domain }),
        i.title || "—",
        i.state,
        i.source,
        chips,
        i.entity_count && i.entry_id
          ? { node: this._linkNum(i.entity_count, `/config/entities?historyBack=1&config_entry=${i.entry_id}`, { domain: i.domain, entry: i.entry_id, entities: i.entity_count, devices: i.device_count }), sort: i.entity_count }
          : { text: String(i.entity_count || 0), sort: i.entity_count || 0 },
        i.device_count && i.entry_id
          ? { node: this._linkNum(i.device_count, `/config/devices/dashboard?historyBack=1&config_entry=${i.entry_id}`, { domain: i.domain, entry: i.entry_id, entities: i.entity_count, devices: i.device_count }), sort: i.device_count }
          : { text: String(i.device_count || 0), sort: i.device_count || 0 },
        { node: this._overrideSelect(i), nosrch: true },
      ];
      if (i.domain) {
        row.link = `/config/integrations/integration/${i.domain}`;
        row.lmCtx = { domain: i.domain, entry: i.entry_id, entities: i.entity_count, devices: i.device_count };
      }
      return row;
    });
    const body = rows.length
      ? this._table(
          [this._t("th_risk"), this._t("th_domain"), this._t("th_title"), this._t("th_state"), this._t("th_source"), this._t("th_access"), this._t("th_entities"), this._t("th_devices"), this._t("th_adjust")],
          rows
        )
      : this._el("div", { class: "empty", text: this._t("empty_integrations") });
    return this._section(this._t("sec_integrations"), list.length, body, true);
  }

  async _setOverride(entryId, level) {
    if (!this._hass || !entryId) return;
    try {
      await this._hass.connection.sendMessagePromise({ type: "ha_percyta/set_override", entry_id: entryId, level: level === "auto" ? null : level });
    } catch (e) {}
    await this._loadReport(); // Änderung ist sofort übernommen …
    this._refreshSoon(); // … abhängige Befunde kommen mit dem Hintergrund-Scan
  }

  _sectionSystemAccess(d) {
    const rows = (d.integrations || [])
      .filter((i) => (i.analysis.system_access || []).length)
      .map((i) => [
        this._el("span", { class: "mono", text: i.domain }),
        this._el("div", {}, (i.analysis.system_access || []).map((s) => this._chip(s, "warn"))),
        this._el("div", {}, (i.analysis.data_flow || []).map((s) => this._chip(s, "info"))),
        { node: this._riskBadge(i.analysis.risk_level), sort: RISK_SEV[i.analysis.risk_level] || 0 },
      ]);
    const body = rows.length
      ? this._table([this._t("th_domain"), this._t("th_sysaccess"), this._t("th_dataflow"), this._t("th_risk")], rows)
      : this._el("div", { class: "empty", text: this._t("empty_sysaccess") });
    return this._section(this._t("sec_sysaccess"), rows.length, body);
  }

  _sectionCloud(d) {
    const rows = (d.integrations || [])
      .filter((i) => i.analysis.has_external_access)
      .map((i) => {
        const a = i.analysis || {};
        const targets = (a.system_access || []).filter((s) => s.includes("Cloud") || s.includes("🌐"));
        return [
          this._el("span", { class: "mono", text: i.domain }),
          i.title || "—",
          this._el("div", {}, targets.length ? targets.map((s) => this._chip(s, "info")) : [this._chip(this._t("extern"), "info")]),
          this._el("div", {}, (a.data_flow || []).map((s) => this._chip(s))),
        ];
      });
    const body = rows.length
      ? this._el("div", {}, [
          this._el("div", { class: "muted", style: "padding:8px 12px 4px;font-size:13px", text: this._t("cloud_hint") }),
          this._table([this._t("th_domain"), this._t("th_title"), this._t("th_target"), this._t("th_dataflow")], rows),
        ])
      : this._el("div", { class: "empty", text: this._t("empty_cloud") });
    return this._section(this._t("sec_cloud"), rows.length, body);
  }

  // ---------- Secrets (abgesichert) ----------
  // Der Klartext kommt nur auf Klick vom Server, wird ausschließlich per textContent
  // gesetzt (kein HTML), nirgends zwischengespeichert und nach REVEAL_SECONDS wieder
  // durch die Maske ersetzt – ebenso beim Neuaufbau, Verlassen des Panels oder
  // wenn der Browser-Tab in den Hintergrund geht.
  _hideSecrets() {
    (this._revealed || []).forEach((fn) => { try { fn(); } catch (e) {} });
    this._revealed = [];
  }

  async _fetchSecret(entryId, secret, purpose) {
    return this._hass.connection.sendMessagePromise({
      type: "ha_percyta/reveal_secret", entry_id: entryId, source: secret.source, key: secret.key, purpose,
    });
  }

  _secretError(btn, err, label, title) {
    const code = err && err.code;
    btn.textContent = "⚠️";
    btn.setAttribute("title", code === "rate_limited" ? this._t("sec_rate") : code === "not_allowed" ? this._t("sec_reveal_off") : this._t("sec_reveal_err"));
    setTimeout(() => { btn.textContent = label; btn.setAttribute("title", title); }, 2500);
  }

  _secretCells(entryId, secret, allowReveal) {
    const masked = String(secret.value || "••••••••");
    const valueEl = this._el("span", { class: "mono secret-val", text: masked, attrs: { "data-masked": masked } });
    if (!entryId || !allowReveal) return [valueEl, { text: "", nosrch: true }];
    const btn = this._el("button", { class: "reveal-btn", text: this._t("sec_reveal"), attrs: { title: this._t("sec_reveal_t") } });
    const copy = this._el("button", { class: "reveal-btn", text: this._t("sec_copy"), attrs: { title: this._t("sec_copy_t") } });
    let timer = null;
    let tick = null;
    const hide = () => {
      clearTimeout(timer);
      clearInterval(tick);
      timer = tick = null;
      valueEl.textContent = masked;
      valueEl.classList.remove("shown");
      btn.textContent = this._t("sec_reveal");
    };
    btn.addEventListener("click", async () => {
      if (timer) { hide(); return; }
      btn.setAttribute("disabled", "");
      try {
        const res = await this._fetchSecret(entryId, secret, "show");
        if (!res || res.value == null) throw new Error("empty");
        this._hideSecrets(); // immer nur ein Wert gleichzeitig sichtbar
        valueEl.textContent = String(res.value);
        valueEl.classList.add("shown");
        let left = REVEAL_SECONDS;
        btn.textContent = `${this._t("sec_hide")} (${left})`;
        tick = setInterval(() => { left -= 1; btn.textContent = `${this._t("sec_hide")} (${Math.max(left, 0)})`; }, 1000);
        timer = setTimeout(hide, REVEAL_SECONDS * 1000);
        this._revealed = (this._revealed || []).concat([hide]);
      } catch (err) {
        this._secretError(btn, err, this._t("sec_reveal"), this._t("sec_reveal_t"));
      }
      btn.removeAttribute("disabled");
    });
    copy.addEventListener("click", async () => {
      copy.setAttribute("disabled", "");
      try {
        const res = await this._fetchSecret(entryId, secret, "copy");
        if (!res || res.value == null || !navigator.clipboard) throw new Error("clipboard");
        await navigator.clipboard.writeText(String(res.value));
        copy.textContent = this._t("sec_copied");
        setTimeout(() => { copy.textContent = this._t("sec_copy"); }, 1800);
      } catch (err) {
        this._secretError(copy, err, this._t("sec_copy"), this._t("sec_copy_t"));
      }
      copy.removeAttribute("disabled");
    });
    return [valueEl, { node: this._el("div", { class: "secret-actions" }, [btn, copy]), sort: "", nosrch: true }];
  }

  _sectionSecrets(d) {
    const rows = [];
    const allow = d.allow_reveal !== false;
    for (const i of d.integrations || []) {
      for (const s of i.analysis.secrets || []) {
        rows.push([
          this._el("span", { class: "mono", text: i.domain }),
          s.source,
          this._el("span", { class: "mono", text: s.key }),
          ...this._secretCells(i.entry_id, s, allow),
        ]);
      }
    }
    const audit = this._section(this._t("sec_audit"), null, this._el("div", { class: "audit-body" }, [this._el("div", { class: "muted small", style: "padding:8px 14px", text: "…" })]));
    audit.addEventListener("toggle", () => { if (audit.open) this._loadAudit(audit.querySelector(".audit-body"), "secret_"); });
    const body = rows.length
      ? this._el("div", {}, [
          this._el("div", { class: "hint-line safe-line", text: allow ? this._t("sec_hint_safe") : this._t("sec_reveal_off") }),
          this._table([this._t("th_integration"), this._t("th_source"), this._t("th_field"), this._t("th_value"), ""], rows),
          audit,
        ])
      : this._el("div", { class: "empty", text: this._t("empty_secrets") });
    return this._section(this._t("sec_secrets"), rows.length, body);
  }

  _sectionAddons(d) {
    const list = d.addons || [];
    let body;
    if (list.length) {
      const rows = list.map((a) => {
        const row = [
          { node: this._riskBadge(a.analysis.risk_level), sort: RISK_SEV[a.analysis.risk_level] || 0 },
          this._cellWithNew(a.name, a),
          this._el("span", { class: "mono", text: a.version || "—" }),
          this._el("div", {}, (a.analysis.system_access || []).length
            ? a.analysis.system_access.map((s) => this._chip(s, a.analysis.risk_level === "high" ? "danger" : "warn"))
            : [this._el("span", { class: "muted", text: "—" })]),
        ];
        if (a.slug && /^[a-z0-9_-]+$/i.test(a.slug)) row.link = `/hassio/addon/${a.slug}`;
        return row;
      });
      body = this._table([this._t("th_risk"), this._t("th_app"), this._t("th_version"), this._t("th_access")], rows);
    } else {
      body = this._el("div", { class: "empty", text: d.is_supervisor ? this._t("empty_apps_sup") : this._t("empty_apps_core") });
    }
    return this._section(this._t("sec_apps"), list.length, body);
  }

  _sectionCards(d) {
    const list = d.custom_cards || [];
    const hasSize = list.some((c) => c.size_bytes != null);
    const body = list.length
      ? this._table(
          hasSize ? [this._t("th_type"), this._t("th_url"), this._t("th_size")] : [this._t("th_type"), this._t("th_url")],
          list.map((c) => {
            const row = [this._cellWithNew(c.type || "—", c), this._el("span", { class: "mono", text: c.url || "" })];
            if (hasSize) {
              row.push(c.size_bytes != null
                ? { text: this._fmtBytes(c.size_bytes) + (c.size_scope === "folder" ? " 📁" : ""), sort: c.size_bytes }
                : { text: "—", sort: -1 });
            }
            return row;
          }),
          hasSize ? { sortIdx: 2, sortDir: "desc" } : {}
        )
      : this._el("div", { class: "empty", text: this._t("empty_cards") });
    return this._section(this._t("sec_cards"), list.length, body);
  }

  _sectionBlueprints(d) {
    const list = d.blueprints || [];
    const hasSize = list.some((b) => b.size_bytes != null);
    const body = list.length
      ? this._table(
          hasSize ? [this._t("th_domain"), this._t("th_name"), this._t("th_author"), this._t("th_size")] : [this._t("th_domain"), this._t("th_name"), this._t("th_author")],
          list.map((b) => {
            const row = [this._chip(b.domain), this._cellWithNew(b.name || b.path, b), b.author || "—"];
            if (hasSize) row.push(b.size_bytes != null ? { text: this._fmtBytes(b.size_bytes), sort: b.size_bytes } : { text: "—", sort: -1 });
            return row;
          }),
          hasSize ? { sortIdx: 3, sortDir: "desc" } : {}
        )
      : this._el("div", { class: "empty", text: this._t("empty_blueprints") });
    return this._section(this._t("sec_blueprints"), list.length, body);
  }

  _sectionUsers(d) {
    const list = d.users || [];
    const body = list.length
      ? this._table([this._t("th_name"), this._t("th_owner"), this._t("th_active"), this._t("th_system"), this._t("th_groups")], list.map((u) => [
          this._cellWithNew(u.name, u),
          u.is_owner ? this._chip("Owner", "danger") : "—",
          u.is_active ? this._t("yes") : this._t("no"),
          u.system_generated ? this._t("yes") : this._t("no"),
          this._el("div", {}, (u.groups || []).map((g) => this._chip(g))),
        ]))
      : this._el("div", { class: "empty", text: this._t("empty_users") });
    return this._section(this._t("sec_users"), list.length, body);
  }

  _sectionTokens(d) {
    const list = (d.tokens || []).slice().sort((a, b) => (b.stale ? 1 : 0) - (a.stale ? 1 : 0));
    const fmt = (t) => (t && t !== "nie" ? new Date(t).toLocaleString() : this._t("tok_never_ts"));
    const statusCell = (t) => {
      if (!t.is_long_lived) return this._el("span", { class: "muted", text: "—" });
      if (t.never_used) return this._chip(this._t("tok_never"), "danger");
      if (t.stale) return this._chip(this._ti("tok_unused", { d: t.days_since_used }), "danger");
      return this._chip(this._t("tok_ok"), "");
    };
    const stale = list.filter((t) => t.stale).length;
    const hint = stale
      ? this._el("div", { class: "muted", style: "padding:8px 12px 4px;font-size:13px", text: this._ti("tok_hint", { n: stale }) })
      : null;
    const body = list.length
      ? this._el("div", {}, [
          this._explain(this._t("tk_box_t"), [this._t("tk_box_1"), this._t("tk_box_2"), this._t("tk_box_3")]),
          hint,
          this._table([this._t("th_user"), this._t("th_client"), this._t("th_type") || "Typ", this._t("th_last_used"), this._t("th_status"), ""], list.map((t) => {
            let act = { text: "", nosrch: true };
            if (t.id) {
              const b = this._el("button", { class: "vb-btn small" + (t.stale ? " warn-btn" : ""), text: this._t("tk_revoke") });
              b.addEventListener("click", () => this._revokeDialog(t));
              act = { node: b, nosrch: true, sort: "" };
            }
            return [
              t.user,
              t.client_name || "—",
              this._chip(t.is_long_lived ? this._t("tok_longlived") : t.type, t.is_long_lived ? "warn" : ""),
              fmt(t.last_used_at),
              { node: statusCell(t) },
              act,
            ];
          }), { cols: [{}, {}, {}, {}, {}, { cls: "f-go", nosort: true }] }),
        ])
      : this._el("div", { class: "empty", text: this._t("empty_tokens") });
    return this._section(this._t("sec_tokens"), list.length, body);
  }

  // ---------- Befunde ----------
  _fdoc(f) {
    const L = this._lang();
    const doc = (FDOC[L] && FDOC[L][f.type]) || FDOC.en[f.type] || { title: String(f.type), what: String(f.subject), cause: "", impact: "", steps: [] };
    const p = f.params || {};
    const reasons = (p.reasons || []).map((r) => this._t("r_" + r)).join(", ");
    const rights = [];
    if (p.full_access) rights.push(this._t("p_full_access"));
    if (p.host_network) rights.push(this._t("p_host_network"));
    (p.privileged || []).forEach((x) => rights.push(String(x)));
    if (p.role) rights.push(this._ti("p_role", { r: p.role }));
    const det = f.details || {};
    const issues = Object.entries(p.issues || {})
      .map(([k, n]) => `${n}× ${this._t("iss_" + k)}`)
      .join(", ");
    const obj = this._t(p.kind === "script" ? "obj_script" : "obj_automation");
    const vars = {
      subject: f.subject, count: p.count != null ? p.count : f.items_total, days: p.days, percent: p.percent,
      share: p.share, rows: this._fmtInt(p.rows), state: p.state, user: p.user, integrations: p.integrations,
      reasons: reasons || "—", rights: rights.join(", ") || "—",
      Obj: obj, errors: p.errors, runs: p.runs, mode: p.mode, error: p.error || "—", issues: issues || "—",
      verror: det.validation_error || p.status || "—", cond_blocked: p.cond_blocked,
      sensitive: p.sensitive, unused: p.unused, threshold: p.threshold, dashboards: p.dashboards,
    };
    const fill = (s) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    let what = p.never && doc.what_never ? doc.what_never : doc.what;
    if (p.cond_blocked && doc.blocked) what = what + " " + doc.blocked;
    if (p.changed && doc.changed) what = what + " " + doc.changed;
    return { title: fill(doc.title), what: fill(what), cause: fill(doc.cause), impact: fill(doc.impact), steps: (doc.steps || []).map(fill) };
  }

  _sevBadge(sev) {
    return this._el("span", { class: "sev sev-" + sev }, [
      this._el("span", { class: "sev-dot" }),
      document.createTextNode(this._t("sev_" + sev)),
    ]);
  }

  _fmtDateTime(iso) {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? String(iso || "—") : d.toLocaleString();
  }

  // Links aus Befunden: interne Sprünge (#finding:…, #percyta:…), HA-Pfade oder http(s).
  _openLink(link, ctx) {
    if (!link || typeof link !== "string") return;
    if (link.startsWith("#entity:")) { this._linkMenu(link, ctx); return; }
    if (link.startsWith("#finding:")) {
      const id = link.slice(9);
      const exists = this._data && this._data.data && (this._data.data.findings || []).some((f) => f.id === id);
      if (exists) {
        if (!this._detailId && !this._resolvedKey) {
          this._backScroll = this.scrollTop;
          this._pushNav();
        }
        this._enterFromPage();
        this._detailList = [id];
        this._detailId = id;
        this._render();
        this.scrollTop = 0;
      }
      return;
    }
    if (link === "#percyta:db-orphans") {
      if (this._page || this._detailId || this._resolvedKey) this._unwindNav();
      this._returnPage = null;
      this._page = null;
      this._resolvedKey = null;
      this._detailId = null;
      this._render();
      this._jumpTo("database");
      requestAnimationFrame(() => {
        const sub = this.shadowRoot.getElementById("db-orphans");
        if (sub) { sub.open = true; sub.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
      return;
    }
    let url = null;
    try { url = new URL(link, window.location.origin); } catch (e) { return; }
    if (/^https?:\/\//i.test(link)) {
      if (url.protocol === "https:" || url.protocol === "http:") window.open(url.href, "_blank", "noopener,noreferrer");
      return;
    }
    this._navigate(link, ctx);
  }

  _fStatusText(f) {
    let s = this._t("st_" + f.status);
    if (f.status === "snoozed" && f.until) s += " · " + this._ti("snooze_until", { d: new Date(f.until).toLocaleDateString() });
    return s;
  }

  // Zeile unter dem Titel: Name bzw. ID des betroffenen Objekts.
  _fSubject(f) {
    const nodes = [];
    const t = f.subject_type;
    if (t === "system" || t === "backup" || t === "updates") return nodes;
    nodes.push(this._el("span", { class: "f-subject", text: String(f.subject) }));
    const ref = f.subject_ref;
    if ((t === "automation" || t === "script") && ref && ref !== f.subject) {
      nodes.push(this._el("span", { class: "mono", text: String(ref) }));
    }
    return nodes;
  }

  async _setFindingState(ids, status, days, note) {
    if (!this._hass || !ids || !ids.length) return;
    const msg = { type: "ha_percyta/set_finding_state", ids, status };
    if (days) msg.days = days;
    if (note) msg.note = note;
    try {
      await this._hass.connection.sendMessagePromise(msg);
    } catch (e) {}
    if (this._fs) this._fs.sel.clear();
    if (this._fsCare) this._fsCare.sel.clear();
    await this._loadReport();
  }

  // Suche in einem Befund: sichtbare Texte, betroffene Objekte (Name/ID/Fundstelle) und technische Daten.
  // Mehrere Wörter müssen alle vorkommen. Liefert, wo der Treffer liegt (für den Hinweis in der Zeile).
  _findingMatch(f, q) {
    const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return { where: "visible" };
    const doc = this._fdoc(f);
    const kind = (f.params || {}).kind;
    const topicKey = f.category === "automations" && (kind === "automation" || kind === "script") && !/^unused_/.test(f.type) ? "tp_" + kind : "tp_" + f.type;
    const flat = (v) => (v == null ? "" : typeof v === "object" ? Object.values(v).map(flat).join(" ") : String(v));
    const visible = [doc.title, f.subject, f.subject_ref, f.note, this._t(topicKey), this._t("cat_" + f.category), (f.areas || []).join(" ")]
      .map(flat).join(" ").toLowerCase();
    const itemTexts = (f.items || []).map((i) => flat([i.name, i.ref, i.paths, i.area, i.issue && this._t("iss_" + i.issue)]).toLowerCase());
    const extra = flat([f.details, f.params, doc.what]).toLowerCase();
    const all = [visible, itemTexts.join(" "), extra].join(" ");
    if (!words.every((w) => all.includes(w))) return null;
    if (words.every((w) => visible.includes(w))) return { where: "visible" };
    const hits = (f.items || []).filter((i, k) => words.some((w) => itemTexts[k].includes(w)));
    if (hits.length) {
      const h = hits[0];
      return { where: "items", text: String(h.ref || h.name || ""), more: hits.length - 1 };
    }
    return { where: "details" };
  }

  _findingRow(f, fs, onSel, match) {
    const doc = this._fdoc(f);
    const cb = this._el("input", { class: "f-cb", attrs: { type: "checkbox", "data-fid": f.id } });
    cb.checked = fs.sel.has(f.id);
    cb.addEventListener("change", () => {
      if (cb.checked) fs.sel.add(f.id);
      else fs.sel.delete(f.id);
      onSel();
    });

    const title = this._el("span", { class: "f-title", text: doc.title, attrs: { "data-fid": f.id, title: this._t("f_open") } });
    // Treffer in betroffenen Objekten → Detail gleich auf diesem Reiter öffnen.
    const open = () => {
      this._detailQ = match && match.where === "items" ? { id: f.id, q: fs.q } : null;
      if (match && match.where === "items") this._detailTab = "items";
      else if (match && match.where === "details") this._detailTab = "tech";
      this._openDetail(f.id);
    };
    title.addEventListener("click", open);
    // Thema auf einen Blick (Dashboard, Blueprints, Automation …) – farbig nach Kategorie.
    const kind = (f.params || {}).kind;
    const topicKey = f.category === "automations" && (kind === "automation" || kind === "script") && !/^unused_/.test(f.type) ? "tp_" + kind : "tp_" + f.type;
    const topic = STR[this._lang()][topicKey] || STR.en[topicKey];
    const titleRow = this._el("div", { class: "f-title-row" }, [
      topic ? this._el("span", { class: "f-topic fc-" + f.category, text: `${TYPE_ICON[f.type] || CAT_ICON[f.category] || ""} ${topic}` }) : null,
      title,
    ]);
    const sub = this._el("div", { class: "f-sub" }, this._fSubject(f));
    if (f.status !== "open") sub.appendChild(this._chip(this._fStatusText(f), f.status === "hidden" ? "" : "info"));
    if (f.note) sub.appendChild(this._el("span", { class: "muted f-note", text: "— " + f.note }));
    if (match && match.where !== "visible") {
      const txt = match.where === "items"
        ? this._ti("fq_hit_items", { x: match.text }) + (match.more > 0 ? ` +${match.more}` : "")
        : this._t("fq_hit_details");
      const hit = this._el("span", { class: "f-hit", text: "🔎 " + txt, attrs: { title: this._t("f_open") } });
      hit.addEventListener("click", open);
      sub.appendChild(hit);
    }

    const go = this._el("span", { class: "f-go-btn", text: "›", attrs: { title: this._t("f_open") } });
    go.addEventListener("click", open);
    const since = Date.parse(f.first_seen) || 0;
    return [
      { node: cb, nosrch: true, sort: 0 },
      { node: this._sevBadge(f.severity), sort: SEV_ORDER[f.severity] != null ? SEV_ORDER[f.severity] : 9 },
      { node: this._el("div", {}, [titleRow, sub]), sort: doc.title + " " + f.subject },
      { text: CAT_ICON[f.category] + " " + this._t("cat_" + f.category), sort: this._t("cat_" + f.category) },
      { text: f.items_total ? String(f.items_total) : "—", sort: f.items_total || 0 },
      { text: since ? this._ago(new Date(since)) : "—", sort: since },
      { node: go, nosrch: true, sort: "" },
    ];
  }

  // noSearch: eigenständige Kopie (Pflege-Center) – die Suche der Übersicht wirkt hier nicht.
  _sectionFindings(d, noSearch) {
    if (!Array.isArray(d.findings)) return null;
    const c = d.counts || {};
    // Eigener Filter-Zustand je Ort (Übersicht / Pflege-Center), damit sich beide nicht beeinflussen.
    const key = noSearch ? "_fsCare" : "_fs";
    const fs = (this[key] = this[key] || { tab: "open", cat: "all", sev: "all", area: "", label: "", sel: new Set(), resolvedOpen: false });
    const meta = d.findings_meta || {};
    const areaNames = meta.area_names || {};
    const labelNames = meta.label_names || {};
    if (fs.area && !areaNames[fs.area]) fs.area = "";
    if (fs.label && !labelNames[fs.label]) fs.label = "";
    const inScope = (f) => (!fs.area || (f.areas || []).includes(fs.area)) && (!fs.label || (f.labels || []).includes(fs.label));
    let all = d.findings.filter(inScope);
    const ids = new Set(d.findings.map((f) => f.id));
    Array.from(fs.sel).forEach((i) => { if (!ids.has(i)) fs.sel.delete(i); });
    const body = this._el("div", { class: "f-body" });

    let built = false;
    const build = () => {
      if (built) requestAnimationFrame(() => this._animate(body, false));
      built = true;
      body.replaceChildren();
      all = d.findings.filter(inScope);
      const byStatus = { open: 0, known: 0, snoozed: 0, hidden: 0 };
      all.forEach((f) => { byStatus[f.status] = (byStatus[f.status] || 0) + 1; });
      const tabList = all.filter((f) => f.status === fs.tab);

      // Kategorien-Kacheln (filtern die Liste)
      const cats = this._el("div", { class: "f-cats" });
      const mkCat = (key, icon, label, list) => {
        const worst = list.reduce((w, f) => Math.min(w, SEV_ORDER[f.severity] != null ? SEV_ORDER[f.severity] : 9), 9);
        const sev = ["high", "medium", "low", "info"][worst] || "none";
        const tile = this._el("div", { class: "f-cat fc-" + sev + (fs.cat === key ? " active" : "") }, [
          this._el("div", { class: "f-cat-top" }, [
            this._ib(CAT_MDI[key], icon, "f-cat-ib"),
            this._el("span", { class: "f-cat-n", text: String(list.length) }),
          ]),
          this._el("div", { class: "f-cat-label", text: label }),
        ]);
        tile.addEventListener("click", () => { fs.cat = fs.cat === key ? "all" : key; build(); });
        return tile;
      };
      cats.appendChild(mkCat("all", "🧭", this._t("f_all"), tabList));
      CATEGORIES.forEach((cat) => cats.appendChild(mkCat(cat, CAT_ICON[cat], this._t("cat_" + cat), tabList.filter((f) => f.category === cat))));
      body.appendChild(cats);

      // Werkzeugleiste: Status-Reiter, Schweregrad, Auswahl, Aktionen
      const tabs = this._el("div", { class: "segmented f-tabs" });
      STATUSES.forEach((st) => {
        const b = this._el("button", { text: `${this._t("st_" + st)} ${byStatus[st] || 0}` });
        if (fs.tab === st) b.classList.add("active");
        b.addEventListener("click", () => { fs.tab = st; fs.sel.clear(); build(); });
        tabs.appendChild(b);
      });
      const sevSel = this._el("select", { class: "ov-select" });
      [["all", this._t("sev_all")], ...["high", "medium", "low", "info"].map((s) => [s, this._t("sev_" + s)])].forEach(([val, label]) => {
        const opt = this._el("option", { text: label, attrs: { value: val } });
        if (val === fs.sev) opt.setAttribute("selected", "");
        sevSel.appendChild(opt);
      });
      sevSel.addEventListener("change", (e) => { fs.sev = e.target.value; build(); });
      // Bereich / Label (aus Home Assistant) – für große Installationen.
      const scopeSel = (cur, allKey, names, onPick, field) => {
        const entries = Object.entries(names).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
        if (!entries.length) return null;
        const sel = this._el("select", { class: "ov-select f-scope" + (cur ? " active" : "") });
        sel.appendChild(this._el("option", { text: this._t(allKey), attrs: { value: "" } }));
        entries.forEach(([id, name]) => {
          const n = d.findings.filter((f) => f.status === fs.tab && (f[field] || []).includes(id)).length;
          const o = this._el("option", { text: `${name} (${n})`, attrs: { value: id } });
          if (id === cur) o.setAttribute("selected", "");
          sel.appendChild(o);
        });
        sel.addEventListener("change", (e) => { onPick(e.target.value); fs.sel.clear(); build(); });
        return sel;
      };
      const areaSel = scopeSel(fs.area, "f_area_all", areaNames, (v) => { fs.area = v; }, "areas");
      const labelSel = scopeSel(fs.label, "f_label_all", labelNames, (v) => { fs.label = v; }, "labels");

      const selInfo = this._el("span", { class: "f-sel-info muted" });
      const btnPage = this._el("button", { class: "vb-btn", text: this._t("f_select_page"), attrs: { title: this._t("f_select_page_t") } });
      const btnClear = this._el("button", { class: "vb-btn", text: this._t("f_clear_sel") });
      const actions = this._el("div", { class: "f-actions" });
      const act = (label, status, extra) => {
        const b = this._el("button", { class: "vb-btn", text: label });
        b.addEventListener("click", () => this._setFindingState(Array.from(fs.sel), status, extra ? extra() : undefined));
        return b;
      };
      if (fs.tab === "open") {
        const days = this._el("select", { class: "ov-select", attrs: { title: this._t("st_snoozed_t") } });
        SNOOZE_DAYS.forEach((n) => days.appendChild(this._el("option", { text: this._ti("snooze_for", { n }), attrs: { value: String(n) } })));
        const snooze = this._el("button", { class: "vb-btn", text: this._t("st_snoozed_t") });
        snooze.addEventListener("click", () => this._setFindingState(Array.from(fs.sel), "snoozed", parseInt(days.value, 10)));
        actions.append(act(this._t("st_known_t"), "known"), snooze, days, act(this._t("st_hidden_t"), "hidden"));
      } else {
        actions.append(act(this._t("f_reopen"), "open"));
      }
      // Suche in den Befunden (auch in betroffenen Objekten und technischen Daten).
      const qInput = this._el("input", { class: "f-search-in", attrs: { type: "search", placeholder: this._t("fq_ph"), "aria-label": this._t("fq_ph"), value: fs.q || "" } });
      const qClear = this._el("button", { class: "f-search-x", text: "×", attrs: { type: "button", title: this._t("fq_clear"), "aria-label": this._t("fq_clear") } });
      const qInfo = this._el("span", { class: "f-search-info muted" });
      const qBox = this._el("div", { class: "f-search" + (fs.q ? " has-q" : "") }, [this._el("span", { class: "f-search-ico", text: "🔎" }), qInput, qClear]);
      const tools = this._el("div", { class: "f-tools" }, [
        this._el("div", { class: "f-row" }, [tabs, sevSel, areaSel, labelSel]),
        this._el("div", { class: "f-row" }, [qBox, qInfo, actions]),
        this._el("div", { class: "f-row" }, [btnPage, btnClear, selInfo]),
      ]);
      body.appendChild(tools);

      // Erklärung der Status (was im Hintergrund passiert).
      const help = this._el("details", { class: "f-help" }, [
        this._el("summary", { text: this._t("fh_title") }),
        this._el("div", { class: "dlg-explain" }, [
          this._el("ul", {}, ["open", "known", "snoozed", "hidden"].map((st) => this._el("li", {}, [
            this._el("b", { text: this._t("st_" + st) + ": " }), this._el("span", { text: this._t("fh_" + st) }),
          ]))),
          this._el("div", { class: "muted small", style: "margin-top:6px;line-height:1.5", text: this._t("fh_note") }),
        ]),
      ]);
      help.querySelector(".dlg-explain").appendChild(this._el("div", { class: "muted small", style: "margin-top:6px;line-height:1.5", text: this._t("fh_labels") }));
      help.open = !!this._fsHelpOpen;
      help.addEventListener("toggle", () => { this._fsHelpOpen = help.open; });
      body.appendChild(help);
      body.appendChild(this._labelBox(d));
      const supp = meta.suppressed || {};
      const suppParts = [];
      if (supp.label) suppParts.push(this._ti("f_supp_label", { n: supp.label, l: (meta.ignore_labels || []).map((x) => labelNames[x] || x).join(", ") }));
      if (supp.safety) suppParts.push(this._ti("f_supp_safety", { n: supp.safety }));
      if (suppParts.length) body.appendChild(this._el("div", { class: "hint-line f-supp", text: this._ti("f_supp", { parts: suppParts.join(" · ") }) }));

      // Liste
      const listWrap = this._el("div", { class: "f-list" });
      const updateSel = () => {
        selInfo.textContent = fs.sel.size ? this._ti("f_selected", { n: fs.sel.size }) : "";
        actions.querySelectorAll("button, select").forEach((el) => { el.disabled = !fs.sel.size; });
        btnClear.disabled = !fs.sel.size;
      };
      const renderList = () => {
        listWrap.replaceChildren();
        const base = tabList.filter((f) => (fs.cat === "all" || f.category === fs.cat) && (fs.sev === "all" || f.severity === fs.sev));
        const matches = new Map();
        const rowsData = fs.q ? base.filter((f) => {
          const m = this._findingMatch(f, fs.q);
          if (m) matches.set(f.id, m);
          return !!m;
        }) : base;
        qBox.classList.toggle("has-q", !!fs.q);
        qInfo.textContent = fs.q ? this._ti("fq_info", { n: rowsData.length, m: base.length }) : "";
        if (!rowsData.length) {
          const msg = fs.q && base.length ? "fq_none" : !tabList.length ? (fs.tab === "open" ? "f_empty_open" : "f_empty_other") : "f_empty_filter";
          listWrap.appendChild(this._el("div", { class: "empty", text: this._t(msg) }));
          return;
        }
        const rows = rowsData.map((f) => this._findingRow(f, fs, updateSel, matches.get(f.id)));
        listWrap.appendChild(
          this._table(
            ["", this._t("f_th_sev"), this._t("f_th_finding"), this._t("f_th_cat"), this._t("f_th_affected"), this._t("f_th_since"), ""],
            rows,
            {
              sortIdx: 1, sortDir: "asc", memKey: "findings", noSearch: !!noSearch,
              cols: [{ cls: "f-check", nosort: true }, {}, {}, {}, {}, {}, { cls: "f-go", nosort: true }],
            }
          )
        );
      };
      let qTimer = null;
      qInput.addEventListener("input", () => {
        clearTimeout(qTimer);
        qTimer = setTimeout(() => { fs.q = qInput.value.trim(); renderList(); updateSel(); }, 160);
      });
      qInput.addEventListener("keydown", (e) => { if (e.key === "Escape" && qInput.value) { e.stopPropagation(); qInput.value = ""; fs.q = ""; renderList(); updateSel(); } });
      qClear.addEventListener("click", () => { qInput.value = ""; fs.q = ""; renderList(); updateSel(); qInput.focus(); });
      renderList();
      body.appendChild(listWrap);
      btnPage.addEventListener("click", () => {
        listWrap.querySelectorAll("tbody tr:not([hidden]) input.f-cb").forEach((cb) => { cb.checked = true; fs.sel.add(cb.dataset.fid); });
        updateSel();
      });
      btnClear.addEventListener("click", () => {
        fs.sel.clear();
        listWrap.querySelectorAll("input.f-cb").forEach((cb) => { cb.checked = false; });
        updateSel();
      });
      updateSel();

      // Zuletzt behoben
      const res = d.findings_resolved || [];
      if (res.length) {
        const RES_PAGE = 10;
        const resPages = Math.max(1, Math.ceil(res.length / RES_PAGE));
        fs.resPage = Math.min(Math.max(0, fs.resPage || 0), resPages - 1);
        const mkRow = (r) => {
          const doc = (FDOC[this._lang()] || FDOC.en)[r.type];
          const label = doc ? doc.title : r.type;
          const subj = r.subject ? String(r.subject) : String(r.id || "").split(":").slice(1).join(":");
          const row = this._el("div", { class: "f-res-row clickable", attrs: { title: this._t("r_open_t"), tabindex: "0", role: "button" } }, [
            this._el("span", { class: "f-res-ico", text: "✔" }),
            r.severity ? this._sevBadge(r.severity) : null,
            this._el("span", { class: "f-res-title", text: label }),
            subj && !["system", "backup", "updates"].includes(r.subject_type) ? this._el("span", { class: "mono", text: subj }) : null,
            this._el("span", { class: "muted f-res-when", text: this._ti("f_resolved_when", { a: this._ago(new Date(r.resolved_at)) }) }),
            this._el("span", { class: "f-go-btn", text: "›" }),
          ]);
          const open = () => this._openResolved(r, res);
          row.addEventListener("click", open);
          row.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
          return row;
        };
        const list = this._el("div", { class: "f-resolved" });
        const holder = this._el("div", {});
        const renderRes = () => {
          holder.replaceChildren(...res.slice(fs.resPage * RES_PAGE, fs.resPage * RES_PAGE + RES_PAGE).map(mkRow));
          if (resPages > 1) {
            const prev = this._el("button", { class: "vb-btn small", text: this._t("log_prev"), attrs: { type: "button" } });
            const next = this._el("button", { class: "vb-btn small", text: this._t("log_next"), attrs: { type: "button" } });
            prev.disabled = fs.resPage <= 0;
            next.disabled = fs.resPage >= resPages - 1;
            prev.addEventListener("click", () => { fs.resPage -= 1; renderRes(); });
            next.addEventListener("click", () => { fs.resPage += 1; renderRes(); });
            holder.appendChild(this._el("div", { class: "log-pager" }, [
              prev, this._el("span", { class: "muted small", text: this._ti("log_page", { p: fs.resPage + 1, n: resPages, t: res.length }) }), next,
            ]));
          }
        };
        // Verlauf leeren (nur Percytas Liste „Zuletzt behoben“; offene Befunde bleiben).
        const clearRes = this._el("button", { class: "vb-btn small", text: this._t("log_clear"), attrs: { type: "button", title: this._t("fr_clear_t") } });
        let armed = false;
        clearRes.addEventListener("click", async () => {
          if (!armed) { armed = true; clearRes.textContent = this._t("log_clear_sure"); clearRes.classList.add("danger-btn"); return; }
          clearRes.disabled = true;
          const r = await this._ws({ type: "ha_percyta/resolved_clear" });
          if (r && !r.error) { fs.resPage = 0; await this._loadReport(); }
          else { clearRes.disabled = false; clearRes.textContent = this._errText(r); }
        });
        list.append(this._el("div", { class: "log-bar" }, [this._el("span", { class: "muted small", text: this._t("fr_note") }), clearRes]), holder);
        renderRes();
        const det = this._section(this._t("f_resolved"), res.length, list, fs.resolvedOpen);
        det.classList.add("f-resolved-box");
        const cnt = det.querySelector(".sec-count");
        if (cnt) cnt.classList.add("lvl-ok");
        det.addEventListener("toggle", () => { fs.resolvedOpen = det.open; });
        body.appendChild(det);
      }
      body.appendChild(this._el("div", { class: "hint-line", text: this._t("f_hint") }));
    };
    build();
    return this._section(this._t("sec_findings"), c.findings_open != null ? c.findings_open : all.length, body, true);
  }

  // ---------- Befund-Detailansicht ----------
  _openDetail(id) {
    const content = this.shadowRoot.getElementById("content");
    const view = content && this._captureView(content);
    if (view) this._storedView = { open: view.open, why: view.why, sort: this._sortMem || {}, scroll: [] };
    this._backScroll = this.scrollTop;
    // Reihenfolge der aktuell sichtbaren Liste für „Vorheriger/Nächster“.
    const order = Array.from(this.shadowRoot.querySelectorAll(".f-list tbody tr:not([hidden]) .f-title")).map((n) => n.dataset.fid);
    this._detailList = order.length ? order : [id];
    if (!this._detailId && !this._resolvedKey) this._pushNav();
    this._enterFromPage();
    this._detailId = id;
    this._render();
    this.scrollTop = 0;
  }

  // Detail aus einer Unterseite (z. B. Pflege-Center) öffnen: „Zurück“ führt wieder dorthin.
  _enterFromPage() {
    if (!this._page) return;
    this._returnPage = this._page;
    this._returnBack = this._pageBackScroll;
    this._page = null;
  }

  // ---------- Browser-Verlauf: Zurück-Taste der Maus/des Browsers ----------
  _pushNav() {
    try {
      history.pushState({ percyta: (this._navDepth || 0) + 1 }, "", location.href);
      this._navDepth = (this._navDepth || 0) + 1;
    } catch (e) {}
  }

  _onPopState(e) {
    if (this._ignorePop) { this._ignorePop = false; return; }
    // Jeder eigene Eintrag trägt seine Tiefe. Nur wenn es zurück (flacher) geht, schließen wir
    // Unterseiten – Vorwärts oder die Rückkehr von einer anderen HA-Seite ändern nichts.
    const target = (e && e.state && e.state.percyta) || 0;
    if (target >= (this._navDepth || 0)) return;
    if (this._modal && !this._modalBusy) this._closeModal();
    while (this._navDepth > target) {
      this._navDepth -= 1;
      if (this._detailId || this._resolvedKey || this._page) this._closeDetail(true);
    }
  }

  // Alle eigenen Verlaufs-Einträge auf einmal verlassen (z. B. Sprung zurück in den Bericht).
  _unwindNav() {
    if (!this._navDepth) return;
    const n = this._navDepth;
    this._navDepth = 0;
    this._ignorePop = true;
    try { history.go(-n); } catch (e) { this._ignorePop = false; }
  }

  _closeDetail(fromPop) {
    // Über den Browser-Verlauf zurück, damit Zurück-Taste und Button dasselbe tun.
    if (fromPop !== true && this._navDepth > 0) { history.back(); return; }
    // Unterseiten des Pflege-Centers (KI-Zugriff, Prüfungen) führen dorthin zurück.
    const sub = !this._detailId && !this._resolvedKey && this._page && this._page !== "care" ? this._pageReturn || null : null;
    const ret = this._detailId || this._resolvedKey ? this._returnPage : sub;
    if (sub) {
      this._pageReturn = null;
      this._page = sub;
      this._render();
      const back = this._subBack || 0;
      this.scrollTop = back;
      requestAnimationFrame(() => { this.scrollTop = back; });
      return;
    }
    this._returnPage = null;
    this._detailId = null;
    this._resolvedKey = null;
    this._page = ret || null;
    this._render();
    const top = this._backScroll || 0;
    if (ret) this._backScroll = this._returnBack || 0;
    this.scrollTop = top;
    requestAnimationFrame(() => { this.scrollTop = top; });
  }

  _stepDetail(delta) {
    const list = this._detailList || [];
    const pos = list.indexOf(this._detailId);
    const next = list[pos + delta];
    if (pos < 0 || !next) return;
    this._detailId = next;
    this._render();
    this.scrollTop = 0;
  }

  _goneView() {
    const back = this._el("button", { class: "vb-btn", text: this._t("f_back") });
    back.addEventListener("click", () => this._closeDetail());
    return this._el("div", { class: "fd" }, [
      this._el("div", { class: "fd-top" }, [back]),
      this._el("div", { class: "fd-card fd-gone" }, [
        this._el("div", { class: "fd-gone-ico", text: "✔" }),
        this._el("h3", { text: this._t("f_gone_title") }),
        this._el("p", { class: "muted", text: this._t("f_gone_text") }),
      ]),
    ]);
  }

  _fmtDetail(key, v) {
    if (typeof v === "boolean") return this._t(v ? "yes" : "no");
    if (Array.isArray(v)) return v.join(", ");
    if (/(_at|last_triggered|last_backup)$/.test(key)) return this._fmtDateTime(v);
    if (["used", "total", "free", "size"].includes(key) && typeof v === "number") return this._fmtBytes(v);
    if (typeof v === "number") return this._fmtInt(v);
    return String(v);
  }

  _itemsPanel(f, opts = {}) {
    const items = f.items || [];
    const has = (fn) => items.some(fn);
    const hasKind = has((i) => i.issue && i.kind && i.kind !== "run");
    const hasIssue = has((i) => i.issue);
    const hasPart = has((i) => i.parts && i.parts.length);
    const hasWhere = has((i) => i.paths && i.paths.length);
    const hasWhen = has((i) => i.when);
    const hasVer = has((i) => i.installed || i.latest);
    const hasCount = has((i) => i.count != null);
    const hasArea = has((i) => i.area);
    const hasNow = !!opts.now && has((i) => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(String(i.ref || "")) && i.kind !== "run");
    const headers = [this._t("fd_th_name"), this._t("fd_th_id")];
    const cols = [{}, {}];
    const push = (cond, key) => { if (cond) { headers.push(this._t(key)); cols.push({}); } };
    push(hasKind, "fd_th_kind");
    push(hasIssue, "fd_th_issue");
    push(hasPart, "fd_th_part");
    push(hasWhen, "fd_th_when");
    push(hasWhere, "fd_th_where");
    push(hasVer, "fd_th_version");
    push(hasCount, "fd_th_count");
    push(hasArea, "fd_th_area");
    push(hasNow, "fd_th_now");
    headers.push(""); cols.push({ cls: "f-go", nosort: true });
    const states = (this._hass && this._hass.states) || {};
    const rows = items.map((it) => {
      const row = [{ text: it.name == null ? "" : String(it.name) }, { node: this._idCell(it, opts.noLinks), sort: String(it.ref || "") }];
      if (hasKind) row.push({ text: it.kind && it.kind !== "run" ? this._t("kind_" + it.kind) : "" });
      if (hasIssue) {
        const bad = ["missing", "disabled", "missing_device", "missing_area", "unknown_action", "error"].includes(it.issue);
        row.push({ node: it.issue ? this._chip(this._t("iss_" + it.issue), bad ? "danger" : "warn") : this._el("span"), sort: it.issue || "" });
      }
      if (hasPart) row.push({ text: (it.parts || []).map((x) => this._t("part_" + x)).join(", ") });
      if (hasWhen) {
        const t = Date.parse(it.when);
        row.push({ text: t ? this._fmtDateTime(it.when) : "—", sort: t || 0 });
      }
      if (hasWhere) row.push({ node: this._el("span", { class: "mono", text: (it.paths || []).join(", ") }) });
      if (hasVer) row.push({ text: [it.installed, it.latest].filter(Boolean).join(" → ") });
      if (hasCount) row.push({ text: it.count != null ? this._fmtInt(it.count) : "", sort: it.count || 0 });
      if (hasArea) row.push({ text: it.area || "" });
      if (hasNow) {
        const st = states[it.ref];
        let node;
        if (it.kind === "run" || !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(String(it.ref || ""))) node = this._el("span", { class: "muted", text: "—" });
        else if (!st) node = this._chip(this._t("r_now_missing"), "danger");
        else if (st.state === "unavailable") node = this._chip(this._t("iss_unavailable"), "warn");
        else node = this._chip("✔ " + this._t("r_now_ok_state") + " (" + String(st.state).slice(0, 24) + ")", "");
        row.push({ node, sort: node.textContent });
      }
      let cell = "";
      if (f.type === "automations_off" && it.kind === "automation" && !opts.noLinks && it.ref) {
        const on = this._el("button", { class: "vb-btn small", text: this._t("au_turn_on") });
        on.addEventListener("click", () => this._automationAction(on, "turn_on", it.ref));
        const wrapB = this._el("div", { class: "secret-actions" }, [on]);
        if (it.link) wrapB.appendChild(this._linkBtn(this._linkLabel(it.link, true), it.link, "vb-btn small"));
        row.push({ node: wrapB, nosrch: true });
        return row;
      }
      if (it.link && !opts.noLinks) {
        cell = { node: this._linkBtn(this._linkLabel(it.link, true), it.link, "vb-btn small"), nosrch: true };
      }
      row.push(cell);
      return row;
    });
    const wrap = this._el("div", {});
    const savedSearch = this._search;
    this._search = ""; // Die globale Suche gilt nur für die Übersicht.
    wrap.appendChild(this._table(headers, rows, { memKey: "fd-items", cols }));
    this._search = savedSearch;
    if (f.items_total > items.length) {
      wrap.appendChild(this._el("div", { class: "hint-line", text: this._ti("fd_more", { n: f.items_total - items.length, m: items.length }) }));
    }
    return wrap;
  }

  _techPanel(f) {
    const tbody = this._el("tbody", {});
    const add = (label, node) => tbody.appendChild(this._el("tr", {}, [this._el("th", { class: "fd-k", text: label }), this._el("td", {}, [node])]));
    add("ID", this._el("span", { class: "mono", text: String(f.id) }));
    Object.entries(f.details || {}).forEach(([k, v]) => {
      const label = STR[this._lang()]["fd_k_" + k] || k;
      add(label, this._el("span", { text: this._fmtDetail(k, v) }));
    });
    return this._el("div", { class: "table-wrap" }, [this._el("table", { class: "fd-kv" }, [tbody])]);
  }

  _detailView(d, f) {
    const doc = this._fdoc(f);
    const colors = { high: "var(--error-color,#db4437)", medium: "var(--warning-color,#ffa600)", low: "var(--info-color,#3f9dff)", info: "var(--secondary-text-color,#9aa0aa)" };
    const sevColor = colors[f.severity] || colors.info;
    const list = this._detailList || [f.id];
    const pos = list.indexOf(f.id);
    const wrap = this._el("div", { class: "fd" });

    // Kopfzeile: Zurück, Pfad, Vor/Zurück innerhalb der Liste
    const back = this._el("button", { class: "vb-btn", text: this._t("f_back") });
    back.addEventListener("click", () => this._closeDetail());
    const nav = this._el("div", { class: "fd-nav" });
    if (pos >= 0 && list.length > 1) {
      const prev = this._el("button", { class: "vb-btn", text: "‹", attrs: { title: this._t("f_prev") } });
      const next = this._el("button", { class: "vb-btn", text: "›", attrs: { title: this._t("f_next") } });
      prev.disabled = pos <= 0;
      next.disabled = pos >= list.length - 1;
      prev.addEventListener("click", () => this._stepDetail(-1));
      next.addEventListener("click", () => this._stepDetail(1));
      nav.append(prev, this._el("span", { class: "muted", text: `${pos + 1} / ${list.length}` }), next);
    }
    const crumb = this._t("sec_findings").replace(/^\S+\s*/, "") + " › " + doc.title;
    wrap.appendChild(this._el("div", { class: "fd-top" }, [back, this._el("span", { class: "muted fd-crumb", text: crumb }), nav]));

    // Kopfkarte
    const badges = this._el("div", { class: "fd-badges" }, [
      this._sevBadge(f.severity),
      this._chip(CAT_ICON[f.category] + " " + this._t("cat_" + f.category)),
    ]);
    if (f.status !== "open") badges.appendChild(this._chip(this._fStatusText(f), "info"));
    if ((f.params || {}).kind === "automation" && this._autoIsOff(f.subject_ref)) badges.appendChild(this._chip(this._t("au_state_off"), "warn au-off-chip"));
    const heroMain = this._el("div", { class: "fd-hero-main" }, [
      badges,
      this._el("h2", { class: "fd-title", text: doc.title }),
      this._el("div", { class: "f-sub" }, this._fSubject(f)),
    ]);
    const hero = this._el("div", { class: "fd-hero", style: `--sev:${sevColor}` }, [
      this._el("div", { class: "fd-ico", text: TYPE_ICON[f.type] || "🧭" }),
      heroMain,
    ]);
    if (f.link) hero.appendChild(this._linkBtn(this._linkLabel(f.link), f.link, "fd-open"));
    const heroActs = this._heroActions(f);
    if (heroActs.length) hero.appendChild(this._el("div", { class: "fd-hero-acts" }, heroActs));
    wrap.appendChild(hero);
    // Ergebnis von „Jetzt testen“ (bleibt beim Neuzeichnen erhalten).
    if (f.subject_ref && (f.params || {}).kind === "automation") {
      wrap.appendChild(this._el("div", { class: "at-slot", attrs: { "data-ref": f.subject_ref } }, [this._testResultCard(f.subject_ref)]));
    }

    // Reiter: Diagnose / Betroffene Objekte / Technische Daten
    const step = (cls, icon, label, content) =>
      this._el("li", { class: "fd-step " + cls }, [
        this._el("div", { class: "fd-node", text: icon }),
        this._el("div", { class: "fd-step-body" }, [this._el("h4", { text: label }), content]),
      ]);
    const fixList = this._el("ol", { class: "fd-fixlist" }, doc.steps.map((s) => this._el("li", { text: s })));
    // Kurz halten: Beobachtung + „So gehst du vor“ sichtbar, Ursache & Auswirkung auf Klick.
    const why = this._el("details", { class: "fd-more" }, [
      this._el("summary", { text: this._t("fd_more_why") }),
      this._el("div", { class: "fd-more-b" }, [
        this._el("h5", { text: "🧩 " + this._t("fd_cause") }), this._el("p", { text: doc.cause }),
        this._el("h5", { text: "⚡ " + this._t("fd_impact") }), this._el("p", { text: doc.impact }),
      ]),
    ]);
    why.open = !!this._whyOpen;
    why.addEventListener("toggle", () => { this._whyOpen = why.open; });
    const intentText = (INTENT[this._lang()] || INTENT.en)[f.type];
    let intent = null;
    if (intentText) {
      const meta = (d && d.findings_meta) || {};
      const names = (meta.ignore_labels || []).map((x) => (meta.label_names || {})[x] || x);
      intent = this._el("div", { class: "fd-intent" }, [
        this._el("b", { text: "💡 " + this._t("fd_intent_t") + " " }),
        this._el("span", { text: intentText + (names.length ? " " + this._ti("fd_intent_cur", { l: names.join(", ") }) : "") }),
      ]);
    }
    const steps = this._el("ul", { class: "fd-steps" }, [
      step("", "🔎", this._t("fd_found"), this._el("div", {}, [this._el("p", { text: doc.what }), intent, why])),
      step("fix", "🛠️", this._t("fd_fix"), this._el("div", {}, [fixList, this._solutionBar(f, () => show("items"))])),
    ]);
    const panels = [["diag", this._t("fd_tab_diag"), steps]];
    if ((f.items || []).length) panels.push(["items", `${this._t("fd_tab_items")} ${f.items_total}`, this._itemsPanel(f)]);
    panels.push(["history", `${this._t("fd_tab_history")}${(f.history || []).length ? " " + f.history.length : ""}`, this._historyPanel(f)]);
    panels.push(["tech", this._t("fd_tab_tech"), this._techPanel(f)]);
    const tabBar = this._el("div", { class: "fd-tabs" });
    const panelBox = this._el("div", { class: "fd-panels" });
    const show = (key) => {
      this._detailTab = key;
      tabBar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.key === key));
      panelBox.querySelectorAll(".fd-panel").forEach((p) => { p.hidden = p.dataset.key !== key; });
    };
    panels.forEach(([key, label, node]) => {
      const b = this._el("button", { class: "fd-tab", text: label, attrs: { "data-key": key } });
      b.addEventListener("click", () => show(key));
      tabBar.appendChild(b);
      panelBox.appendChild(this._el("div", { class: "fd-panel", attrs: { "data-key": key } }, [node]));
    });
    const main = this._el("div", { class: "fd-card fd-main" }, [tabBar, panelBox]);

    // Seitenleiste: Auf einen Blick + Status verwalten
    const row = (label, node) =>
      this._el("div", { class: "fd-fact" }, [this._el("div", { class: "fd-fact-l", text: label }), this._el("div", { class: "fd-fact-v" }, [node])]);
    const conf = Math.max(0, Math.min(100, Number(f.confidence) || 0));
    const confNode = this._el("div", { class: "fd-conf", attrs: { title: this._t("fd_conf_t") } }, [
      this._el("div", { class: "fd-conf-bar" }, [this._el("span", { style: `width:${conf}%` })]),
      this._el("span", { text: conf + " %" }),
    ]);
    // Zuletzt beobachtet: letztes Auftreten (Läufe mit Zeitstempel) oder der letzte Scan, in dem es noch so war.
    const last = this._lastSeen(f);
    const sinceNode = this._el("div", {}, [
      this._el("div", { text: last ? this._fmtDateTime(last.at) : "—" }),
      last ? this._el("div", { class: "muted small", text: `${this._ago(new Date(last.at))} · ${this._t(last.event ? "fd_last_event" : "fd_last_scan")}` }) : null,
    ]);
    const statusNode = this._el("div", {}, [
      this._el("span", { text: this._fStatusText(f) }),
      f.note ? this._el("div", { class: "muted small", text: this._t("fd_note_label") + ": " + f.note }) : null,
    ]);
    const facts = this._el("div", { class: "fd-card fd-facts" }, [
      this._el("h3", { text: this._t("fd_glance") }),
      row(this._t("fd_sev"), this._sevBadge(f.severity)),
      row(this._t("fd_conf"), confNode),
      row(this._t("fd_cat"), this._el("span", { text: CAT_ICON[f.category] + " " + this._t("cat_" + f.category) })),
      row(this._t("fd_last"), sinceNode),
      f.items_total ? row(this._t("fd_affected"), this._el("span", { text: String(f.items_total) })) : null,
      row(this._t("fd_status"), statusNode),
    ]);

    const note = this._el("input", { class: "fd-note", attrs: { type: "text", maxlength: "200", placeholder: this._t("fd_note_ph"), value: f.note || "" } });
    const days = this._el("select", { class: "ov-select" });
    SNOOZE_DAYS.forEach((n) => days.appendChild(this._el("option", { text: this._ti("snooze_for", { n }), attrs: { value: String(n) } })));
    const seg = this._el("div", { class: "fd-status-seg" });
    STATUSES.forEach((st) => {
      const b = this._el("button", { class: "fd-st" + (f.status === st ? " active" : ""), text: this._t("st_" + st) });
      b.addEventListener("click", () => {
        if (f.status === st && st !== "snoozed") return;
        this._setFindingState([f.id], st, st === "snoozed" ? parseInt(days.value, 10) : undefined, st === "open" ? undefined : note.value.trim());
      });
      seg.appendChild(b);
    });
    const manage = this._el("div", { class: "fd-card fd-manage" }, [
      this._el("h3", { text: this._t("fd_manage") }),
      seg,
      this._el("div", { class: "fd-manage-row" }, [days]),
      note,
      this._el("div", { class: "hint-line", text: this._t("f_hint") }),
    ]);

    wrap.appendChild(this._el("div", { class: "fd-grid" }, [main, this._el("div", { class: "fd-side" }, [facts, manage])]));
    show(panels.some((p) => p[0] === this._detailTab) ? this._detailTab : "diag");
    return wrap;
  }

  // „Direkt zur Lösung“ am Ende der Diagnose: die passenden Ziele in Home Assistant (Ablaufverfolgung,
  // Entität, Gerät, Integration …) aus dem Befund und seinen betroffenen Objekten – doppelte zusammengefasst.
  _solutionBar(f, gotoItems) {
    const seen = new Set();
    const out = [];
    const add = (link, sub) => {
      if (!link || seen.has(link)) return;
      seen.add(link);
      out.push({ link, sub });
    };
    add(f.link, null);
    (f.items || []).forEach((it) => {
      let link = it.link;
      const isEnt = it.kind === "entity" && /^[a-z0-9_]+\.[a-z0-9_]+$/.test(String(it.ref || "")) && it.issue !== "missing";
      // Allgemeine Entitätenliste → lieber direkt die Entität öffnen.
      if (isEnt && (!link || /^\/config\/entities\/?$/.test(link))) link = "#entity:" + it.ref;
      add(link, it.name || it.ref);
    });
    if (!out.length) return null;
    const MAX = 4;
    const multi = out.length > 1;
    const btns = out.slice(0, MAX).map((o, i) => {
      const base = this._linkLabel(o.link);
      const arrow = base.slice(-2);
      const label = multi && o.sub ? `${base.slice(0, -2)} · ${o.sub}${arrow}` : base;
      return this._linkBtn(label, o.link, "vb-btn fd-solve-btn" + (i === 0 ? " first" : ""));
    });
    const total = (f.items_total || (f.items || []).length);
    if (out.length > MAX || total > MAX) {
      const all = this._el("button", { class: "vb-btn fd-solve-btn", text: this._ti("fd_solve_all", { n: total }), attrs: { type: "button" } });
      all.addEventListener("click", () => gotoItems && gotoItems());
      btns.push(all);
    }
    return this._el("div", { class: "fd-solve" }, [this._el("span", { class: "fd-solve-h", text: this._t("fd_solve") }), ...btns]);
  }

  // Zusätzliche Aktionen in der Kopfkarte eines Befunds (steuern statt nur anzeigen).
  _heroActions(f) {
    const p = f.params || {};
    const acts = [];
    const btn = (label, fn, cls) => {
      const b = this._el("button", { class: "vb-btn" + (cls ? " " + cls : ""), text: label });
      b.addEventListener("click", () => fn(b));
      acts.push(b);
    };
    const ref = f.subject_ref;
    if (p.kind === "automation" && ref && ["automation_errors", "automation_skipped", "automation_refs"].includes(f.type)) {
      btn(this._t(this._testResults && this._testResults[ref] && !this._testResults[ref].pending ? "au_retest" : "au_trigger"),
        (b) => this._testAutomation(b, ref));
      acts[acts.length - 1].title = this._t("au_test_t");
      if (this._testResults && this._testResults[ref] && this._testResults[ref].pending) {
        acts[acts.length - 1].disabled = true;
        acts[acts.length - 1].textContent = this._t("au_testing");
      }
      acts.push(this._autoToggleBtn(ref));
    }
    if (f.type === "unused_automation" && ref) acts.push(this._autoToggleBtn(ref));
    if (f.type === "stale_token" && p.token_id) {
      btn(this._t("tk_revoke"), () => this._revokeDialog({ id: p.token_id, user: p.user, client_name: f.subject }), "warn-btn");
    }
    if (f.type === "db_orphans") {
      const ids = (f.items || []).map((i) => i.ref).filter(Boolean);
      btn(this._t("db_sel_delete"), () => this._dbDialog("purge", { ids }), "warn-btn");
    }
    if (f.type === "orphaned_entities") {
      const ids = (f.items || []).map((i) => i.ref).filter(Boolean);
      btn(this._t("db_t_registry"), () => this._dbDialog("registry", { ids }), "warn-btn");
    }
    if (f.type === "integration_not_loaded") {
      btn(this._t("rl_btn"), () => this._reloadDialog([f]));
    }
    if (f.type === "unavailable_entities") {
      const refs = (f.items || []).map((i) => i.ref).filter(Boolean);
      btn(this._t("ed_run"), () => this._disableDialog(refs, "disable"));
      btn(this._t("rm_btn"), () => this._disableDialog(refs, "remove"), "warn-btn");
    }
    if (CONFIG_DELETE[f.type] && (f.items || []).length) {
      btn(this._t("cfd_btn"), () => this._configDeleteDialog(f), "warn-btn");
    }
    if (f.type === "orphaned_devices") {
      btn(this._t("dv_run"), () => this._deviceDialog(f), "warn-btn");
    }
    if (f.type === "backup_old" || f.type === "backup_missing") {
      btn(this._t("cc_btn_backup"), () => this._backupDialog());
    }
    if (f.type === "db_hotspot" && ref) {
      btn(this._t("hs_purge_old"), () => this._dbDialog("purge", { ids: [ref], scopes: ["states"] }), "warn-btn");
    }
    return acts;
  }

  // ---------- Verlauf eines Befunds ----------
  // Zeitpunkt, zu dem der Befund zuletzt beobachtet wurde: bei Läufen das letzte Auftreten,
  // sonst der letzte Scan (der Befund steht ja im aktuellen Ergebnis).
  _lastSeen(f) {
    const times = (f.items || []).filter((i) => i.kind === "run").map((i) => Date.parse(i.when)).filter((x) => x > 0);
    if (times.length) return { at: new Date(Math.max(...times)).toISOString(), event: true };
    const gen = this._data && this._data.generated_at;
    return gen ? { at: gen, event: false } : null;
  }

  _seenStrip(f, resolved) {
    const first = Date.parse(f.first_seen) || 0;
    const last = resolved ? null : this._lastSeen(f);
    if (!first && !last) return null;
    const box = (label, iso, sub) => this._el("div", { class: "fd-seen-box" }, [
      this._el("div", { class: "fd-seen-l", text: label }),
      this._el("div", { class: "fd-seen-v", text: this._fmtDateTime(iso) }),
      this._el("div", { class: "muted small", text: sub }),
    ]);
    const parts = [];
    if (first) parts.push(box(this._t("fd_seen_first"), f.first_seen, this._ago(new Date(first))));
    if (last) parts.push(box(this._t("fd_seen_last"), last.at, `${this._ago(new Date(last.at))} · ${this._t(last.event ? "fd_last_event" : "fd_last_scan")}`));
    return this._el("div", { class: "fd-seen" }, parts);
  }

  _historyPanel(f, resolved) {
    const events = [];
    if (f.first_seen) events.push({ at: f.first_seen, icon: "🔎", title: this._t("fd_hist_first"), lines: [] });
    (f.history || []).forEach((h) => {
      const lines = [];
      if (h.added && h.added.length) lines.push(this._ti("fd_hist_added", { n: h.added.join(", ") }));
      if (h.removed && h.removed.length) lines.push(this._ti("fd_hist_removed", { n: h.removed.join(", ") }));
      if (h.sev_from) lines.push(this._ti("fd_hist_sev", { a: this._t("sev_" + h.sev_from), b: this._t("sev_" + h.sev_to) }));
      if (h.total_from != null) lines.push(this._ti("fd_hist_total", { a: h.total_from, b: h.total_to }));
      const better = (h.removed && h.removed.length && !(h.added && h.added.length)) || (h.total_to != null && h.total_to < h.total_from);
      events.push({ at: h.at, icon: better ? "📉" : "📈", title: this._fmtDateTime(h.at), lines, plain: true });
    });
    if (resolved) events.push({ at: resolved.resolved_at, icon: "✅", title: this._t("fd_hist_resolved"), lines: [], ok: true });
    const list = this._el("ul", { class: "fd-steps" }, events.map((e) =>
      this._el("li", { class: "fd-step" + (e.ok ? " fix" : "") }, [
        this._el("div", { class: "fd-node", text: e.icon }),
        this._el("div", { class: "fd-step-body" }, [
          this._el("h4", { text: e.plain ? e.title : `${e.title} · ${this._fmtDateTime(e.at)}` }),
          ...e.lines.map((l) => this._el("p", { text: l })),
        ]),
      ])));
    const wrap = this._el("div", {}, [this._seenStrip(f, resolved), list]);
    if (!(f.history || []).length) wrap.appendChild(this._el("div", { class: "hint-line", text: this._t("fd_hist_none") }));
    return wrap;
  }

  // ---------- Zuletzt behoben: Detailansicht ----------
  _resKey(r) {
    return `${r.id}@${r.resolved_at}`;
  }

  _openResolved(r, list) {
    const content = this.shadowRoot.getElementById("content");
    const view = content && this._captureView(content);
    if (view) this._storedView = { open: view.open, why: view.why, sort: this._sortMem || {}, scroll: [] };
    this._backScroll = this.scrollTop;
    this._resolvedList = (list || [r]).map((x) => this._resKey(x));
    if (!this._detailId && !this._resolvedKey) this._pushNav();
    this._enterFromPage();
    this._resolvedKey = this._resKey(r);
    this._detailId = null;
    this._render();
    this.scrollTop = 0;
  }

  _stepResolved(delta) {
    const list = this._resolvedList || [];
    const next = list[list.indexOf(this._resolvedKey) + delta];
    if (!next) return;
    this._resolvedKey = next;
    this._render();
    this.scrollTop = 0;
  }

  _resolvedView(d, r) {
    const f = Object.assign({ params: {}, details: {}, items: [], items_total: 0, subject: r.subject || String(r.id || "").split(":").slice(1).join(":") }, r);
    f.severity = f.severity || "info";
    f.category = f.category || "storage";
    const hasSnap = !!(r.details || r.items || r.params);
    const doc = this._fdoc(f);
    const wrap = this._el("div", { class: "fd" });
    const back = this._el("button", { class: "vb-btn", text: this._t("r_back") });
    back.addEventListener("click", () => this._closeDetail());
    const list = this._resolvedList || [];
    const pos = list.indexOf(this._resolvedKey);
    const nav = this._el("div", { class: "fd-nav" });
    if (pos >= 0 && list.length > 1) {
      const prev = this._el("button", { class: "vb-btn", text: "‹", attrs: { title: this._t("f_prev") } });
      const next = this._el("button", { class: "vb-btn", text: "›", attrs: { title: this._t("f_next") } });
      prev.disabled = pos <= 0;
      next.disabled = pos >= list.length - 1;
      prev.addEventListener("click", () => this._stepResolved(-1));
      next.addEventListener("click", () => this._stepResolved(1));
      nav.append(prev, this._el("span", { class: "muted", text: `${pos + 1} / ${list.length}` }), next);
    }
    wrap.appendChild(this._el("div", { class: "fd-top" }, [back, this._el("span", { class: "muted fd-crumb", text: this._t("f_resolved") + " › " + doc.title }), nav]));

    const badges = this._el("div", { class: "fd-badges" }, [
      this._chip(this._t("r_resolved_badge"), "ok-chip"),
      this._sevBadge(f.severity),
      this._chip(CAT_ICON[f.category] + " " + this._t("cat_" + f.category)),
    ]);
    const hero = this._el("div", { class: "fd-hero resolved", style: "--sev:var(--success-color,#43a047)" }, [
      this._el("div", { class: "fd-ico", text: TYPE_ICON[f.type] || "🧭" }),
      this._el("div", { class: "fd-hero-main" }, [
        badges,
        this._el("h2", { class: "fd-title", text: doc.title }),
        this._el("div", { class: "f-sub" }, this._fSubject(f)),
      ]),
    ]);
    if (f.link && (!String(f.link).startsWith("#") || String(f.link).startsWith("#entity:"))) {
      hero.appendChild(this._linkBtn(this._linkLabel(f.link), f.link, "fd-open"));
    }
    wrap.appendChild(hero);

    const okBox = this._el("div", { class: "res-ok" }, [
      this._el("span", { class: "res-ok-ico", text: "✅" }),
      this._el("p", { text: this._ti("r_now_ok", { d: this._fmtDateTime(r.resolved_at) }) }),
    ]);
    const diag = this._el("div", {}, [
      okBox,
      hasSnap ? this._el("ul", { class: "fd-steps" }, [
        this._el("li", { class: "fd-step" }, [this._el("div", { class: "fd-node", text: "🔎" }), this._el("div", { class: "fd-step-body" }, [this._el("h4", { text: this._t("r_was") }), this._el("p", { text: doc.what })])]),
        this._el("li", { class: "fd-step" }, [this._el("div", { class: "fd-node", text: "🧩" }), this._el("div", { class: "fd-step-body" }, [this._el("h4", { text: this._t("fd_cause") }), this._el("p", { text: doc.cause })])]),
        this._el("li", { class: "fd-step" }, [this._el("div", { class: "fd-node", text: "⚡" }), this._el("div", { class: "fd-step-body" }, [this._el("h4", { text: this._t("fd_impact") }), this._el("p", { text: doc.impact })])]),
      ]) : this._el("div", { class: "hint-line", text: this._t("r_no_snapshot") }),
    ]);
    const panels = [["diag", this._t("fd_tab_diag"), diag]];
    if ((f.items || []).length) panels.push(["items", `${this._t("fd_tab_items")} ${f.items_total || f.items.length}`, this._itemsPanel(f, { now: true })]);
    panels.push(["history", this._t("fd_tab_history"), this._historyPanel(f, r)]);
    if (hasSnap) panels.push(["tech", this._t("fd_tab_tech"), this._techPanel(f)]);
    const tabBar = this._el("div", { class: "fd-tabs" });
    const panelBox = this._el("div", { class: "fd-panels" });
    const show = (key) => {
      this._detailTab = key;
      tabBar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.key === key));
      panelBox.querySelectorAll(".fd-panel").forEach((p) => { p.hidden = p.dataset.key !== key; });
    };
    panels.forEach(([key, label, node]) => {
      const b = this._el("button", { class: "fd-tab", text: label, attrs: { "data-key": key } });
      b.addEventListener("click", () => show(key));
      tabBar.appendChild(b);
      panelBox.appendChild(this._el("div", { class: "fd-panel", attrs: { "data-key": key } }, [node]));
    });
    const row = (label, node) =>
      this._el("div", { class: "fd-fact" }, [this._el("div", { class: "fd-fact-l", text: label }), this._el("div", { class: "fd-fact-v" }, [node])]);
    const start = Date.parse(r.first_seen);
    const end = Date.parse(r.resolved_at);
    let dur = "—";
    if (start && end && end >= start) {
      const h = Math.round((end - start) / 3600000);
      dur = h >= 48 ? this._ti("r_days", { n: Math.round(h / 24) }) : this._ti("r_hours", { n: Math.max(h, 1) });
    }
    const facts = this._el("div", { class: "fd-card fd-facts" }, [
      this._el("h3", { text: this._t("fd_glance") }),
      row(this._t("r_resolved_at"), this._el("div", {}, [this._el("div", { text: this._fmtDateTime(r.resolved_at) }), this._el("div", { class: "muted small", text: this._ago(new Date(r.resolved_at)) })])),
      row(this._t("fd_since"), this._el("span", { text: r.first_seen ? this._fmtDateTime(r.first_seen) : "—" })),
      row(this._t("r_duration"), this._el("span", { text: dur })),
      row(this._t("fd_sev"), this._sevBadge(f.severity)),
      f.items_total ? row(this._t("fd_affected"), this._el("span", { text: String(f.items_total) })) : null,
      r.status && r.status !== "open" ? row(this._t("fd_status"), this._el("span", { text: this._t("st_" + r.status) })) : null,
      r.note ? row(this._t("fd_note_label"), this._el("span", { text: r.note })) : null,
    ]);
    wrap.appendChild(this._el("div", { class: "fd-grid" }, [this._el("div", { class: "fd-card fd-main" }, [tabBar, panelBox]), this._el("div", { class: "fd-side" }, [facts])]));
    show(panels.some((p) => p[0] === this._detailTab) ? this._detailTab : "diag");
    return wrap;
  }

  // ---------- Gewollte Ausnahmen per Label: Erklärung + Auswahl ----------
  _labelBox(d) {
    const meta = d.findings_meta || {};
    const names = meta.label_names || {};
    const ignored = new Set(meta.ignore_labels || []);
    const box = this._el("details", { class: "f-help f-labels" });
    box.open = !!this._labelBoxOpen;
    box.addEventListener("toggle", () => { this._labelBoxOpen = box.open; });
    box.appendChild(this._el("summary", { text: this._t("lb_title") + (ignored.size ? ` · ${ignored.size} ✓` : "") }));
    const inner = this._el("div", { class: "dlg-explain" }, [
      this._el("p", { class: "lb-p", text: this._t("lb_intro") }),
      this._el("ol", { class: "lb-steps" }, ["lb_s1", "lb_s2", "lb_s3", "lb_s4"].map((k) => this._el("li", { text: this._t(k) }))),
      this._el("div", { class: "muted small lb-p", text: this._t("lb_note") }),
    ]);
    box.appendChild(inner);
    const entries = Object.entries(names).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
    const pick = this._el("div", { class: "lb-pick" });
    const status = this._el("div", { class: "dlg-status" });
    if (!entries.length) {
      pick.appendChild(this._el("div", { class: "muted", text: this._t("lb_none") }));
    } else {
      pick.appendChild(this._el("div", { class: "dlg-sub", text: this._t("lb_pick") }));
      const grid = this._el("div", { class: "lb-grid" });
      const boxes = entries.map(([id, name]) => {
        const n = (d.findings || []).filter((f) => (f.labels || []).includes(id)).length;
        const c = this._check(String(name), ignored.has(id), n ? this._ti("lb_n", { n }) : "");
        c.cb.dataset.label = id;
        grid.appendChild(c.node);
        return c.cb;
      });
      pick.appendChild(grid);
      if (!ignored.size) pick.appendChild(this._el("div", { class: "muted small", text: this._t("lb_cur_none") }));
      const save = this._el("button", { class: "fd-open", text: this._t("lb_save"), attrs: { type: "button" } });
      const changed = () => boxes.some((cb) => cb.checked !== ignored.has(cb.dataset.label));
      save.disabled = true;
      boxes.forEach((cb) => cb.addEventListener("change", () => { save.disabled = !changed(); }));
      save.addEventListener("click", async () => {
        save.disabled = true;
        status.className = "dlg-status busy";
        status.textContent = this._t("dlg_running");
        const res = await this._ws({ type: "ha_percyta/set_ignore_labels", labels: boxes.filter((cb) => cb.checked).map((cb) => cb.dataset.label) });
        if (!res || res.error) {
          status.className = "dlg-status err";
          status.textContent = this._t("dlg_error") + this._errText(res || {});
          save.disabled = false;
          return;
        }
        status.className = "dlg-status ok";
        status.textContent = this._t("lb_saved");
        this._refreshSoon();
      });
      pick.appendChild(this._el("div", { class: "lb-acts" }, [save]));
    }
    pick.appendChild(this._el("div", { class: "lb-acts" }, [
      this._linkBtn(this._t("lb_open_labels") + " ↗", "/config/labels", "vb-btn small"),
      this._linkBtn(this._t("lb_open_opts") + " ↗", "/config/integrations/integration/ha_percyta", "vb-btn small"),
    ]));
    pick.appendChild(status);
    inner.appendChild(pick);
    return box;
  }

  // ---------- Protokoll ----------
  async _loadAudit(box, prefix, extra) {
    if (!box || !this._hass) return;
    let entries = [];
    let res = null;
    try {
      res = await this._hass.connection.sendMessagePromise(Object.assign({ type: "ha_percyta/db_log" }, extra || {}));
      entries = (res && res.entries) || [];
    } catch (e) {}
    entries = entries.filter((e) => (prefix ? String(e.action).startsWith(prefix) : !String(e.action).startsWith("secret_")));
    box.replaceChildren();
    // Werkzeugleiste (nur Aktionen-Verlauf): automatisch löschen nach N Tagen, Verlauf leeren.
    if (!prefix && res) {
      const keep = this._el("select", { class: "ov-select" });
      [0, 7, 14, 30, 90, 180].forEach((n) => {
        const o = this._el("option", { text: n ? this._ti("log_keep_n", { n }) : this._t("log_keep_0"), attrs: { value: String(n) } });
        if (n === (res.keep_days || 0)) o.setAttribute("selected", "");
        keep.appendChild(o);
      });
      keep.addEventListener("change", () => { box._page = 0; this._loadAudit(box, prefix, { keep_days: parseInt(keep.value, 10) || 0 }); });
      const clear = this._el("button", { class: "vb-btn small", text: this._t("log_clear"), attrs: { type: "button" } });
      clear.disabled = !entries.length;
      let armed = false;
      clear.addEventListener("click", () => {
        if (!armed) { armed = true; clear.textContent = this._t("log_clear_sure"); clear.classList.add("danger-btn"); return; }
        box._page = 0;
        this._loadAudit(box, prefix, { clear: true });
      });
      const bar = this._el("div", { class: "log-bar" }, [
        this._el("span", { class: "muted small", text: this._t("log_keep") }), keep, clear,
        res.removed ? this._el("span", { class: "muted small", text: this._ti("log_cleared", { n: res.removed }) }) : null,
      ]);
      box.appendChild(bar);
      box.appendChild(this._el("div", { class: "muted small log-note", text: this._t("log_sec_note") }));
    }
    if (!entries.length) {
      box.appendChild(this._el("div", { class: "empty", text: this._t(prefix ? "sec_audit_empty" : "log_empty") }));
      return;
    }
    const size = 10;
    const pages = Math.max(1, Math.ceil(entries.length / size));
    box._page = Math.min(Math.max(0, box._page || 0), pages - 1);
    const holder = this._el("div", {});
    box.appendChild(holder);
    const renderPage = () => {
      holder.replaceChildren();
      this._auditTable(holder, entries.slice(box._page * size, box._page * size + size), prefix);
      if (pages > 1) {
        const prev = this._el("button", { class: "vb-btn small", text: this._t("log_prev"), attrs: { type: "button" } });
        const next = this._el("button", { class: "vb-btn small", text: this._t("log_next"), attrs: { type: "button" } });
        prev.disabled = box._page <= 0;
        next.disabled = box._page >= pages - 1;
        prev.addEventListener("click", () => { box._page -= 1; renderPage(); });
        next.addEventListener("click", () => { box._page += 1; renderPage(); });
        holder.appendChild(this._el("div", { class: "log-pager" }, [
          prev, this._el("span", { class: "muted small", text: this._ti("log_page", { p: box._page + 1, n: pages, t: entries.length }) }), next,
        ]));
      }
    };
    renderPage();
  }

  _auditTable(box, entries, prefix) {
    const rows = entries.map((e) => {
      const target = e.target || (e.old && e.new ? `${e.old} → ${e.new}` : (e.ids || []).join(", ")) || e.name || e.kind || "";
      return [
        { text: this._fmtDateTime(e.at), sort: Date.parse(e.at) || 0 },
        e.user || "?",
        this._t("a_" + e.action),
        { node: this._el("span", { class: "mono", text: String(target).slice(0, 300) }) },
        { node: this._chip(e.ok ? this._t("ok") : this._t("failed") + (e.error ? ": " + e.error : ""), e.ok ? "" : "danger") },
      ];
    });
    const saved = this._search;
    this._search = "";
    box.appendChild(this._table([this._t("th_time"), this._t("th_user"), this._t("th_action"), this._t("th_target"), this._t("th_result")], rows, { sortIdx: 0, sortDir: "desc", memKey: "audit-" + (prefix || "db") }));
    this._search = saved;
  }

  // ---------- Datenbank-Werkzeuge ----------
  _dbToolbar(d) {
    const mk = (label, title, fn) => {
      const b = this._el("button", { class: "vb-btn", text: label, attrs: title ? { title } : {} });
      b.addEventListener("click", fn);
      return b;
    };
    return this._el("div", { class: "db-toolbar" }, [
      this._el("div", { class: "db-warn", text: this._t("db_warn") }),
      this._el("div", { class: "db-calm", text: this._t("db_calm") }),
      this._el("div", { class: "db-tool-row" }, [
        this._el("span", { class: "db-tool-title", text: this._t("db_tools") }),
        mk(this._t("db_t_replace"), this._t("db_t_replace_t"), () => this._dbDialog("replace", {})),
        mk(this._t("db_t_rename"), "", () => this._dbDialog("rename", {})),
        mk(this._t("db_t_purge"), "", () => this._dbDialog("purge", {})),
        mk(this._t("db_t_cleanup"), this._t("db_t_cleanup_t"), () => this._cleanupDialog()),
        mk(this._t("db_t_registry"), this._t("db_t_registry_t"), () => this._dbDialog("registry", {})),
        mk(this._t("db_t_backup"), "", () => this._backupDialog()),
        mk(this._t("db_t_log"), "", () => this._logDialog()),
      ]),
    ]);
  }

  _dbRowMenu(id, statOnly) {
    const sel = this._el("select", { class: "ov-select db-row-menu", attrs: { title: this._t("db_row_menu"), "aria-label": this._t("db_row_menu") } });
    const opts = [["", "⋯"]];
    if (!statOnly) opts.push(["replace", this._t("db_t_replace")], ["rename", this._t("db_t_rename")]);
    opts.push(["purge", this._t("db_t_purge")]);
    opts.forEach(([v, l]) => sel.appendChild(this._el("option", { text: l, attrs: { value: v } })));
    sel.addEventListener("change", () => {
      const v = sel.value;
      sel.value = "";
      if (v === "replace") this._dbDialog("replace", { old: id });
      else if (v === "rename") this._dbDialog("rename", { old: id });
      else if (v === "purge") this._dbDialog("purge", { ids: [id] });
    });
    return sel;
  }

  async _orphanOk(ids, ok, btn) {
    if (btn) btn.disabled = true;
    const r = await this._ws({ type: "ha_percyta/orphan_ok", ids, ok });
    if (r && !r.error) await this._loadReport();
    else if (btn) { btn.disabled = false; btn.textContent = "⚠️ " + this._errText(r); }
    return r;
  }

  _dbOrphansSection(db) {
    if (!Array.isArray(db.orphans)) return null;
    // Gewollte Datenleichen (✓) zählen nicht mehr mit; „Gewollte anzeigen“ holt sie zurück in die Liste.
    const allO = db.orphans;
    const okN = allO.filter((o) => o.ok).length;
    const showOk = !!this._dboShowOk && okN > 0;
    const list = showOk ? allO : allO.filter((o) => !o.ok);
    const sel = (this._orphanSel = this._orphanSel || new Set());
    Array.from(sel).forEach((i) => { if (!list.some((o) => o.id === i && !o.ok)) sel.delete(i); });
    const okBar = okN ? (() => {
      const tg = this._el("button", { class: "vb-btn small", text: showOk ? this._t("dbo_hide_ok") : this._ti("dbo_show_ok", { n: okN }), attrs: { type: "button" } });
      tg.addEventListener("click", () => { this._dboShowOk = !showOk; this._render(); });
      return tg;
    })() : null;
    let body;
    if (!allO.length) {
      body = this._el("div", { class: "empty", text: this._t("db_orphans_none") });
    } else if (!list.length) {
      body = this._el("div", {}, [
        this._el("div", { class: "empty", text: this._t("dbo_all_ok") }),
        this._el("div", { class: "f-row db-sel-bar" }, [okBar]),
      ]);
    } else {
      const info = this._el("span", { class: "muted f-sel-info" });
      const del = this._el("button", { class: "vb-btn", text: this._t("db_sel_delete") });
      const update = () => {
        info.textContent = sel.size ? this._ti("db_sel_n", { n: sel.size }) : "";
        del.disabled = !sel.size;
      };
      del.addEventListener("click", () => this._dbDialog("purge", { ids: Array.from(sel) }));
      const all = this._el("button", { class: "vb-btn", text: this._t("f_select_page") });
      const none = this._el("button", { class: "vb-btn", text: this._t("f_clear_sel") });
      const maxR = list.reduce((m, o) => Math.max(m, (o.states || 0) + (o.stats || 0)), 0) || 1;
      const rows = list.map((o) => {
        const cb = this._el("input", { class: "f-cb", attrs: { type: "checkbox", "data-id": o.id } });
        cb.checked = sel.has(o.id);
        cb.disabled = !!o.ok;
        const okBtn = this._el("button", {
          class: "vb-btn small dbo-okb" + (o.ok ? " dbo-isok" : ""), text: o.ok ? "↺" : "✓",
          attrs: { type: "button", title: this._t(o.ok ? "dbo_unok_t" : "dbo_ok_t") },
        });
        okBtn.addEventListener("click", (ev) => { ev.stopPropagation(); sel.delete(o.id); this._orphanOk([o.id], !o.ok, okBtn); });
        cb.addEventListener("change", () => { if (cb.checked) sel.add(o.id); else sel.delete(o.id); update(); });
        const sum = (o.states || 0) + (o.stats || 0);
        return [
          { node: cb, nosrch: true, sort: 0 },
          { node: this._el("span", { class: "mono", text: o.id }), sort: o.id },
          { text: this._fmtInt(o.states), sort: o.states || 0 },
          { text: this._fmtInt(o.stats), sort: o.stats || 0 },
          { node: this._el("div", { class: "bar-cell" }, [this._meter(this._sharePct(sum, maxR), "warn")]), sort: sum, nosrch: true },
          { node: this._el("span", { class: "er-btns" }, [okBtn, this._dbRowMenu(o.id)]), nosrch: true, sort: "" },
        ];
      });
      const table = this._table(["", this._t("th_entity"), this._t("th_states"), this._t("th_stats"), this._t("th_share"), ""], rows,
        { sortIdx: 4, sortDir: "desc", memKey: "db-orphans", cols: [{ cls: "f-check", nosort: true }, {}, {}, {}, {}, { cls: "f-go", nosort: true }] });
      all.addEventListener("click", () => {
        table.querySelectorAll("tbody tr:not([hidden]) input.f-cb:not(:disabled)").forEach((cb) => { cb.checked = true; sel.add(cb.dataset.id); });
        update();
      });
      none.addEventListener("click", () => { sel.clear(); table.querySelectorAll("input.f-cb").forEach((cb) => { cb.checked = false; }); update(); });
      update();
      body = this._el("div", {}, [
        this._el("div", { class: "hint-line", text: this._t("db_orphans_hint") + " " + this._t("dbo_ok_note") }),
        this._el("div", { class: "f-row db-sel-bar" }, [all, none, info, del, okBar]),
        table,
      ]);
    }
    const sec = this._section(this._t("db_orphans"), db.orphans_total != null ? db.orphans_total : list.length, body);
    sec.id = "db-orphans";
    return sec;
  }

  // Modal (liegt außerhalb von #content und übersteht deshalb Aktualisierungen).
  _openModal(title, bodyNode, footerNodes) {
    this._closeModal();
    const close = this._el("button", { class: "modal-x", text: "×", attrs: { title: this._t("dlg_close"), "aria-label": this._t("dlg_close") } });
    close.addEventListener("click", () => this._closeModal());
    const foot = this._el("div", { class: "modal-foot" }, footerNodes || []);
    // Bestätigung („Ich habe verstanden …“) unten links neben Schließen/Ausführen – auch wenn der
    // Dialog sie erst nach dem Öffnen einfügt (z. B. nach dem Laden der Vorschau).
    const footLeft = this._el("div", { class: "modal-foot-left" });
    footLeft.hidden = true;
    foot.prepend(footLeft);
    const moveConfirm = () => {
      const c = bodyNode && bodyNode.querySelector ? bodyNode.querySelector(".dlg-confirm") : null;
      if (c) { footLeft.replaceChildren(c); footLeft.hidden = false; }
      return !!c;
    };
    if (!moveConfirm() && bodyNode && typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(() => { if (moveConfirm()) mo.disconnect(); });
      mo.observe(bodyNode, { childList: true, subtree: true });
    }
    const modal = this._el("div", { class: "modal", attrs: { role: "dialog", "aria-modal": "true" } }, [
      this._el("div", { class: "modal-head" }, [this._el("h3", { text: title }), close]),
      this._el("div", { class: "modal-body" }, [bodyNode]),
      foot,
    ]);
    const back = this._el("div", { class: "modal-back" }, [modal]);
    back.addEventListener("click", (e) => { if (e.target === back && !this._modalBusy) this._closeModal(); });
    this.shadowRoot.appendChild(back);
    this._modal = back;
    return modal;
  }

  _closeModal() {
    if (this._modalBusy) return;
    if (this._modal) this._modal.remove();
    this._modal = null;
  }

  _errText(res) {
    const code = (res && (res.error || res.code)) || "action_failed";
    const key = "e_" + code;
    const txt = STR[this._lang()][key] || STR.en[key] || code;
    return res && res.message && res.message !== code && !STR.en[key] ? `${txt} (${res.message})` : txt;
  }

  async _ws(msg) {
    try {
      return await this._hass.connection.sendMessagePromise(msg);
    } catch (err) {
      return { error: (err && err.code) || "action_failed", message: (err && err.message) || String(err) };
    }
  }

  // Bestätigung zum Ausführen – _openModal setzt sie unten links in die Fußzeile (neben Schließen/Ausführen).
  _confirmCheck(label) {
    const c = this._check(label, false);
    c.node.classList.add("dlg-confirm");
    return c;
  }

  _check(label, checked, hint) {
    const cb = this._el("input", { attrs: { type: "checkbox" } });
    cb.checked = !!checked;
    const text = hint
      ? this._el("span", {}, [this._el("span", { text: label }), this._el("span", { class: "dlg-check-h", text: hint })])
      : this._el("span", { text: label });
    return { cb, node: this._el("label", { class: "dlg-check" }, [cb, text]) };
  }

  // Zeitraum je Datenart (Verlauf / Langzeit- / Kurzzeitstatistik).
  _rangeCell(x) {
    const rows = [];
    if (x.states) rows.push(["📈", this._t("pv_r_states"), x.states_first, x.states_last]);
    if (x.stats_long) rows.push(["📊", this._t("pv_r_long"), x.stats_first, x.stats_last]);
    if (x.stats_short) rows.push(["⏱️", this._t("pv_r_short"), x.stats_short_first, x.stats_short_last]);
    if (!rows.length) return this._el("span", { class: "muted", text: "—" });
    return this._el("div", { class: "pv-ranges" }, rows.map(([i, l, a, b]) =>
      this._el("div", { class: "pv-range", attrs: { title: l } }, [this._el("span", { text: i }), this._el("span", { text: this._fmtRange(a, b) })])));
  }

  _fmtRange(a, b) {
    if (!a && !b) return "—";
    const f = (x) => {
      const t = new Date(x);
      return isNaN(t.getTime()) ? "?" : t.toLocaleDateString(this._lang(), { day: "2-digit", month: "2-digit", year: "2-digit" });
    };
    return `${f(a)} – ${f(b)}`;
  }

  // Zeilen, die beim Löschen mit den gewählten Häkchen wegfallen.
  _estRows(x, est) {
    x = x || {};
    return (est.states ? x.states || 0 : 0) + (est.short ? x.stats_short || 0 : 0) + (est.long ? x.stats_long || 0 : 0);
  }

  _previewTable(info, ids, est, onOk) {
    const rows = ids.map((id) => {
      const x = (info && info.ids && info.ids[id]) || {};
      const st = x.state;
      const ent = st ? `${st.state}${st.unit ? " " + st.unit : ""}` : (x.registry ? this._t("dlg_pv_reg") : this._t("dlg_pv_missing"));
      const row = [
        { node: this._el("span", { class: "mono", text: id }) },
        ent,
        x.states ? this._fmtInt(x.states) : this._t("dlg_pv_none"),
        x.stats_long || x.stats_short
          ? `${this._fmtInt(x.stats_long)} / ${this._fmtInt(x.stats_short)}${x.stats_unit ? " (" + x.stats_unit + ")" : ""}` : this._t("dlg_pv_none"),
        { node: this._rangeCell(x), sort: x.states_first || x.stats_first || "" },
      ];
      if (est) {
        const b = this._estRows(x, est) * est.bpr;
        row.push({ text: b ? (est.partial ? "≤ " : "≈ ") + this._fmtBytes(b) : "—", sort: b });
      }
      if (onOk) {
        // Datenleiche (weder Zustand noch Registry): als gewollt markieren statt löschen.
        let node = this._el("span", {});
        if (!st && !x.registry) {
          node = this._el("button", { class: "vb-btn small dbo-okb", text: "✓", attrs: { type: "button", title: this._t("dbo_ok_t") } });
          node.addEventListener("click", (ev) => { ev.stopPropagation(); onOk(id, node); });
        }
        row.push({ node, nosrch: true, sort: "" });
      }
      return row;
    });
    const heads = [this._t("th_entity"), this._t("dlg_pv_entity"), this._t("dlg_pv_states"), this._t("dlg_pv_stats"), this._t("dlg_pv_range")];
    if (est) heads.push(this._t("dlg_pv_size"));
    if (onOk) heads.push(this._t("dbo_col"));
    const saved = this._search;
    this._search = "";
    const t = this._table(heads, rows, { memKey: "dlg-preview" + (est ? "-est" : "") });
    this._search = saved;
    return t;
  }

  _backupChooser(info, preferHa) {
    const sqlite = !info || info.sqlite !== false;
    const name = "bk-" + Math.random().toString(36).slice(2);
    const opt = (val, label, checked, disabled) => {
      const r = this._el("input", { attrs: { type: "radio", name, value: val } });
      r.checked = !!checked;
      r.disabled = !!disabled;
      return this._el("label", { class: "dlg-check" }, [r, this._el("span", { text: label })]);
    };
    const hasHa = !info || (info.backup_services || []).length > 0;
    const copies = (info && info.copies) || [];
    const sp = this._spaceState(info);
    const haFirst = (preferHa && hasHa) || !sqlite;
    // Reicht der Platz nur, wenn die alte Kopie ersetzt wird? Dann das vorschlagen.
    const replaceFirst = sqlite && !haFirst && sp && !sp.fitsNew && sp.fitsReplace && copies.length > 0;
    const box = this._el("div", { class: "dlg-backup" }, [
      this._el("div", { class: "dlg-sub", text: this._t("dlg_backup_title") }),
      opt("db_copy", this._t("dlg_bk_copy"), sqlite && !haFirst && !replaceFirst, !sqlite),
      copies.length && sqlite ? opt("db_copy_replace", this._t("dlg_bk_replace"), replaceFirst, false) : null,
      opt("ha_backup", this._t("dlg_bk_ha"), haFirst, !hasHa),
      opt("skip", this._t("dlg_bk_skip"), false, false),
      !sqlite ? this._el("div", { class: "dlg-warn", text: this._t("dlg_bk_ext") }) : null,
      sqlite && sp ? this._el("div", { class: "muted small bk-space", text: sp.text }) : null,
      sqlite && sp && !sp.fitsNew ? this._el("div", { class: "dlg-warn", text: this._t(sp.fitsReplace && copies.length ? "bk_space_low" : "bk_space_none") }) : null,
    ]);
    box.value = () => { const r = box.querySelector("input:checked"); return r ? r.value : "db_copy"; };
    box.setValue = (v) => {
      const r = box.querySelector(`input[value="${v}"]`);
      if (r && !r.disabled) { r.checked = true; return true; }
      return false;
    };
    return box;
  }

  // Platz für eine Datenbank-Kopie: reicht er neu bzw. wenn die vorhandenen Kopien ersetzt werden?
  _spaceState(info) {
    const sp = info && info.space;
    if (!sp || sp.free == null || sp.needed == null) return null;
    const copiesSize = ((info && info.copies) || []).reduce((a, c) => a + (c.size || 0), 0);
    // Reste abgebrochener Kopien räumt eine neue Kopie zuerst weg – ihr Platz zählt als frei werdend.
    const left = sp.leftovers || 0;
    return {
      fitsNew: sp.free + left >= sp.needed,
      fitsReplace: sp.free + left + copiesSize >= sp.needed,
      copiesSize,
      text: left
        ? this._ti("bk_space_left", { db: this._fmtBytes(sp.db_size), need: this._fmtBytes(sp.needed), free: this._fmtBytes(sp.free), left: this._fmtBytes(left) })
        : this._ti("bk_space", { db: this._fmtBytes(sp.db_size), need: this._fmtBytes(sp.needed), free: this._fmtBytes(sp.free) }),
    };
  }

  // Reste abgebrochener Kopien (*.db.part …): keine Sicherung, belegen aber Speicher – anzeigen und löschbar machen.
  _leftoverBox(leftovers, after) {
    if (!leftovers || !leftovers.length) return null;
    const total = leftovers.reduce((a, x) => a + (x.size || 0), 0);
    const box = this._el("div", { class: "dlg-warn bk-left" }, [
      this._el("div", { class: "ns-title", text: this._ti("bk_left_t", { s: this._fmtBytes(total) }) }),
      this._el("div", { class: "small", style: "line-height:1.5", text: this._t("bk_left") }),
    ]);
    leftovers.forEach((x) => {
      const del = this._el("button", { class: "vb-btn small", text: this._t("bk_delete"), attrs: { type: "button" } });
      del.addEventListener("click", async () => {
        del.disabled = true;
        const r = await this._ws({ type: "ha_percyta/db_backup_delete", name: x.name });
        if (r && r.error) { del.disabled = false; del.textContent = "⚠️ " + this._errText(r); return; }
        this._loadCopies();
        if (after) await after();
      });
      box.appendChild(this._el("div", { class: "ns-row" }, [
        this._el("span", { class: "mono small", text: x.name }),
        this._el("span", { class: "small", text: `${this._fmtDateTime(x.created)} · ${this._fmtBytes(x.size)}` }),
        del,
      ]));
    });
    return box;
  }

  // Hilfe bei „nicht genug Speicher“: vorhandene Percyta-Kopien zeigen (löschbar) und Alternativen anbieten.
  async _noSpaceHelp(slot, err, api) {
    const chooser = api && api.get ? api.get() : null;
    const p = (err && err.params) || {};
    const box = this._el("div", { class: "ns-box" });
    slot.replaceChildren(box);
    let deleted = false;
    const render = async () => {
      const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
      const copies = (info && !info.error && info.copies) || [];
      const free = info && info.space && info.space.free != null ? info.space.free : p.free;
      const needed = (info && info.space && info.space.needed) || p.needed;
      const fits = deleted && free != null && needed != null && free >= needed;
      box.classList.toggle("ok", !!fits);
      box.replaceChildren(
        this._el("div", { class: "ns-title", text: this._t(fits ? "ns_ok_t" : "ns_title") }),
        this._el("div", { text: fits ? this._ti("ns_ok", { free: this._fmtBytes(free) }) : this._ti(deleted ? "ns_text2" : "ns_text", { need: this._fmtBytes(needed), free: this._fmtBytes(free) }) }),
        this._el("div", { class: "muted small", style: "margin-top:6px;line-height:1.5", text: this._t("ns_hint") }),
      );
      const lb = this._leftoverBox((info && !info.error && info.leftovers) || [], async () => {
        deleted = true;
        if (api && api.refresh) await api.refresh();
        await render();
      });
      if (lb) box.appendChild(lb);
      if (copies.length) {
        const total = copies.reduce((a, c) => a + (c.size || 0), 0);
        box.appendChild(this._el("div", { class: "dlg-sub", text: this._ti("ns_copies", { n: copies.length, s: this._fmtBytes(total) }) }));
        copies.forEach((c) => {
          const del = this._el("button", { class: "vb-btn small", text: this._t("bk_delete"), attrs: { type: "button" } });
          del.addEventListener("click", async () => {
            del.disabled = true;
            const r = await this._ws({ type: "ha_percyta/db_backup_delete", name: c.name });
            if (r && r.error) { del.disabled = false; del.textContent = "⚠️ " + this._errText(r); return; }
            deleted = true;
            this._loadCopies();
            if (api && api.refresh) await api.refresh();
            await render();
          });
          box.appendChild(this._el("div", { class: "ns-row" }, [
            this._el("span", { class: "mono small", text: c.name }),
            this._el("span", { class: "muted small", text: `${this._fmtDateTime(c.created)} · ${this._fmtBytes(c.size)}` }),
            del,
          ]));
        });
      } else {
        box.appendChild(this._el("div", { class: "muted small", style: "margin-top:6px", text: this._t("ns_no_copies") }));
      }
      const note = this._el("div", { class: "small ok-text" });
      const pick = (val, label) => {
        const b = this._el("button", { class: "vb-btn small", text: label, attrs: { type: "button" } });
        b.addEventListener("click", () => {
          const ch = api && api.get ? api.get() : null;
          if (ch && ch.setValue(val)) note.textContent = this._t("ns_chosen");
        });
        return b;
      };
      const btns = [];
      if (chooser && copies.length && chooser.querySelector('input[value="db_copy_replace"]')) btns.push(pick("db_copy_replace", this._t("ns_replace")));
      if (chooser && (info.backup_services || []).length) btns.push(pick("ha_backup", this._t("ns_ha")));
      if (btns.length) box.appendChild(this._el("div", { class: "f-row", style: "margin-top:8px" }, btns));
      box.appendChild(note);
    };
    await render();
    requestAnimationFrame(() => box.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  // ---------- Auswahl-Komponente (durchsuchbares Dropdown, Einzel- oder Mehrfachauswahl) ----------
  async _loadDbList(force) {
    if (this._dbList && !force) return this._dbList;
    const res = await this._ws({ type: "ha_percyta/db_list" });
    this._dbList = res && !res.error ? res.items || [] : [];
    return this._dbList;
  }

  // Quelle "db": IDs mit Daten in der Datenbank; "entities": aktuelle Entitäten (+ DB-Zahlen);
  // "restored": verwaiste Entitäten (noch registriert, von keiner Integration bereitgestellt).
  _pickerItems(source, dbList) {
    const states = (this._hass && this._hass.states) || {};
    const byId = new Map((dbList || []).map((x) => [x.id, x]));
    if (source === "db") return (dbList || []).slice();
    const out = [];
    Object.keys(states).forEach((id) => {
      const st = states[id];
      const restored = !!(st.attributes && st.attributes.restored);
      if (source === "restored" && !restored && st.state !== "unavailable") return;
      const db = byId.get(id) || {};
      out.push({
        id, name: (st.attributes && st.attributes.friendly_name) || db.name, exists: true, restored,
        state: st.state, states: db.states || 0, stats: db.stats || 0, recorded: db.recorded,
      });
    });
    out.sort((a, b) => (b.restored - a.restored) || (b.states + b.stats - a.states - a.stats) || a.id.localeCompare(b.id));
    return out;
  }

  _fmtCompact(n) {
    try { return new Intl.NumberFormat(this._lang(), { notation: "compact", maximumFractionDigits: 1 }).format(n || 0); } catch (e) { return String(n || 0); }
  }

  _picker(opts) {
    const multi = !!opts.multi;
    const items = opts.items || [];
    const selected = new Set(opts.preset || []);
    let filter = "all";
    let domain = "";
    const changeCbs = [];
    const root = this._el("div", { class: "pk" + (multi ? " multi" : "") });
    const chips = this._el("div", { class: "pk-chips" });
    const input = this._el("input", { class: "fd-note mono pk-input", attrs: { type: "text", placeholder: opts.placeholder || this._t("pk_search"), spellcheck: "false", autocomplete: "off" } });
    if (!multi && opts.preset && opts.preset[0]) input.value = opts.preset[0];
    const caret = this._el("button", { class: "pk-caret", text: "▾", attrs: { type: "button", title: this._t("pk_open"), tabindex: "-1" } });
    const field = this._el("div", { class: "pk-field" }, [input, caret]);
    const panel = this._el("div", { class: "pk-panel" });
    panel.hidden = true;
    const bar = this._el("div", { class: "pk-bar" });
    const list = this._el("div", { class: "pk-list", attrs: { role: "listbox" } });
    const foot = this._el("div", { class: "pk-foot" });
    panel.append(bar, list, foot);

    const domains = Array.from(new Set(items.map((x) => String(x.id).split(/[.:]/)[0]))).sort();
    const fdefs = [["all", "pk_f_all"], ["orphan", "pk_f_orphan"], ["restored", "pk_f_restored"], ["stats", "pk_f_stats"], ["norec", "pk_f_norec"]]
      .filter(([k]) => k === "all" || items.some((x) => this._pkMatchFilter(x, k)));
    fdefs.forEach(([k, label]) => {
      const b = this._el("button", { class: "pk-f" + (k === filter ? " active" : ""), text: this._t(label), attrs: { type: "button", "data-f": k } });
      b.addEventListener("click", (e) => { e.preventDefault(); filter = k; bar.querySelectorAll(".pk-f").forEach((x) => x.classList.toggle("active", x.dataset.f === k)); render(); });
      bar.appendChild(b);
    });
    if (domains.length > 1) {
      const sel = this._el("select", { class: "ov-select pk-dom" });
      sel.appendChild(this._el("option", { text: this._t("pk_all_domains"), attrs: { value: "" } }));
      domains.forEach((d) => sel.appendChild(this._el("option", { text: d, attrs: { value: d } })));
      sel.addEventListener("change", () => { domain = sel.value; render(); });
      bar.appendChild(sel);
    }

    const emit = () => changeCbs.forEach((cb) => { try { cb(); } catch (e) {} });
    const matches = () => {
      const q = (multi ? input.value : (panel.hidden ? "" : input.value)).trim().toLowerCase();
      return items.filter((x) =>
        this._pkMatchFilter(x, filter) &&
        (!domain || String(x.id).split(/[.:]/)[0] === domain) &&
        (!q || x.id.toLowerCase().includes(q) || String(x.name || "").toLowerCase().includes(q)));
    };
    // Kopfzeile der Auswahl: Anzahl · Suche in der Auswahl (Liste) · Ansicht Liste/Kacheln · Alle abwählen.
    const byId = new Map(items.map((it) => [it.id, it]));
    let listView = false;
    try { listView = window.localStorage.getItem(LS_PK_VIEW) === "list"; } catch (e) {}
    let selFilter = "";
    const headInfo = this._el("span", { class: "pk-head-info muted small" });
    const selSearch = this._el("input", { class: "pk-sel-search", attrs: { type: "text", placeholder: this._t("pk_sel_search"), spellcheck: "false", autocomplete: "off" } });
    selSearch.addEventListener("input", () => { selFilter = selSearch.value.trim().toLowerCase(); renderChips(); });
    const viewBtn = this._el("button", { class: "pk-view", attrs: { type: "button" } });
    viewBtn.addEventListener("click", (e) => {
      e.preventDefault();
      listView = !listView;
      try { window.localStorage.setItem(LS_PK_VIEW, listView ? "list" : "chips"); } catch (err) {}
      renderChips();
    });
    const clr = this._el("button", { class: "pk-clear", attrs: { type: "button" } });
    // Vorauswahl mit einem Klick leeren (z. B. alle vorgeschlagenen Einträge abwählen).
    clr.addEventListener("click", (e) => { e.preventDefault(); selected.clear(); renderChips(); if (!panel.hidden) render(); emit(); });
    const head = this._el("div", { class: "pk-head" }, [headInfo, selSearch, viewBtn, clr]);
    root.append(...[multi ? head : null, multi ? chips : null, field, panel].filter(Boolean));
    const renderChips = () => {
      const st = (this._hass && this._hass.states) || {};
      headInfo.textContent = selected.size ? this._ti("pk_sel_n", { n: this._fmtInt(selected.size) }) : this._t("pk_none_sel");
      viewBtn.textContent = listView ? this._t("pk_view_chips") : this._t("pk_view_list");
      viewBtn.hidden = !selected.size;
      clr.hidden = !selected.size;
      clr.textContent = this._ti("pk_clear_all", { n: selected.size });
      selSearch.hidden = !listView || selected.size < 8;
      chips.className = "pk-chips" + (listView ? " list" : "");
      chips.replaceChildren();
      Array.from(selected).forEach((id) => {
        const item = byId.get(id);
        const x = this._el("button", { class: "pk-x", text: "×", attrs: { type: "button", title: this._t("pk_remove") } });
        x.addEventListener("click", (e) => { e.preventDefault(); selected.delete(id); renderChips(); render(); emit(); });
        if (listView) {
          const name = (item && item.name) || (st[id] && st[id].attributes && st[id].attributes.friendly_name) || "";
          if (selFilter && !(`${id} ${name}`.toLowerCase().includes(selFilter))) return;
          const note = (item && item.note) || (st[id] ? String(st[id].state) : "");
          chips.appendChild(this._el("div", { class: "pk-lrow" }, [
            this._el("div", { class: "pk-lmain" }, [
              this._el("span", { class: "pk-lname", text: name ? String(name) : id }),
              name ? this._el("span", { class: "pk-lid mono", text: id }) : null,
            ]),
            note ? this._el("span", { class: "pk-lnote", text: note }) : null,
            x,
          ]));
          return;
        }
        const label = opts.chipName && item && item.name ? String(item.name) : id;
        chips.appendChild(this._el("span", { class: "pk-chip" + (opts.chipName && item ? "" : " mono"), attrs: { title: id } }, [this._el("span", { text: label }), x]));
      });
      if (listView && selected.size && !chips.children.length) chips.appendChild(this._el("div", { class: "pk-empty muted", text: this._t("pk_nothing") }));
    };
    const badge = (text, cls) => this._el("span", { class: "pk-badge " + (cls || ""), text });
    const render = () => {
      const all = matches();
      const shown = all.slice(0, 150);
      list.replaceChildren();
      if (!shown.length) {
        list.appendChild(this._el("div", { class: "pk-empty muted", text: this._t("pk_nothing") }));
      }
      shown.forEach((x) => {
        const isSel = multi ? selected.has(x.id) : input.value.trim() === x.id;
        const badges = [];
        if (x.external) badges.push(badge(this._t("pk_b_external"), ""));
        else if (!x.exists) badges.push(badge(this._t("pk_b_orphan"), "warn"));
        if (x.restored) badges.push(badge(this._t("pk_b_restored"), "warn"));
        if (x.disabled) badges.push(badge(this._t("pk_b_disabled"), ""));
        if (x.recorded === false) badges.push(badge(this._t("pk_b_norec"), ""));
        const counts = x.note ? x.note : (x.states || x.stats) ? `${this._fmtCompact(x.states)} ${this._t("pk_states")} · ${this._fmtCompact(x.stats)} ${this._t("pk_stats")}` : this._t("dlg_pv_none");
        const row = this._el("div", { class: "pk-row" + (isSel ? " sel" : ""), attrs: { role: "option", "aria-selected": String(isSel) } }, [
          multi ? this._el("span", { class: "pk-cb", text: isSel ? "☑" : "☐" }) : null,
          this._el("div", { class: "pk-main" }, [
            this._el("div", { class: "pk-id mono", text: x.id }),
            this._el("div", { class: "pk-sub muted" }, [
              x.name ? this._el("span", { text: String(x.name) }) : null,
              this._el("span", { text: counts }),
              ...badges,
            ]),
          ]),
        ]);
        row.addEventListener("mousedown", (e) => e.preventDefault()); // Fokus im Eingabefeld halten
        row.addEventListener("click", () => {
          if (multi) {
            if (selected.has(x.id)) selected.delete(x.id);
            else if (selected.size < (opts.limit || 200)) selected.add(x.id);
            renderChips();
            render();
          } else {
            input.value = x.id;
            panel.hidden = true;
          }
          emit();
        });
        list.appendChild(row);
      });
      foot.replaceChildren();
      foot.appendChild(this._el("span", { class: "muted small", text: this._ti("pk_count", { n: all.length, m: shown.length }) }));
      if (multi && all.length) {
        const lim = opts.limit || 200;
        const addAll = this._el("button", { class: "vb-btn small", text: all.length > lim ? this._ti("pk_add_lim", { n: lim, m: all.length }) : this._ti("pk_add_all", { n: all.length }), attrs: { type: "button" } });
        addAll.addEventListener("click", (e) => {
          e.preventDefault();
          for (const x of all) { if (selected.size >= (opts.limit || 200)) break; selected.add(x.id); }
          renderChips(); render(); emit();
        });
        const clear = this._el("button", { class: "vb-btn small", text: this._t("f_clear_sel"), attrs: { type: "button" } });
        clear.addEventListener("click", (e) => { e.preventDefault(); selected.clear(); renderChips(); render(); emit(); });
        foot.append(addAll, clear);
      }
    };
    const open = () => { panel.hidden = false; render(); };
    input.addEventListener("focus", open);
    input.addEventListener("click", open);
    input.addEventListener("input", () => { panel.hidden = false; render(); if (!multi) emit(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const v = input.value.trim();
        const first = matches()[0];
        if (multi) {
          if (/^[a-z0-9_]+[.:][a-z0-9_]+$/.test(v) && (opts.allowFree || items.some((x) => x.id === v))) { selected.add(v); input.value = ""; }
          else if (first) selected.add(first.id);
          renderChips(); render(); emit();
        } else if (first && !items.some((x) => x.id === v)) {
          input.value = first.id; panel.hidden = true; emit();
        } else { panel.hidden = true; emit(); }
      } else if (e.key === "Escape" && !panel.hidden && !opts.pinned) {
        e.stopPropagation();
        panel.hidden = true;
      }
    });
    caret.addEventListener("click", (e) => { e.preventDefault(); if (panel.hidden) { input.focus(); open(); } else if (!opts.pinned) panel.hidden = true; });
    input.addEventListener("blur", () => setTimeout(() => { if (!opts.pinned && !root.contains(this.shadowRoot.activeElement)) panel.hidden = true; }, 150));
    renderChips();
    // pinned: Liste sofort sichtbar und bleibt offen (z. B. „Nicht verfügbare Entitäten“).
    if (opts.pinned) { root.classList.add("pinned"); open(); }
    return {
      node: root,
      values: () => (multi ? Array.from(selected) : [input.value.trim()].filter(Boolean)),
      onChange: (cb) => changeCbs.push(cb),
      remove: (id) => { if (selected.delete(id)) { renderChips(); emit(); } },
      focus: () => input.focus(),
      // Eingetippte, noch nicht übernommene ID übernehmen (Mehrfachauswahl).
      commitPending: () => {
        const v = input.value.trim();
        if (!multi || !v) return false;
        if (/^[a-z0-9_]+[.:][a-z0-9_]+$/.test(v) && (opts.allowFree || items.some((x) => x.id === v))) {
          selected.add(v); input.value = ""; renderChips(); emit(); return true;
        }
        return false;
      },
    };
  }

  _pkMatchFilter(x, f) {
    if (f === "orphan") return !x.exists && !x.external;
    if (f === "restored") return !!x.restored;
    if (f === "stats") return (x.stats || 0) > 0;
    if (f === "norec") return x.recorded === false;
    return true;
  }

  async _dbDialog(kind, pre) {
    const body = this._el("div", { class: "dlg" });
    const intro = { replace: "dlg_replace_intro", rename: "dlg_rename_intro", purge: "dlg_purge_intro", registry: "dlg_reg_intro" }[kind];
    body.appendChild(this._el("p", { class: "dlg-intro", text: this._t(intro) }));
    const loading = this._el("div", { class: "muted small", text: this._t("pk_loading") });
    body.appendChild(loading);
    const status = this._el("div", { class: "dlg-status" });
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("dlg_run") });
    run.disabled = true;
    cancel.addEventListener("click", () => this._closeModal());
    const title = { replace: "dlg_replace_title", rename: "dlg_rename_title", purge: "dlg_purge_title", registry: "dlg_reg_title" }[kind];
    this._openModal(this._t(title), body, [cancel, run]);

    const dbList = await this._loadDbList(!!pre.reload);
    loading.remove();
    let oldPk, newPk, newIn, idsPk, removeOld, purgeNew, force, scopeStates, scopeShort, scopeStats, keepSel, purgeData;
    const field = (label, node) => this._el("div", { class: "dlg-field" }, [this._el("span", { text: label }), node]);
    if (kind === "replace") {
      oldPk = this._picker({ items: this._pickerItems("db", dbList), preset: pre.old ? [pre.old] : [], placeholder: this._t("pk_ph_old") });
      newPk = this._picker({ items: this._pickerItems("entities", dbList), preset: pre.new ? [pre.new] : [], placeholder: this._t("pk_ph_new") });
      body.append(field(this._t("dlg_old"), oldPk.node), field(this._t("dlg_new"), newPk.node));
      removeOld = this._check(this._t("dlg_remove_old"), true);
      purgeNew = this._check(this._t("dlg_purge_new"), true);
      force = this._check(this._t("dlg_force"), false);
      body.append(removeOld.node, purgeNew.node, force.node, this._el("div", { class: "hint-line", text: this._t("dlg_replace_note") }));
    } else if (kind === "rename") {
      const items = this._pickerItems("db", dbList);
      const ids = new Set(items.map((x) => x.id));
      this._pickerItems("entities", dbList).forEach((x) => { if (!ids.has(x.id)) items.push(x); });
      oldPk = this._picker({ items, preset: pre.old ? [pre.old] : [], placeholder: this._t("pk_ph_old") });
      newIn = this._el("input", { class: "fd-note mono", attrs: { type: "text", value: pre.new || "", placeholder: "sensor.…", spellcheck: "false", autocomplete: "off" } });
      body.append(field(this._t("dlg_from"), oldPk.node), field(this._t("dlg_to"), newIn));
      oldPk.onChange(() => { if (!newIn.value) { const v = oldPk.values()[0] || ""; newIn.value = v; } });
    } else if (kind === "purge") {
      idsPk = this._picker({ multi: true, items: this._pickerItems("db", dbList), preset: pre.ids || [], allowFree: true, placeholder: this._t("pk_search") });
      body.append(field(this._t("dlg_ids_pick"), idsPk.node));
      // Standard: Verlauf + Kurzzeitstatistik; Langzeitstatistik nur bewusst (z. B. Energie-Dashboard).
      const scopes = pre.scopes || ["states", "statistics_short"];
      scopeStates = this._check(this._t("dlg_scope_states"), scopes.includes("states"), this._t("dlg_scope_states_h"));
      scopeShort = this._check(this._t("dlg_scope_short"), scopes.includes("statistics_short"), this._t("dlg_scope_short_h"));
      scopeStats = this._check(this._t("dlg_scope_long"), scopes.includes("statistics_long"), this._t("dlg_scope_long_h"));
      const longWarn = this._el("div", { class: "dlg-warn", text: this._t("w_long") });
      longWarn.hidden = !scopeStats.cb.checked;
      scopeStats.cb.addEventListener("change", () => { longWarn.hidden = !scopeStats.cb.checked; });
      keepSel = this._el("select", { class: "ov-select" });
      [[0, "dlg_keep_all"], [7, ""], [30, ""], [90, ""], [365, ""]].forEach(([n, key]) =>
        keepSel.appendChild(this._el("option", { text: key ? this._t(key) : this._ti("dlg_keep_n", { n }), attrs: { value: String(n) } })));
      body.append(this._el("div", { class: "dlg-sub", text: this._t("dlg_scope_title") }), scopeStates.node, scopeShort.node, scopeStats.node, longWarn, field(this._t("dlg_keep"), keepSel));
    } else {
      idsPk = this._picker({ multi: true, items: this._pickerItems("restored", dbList), preset: pre.ids || [], placeholder: this._t("pk_search") });
      body.append(field(this._t("dlg_reg_pick"), idsPk.node));
      purgeData = this._check(this._t("dlg_reg_purge"), false);
      body.append(purgeData.node, this._el("div", { class: "hint-line", text: this._t("dlg_reg_note") }));
    }
    const preview = this._el("div", { class: "dlg-preview" });
    const warns = this._el("div", { class: "dlg-warns" });
    body.append(preview, warns);
    const backupSlot = this._el("div", {});
    const nsSlot = this._el("div", {});
    body.append(backupSlot, nsSlot);
    const confirm = this._confirmCheck(this._t("dlg_confirm"));
    body.append(confirm.node, status);
    let backup = this._backupChooser(null, kind === "registry");
    backupSlot.appendChild(backup);
    const setBackup = (info) => {
      const choice = backup.value();
      backup.remove();
      backup = this._backupChooser(info, kind === "registry");
      // Bisherige Wahl beibehalten – außer der Platz reicht nur noch mit „Kopie ersetzen“.
      const sp = this._spaceState(info);
      if (!(choice === "db_copy" && sp && !sp.fitsNew)) backup.setValue(choice);
      backupSlot.appendChild(backup);
    };
    const backupApi = {
      get: () => backup,
      refresh: async () => {
        const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
        if (info && !info.error) setBackup(info);
      },
    };

    const ids = () => {
      if (kind === "purge" || kind === "registry") return idsPk.values();
      return [oldPk.values()[0], kind === "replace" ? newPk.values()[0] : newIn.value.trim()].filter(Boolean);
    };
    const refreshRun = () => { run.disabled = !confirm.cb.checked || !ids().length || this._modalBusy || (kind !== "purge" && kind !== "registry" && ids().length < 2); };
    confirm.cb.addEventListener("change", refreshRun);
    [oldPk, newPk, idsPk].forEach((pk) => pk && pk.onChange(refreshRun));
    if (newIn) newIn.addEventListener("input", refreshRun);

    let pvSeq = 0;
    let lastInfo = null;
    // Geschätzter Platz: Datenbankgröße ÷ alle Zeilen = grober Durchschnitt je Zeile.
    const estimate = () => {
      if (kind !== "purge" || !lastInfo) return null;
      const db = (this._data && this._data.data && this._data.data.database) || {};
      const rows = (db.states_total || 0) + (db.statistics_long_total || 0) + (db.statistics_short_total || 0);
      const size = lastInfo.info.space && lastInfo.info.space.db_size;
      if (!rows || !size) return null;
      return { bpr: size / rows, states: scopeStates.cb.checked, short: scopeShort.cb.checked, long: scopeStats.cb.checked,
        partial: parseInt(keepSel.value, 10) > 0 };
    };
    const renderTable = () => {
      if (!lastInfo) return;
      const est = estimate();
      const old = preview.querySelector(".pv-loading");
      preview.replaceChildren();
      if (old) preview.appendChild(old);
      // Beim Löschen: Datenleichen lassen sich hier direkt als gewollt markieren (fallen dann aus der Auswahl).
      const onOk = kind === "purge" ? async (id, btn) => {
        const r = await this._orphanOk([id], true, btn);
        if (r && !r.error) idsPk.remove(id);
      } : null;
      preview.appendChild(this._previewTable(lastInfo.info, lastInfo.list, est, onOk));
      if (onOk && lastInfo.list.some((id) => { const x = lastInfo.info.ids[id] || {}; return !x.state && !x.registry; })) {
        preview.appendChild(this._el("div", { class: "hint-line", text: this._t("dbo_pv_hint") }));
      }
      if (est) {
        const total = lastInfo.list.reduce((a, id) => a + this._estRows(lastInfo.info.ids[id], est) * est.bpr, 0);
        preview.appendChild(this._el("div", { class: "hint-line pv-est" }, this._tiNodes(est.partial ? "pv_est_sum_max" : "pv_est_sum", { s: this._fmtBytes(total) }, "s")));
      }
    };
    if (kind === "purge") [scopeStates, scopeShort, scopeStats].forEach((x) => x.cb.addEventListener("change", renderTable));
    if (kind === "purge") keepSel.addEventListener("change", renderTable);
    const loadPreview = async () => {
      const list = ids().slice(0, 50);
      const seq = ++pvSeq;
      if (!list.length) {
        preview.replaceChildren(this._el("div", { class: "hint-line", text: this._t("pv_empty") }));
        warns.replaceChildren();
        return;
      }
      // Bisherige Tabelle stehen lassen (abgedunkelt), bis die neuen Daten da sind – kein Flackern.
      preview.classList.add("loading");
      const spin = this._el("div", { class: "pv-loading" }, [
        this._el("span", { text: this._t("pv_loading") }),
        this._el("span", { class: "muted small", text: (this._job && this._job.status === "running") ? this._t("pv_busy") : this._t("pv_slow") }),
      ]);
      const old = preview.querySelector(".pv-loading");
      if (old) old.remove();
      preview.prepend(spin);
      const info = await this._ws({ type: "ha_percyta/db_info", ids: list });
      if (seq !== pvSeq || !preview.isConnected) return; // neuere Anfrage läuft bereits
      preview.classList.remove("loading");
      preview.replaceChildren();
      warns.replaceChildren();
      if (!info || info.error) { lastInfo = null; preview.appendChild(this._el("div", { class: "dlg-warn", text: this._errText(info || {}) })); return; }
      lastInfo = { info, list };
      renderTable();
      setBackup(info);
      const w = (t) => warns.appendChild(this._el("div", { class: "dlg-warn", text: t }));
      if (kind === "replace" || kind === "rename") {
        const [o, n] = list;
        const oi = info.ids[o] || {};
        const ni = (n && info.ids[n]) || {};
        if (o && n && o.split(".")[0] !== n.split(".")[0]) w(this._t("w_same_domain"));
        if (kind === "replace") {
          if (!(oi.states || oi.stats_long || oi.stats_short || oi.in_states_meta || oi.in_statistics_meta)) w(this._t("w_old_nodata"));
          if (oi.state && !oi.state.restored && !["unavailable", "unknown"].includes(oi.state.state)) w(this._ti("w_old_active", { s: oi.state.state }));
          if (oi.stats_unit != null && ni.state && (ni.state.unit || null) !== (oi.stats_unit || null)) w(this._ti("w_unit", { a: oi.stats_unit || "—", b: ni.state.unit || "—" }));
          if ((oi.stats_long || oi.stats_short) && ni.state && !ni.state.state_class) w(this._t("w_no_state_class"));
        } else if (ni.in_states_meta || ni.in_statistics_meta) {
          w(this._t("w_target_data"));
        }
      }
      if (kind === "purge") {
        const live = list.filter((i) => info.ids[i] && info.ids[i].state && !info.ids[i].state.restored);
        if (live.length) w(this._ti("w_purge_live", { n: live.length }));
      }
    };
    if (kind !== "registry") {
      [oldPk, newPk, idsPk].forEach((pk) => pk && pk.onChange(() => { clearTimeout(this._pvTimer); this._pvTimer = setTimeout(loadPreview, 700); }));
      if (ids().length) loadPreview();
      else backupApi.refresh();
    } else {
      backupApi.refresh();
    }

    run.addEventListener("click", async () => {
      [oldPk, newPk, idsPk].forEach((pk) => pk && pk.commitPending && pk.commitPending());
      const msg = { confirm: true, backup: backup.value() };
      if (kind === "replace") Object.assign(msg, { type: "ha_percyta/db_replace", old: oldPk.values()[0], new: newPk.values()[0], remove_old: removeOld.cb.checked, purge_new: purgeNew.cb.checked, force: force.cb.checked });
      else if (kind === "rename") Object.assign(msg, { type: "ha_percyta/db_rename", old: oldPk.values()[0], new: newIn.value.trim() });
      else if (kind === "registry") Object.assign(msg, { type: "ha_percyta/registry_remove", ids: ids().slice(0, 200), purge_data: purgeData.cb.checked });
      else {
        const scopes = [];
        if (scopeStates.cb.checked) scopes.push("states");
        if (scopeShort.cb.checked) scopes.push("statistics_short");
        if (scopeStats.cb.checked) scopes.push("statistics_long");
        Object.assign(msg, { type: "ha_percyta/db_purge", ids: ids().slice(0, 200), scopes, keep_days: parseInt(keepSel.value, 10) || 0 });
        if (!scopes.length) { status.textContent = this._t("dlg_error") + this._t("e_no_scope"); return; }
      }
      nsSlot.replaceChildren();
      await this._runModalAction(msg, { run, cancel, status }, async () => {
        if (kind === "purge") (this._orphanSel || new Set()).clear();
        this._dbList = null;
        // Nach dem Auftrag: Bestätigung zurücksetzen, Vorschau wieder möglich und aktualisiert.
        confirm.cb.checked = false;
        refreshRun();
        if (kind !== "registry") loadPreview();
        else backupApi.refresh();
        this._refreshSoon();
      }, (err) => {
        refreshRun();
        if (err && err.error === "no_space") this._noSpaceHelp(nsSlot, err, backupApi);
      });
    });
  }

  // Führt eine Aktion aus dem Dialog aus (Sperren, Status, Fehlertext).
  async _runModalAction(msg, ui, onOk, onErr) {
    if (JOB_TYPES.has(msg.type)) return this._startJob(msg, ui, onOk, onErr);
    this._modalBusy = true;
    [ui.run, ui.alt, ui.cancel].forEach((b) => { if (b) b.disabled = true; });
    ui.status.className = "dlg-status busy";
    ui.status.textContent = this._t("dlg_running");
    const res = await this._ws(msg);
    this._modalBusy = false;
    if (ui.cancel) { ui.cancel.disabled = false; ui.cancel.textContent = this._t("dlg_close"); }
    if (res && res.error) {
      ui.status.className = "dlg-status err";
      const extra = res.params && res.params.ids && res.params.ids.length ? ": " + res.params.ids.join(", ") : "";
      ui.status.textContent = this._t("dlg_error") + this._errText(res) + extra;
      if (ui.alt) ui.alt.disabled = false;
      if (onErr) onErr(res);
      return null;
    }
    ui.status.className = "dlg-status ok";
    ui.status.textContent = (res && res.done === false) ? this._t("dlg_done_bg") : this._t("dlg_done");
    if (onOk) await onOk(res);
    return res;
  }

  // Ganze Datenbank aufräumen (recorder.purge) und optional verkleinern.
  _cleanupDialog(opts = {}) {
    const intro = this._el("p", { class: "dlg-intro", text: this._t("cl_intro") });
    const body = this._el("div", { class: "dlg" });
    // Modus: nur verkleinern (nach dem Löschen von Entitäten) oder alte Daten nach Zeitraum löschen.
    const rname = "cl-mode-" + Math.random().toString(36).slice(2);
    const radio = (val, label, hint) => {
      const r = this._el("input", { attrs: { type: "radio", name: rname, value: val } });
      r.checked = (opts.mode || "repack") === val;
      return { r, node: this._el("label", { class: "dlg-check" }, [r, this._el("span", {}, [this._el("span", { text: label }), this._el("span", { class: "dlg-check-h", text: hint })])]) };
    };
    const mRepack = radio("repack", this._t("cl_mode_repack"), this._t("cl_mode_repack_h"));
    const mPurge = radio("purge", this._t("cl_mode_purge"), this._t("cl_mode_purge_h"));
    const sizeLine = this._el("div", { class: "muted small" });
    const repackNote = this._el("div", { class: "hint-line", text: this._t("cl_repack_note") + " " + this._t("cl_wait_note") });
    // Nur Entitäten, die in HA Percyta entfernt wurden – Auswahl und Datenarten bestimmt der Nutzer.
    const orphBox = this._el("div", { class: "cl-orph" }, [this._el("div", { class: "muted small", text: this._t("pv_loading") })]);
    let pendPk = null;
    const sState = this._check(this._t("dlg_scope_states"), true, this._t("dlg_scope_states_h"));
    const sShort = this._check(this._t("dlg_scope_short"), true, this._t("dlg_scope_short_h"));
    const sLong = this._check(this._t("dlg_scope_long"), false, this._t("dlg_scope_long_h"));
    this._ws({ type: "ha_percyta/pending_cleanup" }).then((res) => {
      const list = (res && !res.error && res.items) || [];
      orphBox.replaceChildren();
      if (!list.length) {
        orphBox.appendChild(this._el("div", { class: "muted small", text: this._t("cl_orph_none") }));
        return;
      }
      const items = list.map((x) => ({ id: x.id, name: x.id, exists: false, note: [
        x.states ? this._ti("jl_p_states", { n: this._fmtInt(x.states) }) : null,
        x.stats_short ? this._ti("jl_p_short", { n: this._fmtInt(x.stats_short) }) : null,
        x.stats_long ? this._ti("jl_p_long", { n: this._fmtInt(x.stats_long) }) : null,
      ].filter(Boolean).join(" · ") }));
      pendPk = this._picker({ multi: true, items, preset: items.map((i) => i.id), placeholder: this._t("pk_search") });
      orphBox.append(
        this._el("div", { class: "dlg-sub", text: this._t("cl_orph") }),
        this._el("div", { class: "muted small", style: "margin-bottom:6px;line-height:1.45", text: this._t("cl_orph_h") }),
        pendPk.node,
        this._el("div", { class: "dlg-sub", text: this._t("cl_pend_scopes") }),
        sState.node, sShort.node, sLong.node,
      );
    });
    body.append(this._el("div", { class: "dlg-sub", text: this._t("cl_mode") }), this._el("div", { class: "cl-mode" }, [mRepack.node, orphBox, mPurge.node]), sizeLine);
    const purgeBox = this._el("div", {}, [intro]);
    const days = this._el("select", { class: "ov-select" });
    [3, 7, 10, 14, 30, 60, 90, 180, 365].forEach((n) => {
      const o = this._el("option", { text: this._ti("dlg_keep_n", { n }), attrs: { value: String(n) } });
      if (n === 10) o.setAttribute("selected", "");
      days.appendChild(o);
    });
    const repack = this._check(this._t("cl_repack"), false);
    const pv = this._el("div", { class: "dlg-preview cl-preview" });
    purgeBox.append(this._el("div", { class: "dlg-field" }, [this._el("span", { text: this._t("cl_days") }), days]), pv, repack.node,
      this._el("div", { class: "hint-line", text: this._t("cl_note") }));
    body.append(purgeBox, repackNote);
    // Vorschau: was mit der gewählten Zeit gelöscht würde (Zeilen, betroffene Entitäten, Platz ca.).
    let pvSeq = 0;
    const loadPv = async () => {
      const seq = ++pvSeq;
      pv.classList.add("loading");
      const old = pv.querySelector(".pv-loading");
      if (old) old.remove();
      pv.prepend(this._el("div", { class: "pv-loading" }, [this._el("span", { text: this._t("pv_loading") }), this._el("span", { class: "muted small", text: this._t("pv_slow") })]));
      const res = await this._ws({ type: "ha_percyta/db_cleanup_preview", keep_days: parseInt(days.value, 10) });
      if (seq !== pvSeq || !pv.isConnected) return;
      pv.classList.remove("loading");
      pv.replaceChildren(this._cleanupPreview(res));
    };
    days.addEventListener("change", loadPv);
    let pvLoaded = false;
    const isRepack = () => mRepack.r.checked;
    const applyMode = () => {
      purgeBox.hidden = isRepack();
      orphBox.hidden = !isRepack();
      repackNote.hidden = !isRepack() && !repack.cb.checked;
      // Die Vorschau lädt erst, wenn wirklich nach Zeitraum gelöscht werden soll.
      if (!isRepack() && !pvLoaded) { pvLoaded = true; loadPv(); }
    };
    [mRepack.r, mPurge.r].forEach((r) => r.addEventListener("change", applyMode));
    repack.cb.addEventListener("change", applyMode);
    applyMode();
    const backupSlot = this._el("div", {});
    const nsSlot = this._el("div", {});
    let backup = this._backupChooser(null);
    backupSlot.appendChild(backup);
    const confirm = this._confirmCheck(this._t("dlg_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    body.append(backupSlot, nsSlot, confirm.node, status);
    const backupApi = {
      get: () => backup,
      refresh: async () => {
        const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
        if (!info || info.error) return;
        const choice = backup.value();
        const sp = this._spaceState(info);
        backup.remove();
        backup = this._backupChooser(info);
        if (!(choice === "db_copy" && sp && !sp.fitsNew)) backup.setValue(choice);
        backupSlot.appendChild(backup);
      },
    };
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("dlg_run") });
    run.disabled = true;
    cancel.addEventListener("click", () => this._closeModal());
    confirm.cb.addEventListener("change", () => { run.disabled = !confirm.cb.checked || this._modalBusy; });
    this._openModal(this._t("cl_title"), body, [cancel, run]);
    backupApi.refresh();
    this._ws({ type: "ha_percyta/db_info", ids: [] }).then((info) => {
      const size = info && info.space && info.space.db_size;
      sizeLine.textContent = size ? this._ti("cl_db_size", { s: this._fmtBytes(size) }) : "";
    });
    run.addEventListener("click", () => {
      nsSlot.replaceChildren();
      this._runModalAction(
        // „Nur verkleinern“ = Zeitgrenze 10 Jahre + Verkleinern: so alt ist nichts, es wird nichts nach Alter gelöscht.
        Object.assign({ type: "ha_percyta/db_cleanup", keep_days: isRepack() ? 3650 : parseInt(days.value, 10), repack: isRepack() || repack.cb.checked,
          backup: backup.value(), confirm: true }, (() => {
          if (!isRepack() || !pendPk) return {};
          const ids = pendPk.values();
          const scopes = [[sState, "states"], [sShort, "statistics_short"], [sLong, "statistics_long"]].filter(([c]) => c.cb.checked).map(([, k]) => k);
          return ids.length && scopes.length ? { purge_ids: ids, purge_scopes: scopes } : {};
        })()),
        { run, cancel, status }, async () => { this._dbList = null; confirm.cb.checked = false; this._refreshSoon(); },
        (err) => {
          run.disabled = !confirm.cb.checked;
          if (err && err.error === "no_space") this._noSpaceHelp(nsSlot, err, backupApi);
        });
    });
  }

  _cleanupPreview(r) {
    if (!r || r.error) return this._el("div", { class: "dlg-warn", text: this._errText(r || {}) });
    const pct = (a, b) => (b ? ` (${((a * 100) / b).toLocaleString(this._lang(), { maximumFractionDigits: 1 })} %)` : "");
    const rowsAll = (r.states_total || 0) + (r.events_total || 0) + (r.stats_short_total || 0) + (r.stats_long_total || 0);
    const del = (r.states || 0) + (r.events || 0) + (r.stats_short || 0);
    const est = r.db_size && rowsAll ? (del * r.db_size) / rowsAll : null;
    const line = (label, a, b, keep) => this._el("div", { class: "clp-row" + (keep ? " keep" : "") }, [
      this._el("span", { text: label }),
      this._el("b", { text: keep ? this._t("clp_kept") : `${this._fmtInt(a)} / ${this._fmtInt(b)}${pct(a, b)}` }),
    ]);
    const box = this._el("div", { class: "clp" }, [
      this._el("div", { class: "dlg-sub", text: this._ti("clp_title", { d: this._fmtDateTime(r.before) }) }),
      line(this._t("clp_states"), r.states, r.states_total),
      line(this._t("clp_events"), r.events, r.events_total),
      line(this._t("clp_short"), r.stats_short, r.stats_short_total),
      line(this._t("clp_long"), 0, r.stats_long_total, true),
      this._el("div", { class: "clp-sum" }, [
        this._el("b", { text: del ? this._ti("clp_sum", { n: this._fmtInt(del) }) : this._t("clp_nothing") }),
        est ? this._el("span", { class: "muted" }, [document.createTextNode(" · "), ...this._tiNodes("clp_est", { s: this._fmtBytes(est) }, "s")]) : null,
      ]),
      r.oldest ? this._el("div", { class: "muted small", text: this._ti("clp_oldest", { d: this._fmtDateTime(r.oldest) }) }) : null,
    ]);
    if ((r.top || []).length && r.states) {
      box.appendChild(this._el("div", { class: "dlg-sub", text: this._t("clp_top") }));
      box.appendChild(this._el("div", { class: "clp-top" }, r.top.map((t) => this._el("div", { class: "clp-row" }, [
        this._el("span", { class: "mono", text: t.id }), this._el("span", { class: "muted", text: this._ti("clp_rows", { n: this._fmtInt(t.rows) }) }),
      ]))));
    }
    box.appendChild(this._el("div", { class: "muted small", style: "margin-top:6px;line-height:1.45", text: this._t("clp_note") }));
    return box;
  }

  // Zugriffstoken widerrufen (mit Bestätigung).
  _revokeDialog(token) {
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t("tk_what"), [this._t("tk_w1"), this._t("tk_w2"), this._t("tk_w3"), this._t("tk_w4")]),
      this._el("p", { class: "dlg-intro", text: this._ti("tk_intro", { u: token.user || "?", c: token.client_name || "—" }) }),
      this._el("div", { class: "dlg-warn", text: this._t("tk_warn") }),
    ]);
    const confirm = this._confirmCheck(this._t("tk_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    body.append(confirm.node, status);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("tk_revoke") });
    run.disabled = true;
    cancel.addEventListener("click", () => this._closeModal());
    confirm.cb.addEventListener("change", () => { run.disabled = !confirm.cb.checked || this._modalBusy; });
    this._openModal(this._t("tk_title"), body, [cancel, run]);
    run.addEventListener("click", () => this._runModalAction(
      { type: "ha_percyta/token_revoke", token_id: token.id, confirm: true },
      { run, cancel, status }, async () => { run.disabled = true; this._refreshSoon(); }));
  }

  // Automation ein-/ausschalten bzw. testweise auslösen (offizielle HA-Dienste).
  // „Jetzt testen“: auslösen (ohne Bedingungen) und das Ergebnis des Laufs anzeigen.
  async _testAutomation(btn, entityId) {
    this._testResults = this._testResults || {};
    if (this._testResults[entityId] && this._testResults[entityId].pending) return;
    btn.disabled = true;
    btn.textContent = this._t("au_testing");
    this._testResults[entityId] = { pending: true, at: Date.now() };
    this._showTestResult(entityId);
    let res = await this._ws({ type: "ha_percyta/automation_test", entity_id: entityId });
    if (!res) res = { error: "action_failed" };
    this._testResults[entityId] = { res, at: Date.now() };
    // Der Button kann durch ein Neuzeichnen ersetzt worden sein → den aktuellen suchen.
    this.shadowRoot.querySelectorAll(".fd-hero-acts .vb-btn").forEach((b) => {
      if (b.textContent === this._t("au_testing")) { b.disabled = false; b.textContent = this._t("au_retest"); }
    });
    btn.disabled = false;
    btn.textContent = this._t("au_retest");
    this._showTestResult(entityId);
    if (res.outcome === "ok") this._refreshSoon(true); // Befund neu prüfen
  }

  _showTestResult(entityId) {
    this.shadowRoot.querySelectorAll(".at-slot").forEach((slot) => {
      if (slot.dataset.ref === entityId) slot.replaceChildren(this._testResultCard(entityId) || "");
    });
  }

  _testResultCard(entityId) {
    const entry = this._testResults && this._testResults[entityId];
    if (!entry || Date.now() - entry.at > 30 * 60000) return null;
    const card = (kind, icon, title, lines, link) => {
      const body = this._el("div", { class: "at-body" }, [
        this._el("div", { class: "at-title", text: title }),
        ...lines.filter(Boolean).map((l) => this._el("div", { class: l.cls || "at-line", text: l.text || l })),
      ]);
      const kids = [this._el("div", { class: "at-ico", text: icon }), body];
      if (link) kids.push(this._linkBtn(this._t("at_open") + " ↗", link, "vb-btn at-open"));
      return this._el("div", { class: "at-card at-" + kind, attrs: { role: "status", "aria-live": "polite" } }, kids);
    };
    if (entry.pending) return card("wait", "", this._t("at_wait_t"), [this._t("at_wait")]);
    const r = entry.res || {};
    const when = { cls: "at-meta", text: this._ti("at_at", { t: new Date(entry.at).toLocaleTimeString() }) };
    if (r.error && !r.outcome) return card("error", "⚠️", this._t("at_failed_t"), [this._errText(r), when]);
    const n = r.waited || 30;
    const dur = r.duration != null ? this._ti("at_dur", { t: r.duration < 60 ? `${String(r.duration).replace(".", this._lang() === "de" ? "," : ".")} s` : this._fmtDur(r.duration) }) : "";
    switch (r.outcome) {
      case "ok":
        return card("ok", "✅", this._t("at_ok_t"), [this._ti("at_ok", { d: dur }), this._t("at_ok_scan"), when], r.link);
      case "error":
        return card("error", "❌", this._t(r.stage === "trigger" ? "at_trigger_t" : "at_error_t"), [
          { cls: "at-err", text: r.error || r.execution || "error" },
          r.last_step ? this._ti("at_error_step", { s: r.last_step }) : null, when], r.link);
      case "skipped":
        return card("warn", "⏭️", this._t("at_skipped_t"), [this._ti("at_skipped", { x: r.execution }), when], r.link);
      case "stopped":
        return card("warn", "⏹️", this._t("at_stopped_t"), [this._ti("at_stopped", { x: r.execution }), when], r.link);
      case "running":
        return card("warn", "⏳", this._t("at_running_t"), [this._ti("at_running", { n }), when], r.link);
      case "no_run":
        return card("muted", "❔", this._t("at_no_run_t"), [this._ti("at_no_run", { n }), r.state === "off" ? this._t("at_off") : null, when], r.link);
      default:
        return card("muted", "▶", this._t("at_started_t"), [this._t("at_started"), when], r.link);
    }
  }

  _autoIsOff(ref) {
    const s = ref && this._hass && this._hass.states && this._hass.states[ref];
    return !!s && s.state === "off";
  }

  // Ein-/Ausschalten je nach aktuellem Zustand der Automation (live aus Home Assistant).
  _autoToggleBtn(ref) {
    const b = this._el("button", { class: "vb-btn au-toggle", attrs: { type: "button" } });
    const paint = () => {
      const off = this._autoIsOff(ref);
      b.textContent = this._t(off ? "au_turn_on" : "au_turn_off");
      b.title = this._t(off ? "au_on_t" : "au_off_t");
      b.classList.toggle("au-on", off);
    };
    paint();
    b.addEventListener("click", async () => {
      const off = this._autoIsOff(ref);
      b.disabled = true;
      b.classList.add("busy");
      let ok = true;
      try {
        await this._hass.callService("automation", off ? "turn_on" : "turn_off", { entity_id: ref });
        // Warten, bis Home Assistant den neuen Zustand meldet (max. 3 s).
        for (let i = 0; i < 15 && this._autoIsOff(ref) === off; i++) await new Promise((r) => setTimeout(r, 200));
      } catch (e) {
        ok = false;
      }
      b.disabled = false;
      b.classList.remove("busy");
      paint();
      b.classList.add(ok ? "flash-ok" : "flash-err");
      setTimeout(() => b.classList.remove("flash-ok", "flash-err"), 1100);
      const chip = this.shadowRoot.querySelector(".fd-badges .au-off-chip");
      if (chip) chip.hidden = !this._autoIsOff(ref);
      if (ok) this._refreshSoon(true); // Befunde (z. B. „Ausgeschaltete Automationen“) neu prüfen
    });
    return b;
  }

  async _automationAction(btn, service, entityId, data) {
    btn.disabled = true;
    try {
      await this._hass.callService("automation", service, Object.assign({ entity_id: entityId }, data || {}));
      btn.textContent = "✔ " + btn.textContent.replace(/^\S+\s*/, "");
      // Ein-/Ausschalten ändert Befunde und Pflegebedarf → neu scannen und anzeigen.
      if (service !== "trigger") this._refreshSoon(true);
    } catch (e) {
      btn.textContent = "⚠️";
      btn.disabled = false;
    }
  }

  async _backupDialog() {
    const body = this._el("div", { class: "dlg" }, [this._el("p", { class: "dlg-intro", text: this._t("bk_intro") })]);
    const listBox = this._el("div", {});
    const status = this._el("div", { class: "dlg-status" });
    const copyBtn = this._el("button", { class: "vb-btn", text: this._t("bk_make_copy") });
    const replBtn = this._el("button", { class: "vb-btn", text: this._t("bk_replace_btn"), attrs: { title: this._t("dlg_bk_replace") } });
    replBtn.hidden = true;
    const haBtn = this._el("button", { class: "vb-btn", text: this._t("bk_make_ha") });
    const spaceBox = this._el("div", {});
    const nsSlot = this._el("div", {});
    body.append(this._el("div", { class: "f-row" }, [copyBtn, replBtn, haBtn]), spaceBox, status, nsSlot, listBox);
    const close = this._el("button", { class: "vb-btn", text: this._t("dlg_close") });
    close.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("bk_title"), body, [close]);
    const load = async () => {
      const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
      listBox.replaceChildren();
      if (info.error) { listBox.appendChild(this._el("div", { class: "dlg-warn", text: this._errText(info) })); return; }
      copyBtn.disabled = !info.sqlite;
      haBtn.disabled = !(info.backup_services || []).length;
      const copies = info.copies || [];
      replBtn.hidden = !info.sqlite || !copies.length;
      replBtn.disabled = false;
      spaceBox.replaceChildren();
      const sp = info.sqlite ? this._spaceState(info) : null;
      if (sp) {
        spaceBox.appendChild(this._el("div", { class: "muted small bk-space", text: sp.text }));
        if (!sp.fitsNew) spaceBox.appendChild(this._el("div", { class: "dlg-warn", text: this._t(sp.fitsReplace && copies.length ? "ns_hint" : "bk_space_none") }));
      }
      if (!info.sqlite) listBox.appendChild(this._el("div", { class: "dlg-warn", text: this._ti("bk_not_sqlite", { e: info.engine || "?" }) }));
      const lb = this._leftoverBox(info.leftovers || [], load);
      if (lb) listBox.appendChild(lb);
      // Übrige Dateien im Ordner (nicht von Percyta) nur anzeigen – so ist der Ordner vollständig gespiegelt.
      const other = info.other_files || [];
      const otherBox = other.length ? this._el("div", { class: "bk-other" }, [
        this._el("div", { class: "dlg-sub", text: this._ti("bk_other_t", { n: other.length }) }),
        this._el("div", { class: "muted small", text: this._t("bk_other") }),
        ...other.map((x) => this._el("div", { class: "ns-row" }, [
          this._el("span", { class: "mono small", text: x.dir ? x.name + "/" : x.name }),
          this._el("span", { class: "muted small", text: `${this._fmtDateTime(x.created)}${x.size != null ? " · " + this._fmtBytes(x.size) : ""}` }),
        ])),
      ]) : null;
      if (!copies.length) {
        listBox.appendChild(this._el("div", { class: "empty", text: this._t(lb ? "bk_none_left" : "bk_none") }));
        if (otherBox) listBox.appendChild(otherBox);
        return;
      }
      const rows = copies.map((c) => {
        const del = this._el("button", { class: "vb-btn small", text: this._t("bk_delete") });
        del.addEventListener("click", async () => {
          del.disabled = true;
          const r = await this._ws({ type: "ha_percyta/db_backup_delete", name: c.name });
          if (r && r.error) status.textContent = this._t("dlg_error") + this._errText(r);
          load();
          this._loadCopies();
        });
        return [{ node: this._el("span", { class: "mono", text: c.name }) }, { text: this._fmtDateTime(c.created), sort: Date.parse(c.created) || 0 }, { text: this._fmtBytes(c.size), sort: c.size }, { node: del, nosrch: true }];
      });
      const saved = this._search;
      this._search = "";
      listBox.appendChild(this._table([this._t("th_name"), this._t("th_created"), this._t("th_size"), ""], rows, { memKey: "bk-list", cols: [{}, {}, {}, { nosort: true }] }));
      this._search = saved;
      if (otherBox) listBox.appendChild(otherBox);
    };
    const make = (kind) => {
      nsSlot.replaceChildren();
      replBtn.disabled = true;
      return this._startJob({ type: "ha_percyta/db_backup", kind },
        { run: copyBtn, alt: haBtn, cancel: close, status }, async () => { copyBtn.disabled = false; haBtn.disabled = false; load(); },
        (err) => {
          copyBtn.disabled = false; haBtn.disabled = false; replBtn.disabled = false;
          if (err && err.error === "no_space") this._noSpaceHelp(nsSlot, err, { get: () => null, refresh: load });
        });
    };
    copyBtn.addEventListener("click", () => make("db_copy"));
    replBtn.addEventListener("click", () => make("db_copy_replace"));
    haBtn.addEventListener("click", () => make("ha_backup"));
    load();
  }

  _logDialog() {
    const box = this._el("div", { class: "audit-body" }, [this._el("div", { class: "muted small", text: "…" })]);
    const close = this._el("button", { class: "vb-btn", text: this._t("dlg_close") });
    close.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("log_title"), box, [close]);
    this._loadAudit(box, null);
  }

  // Verwaiste Entitäten fürs Pflege-Center – wie der Befund: ohne Entitäten mit ausgenommenem Label
  // und ohne Integrationen, deren Befund „Verwaist“ auf Erlaubt, Zurückgestellt oder Ausgeblendet steht.
  _restoredIds(d) {
    const states = (this._hass && this._hass.states) || {};
    const ents = (this._hass && this._hass.entities) || {};
    const hidden = new Set(((d.findings_meta || {}).hidden_unavailable) || []);
    const closed = new Set((d.findings || []).filter((f) => f.type === "orphaned_entities" && f.status !== "open").map((f) => f.subject_ref));
    return Object.keys(states).filter((k) => states[k].attributes && states[k].attributes.restored &&
      !hidden.has(k) && !closed.has((ents[k] && ents[k].platform) || k.split(".")[0]));
  }

  // ---------- Pflege-Center: Daten für Vorschau (Kopf) und eigene Seite ----------
  _careItems(d) {
    const c = d.counts || {};
    const db = d.database || {};
    const states = (this._hass && this._hass.states) || {};
    const restored = this._restoredIds(d);
    const unavailable = { length: this._unavCount(d) };
    const fnd = (type) => (d.findings || []).find((f) => f.type === type && f.status !== "hidden");
    const fall = (type) => (d.findings || []).filter((f) => f.type === type && f.status !== "hidden");
    const autoProblems = this._autoProblems(d);
    const devices = fnd("orphaned_devices");
    const failing = fall("integration_not_loaded");
    const off = fnd("automations_off");
    const dbFile = (((d.system || {}).storage || {}).breakdown || []).find((x) => x.type === "db");
    const backupAge = d.backup && d.backup.date ? Math.floor((Date.now() - Date.parse(d.backup.date)) / 86400000) : null;
    const backupSize = d.backup && d.backup.size != null ? this._fmtBytes(d.backup.size) : null;
    const pCopies = (this._pcopies && this._pcopies.copies) || [];
    const pLast = pCopies.slice().sort((a, b) => String(b.created).localeCompare(String(a.created)))[0] || null;
    const pLeft = ((this._pcopies && this._pcopies.leftovers) || []).reduce((a, x) => a + (x.size || 0), 0);
    const updates = ((d.inventory || {}).updates || []).length;
    const inv = d.inventory || {};
    const items = [
      { key: "dbo", icon: "🧟", n: db.orphans_total || 0, title: "cc_dbo", desc: this._ti("cc_dbo_d", { r: this._fmtCompact(db.orphans_rows || 0) }), btn: "cc_btn_clean",
        fn: () => this._dbDialog("purge", { ids: (db.orphans || []).filter((o) => !o.ok).map((o) => o.id) }), hide: !Array.isArray(db.orphans) },
      { key: "rest", icon: "👻", n: restored.length, title: "cc_rest", desc: this._t("cc_rest_d"), btn: "cc_btn_remove", fn: () => this._dbDialog("registry", { ids: restored }) },
      { key: "dev", icon: "📵", n: devices ? devices.items_total : 0, title: "cc_dev", desc: this._t("cc_dev_d"), btn: "cc_btn_remove", fn: () => this._deviceDialog(devices) },
      { key: "unav", icon: "📡", n: unavailable.length, title: "cc_unav", desc: this._t("cc_unav_d"), btn: "cc_btn_review", fn: () => this._disableDialog([]), soft: true },
      { key: "int", icon: "🔌", n: failing.length, title: "cc_int", desc: this._t("cc_int_d"), btn: "cc_btn_reload", fn: () => this._reloadDialog(failing) },
      { key: "auto", icon: "🤖", n: autoProblems.length, title: "cc_auto", desc: this._t("cc_auto_d"), btn: "cc_btn_show",
        fn: () => this._showFindings("automations") },
      { key: "conf", icon: "🧩", n: (d.findings || []).filter((f) => f.category === "config" && f.status === "open").reduce((a, f) => a + (f.items_total || 0), 0),
        title: "cc_conf", desc: this._t("cc_conf_d"), btn: "cc_btn_show", fn: () => this._showFindings("config"), soft: true, noTodo: true, hide: !Array.isArray(d.findings) },
      { key: "off", icon: "⏸️", n: off ? off.items_total : 0, title: "cc_off", desc: this._t("cc_off_d"), btn: "cc_btn_show", fn: () => this._openLink("#finding:automations_off"), soft: true, noTodo: true },
      { key: "hacs", icon: "📦", n: ((d.hacs || {}).items || []).filter((i) => i.used === false).length, title: "cc_hacs", desc: this._t("cc_hacs_d"),
        btn: "cc_btn_show", fn: () => this._goReport("hacs"), soft: true, noTodo: true, hide: !(d.hacs && d.hacs.available) },
      { key: "fnd", icon: "🧭", n: c.findings_open || 0, title: "cc_fnd", desc: this._t("cc_fnd_d"), btn: "cc_btn_show", fn: () => this._showFindings("all"), soft: true,
        hide: !Array.isArray(d.findings) },
      { key: "tok", icon: "🗝️", n: c.stale_tokens || 0, title: "cc_tok", desc: this._t("cc_tok_d"), btn: "cc_btn_review", fn: () => this._goReport("tokens") },
      { key: "rep", icon: "🛠️", n: inv.repairs_total || 0, title: "cc_rep", desc: this._t("cc_rep_d"), btn: "cc_btn_open", href: "/config/repairs",
        fn: () => this._navigate("/config/repairs"), hide: inv.repairs_total == null },
      { key: "err", icon: "❗", n: c.errors || 0, title: "cc_err", desc: this._t("cc_err_d"), btn: "cc_btn_show",
        fn: () => ((d.errors || []).length ? this._goReport("errors") : this._navigate("/config/logs")), soft: true },
      { key: "upd", icon: "⬆️", n: updates, title: "cc_upd", desc: this._t("cc_upd_d"), btn: "cc_btn_open", href: "/config/updates", fn: () => this._navigate("/config/updates"), soft: true },
      { key: "bk", icon: "💾", n: backupAge == null ? "—" : (backupSize || this._ti("cc_days", { n: backupAge })), title: "cc_bk",
        desc: backupAge == null ? this._t("cc_bk_none") : this._ti("cc_bk_ago", { a: this._ago(new Date(d.backup.date)) }), btn: "cc_btn_backup", fn: () => this._backupDialog(),
        info: true, warn: backupAge == null || backupAge >= 7 },
      { key: "pbk", icon: "🗂️", n: pLast ? this._fmtBytes(pLast.size) : "—", title: "cc_pbk",
        desc: (pLast ? this._ti("cc_pbk_d", { a: this._ago(new Date(pLast.created)), n: pCopies.length, s: this._fmtBytes(pCopies.reduce((a, x) => a + (x.size || 0), 0)) }) : this._t("cc_pbk_none"))
          + (pLeft ? " " + this._ti("cc_pbk_left", { s: this._fmtBytes(pLeft) }) : ""),
        btn: "cc_btn_backup", fn: () => this._backupDialog(), info: true, warn: pLeft > 0, hide: !this._pcopies || !this._pcopies.sqlite },
      { key: "db", icon: "🗄️", n: dbFile ? this._fmtBytes(dbFile.bytes) : "—", title: "cc_db", desc: this._t("cc_db_d"), btn: "cc_btn_clean", fn: () => this._cleanupDialog(), info: true },
      { key: "cfg", icon: "🧪", n: "YAML", title: "cc_cfg", desc: this._t("cc_cfg_d"), btn: "cc_btn_check", fn: () => this._checkConfigDialog(), info: true },
    ].filter((t) => !t.hide);
    items.forEach((t) => {
      t.clean = !t.info && t.n === 0;
      t.warnState = t.warn || (!t.info && !t.clean && !t.soft);
      t.todo = !t.info && !t.clean && !t.noTodo; // ausgeschaltete Automationen entscheidet der Nutzer selbst
    });
    return items;
  }

  // Automationen/Skripte mit Problemen: je Objekt einmal gezählt; nur offene Befunde mit
  // Schweregrad hoch/mittel; ausgeschaltete Automationen zählen nicht (sie laufen ja nicht).
  _autoProblems(d) {
    const states = (this._hass && this._hass.states) || {};
    const types = ["automation_invalid", "automation_errors", "automation_skipped", "automation_refs"];
    const refs = new Set();
    (d.findings || []).forEach((f) => {
      if (f.status !== "open" || !types.includes(f.type) || !["high", "medium"].includes(f.severity)) return;
      const ref = f.subject_ref || f.id;
      if (states[ref] && states[ref].state === "off") return;
      refs.add(ref);
    });
    return Array.from(refs);
  }

  _showFindings(cat) {
    const key = this._page === "care" ? "_fsCare" : "_fs";
    this[key] = Object.assign(this[key] || { tab: "open", sev: "all", sel: new Set() }, { tab: "open", cat: cat || "all" });
    if (this._page === "care") {
      // Im Pflege-Center: die eingebettete Reports-Box öffnen statt die Seite zu verlassen.
      this._render();
      const box = this.shadowRoot.getElementById("care-findings");
      if (box) {
        box.open = true;
        this._careReportsOpen = true;
        requestAnimationFrame(() => box.scrollIntoView({ behavior: "smooth", block: "start" }));
        return;
      }
    }
    this._goReport("findings");
  }

  // Zurück zum Bericht und zu einer Box springen.
  _goReport(key) {
    const wasPage = !!(this._page || this._detailId || this._resolvedKey);
    if (wasPage) this._unwindNav();
    this._returnPage = null;
    this._page = null;
    this._detailId = null;
    this._resolvedKey = null;
    this._render();
    requestAnimationFrame(() => this._jumpTo(key));
    if (wasPage) this.scrollTop = 0;
  }

  // Zur Kachel in „Aufräumen & Prüfen“ springen und sie kurz hervorheben.
  _careJump(key) {
    const flash = () => {
      const tile = this.shadowRoot.querySelector(`.care-page .cc-tile[data-key="${key}"]`);
      if (!tile) return;
      tile.scrollIntoView({ behavior: "smooth", block: "center" });
      tile.classList.remove("flash");
      void tile.offsetWidth;
      tile.classList.add("flash");
    };
    if (this._page !== "care") {
      this._openCarePage();
      requestAnimationFrame(() => requestAnimationFrame(flash));
    } else flash();
  }

  _openCarePage() {
    const content = this.shadowRoot.getElementById("content");
    const view = content && this._captureView(content);
    if (view) this._storedView = { open: view.open, why: view.why, sort: this._sortMem || {}, scroll: [] };
    this._backScroll = this.scrollTop;
    this._pageBackScroll = this.scrollTop;
    if (!this._page) this._pushNav();
    this._page = "care";
    this._detailId = null;
    this._resolvedKey = null;
    this._render();
    this.scrollTop = 0;
  }

  // ---------- Pflegebedarf: 0 % = alles in Ordnung, steigt mit offenen Pflegepunkten ----------
  // Jeder Bereich wird im Verhältnis zur Größe der Installation bewertet (z. B. nicht
  // verfügbare Entitäten im Verhältnis zu allen Entitäten) und mit einem festen Gewicht
  // gezählt. "r" = 1 bedeutet: der Bereich erreicht sein volles Gewicht.
  // Nicht verfügbare Entitäten: aus den offenen Befunden (beachtet ignorierte Labels und „Erlaubt“);
  // ältere Scans ohne Befunde → Live-Zählung.
  _unavCount(d) {
    if (Array.isArray(d.findings)) {
      return d.findings.filter((f) => f.type === "unavailable_entities" && f.status === "open").reduce((a, f) => a + (f.items_total || 0), 0);
    }
    const states = (this._hass && this._hass.states) || {};
    return Object.keys(states).filter((k) => states[k].state === "unavailable" && !(states[k].attributes || {}).restored && !/^(automation|script)\./.test(k)).length;
  }

  _careScore(d) {
    const c = d.counts || {};
    const inv = d.inventory || {};
    const db = d.database || {};
    const states = (this._hass && this._hass.states) || {};
    const ents = c.total_entities || Object.keys(states).length || 1;
    const devs = c.total_devices || 1;
    const open = (d.findings || []).filter((f) => f.status === "open");
    const restored = this._restoredIds(d).length;
    const unavailable = this._unavCount(d);
    const failing = open.filter((f) => f.type === "integration_not_loaded").length;
    const integ = c.integrations || 1;
    const autos = (inv.automations || 0) + (inv.scripts || 0) || 1;
    const autoProblems = this._autoProblems(d).length;
    const orphanDevs = ((d.findings || []).find((f) => f.type === "orphaned_devices" && f.status !== "hidden") || {}).items_total || 0;
    const dbRows = (db.states_total || 0) + (db.statistics_long_total || 0) + (db.statistics_short_total || 0) || 1;
    const disk = ((d.system || {}).disk || {}).percent;
    const bAge = d.backup && d.backup.date ? (Date.now() - Date.parse(d.backup.date)) / 86400000 : null;
    const tokens = c.tokens || 1;
    const updates = c.updates_available != null ? c.updates_available : (inv.updates || []).length;
    const num = (n, digits) => Number(n).toLocaleString(this._lang(), { maximumFractionDigits: digits == null ? 1 : digits });
    const pct = (a, b) => `${this._fmtInt(a)} / ${this._fmtInt(b)} (${num((a * 100) / (b || 1))} %)`;
    const parts = [
      { icon: "📡", key: "sc_unav", w: 20, r: unavailable / ents / 0.20, v: pct(unavailable, ents), full: "20 %" },
      { icon: "🔌", key: "sc_int", w: 15, r: failing / integ / 0.10, v: pct(failing, integ), full: "10 %" },
      { icon: "🤖", key: "sc_auto", w: 15, r: autoProblems / autos / 0.20, v: pct(autoProblems, autos), full: "20 %" },
      { icon: "👻", key: "sc_orph", w: 10, r: (restored / ents + orphanDevs / devs) / 0.05, v: `${this._fmtInt(restored)} + ${this._fmtInt(orphanDevs)}`, full: "5 %" },
      { icon: "🖴", key: "sc_disk", w: 10, r: disk == null ? 0 : (disk - 80) / 15, v: disk == null ? "—" : `${num(disk)} %`, full: "95 %" },
      { icon: "🧟", key: "sc_dbo", w: 5, r: (db.orphans_rows || 0) / dbRows / 0.20, v: pct(db.orphans_rows || 0, dbRows), full: "20 %" },
      { icon: "💾", key: "sc_bk", w: 5, r: bAge == null ? 1 : (bAge - 7) / 23, v: bAge == null ? this._t("sc_none") : this._ago(new Date(d.backup.date)), full: "30 d" },
      { icon: "🗝️", key: "sc_tok", w: 5, r: (c.stale_tokens || 0) / tokens / 0.25, v: pct(c.stale_tokens || 0, tokens), full: "25 %" },
      { icon: "🛠️", key: "sc_rep", w: 5, r: (inv.repairs_total || 0) / 10, v: this._fmtInt(inv.repairs_total || 0), full: "10" },
      { icon: "❗", key: "sc_err", w: 5, r: (c.errors || 0) / 20, v: this._fmtInt(c.errors || 0), full: "20" },
      { icon: "⬆️", key: "sc_upd", w: 5, r: updates / 10, v: this._fmtInt(updates), full: "10" },
    ];
    parts.forEach((p) => { p.r = Math.max(0, Math.min(1, isFinite(p.r) ? p.r : 0)); p.pts = p.w * p.r; });
    const score = Math.min(100, Math.round(parts.reduce((s, p) => s + p.pts, 0)));
    return { score, parts, level: this._scoreLevel(score) };
  }

  _scoreLevel(score) {
    return score <= 10 ? "ok" : score <= 35 ? "low" : score <= 60 ? "mid" : "high";
  }

  _careRing(sc) {
    return this._el("div", { class: "cc-ring lvl-" + sc.level, style: `--p:${sc.score}`, attrs: { title: this._ti("cc_ring_n", { n: sc.score }) } }, [
      this._el("div", { class: "cc-ring-in" }, [this._el("b", { text: sc.score + "%" }), this._el("span", { text: this._t("cc_ring_lbl") })]),
    ]);
  }

  // „Warum?“-Knopf samt ausklappbarer Erklärung, wie sich der Pflegebedarf zusammensetzt.
  _scoreWhy(sc) {
    const btn = this._el("button", { class: "why-btn sc-btn", text: this._t("why"), attrs: { type: "button" } });
    const d = (this._data && this._data.data) || {};
    const tiles = Array.isArray(d.findings) || d.database ? this._careItems(d) : [];
    const rows = sc.parts.map((p) => {
      const key = SCORE_TILE[p.key];
      const tile = key ? tiles.find((t) => t.key === key) : null;
      let act = this._el("span");
      if (tile && !tile.clean) {
        act = tile.href ? this._linkBtn(this._t(tile.btn), tile.href, "vb-btn small sc-act")
          : this._el("button", { class: "vb-btn small sc-act", text: this._t(tile.btn), attrs: { type: "button" } });
        if (!tile.href) act.addEventListener("click", (e) => { e.stopPropagation(); tile.fn(); });
        else act.addEventListener("click", (e) => e.stopPropagation());
      }
      const row = this._el("div", { class: "sc-row sc-link" + (p.pts < 0.05 ? " ok" : ""),
        attrs: { role: "button", tabindex: "0", title: this._t(p.key === "sc_disk" ? "sc_row_disk_t" : "sc_row_t") } }, [
        this._el("span", { class: "cc-p-ico", text: p.icon }),
        this._el("span", { class: "sc-lbl", text: this._t(p.key) }),
        this._el("span", { class: "sc-val muted", text: p.v }),
        this._el("div", { class: "sc-bar lvl-" + (p.r < 0.34 ? "low" : p.r < 0.67 ? "mid" : "high"), attrs: { title: this._ti("sc_full", { f: p.full }) } }, [this._el("span", { style: `width:${p.r * 100}%` })]),
        this._el("span", { class: "sc-pts", text: `${p.pts.toLocaleString(this._lang(), { maximumFractionDigits: 1 })} / ${p.w}` }),
        act,
      ]);
      const go = () => (p.key === "sc_disk" ? this._goReport("system") : this._careJump(key));
      row.addEventListener("click", go);
      row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      return row;
    });
    const panel = this._el("div", { class: "sc-why" }, [
      this._el("div", { class: "muted", style: "margin-bottom:8px;line-height:1.5", text: this._t("sc_intro") }),
      this._el("div", { class: "sc-row sc-head muted" }, [
        this._el("span", { class: "cc-p-ico" }), this._el("span", { class: "sc-lbl", text: this._t("sc_h_area") }),
        this._el("span", { class: "sc-val", text: this._t("sc_h_val") }), this._el("span", { class: "sc-bar-h" }),
        this._el("span", { class: "sc-pts", text: this._t("sc_h_pts") }), this._el("span"),
      ]),
      ...rows,
      this._el("div", { class: "sc-total", text: this._ti("sc_total", { n: sc.score }) }),
      this._colorLegend(true),
      this._el("div", { class: "note", text: this._t("sc_scale") }),
      this._el("div", { class: "note", text: this._t("sc_vs_todo") }),
      this._el("div", { class: "note", text: this._t("sc_click") }),
      (() => {
        const b = this._el("button", { class: "vb-btn small", text: this._t("sc_db_btn"), attrs: { type: "button" } });
        b.addEventListener("click", (e) => { e.stopPropagation(); this._cleanupDialog({ mode: "repack" }); });
        return this._el("div", { class: "sc-db" }, [this._el("div", { text: this._t("sc_db_note") }), b]);
      })(),
    ]);
    panel.hidden = !this._scoreWhyOpen;
    if (!panel.hidden) { btn.classList.add("active"); btn.textContent = this._t("why_hide"); }
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      this._scoreWhyOpen = !panel.hidden;
      btn.classList.toggle("active", !panel.hidden);
      btn.textContent = panel.hidden ? this._t("why") : this._t("why_hide");
    });
    return { btn, panel };
  }

  // Kompakte Vorschau im Kopfbereich (neben der Risiko-Verteilung).
  _carePreview(d) {
    const items = this._careItems(d);
    const todo = items.filter((t) => t.todo).length;
    const sc = this._careScore(d);
    const why = this._scoreWhy(sc);
    const open = this._el("button", { class: "cc-open", text: this._t("cc_open") + " ›", attrs: { type: "button" } });
    open.addEventListener("click", () => this._openCarePage());
    const head = this._el("div", { class: "cc-p-head" }, [
      this._careRing(sc),
      this._el("div", { class: "cc-p-title" }, [
        this._el("div", { class: "cc-p-name", text: this._t("sec_care").replace(/^[^\s\wÄÖÜäöü]+\s+/, "") }),
        this._el("div", { class: "cc-p-sum lvl-" + sc.level, text: this._t("sc_lvl_" + sc.level) }),
        this._el("div", { class: "muted small", text: todo ? this._ti("cc_todo", { n: todo }) : this._t("cc_all_ok") }),
        this._careProgress(items, true),
      ]),
      this._el("div", { class: "cc-p-btns" }, [why.btn, open]),
    ]);
    const list = this._el("div", { class: "cc-p-list" });
    // HA-Backup steht unter der Überschrift; Percyta-Sicherung, Datenbank und „Konfiguration prüfen“
    // gibt es im Pflege-Center (System & Wartung) bzw. als eigene Box auf der Übersicht – hier nicht doppelt.
    const pv = items.filter((t) => !["bk", "cfg", "pbk", "db"].includes(t.key));
    pv.filter((t) => !t.info && !t.noTodo).concat(pv.filter((t) => t.noTodo), pv.filter((t) => t.info)).forEach((t) => {
      const val = t.clean ? this._el("span", { class: "cc-p-ok", text: "✓" })
        : this._el("span", { class: "cc-p-n" + (t.warnState ? " warn" : t.info ? " info" : ""), text: String(t.n) });
      const tone = t.clean ? "ok" : t.warnState ? "warn" : t.info ? "none" : "info";
      const row = this._el("button", { class: "cc-p-row tn-" + tone + (t.clean ? " ok" : "") + (t.todo ? " todo" : "") + (t.noTodo ? " noscore" : ""),
        attrs: { type: "button", title: t.desc + (t.noTodo ? " – " + this._t("cc_noscore") : "") } }, [
        this._ib(CARE_MDI[t.key], t.icon, "cc-p-ib"),
        this._el("span", { class: "cc-p-lbl", text: this._t(t.title) }),
        val,
      ]);
      row.addEventListener("click", t.fn);
      list.appendChild(row);
    });
    return this._el("div", { class: "riskbar-card cc-preview" }, [head, why.panel, this._topGainNode(sc, true), list]);
  }

  // Fortschritt eines Bereichs: wie viele Aufgaben schon erledigt (grün) sind.
  _careProgress(items, compact) {
    const list = items.filter((t) => !t.info && !t.noTodo);
    if (!list.length) return null;
    const done = list.filter((t) => t.clean).length;
    const txt = this._ti("cc_prog", { a: done, b: list.length });
    return this._el("div", { class: "cc-prog" + (compact ? " compact" : ""), attrs: { title: txt } }, [
      this._el("div", { class: "cc-prog-bar" }, [this._el("span", { style: `width:${Math.round((done * 100) / list.length)}%` })]),
      this._el("span", { class: "cc-prog-txt", text: txt }),
    ]);
  }

  // Verlauf des Pflegebedarfs (je Scan ein Wert, gespeichert in Home Assistant).
  _careHistNode(sc) {
    const hist = (this._careHist || []).filter((h) => h && typeof h.s === "number" && h.t).slice(-30);
    const box = this._el("div", { class: "cc-hist lvl-" + ((sc && sc.level) || "ok") });
    box._sc = sc;
    if (hist.length < 2) {
      box.appendChild(this._el("span", { class: "cc-hist-lbl", text: this._t("cc_hist_t") }));
      box.appendChild(this._el("span", { class: "muted", text: this._t("cc_hist_none") }));
      return box;
    }
    const W = 440, H = 44, max = Math.max(20, ...hist.map((h) => h.s));
    const pts = hist.map((h, i) => [(i * W) / (hist.length - 1), H - 4 - (h.s / max) * (H - 8)]);
    const line = pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("class", "cc-spark");
    svg.setAttribute("aria-hidden", "true");
    const mk = (tag, attrs) => {
      const e = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
      svg.appendChild(e);
    };
    mk("polygon", { points: `0,${H} ${line} ${W},${H}`, class: "cc-spark-area" });
    mk("polyline", { points: line, class: "cc-spark-line" });
    const last = pts[pts.length - 1];
    mk("circle", { cx: last[0].toFixed(1), cy: last[1].toFixed(1), r: "3", class: "cc-spark-dot" });
    // Beim Darüberfahren: Hilfslinie, Messpunkt und Wert des nächstgelegenen Scans
    const guide = document.createElementNS(ns, "line");
    guide.setAttribute("class", "cc-spark-guide");
    guide.setAttribute("y1", "0");
    guide.setAttribute("y2", String(H));
    const hot = document.createElementNS(ns, "circle");
    hot.setAttribute("r", "4");
    hot.setAttribute("class", "cc-spark-hot");
    svg.append(guide, hot);
    const tip = this._el("div", { class: "cc-spark-tip", attrs: { role: "status" } });
    const plot = this._el("div", { class: "cc-spark-wrap" }, [svg, tip]);
    const fmt = (t) => {
      const dt = new Date(t);
      return isNaN(dt) ? String(t) : dt.toLocaleString(this._lang(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    };
    const show = (i) => {
      const [x, y] = pts[i];
      guide.setAttribute("x1", x.toFixed(1));
      guide.setAttribute("x2", x.toFixed(1));
      hot.setAttribute("cx", x.toFixed(1));
      hot.setAttribute("cy", y.toFixed(1));
      tip.replaceChildren(this._el("b", { text: hist[i].s + " %" }), this._el("span", { text: fmt(hist[i].t) }));
      plot.classList.add("hover");
      const pw = plot.clientWidth || W, tw = tip.offsetWidth || 0;
      const px = (x / W) * pw;
      tip.style.left = Math.max(0, Math.min(pw - tw, px - tw / 2)) + "px";
    };
    const pick = (clientX) => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const rel = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      show(Math.round(rel * (hist.length - 1)));
    };
    plot.addEventListener("pointermove", (e) => pick(e.clientX));
    plot.addEventListener("pointerdown", (e) => pick(e.clientX));
    plot.addEventListener("pointerleave", () => plot.classList.remove("hover"));
    const first = hist[0];
    const now = sc ? sc.score : hist[hist.length - 1].s;
    plot.setAttribute("aria-label", hist.map((h) => `${fmt(h.t)}: ${h.s} %`).join(", "));
    box.append(
      this._el("span", { class: "cc-hist-lbl", text: this._t("cc_hist_t") }),
      plot,
      this._el("span", { class: "cc-hist-cmp", text: this._ti("cc_hist_cmp", { a: this._ago(new Date(first.t)), o: first.s, n: now }) })
    );
    return box;
  }

  // Pflegebedarf des angezeigten Scans an Home Assistant melden (einmal je Scan) und Verlauf holen.
  async _syncCareHist() {
    const d = this._data && this._data.data;
    if (!d || !this._hass || !this._hass.connection) return;
    const msg = { type: "ha_percyta/care_history" };
    try {
      const t = this._data.generated_at || d.generated_at;
      if (t) msg.add = { t: String(t), s: this._careScore(d).score };
    } catch (e) {}
    const r = await this._ws(msg);
    if (!r || r.error || !Array.isArray(r.history)) return;
    this._careHist = r.history;
    const root = this.shadowRoot;
    if (root) root.querySelectorAll(".cc-hist").forEach((el) => el.replaceWith(this._careHistNode(el._sc)));
  }

  // Platzhalter, solange noch nichts geladen ist (graue, sanft pulsierende Umrisse).
  _skeleton(label) {
    const sk = (cls) => this._el("div", { class: "sk " + cls });
    return this._el("div", { class: "sk-wrap", attrs: { "aria-busy": "true", "aria-label": label || this._t("loading") } }, [
      label ? this._el("div", { class: "muted small sk-lbl", text: label }) : null,
      this._el("div", { class: "sk-kpi" }, Array.from({ length: 8 }, () => sk("sk-kpi-i"))),
      this._el("div", { class: "sk-hero" }, [sk("sk-card"), sk("sk-card")]),
      this._el("div", { class: "sk-rows" }, Array.from({ length: 6 }, () => sk("sk-row"))),
    ]);
  }

  _careTileGrid(items) {
    const grid = this._el("div", { class: "cc-grid" });
    items.forEach((t) => {
      let btn;
      if (t.clean) btn = this._el("span", { class: "cc-chip", text: this._t("cc_clean") });
      else if (t.href) btn = this._linkBtn(this._t(t.btn), t.href, "vb-btn small");
      else {
        btn = this._el("button", { class: "vb-btn small", text: this._t(t.btn) });
        btn.addEventListener("click", t.fn);
      }
      grid.appendChild(this._el("div", { class: "cc-tile" + (t.clean ? " ok" : t.warnState ? " warn" : t.info ? " info" : "") + (t.todo ? " todo" : "") + (t.noTodo ? " noscore" : ""),
        attrs: Object.assign({ "data-key": t.key }, t.noTodo ? { title: this._t("cc_noscore") } : {}) }, [
        this._el("div", { class: "cc-top" }, [this._ib(CARE_MDI[t.key], t.icon, "cc-ib"), this._el("span", { class: "cc-n", text: t.clean ? "✓" : String(t.n) })]),
        this._el("div", { class: "cc-title", text: this._t(t.title) }),
        this._el("div", { class: "cc-desc", text: t.desc }),
        btn,
      ]));
    });
    return grid;
  }

  // Eigene Seite: Pflege-Center mit allen Kacheln, Werkzeugen und letzten Aktionen.
  _carePage(d) {
    const items = this._careItems(d);
    const todo = items.filter((t) => t.todo).length;
    const sc = this._careScore(d);
    const why = this._scoreWhy(sc);
    const back = this._el("button", { class: "vb-btn", text: this._t("f_back") });
    back.addEventListener("click", () => this._closeDetail());
    const wrap = this._el("div", { class: "fd care-page" });
    wrap.appendChild(this._el("div", { class: "fd-top" }, [back, this._el("span", { class: "muted fd-crumb", text: this._t("sec_care") })]));
    const hero = this._el("div", { class: "fd-hero cc-hero lvl-" + sc.level }, [
      this._careRing(sc),
      this._el("div", { class: "fd-hero-main" }, [
        this._el("h2", { class: "fd-title", text: this._t("sec_care").replace(/^[^\s\wÄÖÜäöü]+\s+/, "") }),
        this._el("div", { class: "cc-p-sum lvl-" + sc.level, text: `${this._t("sc_lvl_" + sc.level)} · ${todo ? this._ti("cc_todo", { n: todo }) : this._t("cc_all_ok")}` }),
        this._el("div", { class: "muted small", style: "margin-top:6px;line-height:1.5", text: this._t("cc_intro") }),
        this._careHistNode(sc),
        this._topGainNode(sc),
      ]),
    ]);
    // v1.3.0: Einstellungen (KI-Zugriff, Prüfungen & Ausnahmen) über das Zahnrad oben rechts
    const cogIco = this._icon("mdi:cog-outline", "⚙️");
    cogIco.classList.remove("sec-ico");
    const cog = this._el("button", { class: "cc-cog", attrs: { type: "button", title: this._t("cc_cog_t"), "aria-label": this._t("cc_cog_t"),
      "aria-haspopup": "menu", "aria-expanded": "false" } }, [cogIco]);
    const cogItem = (mdi, emoji, title, desc, page) => {
      const b = this._el("button", { class: "cc-cog-item", attrs: { type: "button", role: "menuitem" } }, [
        this._ib(mdi, emoji, "cc-tool-ib"),
        this._el("span", { class: "cc-tool-txt" }, [this._el("b", { text: title }), this._el("span", { class: "muted", text: desc })]),
      ]);
      b.addEventListener("click", () => { closeCog(); this._openSubPage(page); });
      return b;
    };
    const menu = this._el("div", { class: "cc-cog-menu", attrs: { role: "menu", "aria-label": this._t("cc_cog_t") } }, [
      this._el("div", { class: "cc-cog-h muted small", text: this._t("cc_cog_t") }),
      cogItem(TOOL_MDI["🤖"] || "mdi:robot-outline", "🤖", this._t("ai_title"), this._aiStateText(), "ai"),
      cogItem(TOOL_MDI["🧪"] || "mdi:clipboard-check-outline", "🧪", this._t("ck_title"), this._checksStateText(), "checks"),
    ]);
    menu.hidden = true;
    let outside = null;
    const closeCog = () => {
      menu.hidden = true;
      cog.setAttribute("aria-expanded", "false");
      cog.classList.remove("open");
      if (outside) { window.removeEventListener("pointerdown", outside, true); window.removeEventListener("keydown", outside, true); outside = null; }
    };
    cog.addEventListener("click", () => {
      if (!menu.hidden) { closeCog(); return; }
      menu.hidden = false;
      cog.setAttribute("aria-expanded", "true");
      cog.classList.add("open");
      outside = (e) => {
        if (e.type === "keydown") { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeCog(); cog.focus(); } return; }
        const path = e.composedPath ? e.composedPath() : [];
        if (!path.includes(menu) && !path.includes(cog)) closeCog();
      };
      window.addEventListener("pointerdown", outside, true);
      window.addEventListener("keydown", outside, true);
      const wr = heroWrap.getBoundingClientRect(), cr = cog.getBoundingClientRect();
      menu.style.top = Math.round(cr.bottom - wr.top + 8) + "px";
      menu.style.right = Math.max(8, Math.round(wr.right - cr.right)) + "px";
      const first = menu.querySelector(".cc-cog-item");
      if (first) first.focus();
    });
    // Rechte Spalte: Zahnrad oben, „Warum?“ direkt darunter
    hero.appendChild(this._el("div", { class: "cc-hero-side" }, [cog, why.btn]));
    const heroWrap = this._el("div", { class: "cc-hero-wrap" }, [hero, menu]);
    wrap.appendChild(heroWrap);
    if (!this._settings) this._loadSettings().then((r) => { if (r && this._page === "care") this._render(); });
    wrap.appendChild(why.panel);
    why.panel.classList.add("fd-card");
    if (this._job && this._job.status === "running") {
      const view = this._jobView();
      view.update(this._job);
      this._jobViews = (this._jobViews || []).concat([view]);
      wrap.appendChild(this._el("div", { class: "fd-card cc-block" }, [this._el("h3", { text: "⏳ " + this._t("jv_title") }), view]));
    }
    const sec = (title, node, aside, mdi, extra) => this._el("div", { class: "fd-card cc-block" }, [
      this._el("h3", { class: "cc-block-h" }, [
        mdi ? this._ib(mdi, (/^(\S+)\s/.exec(title) || [])[1] || "", "cc-h-ib") : null,
        this._el("span", { text: mdi ? title.replace(/^[^\s\wÄÖÜäöü]+\s+/, "") : title }),
        aside ? this._el("span", { class: "cc-block-aside muted", text: aside }) : null,
        extra || null,
      ]),
      node,
    ]);
    // Erst die Aufgaben, am Ende was du selbst entscheidest (zählt nicht zur Bewertung).
    const todoTiles = items.filter((t) => !t.info);
    const ordered = todoTiles.filter((t) => !t.noTodo).concat(todoTiles.filter((t) => t.noTodo));
    wrap.appendChild(sec(this._t("cc_h_todo"), this._careTileGrid(ordered), todo ? this._ti("cc_todo", { n: todo }) : this._t("cc_all_ok"),
      "mdi:broom", this._careProgress(items)));
    wrap.appendChild(sec(this._t("cc_h_system"), this._careTileGrid(items.filter((t) => t.info)), null, "mdi:stethoscope"));
    // Reports (Befunde) auch hier – dieselbe Box wie auf der Hauptseite.
    const reports = this._sectionFindings(d, true);
    if (reports) {
      reports.id = "care-findings";
      reports.classList.add("cc-reports");
      this._decorateSection(reports, "findings", d);
      reports.open = !!this._careReportsOpen;
      reports.addEventListener("toggle", () => { this._careReportsOpen = reports.open; });
      wrap.appendChild(reports);
    }

    const tool = (icon, title, desc, fn) => {
      const card = this._el("button", { class: "cc-tool", attrs: { type: "button" } }, [
        TOOL_MDI[icon] ? this._ib(TOOL_MDI[icon], icon, "cc-tool-ib") : this._el("span", { class: "cc-tool-ico", text: icon }),
        this._el("span", { class: "cc-tool-txt" }, [this._el("b", { text: title }), this._el("span", { class: "muted", text: desc })]),
      ]);
      card.addEventListener("click", fn);
      return card;
    };
    const tools = this._el("div", { class: "cc-tools" }, [
      tool("🔁", this._t("db_t_replace").replace(/^\S+\s/, ""), this._t("ct_replace"), () => this._dbDialog("replace", {})),
      tool("✏️", this._t("db_t_rename").replace(/^\S+\s/, ""), this._t("ct_rename"), () => this._dbDialog("rename", {})),
      tool("🗑️", this._t("db_t_purge").replace(/^\S+\s/, ""), this._t("ct_purge"), () => this._dbDialog("purge", {})),
      tool("🧹", this._t("db_t_cleanup").replace(/^\S+\s/, ""), this._t("ct_cleanup"), () => this._cleanupDialog()),
      tool("👻", this._t("db_t_registry").replace(/^\S+\s/, ""), this._t("ct_registry"), () => this._dbDialog("registry", {})),
      tool("💾", this._t("db_t_backup").replace(/^\S+\s/, ""), this._t("ct_backup"), () => this._backupDialog()),
      tool("🗄️", this._t("cc_l_db"), this._t("ct_db"), () => this._goReport("database")),
      tool("🧭", this._t("cc_l_findings"), this._t("ct_findings"), () => this._showFindings("all")),
      tool("🔊", this._t("tts_btn_title"), this._ttsBytes(d) != null ? this._ti("ct_tts", { s: this._fmtBytes(this._ttsBytes(d)) }) : this._t("ct_tts_na"),
        () => this._ttsClearDialog(this._ttsBytes(d))),
    ]);
    wrap.appendChild(sec(this._t("cc_h_tools"), this._el("div", {}, [
      this._el("div", { class: "db-calm", text: this._t("db_calm") }), tools,
    ]), null, "mdi:toolbox-outline"));
    const audit = this._el("div", { class: "audit-body" }, [1, 2, 3].map(() => this._el("div", { class: "sk sk-line" })));
    wrap.appendChild(sec(this._t("cc_h_log"), audit, null, "mdi:history"));
    this._loadAudit(audit, null);
    return wrap;
  }

  // ---------- v1.3.0: Sprungadressen ----------
  _applyHash() {
    const raw = (window.location.hash || "").slice(1);
    if (!raw || !this._data || !this._data.data || !this._built) return;
    if (this._hashBusy === raw) return;
    this._hashBusy = raw;
    setTimeout(() => { this._hashBusy = null; }, 400);
    let h = raw;
    try { h = decodeURIComponent(raw); } catch (e) {}
    try { history.replaceState(history.state, "", window.location.pathname + window.location.search); } catch (e) {}
    const i = h.indexOf(":");
    const kind = i < 0 ? h : h.slice(0, i);
    const arg = i < 0 ? "" : h.slice(i + 1);
    if (kind === "care") {
      if (arg && /^[a-z]{2,8}$/.test(arg)) this._careJump(arg);
      else if (this._page !== "care") this._openCarePage();
    } else if (kind === "report" && /^[a-z_]{2,20}$/.test(arg)) {
      this._goReport(arg);
    } else if (kind === "ai" || kind === "checks") {
      if (this._page !== "care") this._openCarePage();
      this._openSubPage(kind);
    }
  }

  _openSubPage(name) {
    if (this._page === name) return;
    this._pageReturn = this._page === "care" ? "care" : null;
    this._subBack = this.scrollTop;
    this._pushNav();
    this._page = name;
    this._detailId = null;
    this._resolvedKey = null;
    if (name === "checks") { this._checksDraft = null; this._labelsDraft = null; } // immer den gespeicherten Stand zeigen
    this._render();
    this.scrollTop = 0;
  }

  // ---------- v1.3.0: „Das bringt am meisten“ ----------
  _topGainNode(sc, compact) {
    const best = (sc.parts || []).slice().sort((a, b) => b.pts - a.pts)[0];
    if (!best || best.pts < 1) return null;
    const tile = SCORE_TILE[best.key];
    const go = () => (tile ? this._careJump(tile) : this._goReport("system"));
    const btn = this._el("button", { class: "vb-btn small", text: this._t("cc_top_go"), attrs: { type: "button" } });
    btn.addEventListener("click", (e) => { e.stopPropagation(); go(); });
    const node = this._el("div", { class: "cc-top" + (compact ? " compact" : ""), attrs: { title: this._t("cc_top_h") } }, [
      this._ib(tile ? CARE_MDI[tile] : "mdi:harddisk", best.icon || "💡", "cc-top-ib"),
      this._el("div", { class: "cc-top-x" }, [
        this._el("small", { text: this._t("cc_top") }),
        this._el("span", { text: this._t(best.key) }),
      ]),
      this._el("b", { class: "cc-top-p", text: this._ti("cc_top_pts", { p: Math.round(best.pts) }) }),
      btn,
    ]);
    if (compact) node.addEventListener("click", go);
    return node;
  }

  // ---------- v1.3.0: Einstellungen laden/speichern ----------
  async _loadSettings(force) {
    if (this._settings && !force) return this._settings;
    if (this._settingsLoading) return this._settingsLoading;
    this._settingsLoading = (async () => {
      const r = await this._ws({ type: "ha_percyta/settings_get" });
      this._settingsLoading = null;
      if (r && !r.error) this._settings = r;
      return this._settings || null;
    })();
    return this._settingsLoading;
  }

  async _saveSettings(section, values, status) {
    if (status) { status.className = "set-status"; status.textContent = this._t("set_saving"); }
    const r = await this._ws({ type: "ha_percyta/settings_set", section, values });
    if (!r || r.error) {
      if (status) { status.className = "set-status bad"; status.textContent = this._errText(r || {}); }
      return false;
    }
    if (this._settings) this._settings.settings = r.settings;
    if (status) { status.className = "set-status ok"; status.textContent = "✓ " + this._t("set_saved"); }
    return true;
  }

  _aiStateText() {
    const st = this._settings;
    if (!st) return this._t("ai_state_load");
    if (!st.ai_supported) return this._t("ai_state_unsupported");
    const ai = st.settings.ai;
    if (!ai.enabled) return this._t("ai_state_off");
    return this._t(ai.allow_changes ? "ai_state_changes" : "ai_state_read");
  }

  _checksStateText() {
    const st = this._settings;
    if (!st) return this._t("ai_state_load");
    const c = st.settings.checks;
    const parts = [];
    if (c.types_off.length) parts.push(this._ti("ck_state_off", { n: c.types_off.length }));
    const ex = (c.except_floors || []).length + c.except_areas.length + c.except_refs.length
      + (c.except_icon_libs || []).length + (c.except_icons || []).length;
    if (ex) parts.push(this._ti("ck_state_ex", { n: ex }));
    const lb = ((((this._data || {}).data || {}).findings_meta || {}).ignore_labels || []).length;
    if (lb) parts.push(this._ti("ck_state_lb", { n: lb }));
    return parts.length ? parts.join(" · ") : this._t("ck_state_all");
  }

  _subPageFrame(title, crumb) {
    const back = this._el("button", { class: "vb-btn", text: this._t("f_back") });
    back.addEventListener("click", () => this._closeDetail());
    const wrap = this._el("div", { class: "fd care-page set-page" });
    wrap.appendChild(this._el("div", { class: "fd-top" }, [back,
      this._el("span", { class: "muted fd-crumb", text: this._t("sec_care").replace(/^[^\s\wÄÖÜäöü]+\s+/, "") + " › " + crumb })]));
    return wrap;
  }

  // ---------- v1.3.0: Seite „KI-Zugriff“ ----------
  _aiPage() {
    const wrap = this._subPageFrame(this._t("ai_title"), this._t("ai_title"));
    const st = this._settings;
    if (!st) {
      wrap.appendChild(this._el("div", { class: "fd-card" }, [this._el("div", { class: "sk sk-line" }), this._el("div", { class: "sk sk-line" })]));
      this._loadSettings().then(() => { if (this._page === "ai") this._render(); });
      return wrap;
    }
    const ai = Object.assign({}, st.settings.ai);
    const status = this._el("span", { class: "set-status" });
    const save = (values) => this._saveSettings("ai", values, status).then((ok) => { if (ok && this._page === "ai") this._render(); });
    wrap.appendChild(this._el("div", { class: "fd-hero set-hero" }, [
      this._ib("mdi:robot-outline", "🤖", "set-hero-ib"),
      this._el("div", { class: "fd-hero-main" }, [
        this._el("h2", { class: "fd-title", text: this._t("ai_title") }),
        this._el("div", { class: "muted small", style: "line-height:1.5", text: this._t("ai_intro") }),
      ]),
    ]));
    if (!st.ai_supported) {
      wrap.appendChild(this._el("div", { class: "fd-card" }, [this._el("div", { class: "dlg-warn", text: this._t("ai_unsupported") })]));
      return wrap;
    }
    // Hauptschalter + Modus
    const main = this._check(this._t("ai_enable"), ai.enabled, this._t("ai_enable_h"));
    main.cb.addEventListener("change", () => save({ enabled: main.cb.checked }));
    const mode = this._el("div", { class: "set-mode" + (ai.enabled ? "" : " off") });
    const radio = (val, title, hint) => {
      const r = this._el("input", { attrs: { type: "radio", name: "ai-mode" } });
      r.checked = ai.allow_changes === val;
      r.disabled = !ai.enabled;
      r.addEventListener("change", () => { if (r.checked) save({ allow_changes: val }); });
      return this._el("label", { class: "set-radio" + (r.checked ? " on" : "") }, [r,
        this._el("span", {}, [this._el("b", { text: title }), this._el("span", { class: "muted small", text: hint })])]);
    };
    mode.append(radio(false, this._t("ai_read"), this._t("ai_read_h")), radio(true, this._t("ai_changes"), this._t("ai_changes_h")));
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ai_h_access") }), main.node, mode, status,
    ]));
    // Werkzeuge
    const off = new Set(ai.tools_off || []);
    const kindChip = (k) => this._chip(this._t("ai_kind_" + k), k === "looks" ? "" : k === "changes" ? "warn" : "danger");
    const groups = {};
    (st.ai_tools || []).forEach((t) => { (groups[t.group] = groups[t.group] || []).push(t); });
    const list = this._el("div", { class: "set-tools" });
    Object.keys(groups).forEach((g) => {
      list.appendChild(this._el("div", { class: "set-group" }, [this._ib(AI_GROUP_MDI[g] || "mdi:tools", "🔧", "set-g-ib"),
        this._el("b", { text: this._t("ai_g_" + g) })]));
      groups[g].forEach((t) => {
        const blocked = !ai.enabled || (t.kind !== "looks" && !ai.allow_changes);
        const c = this._check(this._t("ait_" + t.name), !off.has(t.name), this._t("aid_" + t.name));
        c.cb.disabled = blocked;
        c.cb.addEventListener("change", () => {
          const next = new Set(this._settings.settings.ai.tools_off || []);
          if (c.cb.checked) next.delete(t.name); else next.add(t.name);
          save({ tools_off: Array.from(next) });
        });
        list.appendChild(this._el("div", { class: "set-tool" + (blocked ? " blocked" : "") }, [c.node, kindChip(t.kind)]));
      });
    });
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ai_h_tools") }),
      this._el("div", { class: "muted small", style: "margin-bottom:8px", text: this._t(ai.allow_changes ? "ai_tools_h" : "ai_tools_h_read") }), list,
    ]));
    // So kommt die KI an HA Percyta: MCP-Server (außerhalb) und Gesprächsagent (Assist)
    const sel = st.ai_selected_in || [];
    const mcp = st.ai_mcp || { installed: false };
    const mcpNodes = [
      this._el("div", { class: "set-sub", text: "🔌 " + this._t("ai_mcp_t") }),
      this._el("div", { class: "muted small set-p", text: this._t("ai_mcp_h") }),
    ];
    if (!mcp.installed) mcpNodes.push(this._el("div", { class: "muted small set-p", text: "⚠️ " + this._t("ai_mcp_none") }));
    else if (!mcp.loaded) mcpNodes.push(this._el("div", { class: "muted small set-p", text: "⚠️ " + this._t("ai_mcp_off") }));
    else mcpNodes.push(this._el("div", { class: (mcp.all || mcp.selected ? "ok-line" : "muted small") + " set-p",
      text: (mcp.all || mcp.selected ? "✓ " : "ℹ️ ") + this._t(mcp.all ? "ai_mcp_all" : mcp.selected ? "ai_mcp_sel" : "ai_mcp_not") }));
    if (mcp.installed && mcp.all) mcpNodes.push(this._el("div", { class: "muted small set-p", text: "ℹ️ " + this._t("ai_mcp_ha") }));
    if (mcp.installed && mcp.read_only && (mcp.all || mcp.selected)) mcpNodes.push(this._el("div", { class: "muted small set-p", text: "ℹ️ " + this._t("ai_mcp_ro") }));
    if (mcp.own_url) {
      const url = `${window.location.origin}/api/mcp/${mcp.api_id || "ha_percyta"}`;
      const copy = this._el("button", { class: "vb-btn small", text: this._t("ai_mcp_copy"), attrs: { type: "button" } });
      const code = this._el("code", { class: "mono", text: url });
      copy.addEventListener("click", async () => {
        if (await this._copyText(url)) copy.textContent = this._t("ai_mcp_copied");
        else {
          // Kopieren nicht erlaubt → Adresse markieren, dann reicht Strg/Cmd+C
          copy.textContent = this._t("ai_mcp_copy_fail");
          try { const r = document.createRange(); r.selectNodeContents(code); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (e) {}
        }
        setTimeout(() => { copy.textContent = this._t("ai_mcp_copy"); }, 2500);
      });
      mcpNodes.push(this._el("div", { class: "small set-p", text: this._t("ai_mcp_own") }),
        this._el("div", { class: "set-url" }, [code, copy]),
        this._el("div", { class: "muted small set-p", text: this._t("ai_mcp_own_h") }));
    }
    mcpNodes.push(this._el("div", { class: "lb-acts set-p" }, [
      mcp.installed ? this._linkBtn(this._t("ai_mcp_open") + " ↗", "/config/integrations/integration/mcp_server", "vb-btn small")
        : this._linkBtn(this._t("ai_mcp_setup") + " ↗", "/config/integrations/dashboard/add?domain=mcp_server", "vb-btn small"),
      this._linkBtn(this._t("ai_mcp_docs") + " ↗", "https://www.home-assistant.io/integrations/mcp_server/", "vb-btn small"),
    ]));
    const convNodes = [
      this._el("div", { class: "set-sub", text: "💬 " + this._t("ai_conv_t") }),
      this._el("div", { class: "muted small set-p", text: this._t("ai_conv_h") }),
      this._el("ol", { class: "set-steps" }, ["ai_conv_s1", "ai_conv_s2", "ai_conv_s3"].map((k) => this._el("li", { text: this._t(k) }))),
      this._el("div", { class: "dlg-warn", text: this._t("ai_conv_warn") }),
      sel.length ? this._el("div", { class: "ok-line set-p", text: "✓ " + this._ti("ai_selected", { l: sel.join(", ") }) })
        : this._el("div", { class: "muted small set-p", text: this._t("ai_not_selected") }),
      this._el("div", { class: "lb-acts set-p" }, [this._linkBtn(this._t("ai_conv_open") + " ↗", "/config/integrations/dashboard", "vb-btn small")]),
    ];
    const tryNodes = [
      this._el("div", { class: "set-sub", text: "✨ " + this._t("ai_try_t") }),
      this._el("div", { class: "small set-p", text: this._t("ai_try") }),
    ];
    if (!ai.enabled) tryNodes.push(this._el("div", { class: "dlg-warn", text: this._t("ai_try_off") }));
    else if (!ai.allow_changes) tryNodes.push(this._el("div", { class: "muted small set-p", text: "ℹ️ " + this._t("ai_try_read") }));
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ai_h_use") }),
      this._el("div", { class: "muted small set-p", text: this._t("ai_use_intro") }),
    ].concat(mcpNodes, convNodes, tryNodes)));
    // Fest eingebaut
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ai_h_rules") }),
      this._el("ul", { class: "set-rules" }, ["ai_rule1", "ai_rule2", "ai_rule3", "ai_rule4", "ai_rule5", "ai_rule6"].map((k) => this._el("li", { text: this._t(k) }))),
    ]));
    return wrap;
  }

  // ---------- v1.3.0: Seite „Prüfungen & Ausnahmen“ ----------
  _checksPage(d) {
    const wrap = this._subPageFrame(this._t("ck_title"), this._t("ck_title"));
    const st = this._settings;
    if (!st) {
      wrap.appendChild(this._el("div", { class: "fd-card" }, [this._el("div", { class: "sk sk-line" }), this._el("div", { class: "sk sk-line" })]));
      this._loadSettings().then(() => { if (this._page === "checks") this._render(); });
      return wrap;
    }
    const draft = this._checksDraft || (this._checksDraft = JSON.parse(JSON.stringify(st.settings.checks)));
    draft.except_floors = draft.except_floors || [];
    const status = this._el("span", { class: "set-status" });
    wrap.appendChild(this._el("div", { class: "fd-hero set-hero" }, [
      this._ib("mdi:clipboard-check-outline", "🧪", "set-hero-ib"),
      this._el("div", { class: "fd-hero-main" }, [
        this._el("h2", { class: "fd-title", text: this._t("ck_title") }),
        this._el("div", { class: "muted small", style: "line-height:1.5", text: this._t("ck_intro") }),
      ]),
    ]));
    const L = FDOC[this._lang()] || FDOC.en;
    const known = new Set((st.check_types || []));
    const off = new Set(draft.types_off);
    // Prüfungen je Bereich
    const types = this._el("div", { class: "set-checks" });
    const grouped = new Set();
    CHECK_GROUPS.forEach(([cat, list]) => {
      const items = list.filter((t) => known.has(t));
      if (!items.length) return;
      items.forEach((t) => grouped.add(t));
      types.appendChild(this._el("div", { class: "set-group" }, [this._el("b", { text: this._t("cat_" + cat) })]));
      items.forEach((t) => {
        const c = this._check(`${TYPE_ICON[t] || "•"} ${(L[t] || FDOC.en[t] || {}).title || t}`, !off.has(t));
        c.cb.addEventListener("change", () => {
          if (c.cb.checked) off.delete(t); else off.add(t);
          draft.types_off = Array.from(off);
        });
        types.appendChild(this._el("div", { class: "set-tool" }, [c.node]));
      });
    });
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ck_h_types") }),
      this._el("div", { class: "muted small", style: "margin-bottom:8px", text: this._t("ck_types_h") }), types,
    ]));
    // Ausnahmen: Etagen (wirken auf alle Bereiche der Etage)
    const floors = Object.values((this._hass && this._hass.floors) || {})
      .sort((a, b) => (a.level == null ? 99 : a.level) - (b.level == null ? 99 : b.level) || String(a.name).localeCompare(String(b.name)));
    const floorBox = this._el("div", { class: "set-chips" });
    floors.forEach((f) => {
      const on = draft.except_floors.includes(f.floor_id);
      const n = Object.values((this._hass && this._hass.areas) || {}).filter((a) => a.floor_id === f.floor_id).length;
      const chip = this._el("button", { class: "set-chip" + (on ? " on" : ""), text: (on ? "✓ " : "") + f.name + (n ? ` (${n})` : ""),
        attrs: { type: "button", title: this._ti("ck_floor_t", { n }) } });
      chip.addEventListener("click", () => {
        const set = new Set(draft.except_floors);
        if (set.has(f.floor_id)) set.delete(f.floor_id); else set.add(f.floor_id);
        draft.except_floors = Array.from(set);
        this._render();
      });
      floorBox.appendChild(chip);
    });
    // Ausnahmen: Bereiche
    const areas = Object.values((this._hass && this._hass.areas) || {}).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const areaBox = this._el("div", { class: "set-chips" });
    areas.forEach((a) => {
      const on = draft.except_areas.includes(a.area_id);
      const viaFloor = a.floor_id && draft.except_floors.includes(a.floor_id);
      const chip = this._el("button", { class: "set-chip" + (on ? " on" : "") + (viaFloor ? " via" : ""), text: (on || viaFloor ? "✓ " : "") + a.name,
        attrs: { type: "button", title: viaFloor ? this._t("ck_via_floor") : "" } });
      chip.addEventListener("click", () => {
        const set = new Set(draft.except_areas);
        if (set.has(a.area_id)) set.delete(a.area_id); else set.add(a.area_id);
        draft.except_areas = Array.from(set);
        this._render();
      });
      areaBox.appendChild(chip);
    });
    // Ausnahmen: einzelne Objekte
    const states = (this._hass && this._hass.states) || {};
    const objList = this._el("div", { class: "set-objs" });
    draft.except_refs.forEach((ref) => {
      const st2 = states[ref];
      const name = st2 ? (st2.attributes || {}).friendly_name || ref : ref.replace(/^dashboard:/, "Dashboard: ").replace(/^device:/, this._t("kind_device") + ": ");
      const rm = this._el("button", { class: "icon-del", text: "✕", attrs: { type: "button", title: this._t("ck_remove") } });
      rm.addEventListener("click", () => { draft.except_refs = draft.except_refs.filter((x) => x !== ref); this._render(); });
      objList.appendChild(this._el("div", { class: "set-obj" }, [this._el("span", { text: name }),
        this._el("span", { class: "muted small mono", text: ref === name ? "" : ref }), rm]));
    });
    if (!draft.except_refs.length) objList.appendChild(this._el("div", { class: "muted small", text: this._t("ck_no_objs") }));
    const input = this._el("input", { class: "set-input", attrs: { type: "text", list: "pc-refs", placeholder: this._t("ck_add_ph") } });
    const dl = this._el("datalist", { attrs: { id: "pc-refs" } });
    const opts = Object.keys(states).filter((k) => /^(automation|script|sensor|binary_sensor|light|switch|climate|cover|camera|lock|media_player|device_tracker|person|input_[a-z]+)\./.test(k)).slice(0, 4000);
    Object.values((this._hass && this._hass.panels) || {}).filter((p) => p.component_name === "lovelace").forEach((p) => opts.push("dashboard:" + (p.url_path || "lovelace")));
    opts.forEach((o) => dl.appendChild(this._el("option", { attrs: { value: o } })));
    const add = this._el("button", { class: "vb-btn small", text: this._t("ck_add"), attrs: { type: "button" } });
    const addFn = () => {
      const v = String(input.value || "").trim();
      if (!/^[a-z0-9_]+\.[a-z0-9_]+$|^device:[0-9a-f]{20,40}$|^dashboard:[a-z0-9_-]{1,64}$/.test(v)) { input.classList.add("bad"); return; }
      if (!draft.except_refs.includes(v)) draft.except_refs = draft.except_refs.concat([v]);
      this._render();
    };
    add.addEventListener("click", addFn);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") addFn(); });
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ck_h_except") }),
      this._el("div", { class: "muted small", style: "margin-bottom:8px", text: this._t("ck_except_h") }),
      this._el("div", { class: "set-sub", text: this._t("ck_floors") }),
      floors.length ? floorBox : this._el("div", { class: "muted small", text: this._t("ck_no_floors") }),
      this._el("div", { class: "set-sub", text: this._t("ck_areas") }),
      areas.length ? areaBox : this._el("div", { class: "muted small", text: this._t("ck_no_areas") }),
      this._el("div", { class: "set-sub", text: this._t("ck_objs") }),
      objList,
      this._el("div", { class: "set-add" }, [input, dl, add]),
    ]));
    // Icon-Bibliotheken: Kürzel mit Status, ganze Bibliothek oder einzelne Icons ausnehmen
    wrap.appendChild(this._iconLibsCard(d, draft));
    // Labels (dieselbe Einstellung wie Reports › „Gewollte Ausnahmen mit Labels“ / Optionen der Integration)
    const meta = (d && d.findings_meta) || {};
    const lbNames = meta.label_names || {};
    const lbSaved = (meta.ignore_labels || []).slice().sort();
    const lbDraft = this._labelsDraft || (this._labelsDraft = lbSaved.slice());
    const lbEntries = Object.entries(lbNames).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
    const lbBox = this._el("div", { class: "set-chips" });
    lbEntries.forEach(([id, name]) => {
      const on = lbDraft.includes(id);
      const n = ((d && d.findings) || []).filter((f) => (f.labels || []).includes(id)).length;
      const chip = this._el("button", { class: "set-chip" + (on ? " on" : ""), text: (on ? "✓ " : "") + name + (n ? ` (${n})` : ""),
        attrs: { type: "button", title: n ? this._ti("ck_label_t", { n }) : "" } });
      chip.addEventListener("click", () => {
        const set = new Set(this._labelsDraft);
        if (set.has(id)) set.delete(id); else set.add(id);
        this._labelsDraft = Array.from(set);
        this._render();
      });
      lbBox.appendChild(chip);
    });
    wrap.appendChild(this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ck_h_labels") }),
      this._el("div", { class: "muted small", style: "margin-bottom:8px", text: this._t("ck_labels_h") }),
      lbEntries.length ? lbBox : this._el("div", { class: "muted small", text: this._t(d ? "ck_no_labels" : "ck_labels_wait") }),
      this._el("div", { class: "lb-acts", style: "margin-top:10px" }, [
        this._linkBtn(this._t("lb_open_labels") + " ↗", "/config/labels", "vb-btn small"),
      ]),
    ]));
    // Speichern
    const saveBtn = this._el("button", { class: "fd-open", text: this._t("ck_save"), attrs: { type: "button" } });
    const scanBtn = this._el("button", { class: "vb-btn", text: this._t("ck_scan"), attrs: { type: "button" } });
    scanBtn.hidden = true;
    saveBtn.addEventListener("click", async () => {
      saveBtn.disabled = true;
      const ok = await this._saveSettings("checks", draft, status);
      if (!ok) { saveBtn.disabled = false; return; }
      this._checksDraft = null;
      const lbNew = (this._labelsDraft || lbSaved).slice().sort();
      if (lbNew.join("\n") !== lbSaved.join("\n")) {
        const res = await this._ws({ type: "ha_percyta/set_ignore_labels", labels: lbNew });
        saveBtn.disabled = false;
        if (!res || res.error) { status.className = "set-status bad"; status.textContent = this._t("dlg_error") + this._errText(res || {}); return; }
        this._labelsDraft = null;
        status.textContent = "✓ " + this._t("ck_labels_saved");
        this._refreshSoon(); // Labels geändert → HA Percyta scannt von selbst neu
        return;
      }
      saveBtn.disabled = false;
      this._labelsDraft = null;
      scanBtn.hidden = false; status.textContent += " – " + this._t("ck_next_scan");
    });
    scanBtn.addEventListener("click", () => { scanBtn.disabled = true; this._refreshSoon(true); });
    wrap.appendChild(this._el("div", { class: "fd-card set-card set-save" }, [saveBtn, scanBtn, status]));
    return wrap;
  }

  _iconLibsCard(d, draft) {
    draft.except_icon_libs = draft.except_icon_libs || [];
    draft.except_icons = draft.except_icons || [];
    const info = d && d.icon_libs;
    const card = this._el("div", { class: "fd-card set-card" }, [
      this._el("h3", { class: "set-h", text: this._t("ck_h_icons") }),
      this._el("div", { class: "muted small", style: "margin-bottom:8px", text: this._t("ck_icons_h") }),
    ]);
    if (!info) { card.appendChild(this._el("div", { class: "muted small", text: this._t("ck_icons_wait") })); return card; }
    const used = info.used || {};
    const inst = info.installed || {};
    const seen = new Set(info.seen || []);
    const browser = new Set(Object.keys(window.customIcons || {}).concat(Object.keys(window.customIconsets || {})).map((x) => String(x).toLowerCase()));
    const prefixes = Array.from(new Set(Object.keys(used).concat(Object.keys(inst)))).sort((a, b) =>
      (a === "mdi" ? -1 : b === "mdi" ? 1 : 0) || a.localeCompare(b));
    const list = this._el("div", { class: "set-libs" });
    prefixes.filter((p) => p !== "hass" || used.hass).forEach((p) => {
      const u = used[p] || { n: 0, icons: {} };
      const nIcons = Object.keys(u.icons || {}).length;
      let state, tone;
      if (p === "mdi" || p === "hass") { state = this._t("ck_il_builtin"); tone = "ok"; }
      else if (inst[p] && u.n) { state = this._ti("ck_il_inst", { s: inst[p] }); tone = "ok"; }
      else if (inst[p]) { state = this._ti("ck_il_unused", { s: inst[p] }); tone = "info"; }
      else if (seen.has(p) || browser.has(p)) { state = this._t("ck_il_seen"); tone = "ok"; }
      else { state = this._t("ck_il_missing"); tone = "bad"; }
      const on = draft.except_icon_libs.includes(p);
      const btn = this._el("button", { class: "set-chip" + (on ? " on" : ""), text: this._t(on ? "ck_il_excepted" : "ck_il_except"), attrs: { type: "button" } });
      btn.addEventListener("click", () => {
        const set = new Set(draft.except_icon_libs);
        if (set.has(p)) set.delete(p); else set.add(p);
        draft.except_icon_libs = Array.from(set);
        this._render();
      });
      list.appendChild(this._el("div", { class: "set-lib tn-" + tone + (on ? " off" : "") }, [
        this._el("code", { class: "mono set-lib-p", text: p + ":" }),
        this._el("span", { class: "set-lib-txt" }, [
          this._el("span", { class: "set-lib-state", text: (tone === "bad" ? "⚠️ " : tone === "ok" ? "✓ " : "") + state }),
          u.n ? this._el("span", { class: "muted small", text: this._ti("ck_il_n", { i: nIcons, n: u.n }) }) : null,
        ]),
        btn,
      ]));
    });
    if (!prefixes.length) list.appendChild(this._el("div", { class: "muted small", text: this._t("ck_icons_none") }));
    card.appendChild(list);
    (info.libs || []).filter((l) => !(l.prefixes || []).length).forEach((l) => {
      card.appendChild(this._el("div", { class: "muted small set-p", text: "ℹ️ " + this._ti("ck_il_unknown", { s: l.source }) }));
    });
    // Einzelne Icons
    const flagged = [];
    (d.findings || []).forEach((f) => {
      if (f.type === "dashboard_icons") (f.items || []).forEach((i) => flagged.push(String(i.ref || i.name)));
      if (f.type === "missing_icon_libs") (f.items || []).forEach((i) => (i.icons || []).forEach((x) => flagged.push(String(x))));
    });
    const objList = this._el("div", { class: "set-objs" });
    draft.except_icons.forEach((icon) => {
      const rm = this._el("button", { class: "icon-del", text: "✕", attrs: { type: "button", title: this._t("ck_remove") } });
      rm.addEventListener("click", () => { draft.except_icons = draft.except_icons.filter((x) => x !== icon); this._render(); });
      objList.appendChild(this._el("div", { class: "set-obj" }, [this._el("span", { class: "mono", text: icon }), this._el("span"), rm]));
    });
    if (!draft.except_icons.length) objList.appendChild(this._el("div", { class: "muted small", text: this._t("ck_no_objs") }));
    const input = this._el("input", { class: "set-input", attrs: { type: "text", list: "pc-icons", placeholder: this._t("ck_icons_add_ph") } });
    const dl = this._el("datalist", { attrs: { id: "pc-icons" } });
    Array.from(new Set(flagged)).slice(0, 500).forEach((o) => dl.appendChild(this._el("option", { attrs: { value: o } })));
    const add = this._el("button", { class: "vb-btn small", text: this._t("ck_add"), attrs: { type: "button" } });
    const addFn = () => {
      const v = String(input.value || "").trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9_-]{0,31}:[a-z0-9][a-z0-9_.:-]{0,120}$/.test(v)) { input.classList.add("bad"); return; }
      if (!draft.except_icons.includes(v)) draft.except_icons = draft.except_icons.concat([v]);
      this._render();
    };
    add.addEventListener("click", addFn);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") addFn(); });
    card.append(this._el("div", { class: "set-sub", text: this._t("ck_icons_single") }), objList,
      this._el("div", { class: "set-add" }, [input, dl, add]));
    const fl = Array.from(new Set(flagged)).filter((x) => !draft.except_icons.includes(x));
    if (fl.length) card.appendChild(this._el("div", { class: "muted small set-p", text: this._ti("ck_icons_flagged", { l: fl.slice(0, 12).join(", ") + (fl.length > 12 ? " …" : "") }) }));
    return card;
  }

  // Icon-Bibliotheken, die im Browser angemeldet sind, an HA Percyta melden (gelten 30 Tage als installiert).
  _reportIconLibs() {
    try {
      const keys = Object.keys(window.customIcons || {}).concat(Object.keys(window.customIconsets || {}))
        .map((x) => String(x).toLowerCase()).filter((x) => /^[a-z0-9][a-z0-9_-]{0,31}$/.test(x));
      const list = Array.from(new Set(keys)).slice(0, 100);
      if (!list.length || !this._hass || !(this._hass.user || {}).is_admin) return;
      const sig = list.sort().join(",");
      if (sig === this._iconLibSig) return;
      this._iconLibSig = sig;
      this._ws({ type: "ha_percyta/icon_libs_seen", prefixes: list });
    } catch (e) { /* nur ein Hinweis – darf nie stören */ }
  }

  // ---------- Hintergrund-Aufträge: Fortschritt, Protokoll („Terminal“), Anzeige im Kopf ----------
  _fmtDur(sec) {
    if (sec == null || isNaN(sec)) return "—";
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")} h` : `${m}:${String(s).padStart(2, "0")} min`;
  }

  _jobLineText(l) {
    const raw = l.p || {};
    const p = Object.assign({}, raw);
    ["before", "after", "freed"].forEach((k) => { if (p[k] != null) p[k] = this._fmtBytes(p[k]); });
    ["rows", "left", "done", "n", "states", "events", "short", "long"].forEach((k) => { if (p[k] != null) p[k] = this._fmtInt(p[k]); });
    if (p.action) p.action = this._t("ja_" + p.action);
    if (p.code) p.code = this._errText({ error: p.code });
    if (p.scopes) p.scopes = String(p.scopes).split(",").map((x) => this._t("js_" + x)).join(", ");
    if (l.k === "item") {
      const parts = [["states", "jl_p_states"], ["short", "jl_p_short"], ["long", "jl_p_long"]]
        .filter(([k]) => raw[k]).map(([k, key]) => this._ti(key, { n: this._fmtInt(raw[k]) }));
      return this._ti("jl_item", { id: p.id, parts: parts.join(" · ") || "—", size: raw.size ? " (≈ " + this._fmtBytes(raw.size) + ")" : "" });
    }
    if (l.k === "cl_file") {
      return this._ti("jl_cl_file", { size: this._fmtBytes(raw.size), free: raw.free ? this._ti("jl_cl_file_free", { free: this._fmtBytes(raw.free) }) : "" });
    }
    if (l.k === "repack_tick") {
      let detail = "";
      if (raw.stage === "transfer") detail = this._ti("jl_repack_wal", { wal: this._fmtBytes(raw.wal || 0) });
      else if (raw.stage === "copy") detail = this._ti("jl_repack_detail", { used: this._fmtBytes(raw.used || 0) });
      return this._ti("jl_repack_tick", { t: this._fmtDur((raw.min || 0) * 60 + (raw.sec || 0)), detail });
    }
    if (l.k === "cl_size") {
      return this._ti("jl_cl_size", { before: p.before, after: p.after, freed: p.freed,
        wal: raw.wal && raw.wal > 50 * 1024 * 1024 ? this._ti("jl_cl_size_wal", { wal: this._fmtBytes(raw.wal) }) : "" });
    }
    if (l.k === "cl_pending") return this._ti("jl_cl_orphans", { n: p.n });
    if (l.k === "cl_keep_long") return this._t("jl_cl_orphans_none");
    if (l.k === "result") {
      return this._ti("jl_result", { rows: p.rows, size: raw.size ? this._ti("jl_result_size", { size: this._fmtBytes(raw.size) }) : "" });
    }
    if (p.size != null) p.size = this._fmtBytes(p.size);
    let text = this._ti("jl_" + l.k, p);
    if (l.k === "failed") {
      if (raw.msg) text += "\n" + this._ti("jl_failed_msg", { msg: raw.msg });
      if (raw.ids) text += "\n" + this._ti("jl_failed_ids", { ids: raw.ids });
      text += "\n" + this._t("jl_failed_hint");
    }
    return text;
  }

  // Fortschritts-Ansicht; update(job) aktualisiert sie (wird von _trackJob aufgerufen).
  _jobView() {
    const phase = this._el("div", { class: "jv-phase" });
    const bar = this._el("div", { class: "jv-bar" }, [this._el("span")]);
    const meta = this._el("div", { class: "jv-meta muted" });
    const toggle = this._el("button", { class: "jv-toggle", text: "▸ " + this._t("jv_details"), attrs: { type: "button" } });
    const term = this._el("pre", { class: "jv-term" });
    term.hidden = !this._jobDetailsOpen;
    if (this._jobDetailsOpen) toggle.textContent = "▾ " + this._t("jv_details");
    toggle.addEventListener("click", () => {
      term.hidden = !term.hidden;
      this._jobDetailsOpen = !term.hidden;
      toggle.textContent = (term.hidden ? "▸ " : "▾ ") + this._t("jv_details");
      if (!term.hidden) term.scrollTop = term.scrollHeight;
    });
    const hint = this._el("div", { class: "jv-hint muted" });
    const shrink = this._el("button", { class: "vb-btn small jv-shrink", text: this._t("jv_repack"), attrs: { type: "button" } });
    shrink.hidden = true;
    shrink.addEventListener("click", () => { this._closeModal(); this._cleanupDialog({ mode: "repack" }); });
    const node = this._el("div", { class: "jv" }, [
      this._el("div", { class: "jv-head" }, [phase, toggle]), bar, meta, term, hint, shrink,
    ]);
    node.update = (job) => {
      if (!job) return;
      const running = job.status === "running";
      if (job.status === "error" && term.hidden) {
        // Fehler sichtbar machen: Protokoll aufklappen.
        term.hidden = false;
        toggle.textContent = "▾ " + this._t("jv_details");
      }
      node.className = "jv " + job.status;
      phase.textContent = running
        ? `⏳ ${this._t("jp_" + (job.phase || "start"))}`
        : job.status === "done" ? "✅ " + this._t("jv_done") : "❌ " + this._t("jv_failed");
      const p = job.progress;
      const span = bar.firstChild;
      bar.classList.toggle("indet", running && p == null);
      span.style.width = (p == null ? (running ? 30 : 100) : p) + "%";
      const parts = [];
      if (p != null && running) parts.push(`${Math.floor(p)} %`);
      parts.push(this._ti("jv_elapsed", { t: this._fmtDur(job.elapsed) }));
      if (running && p != null && p > 2 && job.phase_elapsed > 3) {
        parts.push(this._ti("jv_eta", { t: this._fmtDur(job.phase_elapsed * (100 - p) / p) }));
      }
      meta.textContent = parts.join("  ·  ");
      const atBottom = term.scrollTop + term.clientHeight >= term.scrollHeight - 8;
      term.replaceChildren(...(job.lines || []).map((l) => this._el("span", {
        class: "jv-l" + (l.kind === "err" ? " err" : l.kind === "warn" ? " warn" : l.kind === "ok" ? " ok" : ""),
        text: `[${this._fmtDur(l.t).replace(/ (min|h)$/, "")}] ${this._jobLineText(l)}\n`,
      })));
      if (atBottom) term.scrollTop = term.scrollHeight;
      hint.textContent = running ? this._t("jv_hint") : "";
      shrink.hidden = job.status !== "done" || !(job.lines || []).some((l) => l.k === "repack_hint");
    };
    return node;
  }

  // Auftrag verfolgen: fragt alle 1,5 s den Stand ab, aktualisiert Fenster und Kopfzeile.
  _trackJob(job) {
    this._job = job;
    this._jobViews = (this._jobViews || []).filter((v) => v.isConnected);
    this._updateJobPill();
    if (!job || job.status !== "running" || this._jobTimer) return;
    const tick = async () => {
      this._jobTimer = null;
      const res = await this._ws({ type: "ha_percyta/job_status" });
      const j = res && res.job;
      if (!j) return;
      const wasRunning = this._job && this._job.status === "running";
      this._job = j;
      (this._jobViews || []).forEach((v) => v.update(j));
      this._updateJobPill();
      (this._jobWaiters || []).forEach((fn) => fn(j));
      if (j.status === "running") this._jobTimer = setTimeout(tick, 1500);
      else if (wasRunning) {
        this._jobWaiters = [];
        this._dbList = null;
        this._refreshSoon();
        clearTimeout(this._pillTimer);
        this._pillTimer = setTimeout(() => { this._jobPillHidden = j.id; this._updateJobPill(); }, 20000);
      }
    };
    this._jobTimer = setTimeout(tick, 800);
  }

  _updateJobPill() {
    const pill = this.shadowRoot.getElementById("job-pill");
    if (!pill) return;
    const j = this._job;
    if (!j || this._jobPillHidden === j.id) { pill.hidden = true; return; }
    pill.hidden = false;
    pill.className = "job-pill " + j.status;
    const run = j.status === "running";
    const hasP = j.progress != null && run;
    const pct = hasP ? Math.floor(j.progress) : run ? 0 : 100;
    let ring = pill.querySelector(".sp-ringw");
    if (!ring) {
      ring = this._el("span", { class: "sp-ringw" }, [this._el("span", { class: "sp-ring" }), this._el("span", { class: "sp-pct" })]);
      pill.replaceChildren(ring, this._el("span", { class: "jp-text" }));
    }
    ring.querySelector(".sp-ring").style.setProperty("--p", String(pct));
    ring.querySelector(".sp-pct").textContent = run ? (hasP ? String(pct) : "") : j.status === "done" ? "✓" : "!";
    pill.querySelector(".jp-text").textContent = this._t("ja_" + j.action) + (hasP ? ` · ${pct} %` : "");
  }

  _jobDialog() {
    const view = this._jobView();
    this._jobViews = (this._jobViews || []).concat([view]);
    view.update(this._job);
    const close = this._el("button", { class: "vb-btn", text: this._t("dlg_close") });
    close.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("jv_title") + " – " + this._t("ja_" + ((this._job || {}).action || "")), this._el("div", { class: "dlg" }, [view]), [close]);
  }

  // Startet eine Aktion als Hintergrund-Auftrag und zeigt den Fortschritt im Dialog.
  async _startJob(msg, ui, onOk, onErr) {
    [ui.run, ui.alt].forEach((b) => { if (b) b.disabled = true; });
    if (ui.cancel) ui.cancel.textContent = this._t("jv_close_bg");
    ui.status.className = "dlg-status";
    ui.status.replaceChildren();
    const res = await this._ws(Object.assign({}, msg, { background: true }));
    if (!res || res.error || !res.job) {
      ui.status.className = "dlg-status err";
      ui.status.textContent = this._t("dlg_error") + this._errText(res || {});
      if (ui.alt) ui.alt.disabled = false;
      if (ui.cancel) ui.cancel.textContent = this._t("dlg_close");
      if (onErr) onErr(res || {});
      return;
    }
    const view = this._jobView();
    ui.status.appendChild(view);
    view.update(res.job);
    requestAnimationFrame(() => view.scrollIntoView({ behavior: "smooth", block: "end" }));
    this._jobViews = (this._jobViews || []).concat([view]);
    this._jobPillHidden = null;
    this._jobWaiters = (this._jobWaiters || []).concat([async (j) => {
      if (j.id !== res.job.id || j.status === "running") return;
      if (ui.cancel) ui.cancel.textContent = this._t("dlg_close");
      if (ui.alt) ui.alt.disabled = false;
      if (j.status === "done") { if (onOk) await onOk(j.result || {}); }
      else if (onErr) onErr(j.error || {});
    }]);
    this._trackJob(res.job);
  }

  // Entitäten deaktivieren (z. B. dauerhaft nicht verfügbare).
  // Nicht verfügbare Entitäten: deaktivieren (umkehrbar) oder – wie „Löschen“ in HA – entfernen.
  async _disableDialog(preset, mode) {
    const states = (this._hass && this._hass.states) || {};
    const live = Object.keys(states).filter((k) => states[k].state === "unavailable" && !/^(automation|script)\./.test(k));
    // Wie die Kachel: Entitäten mit einem ausgenommenen Label und Befunde „Nicht verfügbar“, die als
    // Erlaubt/Bekannt markiert sind, bleiben draußen (aus einem Befund vorgewählte Entitäten immer drin).
    const dd = (this._data && this._data.data) || {};
    const fl = Array.isArray(dd.findings) ? dd.findings : [];
    const hiddenSet = new Set(((dd.findings_meta || {}).hidden_unavailable) || []);
    const closed = new Set(fl.filter((f) => f.type === "unavailable_entities" && f.status !== "open").map((f) => f.subject_ref));
    const ents = (this._hass && this._hass.entities) || {};
    const keep = new Set((preset || []).filter(Boolean));
    const ids = live.filter((k) => keep.has(k) || (!hiddenSet.has(k) && !closed.has((ents[k] && ents[k].platform) || k.split(".")[0])));
    const hiddenN = live.length - ids.length;
    const items = ids
      .map((k) => ({ id: k, name: (states[k].attributes || {}).friendly_name, exists: true, restored: !!(states[k].attributes || {}).restored, note: this._t("iss_unavailable") }))
      .sort((a, b) => a.id.localeCompare(b.id));
    const name = "ed-mode-" + Math.random().toString(36).slice(2);
    const radio = (val, label, hint) => {
      const r = this._el("input", { attrs: { type: "radio", name, value: val } });
      r.checked = (mode || "disable") === val;
      return { r, node: this._el("label", { class: "dlg-check" }, [r, this._el("span", {}, [this._el("span", { text: label }), this._el("span", { class: "dlg-check-h", text: hint })])]) };
    };
    const rDisable = radio("disable", this._t("ed_mode_disable"), this._t("ed_mode_disable_h"));
    const rRemove = radio("remove", this._t("ed_mode_remove"), this._t("ed_mode_remove_h"));
    const explainDisable = this._explain(this._t("ed_what"), [this._t("ed_w1"), this._t("ed_w2"), this._t("ed_w3")]);
    const explainRemove = this._explain(this._t("rm_what"), [this._t("rm_w1"), this._t("rm_w2"), this._t("rm_w3")]);
    const pk = this._picker({ multi: true, items, preset: preset || [], placeholder: this._t("pk_search"), pinned: true });
    const purgeData = this._check(this._t("dlg_reg_purge"), false);
    const backupSlot = this._el("div", {});
    const nsSlot = this._el("div", {});
    let backup = this._backupChooser(null, true);
    backupSlot.appendChild(backup);
    const backupApi = {
      get: () => backup,
      refresh: async () => {
        const info = await this._ws({ type: "ha_percyta/db_info", ids: [] });
        if (!info || info.error) return;
        const choice = backup.value();
        const sp = this._spaceState(info);
        backup.remove();
        backup = this._backupChooser(info, true);
        if (!(choice === "db_copy" && sp && !sp.fitsNew)) backup.setValue(choice);
        backupSlot.appendChild(backup);
      },
    };
    const removeOpts = this._el("div", {}, [purgeData.node, backupSlot, nsSlot]);
    const confirm = this._confirmCheck(this._t("ed_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    const body = this._el("div", { class: "dlg" }, [
      explainDisable, explainRemove,
      this._el("div", { class: "dlg-sub", text: this._t("ed_mode") }), rDisable.node, rRemove.node,
      this._el("div", { class: "dlg-field" }, [this._el("span", { text: this._t("ed_pick") }), pk.node]),
      hiddenN > 0 ? this._el("p", { class: "dlg-check-h", text: this._ti(hiddenN === 1 ? "ed_hidden1" : "ed_hidden", { n: hiddenN }) }) : null,
      removeOpts, confirm.node, status,
    ]);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open", text: this._t("ed_run") });
    run.disabled = true;
    const isRemove = () => rRemove.r.checked;
    const applyMode = () => {
      const rm = isRemove();
      explainDisable.hidden = rm;
      explainRemove.hidden = !rm;
      removeOpts.hidden = !rm;
      run.textContent = this._t(rm ? "rm_run" : "ed_run");
      run.classList.toggle("danger", rm);
      confirm.node.querySelector("span").textContent = this._t(rm ? "rm_confirm" : "ed_confirm");
      confirm.cb.checked = false;
      upd();
    };
    const upd = () => { run.disabled = !confirm.cb.checked || !pk.values().length || this._modalBusy; };
    [rDisable.r, rRemove.r].forEach((r) => r.addEventListener("change", applyMode));
    confirm.cb.addEventListener("change", upd);
    pk.onChange(upd);
    cancel.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("ed_title"), body, [cancel, run]);
    applyMode();
    backupApi.refresh();
    run.addEventListener("click", () => {
      if (pk.commitPending) pk.commitPending();
      const ids = pk.values();
      if (!ids.length) return;
      nsSlot.replaceChildren();
      const msg = isRemove()
        ? { type: "ha_percyta/registry_remove", ids: ids.slice(0, 200), purge_data: purgeData.cb.checked, backup: backup.value(), confirm: true }
        : { type: "ha_percyta/entity_disable", ids, confirm: true };
      const rm = isRemove();
      this._runModalAction(msg, { run, cancel, status }, async (res) => {
        confirm.cb.checked = false;
        upd();
        const nf = (rm && res && res.not_found) || [];
        if (nf.length) status.appendChild(this._el("div", { class: "dlg-warn", text: this._ti("rm_notfound", { n: nf.length, ids: nf.slice(0, 5).join(", ") + (nf.length > 5 ? " …" : "") }) }));
        if (rm) { this._dbList = null; backupApi.refresh(); }
        this._refreshSoon();
      }, (err) => {
        upd();
        if (rm && err && err.error === "no_space") this._noSpaceHelp(nsSlot, err, backupApi);
      });
    });
  }

  // Verwaiste Geräte entfernen (Integration existiert nicht mehr).
  _deviceDialog(finding) {
    const items = ((finding && finding.items) || []).map((i) => ({ id: i.ref, name: i.name, exists: true, note: this._ti("dv_ents", { n: i.count || 0 }) }));
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t("dv_what"), [this._t("dv_w1"), this._t("dv_w2"), this._t("dv_w3")]),
    ]);
    const pk = this._picker({ multi: true, items, preset: items.map((i) => i.id), placeholder: this._t("pk_search"), chipName: true });
    body.appendChild(this._el("div", { class: "dlg-field" }, [this._el("span", { text: this._t("dv_pick") }), pk.node]));
    const backup = this._backupChooser({ sqlite: false, backup_services: ["x"] }, true);
    backup.querySelectorAll(".dlg-warn").forEach((n) => n.remove());
    const copy = backup.querySelector('input[value="db_copy"]');
    if (copy) copy.closest("label").remove();
    const confirm = this._confirmCheck(this._t("dlg_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    body.append(backup, confirm.node, status);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("dv_run") });
    run.disabled = true;
    const upd = () => { run.disabled = !confirm.cb.checked || !pk.values().length || this._modalBusy; };
    confirm.cb.addEventListener("change", upd);
    pk.onChange(upd);
    cancel.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("dv_title"), body, [cancel, run]);
    run.addEventListener("click", () => this._runModalAction({ type: "ha_percyta/device_remove", ids: pk.values(), backup: backup.value(), confirm: true },
      { run, cancel, status }, async () => this._refreshSoon(), upd));
  }

  // Leere Bereiche/Etagen, ungenutzte Labels/Blueprints löschen (wie „Löschen“ in HA).
  _configDeleteDialog(finding) {
    const kind = CONFIG_DELETE[finding.type];
    const items = (finding.items || []).map((i) => ({ id: i.ref, name: i.name, exists: true, note: this._t("kind_" + kind) }));
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t("cfd_what"), [this._t("cfd_w1"), this._t("cfd_w2"), this._t("cfd_w3")]),
    ]);
    const pk = this._picker({ multi: true, items, preset: items.map((i) => i.id), placeholder: this._t("pk_search"), chipName: true });
    body.appendChild(this._el("div", { class: "dlg-field" }, [this._el("span", { text: this._t("cfd_pick") }), pk.node]));
    const backup = this._backupChooser({ sqlite: false, backup_services: ["x"] }, true);
    backup.querySelectorAll(".dlg-warn").forEach((n) => n.remove());
    const copy = backup.querySelector('input[value="db_copy"]');
    if (copy) copy.closest("label").remove();
    const confirm = this._confirmCheck(this._t("cfd_confirm"));
    const status = this._el("div", { class: "dlg-status" });
    body.append(backup, confirm.node, status);
    const cancel = this._el("button", { class: "vb-btn", text: this._t("dlg_cancel") });
    const run = this._el("button", { class: "fd-open danger", text: this._t("cfd_run") });
    run.disabled = true;
    const upd = () => { run.disabled = !confirm.cb.checked || !pk.values().length || this._modalBusy; };
    confirm.cb.addEventListener("change", upd);
    pk.onChange(upd);
    cancel.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("cfd_title_" + kind), body, [cancel, run]);
    run.addEventListener("click", () => this._runModalAction(
      { type: "ha_percyta/config_delete", kind, ids: pk.values(), backup: backup.value(), confirm: true },
      { run, cancel, status }, async () => { confirm.cb.checked = false; upd(); this._refreshSoon(); }, upd));
  }

  // Integrationen, die nicht laufen, neu laden.
  _reloadDialog(failing) {
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t("rl_what"), [this._t("rl_w1"), this._t("rl_w2"), this._t("rl_w3")]),
    ]);
    const list = this._el("div", { class: "rl-list" });
    (failing || []).forEach((f) => {
      const st = this._el("span", { class: "muted small", text: (f.params || {}).state || "" });
      const b = this._el("button", { class: "vb-btn small", text: this._t("rl_btn") });
      b.addEventListener("click", async () => {
        b.disabled = true;
        st.textContent = "…";
        const res = await this._ws({ type: "ha_percyta/entry_reload", entry_id: f.subject_ref });
        if (res && res.success) { st.textContent = "✔ " + (res.state || "ok"); st.className = "small ok-text"; }
        else { st.textContent = "⚠️ " + (res && res.state ? res.state : this._errText(res)); b.disabled = false; }
      });
      const domain = (f.params || {}).domain || "";
      const go = () => { this._closeModal(); this._navigate("/config/integrations/integration/" + domain); };
      const open = domain ? this._linkBtn(this._t("rl_open"), "/config/integrations/integration/" + domain, "vb-btn small", () => this._closeModal())
        : this._el("button", { class: "vb-btn small", text: this._t("rl_open"), attrs: { type: "button" } });
      open.setAttribute("title", this._t("rl_open_t"));
      const titleLink = this._el("button", { class: "rl-title", attrs: { type: "button", title: this._t("rl_open_t") } }, [
        this._el("span", { class: "f-res-title", text: String(f.subject) }),
        this._el("span", { class: "mono small muted", text: domain }),
      ]);
      titleLink.addEventListener("click", go);
      if (!domain) { open.disabled = true; titleLink.disabled = true; }
      list.appendChild(this._el("div", { class: "rl-row" }, [titleLink, st, b, open]));
    });
    if (!(failing || []).length) list.appendChild(this._el("div", { class: "empty", text: this._t("cc_clean") }));
    body.appendChild(list);
    const close = this._el("button", { class: "vb-btn", text: this._t("dlg_close") });
    close.addEventListener("click", () => { this._closeModal(); this._refreshSoon(); });
    this._openModal(this._t("rl_title"), body, [close]);
  }

  // Konfiguration prüfen (dieselbe Prüfung wie „Konfiguration prüfen“ in Home Assistant).
  async _checkConfigDialog() {
    const status = this._el("div", { class: "dlg-status busy", text: this._t("cfg_running") });
    const out = this._el("pre", { class: "cfg-out" });
    out.hidden = true;
    const body = this._el("div", { class: "dlg" }, [
      this._explain(this._t("cfg_what"), [this._t("cfg_w1"), this._t("cfg_w2")]),
      status, out,
    ]);
    const close = this._el("button", { class: "vb-btn", text: this._t("dlg_close") });
    close.addEventListener("click", () => this._closeModal());
    this._openModal(this._t("cfg_title"), body, [close]);
    let res;
    try {
      res = await this._hass.callApi("POST", "config/core/check_config");
    } catch (e) {
      status.className = "dlg-status err";
      status.textContent = this._t("dlg_error") + ((e && e.message) || String(e));
      return;
    }
    const valid = res && res.result === "valid";
    status.className = "dlg-status " + (valid ? "ok" : "err");
    status.textContent = valid ? this._t("cfg_ok") : this._t("cfg_bad");
    const text = [res && res.errors, res && res.warnings].filter(Boolean).join("\n\n");
    if (text) { out.textContent = text; out.hidden = false; }
  }

  // Kurzer, gut sichtbarer Erklärkasten „Was passiert?“ oben in Dialogen.
  _explain(title, lines) {
    return this._el("div", { class: "dlg-explain" }, [
      this._el("div", { class: "dlg-explain-t", text: "ℹ️ " + title }),
      this._el("ul", {}, lines.map((l) => this._el("li", { text: l }))),
    ]);
  }

  async _ackLog(keys, ack, btn) {
    if (btn) btn.disabled = true;
    const r = await this._ws({ type: "ha_percyta/log_ack", keys, ack });
    if (r && !r.error) await this._loadReport();
    else if (btn) { btn.disabled = false; btn.textContent = this._errText(r); }
    return r;
  }

  _sectionErrors(d) {
    const list = d.errors || [];
    const openList = list.filter((e) => !e.acked);
    const ackedN = list.length - openList.length;
    const showAcked = !!this._errShowAcked && ackedN > 0;
    const rows = [];
    list.forEach((e, i) => {
      if (e.acked && !showAcked) return;
      const dg = this._errDiag(e, d);
      const ack = e.key ? this._el("button", {
        class: "vb-btn small er-ack" + (e.acked ? " er-acked" : ""), text: e.acked ? "↺" : "✓",
        attrs: { type: "button", title: e.acked ? this._t("er_unack_t") : this._t("er_ack_t"), "data-key": e.key, "data-ack": e.acked ? "0" : "1" },
      }) : null;
      rows.push([
        { text: e.timestamp ? new Date(e.timestamp).toLocaleString() : "", sort: e.timestamp || "" },
        this._el("span", { class: "mono", text: e.source || "" }),
        { text: (e.count || 1) + "×", sort: e.count || 1 },
        { node: this._el("span", { class: "er-msg", text: e.message || "", attrs: { "data-ei": String(i) } }), sort: e.message || "" },
        { node: this._el("span", { class: "er-kind", text: (dg.domain ? dg.domain + " · " : "") + this._t("dg_" + dg.key + "_k") }), sort: dg.key },
        { node: this._el("span", { class: "er-btns" }, [ack, this._el("button", { class: "vb-btn small er-go", text: "›", attrs: { type: "button", title: this._t("er_click"), "data-ei": String(i) } })]), nosrch: true },
      ]);
    });
    const table = this._table([this._t("th_time"), this._t("th_source"), this._t("th_count"), this._t("th_message"), this._t("er_kind"), ""], rows,
      { memKey: "errors", cols: [{}, {}, {}, {}, { cls: "er-kind-col" }, { nosort: true }] });
    table.classList.add("err-table");
    table.addEventListener("click", (ev) => {
      const ab = ev.target.closest(".er-ack");
      if (ab) { ev.stopPropagation(); this._ackLog([ab.dataset.key], ab.dataset.ack === "1", ab); return; }
      const tr = ev.target.closest("tr");
      const n = tr && tr.querySelector("[data-ei]");
      if (n && tr.parentNode.tagName === "TBODY") this._errorDialog(list[parseInt(n.dataset.ei, 10)], d);
    });
    // Quittieren wie bei Befunden: Ein quittierter Fehler verschwindet, bis er erneut auftritt.
    const tools = [];
    const ackKeys = openList.map((e) => e.key).filter(Boolean);
    if (ackKeys.length > 1) {
      const all = this._el("button", { class: "vb-btn small", text: this._ti("er_ack_all", { n: ackKeys.length }), attrs: { type: "button" } });
      let armed = false;
      all.addEventListener("click", () => {
        if (!armed) { armed = true; all.textContent = this._t("er_ack_all_sure"); all.classList.add("danger-btn"); return; }
        this._ackLog(ackKeys, true, all);
      });
      tools.push(all);
    }
    if (ackedN) {
      const tg = this._el("button", { class: "vb-btn small", text: showAcked ? this._t("er_hide_acked") : this._ti("er_show_acked", { n: ackedN }), attrs: { type: "button" } });
      tg.addEventListener("click", () => { this._errShowAcked = !showAcked; this._render(); });
      tools.push(tg);
    }
    const bar = this._el("div", { class: "log-bar er-bar" }, [this._el("span", { class: "muted small", text: this._t("er_click") + " " + this._t("er_ack_note") }), ...tools]);
    const kids = [bar];
    if (!openList.length && !showAcked) kids.push(this._el("div", { class: "muted small er-allacked", text: this._t("er_all_acked") }));
    if (rows.length) kids.push(table);
    return this._section(this._t("sec_errors"), openList.length, this._el("div", {}, kids), true);
  }

  // Einordnung eines Log-Fehlers: betroffene Integration + wahrscheinliche Ursache (Faustregeln).
  _errDiag(e, d) {
    const msg = String(e.message || "");
    const exc = String(e.exception || "");
    const text = `${msg}\n${exc}`;
    const generic = new Set(["sensor", "binary_sensor", "switch", "light", "climate", "cover", "number", "select", "button", "fan", "lock",
      "media_player", "camera", "text", "event", "update", "weather", "vacuum", "water_heater", "device_tracker", "notify", "scene",
      "siren", "valve", "lawn_mower", "image", "date", "time", "datetime", "todo", "calendar", "alarm_control_panel", "humidifier",
      "conversation", "intent", "homeassistant", "http", "websocket_api", "frontend", "logger", "system_log", "recorder"]);
    let domain = null;
    let custom = false;
    const pats = [/with platform ([a-z0-9_]+)/, /setting up ([a-z0-9_]+) platform/, /integration '([a-z0-9_]+)'/, /Requirements for ([a-z0-9_]+) not found/];
    for (const re of pats) { const m = msg.match(re); if (m && !generic.has(m[1])) { domain = m[1]; break; } }
    const cm = `${msg}\n${e.source || ""}\n${e.name || ""}\n${exc}`.match(/custom_components[./]([a-z0-9_]+)/);
    if (!domain && cm) domain = cm[1];
    if (!domain) {
      const nm = String(e.name || "").match(/^homeassistant\.components\.([a-z0-9_]+)/) || String(e.source || "").match(/(?:^|\/)components\/([a-z0-9_]+)\//);
      if (nm && !generic.has(nm[1])) domain = nm[1];
    }
    if (domain && cm && cm[1] === domain) custom = true;
    if (domain && /custom integration/.test(msg)) custom = true;
    const rules = [
      ["dep", /Requirements for|Unable to install package|No module named|ModuleNotFoundError|ImportError|unsatisfiable/i],
      ["auth", /\b401\b|\b403\b|Unauthori[sz]ed|Access Denied|Forbidden|invalid[_ ](?:auth|credentials|token|api[_ ]?key)|authenticat\w* fail|login fail/i],
      ["net", /timed? ?out|Timeout|Max retries|HTTPS?ConnectionPool|Connection ?(?:Error|refused|reset|aborted)|Cannot connect|ClientConnectorError|Name or service not known|No route to host|unreachable|NewConnectionError|getaddrinfo|ServerDisconnected/i],
      ["tmpl", /TemplateError|UndefinedError|Template variable (?:error|warning)|rendering template/i],
      ["entity", /Error adding entit|does not generate unique IDs|already exists|unique[_ ]?id/i],
      ["code", /AttributeError|TypeError|KeyError|IndexError|NameError|ZeroDivisionError|has no attribute|unsupported operand|not subscriptable|NoneType/],
      ["setup", /Error while setting up|Setup failed|Error setting up entry|Unable to set up|failed to set up/i],
      ["fetch", /Error fetching|Error requesting|Error updating|update_coordinator/i],
    ];
    let key = "generic";
    for (const [k, re] of rules) { if (re.test(k === "fetch" ? `${text}\n${e.source || ""}` : text)) { key = k; break; } }
    if (key === "generic" && custom) key = "custom";
    const entries = (d && d.integrations ? d.integrations : []).filter((i) => domain && i.domain === domain);
    if (entries.some((i) => i.is_custom)) custom = true;
    if (key === "generic" && custom) key = "custom";
    return { key, domain, custom, entries };
  }

  _errorDialog(e, d) {
    if (!e) return;
    const dg = this._errDiag(e, d);
    const kv = (label, value, mono) => value ? this._el("div", { class: "er-kv" }, [
      this._el("span", { class: "muted", text: label }), this._el("span", { class: mono ? "mono" : "", text: String(value) }),
    ]) : null;
    const steps = this._t("dg_" + dg.key + "_s");
    const intLabel = dg.domain ? `${dg.domain} · ${dg.custom ? this._t("er_custom") : this._t("er_core")}` : this._t("er_unknown");
    const body = this._el("div", { class: "dlg er-dlg" }, [
      this._el("div", { class: "er-message" }, [this._el("div", { class: "muted small", text: this._t("er_msg") }), this._el("div", { class: "mono", text: e.message || "" })]),
      this._el("div", { class: "er-grid" }, [
        kv(this._t("er_int"), intLabel),
        kv(this._t("er_src"), e.source, true),
        kv(this._t("er_logger"), e.name, true),
        kv(this._t("er_count"), (e.count || 1) + "×"),
        kv(this._t("er_last"), e.timestamp ? this._fmtDateTime(e.timestamp) : ""),
        kv(this._t("er_first"), e.first && e.first !== e.timestamp ? this._fmtDateTime(e.first) : ""),
      ]),
      this._el("div", { class: "dlg-explain er-diag" }, [
        this._el("div", { class: "dlg-explain-t", text: this._t("er_cause") }),
        this._el("div", { style: "margin:4px 0 8px;line-height:1.5;font-size:13.5px", text: this._t("dg_" + dg.key + "_c") }),
        this._el("div", { class: "dlg-explain-t", text: this._t("er_steps") }),
        this._el("ol", {}, (Array.isArray(steps) ? steps : [steps]).map((x) => this._el("li", { text: x }))),
      ]),
    ]);
    if (e.exception) {
      const det = this._el("details", { class: "er-trace" }, [
        this._el("summary", { text: this._t("er_trace") }),
        this._el("pre", { class: "cfg-out", text: e.exception }),
      ]);
      body.appendChild(det);
    }
    body.appendChild(this._el("div", { class: "note muted small", style: "margin-top:10px;line-height:1.5", text: this._t("er_note") }));
    const btns = [];
    const mk = (label, fn, cls) => { const b = this._el("button", { class: cls || "vb-btn", text: label, attrs: { type: "button" } }); b.addEventListener("click", fn); btns.push(b); return b; };
    const copy = mk(this._t("er_copy"), async () => {
      const ok = await this._copyText(`${e.source || ""}: ${e.message || ""}${e.exception ? "\n" + e.exception : ""}`);
      copy.textContent = ok ? this._t("er_copied") : "⚠️";
    });
    if (dg.domain) btns.push(this._linkBtn(this._t("er_open_int"), "/config/integrations/integration/" + dg.domain, "vb-btn", () => this._closeModal()));
    if (dg.entries.length) {
      mk(this._t("er_reload"), () => this._reloadDialog(dg.entries.map((i) => ({
        subject_ref: i.entry_id, subject: i.title || i.domain, params: { domain: i.domain, state: i.state },
      }))));
    }
    btns.push(this._linkBtn(this._t("er_logs"), "/config/logs", "vb-btn", () => this._closeModal()));
    if (e.key) {
      const ab = mk(e.acked ? this._t("er_unack") : this._t("er_ack"), async () => {
        const r = await this._ackLog([e.key], !e.acked, ab);
        if (r && !r.error) this._closeModal();
      });
      ab.title = e.acked ? this._t("er_unack_t") : this._t("er_ack_t");
    }
    const close = mk(this._t("dlg_close"), () => this._closeModal());
    close.className = "vb-btn";
    this._openModal(this._t("er_title"), body, btns);
  }
}

customElements.define("ha-percyta-panel", HaPercytaPanel);
