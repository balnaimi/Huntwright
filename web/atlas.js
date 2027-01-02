// Keep the original build mounted while browsing. Only load the catalogue on demand.
export function installAtlas({ ar, gameAr, locale, monsters, plate, fitting, db, b, esc, start }) {
  const { photo, type, fieldRoute, supply, mapped } = fitting.trail;
  const t = (s) => ar ? locale.ui[s] || s : s;
  const title = (s) => t(s[0].toUpperCase() + s.slice(1).replaceAll("-", " "));
  const rank = (v) => v === "high" ? t("High Rank") : t("Low Rank");
  const normalize = (s) => s.normalize("NFKD").toLowerCase().replace(/[\p{M}\u0640]/gu, "")
    .replace(/[^\p{L}\p{N}+]+/gu, " ").trim();
  const unique = (a) => [...new Set(a)];
  const book = new Map(monsters.map(m => [m.title, m]));
  const dialog = document.createElement("dialog");
  dialog.id = "wildsAtlas";
  dialog.setAttribute("aria-label", t("Wilds Atlas"));
  document.body.append(dialog);
  const button = document.getElementById("openAtlas");
  const sections = ["Monsters", "Small monsters", "Items", "Quests", "Weapons", "Armor", "Armor sets", "Charms",
    "Decorations", "Skills", "Locations", "Kinsects", "Palico weapons", "Palico armor", "Food skills", "Awards", "Training"];
  let data, loading, ids, state, stack, serial = 0;
  const lookup = new Map(), incoming = new Map(), searches = new Map();
  const name = (id) => gameAr() ? locale.names[id] : data[id].n;
  const category = (x) => x.kind ? (db.profiles[x.kind] ? type(x.kind) : title(x.kind)) : "";
  function index(records) {
    ids = Object.keys(records);
    for (const id of ids) {
      const r = records[id];
      const aliases = [r.n, locale.names[id], book.get(r.n)?.labelAR, db.profiles[r.kind]?.name, category(r)].filter(Boolean);
      searches.set(id, normalize(aliases.join(" ")));
      if (!lookup.has(r.n) || ["Items", "Monsters", "Small monsters"].includes(r.k)) lookup.set(r.n, id);
      incoming.set(id, {});
    }
    for (const id of ids) {
      const r = records[id];
      const add = (key, group, tail = "") => (incoming.get(key)[group] ??= []).push([id, tail]);
      for (const key of r.via || []) {
        if (records[key].k !== "Items") add(key, "Related items");
      }
      if (r.group) add(r.group, "Pieces");
      for (const [skill] of r.skills || []) add(skill, "Related gear");
      for (const [prev, , items] of r.recipes || []) {
        if (prev) add(prev, "Upgrades to");
        for (const [key] of items) add(key, "Used for");
      }
      for (const [, items] of r.mix || []) for (const key of items) add(key, "Used for");
      for (const key of [...r.targets || [], ...r.encounters || []]) add(key, "Related quests");
      for (const key of r.places || []) add(key, r.k === "Quests" ? "Related quests" : "Monsters in this area");
      for (const key of r.featured || []) add(key, "Event and arena quests");
      for (const [key, chance, qty] of r.rewards || []) add(key, "Quest rewards", odds(chance, qty));
      for (const [key, tier, method, chance, qty] of r.drops || []) add(key, "small", [tier, method, chance, qty]);
    }
    for (const [item, rows] of Object.entries(db.routes)) {
      for (const [monster, tier] of rows) {
        if (!book.get(monster)?.full[Number(tier === "high")]) continue;
        (incoming.get(lookup.get(monster))[tier] ??= new Set()).add(lookup.get(item));
      }
    }
    data = records;
  }
  const heading = (text) => `<h3>${esc(t(text))}</h3>`;
  const hint = (s) => `<p class="at-hint">${esc(t(s))}</p>`;
  const odds = (chance, qty) => `${b(chance + "%")}${qty > 1 ? " · " + b("×" + qty) : ""}`;
  function icon(id) {
    const r = data[id];
    const src = book.get(r.n)?.icon || (["Weapons", "Armor", "Charms", "Decorations", "Items"].includes(r.k) && photo(r.n));
    return src ? `<img src="${esc(src)}" alt="">` : "";
  }
  function meta(r) {
    return [r.stars ? b(r.stars + "★") : "", category(r) || t(r.k), r.rank && rank(r.rank)].filter(Boolean).join(" · ");
  }
  function link(id, tail = "", material = "", tier = "") {
    const r = data[id];
    return `<button type="button" class="at-row" data-entry="${id}" data-need="${material}" data-tier="${tier}">
      ${icon(id)}<span><strong>${b(name(id))}</strong><small>${meta(r)}</small></span>${tail ? `<em>${tail}</em>` : ""}</button>`;
  }
  function group(label, rows, max = 8) {
    if (!rows.length) return "";
    const items = unique(rows);
    const grid = (list) => `<div class="at-grid">${list.join("")}</div>`;
    return heading(label) + grid(items.slice(0, max)) + (items.length > max ?
      `<details><summary>${t("Show more")} ${b("+" + (items.length - max))}</summary>${grid(items.slice(max))}</details>` : "");
  }
  function stats(r) {
    const pairs = [];
    const add = (key, value) => { if (value !== undefined) pairs.push(`<div>${t(key)} <strong>${b(value)}</strong></div>`); };
    add("Rarity", r.rarity);
    add("Attack with coefficient", r.attack);
    add("Raw attack", r.raw);
    add("Base defense", r.defense);
    if (r.affinity !== undefined) add("Affinity", r.affinity + "%");
    for (const [k, v] of r.elements || []) add(title(k), v);
    for (const [k, v] of Object.entries(r.res || {})) add(title(k), v > 0 ? "+" + v : v);
    if (r.slots) add("Slots", r.slots.map(s => `[${s}]`).join(" "));
    add("Carry limit", r.carry);
    add("Value", r.value);
    add("Zones", r.zones);
    add("Hunter Rank required", r.hr);
    add("Minutes", r.minutes);
    add("Zenny", r.z);
    for (const [k, v] of Object.entries(r.stats || {})) {
      const [word, ...rest] = v.split(" ");
      add(k, [t(word), ...rest].join(" ") + (k === "Affinity" ? "%" : ""));
    }
    return pairs.length ? `<div class="at-stats">${pairs.join("")}</div>` : "";
  }
  function action(method) {
    return method === "slinger-gather" ? t("Gather with the Slinger") : supply[method];
  }
  function sources(id, only = "", tier = "") {
    const r = data[id];
    const { routes, gather } = fieldRoute(r.n, tier || "high");
    const rows = [];
    if (!only && gather) {
      const place = [gather.rank && supply[gather.rank], gather.region && mapped(gather.region), supply[gather.method]].filter(Boolean).join(" · ");
      const target = lookup.get(gather.target === "Ceratonoth" ? "Ceratonoth (Male)" : gather.target);
      rows.push(target ? link(target, place, id, gather.rank) : `<p>${place}</p>`);
    }
    for (const row of routes) {
      const mid = lookup.get(row.m);
      if (only && (mid !== only || row.rank !== tier)) continue;
      const note = row.special ? supply.specific : odds(row.chance, row.qty);
      const text = `${rank(row.rank)} · ${row.action} ${note}`;
      rows.push(only ? `<p>${text}</p>` : link(mid, text, id, row.rank));
    }
    for (const [mid, [level, method, chance, qty]] of [...incoming.get(id).small || []].sort((a, b) => b[1][2] - a[1][2])) {
      if (only && (mid !== only || level !== tier)) continue;
      const text = `${rank(level)} · ${action(method)} ${odds(chance, qty)}`;
      rows.push(only ? `<p>${text}</p>` : link(mid, text, id, level));
    }
    return group(only ? "Your material" : "How to get it", rows, 4);
  }
  function monster(id, r, related) {
    const m = book.get(r.n);
    const materials = (tier) => unique([...(related[tier] || []), ...(r.drops || []).filter(row => row[1] === tier).map(row => row[0])]);
    const ranks = ["low", "high"].filter(k => materials(k).length);
    const tier = ranks.includes(state.rank) ? state.rank : ranks[0];
    const needed = materials(tier).includes(state.need) ? state.need : null;
    const toggle = ranks.map(k => `<button data-switch="${k}" aria-pressed="${k === tier}">${rank(k)}</button>`).join("");
    const qs = (related["Related quests"] || []).map(([key]) => key).filter(key => {
      const stars = data[key].stars;
      if (data[key].hr && tier) return (tier === "high") === (data[key].hr >= 9);
      return !tier || !stars || (tier === "high") === (stars >= 4);
    }).sort((a, b) => Number(data[b].kind === "optional") - Number(data[a].kind === "optional"));
    const tip = m ? `<p>${esc(ar ? m.tipAR : m.tipEN)}</p>` : "";
    const map = m && (plate(m, true) || `<img class="at-portrait" alt="" src="${esc(m.art)}">`);
    const focus = needed ? `<div class="at-focus">${link(needed)}${sources(needed, id, tier)}</div>` : "";
    return `<div class="at-tabs">${toggle}</div>` + group("Where to go", (r.places || []).map(key => link(key))) + focus +
      group("Related quests", qs.map(key => link(key, data[key].objective ? title(data[key].objective) : "")), 2) + tip +
      (map ? `<div class="exhibit">${map}</div>` : "") + group(needed ? "Other materials" : "Materials",
        materials(tier).filter(key => key !== needed).map(key => link(key, "", "", tier))) + (needed ? hint(supply.per) : "");
  }
  function details(id) {
    const r = data[id], related = incoming.get(id), isMonster = book.has(r.n) || r.k === "Small monsters";
    let body = `<div class="at-title">${icon(id)}<div><small>${meta(r)}</small><h2 tabindex="-1">${b(name(id))}</h2></div></div>`;
    if (isMonster) body += monster(id, r, related);
    if (r.k === "Training") body += hint("Use this target to practise weapon attacks in the Training Area.");
    if (r.k === "Items") {
      if (id === "i731") body += hint("The image shows the deployed shield, not an inventory icon.");
      if (id === "i440") body += hint("The appraisal symbol is tinted to match the catalogued item color.");
      if (["i732", "i733", "i734", "i735"].includes(id)) body += hint("Action icon from the FINAL FANTASY XIV job guide.");
      const where = sources(id, "", state.rank);
      body += where;
      const note = r.obtain || r.supply || r.bonus || r.unverified || r.past;
      const label = r.supply ? "Quest supplies" : r.bonus ? "Bonus reward category" :
        r.unverified ? "Availability not confirmed" : r.past ? "Past offer" : "How to get it";
      if (note) body += heading(label) + hint(note);
      if (r.via) {
        const destinations = r.via.map(key => link(key));
        const section = r.supply ? "Regular alternative" : r.via.every(key => data[key].k === "Locations") ? "Where to go" : "See also";
        body += group(section, destinations, 5);
      }
      const events = related["Event and arena quests"];
      if (events) body += group("Event and arena quests", events.map(([key]) => link(key, data[key].hr ? t("Hunter Rank required") + " " + b(data[key].hr) : "")));
      if (!where && !r.mix && !related["Quest rewards"] && !events && !note) body += hint("No confirmed route in this edition.");
    }
    if (r.k === "Quests") {
      if (id.startsWith("e") && gameAr()) body += `<p lang="en">${b(r.n)}</p>` + hint("Guide translation. Match the English title and location in the quest list.");
      if (r.featured) body += group("Featured rewards", r.featured.map(key => link(key)));
      body += group(r.objective ? title(r.objective) : "Target", (r.targets || []).map(key => link(key, b("×" + r.count), "", r.stars ? r.stars >= 4 ? "high" : "low" : "")));
      body += group("Also listed", (r.encounters || []).map(key => link(key)));
      body += group("Location", (r.places || []).map(key => link(key))) + hint("Check availability and unlocks in the game.");
    }
    if (r.rewards) body += group("Quest rewards", r.rewards.map(([key, chance, qty]) => link(key, odds(chance, qty))));
    if (related["Quest rewards"]) body += group("Quest rewards", related["Quest rewards"].map(([key, note]) => link(key, note)), 4);
    if (r.rewards || related["Quest rewards"] || related.small || db.routes[r.n]) body += hint(supply.per);
    body += stats(r);
    for (const [prev, cost, parts] of r.recipes || []) {
      body += heading(prev ? "Upgrade from" : "Forge") + (prev ? link(prev) : "") + `<p>${b(cost.toLocaleString("en-US"))} ${t("Zenny")}</p>`;
      body += `<div class="at-grid">${parts.map(([key, qty]) => link(key, b("×" + qty), "", r.rank || state.rank)).join("")}</div>`;
    }
    if (!r.recipes && ["Armor", "Charms", "Weapons"].includes(r.k)) body += hint("No standard recipe listed.");
    if (!related.Pieces && r.k === "Armor sets") body += hint("No pieces listed.");
    for (const [amt, keys] of r.mix || []) body += group(t("Mix") + " ×" + amt, keys.map(key => link(key)));
    if (r.skills) body += group("Skills and bonuses", r.skills.map(([key, lv]) => link(key, lv ? b(lv) : "")));
    if (r.group) body += group("Armor sets", [link(r.group)]);
    if (r.text) {
      const label = { Locations: "Camp sites", Quests: "Steps", Skills: "Level effects" }[r.k];
      if (label) body += heading(label);
      const lines = ar ? locale.notes[id] : r.text;
      body += lines.map(line => `<p>${b(line)}</p>`).join("");
    }
    for (const section of ["Pieces", "Related items", "Upgrades to", "Monsters in this area", "Related quests", "Used for", "Related gear"]) {
      if (!related[section] || isMonster && section === "Related quests") continue;
      body += group(section, related[section].map(([key]) => link(key)));
    }
    return body;
  }
  function results() {
    const q = normalize(state.query).split(" ");
    const list = ids.filter(id => (!state.filter || data[id].k === state.filter) && q.every(word => searches.get(id).includes(word)));
    const exact = normalize(state.query);
    if (exact) {
      const score = id => [data[id].n, locale.names[id]].some(s => normalize(s) === exact);
      list.sort((a, b) => Number(score(b)) - Number(score(a)));
    }
    dialog.querySelector(".at-count").textContent = list.length;
    dialog.querySelector(".at-list").innerHTML = list.length ? `<div class="at-grid">${list.slice(0, state.limit).map(id => link(id)).join("")}</div>` +
      (list.length > state.limit ? `<button data-more>${t("Show more")}</button>` : "") : hint("No matches. Try a shorter name.");
  }
  function render(restore = false) {
    dialog.innerHTML = `<header>${stack.length ? `<button data-back>${t("Back")}</button>` : ""}
      ${state.id ? `<button data-browse>${t("Browse")}</button>` : `<strong>${t("Wilds Atlas")}</strong>`}
      <button data-close>${t("Close")} ×</button></header><div class="at-body">${state.id ? details(state.id) :
      `<div class="at-search"><input type="search" aria-label="${t("Search in English or Arabic")}" placeholder="${t("Search in English or Arabic")}" value="${esc(state.query)}">
      <select aria-label="${t("All categories")}"><option value="">${t("All categories")}</option>${sections.map(k => `<option value="${k}" ${state.filter === k ? "selected" : ""}>${t(k)}</option>`).join("")}</select><bdi class="at-count" aria-live="polite"></bdi></div><div class="at-list"></div>`}</div>`;
    if (!state.id) results();
    if (restore) for (const i of state.expanded) dialog.querySelectorAll("details")[i]?.setAttribute("open", "");
    const focus = restore && dialog.querySelectorAll("[data-entry]")[state.focus];
    (focus || dialog.querySelector("h2,input")).focus({preventScroll:true});
    dialog.querySelector(".at-body").scrollTop = restore ? state.scroll : 0;
  }
  const view = (id, rank, need) => ({ id, rank, need, query: "", filter: "", limit: 32 });
  function navigate(next, el) {
    state.scroll = dialog.querySelector(".at-body").scrollTop;
    state.focus = [...dialog.querySelectorAll("[data-entry]")].indexOf(el);
    state.expanded = [...dialog.querySelectorAll("details")].flatMap((d, i) => d.open ? [i] : []);
    stack.push(state);
    state = next;
    render();
  }
  dialog.oninput = (event) => {
    if (event.target.matches("input")) state.query = event.target.value;
    else if (event.target.matches("select")) state.filter = event.target.value;
    else return;
    state.limit = 32;
    results();
  };
  dialog.onclick = (event) => {
    const el = event.target.closest("button");
    if (!el) return;
    const d = el.dataset;
    if (el.hasAttribute("data-close")) dialog.close();
    else if (el.hasAttribute("data-back")) { state = stack.pop(); render(true); }
    else if (el.hasAttribute("data-more")) { state.limit += 32; results(); }
    else if (el.hasAttribute("data-browse")) navigate(view(), el);
    else if (d.switch) { state.rank = d.switch; render(); }
    else if (d.entry) navigate(view(d.entry, d.tier || state.rank, d.need || (data[state.id]?.k === "Items" ? state.id : "")), el);
  };
  dialog.onclose = () => { if (!dialog.open) { dialog.replaceChildren(); stack = []; } };
  async function open(value = "", tier, need) {
    const request = ++serial;
    stack = [];
    dialog.innerHTML = `<p role="status">${t("Loading…")}</p>`;
    dialog.showModal();
    try {
      loading ??= fetch("./data/atlas.json").then(response => {
        if (!response.ok) throw Error("Atlas request failed");
        return response.json();
      }).then(index);
      await loading;
      if (!dialog.open || serial !== request) return;
      const id = Object.hasOwn(data, value) ? value : lookup.get(value);
      state = view(id, tier, lookup.get(need));
      if (!id) state.query = value;
      render();
    } catch (err) {
      loading = null;
      console.error(err);
      dialog.innerHTML = `<header><button data-close>${t("Close")}</button></header>${hint("Unable to load the atlas. Try again.")}`;
    }
  }
  button.onclick = () => open();
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-atlas]");
    if (!el) return;
    event.stopPropagation();
    open(el.dataset.atlas, el.dataset.rank, el.closest("[data-material]")?.dataset.material);
  }, true);
  if (start !== null) open(start);
}
