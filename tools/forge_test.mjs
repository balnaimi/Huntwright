import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createPlanner, body, standard, countOf } from "../web/forge.js";
const load = (name) =>
  JSON.parse(
    readFileSync(new URL(`../dist/data/${name}.json`, import.meta.url)),
  );
const guide = load("guide"),
  db = load("forge"),
  art = load("forge-art"),
  cache = load("inventory-art");
const { info, profiles, base } = db;
// Every local route must resolve without a fallback to a third-party page.
{
  const atlas = load("atlas"), ids = Object.keys(atlas);
  const locale = JSON.parse(readFileSync(new URL("../dist/locales/ar.json", import.meta.url)));
  assert.deepEqual(ids.sort(), Object.keys(locale.atlasNames).sort());
  const ingredients = new Set(), sources = new Set(), labels = new Set();
  for (const [id, row] of Object.entries(atlas)) {
    assert(row.n && locale.atlasNames[id] && locale.atlasUI[row.k], id);
    if (row.k === "Items") {
      const index = cache.art[row.n];
      assert(Number.isInteger(index) && cache.images[index]?.startsWith("data:image/webp;base64,"), `Missing artwork: ${id} ${row.n}`);
    }
    labels.add(row.n);
    if (row.text) assert.equal(row.text.length, locale.atlasNotes[id].length);
    const guidance = [row.obtain, row.supply, row.bonus, row.unverified, row.past].filter(Boolean);
    assert(guidance.length <= 1 && guidance.every(s => locale.atlasUI[s]?.trim()), id);
    if (row.supply) assert(row.via?.length === 1 && atlas[row.via[0]].k === "Items" && !atlas[row.via[0]].supply, id);
    if (row.via) assert(!row.via.includes(id) && new Set(row.via).size === row.via.length, id);
    const links = [row.group, ...row.via || [], ...row.targets || [], ...row.encounters || [], ...row.places || [], ...row.featured || []];
    for (const [key] of row.skills || []) links.push(key);
    for (const [prev, , parts] of row.recipes || []) {
      if (prev) links.push(prev);
      for (const [key, count] of parts) {
        assert(count > 0 && atlas[key]?.k === "Items", id);
        ingredients.add(key);
      }
    }
    for (const key of row.featured || []) sources.add(key);
    for (const [key, chance, count] of [...row.rewards || [], ...(row.drops || []).map(([k,,,c,q]) => [k,c,q])]) {
      assert(atlas[key]?.k === "Items" && chance > 0 && chance <= 100 && count > 0, id);
      sources.add(key);
    }
    for (const [, parts] of row.mix || []) links.push(...parts);
    for (const key of links) if (key != null) assert(atlas[key], id + " -> " + key);
    if (row.k === "Items" && (row.obtain || row.mix || db.sourcing.extra[row.n] || db.routes[row.n]?.some(
      ([m, tier]) => guide.monsters.find(t => t.title === m)?.full[Number(tier === "high")]))) sources.add(id);
  }
  const ledger = JSON.parse(readFileSync(new URL("./atlas_acquisition.json", import.meta.url)));
  for (const [id, entry] of Object.entries(ledger)) {
    const item = atlas[id];
    assert.equal(item.k, "Items");
    assert.equal(item.n, entry.name);
    assert.equal(item[entry.type], entry.note);
    assert.deepEqual(item.via, entry.via);
    assert(entry.sources.length && entry.sources.every(url => new URL(url).protocol === "https:"), id);
    assert.equal(sources.has(id), entry.type === "obtain", id);
  }
  const exceptions = ids.filter(id => atlas[id].k === "Items" && !sources.has(id));
  for (const id of exceptions) {
    const r = atlas[id];
    assert(r.supply || r.bonus || r.unverified || r.past, `Unreviewed item: ${r.n}`);
  }
  console.log({ reviewedExceptions: exceptions.length });
  for (const key of ingredients) assert(sources.has(key), atlas[key].n);
  for (const k of [...Object.keys(db.formulas), ...Object.keys(db.routes), ...guide.monsters.map(r => r.title)]) assert(labels.has(k), k);
  assert(atlas.i128.via.includes("q121") && atlas.i129.via.includes("q114"));
  assert(atlas.i131.via.includes("l2") && atlas.i166.via.includes("m52"));
  assert(atlas.i108.supply && atlas.i108.via[0] === "i19" && !sources.has("i108"));
  assert(atlas.i124.unverified && !sources.has("i124") && atlas.i432.bonus && !sources.has("i432"));
  assert.equal(atlas.m18.n, "Yian Kut-Ku");
  assert(atlas.q40.targets.includes("m45") && atlas.m45.drops.some(([k, r, m, p]) => k === "i449" && r === "high" && m === "carve" && p === 100));
  console.log({ atlas: ids.length, ingredients: ingredients.size, sourcedItems: sources.size });
}
function shown(n) {
  return !!(
    guide.weps[n]?.art ||
    guide.armor[n]?.art ||
    guide.decorationIcons[n] ||
    guide.charmIcons[n.replace(/ Charm (I|II|III|IV|V)$/, "")] ||
    art.images[art.art[n]] ||
    cache.images[cache.art[n]]
  );
}
const planner = createPlanner(db, shown);
const { kinds } = planner;
const campItems = new Set(), generalItems = new Set();
const { extra, terms, references } = db.sourcing;
const { engine, forge } = JSON.parse(readFileSync(new URL("../web/locales/ar.json", import.meta.url)));
for (const [name, { method, region, target, source }] of Object.entries(extra)) {
  assert(forge.supply[method] && references[source]?.startsWith("https://"), name);
  if (region) assert(terms[region] && engine[region], name);
  if (target) assert(forge.supply[target], name);
}
for (const [name, routes] of Object.entries(db.routes)) {
  for (const [m, tier, method, part, chance, quantity] of routes) {
    assert(forge.supply[method] && forge.supply[tier], name);
    assert(chance > 0 && chance <= 100 && quantity > 0, name);
    for (const key of [...info[m].places, part].filter(Boolean))
      assert(terms[key.slice(4)] && engine[key.slice(4)], name);
  }
}
const equipment = Object.entries(planner.pools)
  .filter(([kind]) => kind !== "gem").flatMap(([, names]) => names);
