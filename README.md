# Huntwright

**Built by a Hunter, for Hunters.**

[About Huntwright](https://balnaimi.github.io/Huntwright/) · [Use in browser](https://balnaimi.github.io/Huntwright/guide.html) · [Downloads](https://github.com/balnaimi/Huntwright/releases/latest) · [Changelog](CHANGELOG.md) · [Discuss builds](https://github.com/balnaimi/Huntwright/discussions)

An unofficial, non-commercial field guide for Monster Hunter Wilds. Pick a monster and rank, compare first-hunt and unlocked builds, and see how each weapon, armor piece and jewel fits together. The first public edition covers 34 monsters and 116 **Great Sword** builds. Other weapon families are not yet supported.

## Start hunting

- **Browser:** [Open Ajarakan](https://balnaimi.github.io/Huntwright/guide.html#ajarakan) or browse the full roster. No sign-in, save or game installation is required.
- **Linux x86-64:** download the AppImage, make it executable and launch it. The optional local importer requires `/usr/bin/python3`.
- **Windows x64:** extract the complete portable ZIP before opening `Huntwright.exe`. Keep the support files beside the executable.
- **Language:** English is the default. [Open in Arabic](https://balnaimi.github.io/Huntwright/?ui=ar) or switch in the guide. The game-name selector is independent of the interface.

## Optional journal

The desktop companion accepts supported **plain JSON exports** (including `data001Slot.json` and `HunterJournal.json`) and compatible legacy journal HTML. It does not read encrypted saves or edit game progress. Import only trusted files. The browser guide is usable by itself and does not convert slot JSON.

A profile enables inventory comparisons and crafting plans. Share a build link, **not** a journal or a character export. Preferences and journal data can persist locally. Use a separate operating-system profile on shared computers. An optional in-game exporter is separate from ordinary browsing and manual imports.

## Development

Use Python 3.11+ from a clean checkout. Serve only the built site, never the repository root.

```sh
python3 tools/version.py check
python3 tools/check.py
python3 tools/build.py
python3 -m http.server --bind 127.0.0.1 --directory dist 8000
```

Open `http://127.0.0.1:8000/`. For browser tests, install Playwright in an isolated Python environment, run `python -m playwright install chromium` and `python tools/browser_test.py`. See [Contributing](CONTRIBUTING.md) for versioning and releases.

[Security](SECURITY.md) · [Sources & rights](NOTICE.md)
