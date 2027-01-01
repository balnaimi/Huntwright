import { createPlanner, standard, countOf } from "./forge.js";

export async function fittingRoom({
  guide,
  locale,
  names,
  inventory,
  card,
  esc,
  b,
  img,
  ext,
  number,
  ar,
  gameAr,
  params,
  guest,
  change,
}) {
  const load = async (path) => {
    const response = await fetch("./data/" + path + ".json");
    if (!response.ok) throw Error("Equipment data: " + path);
    return response.json();
  };
  const [db, art, inventoryArt] = await Promise.all([
    load("forge"),
    load("forge-art"),
    inventory(),
  ]);
  const { info, profiles, weapons, skills } = db;
  const t = (key, en) => (ar ? locale[key] : en);
  function label(n) {
    if (!gameAr()) return n;
    const field = info[n]?.ar || skills[n]?.ar;
    return names[field?.slice(4)] || guide.T[n] || n;
  }
  const named = (n) => b(label(n));
  const term = (n) => b(gameAr() ? locale.terms[n] || n : n);
  const type = (k) => (gameAr() ? locale.types[k] : profiles[k].name);
  const charm = (n) => n.replace(/ Charm (I|II|III|IV|V)$/, "");
  const photo = (n) =>
    guide.weps[n]?.art ||
    guide.armor[n]?.art ||
    guide.decorationIcons[n] ||
    guide.charmIcons[charm(n)] ||
    art.images[art.art[n]] ||
    inventoryArt.images[inventoryArt.art[n]];
  const planner = createPlanner(db, (n) => !!photo(n));
  const storage = (guest ? "guest:" : "") + "huntwright-weapons";
  const valid = (a) =>
    Array.isArray(a) &&
    a.length === 2 &&
    a.every((k) => planner.kinds.includes(k));
  let pair = [standard, standard],
    snapshot = null;
  if (!params.has("verify") && !params.has("selftest")) {
    const shared = [params.get("main"), params.get("reserve")];
    if (valid(shared)) pair = shared;
    else
      try {
        const saved = JSON.parse(localStorage.getItem(storage));
        if (valid(saved)) pair = saved;
      } catch {}
  }
  const mixed = () => pair.some((k) => k !== standard);
  const role = (j) =>
    [
      t("primary", "Primary"),
      t("reserve", "Secondary"),
      t("head", "Head"),
      t("chest", "Chest"),
      t("arms", "Arms"),
      t("waist", "Waist"),
      t("legs", "Legs"),
      t("charm", "Charm"),
    ][j];
  const stat = (k, v) => `${b(k)} ${number(v)}`;
  const sign = (v) => (v > 0 ? "+" : "") + v;
  const list = (values, signed = false) =>
    Object.entries(values)
      .map(([k, v]) => stat(label(k), signed ? sign(v) : v))
      .join(" · ");
  const slots = (n, layout = info[n].slots) =>
    layout.map((size) => number("[" + size + "]")).join(" ") ||
    t("none", "None");
  function picker() {
    return `<div class="armory">${pair.map((kind, j) => `<label>${role(j)}<select data-hand="${j}">${planner.kinds.map((k) => `<option value="${k}" ${kind === k ? "selected" : ""}>${esc(type(k))}</option>`).join("")}</select></label>`).join("")}<button type="button" class="guideBtn" data-switch aria-label="${t("swap", "Swap weapons")}" ${pair[0] === pair[1] ? "disabled" : ""}>⇄</button></div>`;
  }
  function picture(n, small = false) {
    const src = photo(n);
    if (!src) throw Error("No art for " + n);
    return img(src, small ? "forge-gem" : "forge-pic", label(n));
  }
  function credit(n) {
    const meta = art.sources[n];
    if (!meta || photo(n) !== art.images[art.art[n]]) return "";
    const title = meta.shared
      ? weapons[n]
        ? t("tree", "Shared tree illustration")
        : t("shared", "Shared jewel icon")
      : t("image", "Image");
    return `<small>${ext(meta.url, title)}</small>`;
  }
  function feature(n, round) {
    const w = weapons[n],
      f = info[n];
    const data = [
      stat(t("attack", "Attack"), f.attack),
      stat(t("crit", "Affinity"), sign(f.affinity) + "%"),
    ];
    for (const [kind, v] of f.specials) data.push(`${term(kind)} ${number(v)}`);
    if (w.defense) data.push(stat(t("def", "Defense"), sign(w.defense)));
    if (w.shell) data.push(t("shell", "Shelling") + " " + term(w.shell));
    if (w.phial) data.push(t("phial", "Phial") + " " + term(w.phial));
    if (w.kinsectLevel)
      data.push(stat(t("kinsect", "Kinsect level"), w.kinsectLevel));
    if (w.notes)
      data.push(t("notes", "Notes") + " " + w.notes.map(term).join(" / "));
    if (w.coatings)
      data.push(
        t("coatings", "Coatings") + " " + w.coatings.map(term).join(" / "),
      );
    if (w.ammo) {
      if (round)
        data.push(
          `<strong>${t("round", "Suggested ammo")}: ${term(round)}</strong>`,
        );
      data.push(
        t("ammo", "Ammo · magazine capacity") +
          ": " +
          Object.entries(w.ammo)
            .map(
              ([k, v]) =>
                term(k) +
                " " +
                number("×" + v[1]) +
                (v[2] ? " " + t("rapid", "Rapid Fire") : ""),
            )
            .join(" / "),
      );
    }
    return data.join(" · ");
  }
  function piece(x, j) {
    const n = x.gear[j],
      f = info[n],
      p = profiles[f.kind];
    const name = weapons[n]
      ? ext(
          "https://wilds.mhdb.io/" +
            (gameAr() ? "ar" : "en") +
            "/weapons/" +
            weapons[n].id,
          label(n),
        )
      : named(n);
    const detail = p
      ? feature(n, x.rounds?.[j])
      : f.res
        ? `${stat(t("def", "Defense"), f.defense)} · ${Object.entries(f.res)
            .map(([k, v]) => term(k) + " " + number(sign(v)))
            .join(" · ")}`
        : "";
    return `<section class="forge-item" data-piece="${j}"><div>${picture(n)}${credit(n)}</div><div><small>${role(j)}${p ? " · " + esc(type(f.kind)) : ""}</small><h4>${name}</h4><div>${detail}</div><div>${list(f.skills)}</div><small>${t("slots", "Slots")}: ${slots(n)}</small>${p ? `<p>${esc(ar ? locale.tips[f.kind] : p.tip)} ${p.sources.map((url, i) => ext(url, "[" + (i + 1) + "]")).join(" ")}</p>` : ""}</div></section>`;
  }
  function sockets(x) {
    return (
      x.gear
        .map((n, j) => {
          const row = x.fit[j];
          if (!row.length) return "";
          return `<h4>${role(j)} · ${named(n)}</h4>${row.map((g, k) => `<div class="forge-socket">${stat(t("slot", "Slot"), k + 1)} · ${stat(t("level", "Level"), info[n].slots[k])} ${g ? `${picture(g, true)} <div>${named(g)} · ${list(info[g].skills)} ${credit(g)}</div>` : t("empty", "Empty")}</div>`).join("")}`;
        })
        .join("") ||
      `<p>${t("noSlots", "No decoration slots in this set.")}</p>`
    );
  }
  function summary(x) {
    const chest = x.gear.slice(2, 7);
    const defense = chest.reduce((s, n) => s + info[n].defense, 0);
    return `<h3>${stat(t("defTotal", "Armor defense before upgrades"), defense)}</h3>${pair.map((k, j) => `<h4>${role(j)} · ${b(type(k))}</h4><p>${list(planner.total(x, j)) || t("none", "None")}</p>`).join("")}`;
  }
  function materials(x) {
    if (snapshot) return "";
    return `<details class="forge-section forge-prep"><summary>${t("forge", "From scratch at the smithy")} · ${number(x.cost.toLocaleString("en-US"))} ${t("money", "z")}</summary><ol>${x.steps.map((s) => `<li>${named(s.name)} · ${number(s.cost)} ${t("money", "z")}${s.from ? " · " + t("uses", "Uses") + " " + named(s.from) : ""}</li>`).join("")}</ol><h4>${t("materials", "Combined materials")}</h4>${Object.entries(
      x.materials,
    )
      .map(([n, q]) => {
        const route =
          db.routes[n]?.find(([, , kind]) => kind === "target-reward") ||
          db.routes[n]?.[0];
        return `<div>${named(n)} ${number("×" + q)} ${route ? " · " + named(route[0]) + " · " + term(route[1]) : ""}</div>`;
      })
      .join("")}</details>`;
  }
  function alternatives(x, m) {
    const choices = planner.alternatives(x, m, snapshot);
    const rows = new Set();
    return (
      `<p>${t("single", "Compare one change at a time. The target build and crafting list stay unchanged. Check your smithy for unlocks.")}</p>` +
      choices
        .map(({ idx, slot, original, n, held, delta, lost, row, missing }) => {
          const id = idx + ":" + original;
          if (rows.has(id)) return "";
          rows.add(id);
          const old = info[original],
            now = info[n],
            weapon = !!weapons[n];
          const stats = [];
          if (weapon) {
            stats.push(
              stat(t("attack", "Attack"), sign(now.attack - old.attack)),
              stat(
                t("crit", "Affinity"),
                sign(now.affinity - old.affinity) + "%",
              ),
            );
          }
          if (old.res) {
            stats.push(
              stat(t("def", "Defense"), sign(now.defense - old.defense)),
            );
            for (const [k, v] of Object.entries(now.res))
              if (old.res[k] !== v)
                stats.push(term(k) + " " + number(sign(v - old.res[k])));
          }
          if (slot < 0)
            stats.push(
              `${t("slots", "Slots")}: ${slots(original, x.sockets?.[original])} ${ar ? "←" : "→"} ${slots(n)}`,
            );
          const state = snapshot
            ? `${missing ? t("short", "Short") + " " + number(missing) + " · " : ""}${held ? t("available", "Spare owned") : t("target", "Not spare · craft or obtain")}`
            : "";
          return `<section class="forge-item" data-alternative="${idx}"><div>${picture(n, slot >= 0)}${credit(n)}</div><div><small>${role(idx)} ${slot >= 0 ? " · " + stat(t("slot", "Slot"), slot + 1) : ""} ${state ? " · " + state : ""}</small><h4>${named(original)} ${ar ? "←" : "→"} ${named(n)}</h4><div>${stats.join(" · ")}</div>${weapon ? `<div>${feature(n)}</div>` : ""}<div>${t("delta", "Skill change")}: ${list(delta, true) || t("same", "No change")}</div>${lost.length ? `<strong>${t("lost", "No longer fit")}: ${lost.map(named).join(" · ")}</strong>` : ""}${slot < 0 && row.length ? `<small>${t("refit", "Refit in slot order")}: ${row.map((g) => (g ? named(g) : t("empty", "Empty"))).join(" · ")}</small>` : ""}</div></section>`;
        })
        .join("")
    );
  }
  function bind(m, r, z, x, zoom) {
    const nav = card.querySelector(".guideTabs");
    nav.insertAdjacentHTML("beforebegin", picker());
    function update(next, j) {
      pair = next;
      try {
        localStorage.setItem(storage, JSON.stringify(pair));
      } catch {}
      change();
      card.querySelector(`[data-hand="${j}"]`).focus({ preventScroll: true });
    }
    for (const sel of card.querySelectorAll("[data-hand]"))
      sel.onchange = () => {
        const next = pair.slice();
        next[+sel.dataset.hand] = sel.value;
        if (valid(next)) update(next, sel.dataset.hand);
      };
    card.querySelector("[data-switch]").onclick = () =>
      update([...pair].reverse(), 0);
    const target = card.querySelector(".loadlist");
    const details = document.createElement("details");
    details.className = "forge-section alternatives";
    details.innerHTML = `<summary>${t("temporary", "Missing a piece? Compare temporary swaps")}</summary>`;
    target.before(details);
    details.ontoggle = () => {
      if (!details.open || details.children.length > 1) return;
      details.insertAdjacentHTML(
        "beforeend",
        alternatives(x || planner.build(m, r, z, pair, snapshot), m),
      );
      zoom();
    };
  }
  function render(x, m) {
    const shopping = {
      names: x.gear.slice(2, 7),
      gs: {
        weapon: x.gear
          .slice(0, 2)
          .map((name, j) => ({ name, fit: x.fit[j].map((g) => [0, 0, 0, g]) })),
        armor: x.fit
          .slice(2)
          .flat()
          .map((g) => [0, 0, 0, g]),
        recount: Object.keys(countOf(x.fit.flat())),
      },
    };
    const eq = x.gear.map((n, j) => piece(x, j)).join("");
    const leads = pair
      .map(
        (k, j) =>
          `<button type="button" class="guideBtn" data-open-kit="${j}">${picture(x.gear[j])}<span>${role(j)} · ${b(type(k))}<strong>${named(x.gear[j])}</strong></span></button>`,
      )
      .join("");
    const brief = `<div class="forge-brief">${leads}</div>`;
    const gear = `<section class="forge-section forge-gear"><h3>${t("pair", "Shared armor · two independent weapons")}</h3><p>${t("basis", "Suggested from rank, elemental matchup, innate skills and slots. Not a maximum damage ranking. Check quest unlocks at the smithy.")}</p>${eq}${summary(x)}</section>`;
    const jewels = `<section class="forge-section forge-sockets"><h3>${t("socketTitle", "Decoration placement")}</h3><p>${x.mode && x.rank ? t("count", "Reserve one copy per slot across both weapons.") : t("starter", "No jewels required. Empty slots are intentional.")}</p>${sockets(x)}</section>`;
    return { brief, gear, jewels, shopping, prep: materials(x) };
  }
  return {
    mixed,
    bind,
    render,
    artwork(assign) {
      for (const [name, i] of Object.entries(art.art))
        assign(name, art.images[i]);
    },
    build: (m, r, z) => planner.build(m, r, z, pair, snapshot),
    snapshot(a) {
      snapshot = a;
      return planner.journal(a, guide.monsters, pair);
    },
    current: () => snapshot,
    suffix: () => (mixed() ? ":" + pair.join(":") : ""),
    title: () => pair.map(type).join(" + "),
    setParams(p) {
      p.set("main", pair[0]);
      p.set("reserve", pair[1]);
    },
    label,
    role,
    description: t(
      "check",
      "Counts include both weapons and each copy of a decoration. Ticks are manual, not inventory.",
    ),
    first: t(
      "first",
      "No jewels or charm needed. Upgrade armor before difficult hunts.",
    ),
    intro: t("intro", "14 weapon classes · Built by a Hunter, for Hunters."),
  };
}
