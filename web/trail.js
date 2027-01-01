// The short path and the full journal use the same equipment and illustrations.
const english = {
  simple: "Simple",
  full: "Advanced",
  view: "Guide view",
  badge: "Huntwright  /  Field notes",
  ask: "How’s the story going?",
  sub: "Pick what happened on your last hunt. One step is enough for now.",
  start: "I’m just getting started",
  slow: "The hunt takes too long",
  hurt: "I keep fainting",
  fine: "I’m doing fine. Do I need new gear?",
  monster: "Help me with one monster",
  back: "Back to questions",
  try: "On your next hunt",
  explain: "Why this helps",
  startTitle: "Learn one safe attack",
  startDo:
    "At Windward Plains Base Camp, visit the Training Area. Try a short attack, then move out of reach. Take that move into your next story hunt.",
  startWhy:
    "A build just means the gear you wear together. You can learn your weapon before you worry about matching a whole set.",
  startTest:
    "Can you hit and get away before the next swing? That’s enough. Keep going.",
  slowTitle: "Check your weapon first",
  slowDo:
    "At the Smithy, find the weapon you use in the upgrade tree. Look one step ahead. If the next upgrade is available and suits your play, try it before replacing your armor.",
  slowWhy:
    "Story progress doesn’t upgrade your weapon for you. If there’s no upgrade yet, aim for an exposed weak spot instead of hitting the hardest part.",
  slowTest:
    "Try the same monster again. If you’re landing more hits but the hunt still drags, check where you’re hitting.",
  hurtTitle: "Upgrade one piece you wear",
  hurtDo:
    "At the Smithy, open Forge/Upgrade Armor. Check the defense of your equipped pieces. Preview an upgrade with Armor Spheres on a weaker piece you plan to keep.",
  hurtWhy:
    "Upgrading raises defense without replacing the piece. If one elemental attack is the problem, check your resistance to that element too.",
  hurtTest:
    "Eat at camp, then retry. If one move keeps catching you, spend a moment watching for it before you attack.",
  fineTitle: "Keep your gear and enjoy the story",
  fineDo:
    "No need to farm a new set just because another recipe appeared. Take the next story quest with what you have.",
  fineWhy:
    "New gear trades skills for other benefits. A piece that helps your play style can be worth keeping. Compare before you spend materials.",
  fineTest:
    "Check in again if fights drag, hits start knocking you out, or you reach High Rank.",
  weapon: "A move for my weapon",
  choose: "Choose your weapon",
  what: "Not sure? Check the weapon type on your equipment screen. You can skip this.",
  example: "Show me a gear goal",
  stage: "How far have you got?",
  phase0: "First hunts · Low Rank",
  phase1: "Later in Low Rank",
  phase2: "Just unlocked High Rank",
  phase3: "Late High Rank",
  unknown:
    "Not sure? Start with the first option. Check again when you unlock High Rank.",
  future:
    "A goal, not a requirement. Compare it with what you have. If it’s locked, keep your current piece or try the alternative.",
  backup: "Temporary option",
  set: "See the full set in Advanced",
  gearNote:
    "A build is a weapon and armor that work together. Start with your weapon. The same set can work for many hunts.",
  part: "One spot to try",
  pick: "Which monster are you hunting?",
  map: "Open its page in Advanced",
  window:
    "Wait until the monster finishes a move. Hit this spot if it’s exposed, then move away.",
  help: "A stronger weapon is only part of the answer. A well-placed hit can do more than several hits on a tough part.",
  return: "Try another question",
  firstHint: "You can start without a save file.",
  manual: "Capcom’s guide to preparing for a hunt",
  gear: "What gear should I aim for?",
  attack: "Attack",
  defense: "Base defense",
  hint: "Choose a weapon to see one example. No need to make an entire set.",
  new: "Try this first",
  swing: "Try this with your weapon",
  again: "I tried it. What now?",
  "great-sword":
    "Wait for an opening. Draw into one hit, roll away and put the sword away. Save longer charges for a knockdown.",
  "long-sword":
    "Build the gauge with short attacks. Try the spirit combo when the monster is down.",
  "sword-shield":
    "Stay close for two quick cuts, then step clear. Keep your shield ready if you’re boxed in.",
  "dual-blades":
    "Use a short burst in Demon Mode. Leave enough stamina to dodge out.",
  hammer:
    "Charge while moving. Aim for the head just after an attack, then get clear.",
  "hunting-horn":
    "Play Self-Improvement first. Practise keeping the melody active while you attack.",
  lance:
    "Guard a hit, poke once and guard again. Add another poke when the opening is longer.",
  gunlance:
    "Try one thrust and a shell. Guard while you wait for another opening, and reload when safe.",
  "switch-axe":
    "Use axe mode to approach. Switch to sword mode for a short attack when the gauge allows.",
  "charge-blade":
    "Start with sword and shield. Practise charging your phials before trying a big axe attack.",
  "insect-glaive":
    "Send the Kinsect to collect red extract, then call it back before your attacks.",
  bow: "Fire a short volley. Leave enough stamina for a sidestep instead of spending it on one more shot.",
  "light-bowgun":
    "Pick one ammo type. Fire a short burst, sidestep and reload during a safe opening.",
  "heavy-bowgun":
    "Line up the shot before firing. Stop in time to reposition when the monster turns toward you.",
};
export function startTrail({
  ar,
  locale,
  guest,
  params,
  hash,
  monsters,
  fitting,
  titleOf,
  esc,
  b,
  openBook,
  active,
  changeLanguage,
}) {
  const t = ar ? locale : english;
  const root = document.getElementById("trail");
  const nav = document.getElementById("viewMode");
  const language = document.getElementById("trailLanguage");
  const { kinds, type, photo, credit, goalFor, label } = fitting.trail;
  const prefix = (guest ? "guest:" : "") + "huntwright-trail:";
  const saved = (k) => {
    try {
      return localStorage.getItem(prefix + k);
    } catch {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem(prefix + k, v);
    } catch {}
  };
  const deep =
    hash ||
    [
      "goal",
      "main",
      "style",
      "reserve",
      "view",
      "rank",
      "mode",
      "journal",
      "verify",
      "selftest",
    ].some((k) => params.has(k));
  let simple =
    params.get("display") === "simple" ||
    (!deep &&
      params.get("display") !== "advanced" &&
      saved("display") !== "advanced");
  if (params.has("verify") || params.has("selftest")) simple = false;
  const pages = ["start", "slow", "hurt", "fine", "monster", "gear"];
  let page = pages.includes(params.get("help")) ? params.get("help") : "home";
  let kind =
    [params.get("weapon"), saved("weapon")].find((k) => kinds.includes(k)) ||
    "";
  let stage = Number(
    [params.get("stage"), saved("stage")].find((v) => /^[0-3]$/.test(v)) || 0,
  );
  let monster =
    monsters.find((m) => m.slug === params.get("target")) || active();
  const direction = ar ? "←" : "→";
  nav.setAttribute("aria-label", t.view);
  nav.innerHTML = `<button type="button" data-level="simple">${t.simple}</button><button type="button" data-level="advanced">${t.full}</button>`;
  language.textContent = changeLanguage;
  language.lang = ar ? "en" : "ar";
  let section = params.get("section");
  const go = (id, text, cls = "") =>
    `<button type="button" class="${cls}" data-help="${id}">${text}<span aria-hidden="true">${direction}</span></button>`;
  const learn = (title, text) =>
    `<details><summary>${title}</summary><p>${text}</p></details>`;
  const weapon = () =>
    `<label>${t.choose}<select data-trail-weapon><option value="">${t.choose}</option>${kinds.map((k) => `<option value="${k}" ${kind === k ? "selected" : ""}>${esc(type(k))}</option>`).join("")}</select></label>`;
  function art() {
    return `<figure><img class="trail-monster" alt="${esc(titleOf(monster))}" src="${monster.art}"><figcaption><img alt="" src="${monster.icon}">${b(titleOf(monster))}</figcaption></figure>`;
  }
  const item = (n, caption) =>
    `<div class="trail-item"><div><img src="${photo(n)}" alt="${esc(label(n))}">${credit(n)}</div><div><small>${caption}</small><strong>${b(label(n))}</strong></div></div>`;
  function example() {
    if (!kind) return `<p>${t.hint}</p>`;
    const { gear, swap, attack } = goalFor(
      monster,
      kind,
      stage,
      page === "hurt",
    );
    return `${item(gear, (page === "hurt" ? t.defense : t.attack) + " · " + b(attack))}<p>${t.future}</p>${swap ? `<details><summary>${t.backup}</summary>${item(swap, t.backup)}</details>` : ""}${go("set", t.set, "trail-secondary")}`;
  }
  function lesson() {
    if (page === "home")
      return `<h1>${t.ask}</h1><p>${t.sub}</p><div class="trail-choices">${["start", "slow", "hurt", "fine"].map((k) => go(k, t[k])).join("")}</div>${go("monster", t.monster, "trail-link")}`;
    if (page === "monster")
      return `<h1>${t.pick}</h1><select aria-label="${t.pick}" id="trailMonster">${monsters.map((m) => `<option value="${m.slug}" ${m === monster ? "selected" : ""}>${esc(titleOf(m))}</option>`).join("")}</select><h2>${t.part} · ${b(ar ? monster.target : monster.targetEN)}</h2><p>${esc(ar ? monster.tipAR : monster.tipEN)}</p>${learn(t.explain, t.help)}${go("map", t.map, "trail-secondary")}`;
    if (page === "gear")
      return `<h1>${t.gear}</h1><p>${t.gearNote}</p>${weapon()}${plan()}`;
    return `<h1>${t[page + "Title"]}</h1><p class="trail-do">${t[page + "Do"]}</p>${learn(t.explain, t[page + "Why"])}
      ${page === "start" || page === "slow" ? `<details id="trailPractice"><summary>${t.weapon}</summary>${weapon()}<p id="trailTip" aria-live="polite">${kind ? t[kind] : t.what}</p></details>` : ""}
      ${page === "hurt" || page === "slow" ? `<details id="trailGoal"><summary>${t.example}</summary>${weapon()}${plan()}</details>` : ""}
      ${learn(t.again, t[page + "Test"])}
      ${page === "fine" ? go("gear", t.gear, "trail-link") : go("monster", t.monster, "trail-secondary")}`;
  }
  function plan() {
    return `<label>${t.stage}<select id="trailStage">${[0, 1, 2, 3].map((i) => `<option value="${i}" ${i === stage ? "selected" : ""}>${t["phase" + i]}</option>`).join("")}</select></label><small>${t.unknown}</small><div id="trailExample" aria-live="polite">${example()}</div>`;
  }
  function sync() {
    if (!simple) return;
    const url = new URL(location.href);
    url.hash = "";
    url.search = "";
    if (guest) url.searchParams.set("guest", "1");
    if (ar) url.searchParams.set("ui", "ar");
    url.searchParams.set("display", "simple");
    if (page !== "home") url.searchParams.set("help", page);
    if (kind) url.searchParams.set("weapon", kind);
    if (kind || stage) url.searchParams.set("stage", String(stage));
    const expanded = root.querySelector(
      "#trailGoal[open], #trailPractice[open]",
    );
    if (expanded) url.searchParams.set("section", expanded.id);
    if (page === "monster") url.searchParams.set("target", monster.slug);
    history.replaceState(null, "", url.href);
    url.searchParams.set("ui", ar ? "en" : "ar");
    language.href = url.href;
  }
  function draw(focus = true) {
    root.dataset.page = page;
    root.innerHTML = `<div class="trail-book"><div class="trail-illustration">${art()}</div><div class="trail-notes">
      ${page === "home" ? `<div class="trail-badge">${t.badge}</div>` : `<button type="button" class="trail-back" data-help="home">${ar ? "→" : "←"} ${t.back}</button>`}
      ${lesson()}
    </div></div><div class="trail-footer">${page === "home" ? go("gear", t.gear, "trail-link") : `<a href="https://manual.capcom.com/mhwilds/${ar ? "ar" : "en"}/ps5/page/15/2/" target="_blank" rel="noopener noreferrer">${t.manual} ↗</a>`}</div>`;
    for (const entry of root.querySelectorAll("#trailPractice, #trailGoal")) {
      entry.open = entry.id === section;
      entry.ontoggle = () => {
        if (!entry.isConnected) return;
        if (entry.open) {
          for (const peer of root.querySelectorAll(
            "#trailPractice, #trailGoal",
          )) {
            if (peer !== entry) peer.open = false;
          }
        }
        section = root.querySelector(
          "#trailPractice[open], #trailGoal[open]",
        )?.id;
        sync();
      };
    }
    if (focus) {
      root.querySelector("h1").tabIndex = -1;
      root.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    sync();
  }
  function changeMode(value, remember, action, explicit = false) {
    simple = value;
    document.body.classList.toggle("simple-guide", simple);
    root.hidden = !simple;
    language.hidden = !simple;
    for (const el of nav.children)
      el.setAttribute(
        "aria-pressed",
        String((el.dataset.level === "simple") === simple),
      );
    if (explicit) save("display", simple ? "simple" : "advanced");
    if (simple) draw(remember);
    else if (remember) {
      openBook(action, monster, kind, stage);
      window.scrollTo(0, 0);
    }
  }
  nav.onclick = (e) => {
    const v = e.target.closest("[data-level]")?.dataset.level;
    if (!v || simple === (v === "simple")) return;
    if (!simple) monster = active();
    const action =
      simple && page === "monster"
        ? "map"
        : simple &&
            kind &&
            (page === "gear" || root.querySelector("#trailGoal[open]"))
          ? "set"
          : undefined;
    changeMode(!simple, true, action, true);
  };
  root.onclick = (e) => {
    const choice = e.target.closest("[data-help]")?.dataset.help;
    if (!choice) return;
    if (choice === "map" || choice === "set") {
      changeMode(false, true, choice);
      return;
    }
    section = null;
    page = choice;
    draw();
  };
  root.onchange = (e) => {
    const { value, id } = e.target;
    if (id === "trailMonster") {
      monster = monsters.find((m) => m.slug === value) || monster;
      draw(false);
      root.querySelector("#trailMonster").focus({ preventScroll: true });
      return;
    }
    if (e.target.matches("[data-trail-weapon]")) {
      kind = kinds.includes(value) ? value : "";
      save("weapon", kind);
      for (const el of root.querySelectorAll("[data-trail-weapon]"))
        el.value = kind;
      const tip = root.querySelector("#trailTip");
      if (tip) tip.textContent = kind ? t[kind] : t.what;
    }
    if (id === "trailStage") {
      stage = Number(value);
      save("stage", value);
    }
    const target = root.querySelector("#trailExample");
    if (target) target.innerHTML = example();
    sync();
  };
  changeMode(simple, false);
  return { sync };
}
