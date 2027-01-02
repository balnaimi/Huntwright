import { createPlanner, standard, countOf, styles, goals } from "./forge.js";

export async function fittingRoom({
  guide,
  locale,
  names,
  equipment,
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
  const { db, art, inventoryArt } = equipment;
  const { info, profiles, weapons, skills } = db;
  const t = (key, en) => (ar ? locale[key] : en);
  // The coefficient only affects presentation. Never reverse a rounded value.
  const scaleKey = (guest ? "guest:" : "") + "huntwright-attack";
  let raw = false;
  try {
    raw = !params.has("verify") && !params.has("selftest") && localStorage.getItem(scaleKey) === "raw";
  } catch {}
  const attack = {
    value(n, fallback = info[n]?.attack) {
      return raw ? weapons[n]?.raw ?? fallback : fallback;
    },
    control() {
      return `<div class="attack-switch" role="group" aria-label="${t("attackDisplay", "Weapon Attack Power Display")}">
        <button type="button" data-scale="display" aria-pressed="${!raw}">${t("withFactor", "With coefficient")}</button>
        <button type="button" data-scale="raw" aria-pressed="${raw}">${t("noFactor", "Without coefficient")}</button></div>`;
    },
    set(mode) {
      if (raw === (mode === "raw")) return false;
      raw = mode === "raw";
      try { localStorage.setItem(scaleKey, mode); } catch {}
      return true;
    },
  };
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
  const preference = storage + ":style";
  let style = styles[0];
  if (params.has("verify")) style = "balanced";
  else if (styles.includes(params.get("style"))) style = params.get("style");
  else if (
    !params.has("style") &&
    valid([params.get("main"), params.get("reserve")])
  )
    style = "balanced";
  else if (!params.has("style") && !params.has("selftest")) {
    try {
      const saved = localStorage.getItem(preference);
      if (styles.includes(saved)) style = saved;
    } catch {}
  }
  if (planner.kinds.includes(params.get("main"))) pair[0] = params.get("main");
  const oldLink =
    !params.has("goal") && (params.has("style") || params.has("reserve"));
  let goal = "general";
  if (params.has("verify") || oldLink) goal = "classic";
  else if (goals.includes(params.get("goal")) && params.get("goal") !== "owned")
    goal = params.get("goal");
  else if (!params.has("selftest") && !params.has("goal"))
    try {
      const saved = localStorage.getItem(storage + ":goal");
      if (goals.includes(saved) && saved !== "owned") goal = saved;
    } catch {}
  const goalNames = {
    general: t("general", "All-round"),
    damage: t("damageGoal", "Damage"),
    survival: t("survivalGoal", "Survival"),
    counter: t("counterGoal", "Monster counter"),
    budget: t("budgetGoal", "Easy craft"),
    owned: t("ownedGoal", "Owned only"),
    classic: t("classicGoal", "Classic guide"),
  };
  const reasons = {
    general: t(
      "generalTip",
      "One set for solo hunts or random groups. Ranked by combat performance, not crafting cost. Keep it across monsters at the same rank and stage.",
    ),
    damage: t(
      "damageTip",
      "Favors raw attack, affinity and offensive skills. This is not a damage simulation.",
    ),
    survival: t(
      "survivalTip",
      "Favors armor defense, stun protection and recovery. You still need to dodge.",
    ),
    counter: t(
      "counterTip",
      "Matches the target’s elements, resistances and useful skills. Gear may change with each hunt.",
    ),
    budget: t(
      "budgetTip",
      "Short upgrade paths, fewer ingredients and no mandatory jewels or charm.",
    ),
    owned: t(
      "ownedTip",
      "Only supported items in your journal. Mounted jewels may need moving. Check your current defense in game.",
    ),
    classic: t(
      "classicTip",
      "Previous recommendations, including the original two Great Sword sets.",
    ),
  };
  const solo = () => style === "specialized";
  const hands = () => (solo() ? pair.slice(0, 1) : pair);
  const mixed = () =>
    goal !== "classic" || solo() || pair.some((k) => k !== standard);
  const styleNames = {
    specialized: t("specialized", "Specialized"),
    focus: t("focus", "Primary Focus"),
    balanced: t("balanced", "Balanced"),
  };
  const styleHints = {
    specialized: t(
      "soloHint",
      "One weapon. Its armor, jewels and shopping list ignore the reserve.",
    ),
    focus: t(
      "focusHint",
      "Keep the specialist build intact. Fit a backup to the same armor.",
    ),
    balanced: t(
      "balancedHint",
      "Both classes have equal influence on shared armor and its jewels.",
    ),
  };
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
  function handSelect(kind, j, caption = role(j)) {
    return `<label>${caption}<select data-hand="${j}">${planner.kinds.map((k) => `<option value="${k}" ${kind === k ? "selected" : ""}>${esc(type(k))}</option>`).join("")}</select></label>`;
  }
  function picker(m, x) {
    const lead = solo() ? t("weaponOnly", "Weapon") : role(0);
    const simple = goal === "general" && solo();
    const caption = x?.unavailable
      ? t(
          "notOwned",
          "No complete owned set for this choice. Showing All-round instead.",
        )
      : reasons[goal];
    return `<div class="strategy">
      <div class="goal-head"><strong>${goalNames[x?.goal || goal]}</strong>${!simple ? `<button type="button" data-easy>${t("quickReset", "Back to All-round")}</button>` : ""}</div>
      <p class="strategy-hint" role="status">${caption}</p>
      <div class="armory ${solo() ? "one-hand" : ""}">${handSelect(pair[0], 0, lead)}${solo() ? "" : handSelect(pair[1], 1) + `<button type="button" class="guideBtn" data-switch aria-label="${t("swap", "Swap weapons")}" ${pair[0] === pair[1] ? "disabled" : ""}>⇄</button>`}</div>
      <details class="advanced"><summary>${t("advanced", "Advanced options")} <small>${simple ? "" : styleNames[style]}</small></summary>
        <label class="goal-select">${t("objective", "Build goal")}<select data-goal>${goals.filter(k => k !== "owned" || window.journalHost).map((k) => `<option value="${k}" ${k === goal ? "selected" : ""} ${k === "owned" && !snapshot ? "disabled" : ""}>${goalNames[k]}${k === "owned" && !snapshot ? " · " + t("requiresBook", "Journal required") : ""}</option>`).join("")}</select></label>
        <div class="strategies" role="group" aria-label="${t("style", "Build style")}">${styles.map((k) => `<button type="button" data-style="${k}" aria-pressed="${style === k}">${styleNames[k]}</button>`).join("")}</div>
        <p class="strategy-hint">${styleHints[style]}${solo() && m.elements.includes(">") ? " " + t("phase", "For phase changes, use Primary Focus and Monster counter.") : ""}</p>
        ${goal === "owned" ? `<p>${t("ownedShare", "Inventory stays private. Shared links open All-round, not your owned set.")}</p>` : ""}
        <details class="style-compare"><summary>${t("compareStyles", "Compare builds")}</summary>
          ${solo() ? `<div class="armory one-hand">${handSelect(pair[1], 1, t("otherWeapon", "Second class for comparison only"))}</div>` : ""}
          <div class="style-results"></div>
        </details>
      </details></div>`;
  }
  function comparison(m, r, z) {
    const plans = styles.map((k) =>
      planner.build(m, r, z, pair, snapshot, k, goal),
    );
    const other = planner.build(
      m,
      r,
      z,
      [pair[1], pair[0]],
      snapshot,
      "specialized",
      goal,
    );
    if (plans.some((p) => p.unavailable) || other.unavailable)
      return `<p>${t("compareOwned", "A complete inventory set is required for every column. Choose another goal to compare.")}</p>`;
    const metrics = plans.map((x) => planner.metrics(x));
    const primary = plans.map((x) => planner.total(x, 0));
    const delta = (v, base) =>
      number(v) +
      (v === base
        ? ""
        : ` <small class="${v > base ? "gain" : "loss"}">${number("(" + sign(v - base) + ")")}</small>`);
    const row = (key, values, relative = true) =>
      `<tr><th scope="row">${key}</th>${values.map((v, i) => `<td ${style === styles[i] ? 'class="current"' : ""}>${relative ? delta(v, values[0]) : v}</td>`).join("")}</tr>`;
    const header = (caption) =>
      `<tr><th colspan="4" class="difference-group">${caption}</th></tr>`;
    const keyset = [...new Set(primary.flatMap((x) => Object.keys(x)))];
    const changed = keyset.filter((s) =>
      primary.some((x) => x[s] !== primary[0][s]),
    );
    const rows = [
      row(
        t("mainClass", "Main"),
        plans.map((x) => named(x.gear[0])),
        false,
      ),
      row(
        role(1),
        plans.map((x) => (x.gear[1] ? named(x.gear[1]) : "—")),
        false,
      ),
      row(
        t("defBase", "Base defense"),
        metrics.map((v) => v.defense),
      ),
      ...Object.keys(metrics[0].res).map((k) =>
        row(
          term(k),
          metrics.map((v) => v.res[k]),
        ),
      ),
      row(
        t("jewelCopies", "Jewel copies"),
        plans.map((x) => number(x.fit.flat().filter(Boolean).length)),
        false,
      ),
      row(
        snapshot ? t("costDue", "Remaining cost") : t("cost", "Smithy cost"),
        plans.map((x) => number(x.cost.toLocaleString("en-US"))),
        false,
      ),
      header(
        t("skillChanges", "Active skill changes") + " · " + b(type(pair[0])),
      ),
      ...(changed.length
        ? changed.map((s) =>
            row(
              b(label(s)),
              primary.map((x) => x[s] || 0),
            ),
          )
        : [header(t("unchanged", "No change to primary skills."))]),
    ];
    if (pair[0] !== pair[1]) {
      const second = [
        planner.total(other, 0),
        ...plans.slice(1).map((x) => planner.total(x, 1)),
      ];
      const diffs = [...new Set(second.flatMap((x) => Object.keys(x)))].filter(
        (s) => second.some((x) => x[s] !== second[0][s]),
      );
      rows.push(
        header(
          t("secondarySkills", "Secondary vs its own specialist build") +
            " · " +
            b(type(pair[1])),
        ),
      );
      rows.push(
        row(
          t("weaponOnly", "Weapon"),
          [
            named(other.gear[0]),
            ...plans.slice(1).map((x) => named(x.gear[1])),
          ],
          false,
        ),
      );
      rows.push(
        ...(diffs.length
          ? diffs.map((s) =>
              row(
                b(label(s)),
                second.map((x) => x[s] || 0),
              ),
            )
          : [header(t("same", "No change"))]),
      );
    }
    return `<p>${t("compareNote", "Changes are relative to Specialized. Base armor values exclude skills, upgrades and buffs. Costs are in zenny and include both weapons when equipped.")}</p>
      <table><thead><tr><th>${b(type(pair[0]))}</th>${styles.map((k) => `<th scope="col" class="${style === k ? "current" : ""}">${styleNames[k]}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>
      ${pair[0] !== pair[1] ? `<button type="button" data-specialize>${t("specializeOther", "Specialize in")} · ${b(type(pair[1]))}</button>` : ""}`;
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
    return `<small>${ext(meta.url, title + " ↗")}</small>`;
  }
  function feature(n, round) {
    const w = weapons[n],
      f = info[n];
    const data = [
      stat(t("attack", "Attack"), attack.value(n)),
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
  // Cache standalone routes only. An assembled kit may share pieces or use stored gear.
  const singleRoutes = new Map();
  function singleRoute(n) {
    if (!singleRoutes.has(n)) singleRoutes.set(n, planner.costFor([n], [[]], null));
    return singleRoutes.get(n);
  }
  const money = (amount) => number(amount.toLocaleString("en-US")) + " " + t("money", "z");
  function craftName(n, text = label(n)) {
    return `<button type="button" class="craft-name" aria-expanded="false">${b(text)}</button>`;
  }
  function craftSheet(n, rank, url = "") {
    const plan = singleRoute(n);
    return `<details class="piece-craft" data-craft="${esc(n)}" data-tier="${rank ? 1 : 0}">
      <summary>${supply.craft} <span class="craft-price">${money(plan.cost)}</span></summary>
      <div class="craft-body"></div>${atlasLink(n, b(label(n)), rank ? "high" : "low")}${url ? `<small>${ext(url, supply.refGear + " ↗")}</small>` : ""}</details>`;
  }
  function showRecipe(sheet) {
    const body = sheet.querySelector(".craft-body");
    if (!sheet.open || body.hasChildNodes()) return;
    const plan = singleRoute(sheet.dataset.craft);
    const rank = Number(sheet.dataset.tier);
    const parts = (items) => materialList(items, rank) || `<p>${supply.zennyOnly}</p>`;
    if (plan.steps.length === 1) {
      body.innerHTML = parts(plan.materials);
      return;
    }
    body.innerHTML = `<p>${supply.startPath}</p><ol>${plan.steps.map((step) =>
      `<li><strong>${named(step.name)}</strong> · ${money(step.cost)}
        ${step.from ? `<div>${t("uses", "Uses")} ${named(step.from)}</div>` : ""}
        ${parts(step.materials)}</li>`).join("")}</ol>`;
  }
  const rowSelector = ".forge-item,.kit-piece,.kit-charm,.gs-weapon,.camp-part";
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".craft-name");
    if (!button) return;
    const sheet = button.closest(rowSelector).querySelector(".piece-craft");
    sheet.open = !sheet.open;
    showRecipe(sheet);
  });
  document.addEventListener("toggle", (event) => {
    const sheet = event.target;
    if (!sheet.matches?.("details.piece-craft")) return;
    sheet.closest(rowSelector).querySelector(".craft-name").setAttribute("aria-expanded", String(sheet.open));
    showRecipe(sheet);
  }, true);
  function piece(x, j) {
    const n = x.gear[j],
      f = info[n],
      p = profiles[f.kind];
    const name = craftName(n);
    const detail = p
      ? feature(n, x.rounds?.[j])
      : f.res
        ? `${stat(t("def", "Defense"), f.defense)} · ${Object.entries(f.res)
            .map(([k, v]) => term(k) + " " + number(sign(v)))
            .join(" · ")}`
        : "";
    const swap =
      x.goal === "general"
        ? `<details class="swap-inline" data-swap="${j}"><summary>${t("swapHere", "Temporary alternative and trade-offs")}</summary></details>`
        : "";
    return `<section class="forge-item" data-piece="${j}"><div>${picture(n)}${credit(n)}</div><div><small>${role(j)}${p ? " · " + esc(type(f.kind)) : ""}</small><h4>${name}</h4><div>${detail}</div><div>${list(f.skills)}</div><small>${t("slots", "Slots")}: ${slots(n, x.sockets?.[n])}${x.sockets?.[n] ? " · " + t("upgradeSlots", "Requires upgraded slots") : ""}</small>${p ? `<p>${esc(ar ? locale.tips[f.kind] : p.tip)} ${p.sources.map((url, i) => ext(url, "[" + (i + 1) + "]")).join(" ")}</p>` : ""}</div>${craftSheet(n, x.rank)}${swap}</section>`;
  }
  function sockets(x) {
    return (
      x.gear
        .map((n, j) => {
          const row = x.fit[j];
          if (!row.length) return "";
          return `<h4>${role(j)} · ${named(n)}</h4>${row.map((g, k) => `<div class="forge-socket">${stat(t("slot", "Slot"), k + 1)} · ${stat(t("level", "Level"), (x.sockets?.[n] || info[n].slots)[k])} ${g ? `${picture(g, true)} <div>${named(g)} · ${list(info[g].skills)} ${credit(g)}</div>` : t("empty", "Empty")}</div>`).join("")}`;
        })
        .join("") ||
      `<p>${t("noSlots", "No decoration slots in this set.")}</p>`
    );
  }
  function summary(x) {
    const chest = x.gear.slice(2, 7);
    const defense = chest.reduce((s, n) => s + info[n].defense, 0);
    return `<h3>${stat(t("defTotal", "Armor defense before upgrades"), defense)}</h3>${hands()
      .map(
        (k, j) =>
          `<h4>${role(j)} · ${b(type(k))}</h4><p>${list(planner.total(x, j)) || t("none", "None")}</p>`,
      )
      .join("")}`;
  }
  const { extra, terms, references } = db.sourcing;
  const supply = ar ? locale.supply : {
    "bone": "Search bonepiles. Mark one with the map filter and follow the route.",
    "mine": "Mine an outcrop. Mark one with the map filter and follow the route.",
    "small": "Slay this small monster and carve its body if intact.",
    "craft": "Materials and where to find them",
    "zennyOnly": "No materials required. Pay the smithy fee only.",
    "startPath": "From scratch. Skip steps you have already completed.",
    "refGear": "Equipment reference",
    "bulaCarve": "Use the map icon filter to track Bulaqchi in areas 1 or 3. Slay one and carve its intact body before it decays. Each carve gives one.",
    "tunaCatch": "Catch a Speartuna in the northeast of area 17. Try mornings during the Fallow.",
    "pickEvent": "When available, complete the event quest Hungry for Ore? (two Tempered Gravios).",
    "catEvent": "When available, complete the event quest Lalas and Toads and Bears, Oh My! (Doshaguma and Lala Barina).",
    "mealEvent": "When available, complete the event quest Meat at the Heart of Wyveria (Quematrice and Rathalos).",
    "gajauCatch": "Catch a Gajau in northern area 12 or northeastern area 17.",
    "symbolI": "Check the rewards for a 5\u2605 Tempered monster quest.",
    "symbolII": "Check the rewards for a 6\u2605 Tempered monster quest.",
    "symbolIII": "Check the rewards for a 7\u2605 or 8\u2605 Tempered monster quest.",
    "exchange": "Check Gawdygog\u2019s item trades at the Wudwud Hideout. If listed, trade 10 Ancient Wyvern Coins.",
    "stout": "Check the rewards for the 4\u2605 optional quest A Futile Fight.",
    "stout2": "Check the rewards for the optional quest Doshaguma Hunt.",
    "keen": "Check the rewards for the optional quest All Hail the Queen.",
    "azure": "Check Event Quests for A Flash of Brilliance (8\u2605, HR 41+).",
    "cloth": "Check Event Quests for Running Wild (HR 21+) when available.",
    "sketch": "Check Event Quests for Just What the Doctor Ordered (HR 100+) when available.",
    "frenzy": "Hunt a Frenzied Blangonga and check the quest rewards.",
    "target-reward": "Hunt as the quest target and check rewards.",
    "carve": "Slay the monster and carve its body.",
    "broken-part": "Break this part:",
    "broken-fragment": "Collect a broken fragment.",
    "carve-severed": "Sever the part, then carve it.",
    "carve-rotten": "Carve the decayed remains.",
    "carve-rotten-severed": "Carve the decayed severed part.",
    "carve-crystallized": "Carve the crystallized remains.",
    "wound-destroyed": "Destroy a wound with a Focus Strike.",
    "tempered-wound-destroyed": "Destroy a Tempered wound.",
    "both": "Low or High Rank",
    "low": "Low Rank",
    "high": "High Rank",
    "quest": "Optional quest \u00b7 1\u2605 \u00b7 Beware the Chatacabra",
    "guide": "View monster diagram",
    "one": "Where to go",
    "ref": "Source",
    "per": "Each percentage is for one eligible reward roll, not the entire hunt. Tables vary. Do not add the rates.",
    "specific": "Only in certain reward tables. Not guaranteed on every hunt.",
    "unknown": "No confirmed source in this guide. Check the item description in the game.",
    "story": "If you are already in High Rank, start a Low Rank optional quest in this region.",
    "aim": "Hit the same spot to open a wound, then destroy it with a Focus Strike. Carve the body after a kill for more chances.",
    "notes": "Details and sources",
    "get": "How to get it",
    "bothLegs": "Break either foreleg."
  };
  const mapped = (key) => b(gameAr() ? names[key] : terms[key]);
  const rate = (c, q) => c ? `<span class="mat-rate">${number(c + "%")}${q > 1 ? " · " + number("×" + q) : ""}</span>` : "";
  const refLink = (key) => ext(references[key], supply.ref + " ↗");
  const rankText = (v) => b(supply[v]);
  const area = (m) => info[m].places.map((p) => mapped(p.slice(4))).join(" / ");
  function fieldRoute(n, preferred) {
    const rows = db.routes[n] || [];
    const routes = [];
    const seen = new Set();
    for (const [m, rank, method, part, chance, qty] of rows) {
      // Ignore unused rank variants present in the reward tables.
      if (!guide.monsters.find((v) => v.title === m)?.full[rank === "high" ? 1 : 0]) continue;
      const key = part.slice(4);
      const foreleg = m === "Chatacabra" && method === "broken-part" &&
        ["left foreleg", "right foreleg"].includes(terms[key]);
      const id = [m, rank, method, foreleg ? "foreleg" : part, chance, qty].join("|");
      if (seen.has(id)) continue;
      seen.add(id);
      const special = method === "target-reward" && chance === 100;
      const action = foreleg ? supply.bothLegs : supply[method] + (part ? " " + mapped(key) : "");
      routes.push({ m, rank, method, chance, qty, special, action });
    }
    // Prefer a repeatable action at the requested rank. Special tables are not ordinary quest odds.
    const priority = (r) => r.special ? 3 : r.method.includes("rotten") ? 2 : r.rank !== preferred ? 1 : 0;
    routes.sort((a, b) => priority(a) - priority(b) || b.chance - a.chance);
    return { name: n, routes, gather: extra[n] };
  }
  const atlasLink = (name, text, tier = "") =>
    `<button type="button" class="atlas-link" data-atlas="${esc(name)}" data-rank="${tier}" aria-haspopup="dialog">${text}</button>`;
  function fieldHeader(route, diagram) {
    const { m, rank } = route;
    const target = guide.monsters.find((v) => v.title === m);
    const quest = m === "Chatacabra" && rank === "low";
    return `<div class="mat-hunt"><div><strong>${atlasLink(m, named(m), rank)}</strong> · ${rankText(rank)}
      <div>${area(m)}</div></div>${diagram && diagram(target) ? `<button type="button" data-source-map="${target.slug}">${supply.guide}</button>` : ""}</div>
      ${quest ? `<div class="mat-quest">${atlasLink("Beware the Chatacabra", b(supply.quest), rank)}</div>` : ""}`;
  }
  function fieldLine(r) {
    return `<div class="mat-action"><span>${r.action}</span>${r.special ? "" : rate(r.chance, r.qty)}</div>${r.special ? `<small>${supply.specific}</small>` : ""}`;
  }
  function materialList(items, rank, diagram) {
    const list = Object.entries(items).map(([n, q]) => ({ ...fieldRoute(n, rank ? "high" : "low"), q }));
    if (!list.length) return "";
    const first = list[0].routes[0];
    const shared = list.length > 1 && first && list.every(({ gather, routes }) =>
      !gather && routes[0]?.m === first.m && routes[0].rank === first.rank);
    const rates = list.some(({ gather, routes }) => (gather?.rate && gather.rate < 100) || routes.length);
    const wounds = list.some(({ routes }) => routes[0]?.method === "wound-destroyed");
    const header = shared ? `<div class="mat-common"><small>${supply.one}</small>${fieldHeader(first, diagram)}
      ${wounds ? `<div class="mat-tip">${supply.aim}</div>` : ""}</div>` : "";
    return `<section class="mat-list" aria-label="${supply.get}">${header}${list.map(({ name, q, routes, gather }) => {
      const best = routes[0];
      let headline = "", action = "", notes = "";
      if (gather) {
        const { method, target, region, rank: tier, source } = gather;
        headline = [target && atlasLink(target, b(gameAr() ? locale.supply[target] : target), tier), tier && rankText(tier), region && mapped(region)].filter(Boolean).join(" · ");
        action = `<div class="mat-action"><span>${supply[method]}</span>${rate(gather.rate, 1)}</div>`;
        if (tier === "low" && region) notes += `<div>${supply.story}</div>`;
        notes += refLink(source);
      } else if (best) {
        if (!shared) headline = fieldHeader(best, diagram);
        action = fieldLine(best);
        if (!shared && best.method === "wound-destroyed") notes += `<div>${supply.aim}</div>`;
      } else action = `<small>${supply.unknown}</small>`;
      let last = gather ? null : best;
      for (const r of routes.slice(gather ? 0 : 1)) {
        if (last?.m !== r.m || last.rank !== r.rank)
          notes += `<div class="mat-other">${atlasLink(r.m, named(r.m), r.rank)} · ${rankText(r.rank)} · ${area(r.m)}</div>`;
        notes += fieldLine(r);
        last = r;
      }
      if (best) notes += atlasLink(best.m, named(best.m), best.rank);
      const src = inventoryArt.images[inventoryArt.art[name]];
      const icon = src ? `<img width="30" height="30" src="${esc(src)}" alt="">` : "";
      return `<section class="mat-row" data-material="${esc(name)}">
        <div class="mat-name"><strong>${atlasLink(name, icon + named(name), rank ? "high" : "low")}</strong> ${number("×" + q)}</div>
        ${headline ? `<div class="mat-place">${headline}</div>` : ""}${action}
        ${notes ? `<details class="mat-notes"><summary>${supply.notes}</summary>${notes}</details>` : ""}</section>`;
    }).join("")}${rates ? `<small class="mat-rule">${supply.per}</small>` : ""}</section>`;
  }
  function materials(x) {
    if (snapshot) return "";
    return `<details class="forge-section forge-prep"><summary>${t("forge", "From scratch at the smithy")} · ${number(x.cost.toLocaleString("en-US"))} ${t("money", "z")}</summary><ol>${x.steps.map((s) => `<li>${named(s.name)} · ${number(s.cost)} ${t("money", "z")}${s.from ? " · " + t("uses", "Uses") + " " + named(s.from) : ""}</li>`).join("")}</ol><h4>${t("materials", "Combined materials")}</h4>${materialList(x.materials, x.rank)}</details>`;
  }
  function alternatives(choices, x) {
    const rows = new Set();
    return (
      `<p>${t("single", "Compare one change at a time. The target build and crafting list stay unchanged. Check your smithy for unlocks.")}</p>` +
      choices
        .map(
          ({
            idx,
            slot,
            original,
            n,
            held,
            delta,
            lost,
            row,
            missing,
            backupRound,
          }) => {
            const id = idx + ":" + original;
            if (rows.has(id)) return "";
            rows.add(id);
            const old = info[original],
              now = info[n],
              weapon = !!weapons[n];
            const stats = [];
            if (weapon) {
              stats.push(
                stat(t("attack", "Attack"), sign(attack.value(n) - attack.value(original))),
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
            return `<section class="forge-item" data-alternative="${idx}"><div>${picture(n, slot >= 0)}${credit(n)}</div><div><small>${role(idx)} ${slot >= 0 ? " · " + stat(t("slot", "Slot"), slot + 1) : ""} ${state ? " · " + state : ""}</small><h4>${named(original)} ${ar ? "←" : "→"} ${slot < 0 ? craftName(n) : named(n)}</h4><div>${stats.join(" · ")}</div>${weapon ? `<div>${feature(n, backupRound)}</div>` : ""}<div>${t("delta", "Skill change")}: ${list(delta, true) || t("same", "No change")}</div>${lost.length ? `<strong>${t("lost", "No longer fit")}: ${lost.map(named).join(" · ")}</strong>` : ""}${slot < 0 && row.length ? `<small>${t("refit", "Refit in slot order")}: ${row.map((g) => (g ? named(g) : t("empty", "Empty"))).join(" · ")}</small>` : ""}</div>${slot < 0 ? craftSheet(n, x.rank) : ""}</section>`;
          },
        )
        .join("")
    );
  }
  function bind(m, r, z, x, zoom) {
    const nav = card.querySelector(".guideTabs");
    nav.insertAdjacentHTML("beforebegin", picker(m, x));
    const advanced = card.querySelector(".advanced");
    const easy = card.querySelector("[data-easy]");
    if (easy)
      easy.onclick = () => {
        advanced.open = false;
        goal = "general";
        update(pair, 0, "specialized");
      };
    card.querySelector("[data-goal]").onchange = (e) => {
      goal = e.target.value;
      update(pair, 0);
      card.querySelector("[data-goal]").focus({ preventScroll: true });
    };
    const compare = card.querySelector(".style-compare");
    compare.ontoggle = () => {
      const target = compare.querySelector(".style-results");
      if (!compare.open || target.children.length) return;
      target.innerHTML = comparison(m, r, z);
      const button = target.querySelector("[data-specialize]");
      if (button)
        button.onclick = () => update([...pair].reverse(), 0, "specialized");
    };
    for (const button of card.querySelectorAll("[data-style]"))
      button.onclick = () => {
        if (style !== button.dataset.style)
          update(pair, null, button.dataset.style);
      };
    function update(next, j, nextStyle = style) {
      const keep = compare.open && nextStyle === style;
      style = nextStyle;
      pair = next;
      try {
        localStorage.setItem(storage, JSON.stringify(pair));
        localStorage.setItem(preference, style);
        localStorage.setItem(
          storage + ":goal",
          goal === "owned" ? "general" : goal,
        );
      } catch {}
      change();
      card.querySelector(".advanced").open = advanced.open;
      if (keep) card.querySelector(".style-compare").open = true;
      card
        .querySelector(
          j === null ? `[data-style="${style}"]` : `[data-hand="${j}"]`,
        )
        .focus({ preventScroll: true });
    }
    for (const sel of card.querySelectorAll("[data-hand]"))
      sel.onchange = () => {
        const next = pair.slice();
        next[+sel.dataset.hand] = sel.value;
        if (valid(next)) update(next, sel.dataset.hand);
      };
    if (!solo())
      card.querySelector("[data-switch]").onclick = () =>
        update([...pair].reverse(), 0);
    if (x?.goal === "owned") return;
    const target = card.querySelector(".loadlist");
    const details = document.createElement("details");
    details.className = "forge-section alternatives";
    details.innerHTML = `<summary>${t("temporary", "Missing a piece? Compare temporary swaps")}</summary>`;
    target.before(details);
    let all;
    for (const section of [details, ...card.querySelectorAll("[data-swap]")]) {
      section.ontoggle = () => {
        if (!section.open || section.children.length > 1) return;
        x ??= planner.build(m, r, z, pair, snapshot, style, goal);
        all ??= planner.alternatives(x, m, snapshot);
        const swaps =
          section === details
            ? all
            : all.filter(
                (a) => a.idx === Number(section.dataset.swap) && a.slot < 0,
              );
        section.insertAdjacentHTML(
          "beforeend",
          swaps.length
            ? alternatives(swaps, x)
            : `<p>${t("noSwap", "No verified alternative at this stage.")}</p>`,
        );
        zoom();
      };
    }
  }
  function rationale(x, m) {
    const optional = x.goal === "general" && x.fit.flat().some(Boolean);
    const levels = planner.total(
      optional ? { ...x, fit: x.fit.map(() => []) } : x,
      0,
    );
    const activated = Object.keys(levels).filter(
      (s) => Object.keys(skills[s]?.pieces || {}).length,
    );
    const useful = [
      ...new Set([
        ...profiles[pair[0]].weapon,
        ...profiles[pair[0]].armor,
        ...(x.goal === "counter" ? m.skills : []),
        "Stun Resistance",
        "Divine Blessing",
        "Evade Window",
      ]),
    ]
      .filter((s) => levels[s])
      .slice(0, 4);
    const stats = planner.metrics(x);
    const intro =
      x.goal !== "general"
        ? ""
        : !x.gear[7]
          ? t(
              "baseRoute",
              "Start with your weapon and five armor pieces. Check the temporary swap under any piece you have not unlocked yet.",
            )
          : t(
              "route",
              "Work toward the weapon, armor and charm. Add jewels as you find them. Use temporary swaps for anything still locked.",
            );
    const fromBase = () => {
      if (x.goal === "general") return "";
      const base = planner.build(
        m,
        x.rank,
        x.mode,
        pair,
        snapshot,
        style,
        "general",
      );
      const compare = planner.total(base, 0),
        before = planner.metrics(base);
      const changes = Object.fromEntries(
        [...new Set([...Object.keys(levels), ...Object.keys(compare)])]
          .map((s) => [s, (levels[s] || 0) - (compare[s] || 0)])
          .filter(([, delta]) => delta),
      );
      const reused = x.gear
        .slice(2, 7)
        .filter((n) => base.gear.includes(n)).length;
      return `<details class="why-gear"><summary>${t("vsGeneral", "Compared with All-round")}</summary><p>${stat(t("kept", "Armor pieces kept"), reused)} · ${stat(t("defBase", "Base defense"), sign(stats.defense - before.defense))} · ${stat(t("cost", "Smithy cost"), sign(x.cost - base.cost))}</p><p>${t("mainDiff", "Primary skill changes")}: ${list(changes, true) || t("same", "No change")}</p></details>`;
    };
    return `<div class="why-gear">${intro ? `<p>${intro}</p>` : ""}${useful.length ? `<p>${optional ? t("baseSkills", "Key skills before jewels") : t("benefits", "Key active skills")}: ${useful.map((s) => stat(label(s), levels[s])).join(" · ")}</p>` : ""}${activated.length ? `<p>${t("setsActive", "Active set bonuses")}: ${activated.map((s) => stat(label(s), levels[s])).join(" · ")}</p>` : ""}${fromBase()}<small>${t("limitGoal", "Suggestions from the supported catalog. Check unlocks and upgrade armor before tougher hunts.")}</small></div>`;
  }
  function render(x, m) {
    const shopping = {
      optional: x.goal === "general",
      names: x.gear.slice(2, 7),
      gs: {
        weapon: x.gear
          .slice(0, hands().length)
          .map((name, j) => ({ name, fit: x.fit[j].map((g) => [0, 0, 0, g]) })),
        armor: x.fit
          .slice(2)
          .flat()
          .map((g) => [0, 0, 0, g]),
        recount: Object.keys(countOf(x.fit.flat())),
      },
    };
    const eq = x.gear.map((n, j) => (n ? piece(x, j) : "")).join("");
    const leads = hands()
      .map(
        (k, j) =>
          `<button type="button" class="guideBtn" data-open-kit="${j}">${picture(x.gear[j])}<span>${role(j)} · ${b(type(k))}<strong>${named(x.gear[j])}</strong></span></button>`,
      )
      .join("");
    const brief = `<div class="forge-brief ${solo() ? "one-hand" : ""}">${leads}</div>`;
    const gear = `<section class="forge-section forge-gear"><h3>${solo() ? goalNames[x.goal] + " · " + b(type(pair[0])) : t("pair", "Shared armor · two independent weapons")}</h3>${rationale(x, m)}${eq}${summary(x)}</section>`;
    const jewels = `<section class="forge-section forge-sockets"><h3>${t("socketTitle", "Decoration placement")}</h3><p>${x.goal === "general" && x.fit.flat().some(Boolean) ? t("addLater", "Optional upgrades. You can hunt without them. Each slot takes a separate copy.") : x.goal === "budget" ? t("budgetJewels", "No decorations needed.") : x.mode && x.rank ? (solo() ? t("soloCount", "Reserve one copy per fitted slot on this weapon and its armor.") : t("count", "Reserve one copy per slot across both weapons.")) : t("starter", "No jewels required. Empty slots are intentional.")}</p>${sockets(x)}</section>`;
    return { brief, gear, jewels, shopping, prep: materials(x) };
  }
  return {
    attack,
    craftSheet,
    craftName,
    trail: {
      kinds: planner.kinds,
      samples: Object.fromEntries(
        Object.entries(weapons)
          .filter(([, spec]) => spec.start)
          .map(([name]) => [info[name].kind, name]),
      ),
      technique: (k) => (ar ? locale.tips[k] : profiles[k].tip),
      type,
      photo,
      credit,
      label,
      select(kind) {
        pair[0] = kind;
        style = "specialized";
        goal = "general";
      },
      displayedAttack: (n) => info[n].attack,
      rawAttack: (n) => weapons[n].raw,
      materialList, fieldRoute, supply, mapped, atlasLink,
      goalFor(m, kind, stage, armor) {
        const rank = Math.floor(stage / 2);
        if (!m.full[rank])
          m = guide.monsters.find((x) => x.slug === "chatacabra");
        const x = planner.build(
          m,
          rank,
          stage % 2,
          [kind, kind],
          null,
          "specialized",
          "general",
        );
        const idx = armor ? 3 : 0;
        const gear = x.gear[idx];
        const swap = planner
          .alternatives(x, m, snapshot)
          .find((a) => a.idx === idx && a.slot < 0)?.n;
        return {
          gear,
          swap,
          attack: armor ? info[gear].defense : info[gear].attack,
          outfit: x.gear.slice(2),
          innate: Object.keys(info[gear].skills),
          // Plan the highlighted item alone, never charge for the entire set here.
          route: planner.costFor([gear], [[]], snapshot).steps,
          held: !!snapshot?.gear.some((v) => v.n === gear),
        };
      },
    },
    mixed,
    bind,
    render,
    artwork(assign) {
      for (const [name, i] of Object.entries(art.art))
        assign(name, art.images[i]);
    },
    build: (m, r, z) => planner.build(m, r, z, pair, snapshot, style, goal),
    reusable: () => goal === "general" || goal === "budget",
    general: () => ["general", "budget", "owned"].includes(goal),
    owned: () => goal === "owned",
    snapshot(a) {
      snapshot = a;
      if (!a && goal === "owned") goal = "general";
      return planner.journal(a, guide.monsters, pair, style, goal);
    },
    current: () => snapshot,
    suffix: () =>
      mixed() ? ":" + goal + ":" + style + ":" + hands().join(":") : "",
    title: () => hands().map(type).join(" + "),
    setParams(p) {
      p.set("goal", goal === "owned" ? "general" : goal);
      p.set("style", style);
      p.set("main", pair[0]);
      p.set("reserve", pair[1]);
    },
    label,
    role,
    get description() {
      if (goal === "general")
        return t(
          "checkBase",
          "Tick the gear once for every hunt at this rank and stage. Optional jewels do not count toward readiness.",
        );
      return solo()
        ? t(
            "soloCheck",
            "Only this weapon, its armor, charm and fitted jewels count. Checkmarks are manual.",
          )
        : t(
            "check",
            "Counts include both weapons and each copy of a decoration. Ticks are manual, not inventory.",
          );
    },
    first: t(
      "first",
      "No jewels or charm needed. Upgrade armor before difficult hunts.",
    ),
    intro: t("intro", "14 weapon classes · Built by a Hunter, for Hunters."),
  };
}