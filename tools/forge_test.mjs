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
assert.equal(kinds.length, 14);
const used = new Set(),
  gems = new Set(),
  armors = new Set();
let count = 0,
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
        for (const a of kinds)
          for (const b of kinds) {
            const pair = [a, b],
              gs = a === standard && b === standard;
            const x = planner.build(m, r, z, pair);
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
  gear: plan.gear.map((n, j) => ({ n: j === 2 ? spare : n })),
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
  count,
  pairs: kinds.length ** 2,
  checks,
  weapons: used.size,
  armors: armors.size,
  gems: gems.size,
  copies,
});
