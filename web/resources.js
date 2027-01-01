export async function loadGuide() {
  try {
    const [data, extra, locale, release] = await Promise.all(
      ["data/guide", "data/library", "locales/ar", "release"].map(
        async (name) => {
          const response = await fetch(`./${name}.json`);
          if (!response.ok) throw Error("Cannot load " + name);
          return response.json();
        },
      ),
    );
    const arabic = (key) => {
      const value = locale.strings[key];
      if (typeof value !== "string") throw Error("Missing translation: " + key);
      return value;
    };
    function localize(value) {
      if (typeof value === "string" && value.startsWith("@ar:"))
        return arabic(value.slice(4));
      if (Array.isArray(value)) return value.map(localize);
      if (value && typeof value === "object")
        return Object.fromEntries(
          Object.entries(value).map(([k, v]) => [localize(k), localize(v)]),
        );
      return value;
    }
    return {
      guide: localize(data),
      library: localize(extra),
      arabic,
      release,
      home: locale.home,
      trailLocale: locale.trail,
      forgeLocale: locale.forge,
      engineLocale: locale.engine,
    };
  } catch (error) {
    const label = document.getElementById("loadState");
    if (label)
      label.textContent =
        "Cannot open the field guide. Check your connection and reload.";
    throw error;
  }
}
