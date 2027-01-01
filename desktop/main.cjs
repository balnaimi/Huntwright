"use strict";
const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  shell,
  session,
  clipboard,
  protocol,
  Menu,
} = require("electron");
const fs = require("node:fs"),
  path = require("node:path"),
  cp = require("node:child_process");
const win = process.platform === "win32",
  dir = __dirname,
  join = path.join,
  test = process.argv.includes("--journal-test");
const origin = "journal://local";
protocol.registerSchemesAsPrivileged([
  {
    scheme: "journal",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);
const fresh = require("./package.json").fresh === true;
const title = fresh ? "Huntwright · New User" : "Huntwright";
app.setName(title);
if (fresh) {
  const profile = join(app.getPath("appData"), "huntwright-new-user");
  fs.mkdirSync(profile, { recursive: true, mode: 0o700 });
  app.setPath("userData", profile);
  app.setPath("sessionData", profile);
}
if (test) {
  app.setPath(
    "userData",
    fs.mkdtempSync(join(app.getPath("temp"), "hunter-check-")),
  );
  app.disableHardwareAcceleration();
}
if (win) app.setAppUserModelId("com.balnaimi.huntwright");
const arabic = (key) => require("./locales/ar.json").strings[key];

let main,
  locked = false;
const isFile = (p) => {
  try {
    return fs.lstatSync(p).isFile();
  } catch {
    return false;
  }
};
function roots() {
  let list = win
    ? [process.env["ProgramFiles(x86)"], process.env.ProgramFiles]
        .filter(Boolean)
        .map((p) => join(p, "Steam"))
    : [
        join(app.getPath("home"), ".local/share/Steam"),
        join(app.getPath("home"), ".steam/steam"),
        join(
          app.getPath("home"),
          ".var/app/com.valvesoftware.Steam/.local/share/Steam",
        ),
      ];
  if (win)
    try {
      let reg = cp.execFileSync(
        join(process.env.SystemRoot, "System32", "reg.exe"),
        ["query", "HKCU\\Software\\Valve\\Steam", "/v", "SteamPath"],
        { encoding: "utf8", windowsHide: true, timeout: 2500 },
      );
      let p = /REG_SZ\s+([^\r\n]+)/i.exec(reg)?.[1];
      if (p && path.isAbsolute(p.trim())) list.unshift(p.trim());
    } catch {}
  for (let r of list.filter(isLocal))
    try {
      let p = join(r, "steamapps", "libraryfolders.vdf");
      if (!isFile(p) || fs.statSync(p).size > 2e6) continue;
      for (let m of fs
        .readFileSync(p, "utf8")
        .matchAll(/"path"\s*"([^"\n]+)"/gi))
        list.push(m[1].replaceAll("\\\\", "\\"));
    } catch {}
  const games = new Set();
  for (const r of new Set(list.filter(isLocal)))
    try {
      const apps = join(r, "steamapps"),
        acf = join(apps, "appmanifest_2246340.acf");
      let name = "MonsterHunterWilds";
      if (isFile(acf) && fs.statSync(acf).size < 1000000) {
        const match = /"installdir"\s*"([^"\r\n]+)"/i.exec(
          fs.readFileSync(acf, "utf8"),
        );
        if (match && /^Monster[ _-]*Hunter[ _-]*Wilds$/i.test(match[1]))
          name = match[1];
      }
      const game = fs.realpathSync(join(apps, "common", name));
      if (isLocal(game)) games.add(join(game, "reframework"));
    } catch {}
  return [...games];
}
const isDir = (p) => {
  try {
    return fs.lstatSync(p).isDirectory();
  } catch {
    return false;
  }
};
const isLocal = (p) => path.isAbsolute(p) && !/^[/\\]{2}/.test(p);
// Check only known export paths, not the disk or Steam userdata.
let choices = new Map();
function inspect(listOnly = false) {
  const found = new Map(),
    games = [],
    targets = [];
  function add(p, kind) {
    try {
      if (!isLocal(p) || !isFile(p)) return;
      const real = fs.realpathSync(p);
      if (!isLocal(real) || found.has(real)) return;
      const s = fs.statSync(real);
      found.set(real, { p: real, kind, mtime: s.mtimeMs, bytes: s.size });
    } catch {}
  }
  for (const root of roots()) {
    const game = path.dirname(root);
    if (isFile(join(game, "MonsterHunterWilds.exe"))) games.push(game);
    if (!isDir(root)) continue;
    if (isDir(join(root, "data")))
      add(join(root, "data", "HunterJournal.json"), "export");
    if (games.includes(game) && isDir(join(root, "autorun")))
      targets.push(join(root, "autorun", "HunterJournal.lua"));
  }
  for (const key of ["downloads", "documents", "desktop"])
    try {
      for (const name of ["HunterJournal.json", "data001Slot.json"])
        add(join(app.getPath(key), name), key);
    } catch {}
  if (!listOnly)
    choices = new Map(
      [...found.values()]
        .sort((a, b) => b.mtime - a.mtime)
        .map((v) => ["pick:" + require("node:crypto").randomUUID(), v]),
    );
  const target = targets.length === 1 ? targets[0] : null;
  return {
    games,
    targets,
    target,
    sources: [...choices].map(([id, { kind, mtime, p }]) => ({
      kind,
      mtime,
      id,
      file: path.basename(p),
    })),
  };
}
async function prepare(ar) {
  const { target } = inspect(true);
  if (!target) return { status: "changed" };
  if (fs.existsSync(target)) return { status: "exists" };
  const out = await dialog.showMessageBox(main, {
    type: "question",
    title,
    defaultId: 0,
    cancelId: 0,
    noLink: true,
    buttons: ar
      ? [arabic("label_9a30dc2a96"), arabic("label_7ca60cac45")]
      : ["Cancel", "Game is closed — copy exporter"],
    message: ar
      ? arabic("label_00008b5afb")
      : "Add the experimental exporter to REFramework?",
    detail:
      (ar
        ? arabic("label_041715412e")
        : "Unofficial add-on loaded by the game. Not tested live. It does not edit saves. Only this file will be added:") +
      "\n" +
      target,
  });
  if (out.response !== 1) return { status: "cancel" };
  if (inspect(true).target !== target) return { status: "changed" };
  await fs.promises.copyFile(
    join(dir, "HunterJournal.lua"),
    target,
    fs.constants.COPYFILE_EXCL,
  );
  return { status: "prepared" };
}
function discover() {
  const files = [
    ...new Set(
      roots()
        .map((p) => join(p, "data", "HunterJournal.json"))
        .filter(isFile)
        .map((p) => fs.realpathSync(p)),
    ),
  ];

  return files;
}
function convert(buf, stamp, slot = 0) {
  return new Promise((ok, no) => {
    const root = join(dir, "engine");
    let exe = win ? join(root, "runtime", "python.exe") : "/usr/bin/python3";
    const worker = cp.execFile(
      exe,
      ["-I", "-B", join(root, "importer.py"), String(stamp), String(slot)],
      {
        cwd: root,
        maxBuffer: 28000000,
        timeout: 65000,
        windowsHide: true,
        encoding: "utf8",
      },
      (err, text) => (err ? no(Error("format")) : ok(text)),
    );
    worker.stdin.on("error", () => {});
    worker.stdin.end(buf);
  });
}
async function read(p, ar = false) {
  if (!p || !isFile(p)) throw Error("missing");
  const ext = path.extname(p).toLowerCase();
  if (![".json", ".html"].includes(ext)) throw Error("format");
  const a = fs.statSync(p);
  if (a.size > (ext === ".json" ? 96 * 1024 * 1024 : 28000000))
    throw Error("size");
  const b = await fs.promises.readFile(p);
  const z = fs.statSync(p);
  if (a.mtimeMs !== z.mtimeMs || b.length !== a.size || a.size !== z.size)
    throw Error("changed");
  if (ext === ".json") {
    const stamp = Math.floor(a.mtimeMs / 1000);
    let body = await convert(b, stamp);
    if (body.startsWith("SLOTS:")) {
      const slots = JSON.parse(body.slice(6));
      if (test || slots.length < 2 || slots.length > 3) throw Error("multiple");
      const buttons = slots.map(
        (s) =>
          `${s.slot} · ${s.name} (${s.hours} ${ar ? arabic("hours_44c3abfb77") : "h"})`,
      );
      buttons.push(ar ? arabic("label_9a30dc2a96") : "Cancel");
      const { response } = await dialog.showMessageBox(main, {
        title,
        type: "question",
        message: ar
          ? arabic("label_138ef241a8")
          : "Which hunter should be imported?",
        buttons,
        noLink: true,
        cancelId: slots.length,
        defaultId: slots.length,
      });
      if (!slots[response]) return { status: "cancel" };
      body = await convert(b, stamp, slots[response].slot);
    }
    return body.startsWith("REE:")
      ? { kind: "ree", body: body.slice(4) }
      : { kind: "export", body };
  }
  const body = b
    .toString("utf8")
    .match(
      /<script type="application\/json" id="inventory">([^<]+)<\/script>/,
    )?.[1];
  if (!body) throw Error("format");
  return { kind: "journal", body };
}
function trusted(e) {
  return (
    e.sender === main.webContents &&
    e.senderFrame === main.webContents.mainFrame &&
    e.senderFrame.url.startsWith(origin + "/")
  );
}
ipcMain.handle("journal", async (e, action, language, selected) => {
  if (!trusted(e) || locked) return { status: "busy" };
  locked = true;
  try {
    const ar = language === "ar";
    let p;
    if (action === "inspect") {
      const { games, targets, target, sources } = inspect();
      return {
        status: "scan",
        fresh,
        sources,
        game: games.length > 0,
        framework: targets.length > 0,
        ready: !!target && isFile(target),
        canPrepare: !!target && !fs.existsSync(target),
        canOpen: games.length === 1,
      };
    }
    if (action === "folder") {
      const { games } = inspect(true);
      if (games.length !== 1) return { status: "changed" };
      return {
        status: (await shell.openPath(games[0])) ? "folderError" : "opened",
      };
    }
    if (action === "prepare") return await prepare(ar);
    if (choices.has(action)) {
      const choice = choices.get(action);
      p = choice.p;
      const s = await fs.promises.lstat(p);
      if (
        !s.isFile() ||
        s.mtimeMs !== choice.mtime ||
        s.size !== choice.bytes ||
        fs.realpathSync(p) !== p
      )
        return { status: "changed" };
    } else if (
      action === "selected" &&
      typeof selected === "string" &&
      isLocal(selected)
    ) {
      p = selected;
    } else if (action === "manual") {
      const out = await dialog.showOpenDialog(main, {
        properties: ["openFile"],
        title: ar
          ? arabic("label_bf691005eb")
          : "Choose a Wilds JSON export or journal",
        filters: [
          { name: "Wilds JSON · Huntwright", extensions: ["json", "html"] },
        ],
      });
      if (out.canceled) return { status: "cancel" };
      p = out.filePaths[0];
    } else if (action === "refresh" || action === "initial") {
      if (test || (fresh && action === "initial")) return { status: "missing" };
      const files = discover();
      if (files.length > 1) return { status: "multiple" };
      p = files[0];
    } else return { status: "unsupported" };
    return { status: "ok", ...(await read(p, ar)) };
  } catch (err) {
    return {
      status: ["missing", "size", "changed"].includes(err.message)
        ? err.message
        : err.code === "EEXIST"
          ? "exists"
          : action === "prepare"
            ? "copyError"
            : err.code === "ENOENT"
              ? "missing"
              : "format",
    };
  } finally {
    locked = false;
  }
});
ipcMain.handle("copy", (e, text) => {
  if (
    !trusted(e) ||
    typeof text !== "string" ||
    text.length > 5000 ||
    !text.startsWith("Huntwright · ")
  )
    return false;
  clipboard.writeText(text);
  return true;
});
async function start() {
  Menu.setApplicationMenu(null);
  const ses = fresh
    ? session.fromPartition("new-user", { cache: false })
    : session.defaultSession;
  ses.setPermissionRequestHandler((a, b, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
  ses.protocol.handle("journal", (request) => {
    const u = new URL(request.url);
    const types = new Map([
      ["guide.html", "text/html"],
      ["guide.js", "text/javascript"],
      ["forge.js", "text/javascript"],
      ["fitting.js", "text/javascript"],
      ["atlas.js", "text/javascript"],
      ["camp.webp", "image/webp"],
      ["yard.webp", "image/webp"],
      ["smithy.webp", "image/webp"],
      ["trail.js", "text/javascript"],
      ["resources.js", "text/javascript"],
      ["guide.css", "text/css"],
      ["icon.png", "image/png"],
      ...["data/guide", "data/atlas", "data/forge", "data/forge-art", "data/library", "data/inventory-art", "locales/ar", "release"].map((n) => [
        n + ".json",
        "application/json",
      ]),
    ]);
    const name = u.pathname.slice(1);
    if (u.host !== "local" || !types.has(name))
      return new Response("Not available", { status: 404 });
    try {
      return new Response(fs.readFileSync(join(dir, name)), {
        headers: {
          "Content-Type": types.get(name),
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; img-src 'self' data:; connect-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-src 'none'",
        },
      });
    } catch {
      return new Response("Resource unavailable", { status: 404 });
    }
  });
  const bounds = require("electron").screen.getPrimaryDisplay().workAreaSize;
  main = new BrowserWindow({
    width: Math.min(1490, bounds.width),
    height: Math.min(955, bounds.height),
    minWidth: 360,
    minHeight: 510,
    show: false,
    title,
    backgroundColor: "#191d19",
    icon: join(dir, "icon.png"),
    webPreferences: {
      session: ses,
      preload: join(dir, "preload.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
    },
  });
  main.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const u = new URL(url);
      if (
        u.protocol === "https:" &&
        !u.username &&
        !u.password &&
        !u.port &&
        !test &&
        ((u.hostname === "www.youtube.com" && u.pathname === "/watch" && /^\?v=[A-Za-z0-9_-]{11}$/.test(u.search)) ||
        /(^|\.)(github\.com|monsterhunterwiki\.org|kiranico\.(com|net)|capcom\.com|mhdb\.io|game8\.co|gamerguides\.com|monsterhunter\.com|fextralife\.com|gamesradar\.com|gamerant\.com|hunterscodex\.com|mhwildsbuilds\.wiki|static0\.fextralifeimages\.com)$/i.test(
          u.hostname,
        ))
      )
        shell.openExternal(u.href);
    } catch {}
    return { action: "deny" };
  });
  main.webContents.on("will-navigate", (e, url) => {
    const target = new URL(url);
    if (
      target.protocol !== "journal:" ||
      target.host !== "local" ||
      target.pathname !== "/guide.html"
    )
      e.preventDefault();
  });
  main.on("page-title-updated", (e) => e.preventDefault());
  main.once("ready-to-show", () => {
    if (!test) main.show();
  });
  let lang = "en";
  const settings = join(app.getPath("userData"), "ui.txt");
  try {
    if (!fresh && fs.readFileSync(settings, "utf8") === "ar") lang = "ar";
  } catch {}
  main.webContents.on("did-finish-load", () => {
    try {
      const u = new URL(main.webContents.getURL());
      if (u.host === "local" && !test && !fresh)
        fs.writeFileSync(
          settings,
          u.searchParams.get("ui") === "ar" ? "ar" : "en",
          { mode: 0o600 },
        );
    } catch {}
  });
  await main.loadURL(
    origin + "/guide.html?ui=" + lang + (test ? "&selftest" : ""),
  );
  if (test) {
    const evaljs = (s) => main.webContents.executeJavaScript(s);
    let result = {
      platform: process.platform,
      version: app.getVersion(),
      sandbox: main.webContents.getLastWebPreferences().sandbox,
    };
    try {
      await evaljs(
        "new Promise((resolve,reject)=>{let n=0;const t=setInterval(()=>{if(document.querySelector('#campBar')){clearInterval(t);resolve(true)}else if(++n>250){clearInterval(t);reject(Error('Not ready'))}},50)})",
      );
      result.ready = await evaljs(
        '!!document.querySelector("#campBar") && !!document.querySelector("#gameLanguage") && typeof require==="undefined"',
      );
      result.builds = await evaljs("window.huntwrightCheck?.builds");
      let p = process.argv
        .find((a) => a.startsWith("--test-export="))
        ?.slice(14);
      if (p) {
        const { body, kind } = await read(p);
        result.kind = kind;
        result.inventory = await evaljs(
          `window.huntwrightCheck.probe(${JSON.stringify(body)})`,
        );
      }
      result.ok =
        !!result.ready &&
        result.builds === 116 &&
        (!p || result.inventory?.gear > 0);
    } catch (err) {
      result.ok = false;
      result.error = err.name + ": " + err.message.slice(0, 110);
    }
    console.log(JSON.stringify(result));
    app.exit(result.ok ? 0 : 1);
  }
}
app.on("window-all-closed", () => app.quit());
if (test) setTimeout(() => app.exit(3), 85000).unref();
if (!test && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    if (main) {
      main.restore();
      main.focus();
    }
  });
  app
    .whenReady()
    .then(start)
    .catch((e) => {
      if (test) console.error(e.message);
      app.exit(1);
    });
}
