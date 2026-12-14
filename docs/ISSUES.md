# Issue register

IDs are stable; targets below use the current ROADMAP phase numbering (historical issue IDs are unchanged). evidence from P0 audit is preliminary, not design approval. Priority: B blocks readiness/testing, H major UX/design concern, M ordinary follow-up. Track status here unless moved to a linked GitHub issue.

| ID | Priority | Finding / reproduction | Evidence | Target | Status |
|---|---|---|---|---|---|
| R-01 | M | Historical snapshots and binary references absent from initial remote checkout | Main tree, archive manifest | Phase 0 (deferred) | Source complete; binary transfer deferred (26 not uploaded, original bundle recovered, later P0 bytes inaccessible) |
| R-02 | B | Baseline test originally requires immutable index.html and missing archives | tests/baseline.py | Phase 0 | Resolved — split tests passed run #3 |
| R-03 | M | Original native Git DNS unavailable | Recovery audit | Phase 0 (deferred) | Deferred; original graph recoverable; preserve bundle |
| R-04 | B | Initial CI failures (missing archives and unsupported Ubuntu 26.04) | [Run #3](https://github.com/FouadSarhadi/web-palette/actions/runs/49264045430) | Phase 0 | Resolved: both jobs passed |
| P0-01 | H | Portfolio/pricing/insights occupy 47.3% of desktop and 51.3% of FA-mobile page height | CI #21 audit and full captures | Phases 3–4 | Measured; resolve in page architecture/wireframe, not arbitrary height reductions |
| P0-02 | H | Dense studio controls, unclear visitor/operator separation | Inventory, P0 audit | Phases 3–4 | Open |
| P0-03 | H | Actual Persian font load/weights and typography quality unverified | Fallback capture logs, upstream OFL sources, font_probe.py | Phase 3 | CI #21/#22 eight weights loaded; all 12 real-font references zero overflow; compact FA/EN platform fallbacks and distinct family/weight review pending |
| P0-04 | H | Basic settings reload verified; broader custom/identity persistence and edge cases | Runs #3, #5–#7 | Phase 3 | Expanded studio and persistence passed run #5; additional edge cases remain Phase 3 |
| P0-05 | H | Keyboard focus, Escape, touch, reduced motion and accessible labels need review | P0 audit | Phase 3 | CI #21/#22 scoped AX names and interactions passed; CI #23 found two rule types/20 occurrences; scoped ARIA/rendered contrast corrections verified CI #24: zero violations in nine scans; incomplete/manual/device review remains |
| P0-06 | M | Color presence and five heroes across sections need review | v23/P0 audit | Phase 3 | CI #21: 48 role states all pass, 30 actual surface states recorded; hierarchy review remains |
| P0-07 | M | Repeated exhibition-scale art competes with hierarchy | P0 audit | Phases 4–6 | Open |
| P0-08 | M | Accumulated CSS/JS wrappers increase extraction risk | Architecture | Phase 1 | M1–M3 verified; M4 dependency map, cross-system guards and all five callback chains implemented; M5 verified CI #16; L1 accepted; L2 deferred by operator |

## Manual review findings — 2026-12-14

All are open unless explicitly marked informational. User observations are not automatically reproduced in a browser; source-confirmed details noted. MR scope is corrective work within existing review, not Phase 8 approval.

| ID | Priority | Finding / acceptance target | Status |
|---|---|---|---|
| MR-01 | M | Section 5 image three dots appear inert; locate exact element, make meaningful control functional and accessible or render/remove as noninteractive decoration; do not invent action. | Open, exact element not identified |
| MR-02 | H | Compare currently shares theme and distribution (source confirmed). Each slot has independent palette, theme, distribution, presence; same palette may repeat; Apply copies only chosen configuration; cancel preserves root; swap/remove works. Preserve identity and comparison hooks. | Open |
| MR-03 | H | Add/remove comparison slots up to 10 if benchmark supports it. Reuse lightweight mini previews and shared art, cache by effective tokens, update only dirty slot, release removed resources; test 2/5/10, mobile scroll/reflow, keyboard and actual responsiveness. Don't mount 10 full-site iframes or claim performance without measurements. | Open |
| MR-04 | H | Palette editor Default/Restore original restores selected source snapshot for built-in duplicates and persisted baseline for custom palettes; existing legacy custom records have safe opening snapshot fallback if provenance absent. Reset draft only; Save commits; Cancel leaves stored data intact. | Open |
| MR-05 | M | Move library-wide JSON import/export to header beside main controls (not repeated per tile); single controls, responsive layout, maintain import/export compatibility. Assumed library header rather than public visitor header. | Open |
| MR-06 | H | Brand identity/PNG discoverability; clear path in main toolbox, test wordmark, marks, apply/cancel/reload and actual 1600×1000 PNG. Don't claim full-site PNG or exact imported-font fidelity until implemented. | Source confirms existing board/download; UX open |
| MR-07 | H | HEX search reported broken; source currently substring matches source colors/name. Normalize case, optional #, valid shorthand where appropriate, test all 5 source colors, custom palettes and filter interactions; explicit no results. | Open |
| MR-08 | H | Remove Move panel button; draggable toolbox header via pointer, touch where suitable, keyboard-accessible positioning/reset, clamp to viewport, avoid close/controls capture; preserve mobile scrolling and accessible focus. | Open |
| MR-09 | H | Add Import font under EN/FA selectors; weight controls (heading/body as appropriate), automatically detect family/weight/style from font metadata, group additional weights into same family, support variable ranges and valid formats with bounded local storage (e.g. IndexedDB), load/verify fonts, handle corrupt files and duplicate faces; independent EN/FA, persistence, no remote uploads. Require licensed user-supplied fonts; retain defaults and explicit fallback. | Open; architecture/performance investigation needed |
| MR-10 | H | Wrong JSON must produce prominent explicit Wrong JSON format message, no partial import or mutation; distinguish file size/other errors and valid zero-new import, announce to assistive tech; test malformed JSON and schema invalid. | Open; source catches errors but toast hidden |
| MR-11 | H | Notifications above native modal dialogs; plain z-index cannot cross top layer; use active dialog-local accessible toast or suitable top-layer mechanism, support nested dialogs, return focus and persistent validation message when needed. | Open |
| MR-12 | M | Move Copy palette link from library to main Palette Studio toolbox; preserve share URL round trip and current scope. | Open |
| MR-13 | H | Page-wide art direction and section polish not approved; preserve liked dashboard, chair, geometric, v21dots field and scroll-fill visuals. Explore more materially distinct hero and regional designs, avoid meaningless scribbles/oversized headings, curate before integrating. | Open |
| MR-14 | H | Make composition controls and alternate footer/pricing layouts discoverable. Source has isolated catalog/composer; user didn't see presets or region mixing. Clarify prototype vs root; add navigation and clearer controls as necessary, verify local rendering and meaningful differences. | Open |
| MR-15 | M | Explain flow interactions and foundations precisely, including 4+4 candidate type systems vs root 3+3, material/rhythm/scale, browser widths, roles/contrast and motion. | Docs clarified; local retest open |
| MR-16 | H | User reports styles not implemented; remote separate style lab contains 14 recipes, production integration not done. Verify correct local branch, direct route and loaded controls before classifying route/runtime bug. S5 review remains open. | Open |
| MR-17 | M | Repeated Chrome DevTools discovery 404 benign; favicon.ico missing, provide actual lightweight favicon and verify real asset/route requests. Root 200/304 normal. | Favicon open, DevTools informational |

### Unified editor follow-up (2026-12-15)
The following are new-editor implementations, not claims that legacy root defects are fixed: MR-02/03 comparison CI #49; MR-04/05/07/10 custom palette/reset/search/JSON CI #50; MR-09 local font import and weight grouping CI #51 editor passed (WOFF2 remains unsupported); MR-11 modal-aware notices and MR-12 main-header palette sharing implemented in E2f, hosted regression pending. MR-06 identity board, MR-08 legacy draggable toolbox, MR-01/13/14/15/16/17 and operator visual/local retest remain open. No root integration approval.

E2g: MR-11 nested modal notice and clipboard checks reached/passed before CI #52 failed at MR-12 incoming-link cancellation cleanup. Fixed cleanup synchronously; full regression pending. MR-06 unified editor has direct Design identity and PNG actions, actual canvas export, independent snapshot state and new browser checks; local/visual approval pending. Legacy root issues not closed.
