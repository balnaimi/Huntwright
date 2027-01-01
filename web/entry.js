// Only the browser build has a lightweight entry. The offline app opens the full guide.
import { startTrail } from "./trail.js";

const params = new URLSearchParams(location.search);
const guest = params.get("guest") === "1";
const ar = params.get("ui") === "ar";
const get = (key) => {
  try { return localStorage.getItem((guest ? "guest:" : "") + key); }
  catch { return null; }
};
const fast = !location.hash &&
  [...params.keys()].every((key) => ["display", "guest", "ui", "help", "route", "sample", "weapon", "stage", "pad", "target", "rev"].includes(key)) &&
  [null, "home", "picker", "finder", "train", "grow", "fine"].includes(params.get("help")) &&
  (params.get("display") || get("huntwright-trail:display")) !== "advanced";

async function openCamp() {
  const response = await fetch("./preview/camp.json");
  if (!response.ok) throw Error("Camp preview unavailable");
  const { weapons, labels, profiles, language, slugs, trail, version } = await response.json();
  const byName = new Map(Object.values(weapons).map((w) => [w.name, w]));
  const pref = get("wilds-name-language-v1");
  const useArabic = pref === "ar" || (pref !== "en" && ar);
  const monsters = slugs.map((slug) => ({ slug }));
  const root = document.querySelector("#trail");
  const nav = document.querySelector("#viewMode");
  const status = document.querySelector("#loadState");
  const home = new URL("./", location.href);
  if (guest) home.searchParams.set("guest", "1");
  if (ar) home.searchParams.set("ui", "ar");
  document.querySelector("#hw-home").href = home.href;
  document.querySelector("#hw-version").textContent = `v${version} ↗`;
  document.documentElement.lang = ar ? "ar" : "en";
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.title = "Huntwright | Monster Hunter Wilds";
  const esc = (text) => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const b = (text) => `<bdi>${esc(text)}</bdi>`;
  const fitting = { trail: {
    kinds: Object.keys(profiles),
    samples: Object.fromEntries(Object.entries(weapons).map(([k, w]) => [k, w.name])),
    photo: (name) => byName.get(name).src,
    label: (name) => useArabic ? byName.get(name).label : name,
    type: (k) => useArabic ? labels.types[k] : profiles[k].name,
    technique: (k) => ar ? labels.tips[k] : profiles[k].tip,
    credit(name) {
      const meta = byName.get(name).credit;
      if (!meta) return "";
      const title = meta.shared ? (ar ? labels.tree : "Shared tree illustration") : (ar ? labels.image : "Image");
      return `<small><a target="_blank" rel="noopener noreferrer" href="${esc(meta.url)}">${b(title)}</a></small>`;
    },
  } };
  const camp = startTrail({
    ar, locale: trail, guest, params, hash: "", monsters, fitting, esc, b,
    active: () => monsters.find((m) => m.slug === "chatacabra"),
    changeLanguage: ar ? "English" : language,
    async loadFull(selector) {
      if (root.inert) return;
      root.inert = nav.inert = true;
      const notice = document.createElement("div");
      notice.className = "camp-loading";
      notice.setAttribute("role", "status");
      notice.textContent = ar ? trail.opening : "Opening the field guide…";
      document.body.append(notice);
      camp.dispose();
      // Do not replay the pending action if the visitor navigates away.
      const cancel = () => location.reload();
      window.addEventListener("popstate", cancel, { once: true });
      try {
        await import("./guide.js");
        root.inert = nav.inert = false;
        notice.remove();
        document.querySelector(selector)?.click();
      } catch {
        const retry = document.createElement("button");
        retry.textContent = ar ? trail.tryAgain : "Could not open the guide. Reload";
        retry.onclick = cancel;
        notice.replaceChildren(retry);
        retry.focus();
      } finally {
        window.removeEventListener("popstate", cancel);
      }
    },
  });
  status.hidden = true;
}
if (fast) await openCamp().catch(() => import("./guide.js"));
else await import("./guide.js");
