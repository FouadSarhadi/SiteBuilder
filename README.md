# SudoMedia Palette Studio (web-palette)

## Update and open SiteBuilder on Windows

From the repository folder in PowerShell, run `.\update-builder.bat`. It switches to `codex/live-design-workflow`, pulls fast-forward updates and opens the guided builder. Git and Python 3.10+ on PATH are required. Stop a previous local server with Ctrl+C first.

For a checkout that does not yet have the launcher, run these commands in order. Stop if a command fails.

```powershell
git fetch origin
git switch codex/live-design-workflow
git pull --ff-only origin codex/live-design-workflow
python scripts/start.py --builder
```


Bilingual responsive design exploration and client-presentation tool built around a premium digital-agency sample homepage. The content, case studies, prices and form are illustrative; this is not a live agency site.

## Quickstart
- Clone https://github.com/FouadSarhadi/web-palette and check out the intended development branch. Main is the imported v23 checkpoint; the active Unified Canvas work is on `feat/unified-canvas`, with `feat/modular-source` preserved as legacy. To launch directly, run `./start.bat --builder` (or `python scripts/start.py --builder`).
- **Windows:** double-click `start.bat` in the repo root (Python 3.10+ required). It checks module wiring, rebuilds the standalone export, starts a loopback-only HTTP server at http://127.0.0.1:8000/ and opens your browser. Keep the window open; Ctrl+C stops it. If the port is occupied, use `start.bat --port 8001`. On other platforms run `python scripts/start.py`. No backend; the checked-in standalone export is ready to serve. Edit src/ and run `python scripts/build.py` to regenerate it; `python scripts/build.py --check` verifies freshness. Use the same URL/port on repeated tests to retain localStorage (localhost and 127.0.0.1 are different origins). Local HTTP is necessary for storage testing; external Persian fonts require network access.
- Set up a virtual environment, run `python -m pip install -r requirements-dev.txt`, then `python -m playwright install chromium`. See [test commands](tests/README.md).

## Local addresses — bookmarked reference

