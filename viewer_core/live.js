// What-if link: with ?live in the URL, a viewer asks a local livemodel server to re-solve the machine at the cursor.
// Inputs follow the saved run until edited; results overlay the mapped channels, so the 3D scene, sensors and ledger respond.
// The project's live.json holds the mapping. Without ?live or a server, the viewer is the saved run and nothing else.
const COMPARE_DEC = 2;

export class LiveLink {
  constructor(view) {
    this.view = view;      // {S, val, chMeta, fmt, redraw}
    this.pinned = {};      // input key -> value typed or dragged by the user
    this.running = false;
    this.next = null;
    this.buildTab();
  }

  buildTab() {
    const tab = document.createElement("button");
    tab.dataset.tab = "whatif";
    tab.setAttribute("aria-selected", "false");
    tab.textContent = "What-if";
    document.querySelector(".tabs").appendChild(tab);
    this.pane = document.createElement("section");
    this.pane.className = "pane";
    this.pane.dataset.tab = "whatif";
    this.pane.innerHTML = `<p class="note live-status" role="status">Connecting to the local model…</p>
      <div class="live-actions"><button class="btn" type="button" id="liveReset">Follow saved run</button></div>
      <div id="liveInputs"></div><h2>Saved run and what-if at cursor</h2><div id="liveCompare"></div>
      <p class="note" id="liveSource"></p>`;
    document.querySelector(".tabpanes").appendChild(this.pane);
    this.status = this.pane.querySelector(".live-status");
    this.pane.querySelector("#liveReset").onclick = () => { this.pinned = {}; this.cursor(); };
  }

  async start() {
    try {
      const res = await fetch("live.json");
      if (!res.ok) throw new Error("this project has no live.json");
      this.cfg = await res.json();
      this.api = `${this.cfg.server}/api/models/${this.cfg.model}`;
      const schema = await fetch(this.api).then((r) => { if (!r.ok) throw new Error(`model ${this.cfg.model} is not served`); return r.json(); });
      this.fields = schema.fields.filter((f) => f.key in this.cfg.inputs || this.cfg.extra?.includes(f.key));
      this.defaults = Object.fromEntries(schema.fields.map((f) => [f.key, f.default]));
      this.buildInputs();
      this.cursor();
    } catch (e) {
      const offline = e instanceof TypeError;
      this.status.textContent = offline ? "Local model not running. Start it with: uv run livemodel (in D:\\Code\\Tools\\livemodel)." : `What-if unavailable: ${e.message}.`;
      this.pane.querySelector(".live-actions").hidden = true;
    }
  }

  buildInputs() {
    const host = this.pane.querySelector("#liveInputs");
    this.rows = {};
    for (const f of this.fields) {
      const row = document.createElement("div");
      row.className = "live-field";
      const id = `live-${f.key}`;
      row.innerHTML = `<label for="${id}"></label><input id="${id}" type="number" step="any"><input type="range" tabindex="-1">`;
      const [label, num, range] = row.children;
      label.textContent = f.unit && f.unit !== "–" ? `${f.label} (${f.unit})` : f.label;
      Object.assign(range, {min: f.min, max: f.max, step: f.step});
      range.setAttribute("aria-label", f.label);
      const edit = (v) => { this.pinned[f.key] = v; this.cursor(); };
      num.addEventListener("input", () => { if (num.value !== "" && Number.isFinite(+num.value)) edit(+num.value); });
      range.addEventListener("input", () => edit(+range.value));
      host.appendChild(row);
      this.rows[f.key] = {row, num, range};
    }
  }

  /** What the saved run holds at the cursor, for one mapped input. */
  saved(key) {
    const map = this.cfg.inputs[key];
    return map ? this.view.rawVal(map.channel) * (map.scale ?? 1) : this.defaults[key];
  }

  /** Called whenever the cursor or an input moves. */
  cursor() {
    if (!this.cfg || !this.rows) return;
    const values = {...this.cfg.fixed};
    for (const f of this.fields) {
      const pinned = f.key in this.pinned;
      const v = pinned ? this.pinned[f.key] : this.saved(f.key);
      values[f.key] = v;
      const {row, num, range} = this.rows[f.key];
      row.classList.toggle("changed", pinned);
      if (document.activeElement !== num) num.value = +v.toFixed(3);
      if (document.activeElement !== range) range.value = v;
    }
    const run = this.cfg.running;
    if (run && !(run.key in this.pinned) && !(values[run.key] >= run.min)) {
      this.clear("The compressor is off at this hour. Set its frequency to run a what-if here.");
      return;
    }
    this.next = values;
    if (!this.running) this.pump();
  }

  async pump() {
    this.running = true;
    while (this.next) {
      const values = this.next;
      this.next = null;
      try {
        const res = await fetch(`${this.api}/solve`, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({values})});
        const sol = await res.json();
        if (!res.ok) this.clear(`The model rejected these inputs: ${sol.detail}`);
        else if (sol.status !== "ok") this.clear(sol.message);
        else this.apply(sol);
      } catch {
        this.clear("Lost the local model. Showing the saved run.");
      }
    }
    this.running = false;
  }

  channelsFrom(sol) {
    const out = {};
    const {outputs, states} = this.cfg;
    const channels = this.view.S.data;
    for (const r of sol.readouts) {
      let ch = outputs[r.key];
      if (!ch && states && r.key.startsWith(states.prefix)) {
        const [head, prop] = r.key.split("_");
        if (states.props.includes(prop)) ch = `${head.slice(states.prefix.length)}_${prop}`;
      }
      if (ch && channels[ch]) out[ch] = r.value;
    }
    return out;
  }

  apply(sol) {
    this.view.S.live = this.channelsFrom(sol);
    const n = Object.keys(this.pinned).length;
    this.status.textContent = n ? `What-if: ${n} input${n > 1 ? "s" : ""} changed from the saved run. The model shows this case.` : "Following the saved run; change an input to test it.";
    this.status.classList.remove("bad");
    this.pane.querySelector("#liveSource").textContent = `${sol.source}. Steady state at the cursor; cycling, defrost and storage stay as saved.${sol.warnings.length ? ` ${sol.warnings.join(" ")}` : ""}`;
    this.drawCompare(sol);
    this.view.redraw();
  }

  clear(message) {
    const had = this.view.S.live;
    this.view.S.live = null;
    this.status.textContent = message;
    this.status.classList.add("bad");
    this.pane.querySelector("#liveCompare").replaceChildren();
    if (had) this.view.redraw();
  }

  drawCompare(sol) {
    const {fmt, rawVal} = this.view;
    const table = document.createElement("table");
    table.innerHTML = "<thead><tr><th></th><th>Saved</th><th>What-if</th><th>Δ</th></tr></thead>";
    const body = table.createTBody();
    for (const key of this.cfg.compare) {
      const r = sol.readouts.find((x) => x.key === key);
      const channel = this.cfg.outputs[key];
      if (!r || !channel) continue;
      const saved = rawVal(channel);
      const tr = body.insertRow();
      tr.insertCell().textContent = r.unit === "–" ? r.label : `${r.label} (${r.unit})`;
      for (const v of [saved, r.value]) {
        const td = tr.insertCell();
        td.className = "m";
        td.textContent = fmt(v, r.dec ?? COMPARE_DEC);
      }
      const d = tr.insertCell();
      d.className = "m";
      d.textContent = (r.value - saved >= 0 ? "+" : "") + fmt(r.value - saved, r.dec ?? COMPARE_DEC);
    }
    this.pane.querySelector("#liveCompare").replaceChildren(table);
  }
}