const standalone = new Set();
for (const name of equipment) {
  const path = planner.costFor([name], [[]], null);
  assert.equal(path.steps.at(-1).name, name);
  for (const ingredient of Object.keys(path.materials)) {
    assert(db.routes[ingredient]?.length || extra[ingredient], `${name}: ${ingredient}`);
    standalone.add(ingredient);
  }
}
const specs = planner.costFor(["Bulaqchi Specs α"], [[]], null);
assert.deepEqual(specs.materials, { "Bulaqchi Carapace": 5 });
assert.equal(specs.cost, 2500);
assert.equal(extra["Bulaqchi Carapace"].rank, "high");
assert.equal(extra["Bulaqchi Shell"].rank, "low");
console.log({ equipment: equipment.length, standaloneMaterials: standalone.size });
assert.equal(kinds.length, 14);
const used = new Set(),
  gems = new Set(),
  armors = new Set();
let singles = 0,
  focuses = 0,
  count = 0,
  checks = 0,
  copies = 0;
for (const k of kinds) {
  const p = profiles[k];
  assert(p.name && p.tip && p.sources.length);
  for (const s of [...p.weapon, ...p.armor]) assert(db.skills[s], `${k}: ${s}`);
}
for (const m of guide.monsters)
  for (const r of [0, 1])
    if (m.full[r])
      for (const z of [0, 1]) {
        const ref = base.loadouts[base.encounters[m.slug][r][z]];
        const single = new Map();
        for (const a of kinds) {
          const plan = planner.build(m, r, z, [a, a]);
          single.set(a, plan);
          singles++;
          assert.equal(plan.style, "specialized");
          assert.equal(plan.gear[1], null);
          assert.deepEqual(plan.fit[1], []);
          assert.deepEqual(
            plan.missing,
            countOf([...plan.gear, ...plan.fit.flat()]),
          );
          assert(planner.alternatives(plan, m).every((q) => q.idx !== 1));
          const metrics = planner.metrics(plan);
          assert(
            Number.isFinite(metrics.defense) &&
              Object.values(metrics.res).every(Number.isFinite),
          );
          const owned = {
            gear: plan.gear.filter(Boolean).map((n) => ({ n })),
            free: countOf(plan.fit.flat()),
            mounted: {},
            box: {},
          };
          const ready = planner.build(m, r, z, [a, "bow"], owned);
          assert.deepEqual(ready.missing, {});
          assert.equal(ready.cost, 0);
          assert.deepEqual(ready.materials, {});
        }
        for (const a of kinds)
          for (const b of kinds) {
            const pair = [a, b],
              gs = a === standard && b === standard;
            const x = planner.build(m, r, z, pair, null, "balanced");
            const specialized = single.get(a);
            const focused = planner.build(m, r, z, pair, null, "focus");
            focuses++;
            const other = planner.build(m, r, z, pair);
            assert.deepEqual(other, specialized);
            assert.equal(info[focused.gear[1]].kind, b);
            assert.notEqual(focused.gear[0], focused.gear[1]);
            assert(shown(focused.gear[1]));
            assert.deepEqual(
              focused.missing,
              countOf([...focused.gear, ...focused.fit.flat()]),
            );
            assert.deepEqual(
              planner.total(focused, 0),
              planner.total(specialized, 0),
            );
            for (const [j, n] of focused.gear.entries()) {
              if (j !== 1) {
                assert.equal(n, specialized.gear[j]);
                assert.deepEqual(focused.fit[j], specialized.fit[j]);
              }
              const slots = focused.sockets?.[n] || info[n].slots;
              assert.equal(slots.length, focused.fit[j].length);
              for (const [i, g] of focused.fit[j].entries())
                if (g)
                  assert(
                    shown(g) &&
                      info[g].size <= slots[i] &&
                      info[g].forType === (j < 2 ? "weapon" : "armor"),
                  );
            }
            if (b !== a) {
              const reversed = planner.make(m, r, z, [b, a], "balanced");
              assert.deepEqual(reversed.gear.slice(2), x.gear.slice(2));
            }
            count++;
            const where = [m.slug, r, z, a, b].join("/");
            if (gs) {
              assert.deepEqual(x.gear, ref.gear);
              assert.deepEqual(x.fit, ref.fit);
            }
            assert.notEqual(x.gear[0], x.gear[1], where);
            assert.equal(x.gear.length, ref.gear.length, where);
            assert.equal(x.gear.length, x.fit.length, where);
            assert.equal(
              x.cost,
              x.steps.reduce((q, s) => q + s.cost, 0),
              where,
            );
            assert.deepEqual(x.missing, countOf([...x.gear, ...x.fit.flat()]));
            armors.add(x.gear.slice(2, 7).join("|"));
            for (const [j, n] of x.gear.entries()) {
              const item = info[n];
              assert(shown(n), where + " " + n);
              assert.equal(
                item.kind,
                [...pair, ...body, "charm"][j],
                where + " " + n,
              );
              if (j < 2) {
                used.add(n);
                assert(db.weapons[n].raw > 0, n);
              }
              if (!gs) {
                if (j < 2 && db.weapons[n].ammo) {
                  const ammo = db.weapons[n].ammo[x.rounds[j]];
                  assert(ammo?.[1] > 0, where);
                  for (const g of x.fit[j].filter(Boolean)) {
                    if (info[g].skills["Rapid Fire Up"]) assert(ammo[2], where);
                    if (info[g].skills["Tetrad Shot"])
                      assert(ammo[1] >= 4, where);
                  }
                }
                if (j < 2 && m.slug === "gogmazios")
                  assert(
                    planner.elementsOf(n).includes(j ? "dragon" : "fire"),
                    where + " " + n,
                  );
                if (j < 2 && db.weapons[n].phial === "element")
                  assert(
                    !x.fit[j].some((g) => g && info[g].skills.Artillery),
                    where,
                  );

                assert(planner.options(m, r, z).valid(n), where + " " + n);
                if (!z) assert(!planner.targetDrop(m, n), where + " " + n);
              }
              const slots = x.sockets?.[n] || item.slots;
              assert.equal(x.fit[j].length, slots.length, where + " " + n);
              for (const [i, g] of x.fit[j].entries())
                if (g) {
                  assert(gs || (r && z), where);
                  assert(shown(g), g);
                  assert.equal(
                    info[g].forType,
                    j < 2 ? "weapon" : "armor",
                    where + " " + g,
                  );
                  assert(info[g].size <= slots[i], where + " " + g);
                  gems.add(g);
                  copies++;
                }
            }
            if (a === b || (a === "hammer" && b === "bow"))
              for (const alt of planner.alternatives(x, m)) {
                assert(
                  shown(alt.n) && alt.n !== alt.original,
                  where + " " + alt.n,
                );
                assert.equal(info[alt.n].kind, info[alt.original].kind);
                const slots =
                  alt.slot < 0
                    ? info[alt.n].slots
                    : x.sockets?.[x.gear[alt.idx]] ||
                      info[x.gear[alt.idx]].slots;
                alt.row.forEach((g, i) => {
                  if (g)
                    assert(
                      info[g].size <= slots[i] &&
                        info[g].forType === (alt.idx < 2 ? "weapon" : "armor"),
                      where + " " + g,
                    );
                });
                checks++;
              }
          }
      }
