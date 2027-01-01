# Contributing to Huntwright

Work from a clean branch. Keep source, identifiers, comments, commit messages and documentation in English. The only Arabic text belongs in `web/locales/ar.json`. Never submit credentials, exports, player identifiers or third-party assets without permission. Provide a public source and rank for game-data changes. Keep the guest experience useful without an import.

## Journal artwork

Keep the in-game index icons and the annotated parts view as the default. A portrait is a separate option, not a substitute. `tools/journal-art.json` maps original journal entries to SHA-256 digests of their complete image data URLs. The checks permit adding content but detect missing, replaced or swapped images. Review a proposed change against the original, in both languages, before deliberately updating an individual baseline entry. Never regenerate the baseline just to make a failing check pass.

## Every change gets a version

Enable the repository hook once per clone with `git config --local core.hooksPath .githooks`. Use one logical change per pull request and squash before merging. Before staging, run one command:

```sh
python3 tools/version.py patch "Correct a recipe or fix a bug"
# or: python3 tools/version.py minor "Add a compatible feature"
# or: python3 tools/version.py major "Introduce a breaking change"
```

The command updates `web/release.json` and prepends a dated entry to `CHANGELOG.md`. Expand the entry in English and preserve published history. Stage both files with the change. Every main-branch change requires exactly one semantic increment over its base. Rebase stale proposals and reapply the bump. Dependency updates follow the same rule.

## Publish

1. Run the checks in README, build from the reviewed tree, and verify both guest languages. Never use personal fixtures in public tests. Check that `dist/` contains only the site.
2. After the Field guide workflow passes, GitHub Pages publishes `dist/` from main. Run the **Draft release** workflow on main. It takes the tag and release notes from the same version and changelog, not commit subjects.
3. On Linux x86-64 with ImageMagick, squashfs-tools and Wine, run `python3 tools/package.py --cache /path/to/external-cache --download`. Set `WINE` to the Wine executable and leave `WINEPREFIX` unset for an isolated prefix. Test both packages, attach them and checksums to the matching draft, then publish. Confirm the tag points to the reviewed commit and the public download URLs work. Never replace published artifacts silently; issue a new patch instead.