After running `start.bat`, use the links below (default port 8000). The complete address and query-parameter reference lives in [docs/ROUTES.md](docs/ROUTES.md); the [browser route directory](http://127.0.0.1:8000/routes/) provides direct navigation.

| Page | Local link |
|---|---|
| Unified Canvas (guided default) | [Builder](http://127.0.0.1:8000/builder/) |
| Guided workspace (explicit route) | [Guided](http://127.0.0.1:8000/builder/?workflow=guided) |
| Explicit classic fallback (same projects) | [Classic](http://127.0.0.1:8000/builder/?workflow=classic) |
| Legacy visual editor | [Editor](http://127.0.0.1:8000/editor/) |
| Original website / Palette Studio | [Root](http://127.0.0.1:8000/) |
| Development workspace | [Workspace](http://127.0.0.1:8000/workspace/) |
| Wireframe alternatives | [Composition library](http://127.0.0.1:8000/wireframes/) |
| First master draft | [Original master](http://127.0.0.1:8000/wireframes/master/) |
| Combined wireframe | [Compose](http://127.0.0.1:8000/wireframes/compose/) |
| Interaction state diagrams | [Wireflows](http://127.0.0.1:8000/wireframes/flows/) |
| Visual foundations review | [Foundations](http://127.0.0.1:8000/foundations/) |
| Shape and style specimens | [Style lab](http://127.0.0.1:8000/foundations/styles/) |
| Historical reference | [v23](http://127.0.0.1:8000/archive/versions/v23.html) |

**Live design** is in the guided builder ribbon. Preview the current page with a different palette, theme or material. Use Sections to append a layout or replace one top-level section while retaining the rest of the page. Apply the active preview before switching tools to keep it. Cancel discards the draft. Check unmatched items, destinations and phone width before replacing. Whole-template loading remains a separate reset.

## Start developing
1. [AGENTS.md](AGENTS.md) — working rules and approvals.
2. [STATUS.md](STATUS.md) — current checkpoint and blockers.
3. [Roadmap](docs/ROADMAP.md) — single active plan; read only current phase.
4. On demand: [Architecture](docs/ARCHITECTURE.md), [inventory](docs/INVENTORY.md), [issues](docs/ISSUES.md), [P0 audit](docs/P0-AUDIT.md).
5. On demand: [Decisions](docs/DECISIONS.md), [development log](docs/DEVELOPMENT-LOG.md), [changelog](CHANGELOG.md), [handoff](docs/HANDOFF.md).
6. On demand: [Testing strategy](docs/TESTING.md), [references](references/README.md), [archive manifest](archive/manifest.json), [wireframes](wireframes/README.md).

`src/` contains the editable source; `index.html` is the generated standalone prototype. `archive/versions/v23.html` is the immutable baseline; earlier snapshots and images are tracked in the manifest (some transfers are pending). Original local Git graph is preserved separately in the bundle, not the remote graph. Never modify historical source. Run `python tests/baseline.py` for strict preservation verification and `python tests/active.py` for active app invariants. See STATUS for availability and test limitations.

## Local checkpoints
The operator explicitly deferred intermediate manual checks through E3/E4 release-candidate preparation. Use the new consolidated [Unified Canvas review](docs/UNIFIED-CANVAS-REVIEW.md) now active; the old [LOCAL-CHECKPOINT](docs/LOCAL-CHECKPOINT.md) is historical. Record the exact tested branch/commit and verdict. Hosted CI is not a substitute for final local/design approval.

For the L1 migration checkpoint, automated comparison is `python tests/parity.py` after installing dev dependencies. Ordinary local review only requires `start.bat`.

## Development workspace
After running `start.bat`, open http://127.0.0.1:8000/workspace/ (or use `start.bat --workspace`). On other platforms: `python scripts/start.py --workspace`. The workspace is separate from the visitor/client experience. It previews the actual generated site, full page, isolated sections, or real studio components at a chosen viewport with 96 presets, EN/FA, theme, mode, presence, hero and typography fixtures. The sandbox cannot write normal site storage. Share/reopen fixture URLs; rebuild then use Reload export. Use the actual site for saved preferences, clipboard, contact submission and file-origin tests. Read [workspace/README.md](workspace/README.md) for details.

Verification: `python scripts/verify.py quick` (no browser packages); `python scripts/verify.py browser` (install dev dependencies first); `python scripts/verify.py full` (includes preservation and reference captures). Each independent test remains runnable; CI uses the same suites. Migration parity is `python scripts/verify.py migration`.

Baseline quality audit: `python scripts/verify.py audit` (deterministic browser matrix and interactions), `python scripts/verify.py fonts` (network-dependent font diagnostics). See docs/P0-AUDIT.md. L2/L3 and later design verdicts remain pending in the consolidated review.

Visual-style research (Phase 7 extension): [docs/VISUAL-STYLE-RESEARCH.md](docs/VISUAL-STYLE-RESEARCH.md) and [research catalog](foundations/style-research.json) define independent shapes, surfaces, visual directions and design-system-inspired profiles. S2 and initial S3 review specimens now live at /foundations/styles/; existing /foundations/ lab remains available. S4 and S5 review prototypes are implemented and CI verified; visual and local review remain pending.

S5 styled composition review: [local centered/luxury pilot](http://127.0.0.1:8000/wireframes/compose/?preset=centered&style=luxury). The existing composer has an opt-in style mode and a neutral return; all route/query references in docs/ROUTES.md. Provisional review, not a replacement for the real site.

## Current local review
[RC1 consolidated review](docs/LOCAL-CHECKPOINT.md): branch feat/modular-source; functional candidate 99c2bda verified by [CI #66](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896). RC1 operator review returned FIX/alpha; [Phase 10 UX redesign and quality plan](docs/UX-QUALITY.md) led to the active P11 unified canvas. The active review is [UNIFIED-CANVAS-REVIEW](docs/UNIFIED-CANVAS-REVIEW.md). The RC1 checklist is retained as regression coverage, not a new review request. Documentation-only consolidation follows the verified code. No production integration or local/design approval inferred.

## Anti Slop agent skills
[Anti Slop v4.1.1](docs/ANTI-SLOP.md) is installed at project scope in `.agents/skills/`, pinned to the operator-selected upstream revision. It is an optional, project-scoped review resource, primarily for focused post-design audits; no mandatory invocation, aesthetic restrictions or delivery gate. AGENTS.md defines the project policy. No additional runtime dependencies.

## Visual editor (E0–E4)
After starting the local server, open [http://127.0.0.1:8000/editor/](http://127.0.0.1:8000/editor/). Use Guide for a replayable seven-step introduction and the circled ? buttons for contextual help. Edit the existing composer in a separate local draft (not the original root site): registered section and component editing, compatible drag/drop and replacement, responsive layout/media, independent design controls, local project/concept management, comparison, complete backup and clean single-language offline HTML delivery. Undo/redo remains project-session scoped. See [EDITOR-UX.md](docs/EDITOR-UX.md), [ROADMAP.md](docs/ROADMAP.md) and [ROUTES.md](docs/ROUTES.md). Verify with `python scripts/verify.py editor` after dev dependency installation. Local-first release candidate for operator review, not a production SaaS release.