const m = guide.monsters.find((m) => m.slug === "ajarakan"),
  pair = ["hammer", "bow"];
const plan = planner.build(m, 1, 1, pair);
const spare = planner
  .alternatives(plan, m)
  .find((q) => q.idx === 2 && q.slot < 0).n;
const stock = {
  box: {},
  mounted: {},
  free: countOf(plan.fit.flat()),
  gear: plan.gear
    .map((n, j) => ({ n: j === 2 ? spare : n }))
    .filter((x) => x.n),
};
const pending = planner.build(m, 1, 1, pair, stock);
assert.deepEqual(pending.missing, { [plan.gear[2]]: 1 });
const choice = planner.alternatives(pending, m, stock)[0];
assert(choice.held && choice.n === spare && choice.missing === 1);
assert.equal(
  planner.journal(stock, guide.monsters, pair).builds.length,
  count / kinds.length ** 2,
);
assert(armors.size > base.loadouts.length);
console.log({
  singles,
  focuses,
  balanced: count,
  pairs: kinds.length ** 2,
  checks,
  weapons: used.size,
  armors: armors.size,
  gems: gems.size,
  copies,
});

// Every class has one monster-independent starter and upgrade per rank.
const fixed = new Map();
let generalChecks = 0,
  goalChecks = 0;
