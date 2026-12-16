# Development tests

From repository root: `python -m pip install -r requirements-dev.txt` then `python -m playwright install chromium`. Linux CI may need `python -m playwright install --with-deps chromium`.

- `python scripts/build.py --check --baseline`: verify fresh generated standalone and exact v23 parity during M1 (omit `--baseline` after deliberate semantic changes).
- `python tests/baseline.py`: immutable archived v23, original inventory and 22 predecessors; fails if required files missing.
- `python tests/baseline.py --references`: also check all selected reference hashes. Not a substitute for archive recovery.
- `python tests/active.py`: active palette and section invariants; permits intentional visual changes.
- `python tests/smoke.py`: local HTTP browser check; external fonts intentionally blocked. Set `CHROMIUM_PATH` for installed browser, `INJECT_HTML=1` only for explicit offline fallback (no origin persistence). 
- `python tests/p0_reference.py`: representative screenshots and metrics in `test-results/p0/` (or `P0_OUTPUT`). Uses local HTTP by default; `INJECT_HTML=1` explicitly selects offline injection. External fonts are blocked in both modes.

See docs/TESTING.md and STATUS.md for scope and actual verification. Preserve original checksums; never change them to make active development pass. CI defines independent preservation and active-site jobs; preservation passes for all 23 required HTML archives. The optional `--references` check is expected to fail in a checkout without the 26 deferred binary references; see STATUS and manifest. Extended studio flow and persistence tests passed hosted CI #5–#7; real-font and broader accessibility/interaction checks remain open.

Run `python tests/studio.py` for extended user interaction smoke on local HTTP (or explicit `INJECT_HTML=1` fallback; custom/identity reload skipped there). Checks palette CRUD/filter/favorites, JSON import/export and rejection, compare, contrast, identity and PNG board, keyboard service tabs, process, case viewer, mobile Escape and inline demo brief. It is a functional smoke, not a full accessibility or visual review.

- `python scripts/impact.py --check`: source wiring and ordered wrapper chain contract.
- `python tests/connections.py`: connected palette/theme/mode/presence, locale/process, identity/type, hero artwork, compare and board; combined reload in HTTP mode.

- After M4 internal refactoring use `python scripts/build.py --check` (freshness); `--baseline` is for the historical mechanical checkpoint only. Keep `tests/baseline.py` permanent. `tests/connections.py` now checks migrated runtime registration order too.

- `python tests/parity.py`: M5 migration comparison of v23 and current generated export (four states, six screenshots, layout/token/DOM checks). Outputs test-results/parity; retain as migration evidence. Not appropriate as a required equality check after approved redesigns.

- `python tests/workspace.py`: real export fixture preview, isolated section/component views, state and viewport changes, reload/reset and normal-site storage isolation. Evidence in test-results/workspace.
- `python scripts/verify.py quick|browser|full|migration`: convenience suites of independent scripts; CI uses quick/browser/migration. Full includes preservation and reference captures. No browser packages required for quick.

- `python scripts/verify.py audit` / `python tests/baseline_audit.py`: 96 layout, 48 token, 30 presence states; targeted touch/keyboard and AX tree diagnostics. `full` includes audit. Reports in test-results/audit.
- `python scripts/verify.py fonts` / `python tests/font_probe.py`: optional actual external font load/weight and platform glyph-font report; network-dependent and explicitly diagnostic, not part of deterministic full suite.

- Independent axe smoke (optional locally, executed in CI): `npm install --prefix test-results/axe-deps --no-save --package-lock=false --ignore-scripts --no-audit --no-fund axe-core@4.11.1`, then `python scripts/verify.py axe`. Requires Playwright Chromium and Node/npm only for this diagnostic; `AXE_JS` may point to an installed matching axe.min.js. Results in test-results/audit/axe.json. Scan completion does not mean zero findings or WCAG conformance; review violations and incomplete nodes. Ordinary preview remains Python-only.

CI #23 found 20 rendered violation occurrences; targeted corrections follow. Axe test now rejects any violations in the nine audited states, while incomplete rules remain diagnostic. The migration suite is historical/optional after the intentional color corrections; a current mismatch is expected. All other verification suites remain active.

- `python scripts/verify.py wireframes`: browser smoke of separate low-fidelity master draft (12 responsive and bilingual states; interactive controls and focus). Included in browser/full; screenshots in test-results/wireframes. No new runtime dependency.

- `python scripts/verify.py compositions`: validates route directory, catalog variants/presets, all isolated options, responsive/RTL compositions and URL state. Evidence under test-results/wireframes/compositions; also included in browser/full. No new runtime packages.

- `python scripts/verify.py flows`: ten draft interaction diagrams, graph and browser state/action checks in EN/FA, URL/focus/reset/back and storage isolation; included in browser/full. Outputs under test-results/wireframes/flows.

- `python scripts/verify.py foundations`: visual foundations lab, actual palette/token functions, 48 reference color states, 32 independent type/width combinations, six grids, URL/controls/reduced motion/storage; network-dependent candidate font/glyph evidence. Included in browser/full; evidence test-results/foundations.

- `python scripts/verify.py styles`: review-only shared style specimens, 64 recipe and 48 shape/width combinations, six mode/presence combinations, comparison, independent overrides, fallback and interaction checks; artifacts test-results/styles.

S4 expands styles.py to 14 recipes / 112 reference states and verifies advanced material CSS effects, overrides and optical fallback. Same command; existing tests retained.

- `python scripts/verify.py style-rendered`: requires same pinned axe-core as `axe`, scans 32 review states, captures all 14 recipes in two representative view configurations. Findings are diagnostic; production axe gate remains unchanged. Artifacts in test-results/styles/rendered.

- `python scripts/verify.py styled-compositions`: S5 opt-in style integration, 88 responsive cases and interaction/URL/neutral isolation checks. `python scripts/verify.py styled-rendered`: same pinned axe scanner for ten representative styled page views, diagnostic. Artifacts test-results/styled-compositions.

- `python scripts/verify.py builder-qa`: independent unified-canvas QA (requires pinned axe-core installation above). 204 planned rendered catalogue cases (41 variants × 2 languages × 2 viewport/theme states; 5 presets × 2 languages × 4 states), ten native/legacy screenshot pairs, four editor and ten export axe scans, CDP metrics, HTML runtime hash and offline network checks, concurrent workspace revision/recovery test. Evidence in `test-results/builder-qa/report.json` and PNGs. Geometry/axe findings diagnostic for first baseline; hard gates on completed scans, script hashes, assets, requests, errors and revision safety. Passing is not visual sign-off or WCAG conformance. Theme/width combinations are sampled, not full factorial; timing observations are runner-dependent.

CI #119 baseline: 204 rendered cases, no overflow or hard errors; four repeated canvas-hint contrast violations, ten export scans with zero confirmed violations. Following targeted fixes, `builder-qa` now gates on zero confirmed axe violations, zero tested export/editor horizontal overflow and mobile cinematic art in flow. Incomplete checks remain diagnostic. Visual comparisons are qualitative, not pixel-equivalence tests.
