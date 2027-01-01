// Deterministic, offline recommendations. A pair shares armor, never weapon skills.
export const standard = "great-sword";
export const styles = ["specialized", "focus", "balanced"];
export const body = ["head", "chest", "arms", "waist", "legs"];
const entries = Object.entries;
const keys = Object.keys;
const sum = (a) => a.reduce((s, v) => s + v, 0);
const add = (a, k, v = 1) => {
  a[k] = (a[k] || 0) + v;
};
export const countOf = (names) => {
  const out = {};
  for (const n of names) if (n) add(out, n);
  return out;
};
const early = new Set(["Expedition Tree", "Bone Tree", "Ore Tree"]);
const ammo = {
  flaming: "fire",
  freeze: "ice",
  water: "water",
  thunder: "thunder",
  dragon: "dragon",
};
const best = (list, score) => {
  let top,
    value = -Infinity;
  for (const n of list) {
    const next = score(n);
    if (next > value) {
      value = next;
      top = n;
    }
  }
  return top;
};
export function createPlanner(db, illustrated) {
  const { info, weapons, profiles, formulas, skills, routes, base } = db;
  const families = base.charmFamilies;
  const kinds = keys(profiles);
  const pools = Object.fromEntries(
    [...kinds, ...body, "gem", "charm"].map((k) => [k, []]),
  );
  const byType = { weapon: [], armor: [] };
  const slotPower = (n) => sum(info[n].slots);
  const targets = new Map();
  const caps = Object.fromEntries(
    entries(skills).map(([n, x]) => [
      n,
      Math.max(...keys(x.levels).map(Number)),
    ]),
  );
  function combine(names) {
    const s = {};
    for (const n of names)
      if (n) for (const [k, v] of entries(info[n].skills)) add(s, k, v);
    for (const k of keys(s)) {
      const limits = skills[k]?.pieces;
      if (limits && keys(limits).length) {
        s[k] = Math.max(
          0,
          ...entries(limits)
            .filter(([, q]) => s[k] >= q)
            .map(([lv]) => +lv),
        );
        if (!s[k]) delete s[k];
      } else s[k] = Math.min(s[k], caps[k] || s[k]);
    }
    return s;
  }
  function total(x, active) {
    return combine(
      x.gear.flatMap((n, j) =>
        j >= 2 || j === active ? [n, ...x.fit[j]] : [],
      ),
    );
  }
  function materialsFor(n, seen = []) {
    if (targets.has(n)) return targets.get(n);
    const set = new Set();
    if (seen.includes(n)) throw Error("Cyclic recipe: " + n);
    for (const edge of formulas[n] || []) {
      for (const part of keys(edge.mat)) set.add(part);
      if (edge.prev)
        for (const part of materialsFor(edge.prev, seen.concat(n)))
          set.add(part);
    }
    targets.set(n, set);
    return set;
  }
  const trees = {};
  function complete(n) {
    return (trees[n] ??= (formulas[n] || []).some(
      (e) => !e.prev || complete(e.prev),
    ));
  }
  for (const [n, f] of entries(info)) {
    if (!pools[f.kind] || !illustrated(n)) continue;
    if (f.kind === "gem") {
      if (keys(f.skills).length === 1) byType[f.forType].push(n);
    } else {
      if (profiles[f.kind] && !weapons[n]) continue;
      if (f.random || !complete(n)) continue;
      const parts = [...materialsFor(n)];
      if (
        parts.some((t) =>
          /Ticket|Voucher|Coin|Commendation|Catalog|Blueprint|Certificate of Participation|Certificate γ|^Omega /i.test(
            t,
          ),
        )
      )
        continue;
    }
    pools[f.kind].push(n);
  }
  const blocked = {};
  function targetDrop(m, n) {
    const set = (blocked[m.slug] ??= new Set(
      entries(routes)
        .filter(([, v]) => v.some((r) => r[0] === m.title))
        .map(([k]) => k),
    ));
    const tree = weapons[n]?.tree || "";
    return (
      tree === m.title + " Tree" ||
      [...materialsFor(n)].some(
        (p) => set.has(p) || p.startsWith(m.title + " "),
      )
    );
  }
  function prefs(m, r, z) {
    const ref = base.loadouts[base.encounters[m.slug][r][z]];
    const ceiling = (group) => Math.max(...group.map((n) => info[n].rarity));
    // A late first clear can use ordinary high-rank equipment without the target's drops.
    const endgame =
      r &&
      !z &&
      [
        "gogmazios",
        "omega-planetes",
        "zoh-shia",
        "lagiacrus",
        "seregios",
      ].includes(m.slug);
    const maxWeapon = endgame
      ? ["gogmazios", "omega-planetes"].includes(m.slug)
        ? 8
        : 7
      : ceiling(ref.gear.slice(0, 2));
    const maxArmor = endgame ? maxWeapon : ceiling(ref.gear.slice(2, 7));
    const elements = m.elements.toLowerCase().split(/[,>]/);
    function valid(n) {
      const f = info[n],
        v = f.rarity;
      if (!z && targetDrop(m, n)) return false;
      if (/ γ$/.test(n)) return false;
      if (
        endgame &&
        [...materialsFor(n)].some((p) =>
          /^(Omega |Gogmazios |Zoh Shia |Lagiacrus |Seregios )/.test(p),
        )
      )
        return false;
      if (weapons[n]) {
        if (!r && maxWeapon <= 1 && !early.has(weapons[n].tree)) return false;
        if (!r && !z && !early.has(weapons[n].tree)) return false;
        if (!z && r && maxWeapon <= 5 && !early.has(weapons[n].tree) && v >= 5)
          return false;
        return v <= maxWeapon;
      }
      if (f.kind === "charm") return v <= (r ? 8 : 4);
      if (
        !r &&
        !z &&
        maxArmor === 1 &&
        !/^(Hope|Bone|Vespoid) /.test(n) &&
        !ref.gear.includes(n)
      )
        return false;
      return v <= maxArmor && (r ? v >= 5 : v <= 4);
    }
    return { ref, elements, valid, maxWeapon, maxArmor };
  }
  const cached = new Map();
  function options(m, r, z) {
    const key = m.slug + ":" + r + ":" + z;
    if (!cached.has(key)) {
      const p = prefs(m, r, z);
      p.pool = Object.fromEntries(
        [...kinds, ...body, "charm"].map((k) => [k, pools[k].filter(p.valid)]),
      );
      cached.set(key, p);
    }
    return cached.get(key);
  }
  function elementsOf(n) {
    const w = weapons[n];
    return w?.ammo
      ? keys(w.ammo)
          .map((k) => ammo[k])
          .filter(Boolean)
      : (info[n].specials || []).map((x) => x[0]);
  }
  // Pick a specific compatible round for bowgun recommendations.
  function mainAmmo(n, targets) {
    const rounds = weapons[n]?.ammo;
    if (!rounds) return null;
    for (const element of targets) {
      const key = keys(rounds).find((k) => ammo[k] === element);
      if (key) return key;
    }
    return best(
      ["normal", "pierce", "spread"].filter((k) => rounds[k]),
      (k) => {
        const [level, capacity, rapid] = rounds[k];
        return 4 * level + capacity + Number(rapid) * 3;
      },
    );
  }
  function compatibleSkill(n, s, targets) {
    const w = weapons[n];
    if (s === "Artillery" && w?.phial === "element") return false;
    if (
      s === "Critical Element" &&
      !elementsOf(n).some((e) => Object.values(ammo).includes(e))
    )
      return false;
    if (w?.ammo) {
      const key = mainAmmo(n, targets);
      const stats = w.ammo[key];
      if (s === "Tetrad Shot") return stats?.[1] >= 4;
      if (s === "Rapid Fire Up") return !!stats?.[2];
      const special = {
        "Spread/Power Shots": "spread",
        "Piercing Shots": "pierce",
        "Normal Shots": "normal",
      }[s];
      if (special) return special === key;
    }
    return true;
  }
  function weaponValue(n, targets, profile) {
    const f = info[n],
      w = weapons[n],
      elements = elementsOf(n);
    const index = targets.findIndex((e) => elements.includes(e));
    const bonus =
      index === 0 ? 37 : index > 0 ? 24 : elements.length && !w.ammo ? -9 : 0;
    const utility = sum(
      entries(f.skills).map(([k, v]) =>
        profile.weapon.includes(k) && compatibleSkill(n, k, targets)
          ? v * 3
          : 0,
      ),
    );
    return (
      w.raw * (1 + f.affinity / 400) +
      f.rarity * 6 +
      slotPower(n) * 2 +
      bonus +
      utility
    );
  }
  function weights(m, pair) {
    const out = {};
    function priority(list, value) {
      list.forEach((s, j) => add(out, s, value / (1 + j * 0.32)));
    }
    priority(m.skills, 7);
    // The shared priority budget is constant. Identical classes receive it all.
    for (const kind of pair) priority(profiles[kind].armor, 6.5);
    priority(["Stun Resistance", "Divine Blessing", "Evade Window"], 2);
    return out;
  }
  const gain = (n, levels, priority) =>
    sum(
      entries(info[n].skills).map(
        ([s, v]) =>
          Math.min(v, Math.max(0, (caps[s] || v) - (levels[s] || 0))) *
          (priority[s] || 0),
      ),
    );
  function paired(m, r, z, pair, locked, single = false) {
    const { ref, elements, pool } = options(m, r, z);
    if (pair.every((k) => k === standard))
      return {
        ...ref,
        gear: ref.gear.slice(),
        fit: ref.fit.map((t) => t.slice()),
      };
    const gear = [],
      fit = [],
      armorSkills = locked
        ? combine(
            locked.gear
              .slice(2)
              .flatMap((piece, j) => [piece, ...locked.fit[j + 2]]),
          )
        : null,
      priority = weights(m, pair);
    for (const [j, k] of pair.entries()) {
      if (single && j === 1) {
        gear.push(null);
        continue;
      }
      if (locked && j === 0) {
        gear.push(locked.gear[0]);
        continue;
      }
      const wanted =
        j && elements.length > 1 ? [elements[1], elements[0]] : elements;
      const n = best(
        pool[k].filter((n) => !gear.includes(n)),
        (n) =>
          weaponValue(n, wanted, profiles[k]) +
          (locked ? reserveFit(n, armorSkills) : 0) +
          (m.elements.includes(">") && elementsOf(n).includes(wanted[0])
            ? 90
            : 0) -
          (j && weapons[n].tree === weapons[gear[0]].tree && k === pair[0]
            ? 22
            : 0),
      );
      if (!n)
        throw Error("No eligible " + k + " at " + m.slug + ":" + r + ":" + z);
      gear.push(n);
    }
    if (locked) gear.push(...locked.gear.slice(2));
    else
      for (const [j, k] of body.entries()) {
        const levels = combine(gear.slice(2));
        const resist = (n) =>
          sum(
            entries(info[n].res || {}).map(([e, v]) =>
              m.skills.includes(e[0].toUpperCase() + e.slice(1) + " Resistance")
                ? v
                : 0,
            ),
          );
        const n = best(
          pool[k],
          (n) =>
            gain(n, levels, priority) +
            info[n].defense * (z ? 0.52 : 0.95) +
            resist(n) * 1.5 +
            (z ? slotPower(n) * 1.4 : 0) +
            (n === ref.gear[2 + j] ? 4 : 0),
        );
        if (!n)
          throw Error("No eligible " + k + " at " + m.slug + ":" + r + ":" + z);
        gear.push(n);
      }
    if (!locked && z && ref.gear[7]) {
      const levels = combine(gear.slice(2));
      const c = best(
        pool.charm.filter((n) => families[n]),
        (n) => gain(n, levels, priority) + (n === ref.gear[7] ? 2 : 0),
      );
      if (c) gear.push(c);
    }
    const shared = combine(gear.slice(2));
    for (const [idx, n] of gear.entries()) {
      if (!n) {
        fit.push([]);
        continue;
      }
      if (locked && idx !== 1) {
        fit.push(locked.fit[idx].slice());
        continue;
      }
      const type = idx < 2 ? "weapon" : "armor";
      const levels = idx < 2 ? combine([n]) : shared;
      const scores =
        idx < 2 ? { "Critical Eye": 2, "Attack Boost": 2 } : priority;
      if (idx < 2) {
        profiles[pair[idx]].weapon.forEach(
          (s, j) => (scores[s] = 9 / (1 + 0.32 * j)),
        );
        const target =
          idx && elements.length > 1 ? [elements[1], elements[0]] : elements;
        for (const skill of keys(scores))
          if (!compatibleSkill(n, skill, target)) delete scores[skill];
      }
      fit.push(
        info[n].slots.map((size) => {
          if (!r || !z) return null;
          const jewel = best(byType[type], (q) =>
            info[q].size <= size ? gain(q, levels, scores) : -Infinity,
          );
          if (!jewel || !gain(jewel, levels, scores)) return null;
          for (const [s, v] of entries(info[jewel].skills)) add(levels, s, v);
          return jewel;
        }),
      );
    }
    return {
      gear,
      fit,
      ...(locked?.sockets ? { sockets: locked.sockets } : {}),
      rounds: gear
        .slice(0, 2)
        .map((n, j) =>
          mainAmmo(
            n,
            j && elements.length > 1 ? [elements[1], elements[0]] : elements,
          ),
        ),
    };
  }
  // Only a reserve candidate is scored here. Never change the locked set.
  function reserveFit(n, s) {
    const f = info[n],
      w = weapons[n];
    // Ranking weights, not displayed skill effects or simulated damage.
    const affinity =
      5 * (s["Weakness Exploit"] || 0) + 3 * (s["Maximum Might"] || 0);
    const elemental = elementsOf(n).some((e) =>
      Object.values(ammo).includes(e),
    );
    return (
      (w.raw * Math.min(affinity, 100 - f.affinity)) / 400 +
      (elemental ? (s.Burst || 0) * 2 : 0) +
      ((f.skills["Critical Boost"] || 0) * affinity) / 10
    );
  }
  function make(m, r, z, pair, style = styles[0]) {
    if (!styles.includes(style)) throw Error("Unknown build style");
    if (style === "balanced") return paired(m, r, z, pair);
    // Index 1 stays vacant in a single-weapon plan so armor and charm indexes
    // continue to match the imported journal. No reserve enters its shopping list.
    const solo = paired(
      m,
      r,
      z,
      [pair[0], pair[0]],
      null,
      style === "specialized" || pair[0] !== pair[1],
    );
    if (style === "focus")
      return pair[0] === pair[1] ? solo : paired(m, r, z, pair, solo);
    solo.gear[1] = null;
    solo.fit[1] = [];
    if (solo.rounds) solo.rounds[1] = null;
    return solo;
  }
  // Reserve final equipment before evaluating paths. Two upgrades cannot consume the same base.
  function costFor(gear, fit, stock) {
    const spare = countOf((stock?.gear || []).map((x) => x.n));
    const missing = {},
      need = countOf(fit.flat());
    for (const n of gear) {
      if (!n) continue;
      if (spare[n]) spare[n]--;
      else add(missing, n);
    }
    function paths(n) {
      const out = spare[n] ? [[n, []]] : [];
      for (const edge of formulas[n] || []) {
        const step = {
          name: n,
          from: edge.prev,
          cost: edge.cost,
          materials: edge.mat,
        };
        for (const [root, steps] of edge.prev ? paths(edge.prev) : [["", []]])
          out.push([root, steps.concat(step)]);
      }
      return out;
    }
    const choices = entries(missing).flatMap(([n, q]) =>
      Array.from({ length: q }, () => paths(n)),
    );
    let selected;
    function visit(j, steps) {
      if (j < choices.length) {
        for (const [root, branch] of choices[j]) {
          if (root && !spare[root]) continue;
          if (root) spare[root]--;
          visit(j + 1, steps.concat(branch));
          if (root) spare[root]++;
        }
        return;
      }
      const materials = {};
      for (const step of steps)
        for (const [n, q] of entries(step.materials)) add(materials, n, q);
      const cost = sum(steps.map((s) => s.cost));
      const shortage = sum(
        entries(materials).map(([n, q]) =>
          Math.max(0, q - (stock?.box[n] || 0)),
        ),
      );
      const score = [
        stock ? shortage : 0,
        Math.max(0, cost - (stock?.profile?.zenny ?? cost)),
        cost,
        shortage,
        steps.length,
      ];
      if (selected) {
        const diff = score.findIndex((v, i) => v !== selected.score[i]);
        if (diff < 0 || score[diff] > selected.score[diff]) return;
      }
      selected = { materials, cost, steps, score };
    }
    visit(0, []);
    for (const [n, q] of entries(need)) {
      const delta = q - (stock?.free[n] || 0) - (stock?.mounted[n] || 0);
      if (delta > 0) missing[n] = delta;
    }
    if (!selected) throw Error("Incomplete upgrade path: " + keys(missing));
    return { ...selected, missing };
  }
  function build(m, r, z, pair, stock, style = styles[0]) {
    const x = make(m, r, z, pair, style);
    if (stock && x.gear[7]) {
      const held = new Set(stock.gear.map((t) => t.n));
      const upgrade = families[x.gear[7]]?.find(
        (n) => held.has(n) && illustrated(n),
      );
      if (upgrade) x.gear[7] = upgrade;
    }
    return {
      ...x,
      style,
      slug: m.slug,
      rank: r,
      mode: z,
      ...costFor(x.gear, x.fit, stock),
      notes: [],
      confirmedSlots: [],
      uncertain: !!x.sockets,
    };
  }
  function journal(snapshot, monsters, pair, style = styles[0]) {
    if (!snapshot || (style !== styles[0] && pair.every((k) => k === standard)))
      return snapshot;
    const peak = {},
      gemPeak = {},
      builds = [];
    for (const m of monsters)
      for (const r of [0, 1])
        if (m.full[r])
          for (const z of [0, 1]) {
            const x = build(m, r, z, pair, snapshot, style);
            builds.push(x);
            for (const [n, q] of entries(countOf(x.fit.flat())))
              gemPeak[n] = Math.max(gemPeak[n] || 0, q);
            if (r && z)
              for (const [n, q] of entries(x.materials))
                peak[n] = Math.max(peak[n] || 0, q);
          }
    return { ...snapshot, builds, peak, gemPeak };
  }
  // Each alternative is a single independent change, not a second shopping list.
  function alternatives(x, m, stock) {
    const { pool, elements } = options(m, x.rank, x.mode);
    const held = countOf((stock?.gear || []).map((t) => t.n));
    const required = countOf([...x.gear, ...x.fit.flat()]);
    const spare = (n) =>
      (held[n] || 0) + (stock?.mounted[n] || 0) + (stock?.free[n] || 0) >
      (required[n] || 0);
    const choices = [];
    const swap = (idx, slot, original, candidates, quality) => {
      const weapon = idx < 2;
      const active = weapon ? idx : 0;
      const old = total(x, active);
      const current = info[original];
      const possible = candidates.filter(
        (n) => n !== original && !x.gear.includes(n),
      );
      const n = best(possible, (n) => quality(n) + (spare(n) ? 10000 : 0));
      if (!n) return;
      const next = {
        gear: x.gear.slice(),
        fit: x.fit.map((row) => row.slice()),
      };
      const lost = [];
      if (slot >= 0) next.fit[idx][slot] = n;
      else {
        next.gear[idx] = n;
        const slots = info[n].slots;
        const row = slots.map(() => null);
        for (const gem of x.fit[idx]
          .filter(Boolean)
          .sort((a, b) => info[b].size - info[a].size)) {
          const at = best(
            slots
              .map((_, j) => j)
              .filter((j) => !row[j] && slots[j] >= info[gem].size),
            (j) => -slots[j],
          );
          if (at === undefined) lost.push(gem);
          else row[at] = gem;
        }
        next.fit[idx] = row;
      }
      const now = total(next, active);
      const delta = {};
      for (const s of new Set([...keys(old), ...keys(now)])) {
        const value = (now[s] || 0) - (old[s] || 0);
        if (value) delta[s] = value;
      }
      choices.push({
        original,
        n,
        idx,
        slot,
        held: spare(n),
        lost,
        delta,
        row: next.fit[idx],
        missing: x.missing[original] || 0,
      });
    };
    x.gear.forEach((n, idx) => {
      if (!n) return;
      const f = info[n],
        kind = f.kind;
      const preferred = keys(f.skills);
      const same = (k) =>
        sum(
          preferred.map((s) => Math.min(f.skills[s], info[k].skills[s] || 0)),
        );
      const poolHere = pool[kind] || [];
      const active =
        idx === 1 && elements.length > 1 ? [...elements].reverse() : elements;
      const score = (k) =>
        same(k) * 9 +
        slotPower(k) * 2 +
        (idx < 2
          ? weaponValue(k, active, profiles[kind])
          : (info[k].defense || 0) * 0.5);
      swap(idx, -1, n, poolHere, score);
      const slots = x.sockets?.[n] || f.slots;
      x.fit[idx].forEach((g, j) => {
        if (!g) return;
        const gem = info[g],
          skills = keys(gem.skills);
        const fallback =
          idx < 2
            ? profiles[kind].weapon
            : [
                "Divine Blessing",
                "Stun Resistance",
                "Evade Window",
                "Speed Eating",
              ];
        const compatible = pools.gem.filter(
          (k) =>
            (idx >= 2 ||
              keys(info[k].skills).every((s) =>
                compatibleSkill(n, s, active),
              )) &&
            info[k].forType === gem.forType &&
            info[k].size <= slots[j] &&
            (skills.some((s) => info[k].skills[s]) ||
              keys(info[k].skills).some((s) => fallback.includes(s))),
        );
        swap(
          idx,
          j,
          g,
          compatible,
          (k) =>
            sum(skills.map((s) => info[k].skills[s] || 0)) * 30 + info[k].size,
        );
      });
    });
    return choices.sort(
      (a, b) => b.missing - a.missing || Number(b.held) - Number(a.held),
    );
  }
  function metrics(x) {
    const res = { fire: 0, water: 0, thunder: 0, ice: 0, dragon: 0 };
    let defense = 0;
    for (const n of x.gear.slice(2, 7)) {
      defense += info[n].defense;
      for (const k of keys(res)) res[k] += info[n].res[k];
    }
    return { defense, res };
  }
  return {
    metrics,
    build,
    make,
    options,
    journal,
    alternatives,
    total,
    combine,
    pools,
    targetDrop,
    db,
    kinds,
    elementsOf,
  };
}
