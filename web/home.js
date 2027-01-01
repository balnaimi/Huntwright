import { loadGuide } from "./resources.js";
const $ = (s) => document.querySelector(s),
  ar = new URLSearchParams(location.search).get("ui") === "ar";
const guest = new URLSearchParams(location.search).get("guest") === "1";
function route(path, arabic = ar) {
  const url = new URL(path, location.href);
  if (guest) url.searchParams.set("guest", "1");
  if (arabic) url.searchParams.set("ui", "ar");
  return url.href;
}
$("#language").href = route("./", !ar);
$(".logo").href = route("./");
$("#open").href = route("guide.html");
const { guide, library, release, home } = await loadGuide();
if (ar) {
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
  for (const node of document.querySelectorAll("[data-text]"))
    node.textContent = home[node.dataset.text];
  $("#language").hreflang = "en";
  $("#language").textContent = "English";
  for (const k of ["prev", "next"]) $("#" + k).ariaLabel = home[k];
  document.title = "Huntwright — " + home.motto;
} else $("#language").textContent = home.language;
const list = guide.monsters;
$("#count").textContent = list.length;
$("#builds").textContent = list.reduce(
  (n, m) => n + m.full.filter(Boolean).length * 2,
  0,
);
$("#version").textContent = "v" + release.version;
let index = 0;
function show(step) {
  index = (index + list.length + step) % list.length;
  const m = list[index];
  $("#number").textContent =
    `${String(index + 1).padStart(2, "0")} / ${list.length}`;
  $("#ink").src = library.plates[m.slug]?.art || m.art;
  $("#ink").alt = ar ? m.labelAR : m.title;
  $("#name").textContent = ar ? m.labelAR : m.title;
  $("#loadState").textContent = ar ? m.tipAR : m.tipEN;
  $("#focus").href = $("#open").getAttribute("href") + "#" + m.slug;
}
$("#prev").onclick = () => show(-1);
$("#next").onclick = () => show(1);
show(0);
