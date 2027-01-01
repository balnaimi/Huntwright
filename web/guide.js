import { installAtlas } from "./atlas.js";
import { loadGuide } from "./resources.js";
import { fittingRoom } from "./fitting.js";
import { startTrail } from "./trail.js";
const { guide, library, release, arabic, forgeLocale, engineLocale, trailLocale, atlasLocale, equipment } = await loadGuide();
const initialHash = location.hash;
const campState = history.state;
let simpleGuide;
document.getElementById("loadState").remove();
const {
  lang: edition,
  monsters,
  icons,
  refs,
  armor,
  help,
  weps,
  jewels,
  charmIcons,
  jewelNotes,
  decorationIcons,
  T,
  battles,
  battleCredits,
  waistCompare,
  auditInfo,
  guardianBag,
  carryIcons,
  guardianBagSource,
  mizutsuneExtra,
} = guide;
// Keep UI direction, text and commands independent from the game's display names.
const desktop = !!window.journalHost;
const bootParams = new URLSearchParams(location.search);
const portableUi = bootParams.get("ui");
const lang = portableUi === "ar" ? "ar" : "en",
  ar = lang === "ar";
const L = (a, e) => (ar ? a : e),
  localeKey =
    (bootParams.get("guest") === "1" ? "guest:" : "") +
    "wilds-name-language-v1";
const langLink = document.querySelector("a[hreflang]");
{
  document.documentElement.lang = lang;
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.title = "Huntwright | Monster Hunter Wilds";
  langLink.hreflang = langLink.lang = L("en", "ar");
  langLink.textContent = L("English", arabic("__d274159863"));
}
let namePref = "auto";
if (!bootParams.has("verify"))
  try {
    const prev = localStorage.getItem(localeKey);
    if (["ar", "en", "auto"].includes(prev)) namePref = prev;
  } catch {}
let gameAr = namePref === "auto" ? ar : namePref === "ar";
const G = (a, e) => (gameAr ? a : e),
  N = (x) => (gameAr ? T[x] || x : x);
function languageControls() {
  const group = document.createElement("div");
  group.className = "langGroup";
  langLink.before(group);
  group.append(langLink);
  langLink.title = L(
    arabic("interface__c2d8b7e87b"),
    arabic("interface__7b6d119dfb"),
  );
  const label = document.createElement("label");
  label.className = "gameLabel";
  label.textContent = L(arabic("game_names_783c9db96f"), "Game names");
  const picker = document.createElement("select");
  picker.id = "gameLanguage";
  picker.setAttribute("aria-label", label.textContent);
  for (const [value, text] of [
    ["auto", L(arabic("match_ui_cb92f8d772"), "Match UI")],
    ["ar", arabic("__d274159863")],
    ["en", "English"],
  ])
    picker.add(new Option(text, value));
  picker.value = namePref;
  label.append(picker);
  group.append(label);
  picker.onchange = () => {
    namePref = picker.value;
    gameAr = namePref === "auto" ? ar : namePref === "ar";
    try {
      localStorage.setItem(localeKey, namePref);
    } catch {}
    show(selected, rank);
    catalog();
    revealTile();
    picker.focus({ preventScroll: true });
  };
}
function updateLanguageLinks() {
  const state = localized(),
    other = L("en", "ar");
  if (!testing) history.replaceState(null, "", location.pathname + state);
  const dest = new URL(location.href);
  dest.searchParams.set("ui", other);
  langLink.href = dest.href;
  if (!desktop) {
    const home = new URL("./", location.href);
    if (ar) home.searchParams.set("ui", "ar");
    if (guestView) home.searchParams.set("guest", "1");
    document.getElementById("hw-home").href = home.href;
  }
  simpleGuide?.sync();
}
const english = library.english;

const $ = (s) => document.querySelector(s),
  card = $("#card"),
  tiles = $("#tiles"),
  q = $("#q"),
  none = $("#none");
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (t) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        t
      ],
  );
const b = (x) => `<bdi>${esc(x)}</bdi>`;
const tokenNumber = (x) =>
  `<bdi dir="ltr" class="numeric-token">${esc(x)}</bdi>`;
// Isolate a signed value, percent or chapter identifier, not a sentence or two independent counters.
const numericProse = (x) =>
  esc(x).replace(
    /\d+-\d+|[+−×-]\d+(?:[.,]\d+)?[%\u066a]?|\d+(?:[.,]\d+)?[%\u066a]/gu,
    tokenNumber,
  );
const statBonus = (name, n) =>
  `<bdi>${esc(name)} ${tokenNumber("+" + n)}</bdi>`;
const stepValues = (from, to) =>
  `<span class="step-values" dir="${ar ? "rtl" : "ltr"}">${tokenNumber(from)}<bdi dir="ltr">${ar ? "←" : "→"}</bdi>${tokenNumber(to)}</span>`;
const ext = (url, text) =>
  `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${b(text)}</a>`;
const img = (src, cls = "", alt = "") =>
  src ? `<img src="${src}" class="${cls}" alt="${esc(alt)}">` : "";
const p = (x) => `<p>${x}</p>`;
const ref = (id) =>
  `<sup><a href="${esc(refs[id][0])}" target="_blank" rel="noopener noreferrer" aria-label="${L(arabic("source_64660bb87d"), "Source")} ${id}">[${id}]</a></sup>`;
const chars = {
  Fire: arabic("label_9f8c41d0dd"),
  Water: arabic("label_bfaebf1cba"),
  Thunder: arabic("label_428c99c500"),
  Ice: arabic("label_041c9d80b8"),
  Dragon: arabic("label_4df41862d7"),
};
const elem = (x) =>
  `<span class="element">${img(icons[x])}${b(ar ? chars[x] : x)}</span>`;
const opt = (x, k) =>
  `<button type="button" data-rank="${k}" aria-pressed="${rank === k}">${x}</button>`;
const listMeta = (a) =>
  `<div class="gs-meta">${a.map(([s, l]) => b(`${N(s)} ${l}`)).join("")}</div>`;
const capSlots = (l) =>
  L(
    `${arabic("label_78a406bdd6")} ${l[1]} · ${arabic("label_207179c0fc")} ${l[2]}`,
    `Slot ${l[1]} · Level ${l[2]}`,
  );
const validViews = ["hunt", "gear", "jewels", "prep", "all"];
const params = new URLSearchParams(location.search);
const testing = params.has("verify"),
  guestView = params.get("guest") === "1";
let activeView = testing
  ? "all"
  : validViews.includes(params.get("view"))
    ? params.get("view")
    : "hunt";
const favKey = (guestView ? "guest:" : "") + "mhw-favorites-v1";
let saved = [];
try {
  const v = JSON.parse(localStorage.getItem(favKey) || "[]");
  if (Array.isArray(v)) saved = v;
} catch {}
const favorites = new Set(
  saved.filter((x) => monsters.some((m) => m.slug === x)),
);
let onlyFav = false;
const views = {
  hunt: L(arabic("hunt_c1f36c01eb"), "Hunt"),
  gear: L(arabic("gear_f6e9c34115"), "Gear"),
  jewels: L(arabic("jewels_1c5860a109"), "Jewels"),
  prep: L(arabic("prep_ee57dac331"), "Prep"),
  all: L(arabic("all_65f276da33"), "All"),
};
const localized = (asGuest = guestView) => {
  const p = new URLSearchParams();
  if (ar) p.set("ui", "ar");
  if (asGuest) p.set("guest", "1");
  fitting.setParams(p);
  if (activeView !== "hunt") p.set("view", activeView);
  p.set("mode", mode===0?"first":"unlocked");
  if (prefer === 0) p.set("rank", "low");
  else p.set("rank", "high");
  return (p.size ? "?" + p : "") + "#" + selected.slug;
};
function syncGuide() {
  updateLanguageLinks();
}
const plates = library.plates;
const inventoryArtwork = () => equipment.inventoryArt;
// Localized transcriptions of the supplied Arabic journal plates. The numbers belong to parts, not damage.
const anatomy = {
  tongue: [arabic("label_5c2f97d33d"), "Tongue"],
  foreleg: [arabic("label_dc631e2ba5"), "Foreleg"],
  head: [arabic("label_27da305bd0"), "Head"],
  neck: [arabic("label_3c977a9a98"), "Neck"],
  tail: [arabic("label_6f45507732"), "Tail"],
  petals: [arabic("label_dc37fe68fc"), "Petals"],
  claws: [arabic("label_b3a2b3bcfd"), "Claws"],
  rear: [arabic("label_4773d3df11"), "Rear"],
  tailfur: [arabic("label_590813821e"), "Tail hair"],
  belly: [arabic("label_83d03e3473"), "Belly"],
  mouth: [arabic("label_232b35bca3"), "Mouth"],
  back: [arabic("label_b6d64deb9b"), "Back"],
  wings: [arabic("label_476593e1bc"), "Wings"],
  pincer: [arabic("label_77acf3d765"), "Pincer"],
  leftclaw: [arabic("label_316c33341f"), "Left claw"],
  spikes: [arabic("label_d248b2d5ac"), "Spike"],
  mantle: [arabic("label_a65e87f876"), "Mantle"],
  arm: [arabic("label_fdb8952ea6"), "Arm"],
  legs: [arabic("label_dbecf07990"), "Legs"],
  skull: [arabic("label_84c59a9b83"), "Cranial iceplate"],
  chest: [arabic("label_96c9b1e673"), "Chest"],
  tailice: [arabic("label_9930aa7a3d"), "Tail iceplate"],
  waistice: [arabic("label_54fc4161de"), "Flank iceplate"],
  ice: [arabic("label_e2145936da"), "Exposed large iceplate"],
  hind: [arabic("label_32e75c4503"), "Hind leg"],
  tip: [arabic("label_a31ac7d6ab"), "Tail tip"],
  chains: [arabic("label_8e6bba9c0e"), "Chainblades"],
  feeler: [arabic("label_9a6b9525e8"), "Feeler"],
  fin: [arabic("label_023f0765ab"), "Dorsal fin"],
};
// Paper rustle synthesized locally, silent by default. No audio requests or capture.
let rustle = false,
  ac;
try {
  rustle =
    localStorage.getItem((guestView ? "guest:" : "") + "mhw-paper-sound") ===
    "on";
} catch {}
function leafSound() {
  if (!rustle || testing || !window.AudioContext) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === "suspended") ac.resume().catch(() => {});
    const dur = 0.24,
      buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const x = i / d.length;
      d[i] =
        (Math.random() * 2 - 1) *
        Math.sin(x * Math.PI) ** 2 *
        (0.43 + 0.4 * Math.sin(x * 16) ** 2 + 0.17 * Math.random());
    }
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      g = ac.createGain();
    src.buffer = buf;
    filter.type = "bandpass";
    filter.frequency.value = 2300;
    filter.frequency.exponentialRampToValueAtTime(680, ac.currentTime + dur);
    g.gain.value = 0.065;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  } catch {}
}
const marks = {
  b: L(arabic("breakable_00ed800c3c"), "Breakable"),
  s: L(arabic("severable_68cc6119b1"), "Severable"),
  w: L(arabic("weak_point_cc6a0f6b3d"), "Weak point"),
};
const markText = (key) =>
  key
    .match(/[bsw]\d?/g)
    .map((k) => marks[k[0]] + (k[1] ? ` <bdi>×${k[1]}</bdi>` : ""))
    .join(" · ");
