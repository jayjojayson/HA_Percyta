<p align="center">
  <img src="docs/logo.png" alt="HA Percyta Logo" width="200">
</p>

<h1 align="center">HA Percyta</h1>

<p align="center">Home Assistant Permissions, Privacy &amp; Data Center</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-custom-orange.svg" alt="HACS"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/releases"><img src="https://img.shields.io/badge/version-1.3.0-blue.svg" alt="Version"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/actions/workflows/validate.yml"><img src="https://github.com/jayjojayson/HA_Percyta/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/releases"><img src="https://img.shields.io/github/downloads/jayjojayson/HA_Percyta/total.svg" alt="Downloads"></a>
  <a href="https://github.com/jayjojayson/HA_Percyta/blob/main/LICENSE"><img src="https://img.shields.io/github/license/jayjojayson/HA_Percyta.svg" alt="License"></a>
  <a href="docs/README_de.md"><img src="https://img.shields.io/badge/Sprache-Deutsch-red.svg" alt="Deutsch"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/language-English-blue.svg" alt="English"></a>
</p>

<p align="center"><a href="https://jayjojayson.github.io/HA_Percyta/"><b>📖 Documentation</b></a> – everything about HA Percyta with screenshots (English &amp; German)</p>

**Home Assistant integration** – scans **locally** all integrations, apps,
custom cards, blueprints, users, tokens and stored API keys/secrets, and evaluates
system access (GPS, camera, root/supervisor …). Since **v1.1.x** it also captures
**disk space, CPU and RAM usage**. Since **v1.2.2** it is also a **maintenance tool**: the care center,
automation findings and database tools let you inspect, clean up and maintain your whole Home Assistant
system from one panel.

> Runs entirely **inside** Home Assistant and reads all data directly via the internal
> `hass` object. **No token and no URL required.**
> Scans are **read only**. Changes only happen through the **action buttons** added in v1.2.2
> (database tools, removing orphaned entities, revoking tokens, turning automations on/off) –
> and only when you start them yourself, with confirmation and (where it matters) a backup first.

## Demo video (30 s)

<p align="center">
  <img src="docs/percyta_demo.gif" alt="HA Percyta demo" width="100%">
  <br><sub>Demo (in full quality: <a href="docs/percyta_demo.mp4">docs/percyta_demo.mp4</a>) – maintenance need with “Why?”, care center, the compact box list, automation findings, database clean-up with live progress, log errors with diagnosis, secured secrets</sub>
</p>

## Screenshots

<p align="center">
  <img src="docs/example.png" alt="Overview: key figures, risk &amp; privacy, care center preview and all sections – tinted in their status colour" width="100%">
  <br><sub>Overview: key figures, risk &amp; privacy, care center preview and all sections – tinted in their status colour</sub>
  <br><br>
  <img src="docs/example2.png" alt="Care center: maintenance need with trend, progress and one tile per topic in its status colour" width="100%">
  <br><sub>Care center: maintenance need with trend, progress and one tile per topic in its status colour</sub>
  <br><br>
  <img src="docs/example3.png" alt="Finding detail: diagnosis, step-by-step solution and direct links to fix it" width="100%">
  <br><sub>Finding detail: diagnosis, step-by-step solution and direct links to fix it</sub>
  <br><br>
  <img src="docs/example4.png" alt="Reports: findings by category, filter by status and severity" width="100%">
  <br><sub>Reports: findings by category, filter by status and severity</sub>
</p>

## Features

