# Editable source (M1 mechanical extraction)

Edit these files, then run `python scripts/build.py` from the repository root.
`index.html` is the generated standalone export; do not edit it directly.
`python scripts/build.py --check` verifies export freshness without writing.
During unchanged v23 migration, add `--baseline` to assert byte-for-byte parity.

- `index.template.html`: document shell, original tag order and explicit includes.
- `sections/`: original header, eight homepage sections and footer.
- `studio/shell.html`: original controls, dialogs and auxiliary markup.
- `styles/legacy.css`: exact original stylesheet, including ordered overrides.
- `legacy/studio-runtime.js`: exact original classic-script body, including global state, embedded assets, dictionaries and runtime wrappers.

The two legacy files are temporary migration boundaries, not final architecture. M2 isolates data/assets, M3 separates styles and section behavior, M4 extracts core and studio. Do not reorder declarations, convert to modules or change selectors without dependency review. The template includes CSS and JS inline, preserving the original classic-script timing and standalone behavior. See docs/ROADMAP.md for the single plan.
