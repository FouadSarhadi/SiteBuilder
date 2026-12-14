# SudoMedia Palette Studio (web-palette)

Bilingual responsive design exploration and client-presentation tool built around a premium digital-agency sample homepage. The content, case studies, prices and form are illustrative; this is not a live agency site.

## Quickstart
- Clone https://github.com/FouadSarhadi/web-palette and check out the intended development branch. Main is the imported v23 checkpoint; modular work is on `feat/modular-source`.
- From the root, run `python -m http.server 8000` and visit http://localhost:8000/. No backend; the checked-in standalone export is ready to serve. Edit src/ and run `python scripts/build.py` to regenerate it; `python scripts/build.py --check` verifies freshness. Local HTTP is necessary for storage testing; external Persian fonts require network access.
- Set up a virtual environment, run `python -m pip install -r requirements-dev.txt`, then `python -m playwright install chromium`. See [test commands](tests/README.md).

## Start developing
1. [AGENTS.md](AGENTS.md) — working rules and approvals.
2. [STATUS.md](STATUS.md) — current checkpoint and blockers.
3. [Roadmap](docs/ROADMAP.md) — single active plan; read only current phase.
4. On demand: [Architecture](docs/ARCHITECTURE.md), [inventory](docs/INVENTORY.md), [issues](docs/ISSUES.md), [P0 audit](docs/P0-AUDIT.md).
5. On demand: [Decisions](docs/DECISIONS.md), [development log](docs/DEVELOPMENT-LOG.md), [changelog](CHANGELOG.md), [handoff](docs/HANDOFF.md).
6. On demand: [Testing strategy](docs/TESTING.md), [references](references/README.md), [archive manifest](archive/manifest.json), [wireframes](wireframes/README.md).

`src/` contains the editable source; `index.html` is the generated standalone prototype. `archive/versions/v23.html` is the immutable baseline; earlier snapshots and images are tracked in the manifest (some transfers are pending). Original local Git graph is preserved separately in the bundle, not the remote graph. Never modify historical source. Run `python tests/baseline.py` for strict preservation verification and `python tests/active.py` for active app invariants. See STATUS for availability and test limitations.