function verifyKit(x, pair, goal, m) {
  const where = [pair, goal, x.style, m.slug, x.rank, x.mode].join("/");
  assert.equal(x.goal, goal, where);
  assert(!x.unavailable, where);
  assert.equal(x.gear.length, x.fit.length);
  assert(x.gear.slice(2, 7).filter(Boolean).length === 5, where);
  assert(
    x.gear[0] &&
      (x.style === "specialized"
        ? x.gear[1] === null
        : x.gear[1] && x.gear[1] !== x.gear[0]),
    where,
  );
  for (const [j, n] of x.gear.entries()) {
    if (!n) {
      assert.deepEqual(x.fit[j], []);
      continue;
    }
    assert(shown(n), where + " " + n);
    assert.equal(info[n].kind, [...pair, ...body, "charm"][j], where);
    assert.equal(info[n].slots.length, x.fit[j].length, where);
    if (!x.mode && ["counter", "survival", "damage"].includes(goal))
      assert(!planner.targetDrop(m, n), where + " " + n);
    const ammo = db.weapons[n]?.ammo;
    if (ammo) assert(ammo[x.rounds[j]]?.[1] > 0, where);
    for (const [i, g] of x.fit[j].entries())
      if (g) {
        assert(
          shown(g) &&
            info[g].size <= info[n].slots[i] &&
            info[g].forType === (j < 2 ? "weapon" : "armor"),
          where + " " + g,
        );
        if (goal === "general" && ammo)
          assert(!info[g].skills["Critical Element"]);
        if (info[g].skills["Rapid Fire Up"])
          assert(ammo[x.rounds[j]][2], where);
        if (info[g].skills["Tetrad Shot"])
          assert(
            ammo
              ? ammo[x.rounds[j]][1] >= 4
              : info[n].kind === "bow" && db.weapons[n].coatings.length,
            where,
          );
        if (db.weapons[n]?.phial === "element")
          assert(!info[g].skills.Artillery, where);
      }
  }
  if (!x.rank || !x.mode || goal === "budget")
    assert(!x.fit.flat().some(Boolean), where);
  if (goal === "general") assert.equal(!!x.gear[7], !!x.mode, where);
  if (goal === "budget") assert(!x.gear[7], where);
  if (goal !== "owned")
    assert.deepEqual(x.missing, countOf([...x.gear, ...x.fit.flat()]));
}
for (const m of guide.monsters)
  for (const r of [0, 1])
    if (m.full[r])
      for (const z of [0, 1])
        for (const k of kinds) {
          const x = planner.build(
            m,
            r,
            z,
            [k, k],
            null,
            "specialized",
            "general",
          );
          verifyKit(x, [k, k], "general", m);
          for (const name of Object.keys(x.materials)) generalItems.add(name);
          for (const i of [0, 3])
            for (const step of planner.costFor([x.gear[i]], [[]], null).steps)
              for (const name of Object.keys(step.materials)) campItems.add(name);
          const id = [k, r, z].join("/"),
            signature = [x.gear, x.fit, x.cost, x.rounds];
          if (!fixed.has(id)) fixed.set(id, signature);
          assert.deepEqual(fixed.get(id), signature, id);
          generalChecks++;
        }