const titleOf = (m) => G(m.labelAR, m.title);
const mobile = () => matchMedia("(max-width:800px)").matches;
let illustration = "ink";
const shapes = {
  hunt: "M12 2v5M12 17v5M2 12h5M17 12h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M11 12h2",
  gear: "M8 3 2 6l2 6 3-1-1 9 6 2 6-2-1-9 3 1 2-6-6-3-1 3-3 2-3-2zM7 14l5 2 5-2",
  jewels: "M2 9l5-6h10l5 6-10 13zM2 9h20M12 22 8 9l4-6 4 6-4 13",
  prep: "M5 7h14l2 13H3zM8 7V5a4 3 0 0 1 8 0v2M8 14l3 3 5-6",
  all: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M3 5h2m3 0h13M3 12h2m3 0h13M3 19h2m3 0h13",
  glass: "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  arrow: "M15 4 7 12l8 8",
  scale: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  sword: "M3 21l5-5M4 12l8 8M7 15 18 3l4-1-1 5-12 10",
};
function glyph(k) {
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${shapes[k]}"/></svg>`;
}
function plate(m, showInk = illustration === "ink") {
  const x = plates[m.slug];
  if (!x) return "";
  const labels = [],
    lines = [];
  for (const side of ["l", "r"]) {
    const items = x.points.filter((p) => p[4] === side),
      left = side === "l";
    items.forEach(([key, kind, u, v], i) => {
      const id = side + i,
        X = 235 + (((+u * 840) / 638 - 216) * 530) / 508,
        Y = 15 + (((+v * 840) / 638 - 12) * 455) / 436;
      const cy =
        items.length === 1
          ? Math.min(355, Math.max(130, Y))
          : items.length === 2
            ? [116, 366][i]
            : 75 + (i * 335) / (items.length - 1);
      const num = labels.length + 1;
      lines.push(
        `<g data-line="${id}"><path d="M${left ? 227 : 773} ${cy} L${left ? 255 : 745} ${cy} L${X} ${Y}"/><circle cx="${X}" cy="${Y}" r="6"/><text x="${X}" y="${Y + 12}">${num}</text></g>`,
      );
      labels.push(
        `<button type="button" data-part="${id}" data-weak="${kind.includes("w")}" style="top:${cy / 4.85}%;${left ? "left" : "right"}:0" aria-pressed="false"><span class="legendNo">${num}</span><strong>${L(...anatomy[key])}</strong><small>${markText(kind)}</small></button>`,
      );
    });
  }
  return `<div class="plate" ${showInk ? "" : "hidden"}><img class="etch" src="${x.art}" alt="${esc(titleOf(m))}"><svg viewBox="0 0 1000 485" preserveAspectRatio="none" aria-hidden="true">${lines.join("")}</svg>${labels.join("")}</div>`;
}
function specimen(m) {
  const ink = !!plates[m.slug],
    alt = titleOf(m);
  return `<section class="specimen"><div class="exhibit">${plate(m)}<div class="model" ${ink && illustration === "ink" ? "hidden" : ""}><figure>${img(m.art, "", alt)}${m.pin ? `<span class="pin" style="left:${m.pin[0]}%;top:${m.pin[1]}%">1</span>` : ""}</figure></div></div><div class="plateTools">${ink ? `<button data-art="ink" aria-pressed="${illustration === "ink"}">${L(arabic("parts_diagram_192eb99a56"), "Parts diagram")}</button><button data-art="model" aria-pressed="${illustration === "model"}">${L(arabic("monster_image"), "Monster image")}</button>` : ""}<button class="expand" data-expand>${glyph("scale")}${L(arabic("enlarge_15f1283d36"), "Enlarge")}</button></div></section>`;
}
function selectPart(el) {
  const group = el.closest(".plate"),
    toggle = el.getAttribute("aria-pressed") !== "true";
  group
    .querySelectorAll("[data-part]")
    .forEach((b) => b.setAttribute("aria-pressed", String(toggle && b === el)));
  group
    .querySelectorAll("[data-line]")
    .forEach((l) =>
      l.classList.toggle("lit", toggle && l.dataset.line === el.dataset.part),
    );
  group.classList.toggle("focused", toggle);
}
function wirePlate() {
  const area = card.querySelector(".specimen");
  for (const b of area.querySelectorAll("[data-art]"))
    b.onclick = () => {
      illustration = b.dataset.art;
      area.querySelector(".plate").hidden = illustration !== "ink";
      area.querySelector(".model").hidden = illustration === "ink";
      area
        .querySelectorAll("[data-art]")
        .forEach((t) => t.setAttribute("aria-pressed", String(b === t)));
    };
  area.querySelector("[data-expand]").onclick = () => {
    const dlg = $("#folioZoom");
    dlg.querySelector("h2").textContent = titleOf(selected);
    dlg
      .querySelector(".zoomBody")
      .replaceChildren(area.querySelector(".exhibit").cloneNode(true));
    dlg.showModal();
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-part]");
  if (b) selectPart(b);
});
function openIndex(on) {
  const nav = $("#catalog"),
    btn = $("#browse");
  nav.classList.toggle("revealed", on);
  btn.setAttribute("aria-expanded", String(on));
  if (on) {
    window.scrollTo(0, 0);
    if (!mobile()) q.focus({ preventScroll: true });
    else {
      revealTile();
      $("#browse").focus({ preventScroll: true });
    }
  } else if (mobile()) btn.focus({ preventScroll: true });
}
function stepMonster(n) {
  const t = [...tiles.children];
  if (!t.length) return;
  const i = t.findIndex((b) => b.dataset.slug === selected.slug);
  const b = t[i < 0 ? 0 : (i + n + t.length) % t.length];
  choose(b.dataset.slug);
  if (!mobile()) revealTile();
}
function revealTile() {
  const cur = tiles.querySelector("[aria-current=true]");
  if (!cur) return;
  const a = cur.getBoundingClientRect(),
    box = tiles.getBoundingClientRect();
  if (a.top < box.top) tiles.scrollTop += a.top - box.top - 6;
  if (a.bottom > box.bottom) tiles.scrollTop += a.bottom - box.bottom + 6;
}
function choose(slug) {
  const m = monsters.find((x) => x.slug === slug);
  if (!m) return;
  const changed = m !== selected;
  if (changed) leafSound();
  show(m);
  if (mobile() && $("#catalog").classList.contains("revealed"))
    openIndex(false);
  window.scrollTo(0, 0);
  if (changed && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    card.getAnimations().forEach((a) => a.cancel());
    card.animate(
      [
        {
          transform: "perspective(1700px) rotateY(-9deg)",
          filter: "brightness(.83)",
        },
        {
          transform: "perspective(1700px) rotateY(0)",
          filter: "brightness(1)",
        },
      ],
      { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }
}
function installFolio() {
  const sound = document.createElement("button");
  sound.className = "print sound";
  sound.innerHTML = `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path class="off" d="m17 10 5 5m-5 0 5-5"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg>`;
  sound.title = L(arabic("page_turn_sound_bca34d9c8e"), "Page turn sound");
  sound.setAttribute("aria-label", sound.title);
  sound.setAttribute("aria-pressed", String(rustle));
  sound.onclick = () => {
    rustle = !rustle;
    sound.setAttribute("aria-pressed", String(rustle));
    try {
      localStorage.setItem(
        (guestView ? "guest:" : "") + "mhw-paper-sound",
        rustle ? "on" : "off",
      );
    } catch {}
    leafSound();
  };
  $(".topactions").prepend(sound);
  $("#browse").innerHTML =
    glyph("grid") + L(arabic("monster_index_0cdad54466"), "Monster index");
  $("#browse").onclick = () =>
    openIndex(!$("#catalog").classList.contains("revealed"));
  $("#pick").textContent = L(
    arabic("large_monsters_ceb9e1887c"),
    "Large monsters",
  );
  $("#heading").textContent = "Huntwright";
  $("#brand").textContent = L(
    forgeLocale.brand,
    "Field Guide",
  );
  $("#display").innerHTML = glyph("list");
  $("#display").setAttribute(
    "aria-label",
    L(arabic("show_names_c969a048c0"), "Show names"),
  );
  $("#display").onclick = (e) => {
    const b = e.currentTarget,
      on = tiles.classList.toggle("listed");
    b.setAttribute("aria-pressed", String(on));
    b.innerHTML = glyph(on ? "grid" : "list");
    revealTile();
  };
  $(".searchIcon").innerHTML = glyph("glass");
  $("#folioZoom button").textContent = $("#closeGear").textContent;
  $(".indexInner").insertAdjacentHTML(
    "beforeend",
    `<div class="indexFoot"><kbd>←</kbd><kbd>→</kbd>${L(arabic("browse_monsters_44dbdcc1e2"), "Browse monsters")} &nbsp; <kbd>/</kbd> ${L(arabic("search_d0f6edcf6d"), "Search")}</div>`,
  );
  const reset = () => {
    $("#cursorName").textContent = titleOf(selected);
  };
  reset();
  for (const event of ["pointerover", "focusin"])
    tiles.addEventListener(event, (e) => {
      const t = e.target.closest(".tile");
      if (t) $("#cursorName").textContent = t.querySelector("bdi").textContent;
    });
  tiles.onpointerleave = reset;
  tiles.onfocusout = reset;
  q.onkeydown = (e) => {
    if (e.key === "Enter" && tiles.firstElementChild) {
      choose(tiles.firstElementChild.dataset.slug);
      if (!mobile()) tiles.firstElementChild.focus({ preventScroll: true });
    }
  };
  document.addEventListener("keydown", (e) => {
    if (document.body.classList.contains("simple-guide")) return;
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      document.querySelector("dialog[open]")
    )
      return;
    if (
      e.key === "Escape" &&
      mobile() &&
      $("#catalog").classList.contains("revealed")
    ) {
      openIndex(false);
      return;
    }
    if (e.target.matches("input,textarea,select")) return;
    if (e.key === "/") {
      e.preventDefault();
      openIndex(true);
      q.focus({ preventScroll: true });
      q.select();
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const focus = e.target.closest("[data-view],[data-part],[data-turn]");
      stepMonster(e.key === "ArrowLeft" ? -1 : 1);
      if (focus)
        card
          .querySelector("[data-view][aria-pressed=true]")
          ?.focus({ preventScroll: true });
      if (e.target.closest(".tile") && !mobile())
        tiles
          .querySelector("[aria-current=true]")
          ?.focus({ preventScroll: true });
    }
  });
  revealTile();
}

const chatFieldSketch = library.chatFieldSketch;
let fieldView = "ecology";

const sourcedNotes = library.sourcedNotes;
function rewardTable(x, rank) {
  if (!x.drops) return "";
  const methods = {
    "target-reward": L(arabic("target_reward_a5f9278609"), "Target reward"),
    carve: L(arabic("body_carve_983f57c16a"), "Body carve"),
    "carve-severed": L(arabic("tail_carve_ed5a6ef3a7"), "Tail carve"),
    "wound-destroyed": L(
      arabic("wound_destroyed_ef76d30a02"),
      "Wound destroyed",
    ),
    "broken-part": L(arabic("break_6180727864"), "Break"),
  };
  const parts = {
    head: L(arabic("entry_9eba5eee57d8"), "head"),
    back: L(arabic("back_4628b8f652"), "back"),
    tail: L(arabic("tail_7cc64575d1"), "tail"),
    "left-wing-blade": L(
      arabic("left_chainblade_a0ce968de7"),
      "left chainblade",
    ),
    "right-wing-blade": L(
      arabic("right_chainblade_7b2c2bd920"),
      "right chainblade",
    ),
  };
  const grouped = new Map();
  for (const [r, n, na, method, part, chance, q] of x.drops)
    if (r === rank) {
      if (!grouped.has(n)) grouped.set(n, { name: G(na, n), routes: [] });
      const routes = grouped.get(n).routes,
        label = methods[method] + (part ? " " + parts[part] : "");
      if (
        !routes.some(
          (t) => t.label === label && t.chance === chance && t.q === q,
        )
      )
        routes.push({ label, chance, q });
    }
  return `<details class="huntDrops"><summary>${L(arabic("hunt_materials_rates_1fcc010f6e"), "Hunt materials & rates")} · ${rankName(rank)} · ${grouped.size}</summary><p>${L(arabic("per_roll_repeated_methods_refer_to_differe_33a2a5dc91"), "Per roll. Repeated methods refer to different reward tables. Even 100% only applies within that table, not every hunt. Do not add rates.")}</p>${[
    ...grouped.values(),
  ]
    .map(
      (t) =>
        `<section><strong><bdi>${esc(t.name)}</bdi></strong><div>${t.routes
          .sort((a, b) => b.chance - a.chance)
          .map(
            (a) =>
              `<span>${esc(a.label)} <bdi dir="ltr">${a.chance}%${a.q > 1 ? " ×" + a.q : ""}</bdi></span>`,
          )
          .join("")}</div></section>`,
    )
    .join("")}</details>`;
}
function sourcedFieldGuide(m) {
  const x = sourcedNotes[m.slug];
  if (!x) return "";
  const row = ar ? x.ar : x.en;
  return `<div class="fieldbook sourced-book"><h3>${L(arabic("detailed_information_monster_journal_f83f4e08e3"), "Detailed information · Monster journal")}</h3><h4>${L(arabic("habitats_69d00c6ede"), "Habitats")}</h4><p>${(gameAr ? x.ar : x.en).locations.map(esc).join(" · ")}</p><h4>${L(arabic("features_8e5f319dd1"), "Features")}</h4><p>${esc(row.features)}</p>${rewardTable(x, rank)}${x.image ? `<h4>${L(arabic("in_game_parts_diagram_1a2bb7a5c2"), "In-game parts diagram")}</h4><figure class="fb-art">${img(x.image, "", L(arabic("guardian_arkveld_parts_diagram_2bb2944c59"), "Guardian Arkveld parts diagram"))}<figcaption>${L(arabic("the_two_chainblades_are_breakable_weak_poi_3c2d119543"), "The two chainblades are breakable weak points. The head is breakable and the tail can be severed. The original capture uses Arabic labels.")}</figcaption></figure>` : ""}<p class="quiet">${x.image ? L(arabic("diagram_captured_from_your_copy_of_the_gam_762cdde3a4"), "Diagram: captured from your copy of the game. ") : ""}${ext(row.url, x.drops ? L(arabic("features_habitats_and_rewards_fef26a342f"), "Features, habitats and rewards") : L(arabic("features_and_habitats_source_eb18b535ed"), "Features and habitats source"))}</p></div>`;
}

function fieldGuide(m, rank) {
  if (m.slug !== "chatacabra") return sourcedFieldGuide(m);
  const a = (arText, enText) => L(arText, enText),
    tr = (x) => esc(x),
    rate = (n, max = 0) =>
      n === null
        ? "—"
        : n === 0
          ? "×"
          : `<span class="rating" aria-label="${n}${max ? " / " + max : ""}">${"✦".repeat(n)}${max ? "·".repeat(max - n) : ""}</span>`;
  const hcols = [
    [a(arabic("sever_e0482b9a57"), "Sever"), null],
    [a(arabic("blunt_f5281e158e"), "Blunt"), null],
    [a(arabic("shot_f15409d320"), "Shot"), null],
    [a(arabic("label_9f8c41d0dd"), "Fire"), "Fire"],
    [a(arabic("label_bfaebf1cba"), "Water"), "Water"],
    [a(arabic("label_428c99c500"), "Thunder"), "Thunder"],
    [a(arabic("label_041c9d80b8"), "Ice"), "Ice"],
    [a(arabic("label_4df41862d7"), "Dragon"), "Dragon"],
  ];
  const statuses = [
    [a(arabic("poison_b29c9ef71e"), "Poison"), 3],
    [a(arabic("sleep_0031f4fc40"), "Sleep"), 2],
    [a(arabic("paralysis_02d222a094"), "Paralysis"), 3],
    [a(arabic("blastblight_1b57218153"), "Blastblight"), 2],
    [a(arabic("stun_40544b1ff9"), "Stun"), 3],
    [a(arabic("exhaust_b2a2e5e29c"), "Exhaust"), 2],
  ];
  const tools = [
    [a(arabic("entry_10c83db27d6d"), "Flash Pod"), true],
    [a(arabic("sonic_bomb_7514381d94"), "Sonic Bomb"), false],
    [a(arabic("entry_c1a979729fc6"), "Shock Trap"), true],
    [a(arabic("pitfall_trap_f9bef126d5"), "Pitfall Trap"), true],
  ];
  const parts = [
    [a(arabic("label_27da305bd0"), "Head"), 4, 4, 4, 1, 1, 3, 1, 0],
    [a(arabic("label_5c2f97d33d"), "Tongue"), 4, 4, 4, 1, 1, 3, 2, 0],
    [a(arabic("torso_910ae4da02"), "Torso"), 3, 3, 3, 1, 1, 3, 2, 0],
    [
      a(arabic("left_foreleg_643a1de65c"), "Left foreleg"),
      4,
      4,
      4,
      1,
      1,
      2,
      1,
      0,
    ],
    [
      a(arabic("right_foreleg_0bad137b37"), "Right foreleg"),
      4,
      4,
      4,
      1,
      1,
      2,
      1,
      0,
    ],
    [
      a(arabic("left_hind_leg_ae91e45f93"), "Left hind leg"),
      3,
      3,
      3,
      0,
      0,
      3,
      2,
      0,
    ],
    [
      a(arabic("right_hind_leg_638d2b5823"), "Right hind leg"),
      3,
      3,
      3,
      0,
      0,
      3,
      2,
      0,
    ],
    [a(arabic("label_4773d3df11"), "Rear"), 3, 3, 3, 1, null, 3, 2, 0],
  ];
  const rewards = rank
    ? [
        [G(arabic("chatacabra_carapace_6d49413bde"), "Chatacabra Carapace"), 4],
        [G(arabic("chatacabra_scale__2bae20842f"), "Chatacabra Scale+"), 3],
        [G(arabic("chatacabra_hide__b72054d674"), "Chatacabra Hide+"), 3],
        [G(arabic("chatacabra_jaw__d1de0b15ef"), "Chatacabra Jaw+"), 2],
        [
          G(
            arabic("chatacabra_certificate_s_4975f29c82"),
            "Chatacabra Certificate S",
          ),
          1,
        ],
      ]
    : [
        [G(arabic("chatacabra_shell_7218978b74"), "Chatacabra Shell"), 4],
        [G(arabic("chatacabra_scale_7f72da5721"), "Chatacabra Scale"), 3],
        [G(arabic("chatacabra_hide_19d48bf98f"), "Chatacabra Hide"), 3],
        [G(arabic("chatacabra_jaw_21cd23e05b"), "Chatacabra Jaw"), 2],
        [
          G(
            arabic("chatacabra_certificate_e169afd266"),
            "Chatacabra Certificate",
          ),
          1,
        ],
      ];
  const labels = {
    ecology: a(arabic("ecology_8c2a279810"), "Ecology"),
    strategy: a(arabic("suggested_strategy_b8206185ec"), "Suggested strategy"),
    status: a(arabic("detailed_strategy_cd357b7240"), "Detailed strategy"),
    materials: a(
      arabic("obtainable_materials_694f30fbdc"),
      "Obtainable materials",
    ),
  };
  const section = (id, html) =>
    `<section data-field-panel="${id}" ${fieldView === id ? "" : "hidden"}>${html}</section>`;
  const rows = (list, fn) =>
    list
      .map(
        ([n, x]) => `<tr><th scope="row">${tr(n)}</th><td>${fn(x)}</td></tr>`,
      )
      .join("");
  return `<div class="fieldbook" id="fieldbook"><h3>${a(arabic("detailed_information_monster_journal_f83f4e08e3"), "Detailed information · Monster journal")}</h3><div class="fb-nav" aria-label="${a(arabic("journal_sections_d9b20ff0f3"), "Journal sections")}">${Object.entries(
    labels,
  )
    .map(
      ([id, n]) =>
        `<button class="guideBtn" type="button" data-field="${id}" aria-pressed="${fieldView === id}">${n}</button>`,
    )
    .join("")}</div>
 ${section("ecology", `<div class="fb-cols"><div><h4>${a(arabic("classification_3a7c87ed01"), "Classification")}</h4><p>${a(arabic("amphibian_c2c5baae2b"), "Amphibian")}</p></div><div><h4>${a(arabic("known_habitat_19980fe262"), "Known habitat")}</h4><p>${a(arabic("windward_plains_7164455e0e"), "Windward Plains")}</p></div></div><p>${a(arabic("it_catches_prey_with_its_long_tongue_when__72bda12c1e"), "It catches prey with its long tongue. When enraged, it rubs its forelegs on the ground to coat them with rock, increasing its reach and power.")}</p>`)}
 ${section("strategy", `<figure class="fb-art">${img(chatFieldSketch, "", a(arabic("in_game_diagram_identifying_the_tongue_and_17ed05a1a3"), "In-game diagram identifying the tongue and forelegs"))}<figcaption>${a(arabic("in_game_diagram_tongue_weak_point_and_two__7ca8d856f7"), "In-game diagram: tongue weak point and two breakable forelegs. The original capture uses the Arabic interface.")}</figcaption></figure><p>${a(arabic("aim_for_the_tongue_after_an_attack_or_when_1e3a70a2a5"), "Aim for the tongue after an attack or when it tires. Break the rocks coating the forelegs to create an opening.")}</p><div class="fb-scroll" tabindex="0" aria-label="${a(arabic("part_weaknesses_table_06ece439b2"), "Part weaknesses table")}"><table class="fb-table fb-matrix"><thead><tr><th scope="col">${a(arabic("part_30b0b01513"), "Part")}</th>${hcols.map(([n, k]) => `<th scope="col">${k ? img(icons[k]) : ""}${tr(n)}</th>`).join("")}</tr></thead><tbody>${parts.map(([n, ...stars]) => `<tr><th scope="row">${tr(n)}</th>${stars.map((x) => `<td>${rate(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><small>${a(arabic("stars_are_the_in_game_ratings_more_is_bett_64f6a21d1a"), "Stars are the in-game ratings. More is better, × means ineffective, and a dash means the capture did not show the cell clearly. The Hunt panel’s numerical hitzones are separate.")}</small>`)}
 ${section("status", `<h4>${a(arabic("recommended_element_4b9fb79a85"), "Recommended element")}</h4><div class="inline">${elem("Thunder")}${elem("Ice")}</div><div class="fb-cols"><div><h4>${a(arabic("status_effectiveness_1e73de22c0"), "Status effectiveness")}</h4><table class="fb-table"><tbody>${rows(statuses, (n) => rate(n))}</tbody></table></div><div><h4>${a(arabic("effective_items_8f8756b52f"), "Effective items")}</h4><table class="fb-table"><tbody>${rows(tools, (x) => (x ? `<span class="fb-yes">✓ ${a(arabic("works_348e151d3c"), "Works")}</span>` : `<span class="fb-no">× ${a(arabic("ineffective_5c7f1cab0f"), "Ineffective")}</span>`))}</tbody></table></div></div>`)}
 ${section("materials", `<h4>${rank ? a(arabic("high_rank_materials_a330005785"), "High Rank materials") : a(arabic("low_rank_materials_c94503929d"), "Low Rank materials")}</h4><table class="fb-table"><thead><tr><th scope="col">${a(arabic("material_79bd421ff0"), "Material")}</th><th scope="col">${a(arabic("frequency_f9eb51f9ee"), "Frequency")}</th></tr></thead><tbody>${rows(rewards, (n) => rate(n, 5))}</tbody></table><small>${a(arabic("frequency_is_the_journal_s_star_rating_not_d3664c3c8b"), "Frequency is the journal’s star rating, not a drop percentage. Switch rank above to see the other list.")}</small>`)}
 <p class="quiet">${a(arabic("source_your_in_game_hunter_s_notes_screens_d67f073d74"), "Source: your in-game hunter’s notes screenshots.")}</p></div>`;
}
function wireFieldGuide() {
  const j = card.querySelector(".fieldbook");
  if (!j) return;
  for (const z of j.querySelectorAll("[data-field]"))
    z.onclick = () => {
      fieldView = z.dataset.field;
      for (const x of j.querySelectorAll("[data-field]"))
        x.setAttribute("aria-pressed", String(x === z));
      for (const x of j.querySelectorAll("[data-field-panel]"))
        x.hidden = x.dataset.fieldPanel !== fieldView;
    };
}

function viewCards() {
  const common = [
    ".name",
    ".settings",
    ".guideTabs", ".strategy", ".forge-brief", ".alternatives",
    ".brief",
    ".guideStatus",
    ".guide-starter",
    ".cStrip",
  ];
  const pane = {
    hunt: [".specimen", ".details", ".battles", ".pouch", ".fieldbook"],
    gear: [".kit", ".forge-gear"],
    jewels: [".gs-build", ".forge-sockets"],
    prep: [".forge-prep", "#campPrep", ".loadlist", ".pouch", ".prep-note"],
    all: [],
  };
  for (const section of card.children)
    section.hidden =
      activeView !== "all" &&
      ![...common, ...pane[activeView]].some((s) => section.matches(s));
  card
    .querySelectorAll("[data-view]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.view === activeView),
    );
  const list = card.querySelector(".loadlist");
  if (activeView === "prep" && list) list.open = true;
  if (activeView === "prep" || activeView === "all") camp.paint();
  syncGuide();
}
function guideControls(m) {
  return `<div class="guideNav">${m.full[0] ? `<div class="ranks" aria-label="${L(arabic("hunt_rank_cdf495ef2a"), "Hunt rank")}">${opt(rankName(0), 0)}${opt(rankName(1), 1)}</div>` : ""}${modebar()}
    <div class="journal-scale"><span>${L(arabic("attack_18983446e3"), "Attack")}</span>${fitting.attack.control()}</div></div>`;
}
function utilities(m) {
  return `<div class="tools"><button type="button" class="guideBtn" data-fav aria-pressed="${favorites.has(m.slug)}">${favorites.has(m.slug) ? L(arabic("_saved_70ff42b89b"), "★ Saved") : L(arabic("_save_favorite_7a033a2234"), "☆ Save favorite")}</button><button type="button" class="guideBtn" data-share>${L(arabic("copy_build_link_ab3b8f0f25"), "Copy build link")}</button></div>`;
}
function guideTabs() {
  return `<nav class="guideTabs" aria-label="${L(arabic("guide_sections_d755c3e0ca"), "Guide sections")}">${validViews.map((x) => `<button class="guideBtn" type="button" data-view="${x}" aria-pressed="${x === activeView}">${glyph(x)}<span>${views[x]}</span></button>`).join("")}</nav><div class="guideStatus" role="status"></div>`;
}
async function shareGuide() {
  const url =
    (desktop
      ? "https://balnaimi.github.io/Huntwright/guide.html"
      : location.origin + location.pathname) + localized();
  const stat = card.querySelector(".guideStatus");
  let ok = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      ok = true;
    }
  } catch {}
  if (!ok) {
    const f = document.createElement("textarea");
    f.value = url;
    f.style.position = "fixed";
    f.style.opacity = "0";
    document.body.append(f);
    f.select();
    try {
      ok = document.execCommand("copy");
    } catch {}
    f.remove();
  }
  if (ok)
    stat.textContent = L(
      arabic("copied_this_monster_rank_and_build_link__e645382939"),
      "Copied this monster, rank, and build link.",
    );
  else {
    const f = document.createElement("input");
    f.readOnly = true;
    f.value = url;
    f.setAttribute(
      "aria-label",
      L(arabic("build_link_6d35685364"), "Build link"),
    );
    stat.replaceChildren(f);
    f.focus();
    f.select();
  }
}
function wireGuide(m) {
  for (const button of card.querySelectorAll("[data-scale]")) {
    button.onclick = () => {
      const scale = button.dataset.scale;
      if (!fitting.attack.set(scale)) return;
      const opened = [...card.querySelectorAll("details")].map((d) => d.open);
      show(m, rank);
      card.querySelectorAll("details").forEach((d, i) => { d.open = opened[i]; });
      card.querySelector(`[data-scale="${scale}"]`).focus({ preventScroll: true });
    };
  }
  card.querySelectorAll("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        activeView = b.dataset.view;
        viewCards();
      }),
  );
  card.querySelector("[data-share]").onclick = shareGuide;
  card.querySelector("[data-fav]").onclick = (e) => {
    if (favorites.has(m.slug)) favorites.delete(m.slug);
    else favorites.add(m.slug);
    try {
      localStorage.setItem(favKey, JSON.stringify([...favorites]));
    } catch {}
    const b = e.currentTarget,
      on = favorites.has(m.slug);
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on
      ? L(arabic("_saved_70ff42b89b"), "★ Saved")
      : L(arabic("_save_favorite_7a033a2234"), "☆ Save favorite");
    catalog();
  };
  viewCards();
}

let selected,
  rank = 1,
  prefer =
    params.get("rank") === "low" ||
    (params.get("mode") === "first" && !params.has("rank"))
      ? 0
      : 1,
  mode = params.get("mode") === "first" ? 0 : 1;
const pickup = {
  ajarakan: "Cool Drink",
  arkveld: "Nulberry",
  balahara: "Screamer Pod",
  blangonga: "Hot Drink",
  congalala: "Deodorant",
  nerscylla: "Cleanser",
  gypceros: "Herbal Medicine",
  mizutsune: "Cleanser",
  rathalos: "Flash Pod",
  rathian: "Herbal Medicine",
  rompopolo: "Herbal Medicine",
  seregios: "Sushifish Scale",
  "guardian-ebony-odogaron": "Sushifish Scale",
  "jin-dahaad": "Cleanser",
  "guardian-arkveld": "Nulberry",
  "rey-dau": "Nulberry",
};
const swordRole = (i) =>
  i
    ? L(arabic("secondary_c1430dd2a7"), "Secondary")
    : L(arabic("primary_1343b56144"), "Primary");
const badge = (i) =>
  `<i class="bladeNo" aria-hidden="true">${i ? L(arabic("ii_537dcdbcaa"), "II") : L(arabic("i_628f6d71f7"), "I")}</i>${swordRole(i)}`;
const bladeElement = (w) =>
  w.element
    ? elem(w.element)
    : L(arabic("no_element_f00ebe7b1c"), "No element");
function switchHint(m, g) {
  const [a, b] = g.weapon.map((x) => weps[x.name]);
  if (m.slug === "ajarakan")
    return rank
      ? a.element
        ? L(
            arabic("favor_water_on_the_forelegs_switch_to_ice__8b3aa8ad81"),
            "Favor water on the forelegs. Switch to ice when sharpness drops and charge after the slam.",
          )
        : L(
            arabic("start_with_water_swap_to_the_hope_blade_wh_0daf1e5ba8"),
            "Start with water. Swap to the Hope Blade when sharpness drops and sharpen at the next opening.",
          )
      : L(
          arabic("use_the_bone_blade_for_faster_charges_on_l_892338cebe"),
          "Use the Bone Blade for faster charges on long openings, or the Hope Blade for quicker sharpening.",
        );
  if (m.slug === "arkveld")
    return L(
      arabic("use_the_non_elemental_secondary_on_closed__60476d87f5"),
      "Use the non-elemental secondary on closed chainblades. Return to dragon as soon as the weak point opens.",
    );
  if (m.slug === "balahara" && rank)
    return a.element
      ? L(
          arabic("lead_with_thunder_on_the_head_switch_to_fi_a42be7f43c"),
          "Lead with thunder on the head. Switch to fire for Punishing Draw when openings get short.",
        )
      : L(
          arabic("use_the_fire_secondary_for_draw_hits_after_997e3cfb09"),
          "Use the fire secondary for draw hits after a spit. Return to the main blade for long charges.",
        );
  if (m.slug === "blangonga")
    return b.element
      ? L(
          arabic("both_are_fire_charge_with_the_primary_or_d_8eb4b36612"),
          "Both are fire. Charge with the primary or draw-hit the head with the secondary between leaps.",
        )
      : L(
          arabic("start_with_fire_on_the_tusks_switch_to_the_55b7c64849"),
          "Start with fire on the tusks. Switch to the Hope Blade until you can sharpen.",
        );
  if (m.slug === "gogmazios")
    return L(
      arabic("use_fire_on_hardened_oil_switch_to_dragon__1cdfbfa071"),
      "Use fire on hardened oil. Switch to dragon when it melts and keep dragon for the final phase.",
    );
  if (m.slug === "nerscylla" && b.element === "Thunder")
    return L(
      arabic("break_the_mantle_with_fire_then_swap_to_th_354fb37071"),
      "Break the mantle with fire, then swap to thunder on the exposed body.",
    );
  if (m.slug === "nerscylla" && b.element === "Fire")
    return L(
      arabic("use_the_fire_secondary_to_break_the_mantle_7cd68558dc"),
      "Use the fire secondary to break the mantle, then return to the primary if you have no thunder sword.",
    );
  if (m.slug === "uth-duna" && b.element === "Fire")
    return L(
      arabic("keep_thunder_until_the_veil_breaks_if_you__a9b0826338"),
      "Keep thunder until the veil breaks. If you switch to fire, aim for the exposed head or forelegs.",
    );
  if (m.slug === "guardian-arkveld" && rank)
    return a.element
      ? L(
          arabic("use_the_non_elemental_secondary_on_closed__c1bf916cbb"),
          "Use the non-elemental secondary on closed chainblades. Switch back to dragon when the weak point opens.",
        )
      : L(
          arabic("use_the_primary_on_closed_chainblades_swap_dcd3825f6e"),
          "Use the primary on closed chainblades. Swap to dragon when the weak point opens.",
        );
  if (m.slug === "jin-dahaad" && a.element === "Fire")
    return L(
      arabic("both_use_fire_swap_to_the_secondary_for_pu_a83822cc44"),
      "Both use fire. Swap to the secondary for Punishing Draw on draw attacks to the head.",
    );
  if (b.name.startsWith("Bone Blade"))
    return L(
      arabic("swap_to_the_bone_blade_for_faster_charged__74fb4e9815"),
      "Swap to the Bone Blade for faster charged slashes with Focus.",
    );
  if (!a.element)
    return L(
      `${arabic("label_79d1aa8057")} ${chars[b.element]}.`,
      `Once you have the secondary, switch to it for ${b.element.toLowerCase()} damage.`,
    );
  return L(
    `${arabic("label_3598db2682")} ${chars[a.element]}. ${arabic("label_052a2acfd7")} ${chars[b.element]} ${arabic("label_6bf1af50a6")}.`,
    `Start with ${a.element.toLowerCase()}. When sharpness drops, swap to ${b.element.toLowerCase()} until you can sharpen.`,
  );
}
function quick(m, v) {
  const carry = pickup[m.slug] || "Mega Potion",
    take = N(carry);
  const swords = v.gs.weapon
    .map(
      ({ name }, i) =>
        `<button type="button" class="bladeJump" data-blade="${i}" aria-controls="sword${i}" title="${L(arabic("view_sword_and_decorations_64afa2f16c"), "View sword and decorations")}"><small>${badge(i)}</small><span class="bladeFace">${img(weps[name].art, "miniWeapon", N(name))}<span>${b(N(name))}<span data-element>${bladeElement(weps[name])}</span></span></span></button>`,
    )
    .join("");
  return `<div class="brief" aria-label="${L(arabic("quick_prep_536ff43c0b"), "Quick prep")}">${swords}<div><small>${L(arabic("target_405290d4f1"), "Target")}</small>${glyph("hunt")}<em class="qs-target">${esc(L(m.target, m.targetEN))}</em></div><div><small>${L(arabic("bring_efd80e83c4"), "Bring")}</small>${img(guardianBag.find((x) => x.en === carry)?.icon || carryIcons[carry], "miniItem", take)}${b(take)}</div><p class="swapCue"><strong>${L(arabic("when_to_swap__b96b46b3e2"), "When to swap:")}</strong> ${esc(switchHint(m, v.gs))}</p></div>`;
}
function swordCard(x, i) {
  const w = weps[x.name];
  const stat = (name, value) =>
    `<span>${name} <bdi dir="ltr">${value}</bdi></span>`;
  return `<article class="gs-weapon" id="sword${i}" tabindex="-1" aria-labelledby="swordTitle${i}"><h4 id="swordTitle${i}">${badge(i)}<span>${i ? L(arabic("on_your_seikret_0960afbb07"), "On your Seikret") : L(arabic("in_hand_1c5a11aeb5"), "In hand")}</span></h4>
 <div class="gs-w-name">${img(w.art, "", N(w.name))}<div>${fitting.craftName(w.name, N(w.name))}<div class="bladeKind">${L(arabic("great_sword_b652912b29"), "Great Sword")} · ${bladeElement(w)} ${w.power ? b(w.power) : ""}</div></div></div>
 ${w.artShared ? `<small class="quiet">${L(arabic("image_from_the_lagiacrus_weapon_tree_ed018ed8f6"), "Image from the Lagiacrus weapon tree")}</small>` : ""}
 <div class="bladeStats">${stat(L(arabic("attack_18983446e3"), "Attack"), fitting.attack.value(x.name, w.attack))}${stat(L(arabic("affinity_70c775f162"), "Affinity"), (w.affinity > 0 ? "+" : "") + w.affinity + "%")}</div>
 ${fitting.craftSheet(w.name, rank, w.url)}
 ${x.fit.length ? `<ul>${x.fit.map(jewel).join("")}</ul>` : p(L(arabic("no_decoration_slots__dafd261ab1"), "No decoration slots."))}
 ${x.totals.length ? `<div class="bladeTotal">${L(arabic("skills_with_decorations_47d25039b0"), "Skills with decorations")}${listMeta(x.totals)}</div>` : ""}</article>`;
}
function wireBlades() {
  for (const jump of card.querySelectorAll("[data-blade]"))
    jump.onclick = () => {
      activeView = "jewels";
      viewCards();
      const target = card.querySelector("#sword" + jump.dataset.blade);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    };
}

function pictureTips(m) {
  const pics = battles[m.slug];
  if (!pics) return "";
  const [u, a, e] = battleCredits[m.slug];
  return `<details open class="battles"><summary>${L(arabic("fight_screenshots_db908ddecf"), "Fight screenshots")}</summary><div class="shot-grid">${pics.map((x, i) => `<figure><div class="frame">${img(x.art, "", L(x.ar, x.en))}${x.pin ? `<span class="pin" style="left:${x.pin[0]}%;top:${x.pin[1]}%">1</span>` : ""}</div><figcaption>${esc(L(x.ar, x.en))}</figcaption></figure>`).join("")}</div><div class="quiet">${ext(u, L(a, e))}</div></details>`;
}
const checks = new Map();
function shopping(m, v) {
  const lines = new Map();
  const cnt = (x, t) => {
    if (x) lines.set(x, (lines.get(x) || 0) + t);
  };
  const g = v.gs;
  if (v.charmName) cnt(v.charmName, 1);
  g.weapon.forEach((x) => cnt(x.name, 1));
  v.names.forEach((x) => cnt(x, 1));
  if (v.charm) cnt(v.charm + " Charm I", 1);
  g.armor.forEach((s) => cnt(s[3], 1));
  g.weapon.forEach((x) => x.fit.forEach((s) => cnt(s[3], 1)));
  const optional = n => v.optional && g.recount?.includes(n);
  const required = [...lines.keys()].filter(n=>!optional(n));
  const id = (n) => (g.recount?.includes(n) ? n + "@" + lines.get(n) : n);
  let label = L(arabic("smithy_checklist_37c6b2f351"), "Smithy checklist");
  const key =
    (guestView ? "guest:" : "") + `wilds-prep:${fitting.reusable()?"shared":m.slug}:${rank}:${mode}${fitting.suffix()}`;
  let s = checks.get(key);
  if (!s) {
    try {
      s = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      s = new Set();
    }
    checks.set(key, s);
  }
  return `<details class="loadlist" id="shopping"><summary>${label} <span class="search-total" dir="ltr" data-prep-count>${required.filter((x) => s.has(id(x))).length}/${required.length}</span></summary><p class="quiet">${fitting.mixed() ? fitting.description : L(arabic("counts_are_pieces_and_decorations_not_forg_a94fe4254a"), "Counts are pieces and decorations, not forging materials. Both swords are included. A jewel fitted to both requires two copies.")}</p><ul>${[...lines].map(([n, c]) => `<li><label><input type="checkbox" data-prep="${esc(n)}" ${optional(n)?"data-optional":""} data-save="${esc(id(n))}" ${s.has(id(n)) ? "checked" : ""}>${g.weapon.some((x) => x.name === n) ? `<strong>${(fitting.mixed() ? fitting.role : swordRole)(g.weapon.findIndex((x) => x.name === n))}:</strong>` : ""}${b(fitting.mixed() ? fitting.label(n) : N(n))}${optional(n)?` <small>${L(forgeLocale.optionalGem,"Optional")}</small>`:""}<span class="quantity" dir="ltr">×${c}</span></label></li>`).join("")}</ul></details>`;
}
function wirePrep(m) {
  const key =
      (guestView ? "guest:" : "") + `wilds-prep:${fitting.reusable()?"shared":m.slug}:${rank}:${mode}${fitting.suffix()}`,
    s = checks.get(key),
    qs = [...card.querySelectorAll("[data-prep]")];
  for (const x of qs)
    x.onchange = () => {
      if (x.checked) s.add(x.dataset.save);
      else s.delete(x.dataset.save);
      card.querySelector("[data-prep-count]").textContent =
        `${qs.filter((y) => y.checked && !y.hasAttribute("data-optional")).length}/${qs.filter(y=>!y.hasAttribute("data-optional")).length}`;
      try {
        localStorage.setItem(key, JSON.stringify([...s]));
      } catch {}
    };
}
function modebar() {
  if(fitting.general())return `<div class="modebar" aria-label="${L(forgeLocale.progress,"Progress")}"><button type="button" data-mode="0" aria-pressed="${mode===0}">${L(forgeLocale.begin,"Starting gear")}</button><button type="button" data-mode="1" aria-pressed="${mode===1}">${L(forgeLocale.upgrade,"Upgraded gear")}</button></div>`;
  return `<div class="modebar" aria-label="${L(arabic("loadout_mode_968a57e9fb"), "Loadout mode")}"><button type="button" data-mode="0" aria-pressed="${mode === 0}">${L(arabic("first_hunt_dcd7c63fc7"), "First hunt")}</button><button type="button" data-mode="1" aria-pressed="${mode === 1}">${L(arabic("after_gear_unlocks_4113f62dd1"), "After gear unlocks")}</button></div>${mode === 0 ? `<p class="quiet guide-starter">${fitting.mixed() ? fitting.first : L(arabic("starter_setup_hope_armor_no_required_charm_85f559e121"), "Starter setup: Hope armor, no required charm or decorations. Upgrade its defense before harder quests and switch to stronger gear as you unlock it.")}</p>` : ""}`;
}

function rankName(k) {
  return k
    ? L(arabic("high_rank_54a1811388"), "High Rank")
    : L(arabic("low_rank_5745e53f9f"), "Low Rank");
}
function jewel(s) {
  const j = jewels[s[3]];
  return `<li class="gs-jewel" data-slot="${s[2]}" data-size="${j?.size || 0}"><span class="gs-fit">${capSlots(s)}</span>${j ? `${img(decorationIcons[j.name], "jewel-pic", N(j.name))}${fitting.trail.atlasLink(j.name, b(N(j.name)))}<span class="jewel-size">${L(arabic("jewel_size_e9f7b1202c"), "Jewel size")} ${b("[" + j.size + "]")}</span>${statBonus(N(j.skill), j.level)}<span class="jewel-why"><strong>${L(arabic("why__201363a677"), "Why?")}</strong> ${esc(jewelNotes[j.skill][ar ? 0 : 1])}</span>` : L(arabic("leave_empty_73cd1cfbb8"), "Leave empty")}</li>`;
}
const action = L(
  arabic("charge_when_you_have_an_opening_and_use_fo_9d8ed4c3c6"),
  "Charge when you have an opening and use Focus Mode to aim at weak points. Save True Charged Slash for a knockdown or a long opening.",
);
const notes = {
  ajarakan: [
    arabic("label_d2cc92dab4"),
    "Cool Drink counters ambient heat. Fire resistance is not a replacement.",
  ],
  arkveld: [
    arabic("label_9c9916b57c"),
    "Clear Dragonblight with a Nulberry before resuming elemental attacks.",
  ],
  balahara: [
    arabic("label_2185d189a9"),
    "Load the Screamer Pod ahead of time. Fire while the monster is underground.",
  ],
  blangonga: [
    arabic("label_27efcb8bf7"),
    "Bring a Hot Drink for the cold and step out of the path of the freezing breath.",
  ],
  congalala: [
    `${b(N("Deodorant"))} ${arabic("label_85f5be98b9")}.`,
    `${b("Deodorant")} for stench.`,
  ],
  nerscylla: [
    `${b(N("Cleanser"))} ${arabic("label_c24f9d999b")}${b(N("Herbal Medicine"))} ${arabic("label_aa7897521d")}.`,
    `${b("Cleanser")} for webbing and ${b("Herbal Medicine")} for poison.`,
  ],
  gypceros: [
    `${b(N("Herbal Medicine"))} ${arabic("label_aa7897521d")}.`,
    `${b("Herbal Medicine")} for poison.`,
  ],
  rathalos: [
    `${b(N("Flash Pod"))} ${arabic("label_ac5411bd53")}${b(N("Herbal Medicine"))} ${arabic("label_aa7897521d")}.`,
    `${b("Flash Pod")} for flying and ${b("Herbal Medicine")} for poison.`,
  ],
  rathian: [
    `${b(N("Herbal Medicine"))} ${arabic("label_aa7897521d")}.`,
    `${b("Herbal Medicine")} for poison.`,
  ],
  rompopolo: [
    `${b(N("Herbal Medicine"))} ${arabic("label_aa7897521d")}.`,
    `${b("Herbal Medicine")} for poison.`,
  ],
  mizutsune: [
    `${b(N("Cleanser"))} ${arabic("label_ba6d1f6e7c")}.`,
    `${b("Cleanser")} for bubbles.`,
  ],
  seregios: [
    `${b(N("Sushifish Scale"))} ${arabic("label_3a415f2595")}.`,
    `${b("Sushifish Scale")} for bleeding.`,
  ],
  "guardian-ebony-odogaron": [
    `${b(N("Sushifish Scale"))} ${arabic("label_3a415f2595")}.`,
    `${b("Sushifish Scale")} for bleeding.`,
  ],
  "jin-dahaad": [
    `${b(N("Cleanser"))} ${arabic("label_2d9190086d")}. ${arabic("label_03ad3f1040")}.`,
    `${b("Cleanser")} for Frostblight. Take cover behind fallen ice during its big attack.`,
  ],
  "guardian-arkveld": [
    `${b(N("Nulberry"))} ${arabic("label_980ec841e6")}.`,
    `${b("Nulberry")} removes Dragonblight and restores your weapon element.`,
  ],
  "rey-dau": [
    `${b(N("Nulberry"))} ${arabic("label_3acd74f096")}.`,
    `${b("Nulberry")} for Thunderblight.`,
  ],
  gogmazios: [
    arabic("label_53c0c48bf1"),
    "Use the fire weapon first and switch to the dragon weapon as the oil state changes.",
  ],
  "omega-planetes": [
    arabic("label_5eb9bede78"),
    "Let the player with enmity tank. Do not trade a safe dodge for a fully charged hit.",
  ],
};

function compareWaist(m) {
  if (m.slug !== "guardian-arkveld" || rank !== 1 || mode !== 1) return "";
  const c = waistCompare;
  const sk = (x) => b(gameAr ? c.names[x] || N(x) : x);
  return `<details open class="compare"><summary>${L(arabic("rey_sandcoil_comparing_the_two_variants_78e27fc3cc"), "Rey Sandcoil: comparing the two variants")}</summary><div class="compare-grid"><div>${img(armor["Rey Sandcoil β"].art, "", L(c.beta[2], c.beta[1]))}${fitting.trail.atlasLink(c.beta[1], b(L(c.beta[2], c.beta[1])))}<p>${L(arabic("defense_60_slots_3_and_1__7f8da4a1ff"), "Defense 60 · slots [3] and [1]")}</p><p>${sk("Stun Resistance")} 2 · ${sk("Stamina Surge")} 1</p></div><div>${img(c.art, "", L(c.gamma[2], c.gamma[1]))}${fitting.trail.atlasLink(c.gamma[1], b(L(c.gamma[2], c.gamma[1])))}<p>${L(arabic("defense_68_no_slots_46cc63d994"), "Defense 68 · no slots")}</p><p>${sk("Latent Power")} 2 · ${sk("Maximum Might")} 2</p></div></div><p>${L(arabic("both_have_0_dragon_resistance_is_an_offens_acb816e54f"), "Both have 0 dragon resistance. γ is an offensive option with conditional affinity; β fits this build because its Steadfast Jewel completes Stun Resistance 3. A straight swap drops it to 0 in this loadout.")}</p><p>${ext(c.artUrl, L(arabic("source_for_the_image_fcec20d04d"), "Source for the γ image"))}</p></details>`;
}
function wireGearPhotos() {
  card
    .querySelectorAll(
      ".kit-piece img,.kit-charm img,.gs-gear-photo,.gs-w-name > img,.compare img,.fb-art img,.jewel-pic,.transcended-pic,.forge-item .forge-pic,.forge-gem",
    )
    .forEach((i) => {
      i.tabIndex = 0;
      i.setAttribute("role", "button");
      const showPic = () => {
        const dlg = $("#gearDialog");
        dlg
          .querySelector("img")
          .classList.toggle(
            "jewelZoom",
            i.matches(".jewel-pic,.transcended-pic,.forge-gem"),
          );
        dlg.querySelector("img").src = i.src;
        dlg.querySelector("img").alt = i.alt;
        dlg.querySelector("p").textContent =
          i.alt +
          (i.alt === N("Focus Jewel III [3]")
            ? L(arabic("shared_focus_icon"), " · Shared brown size 3 weapon jewel icon")
            : "");
        dlg.showModal();
      };
      i.onclick = showPic;
      i.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showPic();
        }
      };
    });
}