- **🧭 Reports** – turns the scan into a to-do list: every finding comes with an
  **observation, possible cause, impact and step-by-step instructions**, plus a button that
  jumps to the right place in Home Assistant. Clicking a finding opens a **detail view**
  (diagnosis, affected objects, technical data, previous/next finding). Findings are
  grouped by common cause (e.g. an integration that is not running instead of dozens of
  single unavailable entities) and sorted by severity. Covered:
  - **Security & privacy** – unused long-lived tokens, integrations rated high risk, apps with
    far-reaching rights, backup missing/outdated. Stored credentials of integrations are **not** a finding (since
    1.2.5) – integrations need them; you can still review them in the *API keys, tokens & secrets* box of the overview.
  - **🤖 Automations & scripts** (new in 1.2.2) – answers *“which automations don't run, and why?”*:
    - **Invalid configuration** – Home Assistant rejected it on load (incl. the exact error message,
      e.g. a missing blueprint or a misspelled trigger); it is “unavailable” and never runs.
    - **Errors while running** – the last run aborted with an error (from the stored traces:
      message, failing step, time; link straight to the trace).
    - **Runs skipped** – triggered while still running (mode `single`/max reached), so triggers got lost.
    - **Problematic references** – per automation/script: entities that do **not exist**, are
      **disabled**, **orphaned** or **unavailable**, deleted **devices** and **areas**, **unknown actions**
      (e.g. a deleted script or an uninstalled integration) and entities used in **templates**
      (`states('…')`, `is_state(…)`, `states.domain.object` …) – each with the part (trigger,
      condition, action) and the exact location. Missing entities link to the matching
      *broken reference* finding. Also: a **“Triggered by” condition** (trigger ID) that names an ID none
      of the automation's triggers has – that branch can never run.
    - **Turned off** – automations that are switched off and therefore never run.
    - **Not triggered for 90+ days** – now with the reason from the traces when the trigger fired but
      the conditions blocked it. If the traces show failed runs within that time, the automation was triggered –
      then only *Errors while running* is shown.
  - **Broken references** – automations/scripts that point to entities which do not exist
    (with the exact location in the configuration), integrations that are not running.
  - **Unused & orphaned** – unavailable entities per integration, orphaned entities (still
    registered, no longer provided).
  - **Storage & upkeep** – storage almost full, database hotspots, **orphaned database data**
    (history/statistics of entities that no longer exist), updates available.
  - **🧩 Configuration** (new in 1.2.3) – **dashboards** whose cards point to entities or areas that no longer
    exist (with view › card), **dashboard resources** listed more than once (e.g. an old `?v=` version of a
    custom card) or whose local file is missing, the **energy dashboard** using sensors that no longer exist,
    **areas** whose temperature/humidity sensor is gone, **empty areas** and **floors**, **unused labels** (labels
    HA Percyta ignores count as used) and **unused blueprints**. Empty areas/floors and unused labels/blueprints
    can be deleted right from the finding (*🗑️ Delete …*, works like “Delete” in HA, checked again before, HA
    backup pre-selected). The care center shows a tile *Configuration & dashboards* – it does **not** count
    towards the maintenance need. Idea credit: these checks were inspired by the community project
    [Spook](https://github.com/frenck/spook); HA Percyta implements them independently (no code taken over).
  - **Manage:** mark as *allowed*, *snooze* (7/30/90 days), *hide* or *reopen* – for single
    findings or a whole selection, with an optional note. Status is stored **only in
    HA Percyta**; nothing is changed in Home Assistant. A collapsible note *“What do Open, Allowed, Snoozed and
    Hidden mean?”* in the box explains each status: **Open** = new or still existing; **Allowed** = checked and
    consciously accepted, no longer counted as open but still checked with every scan; **Snoozed** = put aside for
    7/30/90 days, then open again if the problem still exists; **Hidden** = hidden until you reopen it. Once a problem is
    really fixed, the finding leaves every status with the next scan and appears under *Recently resolved*.
  - **Affected objects** in the finding details: the **ID is clickable** – entities open their Home Assistant
    detail dialog (settings, history), devices and areas their HA page; a **copy button** copies the ID.
    *Open in Home Assistant* and the ID links are real links – Ctrl/Cmd-click opens them in a new tab. Since 1.2.4
    a click or right-click on any target in Home Assistant opens a small **link menu**: open here (leaves the
    panel), open in a new tab, copy, plus fitting extra targets (e.g. *Open entity* as a dialog, device list,
    integration, trace, logbook). Since 1.2.6 a right-click on a row in **Installed integrations** or **Apps** opens
    the same menu for that integration or app (open, new tab, copy link, devices/entities or the app log).
  - **Recently resolved (last 30 days)** – every entry is **clickable** (new in 1.2.2): it shows what
    the problem was, the affected objects *as they were* incl. a **“Now”** column with their current
    state, the technical data and a **history timeline** (first observed → which objects were added or
    fixed over time → resolved), plus how long the finding existed. Open findings have the same
    **History** tab; since 1.2.4 the diagnosis ends with **Straight to the fix** (buttons to the trace, entity,
    device, integration …), the *Recently resolved* list has pages of 10 and *Clear history*, and the History tab starts with *First observed* and *Last observed*. The *At a glance*
    box of an open finding shows *Last observed*: for automation runs the last occurrence, otherwise the
    last scan that still found it.

- **🧽 Care center** – the maintenance view of your system: a **maintenance need** score (0 % = all fine)
  relative to the size of your installation with a *“Why?”* breakdown, one tile per topic (orphaned data,
  entities and devices, unavailable entities, failing integrations, automation problems, findings, tokens,
  repairs, log errors, updates, last HA backup and last Percyta backup with their size, database, configuration check) and direct
  actions. Each tile is tinted in the colour of its state (green = all clean, orange = open tasks, blue = information/check). See [Care center](#-care-center-v122).
- **❗ Important errors** – errors and critical messages from the HA system log; each entry is clickable
  and shows the affected integration, a possible cause and suggested fixes. See
  [Important errors with diagnosis](#-important-errors-with-diagnosis-v122).
- **Integrations** – all config entries with state, source, custom flag, IoT class,
  dependencies, entity and device counts. Clicking the entity/device count jumps straight
  to the matching filtered view in Home Assistant.
- **API keys & secrets** – detects keys/tokens/passwords stored in integration data
  (the credentials integrations store during setup, incl. nested OAuth tokens – not
  `secrets.yaml`). **Hardened in 1.2.2:**
  - Values are **always masked on the server** (fixed length, at most the last 2–4 characters) –
    plain text never ends up in the scan data, the Markdown report, sensors/attributes, the
    recorder or the HTML export.
  - **Show** / **Copy** fetch a single value on click via an admin-only WebSocket command; only
    fields detected as secrets can be read (no arbitrary config). Max. 10 requests per minute
    and user; every request is **logged** (who, when, which field – never the value) and visible
    in the box as *“Log: secret access”* plus in the HA log.
  - A shown value **disappears after 20 seconds**, when another value is shown, when the panel
    is re-rendered or left, and when the browser tab goes to the background. *Copy* writes to
    the clipboard without displaying anything.
  - The panel never inserts data as HTML (no `innerHTML` sinks, text only), and links from
    scan data are only followed if they are internal HA paths or `http(s)` – `javascript:`
    and similar are ignored. Plain-text display can be **switched off completely** in the options.
- **Apps** – via the Supervisor API: which apps have `full_access`,
  `privileged`, host network, Docker API, GPIO/USB, supervisor role, etc. – including
  runtime resources (CPU/RAM per app) and the **data size per app** (app data + app
  configuration as reported by the Supervisor, without the Docker image).
- **System access analysis** – does an integration/app need GPS, camera, network,
  database or even root/system rights?
- **💾 Storage & System** – total disk (used/free), RAM and swap usage, CPU load +
  load average, **system storage by category** (system, apps, media, backups … via
  Supervisor, incl. the total of all custom cards) plus a breakdown of the largest storage consumers under `/config`
  (recorder database, backups, custom components, media, www …) including the disk
  footprint of each custom integration.
- **📊 Inventory & Health** – number of automations, scripts, scenes, helpers, areas, floors
  and labels, unavailable/disabled/hidden entities (incl. a breakdown of unavailable entities
  by integration), **available updates** with installed and new version, **disabled entities
  by integration** (collapsible), plus entities by domain. The overview cards link straight to
  the matching page in Home Assistant (automations, scripts, scenes, helpers, areas, entities,
  updates).
- **🗄️ Database (Recorder)** – which entities fill the database the most: number of rows per
  entity (states) and per statistic (long-term/short-term statistics) incl. totals. The top 30
  of each are listed; a click opens the history. The
  analysis is recalculated at most once per hour.
  - **🛠️ Edit database** (new in 1.2.2) – see [Database tools](#database-tools).
  - **🧟 Orphaned data** – entity IDs with history/statistics in the database that no longer exist
    in Home Assistant, with row counts; select and delete them in one go. Since 1.2.8 **✓** marks an entry as
    *intended* – e.g. entities their integration removes while unavailable and creates again later (labels cannot be
    used there because the entity no longer exists). Intended entries no longer count (finding, care center, care score);
    The window *Delete data from the database* has the same **✓** (column *Intended*). *Show intended* lists them,
    **↺** removes the mark.
- **💾 Last HA backup** – time, age, size and name of the most recent backup right below the
  version line (click opens the backup page; older than 7 days is highlighted).
- **Custom cards** – all Lovelace resources (custom card URLs) incl. storage size
  (resolved via the file path; for HACS cards the folder size); the total is also shown
  under system storage by category.
- **Blueprints** – all registered automation/script blueprints incl. file size.
  Custom cards and blueprints are shown as collapsible tables inside the “Storage & System” box.
- **Users & tokens** – owner/admin, groups, long-lived tokens incl. last usage.
- **Risk rating** – automatic classification 🟢 Low / 🟡 Medium / 🔴 High, incl. a
  collapsible “Why?” explanation card that justifies the current distribution from the data.
  The level can be **overridden manually per integration** (the “Adjust” selector in the
  integrations table, e.g. when a weather service is flagged High only because of a camera
  entity). The change is shown immediately (table and counters); dependent findings follow with a scan
  in the background.
- **Sensors & button** – key figures as sensors (incl. CPU, RAM and disk usage),
  manual scan via button.
- **Report panel** – boxes as a compact grouped list, switchable between full screen width and
  a narrow view, sortable tables, a global search across all tables (incl. the *Reports* box; the
  *Reports* box in the care center is not affected by it), plus toggles for
  single/accordion mode and “expand/collapse all”. UI is **bilingual (DE/EN)** – follows
  the HA language automatically.
- **New since last scan** – new integrations/apps/custom cards/blueprints/users are
  flagged (“NEW” badge). The note in the header states **what** is new (e.g. “1 integration,
  1 custom card”) and lists the names; clicking a type jumps to the matching section. A
  **“New findings”** sensor and the `ha_percyta_new_findings` event (incl. type and names)
  enable automations. Updated custom cards are not counted as new.
- **Auto scan** – optional at a configurable interval.
- **Fast startup** – HA Percyta does not slow down Home Assistant's startup: setup only registers sensors, services
  and the panel; stored data loads in the background. The first scan runs as soon as you open HA Percyta in the sidebar –
  at the latest about 60 seconds after Home Assistant has started (right away when the integration is reloaded).
- **Markdown report** – optional file export per scan.

> **Logo/branding:** The integration ships its own brand images (`custom_components/ha_percyta/brand/`). Home Assistant supports local brand images for custom integrations from **2026.3** – on older versions the logo will not show in the UI.

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jayjojayson&repository=HA_Percyta&category=integration)

Or add `https://github.com/jayjojayson/HA_Percyta` manually in HACS as a custom repository (category *Integration*), install **HA Percyta** and restart Home Assistant.

### Manual

1. Copy the folder `custom_components/ha_percyta` to `/config/custom_components/`:
   ```bash
   cp -r custom_components/ha_percyta /config/custom_components/
   ```
2. **Restart** Home Assistant.
3. **Settings → Devices & Services → + Add Integration → HA Percyta**.
4. Choose options (all with sensible defaults) and save.

> **Alternative (ZIP):** Every GitHub release automatically includes the file `ha_percyta.zip`.
> Extract its contents directly into `/config/custom_components/ha_percyta/` (the
> `manifest.json` sits at the top level of the ZIP) and restart Home Assistant.

> **Note:** HA Percyta requires no additional Python packages. For exact CPU/RAM values it
> uses `psutil` if already present in the HA system – otherwise a built-in fallback
> (`/proc`, `shutil`) is used.

## Options

| Option | Meaning | Default |
|---|---|---|
| Include apps | Scan apps via Supervisor (HA OS/Supervised only) | ✅ |
| Detect API keys | Find secrets in integration data | ✅ |
| Errors from system log | Include important errors (no warnings) | ✅ |
| Analyse storage, CPU & RAM | Capture system/storage usage | ✅ |
| Allow showing secrets | Admins may show/copy a single secret in plain text in the panel (logged). Values are always masked everywhere else. | ✅ |
| Labels whose objects are not rated | Home Assistant labels (e.g. *Seasonal*); entities, devices, areas, automations and scripts with one of them create no findings | – |
| Write report | Save a Markdown report per scan (the last 20 are kept) | ✅ |
| Output directory | Destination of report files | `custom_components/ha_percyta/output` |
| Auto scan | Scan automatically on a schedule | ❌ |
| Interval | Seconds between auto scans (min. 300) | 3600 |

Options can be changed at any time via **Configure** on the integration.

## Usage

- **Report directly in HA:** the sidebar shows an entry **“HA Percyta”** – the report
  is rendered in a modern view across the **full screen width** with stat cards, risk
  distribution and collapsible sections (no MD file needed). The boxes are shown as a **compact list in two
  groups** – *Security & privacy* and *System & details*: per row a Home Assistant icon, the title, a key
  fact (e.g. “182 installed · 14 custom”) and a coloured status on the right. A click expands the content
  right below.
  - **View toggles:** *Single* (multiple boxes open), *Accordion* (opening one closes the
    previous), *Wide/Narrow* (full width ↔ centered narrow view) and *Expand/collapse all*.
    The choice is remembered.
  - **Global search:** the search box filters across all tables; boxes with matches open
    automatically, empty ones are hidden.
  - **Sortable tables:** click a column header to sort ascending/descending.
  - Buttons for *Rescan* and **Download as MD/HTML**, plus a button on the right of the
    header to show/hide the HA sidebar, are built in.
  - **Fixed header & quick navigation** (new in 1.2.4): the header stays visible while scrolling; two icon
    buttons next to the menu switch between *Overview* and *Care center*.
  - **Scan progress** (new in 1.2.4): while a scan runs, a ring next to *Rescan* shows the current
    step, the percentage and the approximate time left. The estimate uses how long each step took in
    the previous scan (first scan after a restart: step x of y). A scan started elsewhere (automatic
    scan, button entity) ends with *Show new results*.
  - **View is preserved:** when a scan runs in the background the panel only refreshes the
    data – open boxes, sorting and scroll position stay as they are. The last view (open boxes,
    sorting) is remembered in the browser and applies again when you leave the panel and come
    back later.
  - **Automatic scan on open:** opening the panel from the sidebar runs a fresh scan
    automatically; after that you can trigger one manually via *Rescan*.
- **🧭 Reports:** the third box of the report (after *Storage & System* and *Inventory & Health*). The category tiles filter the list, the tabs
  switch between *Open / Allowed / Snoozed / Hidden*. Tick findings (or *Select all*) and use the
  bulk action buttons. **Search** (new in 1.2.4): the search field also searches
  the affected objects and technical data of every finding – e.g. enter an entity ID to see every finding that
  refers to it; a match inside the affected objects is shown in the row and highlighted in the detail view.
  A click on a finding opens its detail view with
  *Esc* or the back button returning you to exactly the place you left (open boxes, scroll position).
  **Limits and assumptions:** references are checked for automations and scripts
  (entity IDs under `entity_id`, blueprint inputs, `device_id`, `area_id`, actions and common
  template functions) – not for scenes. Parts switched off with `enabled: false` are not checked, and placeholders such as
  `this.entity_id` (e.g. from the auto-entities card) do not count as entities. Run errors and skipped runs come from the
  traces Home Assistant keeps per automation/script (by default the last 5 runs). Failed runs from before a change stay
  stored until new runs replace them – if the automation was changed since, the finding is only *low* until the next run.
  Thresholds: 90 days without trigger, token never used (14 days grace), backup older than 7 days,
  storage ≥ 85 %, a database entity with ≥ 10 % of all state rows (min. 50,000). Findings are only
  shown when their data source could be read in the scan; the reference check is skipped while Home
  Assistant is still starting.
- **Intended states & large installations** – HA Percyta only uses Home Assistant's own mechanisms, no
  tool-specific exception lists:
  - **Disabled** integration entries, devices and entities are never rated. A device that is off or in the drawer on
    purpose: disable its integration entry in HA.
  - **Labels:** the Reports box explains it step by step under **“🏷️ Intended exceptions with labels”**: create a
    label in HA (e.g. *Seasonal*), assign it to the device, entity, area, automation or script, tick it there and
    choose **“Save & rescan”** (same setting as *“Labels whose objects are not rated”* in the options and the
    **Labels** box under *Checks & exceptions*). Entities,
    devices, areas, automations and scripts with such a label create no findings (a label on the device or the area
    is enough). The Reports box says how many objects were not rated. The label filter lists all HA labels with the
    number of findings.
  - **Safety automations** (triggers on a water, smoke, gas, CO, safety, problem, tamper, heat or cold sensor or an
    alarm panel) are not reported as *not triggered for 90+ days* – they should ideally never fire.
  - **Rating:** unavailable entities are always *low*; an integration that HA keeps retrying (`setup_retry`,
    usually the device is offline) is *medium* instead of *high*.
  - **Area and label filters** in the Reports box show only the findings of one room or label; the affected
    objects have an *Area* column.
  - **Shorter texts:** the detail shows the observation and *What to do*; cause and impact open with
    *Why & impact*. A note *“Intended?”* explains how to mark an intended state with HA's own means.
  - **Buttons say what they open** – *Open entity*, *Edit automation*, *Open trace*, *Open integration*,
    *Open device list* … (hover shows the exact target). Groups with exactly one object open that object;
    a link to the whole entity list is no longer used.
- **💾 Storage & System:** dedicated section with cards for disk usage, free space, RAM and
  CPU, the system storage by category, and the breakdown of the largest consumers.
- **Cloud data flow:** dedicated section showing which integrations send data to
  external/cloud services.
- **Token hygiene:** long-lived tokens never used or unused for a long time (> 90 days) are
  flagged (candidates for revocation) – incl. the *“Unused tokens”* sensor.
- **Scan interval on the device:** the device page offers the select **“HA Percyta scan
  interval”** with *Manual / Hourly / Daily / Weekly / Monthly*. The sensors **“Last scan”**
  and **“Next scan”** transparently show when the next automatic run is due.
- **Button “HA Percyta start scan”** triggers a scan immediately.
- **Sensors:** security findings, **open findings**, integrations, apps, API keys & secrets, CPU usage,
  RAM usage, disk usage and free disk space (with detail attributes such as high-risk
  domains, root apps or total/free GiB).
- **Services:**
  | Service | Description |
  |---|---|
  | `ha_percyta.scan` | Run a scan, returns key figures + report path as response |
  | `ha_percyta.export` | Return the current report as Markdown text (response) |

### Reading secrets in plain text

Open the box **🔐 API keys, tokens & secrets** and click **Show** (visible for 20 s) or **Copy**
next to the field. This works for admins only, is rate-limited and logged. Since 1.2.2 the
plain text is **no longer** part of the report or the service responses – the old option
“Mask secrets” was replaced by **“Allow showing secrets”**.

### Database tools

Open **🗄️ Database (Recorder) → 🛠️ Edit database** or use the **⋯** menu in a table row.

Entities are chosen from a **searchable dropdown** (multiple selection for deleting): it lists every
ID with data in the database, sorted by size, with name, number of states/statistic rows and badges
(*no entity*, *orphaned*, *disabled*, *not recorded*). Quick filters (orphaned data, orphaned,
with statistics, not recorded), a domain filter and *“Select all matches”* make bulk clean-ups easy.

> ⚠️ **Database changes are permanent.** If the database is damaged, Home Assistant no longer
> starts properly. Every action therefore offers a **backup first** (default) – if the backup
> fails, nothing is changed. Only one action runs at a time; nothing runs during a database
> migration. Everything is recorded in the **log**.

| Tool | What it does | How (official Home Assistant ways only) |
|---|---|---|
| 🔁 **Replace entity** | Device swap: the **new entity takes over the ID of the old one**, so history and long-term statistics (e.g. energy dashboard) continue seamlessly. | Backup → remove the old entity from the entity registry → rename the new entity to the old ID → optionally delete the new entity's short own history. |
| ✏️ **Rename** | Renames an entity incl. history and statistics to a **free** ID. Also works for history only (entity no longer exists). | Entity registry rename (the recorder moves the data) or `async_update_states_metadata` / statistics metadata update. |
| 🗑️ **Delete data** | Three separate checkboxes: **history** (states & events), **short-term statistics** (5-minute values) and **long-term statistics** (hourly values, e.g. energy dashboard – unchecked by default). Everything, or **only data older than 7/30/90/365 days**. | `recorder.purge_entities` (`keep_days`), the recorder's clear-statistics function, or – for one table or a time range only – a recorder task running in the recorder thread, just like Home Assistant's own range clearing. Metadata is kept, so e.g. long-term statistics keep running. |
| 🧹 **Clean up** | Deletes all states, events and short-term statistics older than N days in the whole database right away and can **shrink** it afterwards (repack/VACUUM). Long-term statistics are kept. A **preview** shows beforehand how many rows per data type are deleted, the most affected entities and the approximate space. | `recorder.purge` (`keep_days`, `repack`). |
| 👻 **Orphaned entities** | Removes entity registry entries no longer provided by any integration – optionally incl. their history and statistics. Active entities are blocked. | Entity registry `async_remove` (+ purge). The registry is in the HA backup, not in the database copy. |
| 💾 **Backups** | Copy of the SQLite database file (consistent online copy, verified with `PRAGMA quick_check`, the last 2 are kept in `/config/ha_percyta_db_backups`) or a Home Assistant backup. Shows database size, needed and free space; **“Replace the existing Percyta copy”** deletes the old copy first when space is short. | SQLite backup API · `hassio.backup_partial`/`backup_full` or `backup.create_automatic`. |
| 📜 **Log** | Who did what and when (incl. secret access). | Stored in `.storage/ha_percyta_audit`. |

**Progress & background:** every database action runs as a **background job in Home Assistant**.
The dialog shows the current step (e.g. *Backup: copying the database*), a progress bar with
percentage, elapsed time and an estimate of the remaining time; **“Details (log)”** opens a terminal-like
log of every step (rows counted, backup copied and verified, rows still left while the recorder deletes
in batches). You may **close the window** – the action keeps running. A badge in the top bar (⏳ … %)
shows the progress and reopens the window at any time.
When deleting, the log lists **each entity with its rows per data type** (history, short-/long-term statistics)
and the approximate space, then the **result** (rows deleted, approx. space freed inside the database). If an
action fails, the log opens on its own and shows the **error in red with the original message** and what to do.

**Clean up leftovers & shrink:** *🧹 Clean up & shrink the database* now asks first:
- **“Clean up leftovers & shrink”** (default) – for after cleaning up in the care center: lists **only the entities you
  removed in HA Percyta** (single or with their device) that still have data in the database. You choose which of them
  and **which data types** – history ✓, short-term statistics ✓, **long-term statistics ☐ (unticked by default, e.g. for
  the energy dashboard)** – are deleted; then the file is shrunk, so the space is really freed. Other orphaned data is
  never touched here (for that, use *Delete data* / *Orphaned data* with your own selection).
- **“Delete old data”** – everything older than the chosen period, with preview, optionally shrinking.

The log shows the file size and the unused space inside it, each chosen entity with its rows, the result, and while
shrinking **every 30 seconds** the elapsed time and the step (1/2: writing the copy, 2/2: transferring it via the WAL
file). SQLite reports no percentage for this, so the bar runs without one. At the end: file size before/after and the
space freed. Please
don't restart Home Assistant while shrinking. After deleting data, the job window offers *“🧹 Clean up & shrink now …”*.

**Database size:** deleted data does not make the database file smaller right away – the space is freed inside the
database and reused by new data. The file only shrinks after **“🧹 Clean up & shrink the database”** (with *shrink*)
or when Home Assistant repacks it itself – automatically on the **second Sunday of each month** after the nightly
purge (recorder option `auto_repack`). The space figures are estimates (file size ÷ counted rows, SQLite only).

Before running, the **preview** loads automatically as soon as you select entities. It shows the number of
states and statistic rows, the time range per data type (history, long-term and short-term statistics),
the unit and the current state of every ID – when deleting data also the **space it frees (approx.)** per row
and in total – plus warnings (e.g. *different unit*, *old entity still
active*, *new entity without `state_class`*, *target already has data*). The **Run** button only
becomes active after you confirm that the change cannot be undone.

> **About the space estimate:** it is a rough average (database size ÷ number of rows). Deleted rows free
> space *inside* the database; the file itself only shrinks when it is repacked – with the *Clean up* tool
> and *Shrink*, or by the recorder's automatic repack on the second Sunday of the month (`auto_repack`,
> on by default).

**Not enough space?** The backup choice shows the database size, the space needed and the free space.
If there is not enough room for an additional copy, *“Replace the existing Percyta copy”* is suggested
(the old copy is only deleted if the space is then sufficient). If a backup still fails because of space,
the window lists the existing Percyta copies with a **Delete** button and offers *Replace existing copy*
or *Use HA backup* – nothing has been changed at that point. Tip: deleting old Percyta copies in
`/config/ha_percyta_db_backups` frees up space.

**Selection & preview:** every window with a pre-selection (e.g. *orphaned entities*, *orphaned data*,
*orphaned devices*) has a **“Deselect all”** button next to the chosen entries. Above the selection, the button
**☰ List / ▦ Tiles** (top right) switches between compact tiles and a **list** with name, ID and state – easier to
review long selections and remove single entries with ×; from 8 selected entries a search field filters the list.
The view is remembered. The preview keeps the
previous table while loading, shows a hint when nothing is selected yet and takes over an ID you typed
but did not confirm with Enter.

#### 💾 How backups are managed

There are two kinds of backup. They are handled differently:

**1. Percyta database copy** (option *Copy the database file*, SQLite only)

| | |
|---|---|
| **Where** | `/config/ha_percyta_db_backups/`, file name `home-assistant_v2_YYYYMMDD_HHMMSS.db` |
| **Before copying** | The free space is checked (database size + 512 MB reserve). The copy is a consistent snapshot taken while Home Assistant keeps running and is verified with `PRAGMA quick_check`; only then it gets its final name. A copy that is interrupted (e.g. restart or full disk) leaves a `*.part` file. Since 1.2.8 the window **💾 Database backups** and the care center tile show such leftovers with their size and a **Delete** button; the next copy also removes them first. |
| **How many are kept** | **The last 2 copies.** Every new copy automatically deletes the older ones – only HA Percyta's own files in that folder, never anything else. |
| **Deleted by age?** | **No.** A copy stays until a newer one pushes it out of the last 2 or you delete it yourself. |
| **Space is short** | **“♻️ Replace the existing Percyta copy”** deletes the existing copies *before* the new one is made (only if the space is then sufficient). |
| **Delete by hand** | Open **💾 Database backups** (care center tile *Last Percyta backup* → *Back up …*, or *Database → Edit database → Backups*). It lists every copy with date and size and a **Delete** button. Deleting the file yourself (Samba, File editor …) works as well. Deleting in the dialog is recorded in the **log** (*Backup deleted*). |
| **Restore** | See *Restoring a database copy* below. |

**2. Home Assistant backup** (option *Create a Home Assistant backup*)

HA Percyta only **asks Home Assistant to create it**:
- with **Supervisor** (HA OS / Supervised): a partial backup *Home Assistant* (configuration incl. database) named
  `HA Percyta YYYY-MM-DD HH:MM`; with an **external database** (e.g. MariaDB) a full backup, because only that contains it;
- without Supervisor (Core / Container): Home Assistant's own backup service (`backup.create_automatic`); the name
  is then chosen by Home Assistant.

**HA Percyta never deletes these backups.** They are managed in Home Assistant (*Settings → System → Backups*), including
its own retention setting. We have not verified whether that retention also applies to backups created this way –
please check your backup settings and delete old ones yourself if needed.

> **Good to know:** the Percyta copy folder lies inside `/config`. Whether it ends up in your Home Assistant backups
> depends on your backup settings (assumption – not checked per setup). Once everything works after a clean-up you can
> delete the copy to save space.

**Restoring a database copy:** stop Home Assistant, copy the file from
`/config/ha_percyta_db_backups/` to `/config/home-assistant_v2.db`, start Home Assistant.
With an external database (MariaDB/PostgreSQL) the file copy is not available – with Supervisor a
full backup is created, otherwise please back up the database yourself.

### 🧽 Care center (v1.2.2)

**At the top of the report** two cards sit side by side: on the left **Risk & privacy** (risk
distribution plus the security & privacy figures – only *security findings* are counted here, all other
findings live in the care center), on the right a compact **care center preview** with the
**maintenance need** ring, one line per topic (count or a green ✓ – a click opens the matching action
right away) and quick links to *Findings*, *Database*, *Replace entity*, *Delete data* and *Log*.
**“Open care center”** leads to its own page with all tiles, the **Reports** box (the same findings box as
on the main page), the database tools, any running action and the most recent actions.
The heading *Clean up & check* shows **“N open tasks”**; tasks come first, *Configuration & dashboards* and
*Turned-off automations* (not part of the rating) last. In the **“Why?”** list a click on an area jumps to its tile, the
button on the right opens the matching window.
**Recent actions** are shown 10 per page; **“Clear history”** empties the list and **“Delete automatically”**
(never / 7 / 14 / 30 / 90 / 180 days) removes old entries on its own. The security log for secrets (show/copy) is kept.

**Look (since 1.2.9).** Tiles, lines and finding categories are tinted in the colour of their state (green = all
clean, orange = open tasks, red = high risk/errors, blue = information/check, grey = information only) – on the main page as
well as in the care center; *Why?* explains the colours. Open tasks get a stronger frame with a soft glow, tiles that do
not count towards the rating (*Configuration & dashboards*, *Turned-off automations*) a dashed frame – they always come
last. The care center follows *Wide view* / *Narrow view* of the main page. Icons are Home Assistant icons in a coloured badge (the HTML export keeps emojis). Clean tiles show a
green **✓ All clean** chip, *Clean up & check* shows a progress bar (**“7 of 11 done”**, also in the preview), the
header bar stays on top with a glass effect while scrolling and long tables get their own scroll area with a fixed
header. While loading or during the first scan, grey placeholders show where content will appear.

**Trend (since 1.2.9).** Below the introduction of the care center a small curve shows how the maintenance need
developed (e.g. *11 days ago: 18 % → now 8 %*; hover shows every value). HA Percyta stores one value per scan
(up to 120) in its own storage in Home Assistant – recorded when you view the scan in HA Percyta, so scans you never
look at leave a gap.

**Maintenance need (0–100 %).** The ring shows how much there is to do – **0 % = everything is fine**
(green ring); the higher the value, the more care your system needs. The colour follows the value:
up to 10 % green, up to 35 % yellow, up to 60 % orange, above red. **“Why?”** shows how the value is
calculated. Each area is rated **relative to the size of your installation** and has a fixed maximum
weight (100 points in total):

| Area | Max. points | Full weight from |
|---|---|---|
| Unavailable entities | 20 | 20 % of all entities |
| Integrations with errors | 15 | 10 % of all integrations |
| Automations/scripts with problems | 15 | 20 % of all automations + scripts |
| Orphaned entities + devices | 10 | 5 % of entities/devices |
| Disk usage | 10 | counts from 80 %, full at 95 % |
| Orphaned database data | 5 | 20 % of all rows |
| Age of the last backup | 5 | counts from 7 days, full at 30 days (or no backup) |
| Stale tokens | 5 | 25 % of all tokens |
| Open repairs | 5 | 10 |
| Errors in the log | 5 | 20 |

Entities with an excluded label (and findings set to *Allowed*, *Snoozed* or *Hidden*) do not count for *Unavailable*
and *Orphaned entities* – neither in the score nor in the care center tiles.
| Pending updates | 5 | 10 |

The weighting is a rule of thumb from HA Percyta, not an official Home Assistant value.

The care center page has one tile per topic – each showing the count, a one-line explanation and a
button: **orphaned database data**, **orphaned entities**, **orphaned devices**, **unavailable
entities**, **integrations with errors**, **automations with problems**, **automations turned off**,
**findings (reports)**, **unused tokens**, **database** (size/clean-up), **last HA backup** (size of the
last backup, age in the description), **last Percyta backup** (size and age of the newest database copy made by
HA Percyta, number of copies and space used in `/config/ha_percyta_db_backups` – this one is also shown in the
preview on the overview), **open repairs**, **important log errors**, **check configuration** (same check as before a restart – changes nothing) and **available updates**. Green tiles
read *“All clean”*. After an action the numbers update on their own as soon as the new scan is done (top bar:
*“Updating data …”*). The mouse/browser **back button** leads from a finding back to the care center and from there to
the overview. *Automations with problems* counts each automation/script once – only open findings with severity
high/medium; turned-off automations don't count. Every button only opens a window with an explanation (“What happens?”) and a
preview first – nothing changes until you confirm.

### ❗ Important errors with diagnosis (v1.2.2)

Every entry in **❗ Important errors** can be clicked. The window shows the full message, source,
logger, count, first/last occurrence and – if available – the end of the traceback. HA Percyta
recognises the **affected integration** (core or custom/HACS) and classifies the error with simple
rules: *dependency*, *login (401/403)*, *reachability (timeout/connection)*, *entity*, *code error*,
*setup*, *data fetch*, *template*, *custom integration* or *unclear*. For each category you get a short
**possible cause** and concrete **steps** plus buttons: *Open integration*, *Reload integration*, *Open
logs* and *Copy message*. The diagnosis is an automatic assessment of the error text and can be wrong.
Values such as `api_key=…`, `token=…` or `password=…` are masked in the log texts.

**Acknowledge errors (v1.2.6):** like findings, errors can be acknowledged – with **✓** in the row, in the detail
window or with *Acknowledge all*. An acknowledged error is hidden and no longer counts (care center tile, care score,
report) **until it occurs again**: as soon as Home Assistant logs it again (new time or higher count), it is open again.
*Show acknowledged* lists them, **↺** reopens one. HA Percyta only keeps its own list – the Home Assistant log itself is
not changed. Acknowledgements of errors that are no longer in the log (e.g. after a restart) are forgotten after 30 days.

### More actions (v1.2.2)

- **Unavailable entities: disable or remove** – the window opens with the list of unavailable entities already shown
  (entities with an excluded label or whose finding is *Allowed*, *Snoozed* or *Hidden* are left out). *Disable* is reversible (Settings › Entities). *Remove from Home
  Assistant* deletes the entity from the entity registry, exactly like **“Delete”** in the entity settings of Home
  Assistant, so it also disappears from its device; optionally its history and statistics are deleted too, and an HA
  backup is pre-selected (the registry is part of it). If the integration still provides the entity, it comes back
  with the next reload or restart – then disabling is the better choice. Entities without a registry entry (usually
  YAML) are reported and can only be removed in the configuration.
- **Reload integrations** that are not running – from the care center or the finding. The name and **Open ↗** lead
  straight to the integration in Home Assistant (shows the exact error, reconfigure or delete it there). Discoveries
  you ignored in Home Assistant are not counted – they were never set up.
- **Remove orphaned devices** – devices whose integration no longer exists (new finding *Orphaned
  devices*); devices of an integration that is still set up are blocked.

- **Revoke access tokens** – button in the *Access tokens* table and in the *Unused access token*
  finding. The token of your own current session is protected. Logged.
- **Automations** – *Turn on* directly in the *Automations turned off* finding; *Test now* (runs the
  actions, skipping conditions) and *Turn on* / *Turn off* (follows the current state) in the automation
  findings. Since 1.2.4 *Test now* waits for the run (max. 30 s) and shows the result below the header:
  passed (with duration), failed (with the error message and step), skipped, still running or no run
  detected – with a link to the trace. Automations without an `id:` have no trace, so only “triggered”
  can be shown.
- **Shortcuts in findings** – *Orphaned data* → delete, *Orphaned entities* → remove from the registry,
  *Database hotspot* → delete old history.

### 🔊 Clear TTS cache (v1.2.9)

Home Assistant keeps spoken announcements (text-to-speech) as audio files in `/config/tts`. A small 🗑 button next to
*TTS cache* in **Storage & system** (largest storage consumers) and the tool **Clear TTS cache** in the care center
empty it – HA Percyta calls the Home Assistant action `tts.clear_cache` (same as in the developer tools) after a short
explanation and logs it. Settings, voices and automations stay; the next announcement is generated again.

### 🧰 ESPHome & build files (v1.2.9)

ESPHome and Tessera keep build folders, toolchains and caches in their app data – after a few updates that is often
several GB. The box **ESPHome & build files** (main page, *System & details*) shows the size per app and its largest
folders (from the Supervisor's storage overview).

- **ESPHome Device Builder:** **Reset build environment** deletes the build folders of all devices, the downloaded
  toolchains and the caches – like *Clean All* in the ESPHome dashboard. YAML configurations, secrets and device info
  stay; the next build of each device downloads the toolchains again and takes longer. Running compile/install jobs in
  ESPHome are cancelled. From ESPHome 2026.12, **Remove outdated** (`esphome prune`) removes only toolchain versions
  ESPHome no longer uses plus the PlatformIO download cache. HA Percyta uses the same connection to the Device Builder
  as Home Assistant's ESPHome integration, shows the progress and logs the action. Requires the current ESPHome Device
  Builder (with the `/ws` interface).
- **Tessera:** Tessera cleans up its build files itself (Tessera → Settings → Build files, optionally automatically
  after each build). For security, Tessera only accepts this command through its own interface, so HA Percyta shows the
  size and opens Tessera.

### 📦 Marketplace (HACS): unused integrations & cards (v1.2.9)

“Just trying it out” often leaves leftovers. The box **Marketplace: unused integrations & cards** (main page,
*System & details*) lists everything installed via the Marketplace with type, version, size and usage – plus the tile
**Unused extensions** in the care center (does not count towards the maintenance need). Since Home Assistant 2026.11
HACS is built in as the **Marketplace**; on older versions HA Percyta uses HACS and the box is called *HACS* instead.

- **Integration unused:** not set up and not loaded by Home Assistant (not via YAML either).
- **Card in use:** a card type used in a dashboard (`custom:…`) belongs to the card – found in its files or matching its
  name (e.g. `mushroom` → `custom:mushroom-entity-card`) – or one of its elements appears (e.g. `card_mod`).
- **Card unused:** its own card type can be recognised and appears in no dashboard, automation, script or theme.
- **Unclear:** HA Percyta could not tell for sure (e.g. an extension or style module without a card type of its own, or a
  dashboard that could not be read) – nothing is reported as unused then. Cards used only in other places (e.g. `extra_module_url`) may not be
  detected, so take a quick look before removing.

**Uninstall …** works exactly like uninstalling in the Marketplace (or HACS): it deletes the files – for cards also the dashboard
resource. Integrations that are set up cannot be removed here. After removing an integration, restart Home
Assistant; after removing a card, reload the browser window. You can reinstall anything via HACS at any time.
The Marketplace, HACS and HA Percyta themselves are never offered. Each removal is logged.

### 📊 Dashboard card & badge (v1.3.0)

The care center on your dashboard: **HA Percyta care center** (`custom:ha-percyta-card`) and the badge
**HA Percyta maintenance need** (`custom:ha-percyta-badge`) appear in the card picker – no resource, nothing to install.

- Ring with the maintenance need, level, open tasks, progress and **biggest gain**.
- Tiles with open tasks (or all areas) – a tap opens the matching place in HA Percyta.
- Options in the visual editor: title, tiles (open tasks / all / none), “biggest gain”, **only show when there is
  something to do**, compact.
- Users who are not administrators see the value and the level (the panel itself is for administrators only).

```yaml
type: custom:ha-percyta-card
tiles: open        # open | all | none
show_top: true
hide_when_clean: false
compact: false
```

There is also a new sensor **HA Percyta Pflegebedarf** (maintenance need in %, with level and open tasks as
attributes) – e.g. for automations. The maintenance need is now calculated in Home Assistant itself, so the trend
is recorded with every scan, even without opening the panel.

### 🤖 AI access (v1.3.0)

HA Percyta provides its tools as its own AI interface **“HA Percyta”** (needs Home Assistant 2026.11 or newer).
How an AI gets them depends on where it runs:

- **AI programs outside Home Assistant (MCP):** they connect to Home Assistant's **Model Context Protocol Server**
  integration. With its default setting it exposes all AI tools – HA Percyta is included automatically. From
  Home Assistant 2026.12 there is also an own address with only HA Percyta's tools: `/api/mcp/ha_percyta`
  (administrators only). How to connect a program is described in the
  [MCP server docs](https://www.home-assistant.io/integrations/mcp_server/).
- **AI assistant in Home Assistant (Assist):** a conversation agent (OpenAI, Google, Anthropic, Ollama …) only gets
  the AI tools ticked in it. Open the conversation agent's options (cog) and also tick **HA Percyta** under
  *AI tools*. This only works when an administrator chats in the app or browser – voice devices have no user, and
  Home Assistant rejects the request of a conversation agent with HA Percyta there. Best use a separate agent for chatting.

Then just ask, e.g. *“Run a scan in Percyta”* or *“Let Percyta run a scan”* (needs *Allow changes*), *“What needs care in my home?”*,
*“Where is light.kitchen used?”* or *“Which integrations have high-risk access?”*. The page **AI access** shows
whether the MCP server is set up and in which conversation agents HA Percyta is ticked.

You decide in **care center › ⚙️ (top right) › AI access**:
- **Off by default.** Without your permission the AI gets no tools at all.
- **Read only** is the default. **Allow changes** additionally enables: start a scan, set finding status, reload an
  integration, disable entities, clear the TTS cache.
- Every tool has its own switch – also effective in the middle of a conversation.

Always, whatever is set: secrets, API keys, token values and IP addresses are never given to an AI (only counts);
signed-in administrators only (never voice assistants without a user); no deleting or removing through the AI;
every call (and every refused attempt) is logged.

This also applies to Home Assistant's own general AI tools (e.g. the *Home Assistant* set in the MCP server, which
can call any action, or Assist): the action `ha_percyta.scan`, the scan button and the interval select follow the
settings above – a scan only with *Allow changes*, the interval never. An AI never gets the report from
`ha_percyta.export`. What else the *Home Assistant* set may do (lights, scripts, restart …) is up to Home Assistant –
if an AI should only reach HA Percyta, use its own address `/api/mcp/ha_percyta`.

### 🧪 Checks & exceptions (v1.3.0)

**Care center › ⚙️ (top right) › Checks & exceptions**: switch off checks you do not care about, and exclude **floors**, **areas**
or **single objects** (entities, automations, devices, dashboards) – e.g. the Christmas lights. Entities that belong
to an area only through their device are excluded too; a floor covers all of its areas – no labels needed. Anything switched off
does not count towards the maintenance need and does not show up as a finding; its findings are not reported as
“resolved”. Applies from the next scan.

The **Labels** box on the same page shows all labels from Home Assistant – tick the ones whose objects should not be
rated. It is the same setting as the label box in Reports and in the integration options; saving it starts a new scan.
So you can set everything on one page.

The **Icon libraries** box lists every icon prefix used in dashboards and entities with its state (built in,
installed, loaded in the browser, not found). Exclude a whole library or single icons (e.g. an MDI icon only a newer
frontend knows) – they are left out of *Icon library missing* and *icon does not exist*.

### 🆕 New checks (v1.3.0)

- **Public files in www** – everything in `/config/www` can be fetched without login under `/local/…`. Sensitive
  file types (configuration, data, logs, documents, keys) are flagged, files nothing refers to get a hint.
  The Marketplace folder and folders of cards/themes are left out.
- **Batteries almost empty** (below 20 %).
- **Dashboards:** icons the frontend does not have, themes that do not exist, links to views or dashboards that do
  not exist, visibility rules for removed users.
- **Icon library missing:** icons with a prefix (e.g. `phu:`, `hue:`) in dashboards and entity settings whose icon
  library is not installed (anymore) – they show no icon. HA Percyta finds icon libraries in `/config/www` (incl.
  Marketplace/HACS) and `custom_components`; libraries the browser has loaded count as installed for 30 days.
  Icon libraries from the Marketplace/HACS now count as *in use* as soon as one of their icons is used (before:
  *unclear*).
- **Biggest gain:** below the ring the care center shows which area raises the value the most – with a button to it.

> **Expected log entry when replacing:** the recorder writes *“Cannot migrate history for
> entity_id … because the new entity_id is already in use”*. That is intended – it is exactly why
> the new entity keeps writing into the existing history of the old ID.

## Changelog

See [CHANGELOG.md](docs/CHANGELOG.md) (German: [docs/CHANGELOG_de.md](docs/CHANGELOG_de.md)).

## Risk classification

| Level | Meaning |
|---|---|
| 🟢 Low | No external access, no sensitive data |
| 🟡 Medium | External/cloud access, stored secrets or system relation |
| 🔴 High | GPS, camera or root/system/supervisor access |

## Note

Scans only **read** – they do not change anything in your installation. Changes only happen
through the action buttons (database tools, orphaned entities, token revocation, automations on/off, ESPHome build environment, TTS cache, uninstall via Marketplace/HACS, and – only if you allow it – AI tools),
and only when you start them yourself (with confirmation and, where it matters, a backup). HA Percyta stores its own data (risk overrides, finding status and
history, “recently resolved”, comparison data for “new since last scan”, the action log).
Reports are stored locally in the chosen output directory.

