# Editable source (mechanical extraction and data isolation)

Edit these files, then run `python scripts/build.py` from the repository root.
`index.html` is the generated standalone export; do not edit it directly.
`python scripts/build.py --check` verifies export freshness without writing.
The mechanical checkpoint 0224592 was byte-identical to v23. After M4 internal hook refactoring, the active bytes differ; use freshness and behavior tests, not `--baseline` for active output.

- `index.template.html`: document shell, original tag order and explicit includes.
- `sections/`: original header, eight homepage sections and footer.
- `studio/shell.html`: original controls, dialogs and auxiliary markup.
- `styles/legacy.css`: ordered stylesheet include manifest. `styles/base.css`, `styles/studio/`, `styles/sections/`, and `styles/layers/` retain the original cascade order.
- `legacy/studio-runtime.js`: ordered classic-script include manifest; core, studio, artwork and section behavior are editable in named fragments. These are concatenated into a single script, not ES modules.
- `presets/palettes.js`: all 96 unchanged original definitions.
- `locales/`: base English/Persian dictionaries and initial translation additions. Later feature-specific patches remain with legacy behavior until section extraction.
- `artwork/maps/`: nine exact PNG data URI sources, separated from the runtime; build inlines them into the original string literals. No external runtime requests.

The two legacy entry files are now small ordered manifests; historical layers are temporary compatibility boundaries, not final semantic architecture. M2 data/artwork extraction passed CI #11. M3 separates ordered CSS and classic-script behavior; M4 will replace shared-state coupling and wrapper chains incrementally. Version-numbered layer files still contain cross-section rules and must remain ordered until semantic consolidation. Include markers use HTML comments in the document template and block-comment syntax inside source fragments; paths are relative to src/ and must be unique. Only assembled output runs in the browser. Do not reorder declarations, convert to modules or change selectors without dependency review. The template includes CSS and JS inline, preserving the original classic-script timing and standalone behavior. See docs/ROADMAP.md for the single plan.

## Before editing a module
Run `python scripts/impact.py <system-or-src/path>` for its owner, dependencies, consumers, hook chains and tests. `docs/module-map.json` is the canonical connection map; `python scripts/impact.py --check` verifies all source files are wired and mapped and known wrapper order matches actual code. Do not treat a source fragment as isolated simply because it has its own file. M4 separates core ownership and migrates all five tracked shared chains to named ordered synchronous callbacks in core/after-hooks.js. Preserve initialization timing and existing consumers; no visual or product changes intended.