function guardianPouch(m, v) {
  if (m.slug !== "guardian-arkveld") return "";
  const showGroup = (k) =>
    `<div class="pouch-grid">${guardianBag
      .filter((x) => x.opt === k)
      .map(
        (x) =>
          `<div class="pouch-item">${img(x.icon, "", G(x.ar, x.en))}<div><strong>${fitting.trail.atlasLink(x.en, b(G(x.ar, x.en)))}</strong> <bdi class="quantity" dir="ltr">×${x.q}</bdi><p>${esc(x.slug === "nulberry" && (mode === 0 || rank === 0) ? L(arabic("removes_dragonblight_which_disables_your_w_115d3e08cf"), "Removes Dragonblight, which disables your weapon element. Keep it on the radial menu.") : L(x.whyAR, x.whyEN))}</p></div></div>`,
      )
      .join("")}</div>`;
  return `<section class="pouch" id="guardian-pouch"><h3>${L(arabic("guardian_arkveld_item_pouch_fd492590b4"), "Guardian Arkveld item pouch")}</h3><p class="quiet">${L(arabic("suggested_amounts_per_hunt_not_required_ca_00f217ff0c"), "Suggested amounts per hunt, not required carry limits.")}</p><h4>${L(arabic("essentials_d067c6b772"), "Essentials")}</h4>${showGroup(0)}<h4>${L(arabic("optional_b185204100"), "Optional")}</h4>${showGroup(1)}<p class="quiet">${ext(guardianBagSource, L(arabic("encounter_loadout_reference_e60b5f823d"), "Encounter loadout reference"))}</p></section>`;
}
function arkWeaponGuide(m) {
  if (m.slug !== "guardian-arkveld") return "";
  const t = (a, e) => L(a, e)
    .replaceAll("{guardianAttack}", fitting.attack.value("G. Stalwart Lamorak"))
    .replaceAll("{standardAttack}", fitting.attack.value("Stalwart Lamorak"));
  const terms = [
    [
      t(arabic("attack_18983446e3"), "Attack"),
      t(
        arabic("physical_weapon_power_the_guardian_weapon__31c7943f1d"),
        "Physical weapon power. The Guardian weapon’s displayed {guardianAttack} is not damage per hit; the move, charge, sharpness and hit part affect that damage.",
      ),
    ],
    [
      t(arabic("element_dragon_300_039ad28528"), "Element: Dragon 300"),
      t(
        arabic("dragon_rating_on_the_weapon_screen_not_300_4acdb0c6a0"),
        "Dragon rating on the weapon screen, not 300 damage added per hit. Some databases show 30, the same stat on another scale. A part immune to dragon takes no dragon damage, but still takes applicable physical damage.",
      ),
    ],
    [
      t(
        arabic("zero_positive_or_negative_affinity_66f4930454"),
        "Zero, positive or negative: affinity",
      ),
      t(
        arabic("the_percentage_is_affinity_not_attack_or_e_7c23a31484"),
        "The percentage is affinity, not attack or element. At 0% there are no affinity-driven critical or weak hits. At +10% you have a 10% chance of a stronger hit; at −10%, a 10% chance of a weaker hit. This is effective affinity after skills; the weapon’s base figure is not always your rate on a given hit.",
      ),
    ],
    [
      t(
        arabic("what_is_critical_hit_damage__cc9ba44418"),
        "What is critical-hit damage?",
      ),
      t(
        arabic("suppose_the_same_hit_normally_deals_100_ph_ebca683289"),
        "Suppose the same hit normally deals 100 physical damage: a regular hit deals 100, a critical hit 125, and a weak hit from negative affinity 75. With Critical Boost 5, a critical hit instead deals 140. This skill makes a critical hit stronger when it occurs; it does not make crits more likely or improve weak hits. The example covers physical damage only. Element is separate and needs Critical Element to benefit from positive crits.",
      ),
    ],
  ];
  const cmp = t(
    arabic("g_stalwart_lamorak_attack_1152_dragon_300__e9e7beee6e"),
    "G. Stalwart Lamorak: attack {guardianAttack}, dragon 300, base affinity −10%. Stalwart Lamorak: attack {standardAttack}, dragon 500, base affinity 0%. Weakness Exploit raises affinity when you hit a weak point, not on every hit.",
  );
  return `<details class="compare weapon-explainer" open><summary>${t(arabic("how_to_read_weapon_stats_and_affinity_3423f56312"), "How to read weapon stats and affinity")}</summary>${terms.map(([h, text]) => `<p><strong>${esc(h)}</strong><br>${numericProse(text)}</p>`).join("")}<p><strong>${t(arabic("your_two_weapons_da8ca677bc"), "Your two weapons")}</strong><br>${numericProse(cmp)}</p><p>${ext("https://game8.co/games/Monster-Hunter-Wilds/archives/500335", t(arabic("affinity_and_damage_reference_2ed8da7cfa"), "Affinity and damage reference"))} · ${ext("https://monsterhunterwiki.org/wiki/G._Stalwart_Lamorak_(MHWilds)", t(arabic("guardian_weapon_stats_d07c258e36"), "Guardian weapon stats"))}</p></details>`;
}

