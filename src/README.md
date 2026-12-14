# Editable source (mechanical extraction and data isolation)

Edit these files, then run `python scripts/build.py` from the repository root.
`index.html` is the generated standalone export; do not edit it directly.
`python scripts/build.py --check` verifies export freshness without writing.
During unchanged v23 migration, add `--baseline` to assert byte-for-byte parity.

- `index.template.html`: document shell, original tag order and explicit includes.
- `sections/`: original header, eight homepage sections and footer.
- `studio/shell.html`: original controls, dialogs and auxiliary markup.
- `styles/legacy.css`: exact original stylesheet, including ordered overrides.
- `legacy/studio-runtime.js`: classic-script template containing the existing global state, behavior, later locale patches and runtime wrappers; named build-time includes restore data at original positions.
- `presets/palettes.js`: all 96 unchanged original definitions.
- `locales/`: base English/Persian dictionaries and initial translation additions. Later feature-specific patches remain with legacy behavior until section extraction.
- `artwork/maps/`: nine exact PNG data URI sources, separated from the runtime; build inlines them into the original string literals. No external runtime requests.

The two legacy files are temporary migration boundaries, not final architecture. M2's core data/artwork extraction is in place; M3 separates styles and section behavior, and M4 extracts core and studio. Include markers use HTML comments in the document template and block-comment syntax inside source fragments; paths are relative to src/ and must be unique. Only assembled output runs in the browser. Do not reorder declarations, convert to modules or change selectors without dependency review. The template includes CSS and JS inline, preserving the original classic-script timing and standalone behavior. See docs/ROADMAP.md for the single plan.
