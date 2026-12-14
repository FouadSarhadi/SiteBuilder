# SudoMedia Palette Studio

A standalone bilingual, responsive design exploration and client-presentation tool, built around a premium SEO/digital agency homepage. This repository is a preservation checkpoint, not a redesign or production agency site.

## Run
Open `index.html` in Chrome/Firefox, or run `python -m http.server 8000` from the repository root and visit http://localhost:8000/. No build step or backend. Serving via localhost is recommended for reliable storage behavior. Google Fonts requests require network access; the site has fallbacks.

## Start here
- `AGENTS.md`: project-wide rules and working method.
- `STATUS.md`: verified baseline, known issues, next task.
- `docs/ROADMAP.md`: approved-in-principle consolidation plan and acceptance gates.
- `docs/INVENTORY.md`: initial implementation/asset inventory; P0 should complete component-level auditing.
- `docs/HANDOFF.md`: copy-ready next-session prompt.
- `docs/palette-inventory.json`: extracted 96 built-in palettes, unmodified.
- `archive/versions/`: original 54-palette HTML and v2–v22; current v23 is `index.html`.
- `references/`: selected historical screenshots and latest control/presence evidence; not all are from v23.
- `tests/`: baseline checks.

Original active HTML is preserved byte-for-byte. Check with `sha256sum -c docs/baseline.sha256` from the root. Do not overwrite the archived snapshots. All case studies, claims, analytics and prices are illustrative; the enquiry form does not send data.