for (const name of [...campItems, ...generalItems])
  assert(db.routes[name]?.length || extra[name], `No source for ${name}`);
console.log({ campMaterials: campItems.size, allRoundMaterials: generalItems.size });
const mark = guide.monsters.find((m) => m.slug === "ajarakan");
for (const [index, k] of kinds.entries())
  for (const pair of [
    [k, k],
    [k, kinds[(index + 1) % kinds.length]],
  ]) {
    for (const [r, z] of [
      [0, 0],
      [1, 1],
    ])
      for (const goal of [
        "general",
        "damage",
        "survival",
        "counter",
        "budget",
      ]) {
        const solo = planner.build(mark, r, z, pair, null, "specialized", goal);
        for (const style of ["specialized", "focus", "balanced"]) {
          const x = planner.build(mark, r, z, pair, null, style, goal);
          verifyKit(x, pair, goal, mark);
          goalChecks++;
          if (style === "focus")
            for (const [j, n] of x.gear.entries())
              if (j !== 1) {
                assert.equal(n, solo.gear[j]);
                assert.deepEqual(x.fit[j], solo.fit[j]);
              }
          if (goal === "general") {
            const stock = {
              gear: x.gear.filter(Boolean).map((n) => ({ n })),
              free: {},
              mounted: countOf(x.fit.flat()),
              box: {},
            };
            const ready = planner.build(
              mark,
              r,
              z,
              pair,
              stock,
              style,
              "owned",
            );
            verifyKit(ready, pair, "owned", mark);
            goalChecks++;
            assert.deepEqual(ready.missing, {});
            assert.equal(ready.cost, 0);
            const incomplete = planner.build(
              mark,
              r,
              z,
              pair,
              { ...stock, gear: stock.gear.slice(0, 1) },
              style,
              "owned",
            );
            assert(incomplete.unavailable && incomplete.goal === "general");
          }
        }
      }
  }
// Metamorphic test: make every selected target prohibitively costly in a
// disposable catalog. The shopping list must change, never the recommendation.
const costly = structuredClone(db);
for (const [gear] of fixed.values())
  for (const name of gear.filter(Boolean)) {
    for (const step of costly.formulas[name]) step.cost = 5000000;
  }
const altered = createPlanner(costly, shown);
let swapsChecked = 0,
  priceChecks = 0;
for (const k of kinds)
  for (const r of [0, 1])
    for (const z of [0, 1]) {
      const x = planner.build(
        mark,
        r,
        z,
        [k, k],
        null,
        "specialized",
        "general",
      );
      const y = altered.build(
        mark,
        r,
        z,
        [k, k],
        null,
        "specialized",
        "general",
      );
      assert.deepEqual(x.gear, y.gear);
      assert.deepEqual(x.fit, y.fit);
      assert(y.cost > x.cost);
      priceChecks++;
      if (r && z)
        assert(x.gear.slice(0, 7).some((n) => n && info[n].rarity > 6));
      const original = JSON.stringify(x);
      const swaps = planner
        .alternatives(x, mark, null)
        .filter((a) => a.slot < 0);
      assert.equal(swaps.length, x.gear.filter(Boolean).length);
      for (const a of swaps) {
        const { idx, original: n, n: b, row } = a;
        assert.equal(info[n].kind, info[b].kind);
        assert(shown(b) && !x.gear.includes(b));
        const test = structuredClone(x);
        test.gear[idx] = b;
        test.fit[idx] = row;
        assert.equal(row.length, info[b].slots.length);
        for (const [j, g] of row.entries())
          if (g)
            assert(info[g].size <= info[b].slots[j] && x.fit[idx].includes(g));
        const before = planner.total(x, 0),
          after = planner.total(test, 0);
        for (const s of new Set([
          ...Object.keys(before),
          ...Object.keys(after),
          ...Object.keys(a.delta),
        ]))
          assert.equal(a.delta[s] || 0, (after[s] || 0) - (before[s] || 0));
        if (db.weapons[b]?.ammo)
          assert(db.weapons[b].ammo[a.backupRound][1] > 0);
        swapsChecked++;
      }
      const stock = {
        gear: [{ n: swaps[0].n }],
        free: {},
        mounted: {},
        box: {},
      };
      assert(
        planner
          .alternatives(x, mark, stock)
          .some((a) => a.held && a.n === swaps[0].n),
      );
      assert.equal(JSON.stringify(x), original);
    }
console.log({
  generalChecks,
  goalChecks,
  stableKits: fixed.size,
  priceChecks,
  swapsChecked,
});