function show(m, k = prefer) {
  if (selected !== m) illustration = "ink";
  selected = m;
  rank = m.full[k] ? k : 1;
  const v = mode === 0 ? m.full[rank].starter : m.full[rank],
    g = v.gs,
    name = titleOf(m),
    char = v.charm
      ? N(v.charm + " Charm I")
      : L(arabic("optional_9bc3647511"), "Optional"),
    cskill = v.charm
      ? N(help.charmSkill[v.charm])
      : L(
          arabic("no_charm_is_required_for_this_loadout__118ef80b1e"),
          "No charm is required for this loadout.",
        );
  tiles
    .querySelectorAll("button")
    .forEach((t) => t.setAttribute("aria-current", t.dataset.slug === m.slug));
  const elements = m.elements
    .split(/[,>]/)
    .map(elem)
    .join(
      m.elements.includes(">")
        ? L(arabic("_span_then_span__05adda8979"), " <span>then</span> ")
        : " <span>·</span> ",
    );
  const best = Math.max(...m.damage);
  const dmg = m.damage
    .map(
      (x, i) =>
        `<span class="${x === best ? "best" : ""}">${L([arabic("label_9dbd12e5e9"), arabic("label_6b70f9b6a0"), arabic("label_6510dcfd4f")][i], ["Sever", "Blunt", "Shot"][i])} ${x}</span>`,
    )
    .join("");
  const parts = v.names
    .map((n) => {
      const a = armor[n];
      return `<div class="kit-piece" data-slot="${a.slotEN}">${img(a.art, "", N(n))}<div><small class="slotName">${L(a.slot, a.slotEN)}</small>${fitting.craftName(n, N(n))}${ref(a.source)}<small class="audit-piece">${L(arabic("base_defense_8caca49558"), "Base defense")} ${a.audit.defense} · ${L(arabic("slots__09ad9925df"), "Slots:")} ${(m.slug === "doshaguma" && n === "Mizutsune Braces α" ? [2, 1] : (v.ownedSlots?.[n] ?? a.slots.filter(Boolean))).map((x) => b("[" + x + "]")).join(" ") || L(arabic("none_88cbbb8ed5"), "None")}</small><small>${a.benefits
        .filter(([s]) => v.rec.some(([x]) => s === x))
        .map(([s, l]) => statBonus(N(s), l))
        .join(" · ")}</small></div>${fitting.craftSheet(n, rank, a.link)}</div>`;
    })
    .join("");
  const we = g.weapon.map(swordCard).join("");
  const extra = (M) => {
    const x = M.mizutsuneExtra;
    const ss = g.armorTotals.find(([n]) => n === "Evade Window")?.[1] || 0;
    return `<p class="transcended-why">${L(arabic("after_armor_transcendence_sockets_2_and_1__77f4c034ce"), "After Armor Transcendence: sockets [2] and [1]. Keep your [1] jewel and use the extra slot for")} ${img(x.img, "transcended-pic", G(x.ar, x.name))}${fitting.trail.atlasLink(x.name, b(G(x.ar, x.name)))} <span class="transcended-size">[2]</span> · ${b(N("Evade Window"))} ${stepValues(ss, ss + 1)}. ${L(arabic("extends_dodge_invulnerability_not_dodge_di_6923a4137a"), "Extends dodge invulnerability, not dodge distance.")} ${ext(x.source, L(arabic("socket_reference_3cfe6b8c09"), "Socket reference"))}</p>`;
  };
  const gems = v.names
    .map((n, i) => {
      const fit = g.armor.filter((x) => x[0] === i);
      const a = armor[n];
      return `<div class="gs-armor-row"><div class="gs-gear-head">${img(a.art, "gs-gear-photo", N(n))}<strong>${L(a.slot, a.slotEN)} · ${b(N(n))}</strong></div>${fit.length ? `<ul>${fit.map(jewel).join("")}</ul>` : `<div class="piece-skip">${L(arabic("no_decoration_slots_5d4934b8c5"), "No decoration slots")}</div>`}${n === "Mizutsune Braces α" && m.slug !== "doshaguma" ? extra({ mizutsuneExtra }) : ""}</div>`;
    })
    .join("");
  const sources = [
    ...new Set(
      [
        m.source,
        m.extra,
        m.artSource,
        help.charms,
        help.skills,
        ...v.names.map((n) => armor[n].source),
      ].filter(Boolean),
    ),
  ]
    .map((i) => {
      const [u, en, a] = refs[i];
      return `<a id="src${i}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${b(`[${i}] ${L(a, en)}`)}</a>`;
    })
    .join(" ");
  const state = L(m.stateAR, m.stateEN);
  const hit = `<section class="target"><div class="targetText"><h3>${L(arabic("where_to_hit_92ce5cff8e"), "Where to hit")} ${ref(m.source)}${m.extra ? ref(m.extra) : ""}</h3><strong>${m.pin ? '<span class="hitno">1</span> ' : ""}${L(m.target, m.targetEN)}</strong>${p(esc(L(m.tipAR, m.tipEN)))}<div class="damage">${dmg}</div><p class="notes">${L(arabic("hitzone_values_for_this_part_higher_is_bet_d2fbfa2f65"), "Hitzone values for this part; higher is better.")}${state ? " · " + esc(state) : ""}</p></div></section>`;
  const extraTools =
    L(
      `${arabic("label_86482cb673")} ${b(N("Mega Potion"))} ${arabic("label_6245b4d08f")}${b(N("Max Potion"))} ${arabic("label_b9ef3c790d")}. `,
      `Bring ${b("Mega Potion")} and ${b("Max Potion")} for healing. `,
    ) +
    (notes[m.slug]?.[ar ? 0 : 1] ||
      L(
        arabic("if_the_opening_is_short_use_a_quick_hit_an_37ca132840"),
        "If the opening is short, use a quick hit and move out of range.",
      ));
  const custom = fitting.mixed() ? fitting.build(m,rank,mode) : null;
  if (custom) {
    const panel = fitting.render(custom,m);
    const title = `<div class="name"><button data-turn="-1" aria-label="${L(arabic("previous_monster_a776359a03"),"Previous monster")}">${glyph("arrow")}</button>
      <div class="entryTitle">${img(m.icon)}<div><h2 aria-live="polite">${b(name)}</h2><p>${rankName(rank)} · ${b(fitting.title())}</p></div></div>
      ${utilities(m)}<button data-turn="1" aria-label="${L(arabic("next_monster_164f5af531"),"Next monster")}">${glyph("arrow")}</button></div>`;
    card.innerHTML = `${title}${guideTabs()}${camp.personal(m,v)}${specimen(m)}${panel.brief}
      <div class="settings">${guideControls(m)}</div><div class="details">${hit}<div><section class="panel"><h3>${L(arabic("weapon_element_01712c5785"),"Weapon element")} ${ref(m.source)}</h3><div class="inline">${elements}</div></section></div></div>
      ${fieldGuide(m,rank)}${pictureTips(m)}${panel.gear}${panel.jewels}<section id="campPrep"></section>
      ${shopping(m,{...panel.shopping,charmName:custom.gear[7]})}${panel.prep}
      <section class="pouch prep-note"><h3>${L(arabic("before_you_leave_23ed629cbb"),"Before you leave")}</h3>${p(extraTools)}</section>`;
    for (const el of card.querySelectorAll("[data-open-kit]")) el.onclick = () => {
      activeView = "gear";
      viewCards();
      card.querySelector(`[data-piece="${el.dataset.openKit}"]`).scrollIntoView({block:"nearest"});
    };
  } else card.innerHTML = `<div class="name"><button data-turn="-1" aria-label="${L(arabic("previous_monster_a776359a03"), "Previous monster")}">${glyph("arrow")}</button><div class="entryTitle">${img(m.icon)}<div><h2 aria-live="polite">${b(name)}</h2><p>${rankName(rank)} · ${L(arabic("great_sword_d4bf657427"), "Great Sword")}</p></div></div>${utilities(m)}<button data-turn="1" aria-label="${L(arabic("next_monster_164f5af531"), "Next monster")}">${glyph("arrow")}</button></div>${guideTabs()}${camp.personal(m, v)}${specimen(m)}${quick(m, v)}<div class="settings">${guideControls(m)}</div><div class="details">${hit}<div><section class="panel"><h3>${L(arabic("weapon_element_01712c5785"), "Weapon element")} ${ref(m.source)}</h3><div class="inline">${elements}</div></section><section class="panel"><h3>${L(arabic("recommended_charm_411cd99202"), "Recommended charm")} ${ref(help.charms)}</h3><div class="inline">${img(charmIcons[v.charm], "charm")}${b(char)}</div>${p(b(cskill))}</section><section class="panel"><h3>${L(arabic("recommended_armor_skills_3f05643fd9"), "Recommended armor skills")} ${ref(help.skills)}</h3><ul class="skills">${m.skills.map((s) => `<li>${img(icons[s])}${b(N(s))}</li>`).join("")}</ul></section></div></div>${fieldGuide(m, rank)}${guardianPouch(m, v)}${pictureTips(m)}<section id="campPrep"></section>${shopping(m, v)}<section class="pouch prep-note"><h3>${L(arabic("before_you_leave_23ed629cbb"), "Before you leave")}</h3>${p(extraTools)}</section><section class="kit" id="kit"><h3>${L(arabic("full_armor_set_9fa45344cc"), "Full armor set")}</h3><p class="quiet">${rankName(rank)}</p><div class="kit-list">${parts}</div><p>${L(arabic("armor_totals_before_the_charm_decorations__83a8fc1744"), "Armor totals before the charm, decorations, and food:")}</p><div class="kit-totals"><span>${L(arabic("base_defense_8caca49558"), "Base defense")} ${v.defense}</span>${v.element ? `<span>${L(arabic("label_31e6d89abb") + chars[v.element], v.element + " Resistance")} ${tokenNumber(v.elementRes)}</span>` : ""}${v.rec.map(([s, l]) => b(`${N(s)} ${l}`)).join("")}</div><div class="kit-charm">${img(charmIcons[v.charm], "", char)}<span>${L(arabic("charm_for_this_set__07e73d3c28"), "Charm for this set:")} ${v.charm ? fitting.craftName(v.charm + " Charm I", char) : b(char)} ${ref(help.charms)} · ${b(cskill)}${v.changed ? L(arabic("_replaces_the_original_charm_because_that__faf0a5762e"), " — replaces the original charm because that skill is already capped on the armor.") : ""}</span></div><p class="foot">${L(arabic("a_five_piece_mixed_set_some_pieces_may_req_8e57713b8f"), "A five-piece mixed set. Some pieces may require later unlocks or repeat hunts.")}</p></section><section class="gs-build" id="gs-build"><h3>${L(arabic("great_sword_decorations_1b91f50352"), "Great Sword & decorations")}</h3><p class="quiet">${L(arabic("swap_via_your_seikret_only_the_active_swor_818dd77ad5"), "Swap via your Seikret. Only the active sword grants its skills and decorations. The two sets do not stack.")}</p><div class="gs-weapons">${we}</div>${arkWeaponGuide(m)}<h4>${L(arabic("armor_decorations_by_piece_cf23d40089"), "Armor decorations by piece")}</h4><p>${L(arabic("the_number_in_brackets_is_the_required_slo_1a9a790c05"), "The number in brackets is the required slot size. The number after the skill is how many skill levels the jewel adds.")}</p>${g.armor.length ? `<div class="gs-armor">${gems}</div>` : p(L(arabic("this_armor_set_has_no_decoration_slots__5308dd3ddc"), "This armor set has no decoration slots."))}${compareWaist(m)}${p(L(arabic("key_armor_skills_after_the_charm_and_decor_f42f9591a8"), "Key armor skills after the charm and decorations:"))}${listMeta(g.armorTotals)}${v.element ? p(L(arabic("label_31e6d89abb") + chars[v.element] + arabic("label_91cc4f603e"), v.element + " resistance after the charm and decorations, before food: ") + tokenNumber(v.audit.resistance) + (v.audit.resistance >= 20 ? L(arabic("_prevents_this_element_s_blight__bc80fbfd96"), " — prevents this element’s blight.") : L(arabic("_below_the_threshold_for_blight_immunity_2_b9af66534f"), " — below the threshold for blight immunity (20)."))) : ""}<details open><summary>${L(arabic("playstyle_and_items_eea90c1c79"), "Playstyle and items")}</summary>${p(action)}${p(extraTools)}</details><p>${L(arabic("weapon_and_armor_decorations_are_separate__5b77b23da7"), "Weapon and armor decorations are separate. If a decoration has not dropped yet, leave its slot empty for now.")}</p></section><div class="refs">${L(arabic("sources__dfb146a400"), "Sources:")} ${sources} ${ext("https://manual.capcom.com/mhwilds/" + (ar ? "ar" : "en") + "/ps5/page/3/8/", L(arabic("swapping_weapons_capcom_eb6ab553e5"), "Swapping weapons · Capcom"))} ${ext("https://wilds.mhdb.io/" + lang + "/decorations", L(arabic("decoration_data_and_colors_66006036c4"), "Decoration data and colors"))} ${ext("https://mhwilds.kiranico.com/data/items", L(arabic("item_artwork_53124bf6fa"), "Item artwork"))} ${ext("https://monsterhunterwilds.wiki.fextralife.com/Focus-Frost_Jewel_3", L(arabic("shared_weapon_jewel"), "Shared brown weapon jewel [3] icon"))} ${ext("https://monsterhunterwilds.wiki.fextralife.com/Decorations", L(arabic("decoration_icons_7d18a8f2f3"), "Decoration icons"))} ${ext(waistCompare.update, L(arabic("game_patch_notes_1_043_00_00_829215fd79"), "Game patch notes 1.043.00.00"))}${ar ? ` <a target="_blank" rel="noopener" href="https://mhwilds.kiranico.com/ar/data/skills">${arabic("label_b3a126add7")}</a>` : ""}</div>`;
  if (!custom && v.charm)
    card.querySelector(".kit-charm").insertAdjacentHTML("beforeend", fitting.craftSheet(v.charm + " Charm I", rank));
  fitting.bind(m,rank,mode,custom,wireGearPhotos);
  wirePrep(m);
  wireGearPhotos();
  wireBlades();
  card.querySelectorAll("[data-mode]").forEach(
    (t) =>
      (t.onclick = () => {
        mode = +t.dataset.mode;
        prefer = rank;
        saveStage();
        show(m, prefer);
        card
          .querySelector("[data-mode][aria-pressed=true]")
          ?.focus({ preventScroll: true });
      }),
  );
  card.querySelectorAll("[data-rank]").forEach(
    (t) =>
      (t.onclick = () => {
        prefer = +t.dataset.rank;
        saveStage();
        show(m, prefer);
        card
          .querySelector("[data-rank][aria-pressed=true]")
          ?.focus({ preventScroll: true });
      }),
  );
  camp.decorate(m);
  wireFieldGuide();
  wireGuide(m);
  wirePlate();
  if (!tiles.children.length && q.value)
    card.querySelectorAll("[data-turn]").forEach((t) => (t.disabled = true));
  $("#cursorName").textContent = titleOf(m);
  for (const t of card.querySelectorAll("[data-turn]"))
    t.onclick = () => {
      stepMonster(+t.dataset.turn);
      card
        .querySelector(`[data-turn="${t.dataset.turn}"]`)
        .focus({ preventScroll: true });
    };
}
const rosterDelta = library.rosterDelta;
// Browsing never requires a profile. The public bundle omits the journal implementation.
const camp =
  // BEGIN DESKTOP JOURNAL
  desktop ? (() => {
  const tr = L,
    entries = Object.entries,
    keys = Object.keys,
    vals = Object.values,
    unique = (a) => [...new Set(a)],
    sum = (a) => a.reduce((s, x) => s + x, 0),
    count = (a) => {
      const out = Object.create(null);
      for (let s of a) if (s) out[s] = (out[s] || 0) + 1;
      return out;
    },
    pos = [0, 7, 1, 2, 3, 4, 5, 6],
    slots = ar
      ? [
          arabic("label_fdeaf39df6"),
          arabic("label_b46222ace9"),
          arabic("entry_9eba5eee57d8"),
          arabic("entry_d78688bd75ac"),
          arabic("label_eb39bb3dd9"),
          arabic("entry_1d16461ce23b"),
          arabic("label_d88372eec3"),
          arabic("label_f0fc6cff54"),
        ]
      : [
          "Primary",
          "Secondary",
          "Head",
          "Chest",
          "Arms",
          "Waist",
          "Legs",
          "Charm",
        ],
    armorKinds = ["head", "chest", "arms", "waist", "legs"],
    relay = false,
    startSlug = location.hash.slice(1),
    storage = "wilds-camp-v1",
    tabKey = "wilds-camp-target",
    channel =
      !guestView && typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(storage)
        : null;
  let data = null,
    info = {},
    owned = {},
    attached = {},
    worn = new Set(),
    byKey = new Map(),
    hunt = {},
    focus = "",
    pickFilter = "",
    hist = [],
    current = null,
    db,
    notice = "",
    temporary = false,
    linking = !!relay;
  const units = (sign, n) => tokenNumber(sign + String(n));
  const within = (q, limit) =>
    limit
      ? `<span class="cWithin" dir="${ar ? "rtl" : "ltr"}">${qty(q)} ${tr(arabic("of_4d7d679f7b"), "of")} ${qty(limit)}</span>`
      : qty(q);
  const sockets = (values) =>
    `<span class="cSockets" dir="${ar ? "rtl" : "ltr"}">${values.map((n) => tokenNumber(Number(n))).join(" · ")}</span>`;
  const D = () => document.getElementById("campDialog"),
    stamp = () => data.time.slice(0, 16).replace("T", " · "),
    fmt = (v) => Number(v).toLocaleString("en-US"),
    qty = (v) => `<bdi class="cNum" dir="ltr">${fmt(v)}</bdi>`,
    nm = (n) =>
      gameAr
        ? info[n]?.ar ||
          T[n] ||
          monsters.find((m) => m.title === n)?.labelAR ||
          n
        : n,
    txt = (n) => `<bdi>${esc(nm(n))}</bdi>`,
    mslug = (n) => monsters.find((x) => x.title === n)?.slug,
    bySlug = (s) => monsters.find((m) => m.slug === s),
    key = (x) => `${x.slug}:${x.rank}:${x.mode}`,
    plan = (m = selected, r = rank, z = mode) =>
      byKey.get(`${m.slug}:${m.full[r] ? r : 1}:${z}`),
    mainList = () => monsters.map((m) => plan(m, 1, 1)),
    box = (n) => data.box[n] || 0,
    bag = (n) => (data.pouch[n] || 0) + (data.ammo[n] || 0),
    jewelQty = (n) => (data.free[n] || 0) + (data.mounted[n] || 0),
    amount = (n) =>
      info[n]?.kind === "gem"
        ? jewelQty(n)
        : info[n]?.kind === "item"
          ? box(n) + bag(n)
          : owned[n] || 0,
    findText = (x) =>
      String(x ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u064b-\u065f\u0300-\u036f\u0640]/gu, "")
        .replace(/\u0649/g, arabic("__68a74b8169"))
        .replace(/\u0629/g, arabic("__517d335897"))
        .replace(/[^\p{L}\p{N}αβγ+]/gu, ""),
    isGem = (n) => info[n]?.kind === "gem",
    matches = (n, s) =>
      findText(
        [
          n,
          info[n]?.ar,
          T[n],
          monsters.find((m) => m.title === n)?.labelAR,
          ...(monsters.find((m) => m.title === n)?.aliases || []),
          ...keys(info[n]?.skills || {}).flatMap((t) => [
            t,
            data.skills[t]?.ar,
          ]),
        ].join(" "),
      ).includes(findText(s));
  const action = (k, v, label, c = "") =>
      `<button type="button" class="cBtn ${c}" data-camp="${k}" data-val="${esc(v)}">${label}</button>`,
    nav = (v, t, c = "") => action("page", v, t, c),
    item = (n, t = txt(n), c = "cLink") => action("item", n, t, c),
    photo = (n, cl = "") => {
      let url = data.images[data.art[n]];
      return url
        ? `<img class="cArt ${cl}" alt="" src="${url}">`
        : `<span aria-hidden="true" class="cSeal">${isGem(n) ? info[n].size : "◆"}</span>`;
    },
    small = (s) => `<span class="cHint">${s}</span>`,
    wide = (n, sub = "", end = "") =>
      item(
        n,
        photo(n) +
          `<span>${txt(n)}${small(sub)}</span>` +
          `<strong>${end}</strong>`,
        "cRow",
      ),
    heading = (s) => `<h3 class="cHead">${s}</h3>`,
    section = (t, h) => (h ? heading(t) + h : ""),
    note = (s) => `<p class="cNote">${s}</p>`,
    group = (h) => `<div class="cGroup">${h}</div>`,
    empty = () =>
      note(
        tr(arabic("no_matching_entries__7c0d370223"), "No matching entries."),
      ),
    pill = (t, c = "") => `<span class="cPill ${c}">${t}</span>`,
    jump = (p, t = "", cls = "") =>
      action("jump", key(p), t || esc(titleOf(bySlug(p.slug))), cls),
    safeURL = (u) => {
      try {
        let v = new URL(u);
        return v.protocol === "https:" && !v.username && !v.password
          ? esc(v.href)
          : "";
      } catch {
        return "";
      }
    },
    cite = (a) =>
      (a || [])
        .map((i) => {
          let u = safeURL(data.sources[i - 1]?.url);
          return u
            ? ` <a rel="noreferrer noopener" target="_blank" href="${u}">[${+i}]</a>`
            : "";
        })
        .join(""),
    fold = (t, h, o = false) =>
      `<details class="cFold" ${o ? "open" : ""}><summary>${t}</summary>${h}</details>`;
  const deficits = (x) =>
      entries(x.materials)
        .filter(([n, q]) => q > box(n))
        .map(([n, q]) => [n, q - box(n)]),
    gemNeed = (x) => entries(x.missing).filter(([n]) => isGem(n)),
    other = (x) => !!x.alternate && gemNeed(x).length === 1,
    grade = (x) =>
      !x || x.uncertain
        ? "check"
        : deficits(x).length
          ? "hunt"
          : gemNeed(x).length && !other(x)
            ? "gem"
            : x.steps.length
              ? "make"
              : other(x)
                ? "alt"
                : "ready",
    labels = ar
      ? {
          ready: arabic("label_0de65a2748"),
          alt: arabic("label_39d8fb68b9"),
          make: arabic("label_8a1777b730"),
          hunt: arabic("label_9d718987b4"),
          gem: arabic("label_6ceaf6eaab"),
          check: arabic("label_7b5d885422"),
        }
      : {
          ready: "Gear ready",
          alt: "Ready with swap",
          make: "Materials ready",
          hunt: "Hunt for parts",
          gem: "Need jewels",
          check: "Check sockets",
        },
    marks = {
      ready: "✓",
      alt: "≈",
      make: "◆",
      hunt: "!",
      gem: "!",
      check: "?",
    },
    isReady = (x) => ["ready", "alt"].includes(grade(x)),
    fit = (x) => count(x.fit.flat()),
    currentMatch = (x, i) => !x.gear[i] || data.current[pos[i]]?.n === x.gear[i],
    same = (x) => x.gear.every((n, i) => currentMatch(x, i)),
    itemLabel = (x) =>
      x.gear.map((n, i) => [n, i]).filter(([n, i]) => !currentMatch(x, i));
  function firstStep(x) {
    let h = deficits(x),
      g = gemNeed(x),
      sw = itemLabel(x);
    if (x.uncertain)
      return tr(
        arabic("check_upgraded_socket_sizes_497596f522"),
        "Check upgraded socket sizes",
      );
    if (h.length)
      return (
        `${txt(h[0][0])} <bdi dir="ltr">×${h[0][1]}</bdi>` +
        (h.length > 1 ? ` · ${units("+", h.length - 1)}` : "")
      );
    if (g.length && !other(x)) return `${txt(g[0][0])} ${units("×", g[0][1])}`;
    if (x.steps.length)
      return `${txt(x.steps[0].name)} · ${qty(x.cost)} ${tr(arabic("z_3db193e127"), "z")}`;
    if (other(x)) return `${txt(x.alternate.new)}`;
    if (sw.length)
      return tr(
        `${arabic("label_5cc6b71ae8")} ${sw.length} ${arabic("label_b666670810")}`,
        `Swap ${sw.length} equipment pieces`,
      );
    return tr(
      arabic("gear_matches_check_jewels_5f420c8ac4"),
      "Gear matches · check jewels",
    );
  }
  // A 0.3 snapshot predates these cards. Compute the additional plans locally from
  // the public recipe graph. Never change the stored snapshot or trust its recipes.
  function extendRoster(a) {
    if (a.builds.length !== 104) return;
    const extra = rosterDelta,
      stock = count(a.gear.map((y) => y.n)),
      get = (t, n) => t[n] || 0;
    if (a.builds.some((b) => extra.slugs.includes(b.slug))) return;
    const add = (t, n, q = 1) => (t[n] = get(t, n) + q);
    function calculate(m, r, z, v) {
      const gear = [...v.gs.weapon.map((w) => w.name), ...v.names],
        fit = [
          ...v.gs.weapon.map((w) => w.fit.map((t) => t[3])),
          ...v.names.map((_, i) =>
            v.gs.armor.filter((t) => t[0] === i).map((t) => t[3]),
          ),
        ];
      if (v.charm) {
        const c = v.charm + " Charm I";
        gear.push(extra.families[c].find((n) => stock[n]) || c);
        fit.push([]);
      }
      const spare = { ...stock },
        missing = {},
        need = count(fit.flat());
      for (const n of gear)
        if (spare[n]) spare[n]--;
        else add(missing, n);
      function paths(n) {
        const out = spare[n] ? [[n, []]] : [];
        for (const step of extra.edges[n]) {
          if (step.from) {
            for (const [base, steps] of paths(step.from))
              out.push([base, steps.concat(step)]);
          } else out.push(["", [step]]);
        }
        return out;
      }
      const options = Object.entries(missing).flatMap(([n, q]) =>
        Array.from({ length: q }, () => paths(n)),
      );
      let best = null,
        result = null;
      function visit(i, steps) {
        if (i < options.length) {
          for (const [base, path] of options[i]) {
            if (base && !spare[base]) continue;
            if (base) spare[base]--;
            visit(i + 1, steps.concat(path));
            if (base) spare[base]++;
          }
          return;
        }
        let cost = 0;
        const materials = {};
        for (const s of steps) {
          cost += s.cost;
          for (const [n, q] of entries(s.materials)) add(materials, n, q);
        }
        const lack = sum(
            entries(materials).map(([n, q]) => Math.max(0, q - get(a.box, n))),
          ),
          zshort = Math.max(0, cost - (a.profile?.zenny ?? cost)),
          score = [lack, zshort, cost, sum(vals(materials)), steps.length];
        if (best) {
          const k = score.findIndex((v, j) => v !== best[j]);
          if (k < 0 || score[k] > best[k]) return;
        }
        best = score;
        const notes = [];
        if (lack) notes.push(`${arabic("label_3714af393b")}: ${lack}.`);
        if (zshort)
          notes.push(
            `${arabic("label_755921c06f")} ${zshort} ${arabic("z_3db193e127")}.`,
          );
        result = {
          slug: m.slug,
          rank: r,
          mode: z,
          gear,
          fit,
          missing,
          materials,
          cost,
          steps,
          notes,
          uncertain: false,
          confirmedSlots: [],
        };
      }
      visit(0, []);
      if (!result) throw Error("incomplete recipes");
      for (const [n, q] of entries(need)) {
        const gap = q - get(a.free, n) - get(a.mounted, n);
        if (gap > 0) missing[n] = gap;
        a.gemPeak[n] = Math.max(get(a.gemPeak, n), q);
      }
      if (r && z)
        for (const [n, q] of entries(result.materials))
          a.peak[n] = Math.max(get(a.peak, n), q);
      const alt = "Focus/Blaze Jewel [3]",
        old = "Focus Jewel III [3]";
      if (
        missing[old] === 1 &&
        get(a.free, alt) + get(a.mounted, alt) > get(need, alt)
      )
        for (let j = 0; j < 2; j++)
          if (fit[j].includes(old) && weps[gear[j]].element === "Fire")
            result.alternate = {
              on: gear[j],
              old,
              new: alt,
              inPlace: a.gear.some((x) => x.n === gear[j] && x.g.includes(alt)),
            };
      return result;
    }
    for (const slug of extra.slugs) {
      const m = bySlug(slug);
      a.art[m.title] = a.images.push(m.icon) - 1;
      for (const r of [0, 1])
        if (m.full[r])
          for (const z of [0, 1])
            a.builds.push(
              calculate(m, r, z, z ? m.full[r] : m.full[r].starter),
            );
    }
  }

  function validate(a) {
    if (
      a?.profile &&
      (!Number.isInteger(a.profile.slot) ||
        a.profile.slot < 1 ||
        a.profile.slot > 3 ||
        typeof a.profile.name !== "string" ||
        a.profile.name.length > 128)
    )
      throw Error("format");
    const check = (v) => {
        if (!v) throw Error("invalid journal");
      },
      int = (n) => Number.isSafeInteger(n) && n >= 0;
    check(
      a &&
        typeof a.time === "string" &&
        Number.isFinite(Date.parse(a.time)) &&
        a.time.includes("T") &&
        Array.isArray(a.images) &&
        a.images.length < 5000 &&
        a.images.every(
          (u) =>
            typeof u === "string" &&
            /^data:image\/(avif|png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(u),
        ) &&
        Array.isArray(a.issues) &&
        !a.issues.length,
    );
    for (let k of [
      "gear",
      "current",
      "artian",
      "methods",
      "sources",
      "sets",
      "trades",
      "pets",
      "builds",
      "areas",
      "quests",
    ])
      check(Array.isArray(a[k]));
    for (let k of [
      "info",
      "skills",
      "mounted",
      "free",
      "pouch",
      "ammo",
      "box",
      "tickets",
      "formulas",
      "routes",
      "uses",
      "hunts",
      "bags",
      "harvest",
      "art",
      "main",
      "reserve",
      "types",
      "links",
    ])
      check(a[k] && typeof a[k] === "object");
    check(
      vals(a.art).every((z) => int(z) && z < a.images.length) &&
        a.gear.every((y) => Array.isArray(y.g)) &&
        a.hunts.BOSS.every((y) => int(y[1]) && int(y[2])),
    );
    check(
      a.current.length === 8 &&
        a.gear.length &&
        a.gear.length < 30000 &&
        a.hunts.BOSS &&
        int(a.play),
    );
    for (let k of ["mounted", "free", "pouch", "ammo", "box"])
      check(entries(a[k]).every(([n, q]) => a.info[n] && int(q)));
    let socketed = count(a.gear.flatMap((v) => v.g));
    check(
      unique([...keys(socketed), ...keys(a.mounted)]).every(
        (n) => socketed[n] === a.mounted[n],
      ),
    );
    check(
      a.gear.every(
        (x) =>
          int(x.i) &&
          a.info[x.n] &&
          Array.isArray(x.g) &&
          x.g.every((n) => !n || a.info[n]?.kind === "gem"),
      ) &&
        a.current.every(
          (x) => !x || a.gear.some((g) => g.i === x.i && g.n === x.n),
        ),
    );
    extendRoster(a);
    let snapshot = new Map(a.builds.map((x) => [key(x), x])),
      total = 0;
    for (const m of monsters)
      for (const r of [0, 1])
        if (m.full[r])
          for (const z of [0, 1]) {
            let v = z ? m.full[r] : m.full[r].starter,
              x = snapshot.get(`${m.slug}:${r}:${z}`),
              names = [...v.gs.weapon.map((w) => w.name), ...v.names],
              f = [
                ...v.gs.weapon.map((w) => w.fit.map((t) => t[3])),
                ...v.names.map((n, i) =>
                  v.gs.armor.filter((t) => t[0] === i).map((t) => t[3]),
                ),
              ];
            if (v.charm) f.push([]);
            check(
              x &&
                x.rank === r &&
                x.mode === z &&
                x.slug === m.slug &&
                x.gear.length === f.length &&
                names.every((n, i) => n === x.gear[i]) &&
                (!v.charm || x.gear[7]?.startsWith(v.charm + " Charm ")) &&
                JSON.stringify(f) === JSON.stringify(x.fit) &&
                x.gear.every((n) => a.info[n]) &&
                x.fit.flat().every((n) => !n || a.info[n]) &&
                int(x.cost) &&
                Array.isArray(x.steps) &&
                vals(x.materials).every(int) &&
                vals(x.missing).every(int),
            );
            total++;
          }
    check(snapshot.size === total && a.builds.length === total);
    return a;
  }
  function store(mode = "get", value) {
    return new Promise((resolve, reject) => {
      const op = indexedDB.open(storage, 1);
      op.onupgradeneeded = () => op.result.createObjectStore("cache");
      op.onerror = op.onblocked = () => reject(Error("storage"));
      op.onsuccess = () => {
        let db = op.result,
          t = db.transaction(
            "cache",
            mode === "get" ? "readonly" : "readwrite",
          ),
          s = t.objectStore("cache"),
          r =
            mode === "get"
              ? s.get("last")
              : mode === "put"
                ? s.put(value, "last")
                : s.delete("last");
        t.oncomplete = () => {
          db.close();
          resolve(r.result);
        };
        t.onerror = t.onabort = () => {
          db.close();
          reject(Error("storage"));
        };
      };
    });
  }
  function activate(a, initial = false) {
    a = fitting.snapshot(a);
    data = a;
    info = a?.info || {};
    byKey = new Map((a?.builds || []).map((x) => [key(x), x]));
    owned = count(a?.gear.map((x) => x.n) || []);
    attached = Object.create(null);
    for (let x of a?.gear || [])
      for (let n of x.g) if (n) (attached[n] ??= []).push(x);
    worn = new Set(a?.current.filter(Boolean).map((x) => x.i));
    hunt = Object.fromEntries((a?.hunts.BOSS || []).map((x) => [x[0], x]));
    pickFilter = "";
    focus = "";
    try {
      if (a) focus = localStorage.getItem(tabKey) || "";
    } catch {}
    if (!byKey.has(focus)) focus = "";
    if (D().open) D().close();
    let dest = selected;
    if (
      a &&
      initial &&
      (!startSlug || relay) &&
      !params.has("view") &&
      !params.has("rank") &&
      !params.has("mode")
    ) {
      let x = byKey.get(focus) || mainList().find(same);
      if (x) {
        dest = bySlug(x.slug);
        prefer = x.rank;
        mode = x.mode;
      }
    }
    show(dest, prefer);
    catalog();
    revealTile();
    bar();
    if (activeView === "prep") paint();
  }
  function readCamp(raw) {
    if (typeof raw !== "string" || raw.length > 28000000)
      throw Error("invalid size");
    return validate(
      JSON.parse(raw, (k, v) => {
        if (
          ["__proto__", "constructor", "prototype"].includes(k) ||
          /[<>\x00-\x1f]/.test(k)
        )
          throw Error("invalid key");
        if (typeof v === "string" && v.includes("<")) {
          v = v.replace(/<\/?BLS>/g, "");
          if (v.includes("<")) throw Error("invalid text");
        }
        return v;
      }),
    );
  }
  // Keep the public art library separate from the player's stored snapshot.
  // Use the original guide art in preference to cached category badges.
  async function withArtwork(a) {
    let catalog;
    try {
      catalog = await inventoryArtwork();
    } catch {
      // An interrupted download must not invalidate the user's journal.
      catalog = { art: {}, images: [] };
    }
    const positions = new Map(a.images.map((url, i) => [url, i]));
    const assign = (name, url) => {
      if (!positions.has(url)) positions.set(url, a.images.push(url) - 1);
      a.art[name] = positions.get(url);
    };
    fitting.artwork(assign);
    for (const [name, i] of Object.entries(catalog.art)) assign(name, catalog.images[i]);
    for (const [name, url] of Object.entries({ ...carryIcons, ...decorationIcons })) assign(name, url);
    for (const [name, row] of Object.entries({ ...armor, ...weps })) assign(name, row.art);
    for (const m of monsters) assign(m.title, m.icon);
    for (const name of Object.keys(a.info)) {
      const family = name.split(" Charm ")[0];
      if (family !== name && Object.hasOwn(charmIcons, family)) assign(name, charmIcons[family]);
    }
    return a;
  }
  async function connect(raw, initial = false) {
    let a = await withArtwork(readCamp(raw));
    if (data && Date.parse(a.time) < Date.parse(data.time))
      throw Error("older");
    temporary = false;
    try {
      await store("put", raw);
      if ((await store()) !== raw) throw Error("storage");
      channel?.postMessage("refresh");
    } catch {
      temporary = true;
    }
    linking = false;
    notice = "";
    activate(a, initial || !!relay);
  }
  function fail(e) {
    linking = false;
    notice =
      e.message === "older"
        ? tr(
            arabic("older_file_current_snapshot_kept__481dc97886"),
            "Older file. Current snapshot kept.",
          )
        : tr(
            arabic("could_not_link_choose_the_index_html_expor_a55e501120"),
            "Could not link. Choose the index.html exported by Hunter Journal, or reopen the app.",
          );
    bar();
    page("sync");
  }
  async function recover(initial) {
    let raw;
    try {
      raw = await store();
    } catch {
      return;
    }
    try {
      if (raw) activate(await withArtwork(readCamp(raw)), initial);
      else if (!initial) activate(null);
    } catch {
      notice = tr(
        arabic("update_the_journal_6ac5e5a421"),
        "Update the journal",
      );
      bar();
    }
  }
  async function init() {
    if (testing || guestView) return;
    if (desktop) wireDrops();
    let root = document.createElement("div");
    root.id = "campBar";
    document.querySelector("main>header").after(root);
    let dialog = document.createElement("dialog");
    dialog.id = "campDialog";
    dialog.setAttribute("aria-label", tr(arabic("camp_e49e9d8483"), "Camp"));
    document.body.append(dialog);
    for (const kind of ["dragover", "drop"])
      dialog.addEventListener(kind, (e) => {
        if (!$("#cManual") || !e.dataTransfer?.types.includes("Files")) return;
        e.preventDefault();
        const onTarget = !!e.target.closest("#cDrop");
        e.dataTransfer.dropEffect = onTarget ? "copy" : "none";
        if (kind === "drop" && onTarget)
          importFile(
            e.dataTransfer.files.length === 1 ? e.dataTransfer.files[0] : null,
          );
      });
    dialog.onclick = (e) => {
      if (e.target === dialog) {
        let r = dialog.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          dialog.close();
      }
    };
    document.addEventListener("click", click);
    document.addEventListener("change", change);
    document.addEventListener("input", search);
    if (channel) channel.onmessage = () => recover(false);
    bar();
    await recover(true);
  }
  const tabs = ar
    ? {
        find: arabic("label_41a3c0033a"),
        plan: arabic("label_c5c6ce328b"),
        worn: arabic("label_89e874fb5d"),
        gear: arabic("gear_f6e9c34115"),
        gem: arabic("jewels_1c5860a109"),
        stock: arabic("label_e9cb48e978"),
        tickets: arabic("label_30fc4a300f"),
        trade: arabic("label_028cd03532"),
        bag: arabic("label_03b995a6a7"),
        parts: arabic("label_df56378c30"),
        log: arabic("label_9dca2d96d1"),
        notes: arabic("label_f11812e7d9"),
        sync: arabic("label_28efc378e4"),
      }
    : {
        find: "Search",
        plan: "Hunt plan",
        worn: "Equipped",
        gear: "Gear",
        gem: "Jewels",
        stock: "Items",
        tickets: "Tickets",
        trade: "Trade",
        bag: "Pouch",
        parts: "Artian",
        log: "Records",
        notes: "Research",
        sync: "Sync",
      };
  function bar() {
    let el = $("#campBar");
    if (!el) return;
    let suffix = linking
      ? tr(arabic("linking__467895e02b"), "Linking…")
      : notice ||
        (!data
          ? tr(
              arabic("compare_builds_with_your_gear_on_this_devi_055444b23b"),
              "Compare builds with your gear · on this device only",
            )
          : tr(arabic("snapshot_184c0c5974"), "Snapshot") +
            ` <bdi>${esc(stamp())}</bdi>` +
            (temporary
              ? tr(arabic("_temporary_fbf56b6bc2"), " · Temporary")
              : ""));
    el.innerHTML = data
      ? `<div class="cDock">${nav("sync", "<i></i>" + suffix, "cTime")}${nav("worn", tr(arabic("my_gear_b7027a3f61"), "My gear"))}${nav("find", glyph("glass") + tr(arabic("search_all_27365d678e"), "Search all"))}${nav("tickets", tabs.tickets)}${nav("plan", tr(arabic("label_c5c6ce328b"), "Hunt plan") + " · " + tokenNumber(mainList().filter(isReady).length + "/" + monsters.length), "cPrime")}</div>`
      : `<div class="cDock cInvite">${nav("sync", tr(arabic("import_hunter_0f6339bfbf"), "Import hunter"), "cGuideHelp")}<span>${suffix}</span></div>`;
    let f = $("#campSelect");
    if (!data) {
      f?.remove();
      return;
    }
    if (!f) {
      f = document.createElement("select");
      f.id = "campSelect";
      f.setAttribute(
        "aria-label",
        tr(arabic("readiness_24b16b1b87"), "Readiness"),
      );
      $(".catalog-controls").after(f);
    }
    let all = monsters.map((m) => plan(m, prefer, mode));
    f.innerHTML = [
      ["", tr(arabic("all_builds_2bbd0dbeef"), "All builds")],
      [
        "now",
        tr(arabic("_ready_incl_swaps_ebcb442992"), "✓ Ready incl. swaps"),
      ],
      ["make", tr(arabic("_at_the_smithy_769c840139"), "◆ At the smithy")],
      [
        "rest",
        tr(arabic("_missing_or_check_53ab33fc31"), "! Missing or check"),
      ],
    ]
      .map(
        ([k, t]) =>
          `<option value="${k}">${t} · ${all.filter((x) => allows(x, k)).length}</option>`,
      )
      .join("");
    f.value = pickFilter;
  }
  function allows(x, k) {
    return (
      !k ||
      (k === "now"
        ? isReady(x)
        : k === "make"
          ? grade(x) === "make"
          : !isReady(x) && grade(x) !== "make")
    );
  }
  function permit(m) {
    return !data || allows(plan(m, prefer, mode), pickFilter);
  }
  function badge(t, m) {
    if (!data) return;
    let x = plan(m, prefer, mode),
      g = grade(x);
    t.dataset.ready = g;
    t.title += " · " + labels[g];
    t.setAttribute("aria-label", t.title);
    t.insertAdjacentHTML(
      "beforeend",
      `<i aria-hidden="true" class="cMark ${g}">${marks[g]}</i>`,
    );
  }
  const gStatus = (n, x) => {
    let q = fit(x)[n] || 0,
      f = data.free[n] || 0,
      m = data.mounted[n] || 0;
    return (
      (q > f + m
        ? pill(
            x.alternate?.old === n
              ? tr(arabic("swap_available_d3ee6267a7"), "Swap available")
              : tr(arabic("short__e853a94db6"), "Short ") + (q - f - m),
            "hunt",
          )
        : q > f
          ? pill(tr(arabic("move__430735f9d4"), "Move ") + (q - f), "make")
          : pill(tr(arabic("available_bc4f4501a2"), "Available"))) +
      ` ${tr(arabic("free_53cc73d6f7"), "Free")} ${f} · ${tr(arabic("set_8483cba38a"), "Set")} ${m}`
    );
  };
  function personal(m, v) {
    if (!data) return "";
    let x = plan(m),
      g = grade(x),
      r = hunt[m.title],
      c = pickup[m.slug] || "Mega Potion",
      pinned = focus === key(x);
    return `<div class="cStrip" data-phase="${g}">${action("compare", "", `<span><strong>${marks[g]} ${labels[g]}</strong> · ${firstStep(x)}</span><span>${tr(arabic("compare_a3fb23a1a0"), "Compare")} ${ar ? "←" : "→"}</span>`, "cGo")}${action("pin", key(x), pinned ? tr(arabic("_pinned_d579f56cb8"), "◆ Pinned") : tr(arabic("_pin_d83253de69"), "◇ Pin"), "cPin")}<div class="cMini">${action("drops", m.slug, tr(arabic("drops_7745c85775"), "Drops") + (r ? ` · ${tr(arabic("slain_60bbd5efaa"), "Slain")} ${r[1]} · ${tr(arabic("captured_8e0139b9b6"), "Captured")} ${r[2]}` : ""))}${item(c, txt(c) + ` · ${tr(arabic("carried_c3186d823d"), "Carried")} ${bag(c)} / ${tr(arabic("box_0e51050bbe"), "Box")} ${box(c)}`)}</div></div>`;
  }
  function inline(x, i) {
    let n = x.gear[i];
    return n
      ? item(
          n,
          (currentMatch(x, i)
            ? "✓ " + tr(arabic("equipped_94709ae1c0"), "Equipped")
            : owned[n]
              ? "✓ " + tr(arabic("owned_165a8e44cb"), "Owned")
              : tr(arabic("missing_51c718bbc9"), "Missing")) +
            (i === 7 ? " · " + txt(n) : ""),
          "cTag " + (owned[n] ? "" : "cWarn"),
        )
      : "";
  }
  let lastConfig = "";
  function decorate(m) {
    if (!data) return;
    let x = plan(m),
      cfg = prefer + ":" + mode + fitting.suffix();
    if (cfg !== lastConfig) {
      lastConfig = cfg;
      catalog();
      bar();
    }
    const add = (el, t) => el?.insertAdjacentHTML("beforeend", t);
    for(const el of card.querySelectorAll('.forge-gear [data-piece]'))
      add(el.querySelector('h4'), inline(x,+el.dataset.piece));
    for (let z of [0, 1]) {
      if(!x.gear[z])continue;
      add(card.querySelector("#sword" + z + " .gs-w-name>div"), inline(x, z));
      let wrap = card.querySelector(`[data-blade="${z}"] .bladeFace>span`);
      add(
        wrap,
        `<small class="cFlag">${currentMatch(x, z) ? tr(arabic("equipped_94709ae1c0"), "Equipped") : owned[x.gear[z]] ? tr(arabic("owned_165a8e44cb"), "Owned") : tr(arabic("missing_51c718bbc9"), "Missing")}</small>`,
      );
    }
    card
      .querySelectorAll(".kit-list .kit-piece")
      .forEach((el, i) => add(el.querySelector("div"), inline(x, i + 2)));
    add(card.querySelector(".kit-charm"), inline(x, 7));
    for (let [z, el] of [
      ...card.querySelectorAll("#sword0,#sword1,.gs-armor>.gs-armor-row"),
    ].entries())
      el.querySelectorAll("li.gs-jewel").forEach((row, i) => {
        let n = x.fit[z]?.[i];
        if (n) add(row, item(n, gStatus(n, x), "cTag"));
      });
    for (let el of card.querySelectorAll("[data-prep]")) {
      let n = el.dataset.prep,
        v = x.gear[7] && info[n]?.kind === "charm" ? x.gear[7] : n;
      add(
        el.closest("li"),
        isGem(v)
          ? item(v, gStatus(v, x), "cTag")
          : item(
              v,
              (v !== n ? txt(v) + " · " : "") +
                (owned[v]
                  ? tr(arabic("owned_8d8ddd2def"), "Owned")
                  : tr(arabic("missing_51c718bbc9"), "Missing")),
              "cTag " + (owned[v] ? "" : "cWarn"),
            ),
      );
    }
    let listing = card.querySelector(".loadlist");
    let desc = listing?.querySelector("p");
    if (desc)
      desc.append(
        " " +
          tr(
            arabic("ticks_are_manual_ownership_comes_from_the__7cfeb68258"),
            "Ticks are manual. Ownership comes from the saved snapshot.",
          ),
      );
    for (let row of card.querySelectorAll(
      '[data-field-panel="materials"] tbody tr',
    )) {
      let cell = row.querySelector("th"),
        n = keys(data.routes).find((n) => nm(n) === cell?.textContent.trim());
      if (n)
        add(
          cell,
          item(
            n,
            tr(arabic("owned__87d79e8a1c"), "Owned ") + amount(n),
            "cTag",
          ),
        );
    }
  }
  function paint() {
    if (!data) return;
    let el = $("#campPrep");
    if (el && !el.childElementCount) el.innerHTML = compare(plan());
  }
  function line(n, q) {
    let delta = q - box(n);
    return wide(
      n,
      tr(arabic("box__6746c8583a"), "Box ") +
        fmt(box(n)) +
        " · " +
        tr(arabic("need__c1a0b15f17"), "Need ") +
        fmt(q),
      delta > 0
        ? pill(tr(arabic("short__e853a94db6"), "Short ") + delta, "hunt")
        : pill("✓"),
    );
  }
  function gems(arr) {
    return group(
      arr
        .filter(Boolean)
        .map((n) => item(n, photo(n) + txt(n), "cChip"))
        .join(""),
    );
  }
  function alternative(x) {
    let a = x.alternate;
    if (
      !a &&
      x.gear.includes("Rathalos Firesword") &&
      x.fit[x.gear.indexOf("Rathalos Firesword")].includes(
        "Focus Jewel III [3]",
      ) &&
      data.gear.some(
        (y) =>
          y.n === "Rathalos Firesword" && y.g.includes("Focus/Blaze Jewel [3]"),
      ) &&
      !x.fit.flat().includes("Focus/Blaze Jewel [3]")
    )
      a = {
        on: "Rathalos Firesword",
        new: "Focus/Blaze Jewel [3]",
        old: "Focus Jewel III [3]",
        inPlace: true,
      };
    return a
      ? note(
          `${item(a.on)} · ${a.inPlace ? tr(arabic("keep_e16d9ac164"), "Keep") : tr(arabic("use_9c60d1378a"), "Use")} ${item(a.new)} ${tr(arabic("instead_of_83b35523b1"), "instead of")} ${item(a.old)}. ${tr(arabic("same_focus_3_plus_fire_attack_1_exact_name_5532178e87"), "Same Focus 3, plus Fire Attack 1. Exact names compared below.")}`,
        )
      : "";
  }
  function skillsOf(rows) {
    let levels = Object.create(null);
    for (let x of rows)
      if (x) {
        for (let set of [
          x.roll || info[x.n]?.skills,
          ...x.g.filter(Boolean).map((n) => info[n]?.skills),
        ])
          for (let [k, v] of entries(set || {}))
            levels[k] = (levels[k] || 0) + v;
      }
    for (let [k, v] of entries(levels)) {
      let s = data.skills[k],
        c = entries(s?.pieces || {});
      levels[k] = c.length
        ? Math.max(0, ...c.filter(([l, q]) => q <= v).map(([l]) => +l))
        : Math.min(v, Math.max(0, ...keys(s?.levels || {}).map(Number)) || v);
    }
    return levels;
  }
  const skillName = (k) => esc(gameAr ? data.skills[k]?.ar || N(k) : k);
  function skillDiff(x) {
    return fold(
      tr(forgeLocale.activeDelta,"Skill changes by active weapon"),
      [0, 1].filter(i=>x.gear[i])
        .map((i) => {
          let a = skillsOf([data.current[pos[i]], ...data.current.slice(1, 7)]),
            c = skillsOf(
              x.gear.map((n, k) => (k === 1 - i ? null : { n, g: x.fit[k] })),
            );
          return (
            heading(slots[i]) +
            unique([...keys(a), ...keys(c)])
              .filter((k) => (a[k] || 0) !== (c[k] || 0))
              .map(
                (k) =>
                  `<div class="cPair">${skillName(k)} ${stepValues(a[k] || 0, c[k] || 0)}</div>`,
              )
              .join("")
          );
        })
        .join("") +
        small(
          tr(
            arabic("original_jewels_and_completed_set_bonuses__a0c07f9e39"),
            "Original jewels and completed set bonuses, without combat effects.",
          ),
        ),
    );
  }
  function compare(x) {
    let deficitsHere = deficits(x),
      g = grade(x),
      missing = entries(x.missing).filter(([n]) => !isGem(n)),
      n = pickup[x.slug] || "Mega Potion";
    let h =
      `<div class="cPair"><strong>${pill(labels[g], g)} ${esc(titleOf(bySlug(x.slug)))}</strong><span>${qty(x.cost)} ${tr(arabic("z_3db193e127"), "z")}</span></div>` +
      small(
        `${rankName(x.rank)} · ${x.mode ? tr(arabic("after_gear_unlocks_4113f62dd1"), "Unlocked") : tr(arabic("first_hunt_dcd7c63fc7"), "First hunt")} · <bdi>${esc(stamp())}</bdi>`,
      ) +
      alternative(x);
    if (
      x.gear[1] === "High Lagia Blade" &&
      data.current[7]?.n === x.gear[1] &&
      data.current[7].g.includes("Stream/Focus Jewel [3]") &&
      data.free["Bolt/Focus Jewel [3]"]
    )
      h += note(
        `${item(x.gear[1])}: ${tr(arabic("quick_alternative_keep_focus_and_swap_wate_26b75202ed"), "Quick alternative: keep Focus and swap water for thunder.")} ${item("Bolt/Focus Jewel [3]")} ${tr(arabic("instead_of_83b35523b1"), "in place of")} ${item("Stream/Focus Jewel [3]")}. ${tr(arabic("this_is_an_alternative_to_the_exact_setup__6a2a4a3c47"), "This is an alternative to the exact setup below.")}`,
      );
    if (x.uncertain)
      h += note(
        tr(
          arabic("verify_upgraded_sockets_or_incomplete_reci_215fcafcc7"),
          "Verify upgraded sockets or incomplete recipes at the smithy.",
        ),
      );
    if (deficitsHere.length)
      h += section(
        tr(arabic("gather_first_f3fef826fe"), "Gather first"),
        deficitsHere
          .map(([n, q]) => line(n, x.materials[n]) + source(n, true))
          .join(""),
      );
    if (x.steps.length)
      h += section(
        tr(arabic("smithy_order_1d25ce415f"), "Smithy order"),
        x.steps
          .map((s, i) =>
            fold(
              `${i + 1} · ${txt(s.name)} · ${qty(s.cost)} ${tr(arabic("z_3db193e127"), "z")}`,
              (s.from
                ? tr(arabic("consumes__b91a8669af"), "Consumes ") + item(s.from)
                : "") +
                entries(s.materials)
                  .map(([n, q]) => line(n, q))
                  .join("") +
                item(
                  s.name,
                  tr(arabic("item_details_d30c2e0911"), "Item details"),
                ),
            ),
          )
          .join("") +
          fold(
            tr(
              arabic("combined_requirements_e077566c2e"),
              "Combined requirements",
            ),
            entries(x.materials)
              .map(([n, q]) => line(n, q))
              .join(""),
          ) +
          small(
            tr(
              arabic("box_only_check_funds_and_recipe_unlocks__b8be3e7337"),
              "Box only. Check funds and recipe unlocks.",
            ),
          ),
      );
    let differences = x.gear
      .map((n, i) => {
        if (!n) return "";
        let a = data.current[pos[i]],
          same = a?.n === n,
          c = same ? a : data.gear.find((y) => y.n === n),
          left = (c?.g || []).filter(Boolean),
          put = x.fit[i].filter((z) => {
            if (!z) return false;
            let p = left.indexOf(z);
            if (p < 0) return true;
            left.splice(p, 1);
            return false;
          });
        return (
          wide(
            n,
            slots[i] +
              " · " +
              (same
                ? tr(arabic("equipped_94709ae1c0"), "Equipped")
                : tr(arabic("replaces__c22ed595db"), "Replaces ") +
                  (a ? txt(a.n) : "—")),
            owned[n]
              ? pill("✓")
              : pill(tr(arabic("missing_c9b3b03a07"), "Missing"), "hunt"),
          ) +
          (left.length
            ? small(tr(arabic("remove_143ee740ef"), "Remove")) + gems(left)
            : "") +
          (put.length
            ? small(tr(arabic("use_9c60d1378a"), "Insert")) + gems(put)
            : "")
        );
      })
      .join("");
    h +=
      heading(
        tr(arabic("equipped_recommended_71141da4c8"), "Equipped → recommended"),
      ) +
      differences +
      skillDiff(x);
    h += section(
      tr(forgeLocale.currentJewels,"Jewels in this loadout"),
      entries(fit(x))
        .sort(
          ([n], [m]) =>
            Number((data.free[n] || 0) >= fit(x)[n]) -
            Number((data.free[m] || 0) >= fit(x)[m]),
        )
        .map(([n, q]) =>
          wide(
            n,
            gStatus(n, x) +
              (q > (data.free[n] || 0)
                ? small(
                    tr(arabic("socketed_on__81ebe155f8"), "Socketed on: ") +
                      unique((attached[n] || []).map((v) => v.n))
                        .map(txt)
                        .join(" · "),
                  )
                : ""),
            units("×", q),
          ),
        )
        .join(""),
    );
    return (
      h +
      heading(tr(arabic("before_departure_d4665f8684"), "Before departure")) +
      wide(
        n,
        tr(arabic("pouch__ab641545bb"), "Pouch ") +
          bag(n) +
          " · " +
          tr(arabic("box__6746c8583a"), "Box ") +
          box(n),
        tr(arabic("details_bb75fc3984"), "Details"),
      ) +
      group(
        nav("bag", tabs.bag) +
          nav("plan", tabs.plan) +
          action(
            "drops",
            x.slug,
            tr(arabic("drops_7745c85775"), "Monster drops"),
          ),
      ) +
      small(
        tr(
          arabic("for_duplicate_gear_check_the_instance_befo_76c6ebde23"),
          "For duplicate gear, check the instance before transferring jewels.",
        ),
      )
    );
  }
  const routeLabels = {
    "target-reward": arabic("target_reward_a5f9278609"),
    "broken-part": arabic("break_6180727864"),
    "broken-fragment": arabic("label_7ba0ffd368"),
    carve: arabic("label_bc8bf30e8f"),
    "carve-crystallized": arabic("label_df0f68f512"),
    "carve-rotten": arabic("label_25903c88e7"),
    "carve-rotten-severed": arabic("label_8d77de6136"),
    "carve-severed": arabic("label_4e97adb208"),
    "wound-destroyed": arabic("wound_destroyed_ef76d30a02"),
    "tempered-wound-destroyed": arabic("label_146ca4d90c"),
  };
  function source(n, short = false) {
    let routes = (data.routes[n] || []).filter(
      (x, i, rows) =>
        rows.findIndex((y) => JSON.stringify(y) === JSON.stringify(x)) === i,
    );
    return routes
      .slice(0, short ? 2 : routes.length)
      .map(([m, r, k, p, c, q]) => {
        let slug = mslug(m),
          z = r === "high" ? 1 : 0,
          part = ar
            ? p
            : p === arabic("label_da1f84b9e0")
              ? "Left wing"
              : p === arabic("label_2bb69257ce")
                ? "Right wing"
                : /[\u0600-\u06ff]/.test(p)
                  ? ""
                  : p;
        let target = bySlug(slug),
          name = target?.full[z]
            ? action(
                "hunt",
                `${slug}:${z}:1`,
                txt(m) + " " + (ar ? "←" : "→"),
                "cLink",
              )
            : txt(m);
        return `<div class="cPair"><span>${name} · ${rankName(z)}${small([ar ? routeLabels[k] : k.replaceAll("-", " "), esc(part), k === "target-reward" && +c === 100 ? tr(arabic("specific_table_only_not_every_hunt_2c5d57a19d"), "Specific table only, not every hunt") : ""].filter(Boolean).join(" · "))}</span><bdi dir="ltr">${+c}% × ${+q}</bdi></div>`;
      })
      .join("");
  }
  function buildRow(x) {
    let m = bySlug(x.slug),
      g = grade(x);
    return jump(
      x,
      img(m.icon, "cArt") +
        `<span>${esc(titleOf(m))} ${focus === key(x) ? "◆" : ""}${small(firstStep(x))}</span>${pill(labels[g], g)}`,
      "cRow",
    );
  }
  function dropPage(s) {
    let m = bySlug(s);
    if (!m) return "";
    let r = m.full[rank] ? rank : 1;
    let names = keys(data.routes)
      .filter((n) =>
        data.routes[n].some(
          (x) => x[0] === m.title && x[1] === (r ? "high" : "low"),
        ),
      )
      .sort(
        (a, b) => (data.peak[b] || 0) - (data.peak[a] || 0) || box(b) - box(a),
      );
    return (
      heading(`${esc(titleOf(m))} · ${rankName(r)}`) +
      small(
        tr(
          arabic("box_count_shown_open_any_material_for_drop_8672be29ca"),
          "Box count shown. Open any material for drops and uses.",
        ),
      ) +
      (names
        .map((n) =>
          wide(
            n,
            (data.peak[n]
              ? tr(arabic("build_demand__4f13b906f7"), "Build demand: ") +
                data.peak[n] +
                " · "
              : "") +
              tr(arabic("recipes__b51d5b3b74"), "Recipes: ") +
              (data.uses[n]?.length || 0),
            qty(box(n)),
          ),
        )
        .join("") || empty()) +
      cite([6, 13])
    );
  }
  const skillList = (s) =>
    group(
      entries(s || {})
        .map(([k, q]) => action("skill", k, skillName(k) + " " + qty(q)))
        .join(""),
    );
  const noteTitle = (x) =>
    ar ? x.title : english.methods[x.title]?.[0] || x.title;
  function research(x, name) {
    const en = name
        ? english.tickets[name]
        : english.methods[x.title]?.slice(1),
      useAr = ar || !Array.isArray(en),
      fields = useAr ? [x.where, x.when, x.how, x.keep] : en,
      labels = useAr
        ? [
            arabic("label_de3c8f45ed"),
            arabic("label_b23da011a7"),
            arabic("label_905db3269b"),
            arabic("label_195b676dfe"),
          ]
        : ["Where", "When", "Use", "Tip"];
    return (
      `<div lang="${useAr ? "ar" : "en"}" dir="${useAr ? "rtl" : "ltr"}">` +
      fields
        .map(
          (v, i) => `<p><strong>${labels[i]} · </strong>${numericProse(v)}</p>`,
        )
        .join("") +
      `</div>` +
      cite(x.sources)
    );
  }
  function deals(list) {
    return list
      .map(
        ([vendor, n, q, m, r, l]) =>
          `<div class="cTrade"><bdi>${esc(vendor)}</bdi> · ${tr(arabic("limit_821917d016"), "Limit")} ${+l}<div>${item(n)} ${units("×", +q)} ${pill(tr(arabic("box__381440c099"), "Box ") + box(n), box(n) < q ? "hunt" : "ready")} ${ar ? "←" : "→"} ${item(m)} ${units("×", +r)}</div></div>`,
      )
      .join("");
  }
  function recipe(n) {
    return (data.formulas[n] || [])
      .map(
        (f) =>
          heading(
            (f.prev
              ? tr(arabic("upgrade_5748d60566"), "Upgrade")
              : tr(arabic("entry_6b0fd3aeaf3d"), "Forge")) +
              " · " +
              fmt(f.cost) +
              tr(arabic("z_f95e0955e3"), "z"),
          ) +
          (f.prev
            ? small(
                tr(arabic("consumes__285007339f"), "Consumes ") + item(f.prev),
              )
            : "") +
          entries(f.mat)
            .map(([k, q]) => line(k, q))
            .join(""),
      )
      .join("");
  }
  function detail(n) {
    let t = info[n] || {},
      kind = t.kind,
      ent = data.tickets[n],
      q = amount(n),
      eq = data.gear.filter((x) => x.n === n),
      v = t.kind === "item",
      limit = +t.limit,
      g = isGem(n),
      sameHunt = mslug(n),
      location = sameHunt && hunt[n],
      h = `<div class="cHero">${photo(n, "cBig")}<div><strong>${txt(n)}</strong>${small(esc(gameAr ? n : t.kind?.replaceAll("-", " ") || ""))}${t.rarity ? small(tr(arabic("rarity__586eb95961"), "Rarity ") + Number(t.rarity)) : ""}</div></div>`;
    if (v || g || eq.length)
      h += note(
        g
          ? `${tr(arabic("free_b441393e06"), "Free")} ${qty(data.free[n] || 0)} · ${tr(arabic("set_8483cba38a"), "Socketed")} ${qty(data.mounted[n] || 0)} · ${tr(arabic("total_baed6e9999"), "Total")} ${qty(q)}`
          : v
            ? `${tr(arabic("label_e9cb48e978"), "Box")} ${qty(box(n))} · ${tr(arabic("carried_15d2285c06"), "Carried")} ${within(bag(n), limit)}`
            : tr(arabic("box__381440c099"), "Owned ") + qty(q),
      );
    if (ent) h += research(ent, n);
    else {
      const desc = ar ? t.desc : english.desc[n];
      if (typeof desc === "string") h += `<p>${numericProse(desc)}</p>`;
    }
    if (location)
      h += group(
        jump(
          plan(bySlug(sameHunt)),
          tr(arabic("monster_card_dcdbb43214"), "Monster card"),
        ) + action("drops", sameHunt, tr(arabic("drops_7745c85775"), "Drops")),
      );
    if (t.attack || t.defense)
      h += small(
        (t.attack
          ? tr(arabic("base_attack__064e6a4c7f"), "Base attack ")
          : tr(arabic("base_defense__30c5e30ed1"), "Base defense ")) +
          qty(t.attack ? fitting.attack.value(n, t.attack) : t.defense),
      );
    if (t.slots?.length)
      h += small(
        tr(arabic("base_sockets__215ff04724"), "Base sockets ") +
          sockets(t.slots),
      );
    if (t.upgrade)
      h += small(
        tr(arabic("upgraded__7f6def813f"), "Upgraded ") +
          sockets(t.upgrade) +
          cite([t.upgradeSource]),
      );
    h += skillList(t.skills);
    if (g)
      h +=
        small(
          tr(arabic("jewel_size__b1b74983b2"), "Jewel size ") +
            Number(t.size) +
            " · " +
            (t.forType === "weapon"
              ? tr(arabic("weapon_feaae99f23"), "Weapon")
              : tr(arabic("armor_6139039cdf"), "Armor")),
        ) +
        section(
          tr(arabic("socketed_on_61d4eeb55e"), "Socketed on"),
          unique((attached[n] || []).map((x) => x.i))
            .map((i) => {
              let y = data.gear.find((z) => z.i === i);
              return wide(
                y.n,
                units("#", i + 1) +
                  (worn.has(i)
                    ? " · " + tr(arabic("equipped_94709ae1c0"), "Equipped")
                    : ""),
                units("×", y.g.filter((z) => z === n).length),
              );
            })
            .join(""),
        );
    if (eq.length)
      h += eq
        .map(
          (x) =>
            `<div class="cPair"><span>${units("#", +x.i + 1)} · ${worn.has(x.i) ? tr(arabic("equipped_94709ae1c0"), "Equipped") : tr(arabic("box_0e51050bbe"), "Box")} ${esc(x.element || "")}</span>${x.grind ? tr(arabic("reinforced__de118b728d"), "Reinforced ") + qty(x.grind) : ""}</div>` +
            skillList(x.roll) +
            gems(x.g),
        )
        .join("");
    if (["Silver Egg", "Golden Egg", "Steel Egg"].includes(n) && box(n))
      h += note(
        tr(arabic("box_sale_value__d29339c350"), "Box sale value: ") +
          qty(box(n) * t.value) +
          tr(arabic("z_f95e0955e3"), "z"),
      );
    if (n === "Ancient Wyvern Coin" && box(n) >= 30)
      h += note(
        tr(
          arabic("if_gawdygog_offers_a_gold_melding_ticket_f_78f12afc8e"),
          "If Gawdygog offers a Gold Melding Ticket for 30, remaining: ",
        ) + qty(box(n) - 30),
      );
    let relevant = data.builds
      .filter(
        (x) =>
          x.gear.includes(n) ||
          x.fit.some((row) => row.includes(n)) ||
          x.materials[n] ||
          x.alternate?.new === n,
      )
      .sort((a, b) => b.rank - a.rank || b.mode - a.mode);
    if (relevant.length)
      h += fold(
        tr(arabic("used_against_f1ac01d0a0"), "Used against") +
          " · " +
          unique(relevant.map((x) => x.slug)).length,
        group(
          relevant
            .map((x) =>
              jump(
                x,
                esc(titleOf(bySlug(x.slug))) +
                  " · " +
                  rankName(x.rank) +
                  " · " +
                  (x.mode
                    ? tr(arabic("specialist_d58ec0f525"), "Specialist")
                    : tr(arabic("first_bef66b8cfe"), "First")) +
                  (x.materials[n]
                    ? " " + units("×", Number(x.materials[n]))
                    : ""),
              ),
            )
            .join(""),
        ),
        relevant.length <= 6,
      );
    if (data.routes[n])
      h +=
        heading(tr(arabic("where_to_hunt_2459ce3014"), "Where to hunt")) +
        source(n) +
        small(
          tr(
            arabic("separate_reward_tables_do_not_add_rates__843d2bd7c6"),
            "Separate reward tables. Do not add rates.",
          ) + cite([6, 13]),
        );
    h += recipe(n);
    for (let [out, req] of t.recipes || []) {
      let amounts = count(req),
        capacity =
          Math.min(
            ...entries(amounts).map(([k, q]) => Math.floor(box(k) / q)),
          ) * out;
      h += section(
        tr(arabic("combine_4cb9aa1f7a"), "Combine") +
          " " +
          units("×", Number(out)),
        entries(amounts)
          .map(([k, q]) => line(k, q))
          .join("") +
          small(
            tr(arabic("potential_output__527562c897"), "Potential output ") +
              qty(capacity),
          ),
      );
    }
    let uses = data.uses[n] || [];
    if (uses.length) {
      let armor = unique(
        uses.map((v) => v[0]).filter((t) => armorKinds.includes(info[t]?.kind)),
      );
      if (armor.length)
        h += note(
          tr(
            arabic("armor_already_owned__e869856e67"),
            "Armor already owned ",
          ) + within(armor.filter((t) => owned[t]).length, armor.length),
        );
      h += fold(
        tr(arabic("used_to_make_6613f39434"), "Used to make") +
          " · " +
          uses.length,
        uses
          .map(([t, q, a]) =>
            wide(
              t,
              `${tr(arabic("cost_76c0a359c6"), "Cost")} ${units("×", +q)} · ${ar ? esc(a) : a.startsWith(arabic("combine_4cb9aa1f7a")) ? "Combine" : a === arabic("upgrade_5748d60566") ? "Upgrade" : "Forge"}`,
              amount(t) ? pill("✓ " + qty(amount(t))) : "",
            ),
          )
          .join(""),
        uses.length < 9,
      );
    }
    let offers = data.trades.filter((r) => r[1] === n || r[3] === n);
    if (offers.length)
      h += fold(
        tr(
          arabic("check_nata_rotating_offers_99011504b4"),
          "Check Nata · rotating offers",
        ),
        deals(offers),
        true,
      );
    for (let v of data.methods)
      if (v.match.some((t) => n.toLowerCase().includes(t.toLowerCase())))
        h += fold(esc(noteTitle(v)), research(v));
    const link = safeURL(data.links[n]);
    return (
      h +
      `<p>${link ? ext(link, tr(arabic("item_source_8959968bd6"), "Item source")) : ""} ${cite([1, 2, 3, 4, 8])}</p>`
    );
  }
  function itinerary() {
    let all = mainList(),
      pinned = byKey.get(focus) || plan(),
      ranked = all.filter((x) => !x.uncertain),
      direct = ranked.filter(
        (x) =>
          x.steps.length &&
          x.steps.every(
            (s) => !s.from && armorKinds.includes(info[s.name]?.kind),
          ),
      ),
      ready = ranked.filter(isReady),
      map = new Map(),
      stock = { ...data.box },
      total = {},
      budget = 0,
      crafted = new Set();
    for (let x of direct)
      for (let s of x.steps) {
        if (!map.has(s.name)) map.set(s.name, { s, xs: [] });
        map.get(s.name).xs.push(x);
      }
    let list = [...map.values()].sort(
      (a, b) => b.xs.length - a.xs.length || a.s.cost - b.s.cost,
    );
    for (let { s } of list) {
      for (let [n, q] of entries(s.materials)) total[n] = (total[n] || 0) + q;
      if (entries(s.materials).every(([n, q]) => stock[n] >= q)) {
        crafted.add(s.name);
        budget += s.cost;
        for (let [n, q] of entries(s.materials)) stock[n] -= q;
      }
    }
    let more = direct.filter(
        (x) =>
          x.steps.every((s) => crafted.has(s.name)) &&
          (!gemNeed(x).length || other(x)),
      ),
      remaining = all.filter((x) => !ready.includes(x) && !more.includes(x)),
      short = entries(total).filter(([n, q]) => box(n) < q),
      swaps = all.filter(other);
    return (
      heading(
        focus
          ? tr(arabic("pinned_target_e530fe341f"), "Pinned target")
          : tr(arabic("current_hunt_88b9a791db"), "Current hunt"),
      ) +
      buildRow(pinned) +
      heading(
        tr(
          arabic("all_high_rank_specialist_builds_8523910bdc"),
          "All high-rank specialist builds",
        ),
      ) +
      `<div class="cTrack" aria-hidden="true"><i style="width:${(100 * ready.length) / all.length}%"></i><i style="width:${(100 * more.length) / all.length}%"></i></div>` +
      group(
        [
          tr(arabic("ready_incl_swaps_57086b1da5"), "Ready incl. swaps"),
          tr(arabic("added_by_forging_2eaa437215"), "Added by forging"),
          tr(arabic("remaining_c45e9ffe51"), "Remaining"),
        ]
          .map((v, i) =>
            pill(
              qty([ready, more, remaining][i].length) + " " + v,
              ["ready", "make", "hunt"][i],
            ),
          )
          .join(""),
      ) +
      note(
        `${tr(arabic("at_gemma_s_smithy_f8fad521ff"), "At Gemma’s smithy")} · ${qty(crafted.size)} ${tr(arabic("of_4d7d679f7b"), "of")} ${qty(list.length)} · ${qty(budget)} ${tr(arabic("z_3db193e127"), "z")}. ${tr(arabic("shared_armor_counted_once_materials_deduct_98ef491a42"), "Shared armor counted once, materials deducted in sequence. Check funds and unlocks.")}`,
      ) +
      short.map(([n, q]) => line(n, q) + source(n, true)).join("") +
      list
        .map(({ s, xs }) =>
          fold(
            `${crafted.has(s.name) ? "✓" : "!"} ${txt(s.name)} · ${qty(s.cost)} ${tr(arabic("z_3db193e127"), "z")} · ${tr(arabic("for_ab57b8ac3e"), "For")} ${xs.length}`,
            group(xs.map((x) => jump(x)).join("")) +
              recipe(s.name) +
              item(s.name, tr(arabic("details_bb75fc3984"), "Details")),
          ),
        )
        .join("") +
      (list.length
        ? fold(
            tr(
              arabic("all_direct_armor_materials_24dbbb29d4"),
              "All direct armor materials",
            ) +
              " · " +
              qty(sum(list.map((v) => v.s.cost))) +
              " " +
              tr(arabic("z_3db193e127"), "z"),
            entries(total)
              .map(([n, q]) => line(n, q))
              .join(""),
          )
        : "") +
      (swaps.length
        ? section(
            tr(
              arabic("use_a_compatible_jewel_b3ba2cb3de"),
              "Use a compatible jewel",
            ),
            alternative(swaps[0]) + group(swaps.map((x) => jump(x)).join("")),
          )
        : "") +
      small(
        tr(
          arabic("direct_armor_only_jewels_reused_between_hu_97d4b74050"),
          "Direct armor only, jewels reused between hunts. Select a monster for weapon and charm paths.",
        ),
      ) +
      section(
        tr(arabic("outstanding_3a9f2a470e"), "Outstanding"),
        remaining.map(buildRow).join(""),
      ) +
      fold(
        tr(arabic("added_by_forging_2eaa437215"), "After crafting") +
          " · " +
          more.length,
        more.map(buildRow).join(""),
      ) +
      fold(
        tr(arabic("ready_5373821368"), "Ready") + " · " + ready.length,
        ready.map(buildRow).join(""),
      ) +
      heading(tr(arabic("before_spending_80a5bac8c1"), "Before spending")) +
      supplies() +
      group(
        nav("trade", tabs.trade) +
          nav("tickets", tabs.tickets) +
          nav("parts", tabs.parts) +
          nav("notes", tabs.notes),
      )
    );
  }
  function supplies() {
    let eggs = ["Silver Egg", "Golden Egg", "Steel Egg"].filter((n) => box(n)),
      cash = sum(eggs.map((n) => box(n) * info[n].value)),
      harv = sum(vals(data.harvest).flatMap(vals));
    return (
      note(
        tr(
          arabic("at_helpers_not_yet_in_box__a6bef3dbe6"),
          "At helpers, not yet in box: ",
        ) +
          qty(harv) +
          " · " +
          nav(
            "trade",
            tr(arabic("visit_nata_4128640a36"), "Visit Nata"),
            "cLink",
          ),
      ) +
      (cash
        ? note(
            tr(
              arabic("optional_sale_eggs_worth__c7135c4f47"),
              "Optional sale eggs worth ",
            ) +
              qty(cash) +
              tr(arabic("z__e15b9cfd25"), "z · ") +
              eggs.map((n) => item(n)).join(" "),
          )
        : "") +
      ["Ancient Wyvern Coin", "Necklace Ticket", "Wudwud Likey-like"]
        .filter((n) => box(n))
        .map((n) =>
          wide(
            n,
            (data.uses[n] || [])
              .filter(
                ([t, q, k]) => k === arabic("armor_6139039cdf") && !owned[t],
              )
              .map(
                ([t, q]) =>
                  `${txt(t)} · ${tr(arabic("short__e853a94db6"), "Short ")}${Math.max(0, q - box(n))}`,
              )
              .join(" · ") ||
              tr(
                arabic("check_before_spending_9e74b4b670"),
                "Check before spending",
              ),
            qty(box(n)),
          ),
        )
        .join("")
    );
  }
  const cats = ar
    ? {
        all: arabic("all_65f276da33"),
        high: arabic("label_19e60a94ba"),
        need: arabic("label_30ba9e2db4"),
        gun: arabic("label_b3c476b5b8"),
        gs: arabic("great_sword_b652912b29"),
        armor: arabic("label_3cb0021883"),
        charm: arabic("label_b8b26afbd9"),
        on: arabic("set_8483cba38a"),
        loose: arabic("label_5584df076d"),
        sell: arabic("label_7765cf2cad"),
        avail: arabic("label_6dd7850a9b"),
        roll: arabic("label_4508601bc1"),
        ready: arabic("weapon_feaae99f23"),
        def: arabic("armor_6139039cdf"),
        trade: arabic("label_262bfd0fe6"),
        mix: arabic("label_7c632e7e6b"),
      }
    : {
        all: "All",
        high: "100+",
        need: "Build demand",
        gun: "Weapons",
        gs: "Great Sword",
        armor: "Armor",
        charm: "Charms",
        on: "Socketed",
        loose: "Free copies",
        sell: "Sale eggs",
        avail: "Affordable",
        roll: "Rolled charms",
        ready: "Weapon",
        def: "Armor",
        trade: "Tradable",
        mix: "Mixable",
      };
  function browse(k) {
    let filters =
      {
        gear: ["gs", "gun", "armor", "charm", "roll"],
        stock: ["high", "need", "mix", "trade", "sell"],
        gem: ["on", "loose", "need", "ready", "def"],
        trade: ["avail"],
        parts: ["8", "7", "6"],
      }[k] || [];
    return `<div class="cSearch"><input type="search" id="campQuery" value="${esc(current.q)}" placeholder="${tr(arabic("search_in_either_language_fc5454f738"), "Search in either language")}" aria-label="${tr(arabic("search_5ad14359cb"), "Search")}">${filters.length ? `<select id="campCat" aria-label="${tr(arabic("classification_3a7c87ed01"), "Filter")}">${["all", ...filters].map((v) => `<option value="${v}" ${current.filter === v ? "selected" : ""}>${cats[v] || v}</option>`).join("")}</select>` : ""}</div><div id="cResults"></div>`;
  }
  function results() {
    let el = $("#cResults");
    if (!el || !current) return;
    let { k, filter: f, q } = current,
      rows = [],
      draw,
      used = 0;
    if (k === "find") {
      const all = unique([
          ...monsters.map((m) => m.title),
          ...keys(data.box),
          ...keys(data.pouch),
          ...keys(data.ammo),
          ...keys(owned),
          ...keys(data.free),
          ...keys(data.mounted),
          ...keys(info),
        ]),
        s = findText(q);
      if (!s) {
        el.innerHTML =
          heading(tr(arabic("this_hunt_502c408e25"), "This hunt")) +
          buildRow(plan()) +
          group(
            [...plan().gear.filter(Boolean), pickup[selected.slug] || "Mega Potion"]
              .map((n) => item(n, photo(n) + txt(n), "cChip"))
              .join(""),
          ) +
          heading(
            tr(
              arabic("search_across_all_categories_491b681834"),
              "Search across all categories",
            ),
          ) +
          group(
            ["gear", "gem", "stock", "tickets", "parts", "bag", "log"]
              .map((n) => nav(n, tabs[n]))
              .join(""),
          );
        return;
      }
      const exact = (n) =>
          [
            n,
            info[n]?.ar,
            T[n],
            monsters.find((m) => m.title === n)?.labelAR,
          ].some((t) => findText(t) === s)
            ? 100
            : [
                  n,
                  info[n]?.ar,
                  T[n],
                  monsters.find((m) => m.title === n)?.labelAR,
                ].some((t) => findText(t).startsWith(s))
              ? 40
              : 0,
        score = (n) => exact(n) + (amount(n) ? 10 : 0) + (mslug(n) ? 20 : 0);
      rows = all.filter(
        (n) =>
          matches(n, q) ||
          (data.tickets[n] &&
            findText(vals(data.tickets[n]).join(" ")).includes(s)),
      );
      rows.sort((a, b) => score(b) - score(a));
      draw = (n) => {
        let s = mslug(n),
          t = info[n];
        return s
          ? buildRow(plan(bySlug(s)))
          : wide(
              n,
              data.tickets[n]
                ? tabs.tickets
                : skillSummary(t) ||
                    (t?.kind === "item" ? tabs.stock : tabs.gear),
              amount(n)
                ? qty(amount(n))
                : t?.kind && t.kind !== "item"
                  ? pill(tr(arabic("inspect_1058b047c2"), "Inspect"), "make")
                  : "—",
            );
      };
    } else if (k === "parts") {
      rows = data.artian.filter(
        (a) =>
          (f === "all" || +f === a[0]) &&
          findText(a.join(" ")).includes(findText(q)),
      );
      used = sum(rows.map((r) => r[7]));
      draw = (a) =>
        `<div class="cPair"><span>${esc(a[gameAr ? 2 : 1])} · ${+a[0]}${small(esc(a[gameAr ? 4 : 3]) + " · " + esc(a[gameAr ? 6 : 5]))}</span>${qty(a[7])}</div>`;
    } else if (k === "trade") {
      rows = data.trades.filter(
        ([t, n, v, m]) =>
          !(f === "avail" && box(n) < v) &&
          (matches(n, q) || matches(m, q) || findText(t).includes(findText(q))),
      );
      draw = (a) => deals([a]);
    } else {
      let stock = unique([
        ...keys(data.box),
        ...keys(data.pouch),
        ...keys(data.ammo),
      ]);
      rows = (
        k === "gear"
          ? keys(owned)
          : k === "gem"
            ? unique([...keys(data.free), ...keys(data.mounted)])
            : k === "tickets"
              ? keys(data.tickets).filter(amount)
              : stock
      ).filter((n) => {
        let r = info[n],
          kind = r?.kind,
          roll = data.gear.filter((x) => x.n === n && x.roll),
          test =
            matches(n, q) ||
            roll.some((x) =>
              keys(x.roll).some((z) =>
                findText(z + " " + data.skills[z]?.ar).includes(findText(q)),
              ),
            ) ||
            (k === "tickets" &&
              findText(vals(data.tickets[n]).join(" ")).includes(findText(q)));
        return (
          test &&
          (f === "all" ||
            {
              high: box(n) >= 100,
              need: k === "gem" ? data.gemPeak[n] : data.peak[n],
              gs: kind === "great-sword",
              gun: r?.attack || kind === "kinsect",
              armor: armorKinds.includes(kind),
              charm: kind === "charm",
              roll: roll.length,
              on: data.mounted[n],
              loose: data.free[n],
              ready: r?.forType === "weapon",
              def: r?.forType === "armor",
              sell: ["Silver Egg", "Golden Egg", "Steel Egg"].includes(n),
              mix: r?.recipes?.length,
              trade: data.trades.some((x) => x[1] === n),
            }[f])
        );
      });
      rows.sort((a, b) =>
        k === "gear"
          ? +(info[b].kind === "great-sword") -
              +(info[a].kind === "great-sword") || nm(a).localeCompare(nm(b))
          : amount(b) - amount(a),
      );
      used = sum(rows.map(amount));
      draw = (n) => {
        let hint =
          k === "gear"
            ? skillSummary(info[n]) ||
              tr(
                arabic("inspect_copies_and_jewels_3f61f98aa6"),
                "Inspect copies and jewels",
              )
            : k === "gem"
              ? `${tr(arabic("free_53cc73d6f7"), "Free")} ${data.free[n] || 0} · ${tr(arabic("set_8483cba38a"), "Socketed")} ${data.mounted[n] || 0}`
              : k === "tickets" && ar
                ? esc(data.tickets[n].where)
                : `${tr(arabic("box_e8c39755d5"), "Box")} ${box(n)} · ${tr(arabic("carried_15d2285c06"), "Carried")} ${bag(n)} · ${tr(arabic("recipes_f722cdbd46"), "Recipes")} ${(data.uses[n] || []).length}`;
        return wide(n, hint, qty(amount(n)));
      };
    }
    el.innerHTML =
      small(
        tr(arabic("results__9290f8749d"), "Results ") +
          qty(rows.length) +
          (used
            ? " · " +
              tr(arabic("quantity__c1225f75b6"), "Quantity ") +
              qty(used)
            : ""),
      ) +
      (rows.slice(0, current.limit).map(draw).join("") || empty()) +
      (rows.length > current.limit
        ? action(
            "more",
            "",
            tr(arabic("show_more_dbcc30d597"), "Show more"),
            "cMore",
          )
        : "");
  }
  const skillSummary = (t) =>
    entries(t?.skills || {})
      .map(([k, v]) => skillName(k) + " " + qty(v))
      .join(" · ");
  function loadout(list) {
    return pos
      .map((k, i) => {
        let v = list[k];
        return v
          ? wide(
              v.n,
              slots[i] + " · " + units("#", +v.i + 1),
              v.roll ? skillSummary({ skills: v.roll }) : "",
            ) + gems(v.g)
          : "";
      })
      .join("");
  }
  function workshop() {
    let rows = {},
      all = data.artian;
    for (let [r, k, ka, e, ea, b, ba, q] of all) {
      if (r !== 8 || !["Broken Blade", "Crushed Tube"].includes(k)) continue;
      let z = (rows[e] ??= { n: gameAr ? ea : e, a: 0, b: 0, aa: 0, ba: 0 }),
        t = k === "Broken Blade" ? "a" : "b";
      z[t] += q;
      if (b === "Attack Infusion") z[t + "a"] += q;
    }
    return (
      heading(
        tr(
          arabic("rarity_8_artian_great_swords_7ad397623b"),
          "Rarity 8 Artian Great Swords",
        ),
      ) +
      small(
        tr(
          arabic("two_blades_and_one_tube_same_property_pote_e598c6a5e0"),
          "Two blades and one tube, same property. Potential sets, not reinforcement rolls.",
        ),
      ) +
      vals(rows)
        .sort((a, b) => Math.min(b.aa / 2, b.ba) - Math.min(a.aa / 2, a.ba))
        .map(
          (x) =>
            `<div class="cPair"><span>${esc(x.n)} ${small(`${qty(x.a)} ${tr(arabic("blades_afe0253ce9"), "blades")} · ${qty(x.b)} ${tr(arabic("tubes_5a901bd390"), "tubes")}`)}</span><span>${qty(Math.min(Math.floor(x.a / 2), x.b))} ${tr(arabic("sets_d013065850"), "sets")}${small(tr(arabic("all_attack__6f9196886e"), "All attack ") + qty(Math.min(Math.floor(x.aa / 2), x.ba)))}</span></div>`,
        )
        .join("") +
      cite([20, 21]) +
      group(nav("notes", tabs.notes)) +
      heading(tr(arabic("all_parts_e2ccd285f7"), "All parts")) +
      browse("parts")
    );
  }
  function pouch() {
    let render = (map) =>
      entries(map)
        .map(([n, q]) =>
          wide(
            n,
            tr(arabic("box__6746c8583a"), "Box ") + box(n),
            within(q, Number(info[n]?.limit)),
          ),
        )
        .join("");
    let great = [0, 7].every(
      (i) => info[data.current[i]?.n]?.kind === "great-sword",
    );
    let excess = ["Bomberry", "Slashberry"].filter((n) => bag(n));
    let fill = unique([
      pickup[selected.slug] || "Mega Potion",
      "Mega Potion",
      "Max Potion",
      "Nulberry",
      "Ration",
    ]).filter((n) => box(n) > 0 && info[n].limit > bag(n));
    return (
      heading(tr(arabic("before_departure_d4665f8684"), "Before departure")) +
      (great && excess.length
        ? note(
            tr(
              arabic("with_two_swords_return_ammo_materials_to_t_8f1732e4fa"),
              "With two swords, return ammo materials to the box: ",
            ) + excess.map((n) => item(n)).join(" · "),
          )
        : "") +
      fill
        .map((n) =>
          wide(
            n,
            tr(arabic("top_up_from_stock_9dfd8cf227"), "Top up from stock"),
            units("+", Math.min(box(n), info[n].limit - bag(n))),
          ),
        )
        .join("") +
      heading(
        tr(
          arabic("carried_out_of_capacity_1cd8ca17fc"),
          "Carried out of capacity",
        ),
      ) +
      render(data.pouch) +
      fold(tr(arabic("ammo_c15cbb48b2"), "Ammo"), render(data.ammo)) +
      entries(data.bags)
        .map(([i, v]) =>
          fold(
            tr(arabic("pouch_preset__259d262085"), "Pouch preset ") + Number(i),
            render(v),
          ),
        )
        .join("") +
      fold(
        tr(
          arabic("three_refills_crafting_d6abcd0dbb"),
          "Three refills · crafting",
        ),
        [
          "Mega Potion",
          "Max Potion",
          "Herbal Medicine",
          "Lifepowder",
          "Dust of Life",
          "Tranq Bomb",
          "Shock Trap",
          "Flash Pod",
        ]
          .map((n) =>
            wide(
              n,
              tr(arabic("target__1553a28a70"), "Target ") +
                info[n].limit * 3 +
                " · " +
                tr(arabic("owned__87d79e8a1c"), "Box ") +
                box(n),
              box(n) >= 3 * info[n].limit
                ? pill("✓")
                : pill(units("+", 3 * info[n].limit - box(n)), "make"),
            ),
          )
          .join(""),
      )
    );
  }
  function records() {
    const table = (a) =>
      a
        .map(
          ([n, v]) =>
            `<div class="cPair"><span>${esc(ar ? n : english.records[n] || n)}</span>${qty(v)}</div>`,
        )
        .join("");
    // Keep source order. The grid starts at the reading edge; isolate each number, never the pair.
    const counts = (kind, labels, a, b) =>
      `<span class="cCounts ${kind}" dir="${ar ? "rtl" : "ltr"}">${[a, b].map((value, i) => `<span><span>${labels[i]}</span>${qty(value)}</span>`).join("")}</span>`;
    const bossLabels = ar
        ? [arabic("slain_60bbd5efaa"), arabic("captured_8e0139b9b6")]
        : ["Slain", "Captured"],
      weaponLabels = ar
        ? [arabic("label_b0010a7718"), arabic("label_26f55a95b0")]
        : ["Primary", "Reserve"];
    const pair = (a, b) =>
      `<span class="cRecordPair" dir="${ar ? "rtl" : "ltr"}"><bdi>${+a}</bdi> / <bdi>${+b}</bdi></span>`;
    return (
      note(
        `${qty(Math.floor(data.play / 3600))} ${tr(arabic("hours_44c3abfb77"), "hours")} · ${qty(sum(data.quests.map((v) => v[1])))} ${tr(arabic("quests_9cf58fb8e6"), "quests")}`,
      ) +
      fold(
        tr(
          arabic("quest_types_and_locations_89fa90be68"),
          "Quest types and locations",
        ),
        table(data.quests) + table(data.areas),
      ) +
      fold(
        tr(arabic("weapon_usage_5e336db55f"), "Weapon usage"),
        keys(data.main)
          .map(
            (n) =>
              `<div class="cPair"><bdi>${esc(gameAr ? data.types[n] : n)}</bdi>${counts("weapon", weaponLabels, data.main[n], data.reserve[n])}</div>`,
          )
          .join(""),
      ) +
      heading(tr(arabic("large_monsters_db64d0a8b3"), "Large monsters")) +
      data.hunts.BOSS.map(([n, slain, captured, m, z]) => {
        const s = mslug(n),
          end = counts("boss", bossLabels, slain, captured);
        return s
          ? jump(
              plan(bySlug(s)),
              photo(n) +
                `<span>${txt(n)}${small(tr(arabic("size_indices__b2b9174066"), "Size indices ") + pair(m, z))}</span>` +
                end,
              "cRow",
            )
          : `<div class="cPair">${txt(n)} ${end}</div>`;
      }).join("") +
      ["SMALL", "ANIMAL", "FISH"]
        .map((k, i) =>
          fold(
            (ar
              ? [
                  arabic("label_585ee0c274"),
                  arabic("label_5e514f41af"),
                  arabic("label_6c47371c7c"),
                ]
              : ["Small", "Endemic", "Fish"])[i],
            data.hunts[k]
              .map(
                ([n, v, m, z]) =>
                  `<div class="cPair"><span>${txt(n)}${k === "FISH" ? small(tr(arabic("raw_size_weight__33df500e67"), "Raw size / weight ") + pair(m, z)) : ""}</span>${qty(v)}</div>`,
              )
              .join(""),
          ),
        )
        .join("")
    );
  }
  let busy = false;
  const srcName = () =>
    data?.profile
      ? tr(
          arabic("wilds_json_file_modified_0cb80d2cea"),
          "Wilds JSON · File modified",
        )
      : localStorage.getItem("hj-origin") === "export"
        ? tr(arabic("in_game_export_a9e51cc36e"), "In-game export")
        : tr(arabic("local_journal_7950442a71"), "Local journal");
  const msg = {
    missing: tr(
      arabic("file_not_found_scan_again__8a0beca1f9"),
      "File not found. Scan again.",
    ),
    multiple: tr(
      arabic("select_a_journal_below__d68b2bb817"),
      "Select a journal below.",
    ),
    format: tr(
      arabic("incomplete_or_unsupported_file_your_previo_255e8c7680"),
      "Incomplete or unsupported file. Your previous journal is unchanged.",
    ),
    older: tr(
      arabic("older_export_your_current_journal_was_kept_4ad151a1da"),
      "Older export. Your current journal was kept.",
    ),
    exists: tr(
      arabic("exporter_already_exists__4e2a76f598"),
      "Exporter already exists.",
    ),
    busy: tr(arabic("reading_journal__c4d8aaccde"), "Reading journal…"),
    size: tr(
      arabic("file_exceeds_the_journal_size_limit__979f01452f"),
      "File exceeds the journal size limit.",
    ),
    changed: tr(
      arabic("file_changed_scan_again__896a00115a"),
      "File changed. Scan again.",
    ),
    folderError: tr(
      arabic("could_not_open_the_folder__5e6d898488"),
      "Could not open the folder.",
    ),
    copyError: tr(
      arabic("could_not_copy_exporter_check_folder_permi_bbd127e920"),
      "Could not copy exporter. Check folder permissions.",
    ),
  };
  const scanLabel = tr(arabic("scan_again_7338dc20ff"), "Scan again");
  function deskCard(r) {
    const kinds = {
      journal: tr(arabic("local_journal_7950442a71"), "Local journal"),
      export: tr(arabic("game_export_7ce0f81511"), "Game export"),
      downloads: tr(arabic("downloads_83fcc51a28"), "Downloads"),
      desktop: tr(arabic("desktop_a43d1d5cdf"), "Desktop"),
      documents: tr(arabic("documents_9d66d0084b"), "Documents"),
    };
    const n = r.sources.length;
    const choices = r.sources
      .map(({ kind, id, mtime, file }, i) => {
        const date = new Date(mtime).toLocaleString(
          ar ? "ar-QA-u-nu-latn" : "en-GB",
          { dateStyle: "medium", timeStyle: "short" },
        );
        return `<div class="hjSource"><div><strong>${kinds[kind]}</strong>${file === "data001Slot.json" ? ' · <bdi dir="ltr">data001Slot.json</bdi>' : ""}${small(tr(arabic("modified__5980964e44"), "Modified: ") + `<bdi>${esc(date)}</bdi>`)}</div>${action("desktop", id, data ? tr(arabic("refresh_from_this_copy_e0bb1d26ff"), "Refresh from this copy") : tr(arabic("import_my_journal_8039ebec39"), "Import my journal"), i ? "" : "cPrime")}</div>`;
      })
      .join("");
    const game = r.game
      ? tr(arabic("steam_game_found_ee71edede1"), "Steam game found")
      : tr(
          arabic("game_not_found_in_steam_libraries_98e0342d8e"),
          "Game not found in Steam libraries",
        );
    const explain = !r.game
      ? tr(
          arabic("explore_the_guide_without_the_game_or_impo_e84bbabcdc"),
          "Explore the guide without the game, or import an existing journal below.",
        )
      : r.ready
        ? tr(
            arabic("at_camp_open_reframework_and_select_b325211edc"),
            "At camp, open REFramework and select",
          ) +
          ' <bdi dir="ltr">Script Generated UI → Hunter Journal → Export current hunter</bdi>. ' +
          tr(
            arabic("then_select_scan_again_here__1baa841866"),
            "Then select Scan again here.",
          )
        : r.canPrepare
          ? tr(
              arabic("reframework_folder_found_if_you_use_it_clo_7d2a12ba24"),
              "REFramework folder found. If you use it, close the game and add the experimental exporter. No manual copying needed.",
            )
          : r.framework
            ? tr(
                arabic("could_not_identify_a_single_exporter_locat_52d44bd7b2"),
                "Could not identify a single exporter location. Nothing was changed.",
              )
            : tr(
                arabic("reframework_not_detected_you_need_an_exist_10f5605cf1"),
                "REFramework not detected. You need an existing export to import a hunter without it. Steam saves are not supported directly.",
              );
    const setup =
      heading(game) +
      `<p>${explain}</p>` +
      (r.canPrepare
        ? group(
            action(
              "desktop",
              "prepare",
              tr(arabic("add_exporter_5d2bad8b1f"), "Add exporter"),
              "cPrime",
            ),
          )
        : "") +
      (r.canOpen
        ? group(
            action(
              "desktop",
              "folder",
              tr(arabic("open_game_folder_d962cb74ec"), "Open game folder"),
            ),
          )
        : "");
    const drop = `<button type="button" id="hjDrop" data-camp="desktop" data-val="manual"><strong>${tr(arabic("choose_a_file_or_drop_it_here_d07607eda4"), "Choose a file or drop it here")}</strong><bdi dir="ltr">data001Slot.json</bdi>${small(tr(arabic("wilds_json_export_no_game_add_on_needed_7a0d068168"), "Wilds JSON export · No game add-on needed"))}</button>`;
    return (
      drop +
      (n
        ? heading(
            n === 1
              ? tr(
                  arabic("journal_found_on_this_device_33b8d057ba"),
                  "Journal found on this device",
                )
              : tr(arabic("choose_a_journal_f8abad725d"), "Choose a journal"),
          ) + choices
        : heading(
            tr(
              arabic("no_journal_export_found_f081e8bf4e"),
              "No journal export found",
            ),
          ) +
          fold(
            tr(
              arabic("game_and_export_setup_6f799ba5fd"),
              "Game and export setup",
            ),
            setup,
          ) +
          group(
            action(
              "close",
              "",
              tr(
                arabic("browse_without_linking_70bae224a8"),
                "Browse without linking",
              ),
              "cPrime",
            ),
          )) +
      group(action("desktop", "inspect", scanLabel)) +
      (n && r.game
        ? fold(
            tr(
              arabic("game_and_export_setup_6f799ba5fd"),
              "Game and export setup",
            ),
            setup,
          )
        : "") +
      small(
        tr(
          arabic("also_accepts_hunterjournal_json_and_previo_7d1d3ad537"),
          "Also accepts HunterJournal.json and previously exported index.html journals.",
        ),
      ) +
      small(
        tr(
          arabic("local_import_only_no_uploads_or_changes_to_3b9b8e0842"),
          "Local import only. No uploads or changes to game saves.",
        ),
      ) +
      (r.fresh
        ? note(
            tr(
              arabic("new_user_test_closing_the_app_clears_this__5f59e3cae3"),
              "New user test · Closing the app clears this session’s imports and settings.",
            ),
          )
        : "")
    );
  }
  function sync() {
    if (!desktop)
      return `<section class="cSetup">${heading(tr(arabic("optional_hunter_journal_fb84fa9faa"), "Optional hunter journal"))}${note(tr(arabic("open_a_previous_html_journal_on_this_devic_3d11df1961"), "Open a previous HTML journal on this device. For Wilds JSON exports use the desktop app. Do not share private files."))}<a class="cBtn" href="https://github.com/balnaimi/Huntwright/releases/latest" target="_blank" rel="noopener noreferrer">${tr(arabic("get_the_desktop_app_b7342d545a"), "Get the desktop app")}</a>${notice ? note(esc(notice)) : ""}<div id="cManual"><label id="cDrop" class="cBtn cPrime">${tr(arabic("open_legacy_journal_05ab0d0362"), "Open legacy journal")}<input id="campFile" type="file" accept=".html"></label></div>${data ? group(action("forget", "", tr(arabic("forget_local_copy_7c6e14fb46"), "Forget local copy"), "cWarn")) : ""}</section>`;
    const source = data
      ? note(
          srcName() +
            " · " +
            `<bdi dir="ltr">${esc(stamp())}</bdi>` +
            " · " +
            qty(data.gear.length) +
            " " +
            tr(arabic("gear_pieces_b818c09060"), "gear pieces"),
        )
      : "";
    queueMicrotask(() => {
      if (document.querySelector("#deskSources")) bring("inspect", true);
    });
    return (
      `<section class="cSetup">${source}<div role="status" id="deskNotice" aria-live="polite"></div><div id="deskSources" aria-live="polite">${tr(arabic("looking_for_your_journal__8a4790a2a2"), "Looking for your journal…")}</div>` +
      (data
        ? group(
            action(
              "forget",
              "",
              tr(arabic("forget_app_copy_a13237140c"), "Forget app copy"),
              "cWarn",
            ),
          )
        : "") +
      "</section>"
    );
  }
  function hunterSummary() {
    const h = data?.profile;
    if (!h) return "";
    const bits = [
      [h.zenny, tr(arabic("z_3db193e127"), "Zenny")],
      [h.points, tr(arabic("points_fae4c46756"), "Points")],
      [h.vouchers, tr(arabic("lucky_vouchers_db3d95e42b"), "Lucky Vouchers")],
    ];
    return `<div class="hjProfile"><strong><bdi>${esc(h.name)}</bdi> · ${tr(arabic("slot_a68ee399c2"), "Slot")} ${qty(h.slot)}</strong>${bits
      .filter(([n]) => Number.isSafeInteger(n) && n >= 0)
      .map(([n, label]) => `<span>${label} ${qty(n)}</span>`)
      .join("")}</div>`;
  }
  function wireDrops() {
    const clear = () =>
      document.querySelector("#hjDrop")?.classList.remove("isOver");
    document.addEventListener("dragover", (e) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      document.querySelector("#hjDrop")?.classList.add("isOver");
    });
    document.addEventListener("dragleave", (e) => {
      if (!e.relatedTarget) clear();
    });
    document.addEventListener(
      "drop",
      (e) => {
        if (!e.dataTransfer?.types.includes("Files")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        clear();
        if (busy) return;
        const files = e.dataTransfer.files;
        const f = files.length === 1 ? files[0] : null;
        if (!document.querySelector("#deskNotice") || !D().open)
          page("sync", "", true);
        if (!f || !/\.(json|html)$/i.test(f.name)) {
          document.querySelector("#deskNotice").textContent = tr(
            arabic("drop_one_json_or_html_export__63834781bb"),
            "Drop one JSON or HTML export.",
          );
          return;
        }
        bring("selected", false, f);
      },
      true,
    );
  }
  async function bring(action, initial = false, file = null) {
    const scanning = action === "inspect";
    const panel = document.getElementById("deskSources");
    if (busy) {
      if (scanning && panel)
        setTimeout(() => {
          if (panel.isConnected && D().open && !panel.querySelector("#hjDrop"))
            bring("inspect", true);
        }, 200);
      return;
    }
    busy = true;
    const status = (text) => {
      const el = document.getElementById("deskNotice");
      if (el) el.textContent = text;
    };
    if (!initial)
      status(
        scanning
          ? tr(
              arabic("checking_known_folders__2fa5a26827"),
              "Checking known folders…",
            )
          : action.startsWith("pick:") ||
              action === "selected" ||
              action === "manual"
            ? msg.busy
            : "",
      );
    try {
      let r = file
        ? await journalHost.selected(file, lang)
        : await journalHost.run(action, lang);
      if (r.status === "cancel" || r.status === "opened") {
        status("");
        return;
      }
      if (r.status === "prepared") r = await journalHost.run("inspect", lang);
      if (r.status === "scan") {
        if (panel?.isConnected) {
          panel.innerHTML = deskCard(r);
          if (!initial) status("");
        }
        return;
      }
      if (r.status !== "ok") {
        if (!initial || scanning) status(msg[r.status] || msg.format);
        return;
      }
      if (r.kind === "ree" && data?.profile) {
        const incoming = JSON.parse(r.body).profile;
        if (
          (data.profile.name !== incoming.name ||
            data.profile.slot !== incoming.slot) &&
          !confirm(
            tr(
              arabic("different_hunter_replace_the_current_journ_c536cc4048"),
              "Different hunter. Replace the current journal?",
            ),
          )
        ) {
          status("");
          return;
        }
      }
      if (
        initial &&
        data &&
        Date.parse(readCamp(r.body).time) <= Date.parse(data.time)
      )
        return;
      await connect(r.body, initial);
      localStorage.setItem("hj-origin", r.kind);
      localStorage.removeItem("hj-forgot");
      bar();
      if (!initial) page("worn", "", true);
    } catch (e) {
      if (!initial) status(msg[e.message] || msg.format);
    } finally {
      busy = false;
    }
  }
  async function copyKit(el) {
    const rows = pos.map((p, i) => {
      const v = data.current[p];
      return (
        slots[i] +
        ": " +
        (v ? [nm(v.n), ...v.g.filter(Boolean).map(nm)].join(" · ") : "—")
      );
    });
    const copy = desktop
      ? (s) => journalHost.copy(s)
      : async (s) => {
          try {
            await navigator.clipboard.writeText(s);
            return true;
          } catch {
            return false;
          }
        };
    const ok = await copy(
      ["Huntwright · Monster Hunter Wilds", ...rows].join("\n"),
    );
    el.textContent = ok
      ? tr(arabic("_gear_copied_d97eca088d"), "✓ Gear copied")
      : tr(arabic("copy_failed_3901960c18"), "Copy failed");
  }
  async function probe(raw) {
    await connect(raw, true);
    page("worn", "", true);
    const report = {
      gear: data.gear.length,
      links: !!document.querySelector(".cStrip"),
      builds: data.builds.length,
      log: data.hunts.BOSS.length,
      slot: !!document.querySelector('#cBody [data-camp="sharekit"]'),
    };
    const catalog = await inventoryArtwork();
    report.art = Object.keys(catalog.art).length;
    report.guideArt = [...Object.keys(weps), ...Object.keys(armor), ...Object.keys(decorationIcons)]
      .every(name => data.images[data.art[name]] === (weps[name]?.art || armor[name]?.art || decorationIcons[name]));
    if (!report.links || !report.slot || !report.guideArt || !report.art) throw Error("Gear view");
    if(!data.builds.every(x=>!x.gear[1] && x.fit[1].length===0 && !Object.hasOwn(x.missing,"null"))) throw Error("Single-weapon inventory");
    report.specialized=data.builds.length;
    const single=plan();
    if(!compare(single) || !card.querySelector('.forge-gear [data-piece="0"] .cTag'))throw Error('Single-weapon details');
    card.querySelector('[data-style="focus"]').click();
    for (const [index, kind] of ["hammer", "bow"].entries()) {
      const hand = card.querySelector(`[data-hand="${index}"]`);
      hand.value = kind;
      hand.dispatchEvent(new Event("change"));
    }
    report.focused = data.builds.filter(x=>x.style==="focus").length;
    if(report.focused!==report.builds)throw Error("Focused inventory");
    card.querySelector('[data-style="balanced"]').click();
    const objective=card.querySelector('[data-goal]');
    objective.value='owned';objective.dispatchEvent(new Event('change'));
    report.owned=data.builds.filter(x=>x.goal==='owned' && !Object.keys(x.missing).length && x.cost===0).length;
    if(data.builds.some(x=>x.goal==='owned' && (x.cost || Object.keys(x.missing).length)))throw Error('Owned plan requires missing gear');
    const reset=card.querySelector('[data-goal]');reset.value='general';reset.dispatchEvent(new Event('change'));
    report.paired = data.builds.filter(x => info[x.gear[0]].kind === "hammer" && info[x.gear[1]].kind === "bow").length;
    if (report.paired !== report.builds || !card.querySelector(".forge-gear")) throw Error("Pair comparison");
    return report;
  }
  function body(k, v) {
    if (k === "sync" || !data) return sync();
    if (k === "item") return detail(v);
    if (k === "skill") {
      let s = ar ? data.skills[v] : english.skill[v];
      return (
        heading(skillName(v)) +
        (s?.desc
          ? `<p>${numericProse(s?.desc)}</p>` +
            entries(s?.levels || {})
              .map(([k, t]) => note(`${+k} · ${numericProse(t)}`))
              .join("")
          : "") +
        section(
          tr(arabic("from_inventory_f543e13a42"), "From inventory"),
          keys(info)
            .filter((n) => amount(n) && info[n].skills?.[v])
            .map((n) => wide(n, skillSummary(info[n]), qty(amount(n))))
            .join(""),
        )
      );
    }
    if (k === "drops") return dropPage(v);
    if (k === "plan") return itinerary();
    if (k === "compare") return compare(plan());
    if (k === "log") return records();
    if (k === "bag") return pouch();
    if (k === "parts") return workshop();
    if (k === "trade")
      return (
        heading(
          tr(
            arabic("collect_via_nata_first_e85b32f2fa"),
            "Collect via Nata first",
          ),
        ) +
        small(
          tr(
            arabic("uncollected_stock_is_separate_offers_rotat_a19aeead06"),
            "Uncollected stock is separate. Offers rotate.",
          ) + cite([18, 19, 30, 31]),
        ) +
        entries(data.harvest)
          .map(([t, a]) =>
            fold(
              esc(ar ? t : english.records[t] || t) + " · " + fmt(sum(vals(a))),
              entries(a)
                .map(([n, q]) => wide(n, "", qty(q)))
                .join(""),
            ),
          )
          .join("") +
        heading(tr(arabic("exchange_offers_4fb4f8e67b"), "Exchange offers")) +
        browse(k)
      );
    if (k === "worn") {
      let match = mainList().find(same);
      return (
        (match
          ? heading(tr(arabic("gear_matches_f1d34cefc7"), "Gear matches")) +
            buildRow(match)
          : "") +
        nav(
          "compare",
          tr(
            arabic("compare_to_current_target_143c76fe58"),
            "Compare to current target",
          ),
          "cPrime",
        ) +
        hunterSummary() +
        action(
          "sharekit",
          "",
          tr(arabic("copy_gear_to_share_17bbd6652a"), "Copy gear to share"),
          "cBtn",
        ) +
        loadout(data.current) +
        heading(tr(arabic("saved_loadouts_09b3acec65"), "Saved loadouts")) +
        data.sets
          .map(([i, a]) =>
            fold(
              `${+i + 1} · ${a[0] ? txt(a[0].n) : "—"} / ${a[7] ? txt(a[7].n) : "—"}`,
              loadout(a),
            ),
          )
          .join("") +
        fold(
          tr(
            arabic("palico_armor_by_series_id_a15b92bad9"),
            "Palico · armor by series ID",
          ),
          data.pets
            .map(
              ([i, c, n, r, on]) =>
                `<div class="cPair">${esc(ar ? r : n)} ${on ? "✓" : ""}</div>`,
            )
            .join(""),
        )
      );
    }
    if (k === "notes")
      return (
        small(
          tr(
            arabic("snapshot_counts_catalog_recipes_no_wallet__e22b4021d3"),
            "Snapshot counts, catalog recipes. No wallet, rank or live event assumptions.",
          ),
        ) +
        data.methods
          .map((x) =>
            fold(
              esc(noteTitle(x)),
              research(x) +
                unique(
                  keys(data.box).filter((n) =>
                    x.match.some((s) =>
                      n.toLowerCase().includes(s.toLowerCase()),
                    ),
                  ),
                )
                  .map((n) => wide(n, "", qty(box(n))))
                  .join(""),
            ),
          )
          .join("") +
        fold(
          tr(arabic("source_index_2f9e716b56"), "Source index"),
          data.sources
            .map((x) =>
              safeURL(x.url)
                ? `<p>${ext(safeURL(x.url), `[${+x.id}] ${x.title || x.url}`)}</p>`
                : "",
            )
            .join(""),
        )
      );
    return (
      (k === "stock"
        ? fold(
            tr(
              arabic("what_to_do_with_extras_faafa138b2"),
              "What to do with extras",
            ),
            supplies() + nav("notes", tabs.notes),
          )
        : "") +
      (k === "gear"
        ? group(nav("worn", tabs.worn) + nav("parts", tabs.parts))
        : k === "gem"
          ? small(
              tr(
                arabic("total_free_and_mounted_select_a_jewel_to_f_3da8d63d76"),
                "Total = free and mounted. Select a jewel to find it.",
              ),
            )
          : "") +
      browse(k)
    );
  }
  function draw() {
    let k = current.k,
      d = D(),
      t =
        (!data
          ? tr(
              arabic("huntwright_optional_1d20f659a8"),
              "Huntwright · Optional",
            )
          : tabs[k]) ||
        {
          item: tr(arabic("item_details_ef8afb6ecc"), "Item details"),
          drops: tr(arabic("drops_7745c85775"), "Drops"),
          compare: tr(arabic("comparison_4fd9fa1761"), "Comparison"),
          skill: tr(arabic("skill_19b43cba0b"), "Skill"),
        }[k];
    d.innerHTML = `<div class="cTop">${hist.length ? action("back", "", tr(arabic("back_cb822418a2"), "Back")) : ""}<strong>${esc(t)}</strong>${action("close", "", tr(arabic("close__ed79afb3a0"), "Close ×"))}</div>${
      data
        ? `<nav class="cMenu">${entries(tabs)
            .map(([v, s]) => nav(v, s, k === v ? "cActive" : ""))
            .join("")}</nav>`
        : ""
    }<div id="cBody">${body(k, current.v)}</div>`;
    results();
    if (!d.open) d.showModal();
    d.scrollTop = current.y || 0;
    if (k === "find") $("#campQuery")?.focus({ preventScroll: true });
    let active = d.querySelector(".cActive");
    if (active)
      active.closest("nav").scrollLeft +=
        active.getBoundingClientRect().left -
        d.getBoundingClientRect().left -
        d.clientWidth / 2 +
        active.offsetWidth / 2;
  }
  function page(k, v = "", reset = false) {
    if (!D().open || reset) hist = [];
    else if (current) {
      current.y = D().scrollTop;
      hist.push(current);
      if (hist.length > 24) hist.shift();
    }
    current = {
      k,
      v,
      q: "",
      filter: k === "trade" ? "avail" : "all",
      limit: 32,
    };
    draw();
  }
  function search(e) {
    if (e.target.id === "campQuery") {
      current.q = e.target.value;
      current.limit = 32;
      results();
    }
  }
  async function change(e) {
    let el = e.target;
    if (el.id === "campCat") {
      current.filter = el.value;
      current.limit = 32;
      results();
    }
    if (el.id === "campSelect") {
      pickFilter = el.value;
      catalog();
    }
    if (el.id === "campFile" && el.files[0]) {
      let f = el.files[0];
      el.value = "";
      await importFile(f);
    }
  }
  async function importFile(f) {
    try {
      if (!/\.html$/i.test(f.name) || f.size > 28000000) throw Error();
      let s = await f.text(),
        m = s.match(
          /<script type="application\/json" id="inventory">([^<]+)<\/script>/,
        );
      if (!m) throw Error();
      await connect(m[1]);
    } catch (err) {
      fail(err);
    }
  }
  async function click(e) {
    let btn = e.target.closest("[data-camp]");
    if (!btn) return;
    let { camp: k, val: v } = btn.dataset,
      d = D();
    if (k === "desktop") return bring(v);
    if (k === "sharekit") return copyKit(btn);
    if (k === "page")
      return page(v, "", !["item", "drops", "skill"].includes(current?.k));
    if (k === "close") return d.close();
    if (k === "back") {
      current = hist.pop();
      draw();
      return;
    }
    if (k === "more") {
      current.limit += 45;
      results();
      return;
    }
    if (k === "forget") {
      if (
        !confirm(
          tr(
            arabic("remove_the_app_copy_only_your_exports_are__b6ca17d34e"),
            "Remove the app copy only? Your exports are not deleted.",
          ),
        )
      )
        return;
      try {
        await store("delete");
      } catch {
        if (!temporary) return fail(Error());
      }
      try {
        localStorage.removeItem(tabKey);
        localStorage.setItem("hj-forgot", "1");
        localStorage.removeItem("hj-origin");
      } catch {}
      channel?.postMessage("clear");
      notice = "";
      activate(null);
      return;
    }
    if (k === "pin") {
      focus = focus === v ? "" : v;
      try {
        localStorage.setItem(tabKey, focus);
      } catch {}
      btn.textContent = focus
        ? tr(arabic("_pinned_d579f56cb8"), "◆ Pinned")
        : tr(arabic("_pin_d83253de69"), "◇ Pin");
      return;
    }
    if (k === "jump" || k === "hunt") {
      let x = byKey.get(v);
      if (!x) return;
      d.close();
      q.value = "";
      pickFilter = "";
      onlyFav = false;
      $("#only-favs").setAttribute("aria-pressed", "false");
      mode = x.mode;
      prefer = x.rank;
      activeView = k === "hunt" ? "hunt" : "prep";
      fieldView = k === "hunt" ? "materials" : "ecology";
      choose(x.slug);
      bar();
      catalog();
      revealTile();
      return;
    }
    page(k, v);
  }
  return { init, personal, decorate, paint, permit, badge, probe, refresh: () => activate(fitting.current()) };
})() :
  // END DESKTOP JOURNAL
  { init() {}, paint() {}, decorate() {}, badge() {}, permit: () => true, personal: () => "" };

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
function catalog() {
  const s = norm(q.value),
    found = monsters.filter(
      (m) =>
        camp.permit(m) &&
        (!onlyFav || favorites.has(m.slug)) &&
        [m.slug, m.title, m.labelAR, m.ar, ...(m.aliases || [])].some((x) =>
          norm(x).includes(s),
        ),
    );
  tiles.replaceChildren();
  none.hidden = !!found.length;
  none.textContent = onlyFav
    ? L(
        arabic("no_favorite_monsters_match_your_search__2b7fa4e3da"),
        "No favorite monsters match your search.",
      )
    : L(
        arabic("no_monster_matches_this_search__7101148248"),
        "No monster matches this search.",
      );
  $("#search-count").textContent = L(
    `${found.length} ${arabic("of_4d7d679f7b")} ${monsters.length}`,
    `${found.length} of ${monsters.length}`,
  );
  for (const m of found) {
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tile";
    t.dataset.slug = m.slug;
    t.setAttribute("aria-current", m === selected);
    t.innerHTML =
      img(m.icon) +
      b(titleOf(m)) +
      (favorites.has(m.slug) ? '<span aria-hidden="true">★</span>' : "");
    t.title = titleOf(m);
    camp.badge(t, m);
    t.onclick = () => choose(m.slug);
    tiles.append(t);
  }
  for (const b of card.querySelectorAll("[data-turn]"))
    b.disabled = found.length === 0;
}
$("#audit-version").textContent =
  L(arabic("gear_audit_steam__d8fc451a3d"), "Gear audit · Steam ") +
  auditInfo.version;
