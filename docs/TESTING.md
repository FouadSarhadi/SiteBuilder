# Testing strategy

- Preservation: immutable v23 checksum and exact 96-palette inventory, eight section IDs, 22 predecessor HTML files and manifest checksums. Fail on missing historical source; never silently skip. Reference evidence checks can run separately; binary archives outside Git are recorded, not claimed present.
- Active invariants: independently validate valid unique palette IDs and five-color data, required baseline IDs/sections unless deliberately approved changes update contract. No byte-identical active requirement. Browser smoke tests operate on active source.
- Browser: local HTTP first, injected document only explicitly offline. Existing smoke checks hero/type/theme/navigation and responsive overflow; extend to all hero variants, persistence, custom CRUD, import/export, dialogs, identity/board, comparison, keyboard and touch in P0/expanded coverage. Real fonts separate network-dependent check.
- Reference: 320/390/768/1024/1440/1920; Persian and English; light/dark; Ember/Citron/Iris/Carbon. Representative CI, broader matrix as needed. Output screenshots and metrics; record actual browser/font/motion settings. No automatic aesthetic approval or premature pixel-perfect gate.
- Accessibility: keyboard, focus, labels, contrast, reflow, reduced motion, automated axe or equivalent follow-up. Automated checks do not establish conformance.
- CI: read-only, pinned dependencies, Playwright Chromium, source and browser tests, artifacts on failure. No deployment or automatic merge. Actual run URL/status must be logged before R4; local fallback results are not CI results.

- Modular migration: verify mechanical extraction rebuilds v23 byte-for-byte before semantic changes. Later require deterministic generated export (CI stale-output check), same-environment reference comparisons and all existing browser/preservation tests; preserve exact state/asset behavior. No claim of parity before tests run.

- M1 build: `python scripts/build.py --check --baseline` verifies exact v23 parity without writing; `python scripts/build.py` regenerates index.html; CI checks export freshness on every run. Baseline flag is appropriate until approved semantic changes; immutable archive tests remain permanent.

- Data URI includes are build-time only. During M2–M3 verify unchanged output SHA and preserve the nine map order/bytes, palette count, locale order and storage persistence; avoid comparing fallback captures from different environments.

- During M3–M5 no-design-change migration, CI explicitly runs `python scripts/build.py --check --baseline`. Keep the active parity flag until a deliberate approved change; continue immutable archive and freshness checks thereafter. Ordered include manifests preserve cascade, global scope and original initialization order.

- M4 connection checks: `python scripts/impact.py --check` validates wired source and curated wrapper chains; `python tests/connections.py` covers combined shared-state propagation and persistence, not just individual feature smoke. Use `python scripts/impact.py <system-or-path>` before editing. Both run in CI. Maintain checks alongside deliberate contract changes; no automatic full dependency inference.

- M4 semantic refactor starts after byte-identical checkpoint 0224592 (CI #13). Active `--baseline` parity no longer applies to intentionally changed internal JS; `python scripts/build.py --check`, preservation and all browser checks remain required. Map checker and connections test verify migrated callback order. M5 will compare current behavior/visual evidence to the immutable baseline under the same environment. Do not change baseline hashes.

- Local launcher: `start.bat` (Windows) or `python scripts/start.py`; `python scripts/start.py --check` validates wiring and rebuild/freshness without opening a browser. CI exercises the check path after stale-export verification; Windows launch and real local testing require operator confirmation. L1–L6 gates in ROADMAP supplement hosted checks.

- M5 migration parity: `python tests/parity.py` compares archived v23 to generated index in fresh Chromium contexts, four representative combinations, six screenshot comparisons, token/geometry/heading/control snapshots. Same browser, reduced motion, external fonts blocked; waits for material maps. Reports JSON and mismatch captures in test-results/parity. CI runs it during migration; after L1 and deliberate approved visual work, retain this test as historical/optional rather than enforcing pixel identity forever.

## Phase 2 developer checks
`python scripts/verify.py quick` runs wiring/freshness/active; `browser` runs smoke/studio/connections/workspace; `full` additionally runs preservation and representative references. `migration` is the v23 parity check, retained for unchanged product in Phase 2. Tests remain independently runnable. `tests/workspace.py` uses real export and verifies preset inventory, fixture URLs, exact frame width, sections, component dialogs, live interactions, reset/reload and normal-origin storage isolation; outputs test-results/workspace. CI uses suites, preserves separate preservation job and reference artifacts. Windows and real-font local L2 remain operator review.
