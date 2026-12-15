/* HA Percyta – Pflege-Center als Dashboard-Card und Badge.
 * Wird von der Integration automatisch geladen (keine Ressource nötig).
 * Admins: Ring, offene Aufgaben, „Das bringt am meisten“, Klick öffnet die passende Stelle in HA Percyta.
 * Nicht-Admins: Wert und Stufe (das Panel ist nur für Admins).
 */
(() => {
  if (customElements.get("ha-percyta-card")) return;

  const PANEL = "/ha_percyta_report";
  const TXT = {
    de: {
      name: "HA Percyta Pflege-Center", desc: "Pflegebedarf deines Home Assistant mit offenen Aufgaben.",
      badge_name: "HA Percyta Pflegebedarf", badge_desc: "Pflegebedarf in Prozent.",
      title: "Pflege-Center", need: "Bedarf", lvl_ok: "Kein Pflegebedarf", lvl_low: "Geringer Pflegebedarf",
      lvl_mid: "Mittlerer Pflegebedarf", lvl_high: "Hoher Pflegebedarf", todo: "{n} Aufgaben offen", todo1: "1 Aufgabe offen",
      all_ok: "Alles erledigt", progress: "{d} von {t} erledigt", top: "Das bringt am meisten", top_pts: "−{p} %",
      open: "Öffnen", wait: "Noch kein Scan – HA Percyta scannt kurz nach dem Start.", na: "HA Percyta ist nicht erreichbar.",
      admin_only: "Details sehen Administratoren in HA Percyta.", clean_hidden: "Wird ausgeblendet, solange nichts zu tun ist.",
      e_title: "Titel", e_tiles: "Kacheln", e_tiles_open: "Nur offene Aufgaben", e_tiles_all: "Alle Bereiche", e_tiles_none: "Keine",
      e_top: "„Das bringt am meisten“ zeigen", e_hide: "Nur einblenden, wenn es etwas zu tun gibt", e_compact: "Kompakt",
      sc_disk: "Speicherbelegung",
      cc: { dbo: "Datenleichen in der Datenbank", rest: "Verwaiste Entitäten", dev: "Verwaiste Geräte", unav: "Nicht verfügbare Entitäten",
        int: "Integrationen mit Fehler", auto: "Automationen mit Problemen", conf: "Konfiguration & Dashboards", off: "Ausgeschaltete Automationen",
        hacs: "Ungenutzte Erweiterungen", fnd: "Befunde (Reports)", tok: "Ungenutzte Zugriffstokens", rep: "Offene Reparaturen",
        err: "Wichtige Fehler im Log", upd: "Verfügbare Updates" },
    },
    en: {
      name: "HA Percyta care center", desc: "Maintenance need of your Home Assistant with open tasks.",
      badge_name: "HA Percyta maintenance need", badge_desc: "Maintenance need in percent.",
      title: "Care center", need: "Need", lvl_ok: "No maintenance needed", lvl_low: "Low maintenance need",
      lvl_mid: "Medium maintenance need", lvl_high: "High maintenance need", todo: "{n} open tasks", todo1: "1 open task",
      all_ok: "All done", progress: "{d} of {t} done", top: "Biggest gain", top_pts: "−{p} %",
      open: "Open", wait: "No scan yet – HA Percyta scans shortly after startup.", na: "HA Percyta is not reachable.",
      admin_only: "Administrators see the details in HA Percyta.", clean_hidden: "Hidden while there is nothing to do.",
      e_title: "Title", e_tiles: "Tiles", e_tiles_open: "Open tasks only", e_tiles_all: "All areas", e_tiles_none: "None",
      e_top: "Show “biggest gain”", e_hide: "Only show when there is something to do", e_compact: "Compact",
      sc_disk: "Disk usage",
      cc: { dbo: "Orphaned database data", rest: "Orphaned entities", dev: "Orphaned devices", unav: "Unavailable entities",
        int: "Integrations with errors", auto: "Automations with problems", conf: "Configuration & dashboards", off: "Automations turned off",
        hacs: "Unused extensions", fnd: "Findings (reports)", tok: "Unused access tokens", rep: "Open repairs",
        err: "Important log errors", upd: "Available updates" },
    },
  };
  const MDI = {
    dbo: "mdi:database-remove-outline", hacs: "mdi:package-variant-closed-remove", rest: "mdi:ghost-outline", dev: "mdi:cellphone-off",
    unav: "mdi:lan-disconnect", int: "mdi:power-plug-off-outline", auto: "mdi:robot-confused-outline", conf: "mdi:view-dashboard-edit-outline",
    off: "mdi:pause-circle-outline", fnd: "mdi:compass-outline", tok: "mdi:key-alert-outline", rep: "mdi:tools",
    err: "mdi:alert-circle-outline", upd: "mdi:update", disk: "mdi:harddisk",
  };
  const LVL_COLOR = { ok: "var(--success-color, #43a047)", low: "var(--warning-color, #ffa600)", mid: "var(--warning-color, #ff9800)",
    high: "var(--error-color, #db4437)" };

  const lang = (hass) => (String((hass && (hass.locale && hass.locale.language || hass.language)) || "en").toLowerCase().startsWith("de") ? "de" : "en");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tpl = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const navigate = (path) => {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  };

  // Gemeinsamer Abruf (Card und Badge teilen sich das Ergebnis; neu, wenn sich der Sensor ändert).
  const shared = { data: null, key: null, busy: null, subs: new Set() };
  const sensorKey = (hass) => {
    if (!hass || !hass.states) return "";
    if (!shared.eid || !hass.states[shared.eid]) {
      shared.eid = Object.keys(hass.states).find((k) => k.startsWith("sensor.") && (hass.states[k].attributes || {}).percyta_care === true) || null;
    }
    const st = shared.eid && hass.states[shared.eid];
    return st ? `${st.state}|${st.last_updated}|${(st.attributes || {}).open_tasks}` : "none";
  };
  const fromSensor = (hass) => {
    const st = shared.eid && hass.states[shared.eid];
    if (!st || isNaN(Number(st.state))) return null;
    const a = st.attributes || {};
    return { ready: true, score: Math.round(Number(st.state)), level: a.level || "ok", todo: a.open_tasks || 0,
      done: a.areas_clean || 0, total: a.areas_total || 0, admin: false, fromSensor: true };
  };
  const load = async (hass, force) => {
    const key = sensorKey(hass);
    if (!force && shared.data && shared.key === key) return shared.data;
    if (shared.busy) return shared.busy;
    shared.busy = (async () => {
      try {
        const r = await hass.connection.sendMessagePromise({ type: "ha_percyta/care_summary" });
        shared.data = r;
      } catch (e) {
        shared.data = fromSensor(hass) || { ready: false, error: true };
      }
      shared.key = key;
      shared.busy = null;
      shared.subs.forEach((fn) => fn());
      return shared.data;
    })();
    return shared.busy;
  };

  const STYLE = `
    :host { display:block; }
    ha-card { padding:14px 16px; cursor:default; }
    ha-card.click { cursor:pointer; }
    .head { display:flex; align-items:center; gap:14px; }
    .ring { --p:0; --c:var(--success-color,#43a047); width:62px; height:62px; flex:none; border-radius:50%; display:grid; place-items:center;
      background:conic-gradient(var(--c) calc(var(--p)*1%), color-mix(in srgb, var(--c) 14%, transparent) 0); }
    .ring-in { width:50px; height:50px; border-radius:50%; background:var(--ha-card-background, var(--card-background-color, #fff));
      display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.05; }
    .ring-in b { font-size:15px; } .ring-in span { font-size:9px; color:var(--secondary-text-color); }
    .compact .ring { width:46px; height:46px; } .compact .ring-in { width:37px; height:37px; } .compact .ring-in b { font-size:12px; }
    .compact .ring-in span { display:none; }
    .t { font-size:16px; font-weight:600; color:var(--primary-text-color); }
    .lvl { font-size:13px; font-weight:600; margin-top:1px; }
    .sub { font-size:12.5px; color:var(--secondary-text-color); margin-top:2px; }
    .bar { height:5px; border-radius:3px; background:color-mix(in srgb, var(--primary-text-color) 10%, transparent); margin-top:6px; overflow:hidden; width:160px; max-width:100%; }
    .bar i { display:block; height:100%; background:var(--success-color,#43a047); border-radius:3px; }
    .top { margin-top:12px; display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:10px;
      background:color-mix(in srgb, var(--primary-color) 10%, transparent); font-size:13px; }
    .top ha-icon { --mdc-icon-size:20px; color:var(--primary-color); flex:none; }
    .top .x { flex:1; min-width:0; } .top .x small { display:block; color:var(--secondary-text-color); font-size:11.5px; }
    .top b.p { font-size:13px; color:var(--primary-color); white-space:nowrap; }
    .tiles { display:grid; grid-template-columns:repeat(auto-fill, minmax(170px, 1fr)); gap:6px; margin-top:12px; }
    .tile { display:flex; align-items:center; gap:8px; padding:7px 9px; border-radius:9px; font-size:12.5px; border:1px solid transparent;
      background:color-mix(in srgb, var(--tc) 12%, transparent); color:var(--primary-text-color); cursor:pointer; text-align:left; font-family:inherit; line-height:1.3; }
    .tile.ok { --tc:var(--success-color,#43a047); } .tile.warn { --tc:var(--warning-color,#ffa600); border-color:color-mix(in srgb, var(--tc) 45%, transparent); }
    .tile.info { --tc:var(--info-color,#039be5); } .tile.soft { border-style:dashed; border-color:color-mix(in srgb, var(--tc) 40%, transparent); }
    .tile ha-icon { --mdc-icon-size:18px; color:var(--tc); flex:none; }
    .tile .l { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .tile .n { font-weight:700; font-size:12px; } .tile.ok .n { color:var(--tc); }
    .tile:focus-visible, .top:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
    .note { font-size:12px; color:var(--secondary-text-color); margin-top:10px; }
    .muted { color:var(--secondary-text-color); font-size:13px; }
  `;

  class HaPercytaCard extends HTMLElement {
    static getConfigElement() { return document.createElement("ha-percyta-card-editor"); }
    static getStubConfig() { return { tiles: "open", show_top: true }; }
    setConfig(config) {
      this._config = Object.assign({ tiles: "open", show_top: true, hide_when_clean: false, compact: false }, config || {});
      this._render();
    }
    set hass(hass) {
      const first = !this._hass;
      this._hass = hass;
      if (first) shared.subs.add((this._sub = () => this._render()));
      load(hass).then(() => this._render());
      if (first) this._render();
    }
    connectedCallback() { if (this._sub) shared.subs.add(this._sub); }
    disconnectedCallback() { if (this._sub) shared.subs.delete(this._sub); }
    getCardSize() { return this._config && this._config.tiles !== "none" ? 4 : 2; }
    getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

    _render() {
      if (!this._config) return;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const T = TXT[lang(this._hass)];
      const d = shared.data;
      const cfg = this._config;
      const editMode = this.closest && this.closest("hui-card-preview, hui-dialog-edit-card") != null || this.hasAttribute("preview");
      let body;
      if (!d) body = `<div class="muted">…</div>`;
      else if (d.error && !d.ready) body = `<div class="muted">${esc(T.na)}</div>`;
      else if (!d.ready) body = `<div class="muted">${esc(T.wait)}</div>`;
      else {
        if (cfg.hide_when_clean && d.todo === 0 && d.level === "ok" && !editMode) {
          this.style.display = "none";
          this.shadowRoot.innerHTML = "";
          return;
        }
        this.style.display = "";
        const admin = !!d.admin;
        const todoTxt = d.todo ? (d.todo === 1 ? T.todo1 : tpl(T.todo, { n: d.todo })) : T.all_ok;
        const pct = d.total ? Math.round((d.done / d.total) * 100) : 0;
        let html = `<div class="head">
          <div class="ring" style="--p:${Number(d.score) || 0};--c:${LVL_COLOR[d.level] || LVL_COLOR.ok}"><div class="ring-in"><b>${esc(d.score)}%</b><span>${esc(T.need)}</span></div></div>
          <div><div class="t">${esc(cfg.title || T.title)}</div>
            <div class="lvl" style="color:${LVL_COLOR[d.level] || "inherit"}">${esc(T["lvl_" + d.level] || "")}</div>
            <div class="sub">${esc(todoTxt)}${d.total ? " · " + esc(tpl(T.progress, { d: d.done, t: d.total })) : ""}</div>
            ${d.total ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""}
          </div></div>`;
        if (admin && cfg.show_top && d.top && !cfg.compact) {
          const key = d.top.tile || "disk";
          const label = d.top.tile ? T.cc[d.top.tile] || d.top.tile : T.sc_disk;
          html += `<div class="top" role="button" tabindex="0" data-go="${esc(d.top.tile ? "care:" + d.top.tile : "report:system")}">
            <ha-icon icon="${MDI[key] || "mdi:lightbulb-on-outline"}"></ha-icon>
            <div class="x"><small>${esc(T.top)}</small>${esc(label)}</div><b class="p">${esc(tpl(T.top_pts, { p: d.top.pts }))}</b></div>`;
        }
        if (admin && cfg.tiles !== "none" && Array.isArray(d.items)) {
          const list = d.items.filter((t) => !t.info && (cfg.tiles === "all" || t.todo || (!t.clean && t.soft && !t.noTodo)));
          if (list.length) {
            html += `<div class="tiles">` + list.map((t) => {
              const cls = t.clean ? "ok" : t.warnState ? "warn" : "info";
              return `<button class="tile ${cls}${t.noTodo ? " soft" : ""}" data-go="care:${esc(t.key)}" title="${esc(T.cc[t.key] || t.key)}">
                <ha-icon icon="${MDI[t.key] || "mdi:circle-outline"}"></ha-icon><span class="l">${esc(T.cc[t.key] || t.key)}</span>
                <span class="n">${t.clean ? "✓" : esc(t.n)}</span></button>`;
            }).join("") + `</div>`;
          }
        }
        if (!admin) html += `<div class="note">${esc(T.admin_only)}</div>`;
        if (cfg.hide_when_clean && editMode) html += `<div class="note">${esc(T.clean_hidden)}</div>`;
        body = html;
      }
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="${d && d.admin ? "click" : ""} ${cfg.compact ? "compact" : ""}">${body}</ha-card>`;
      const card = this.shadowRoot.querySelector("ha-card");
      if (d && d.admin) {
        this.shadowRoot.querySelectorAll("[data-go]").forEach((el) => {
          const go = (e) => { e.stopPropagation(); navigate(`${PANEL}#${el.dataset.go}`); };
          el.addEventListener("click", go);
          el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(e); });
        });
        card.addEventListener("click", () => navigate(`${PANEL}#care`));
      }
    }
  }

  class HaPercytaCardEditor extends HTMLElement {
    setConfig(config) { this._config = Object.assign({}, config || {}); this._render(); }
    set hass(hass) { this._hass = hass; this._render(); }
    _render() {
      if (!this._hass || !this._config) return;
      const T = TXT[lang(this._hass)];
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) => ({ title: T.e_title, tiles: T.e_tiles, show_top: T.e_top, hide_when_clean: T.e_hide, compact: T.e_compact }[s.name] || s.name);
        this._form.addEventListener("value-changed", (e) => {
          this._config = Object.assign({}, this._config, e.detail.value);
          this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
        });
        this.appendChild(this._form);
      }
      this._form.hass = this._hass;
      this._form.schema = [
        { name: "title", selector: { text: {} } },
        { name: "tiles", selector: { select: { mode: "dropdown", options: [
          { value: "open", label: T.e_tiles_open }, { value: "all", label: T.e_tiles_all }, { value: "none", label: T.e_tiles_none }] } } },
        { name: "show_top", selector: { boolean: {} } },
        { name: "hide_when_clean", selector: { boolean: {} } },
        { name: "compact", selector: { boolean: {} } },
      ];
      this._form.data = Object.assign({ tiles: "open", show_top: true, hide_when_clean: false, compact: false }, this._config);
    }
  }

  // Badge: Ring mit dem Wert – Klick öffnet das Pflege-Center (nur Admins).
  class HaPercytaBadge extends HTMLElement {
    setConfig(config) { this._config = config || {}; this._render(); }
    set hass(hass) {
      const first = !this._hass;
      this._hass = hass;
      if (first) shared.subs.add((this._sub = () => this._render()));
      load(hass).then(() => this._render());
    }
    connectedCallback() { if (this._sub) shared.subs.add(this._sub); }
    disconnectedCallback() { if (this._sub) shared.subs.delete(this._sub); }
    _render() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const T = TXT[lang(this._hass)];
      const d = shared.data;
      const ready = d && d.ready;
      const c = ready ? LVL_COLOR[d.level] || LVL_COLOR.ok : "var(--disabled-color,#999)";
      this.shadowRoot.innerHTML = `<style>
        :host{display:inline-block}
        .b{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 6px;border-radius:18px;
          background:var(--ha-card-background,var(--card-background-color,#fff));border:1px solid var(--divider-color);
          color:var(--primary-text-color);font-size:13px;font-weight:500;cursor:${ready && d.admin ? "pointer" : "default"}}
        .r{--p:0;width:26px;height:26px;border-radius:50%;background:conic-gradient(${c} calc(var(--p)*1%),color-mix(in srgb,${c} 18%,transparent) 0);display:grid;place-items:center}
        .r i{width:20px;height:20px;border-radius:50%;background:var(--ha-card-background,var(--card-background-color,#fff));display:grid;place-items:center}
        .r ha-icon{--mdc-icon-size:13px;color:${c}}
        small{color:var(--secondary-text-color);font-weight:400}
      </style><div class="b" title="${esc(ready ? T["lvl_" + d.level] : T.title)}">
        <div class="r" style="--p:${ready ? d.score : 0}"><i><ha-icon icon="mdi:broom"></ha-icon></i></div>
        <span>${ready ? esc(d.score) + " %" : "–"} <small>${esc(this._config && this._config.name ? this._config.name : T.need)}</small></span></div>`;
      if (ready && d.admin) this.shadowRoot.querySelector(".b").addEventListener("click", () => navigate(`${PANEL}#care`));
    }
  }

  customElements.define("ha-percyta-card", HaPercytaCard);
  customElements.define("ha-percyta-card-editor", HaPercytaCardEditor);
  customElements.define("ha-percyta-badge", HaPercytaBadge);

  const L = TXT[(navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en"];
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "ha-percyta-card", name: L.name, description: L.desc, preview: true,
    documentationURL: "https://github.com/jayjojayson/HA_Percyta" });
  window.customBadges = window.customBadges || [];
  window.customBadges.push({ type: "ha-percyta-badge", name: L.badge_name, description: L.badge_desc, preview: true });
})();
