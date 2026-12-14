# Wireframe composition library — draft, not approved

Start the server with `start.bat` and open [http://127.0.0.1:8000/wireframes/](http://127.0.0.1:8000/wireframes/). All local addresses are documented in [docs/ROUTES.md](../docs/ROUTES.md).

The [original master](master/README.md) is one structured baseline, not the universal structure. Operator requires multiple genuine composition alternatives for every region. [catalog.json](catalog.json) defines 41 region variants and five starting compositions: structured baseline, centered/minimal, editorial/typographic, cinematic/exhibition, graphic/modular. Each independently selected region changes arrangement and emphasis, not just color or art. Gallery provides per-region comparison, language and viewport selection, preset selection, and mixed composition URLs. Full preview at /wireframes/compose/. Parameters and examples are in ROUTES.

Required: shared section purpose, content priority, readable order, behavior, accessible reflow and RTL. Flexible: grid, spacing, proportion, art placement, section height. Artwork optional where suitable. Keep exact original master as reference; compose loads its real draft markup/copy/interaction script and applies structural variants, not production site code. These are low-fidelity prototypes; optional detail, tabs, selection, menu and note controls are illustrative interactive flows. No actual contact submission, no product storage, no final typography or palette. Some variant-specific details need further section-level wireflows and review. No production variant implementation yet.

Review [PRODUCT-ARCHITECTURE.md](../docs/PRODUCT-ARCHITECTURE.md) and ROADMAP for Gates A/B/C1/C2; L2 deferred. Use `python scripts/verify.py wireframes` for master, `python scripts/verify.py compositions` for library and combined previews.

CI #26: all isolated variants passed; editorial at 320px exposed a wide preview overflow. Scoped correction in progress, see STATUS and development log. Full-library verification subsequently passed in CI #28.

CI #27: editorial now passes all 12 states; cinematic 320px revealed a second art-sizing issue, corrected for the next run. Verification subsequently passed in CI #28.

CI #28 (b43d89f) verified all 142 scheduled layout states and mixed RTL interactions. Phase 6 section contracts: [docs/SECTION-CONTRACTS.md](../docs/SECTION-CONTRACTS.md). New [wireflows](http://127.0.0.1:8000/wireframes/flows/) provide ten bilingual clickable diagrams (37 states, 66 transitions), with direct links to actual workspace fixtures. Simulated actions only; no production data or changes. Test: `python scripts/verify.py flows`. No design approval yet.

S5 pilot: add `style=RECIPE_ID` to a compose URL (or click Style this composition). Reuses actual style resolver, candidate fonts, existing structure; controls independently choose recipe, palette, language-specific type, shapes, surfaces and layout. Neutral remains default. Placeholder copy/art and illustrative interactions remain; no production storage. See ROUTES and `python scripts/verify.py styled-compositions`.
