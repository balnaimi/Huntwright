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
const response = await fetch("./preview/index.json");
if (!response.ok) throw Error("Cannot load the guide preview");
const { samples: list, home, builds, version } = await response.json();
if (ar) {
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
  for (const node of document.querySelectorAll("[data-text]"))
    node.textContent = home[node.dataset.text];
  $("#language").hreflang = "en";
  $("#language").textContent = "English";
  for (const k of ["prev", "next", "close"]) $("#" + k).ariaLabel = home[k];
  document.title = "Huntwright — " + home.motto;
} else $("#language").textContent = home.language;
$("#count").textContent = list.length;
$("#builds").textContent = builds;
$("#version").textContent = $("#edition").textContent = "v" + version;
const prefix = `https://github.com/balnaimi/Huntwright/releases/download/v${version}/Huntwright-${version}`;
$("#windows").href = prefix + "-windows-x64.zip";
$("#linux").href = prefix + "-x86_64.AppImage";
$("#download").onclick = (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !$("#downloads").showModal) return;
  event.preventDefault();
  $("#downloads").showModal();
};
$("article").hidden = false;
let index = 0;
function show(step) {
  index = (index + list.length + step) % list.length;
  const m = list[index];
  $("#number").textContent =
    `${String(index + 1).padStart(2, "0")} / ${list.length}`;
  $("#ink").src = `preview/${index}.webp`;
  $("#ink").alt = ar ? m.labelAR : m.title;
  $("#name").textContent = ar ? m.labelAR : m.title;
  $("#loadState").textContent = ar ? m.tipAR : m.tipEN;
  $("#focus").href = $("#open").getAttribute("href") + "#" + m.slug;
}
$("#prev").onclick = () => show(-1);
$("#next").onclick = () => show(1);
show(0);