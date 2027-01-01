const { contextBridge, ipcRenderer, webUtils } = require("electron");
contextBridge.exposeInMainWorld(
  "journalHost",
  Object.freeze({
    run: (action, lang) => ipcRenderer.invoke("journal", action, lang),
    selected: (file, lang) => {
      // The renderer cannot pass an arbitrary filesystem path. Only OS-backed files qualify.
      const filename = webUtils.getPathForFile(file);
      return filename
        ? ipcRenderer.invoke("journal", "selected", lang, filename)
        : Promise.resolve({ status: "format" });
    },
    copy: (text) => ipcRenderer.invoke("copy", text),
    windows: process.platform === "win32",
  }),
);