$("#brand").textContent = L(
  arabic("monster_hunter_wilds_5375ddbed0"),
  "MONSTER HUNTER WILDS",
);
$("#heading").textContent = "Huntwright";
$("#hw-version").textContent = "v" + release.version + " ↗";
if (desktop) $("#hw-home").hidden = true;
$("#total").textContent = L(
  `${monsters.length} ${arabic("label_1089e40181")}`,
  `${monsters.length} cards`,
);
$("#pick").textContent = L(
  arabic("pick_a_monster_9204f99839"),
  "Pick a monster",
);
$("#catalog").setAttribute(
  "aria-label",
  L(arabic("monster_index_0cdad54466"), "Monster index"),
);
none.textContent = L(
  arabic("no_monster_matches_this_search__7101148248"),
  "No monster matches this search.",
);
q.placeholder = L(
  arabic("search_for_a_monster_91a5a6d61d"),
  "Search for a monster",
);
q.setAttribute("aria-label", q.placeholder);
$("#print").textContent = L(arabic("print_card_01c4fcb551"), "Print card");
$("#print").onclick = () => print();
$("#closeGear").textContent = L(arabic("close_ca90c297b0"), "Close");
q.oninput = catalog;
const fitting = await fittingRoom({
  guide, locale: forgeLocale, names: engineLocale, equipment,
  card, esc, b, img, ext, number: tokenNumber, ar, gameAr: () => gameAr,
  params, guest: guestView, change() {
    if (fitting.current()) camp.refresh();
    else show(selected, rank);
  },
});
const stageKey=(guestView?'guest:':'')+'huntwright-progress';
function saveStage(){try{localStorage.setItem(stageKey,`${prefer}:${mode}`);}catch{}}
if(!testing&&!bootParams.has('selftest')&&!['rank','mode','main','style','goal'].some(k=>params.has(k))){
  let stage='0:0';
  try{const saved=localStorage.getItem(stageKey);if(/^[01]:[01]$/.test(saved))stage=saved;}catch{}
  [prefer,mode]=stage.split(':').map(Number);
}
$("#guide-intro").textContent = fitting.intro;
const filter = $("#only-favs");
filter.textContent = L(
  arabic("_favorites_only_e645222f21"),
  "★ Favorites only",
);
filter.onclick = () => {
  onlyFav = !onlyFav;
  filter.setAttribute("aria-pressed", String(onlyFav));
  catalog();
};
show(
  monsters.find((m) => m.slug === location.hash.slice(1)) ||
    monsters.find((m) => m.slug === "chatacabra") ||
    monsters[0],
);
catalog();
window.addEventListener("hashchange", () => {
  const m = monsters.find((m) => m.slug === location.hash.slice(1));
  if (m) show(m);
});
installFolio();
languageControls();
simpleGuide = startTrail({
  ar, locale: trailLocale, guest: guestView, params, hash: initialHash, campState,
  monsters, fitting, titleOf, esc, b, active: () => selected,
  changeLanguage: langLink.textContent,
  hasDiagram: (m) => !!plates[m.slug],
  diagram(m) {
    const dlg = $("#folioZoom");
    dlg.querySelector("h2").textContent = titleOf(m);
    dlg.querySelector(".zoomBody").innerHTML = `<div class="exhibit">${plate(m, true)}</div>`;
    dlg.showModal();
  },
  supplies(m) {
    const name = pickup[m.slug] || "Mega Potion";
    return { name: N(name), icon: guardianBag.find(x => x.en === name)?.icon || carryIcons[name] };
  },
  openBook(action, m, kind, stage) {
    if (!action) return show(selected, rank);
    activeView = action === "map" ? "hunt" : "gear";
    if (kind) {
      prefer = Math.floor(stage / 2);
      mode = stage % 2;
      if (action === "set" && !m.full[prefer]) m = monsters.find(x => x.slug === "chatacabra");
      fitting.trail.select(kind);
      if (action === "set") saveStage();
    }
    if (selected !== m) illustration = "ink";
    selected = m;
    if (fitting.current()) camp.refresh();
    else show(m, prefer);
    catalog();
    revealTile();
  },
});
camp.init();
installAtlas({ ar, gameAr: () => gameAr, locale: atlasLocale, monsters, plate, fitting, db: equipment.db,
  b, esc, start: bootParams.get("atlas") });
function assertArtwork(im) {
  if (!im.naturalWidth || !im.naturalHeight) throw Error("empty image");
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(im, 0, 0, 64, 64);
  const px = ctx.getImageData(0, 0, 64, 64).data,
    lo = [255, 255, 255],
    hi = [0, 0, 0];
  let visible = 0,
    white = 0;
  for (let p = 0; p < px.length; p += 4) {
    if (px[p + 3] <= 50) continue;
    visible++;
    if (Math.min(px[p], px[p + 1], px[p + 2]) > 242) white++;
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], px[p + k]);
      hi[k] = Math.max(hi[k], px[p + k]);
    }
  }
  if (
    visible < 40 ||
    white > visible * 0.85 ||
    hi.every((v, k) => v - lo[k] < 16)
  )
    throw Error("blank or placeholder artwork");
}
function checkArt(m, v) {
  const check = (sel, expected) => {
    const found = [...card.querySelectorAll(sel)];
    if (
      found.length !== expected.length ||
      found.some(
        (el, i) => !expected[i] || el.getAttribute("src") !== expected[i],
      )
    )
      throw Error("art mismatch " + m.slug + " " + sel);
  };
  const item = pickup[m.slug] || "Mega Potion",
    g = v.gs;
  if (g.weapon.length !== 2 || g.weapon[0].name === g.weapon[1].name)
    throw Error("weapon pair " + m.slug);
  g.weapon.forEach(({ name, fit }, i) => {
    const w = weps[name],
      el = card.querySelector("#sword" + i);
    if (
      !el ||
      !el.querySelector("h4").textContent.includes(swordRole(i)) ||
      !el.querySelector(".craft-name").textContent.includes(N(name)) ||
      el.querySelector(".piece-craft").dataset.craft !== name ||
      !card
        .querySelector('[data-blade="' + i + '"]')
        .textContent.includes(N(name)) ||
      fit.length !== w.slots.length ||
      fit.some(
        ([index, pos, size, j], k) =>
          index !== i ||
          pos !== k + 1 ||
          size !== w.slots[k] ||
          (j && jewels[j].size > size),
      )
    )
      throw Error("weapon fit " + m.slug + " " + name);
    if (
      ![...card.querySelectorAll("[data-prep]")].some(
        (x) => x.dataset.prep === name,
      )
    )
      throw Error("missing sword " + name);
  });
  check(".brief .miniItem", [
    guardianBag.find((x) => x.en === item)?.icon || carryIcons[item],
  ]);
  check(
    ".kit-piece img",
    v.names.map((n) => armor[n].art),
  );
  check(
    ".gs-gear-photo",
    g.armor.length ? v.names.map((n) => armor[n].art) : [],
  );
  check(
    ".gs-w-name > img",
    g.weapon.map((x) => weps[x.name].art),
  );
  check(
    ".miniWeapon",
    g.weapon.map((x) => weps[x.name].art),
  );
  check(".kit-charm img", v.charm ? [charmIcons[v.charm]] : []);
  const slots = [
    ...g.weapon.flatMap((w) => w.fit),
    ...v.names.flatMap((n, i) => g.armor.filter((r) => r[0] === i)),
  ];
  check(
    ".gs-jewel .jewel-pic",
    slots.filter((s) => s[3]).map((s) => decorationIcons[s[3]]),
  );
  if (
    [...card.querySelectorAll(".gs-jewel")].some(
      (row, i) =>
        +row.dataset.slot !== slots[i][2] ||
        +row.dataset.size !== (jewels[slots[i][3]]?.size || 0),
    )
  )
    throw Error("slot order " + m.slug);
}
if (testing)
  (async () => {
    try {
      for (const m of monsters) {
        const tile = tiles.querySelector(`[data-slug="${m.slug}"] img`);
        if (!tile || tile.src !== m.icon) throw Error("Index icon " + m.slug);
      }
      const inventory = await inventoryArtwork();
      const imgs = new Set([
        ...inventory.images,
        mizutsuneExtra.img,
        ...Object.values(carryIcons),
        ...["camp", "cloth", "edge", "cell", "paper", "crest"].map((k) =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--" + k)
            .trim()
            .slice(4, -1)
            .replaceAll('"', ""),
        ),
        ...Object.values(plates).map((p) => p.art),
        ...guardianBag.map((x) => x.icon),
        ...Object.values(decorationIcons),
        ...Object.values(charmIcons),
        ...Object.values(icons),
        ...Object.values(armor).map((x) => x.art),
        ...Object.values(weps)
          .map((x) => x.art)
          .filter(Boolean),
        ...monsters.flatMap((m) => [m.art, m.icon]),
        ...Object.values(battles)
          .flat()
          .map((x) => x.art),
        waistCompare.art,
        chatFieldSketch,
        ...Object.values(sourcedNotes)
          .map((n) => n.image)
          .filter(Boolean),
      ]);
      const all = [...imgs];
      for (let i = 0; i < all.length; i += 16)
        await Promise.all(
          all.slice(i, i + 16).map(
            (s) =>
              new Promise((ok, fail) => {
                const im = new Image();
                const timeout = setTimeout(
                  () => fail(Error("image did not load " + i)),
                  5000,
                );
                im.onload = () => {
                  clearTimeout(timeout);
                  try {
                    assertArtwork(im);
                    ok();
                  } catch (e) {
                    fail(Error(e.message + " " + all.indexOf(s)));
                  }
                };
                im.onerror = () => {
                  clearTimeout(timeout);
                  fail(Error("broken image " + i));
                };
                im.src = s;
              }),
          ),
        );
      let n = 0;
      for (const m of monsters)
        for (const k of [0, 1])
          if (m.full[k])
            for (const z of [0, 1]) {
              mode = z;
              show(m, k);
              const v = mode === 0 ? m.full[k].starter : m.full[k],
                g = v.gs;
              checkArt(m, v);
              const image = card.querySelector('.model img');
              if (!image || image.src !== m.art || m.icon === m.art || (!plates[m.slug] && !image.getClientRects().length))
                throw Error('Monster image ' + m.slug);
              if (plates[m.slug]) {
                const drawing = card.querySelector('.plate .etch');
                if (drawing.src !== plates[m.slug].art || drawing.src === m.art || !drawing.getClientRects().length || image.getClientRects().length)
                  throw Error('Parts diagram ' + m.slug);
                card.querySelector('[data-art="model"]').click();
                if (!image.getClientRects().length || drawing.getClientRects().length)
                  throw Error('Monster image toggle ' + m.slug);
                card.querySelector('[data-art="ink"]').click();
              }
              if (
                card.querySelectorAll("[data-part]").length !==
                (plates[m.slug]?.points.length || 0)
              )
                throw Error("parts " + m.slug);
              if (
                !card.querySelector(".loadlist") ||
                card.querySelectorAll(".brief>div").length !== 2 ||
                card.querySelectorAll(".brief [data-blade]").length !== 2 ||
                card.querySelectorAll(".shot-grid img").length !==
                  (battles[m.slug]?.length ?? 0)
              )
                throw Error("prep UI");
              const cb = card.querySelector("[data-prep]");
              if (!cb) throw Error("missing list");
              const init = cb.checked;
              cb.click();
              show(m, k);
              if (card.querySelector("[data-prep]").checked === init)
                throw Error("checklist persistence");
              card.querySelector("[data-prep]").click();
              if (
                card.querySelectorAll(".kit-piece img").length !== 5 ||
                card.querySelectorAll(".gs-jewel").length !==
                  g.armor.length +
                    g.weapon.reduce((t, w) => t + w.fit.length, 0) ||
                [...card.querySelectorAll(".gs-jewel")].some(
                  (e) => +e.dataset.size > +e.dataset.slot,
                )
              )
                throw Error("equipment " + m.slug);
              if (
                g.armor.length &&
                card.querySelectorAll(".gs-gear-photo").length !== 5
              )
                throw Error("gear photos " + m.slug);
              if (v.charm && !card.querySelector(".kit-charm img"))
                throw Error("charm icon " + m.slug);
              if (
                m.slug === "guardian-arkveld" &&
                card.querySelectorAll(".pouch-item img").length !== 6
              )
                throw Error("pouch");
              if (
                !auditInfo ||
                card.querySelectorAll(".audit-piece").length !== 5
              )
                throw Error("unverified gear " + m.slug);
              if (
                card.querySelectorAll(".jewel-pic").length !==
                  [...card.querySelectorAll(".gs-jewel")].filter(
                    (e) => +e.dataset.size > 0,
                  ).length ||
                card.querySelectorAll(".jewel-pic").length !==
                  card.querySelectorAll(".jewel-size").length
              )
                throw Error("jewel art " + m.slug);
              if (
                card.querySelectorAll(".jewel-why").length !==
                  [...card.querySelectorAll(".gs-jewel")].filter(
                    (e) => +e.dataset.size > 0,
                  ).length ||
                [...card.querySelectorAll(".jewel-why")].some(
                  (e) => e.textContent.trim().length < 20,
                )
              )
                throw Error("decoration explanation " + m.slug);
              if (
                ar
                  ? /[A-Za-z]/.test(card.innerText)
                  : /[\u0600-\u06ff]/.test(card.innerText)
              )
                throw Error(
                  "language " +
                    m.slug +
                    " " +
                    card.innerText
                      .split("\n")
                      .filter((t) =>
                        ar ? /[A-Za-z]/.test(t) : /[\u0600-\u06ff]/.test(t),
                      )
                      .join(";"),
                );
              n++;
            }
      q.value = L(arabic("entry_66797ec7c98a"), "gogmazios");
      catalog();
      if (tiles.children.length !== 1) throw Error("search");
      if (document.documentElement.scrollWidth > innerWidth)
        throw Error("overflow");
      document.body.dataset.test = `PASS ${lang} ${monsters.length} cards ${n} builds ${imgs.size} assets`;
      q.value = "";
      show(monsters[0]);
      catalog();
    } catch (e) {
      document.body.dataset.test = "FAIL " + e.message;
    }
  })();

if (desktop && bootParams.has("selftest"))
  window.huntwrightCheck = Object.freeze({
    builds: monsters.reduce((n, m) => n + m.full.filter(Boolean).length * 2, 0),
    probe: camp.probe,
  });
