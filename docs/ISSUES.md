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

E2h legacy follow-up: CI #53 at 3f1a42c passed in full, including the shared-link correction and real PNG export. MR-08 draggable toolbox, MR-05 library header import/export, MR-07 normalized HEX/shorthand filtering, MR-11 legacy modal feedback and MR-12 main toolbox share implemented in root, plus reported RTL case arrows and interlude type inconsistency. MR-17 explicit SVG favicon added; direct favicon.ico probe may still 404, Chrome DevTools discovery probe remains benign. New root regression pending; operator approval not implied. MR-01/13 art polish, MR-04 legacy default, MR-02/03 legacy compare, MR-09 legacy fonts and MR-10 legacy exact error wording remain open. Unified editor has separate verified modern implementations where recorded.

E2i: CI #54 green verifies E2h root drag, sharing placement, HEX, RTL, interlude and modal visibility checks. MR-04 legacy Default, MR-10 precise persistent JSON errors and MR-02 independent legacy comparison settings implemented, browser verification pending. MR-03 ten complete candidates and MR-09 imported font management remain in unified editor; no duplicate legacy ten-frame/font system. MR-01/13 and creative quality, remaining integration and final local review open. Operator will review in one later checkpoint; no issue is manually approved yet.

E3b CI #57 green verifies creative SVG registry and hero variants. E3c refines styled-only bilingual sample copy, exhibition/pricing/footer differences and mobile typography hierarchy; existing root art issues MR-01/13 and visual acceptance remain open. No manual approval or full website delivery claimed.

E3d: CI #58 green. MR-13 root contact motif removed, abstract transition plates replaced by explanatory sequences, scroll fill and v21dots retained, root hero/contact heading sizes restrained; new hosted regression pending, aesthetic acceptance remains open. MR-01 unresolved: source search-window dots are static decorative markup and not confirmed as reported section-five bottom-right element. Final review must identify exact element (URL/section/screenshot or DOM selector) before a targeted correction; do not assume decorative search-window dots are the same issue. Manual-review requirements are maintained in LOCAL-CHECKPOINT.md.

## RC1 disposition — 2026-12-15
[CI #66](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896) passed at `99c2bda0f25854b2bf9650023e9e51085a8a5ecb`; supersedes historical pending hosted results. The historical MR table records reported issues, not current failure counts. None are manually closed without operator feedback. Use docs/LOCAL-CHECKPOINT.md for actions (not a second checklist).

| Issue(s) | Current disposition |
|---|---|
| MR-01 | Unidentified three-dot element; obtain exact route/section/variant/viewport and screenshot or selector. No fix claimed. |
| MR-02/03 | Independent two-candidate root comparison and up-to-ten detached editor candidates implemented; two live frames only. Real device performance/manual review pending. |
| MR-04/05/07/10/11/12 | Root and editor corrections implemented as applicable: reset, JSON, HEX, visible feedback and share placement; combined hosted suites green, local retest pending. |
| MR-06 | Root/editor identity and actual PNG board available; discoverability/visual review pending. |
| MR-08 | Root draggable toolbox and editor resizable panels implemented; physical touch/keyboard review pending. |
| MR-09 | Bounded local TTF/OTF/WOFF import in editor only, independent family/weight; WOFF2 unsupported. Local glyph/fallback review pending. |
| MR-13 | Curated styled art/copy and root transition/contact/H1 refinements implemented; aesthetic approval pending. |
| MR-14/15/16 | Unified editor primary; separate labs/routes documented. Local discovery and design verdict pending; no root production integration. |
| MR-17 | Explicit SVG favicon implemented; benign DevTools and possible favicon.ico probes documented. Local regression pending. |

Additional E4 safeguards (delivery readiness/retry, state isolation, keyboard continuity, mobile panel shortcuts, selection restore) verified in combined hosted suite. No release blocker reported by CI, but operator review and actual device/accessibility/aesthetic approval remain necessary.

## Phase 10 operator findings
UX-01 H: unclear first action / onboarding. UX-02 H: alpha-level interface and unfriendly interaction architecture, not primarily clutter. UX-03 H: actual free two-dimensional movement missing; current reorder and normal flow not sufficient. UX-04 H: previous automated green runs do not establish product quality; independent benchmark/visual/performance evidence required. All open; plan in UX-QUALITY.md and active ROADMAP. Previous MR issues retained.

## Phase 10 live discovery register (2026-12-15)
Maintain continuously: every reproducible problem, source-inspection concern, or actionable diagnostic class gets an ID, evidence, status and next action. Retain fixed entries; distinguish verified fixes from suspected defects and capabilities. Add review checks to LOCAL-CHECKPOINT.md. Raw heuristic flags are not confirmed bugs.

| ID | Priority / kind | Finding and evidence | Disposition / next action |
|---|---|---|---|
| UX-05 | H / confirmed | Quick Find Escape failed to close on search input, CI #72 visual-editor job | Fixed at 8472a8f; CI #73 passed. Preserve regression. |
| UX-06 | H / confirmed QA/workflow | Phone journey toggled an already revealed navigation panel after Guide, CI #72 UX evidence incomplete | Fixed conditional reveal and traceback output at 8472a8f; CI #73 UX passed. Preserve regression. |
| UX-07 | H / capability | Free offset retains native slot; no actual out-of-flow placement in P10c1 | Absolute parent-frame pilot added in P10c2; verification pending; more targets, resizing, reparenting and visual assessment remain open. |
| UX-08 | M / source inspection | Breakpoint change did not rebuild floating toolbar when movement modes differ | Update selection after geometry; verification pending. |
| UX-09 | M / source inspection | Free drag preview could exceed model's +/-480 px limit, then jump on commit | Align preview/model bound; verification pending. |
| UX-10 | M / source inspection | Font settling can alter native geometry after offset is applied | Reapply after document fonts ready with document/model guard; verification pending; actual local glyph/async font test needed. |
| UX-11 | M / diagnostic candidates | CI #73: 36 small-target state/profile flags, 34 clipped-control state/profile flags; each can contain multiple controls and false positives | Open triage. New selector/label aggregation in reviewer logs; fix real target/clipping issues. |
| UX-12 | M / diagnostic candidates | CI #73: two long-task flags, not yet attributed to specific interaction | Open; extend sustained editing/drag performance evidence. |
| UX-13 | H / evidence gap | CI captures images but assistant has not inspected actual binary images; no independent aesthetic verdict | Open; obtain accessible screenshot evidence. |
| UX-14 | H / capability | Absolute positioning still limited to split-hero three targets, inside original parent frame; no two-axis live resize or cross-container reparent | Open; next P10c slices. |

CI #73 at 8472a8f passed all four jobs, including actual pointer movement and responsive/export checks; official MCP #4 passed. 36 captures and 72 heuristic flags (not 72 confirmed defects). Earlier MR and UX-01–04 remain open for product/manual assessment.

### P10c3 triage
CI #74 editor, UX evidence and preservation passed; active-site still running at inspection, MCP #5 passed. UX #74: 40 screenshots, 80 heuristic state/profile flags (40 small-target, 38 clipped-control, 2 long-task). Same diagnostic category counts are not directly comparable across added states. Selector report shows recurring 22px help controls and truncated layer labels; smaller compare actions and project-name truncation also need review.
| ID | Kind | Finding | Disposition |
|---|---|---|---|
| UX-07 | Capability | Actual absolute placement previously missing | P10c2 editor/UX regression passed CI #74. Broader coverage and visual acceptance still open. |
| UX-08–10 | Source concerns | Toolbar/bounds/font updates implemented in P10c2 | CI #74 editor/UX passed; targeted font/differing-mode visual and edge cases still pending. |
| UX-15 | Confirmed geometry | Help controls 22px, repeated in selector report | Increase to 28px desktop/36px mobile, verify no header/panel regressions. Pending. |
| UX-16 | Confirmed truncation | Layer labels ellipsized despite available vertical space | Wrap labels; confirm long copy remains readable. Pending. |
| UX-17 | QA false positives | Modal-inert background controls and visually hidden radio inside sufficiently large clickable label counted | Exclude those from active target measurements; retain actual diagnostics. New counts require new comparable baseline. Pending. |
| UX-18 | Source concern | Legacy resize pointer could commit after selection/model change; canceled resize could leave stale expanded frame | Guard model/pointer and cancel across viewport/selection/render; restore all frame geometry. Pending. |
| UX-19 | Diagnostic candidate | Compare earlier/later controls, project name truncation | Inspect actual interactions and responsive layout during P10d; do not assume intentional ellipsis is a defect. Open. |
UX-14 remains open: two-axis resize and section intro eligibility expanded in P10c3, but arbitrary reparenting, other media/containers, direct selected-element drag and visual refinement pending.

### P10c4 triage
CI #74 and #75 passed all jobs; MCP #5 and #6 passed. #75 evidence 44 screenshots and 12 heuristic state/profile flags (6 clipped, 4 small-target, 2 long-task). Previous #74 counted 80 across 40 captures, but the revised modal/radio heuristic prevents direct comparison. UX-15/16/17 improvements are verified by new suite and disappearance of recurring help/layer targets from top candidates, not visual approval. UX-18 guard implemented and suite green; edge-case cancellation coverage expanded. UX-19 remains open: compare reorder controls (8 observations each), compare live checkbox (4), long text buttons (4), project button (2). UX-12 still two long-task observations. UX-13 actual image assessment pending.
| ID | Kind | Finding | Disposition |
|---|---|---|---|
| UX-20 | Capability | Move required toolbar handle; no direct selected-element drag | Implemented selected positioned element drag with threshold and gesture cancellation; hosted verification pending. |
| UX-21 | Capability | Grid snap lacked visible alignment feedback | Added frame/sibling edge and center snapping/temporary guides, Alt bypass, cleanup; verification pending. |
| UX-22 | Source concern | Cached geometry becomes stale during viewport changes/scroll during gesture | Cancel active gesture on viewport resize or scroll detected during move, restore draft geometry; verification pending. |
UX-14 still open for compatible cross-container placement, additional media/containers and polish.

### P10c5 triage
CI #76 all four jobs passed at f60b4e2; MCP #7 passed. UX-20–22 direct drag and gesture cancellation now have passing browser regressions; visual/touch guide assessment remains pending. UX-19 compare reorder and live checkbox target sizes addressed in this batch; project-name and long button labels remain open. UX-14 compatible reparent pilot extends only hero layers within their own section, preserving logical native group; arbitrary cross-section movement remains open.
| ID | Kind | Finding | Disposition |
|---|---|---|---|
| UX-23 | Capability | Absolute layers could not leave their original parent frame | Add allowlisted hero frame switch and responsive origin restoration, verify actual parent and export; pending. |
| UX-24 | Source concern | Reparented layer could break group order or exported mobile flow if native position lost | Restore origin markers before applying instance/group order and before export cloning; shared runtime reparent/restore; pending verification. |
| UX-25 | Source concern | Native group-order actions misleading for absolute-positioned layers | Suppress Inspector component order controls while absolute; pending verification. |
UX-12/13 sustained pointer tracing and actual independent image critique still open.

### P10c6 triage
CI #77 all four jobs passed at 854f177; MCP #8 passed. UX-23/24 frame switch, native origin restoration and responsive export browser checks verified; UX-25 implemented, visual review pending. UX-26 (capability): drag-to-reparent missing; add explicit Shift-drag destination highlight and allowlisted transfer on release, preserve native group and undo. Latest hosted verification pending. UX-12 sustained performance diagnosis and UX-13 actual image review remain open; compare and project-name candidates require further triage. No arbitrary cross-section transfers.

UX-27 (evidence gap): earlier bounded Guide trace did not measure repeated pointer editing. Independent probe now runs three trusted gestures on each desktop/laptop profile (including 4x CPU), logs iframe callback gap distributions, CDP deltas and undo checks. Pending hosted verification; no field INP or real display FPS claim. Keep UX-12 and UX-13 open until actual findings are evaluated.

### P10d1 triage
CI #79 at 87a54a0: visual-editor and preservation passed, active-site still running at inspection; independent UX job failed at browser installation before benchmark (Microsoft apt repository HTTP 403). MCP #9 passed at e5d8f8c; CI #78 canceled by newer push. UX-26 Shift-drag browser regression passed #79; UX-27 evidence still unavailable. UX-28 (CI infrastructure): unrelated apt repository failure blocks Playwright dependency setup; install pinned browser, verify launch first, install system dependencies only if actually needed. No dependency checks bypassed; latest verification pending. UX-29 (workflow/source): project manager previously mixed backup, always-visible name form, projects and concepts; move primary actions/current context above searchable lists, hide action form until explicitly requested, cancel without changing data, backups secondary. UX-19 project name: full accessible name/title and bounded two-line visual label; review very long names and remaining clipping. New hosted verification pending.

### P10d2 triage
CI #80 all four jobs passed at a8860d7; MCP #10 passed. UX-28 installation and UX-29 project manager regression verified. UX-27 sustained pointer evidence complete: 9 gestures/216 pointer moves, 3 profiles, median 16.7 ms and p95 16.8 ms callback gaps each; max 16.8/16.8/50 ms, no gaps strictly over 50 ms. CDP 109–110 layouts and 153–155 style recalcs per gesture: investigate unnecessary layout reads/writes under richer scenes, not proof of a user-visible bottleneck. UX #80 44 screenshots, 6 state/profile flags (4 clipped long text buttons and 2 long-task observations); no small-target flags. UX-12 and UX-13 remain open; no field INP or visual approval. UX-30 (workflow/performance): gallery rendered every section option as an iframe and lacked clear current/proposed distinction; now one focused renderer, compact catalogue, current/selected summary, search-safe Apply, sidebar context/current tags. Hosted verification pending. UX-31 (source concern): applying a selected option hidden by search can surprise operator; disable Apply until visible non-current selection. Pending. UX-19 long button clipping remains open, project/compare candidates no longer recurring.

### P10d3 triage
CI #81 at 9598957: visual-editor and preservation passed; UX evidence and active-site still running at inspection. MCP #11 passed. UX-30/31 functional gallery regressions verified. UX-32 (confirmed source/diagnostic): remaining recurring long-text clipping arises from component-list button overflow:hidden/ellipsis; use semantic kind and bounded readable summary with full accessible name/title, wrap text. UX-33 (workflow): secondary Inspector actions appear alongside primary controls; add disclosure groups, primary content/artwork/position/container controls open by default, secondary controls accessible by expansion, per-selection-kind preference outside draft. New browser/UX tests; hosted verification pending. UX-12/13/14 remain open; no final visual acceptance.

### P10d4 triage
CI #81 fully green. #82 editor, preservation and UX evidence passed; active-site still running at inspection. MCP #12 passed. #82: 52 screenshots, 2 long-task observations, no clipped-control or small-target flags. UX-32/33 regression verified (actual screenshot inspection also shows readable labels and disclosure). UX-13 evidence access resolved in part: downloaded actual CI #82 editor-reference artifact 16909930194, visually inspected desktop, mobile, responsive-container, integrated-library, projects and comparison-overview. Mobile 390px screenshot shows top chrome taking ~525px before canvas (including selection bar); visual issue even without geometric flags. Desktop has readable hierarchy but compact/small typography; comparison overview dense at 10 candidates. UX-34 (visual): excessive mobile chrome; consolidate secondary actions under More, compact workbar and canvas header; 390px geometry regression target <=440px before canvas for migrated project, pending. UX-35 (workflow): stored position/dimension can differ from clamped render without direct feedback; grouped numeric fields, rendered geometry and frame alignment controls, pending. UX-36 (visual): comparison density and repeated schematic cards; continue comparison workflow refinement. UX-12 long-task attribution and UX-14 remaining spatial scope open. Actual evidence access is now available, but whole-app visual and real-device acceptance are not complete.

### Unified canvas proposal triage
UX-37 (confirmed regression, CI #83 visual-editor): tests/editor.py:1675 asserts mobile canvas top <=440px; observed 443.296875px. Keep gate, improve mobile toolbar spacing; do not relax test merely to obtain green. Other three #83 jobs and MCP #13 passed. UX-38 (architectural limitation): schema-1 and registered component/group/section lists limit arbitrary drawing/type conversion/reparent and template parity. Proposed scene-tree model and migration in UNIFIED-CANVAS.md; no implementation yet. UX-12/13/14/34/36 and remaining P10 manual checks retained as carry-over, not silently closed.

UX-37 follow-up: CI #84 at 95d944c reproduced exactly 443.296875px (visual-editor failed; preservation, active-site and independent UX passed). Targeted mobile-only whitespace adjustment reduces header/workbar row gaps and vertical padding, plus canvas header padding, without reducing interactive control sizes or removing actions. Existing <=440px regression remains unchanged; test now prints measured canvas top even when passing. Hosted verification pending.

UX-37 verified fixed: #85 visual-editor log measured 421.30px at 390px viewport against 440px gate; all four jobs and MCP #14 passed at 596d917. UX-38 implementation initiated on separate feat/unified-canvas branch with generic nested scene and common compiler spike, not yet full draw/edit/template migration. P11a limits (capability): no persistent project save, no pointer draw/move/resize, no complex behavior, no media/tokens, no cross-engine hands-on comparison yet; P11b onward addresses these. No old issues silently closed.

UX-39 (CI infrastructure, confirmed): #87 unified-canvas job failed at setup, unable to resolve mistyped actions/upload-artifact SHA. Four legacy jobs passed. Corrected to existing verified pin; builder tests did not execute on #87. Await next CI, retain functional and visual gates.

UX-39 verified resolved for builder job in #88: unified-canvas passed, preservation passed, other legacy jobs still running at inspection. UX-40 (capability): initial spike had no drawing/direct manipulation/storage; P11b1 implements bounded position, canvas gestures, autosave and validated JSON backup, pending hosted verification. UX-41 (limitations): free positioning uses physical coordinates and basic parent-height reservation, no breakpoint anchors/content-aware constraints; sections drawn as normal flow by height, not arbitrary page positioning. Single local draft only, no multi-project revision isolation; malformed storage not overwritten without explicit replacement. Need touch/keyboard alternatives, reparent, responsive and richer QA.

UX-40 verified #89 all five jobs green; trusted drawing/move/resize/reload/export smoke passed. Actual #89 builder screenshots desktop and phone reviewed from artifact 16972128217. UX-42 (visual/functional): requested 390px preview silently shrank to panel width; use exact iframe width with stage scrolling. Fixed-width heading wraps poorly on mobile; editable mobile overrides now allow deliberate reflow, no automatic type-size change yet. UX-43: no reparent/reading order controls; add atomic Shift-drag transfer with destination highlight, explicit parent selector and earlier/later buttons. Reparent clears old parent-relative coordinates; preserves other mobile fields; undo restores complete prior tree. New hosted verification pending. Need finer breakpoint/anchor/fit sizing, touch, scroll, layout reserve for intrinsic height, keyboard/focus review.


- UX-44 (P11b3, capability): local raster images and navigation buttons added; browser verification pending. No arbitrary SVG/remote image source or action-button behaviors yet. Full palette/recipe inheritance, asset library and image sizing still open; retain for P11d/e.


UX-44 browser coverage verified in #91. UX-45 (layout capability): P11c1 adds fit/fill/fixed sizing, max width, container alignment/distribution, explicit grid columns and horizontal anchors; no intrinsic free-content height measurement, vertical anchoring or multi-selection yet. Physical anchors intentionally do not mirror in RTL. New geometry/export browser regression pending.


UX-46 (capability): multi-selection and atomic sibling operations implemented in P11c2. Free/mixed groups, cross-parent selection, group drag, magnetic snapping and exact reflow-free grouping remain open. Explicit toggle provides touch selection alternative, not real-device approval. Browser gate pending.


UX-47 (capability): P11c3 adds same-container snapping, transient guides and free-sibling batch drag; scope mismatch or mixed-flow selection blocks group movement. Resize/draw snapping, cross-parent multi-drag, intrinsic absolute-height reserve and real-device touch/focus remain open. Hosted tests pending. #92 active-site canceled, not failed; four other jobs passed.

UX-46 browser regression verified by CI #93 unified-canvas job (group/ungroup, duplication/delete, actual canvas and layer modifier selection, measured alignment/distribution and undo). Scope restrictions remain intentional.


UX-47 verified #94 all five jobs passed. UX-48 (layout): actual free-child height reservation and nested resize tracking implemented, static fallback remains; regression and real-device/large-tree performance pending. UX-49 (interaction): atomic free-sibling keyboard nudge, focus restore and coarse-pointer grip/scroll selection added; emulated/physical touch, vertical anchors, collision behavior and resize/draw snapping remain open.


UX-50 (confirmed CI regression): CI #95 failed unified-canvas at tests/builder.py:410: layer ArrowDown immediately after Undo expected top 108px, remained 100px; four other jobs passed. Suspected detached/stale srcdoc geometry during navigation. Explicit preview revision token and ready flag prevent geometry from using old documents. Keyboard nudges issued during reload are queued for the matching selection/scope and executed after the current revision attaches; subsequent edits or Play invalidate queued work. Keep original assertion and add deterministic same-task Undo/nudge regression, plus emulated touch-grip test. Independently recomputed SHA-256 of exact export runtime (matches pinned value). No test bypass. Hosted verification pending. Physical device approval still outstanding. P11d awaits this gate.


UX-50 verified resolved in #96 unified-canvas job (original keyboard assertion plus deterministic reload race and emulated touch grip). UX-48/49 intrinsic export and emulated touch verified; physical touch and broader responsive/performance diagnostics remain open. UX-51 (inspector usability): replace long property list with five contextual tabs and keyboard navigation. New browser and visual verification pending; full shared palette/behavior integration not yet implemented.


UX-51 verified #97 unified-canvas. UX-52 (capability): existing design library now usable per object through validated resolved snapshots; no global inheritance or imported fonts/custom palettes yet. Code view read-only and exact export. Full recipe visual quality, contrast on arbitrary art and browser verification remain open.

Direct exhaustive adapter check: loaded canonical palette, color math, semantic tokens, recipes and StyleEngine; validated 11,520 combinations (96 palettes × light/dark × four color roles and 14 recipes × box/button × opaque/auto). Lowest resolved opaque foreground/fill contrast 4.5068:1; this is not a contrast guarantee for translucent materials over arbitrary artwork or full accessibility conformance. All model validation checks passed.


UX-52 verified by #98 unified-canvas. UX-53 (component library): cards, nav and single native disclosure implemented with editable children; exclusive multi-item accordion, carousel/tabs/gallery, reusable instances, and full visual quality remain open. Browser verification pending.


UX-53 verified by CI #99 unified-canvas. UX-54 (tabs): editable panels and keyboard-accessible Play/export added; fixed script hash independently checked by hosted test. Visual quality, nested interactive behavior and broader accessibility checks pending. Carousel/gallery and reusable instances outstanding.


UX-54 verified by CI #100 unified-canvas. UX-55: manual carousel and editable gallery added; swipe/lightbox, richer variants, reuse and visual/a11y verification remain open.


UX-55 verified CI #101 all jobs passed. UX-56 reusable components: portable snapshot library implemented, linked instance synchronization not yet implemented. Independent copy semantics and external-link reset explicitly documented. Browser verification pending.


UX-56 verified CI #102 all jobs passed. UX-57 project palette roles implemented with opt-in bindings and partial local overrides. Remaining: automatic role assignment, linked material/typography tokens, custom palette management, linked master instances and contrast review. Browser verification pending.


UX-57 verified CI #103 unified-canvas. UX-58 linked masters: explicit project-scoped publish and property overrides implemented; structural changes require detach, no nested linked instances or live cross-project synchronization. Full browser and visual verification pending.


UX-58 verified CI #104 unified-canvas. UX-59 composition migration pilot: 17/41 native variant definitions; actual visual/interaction parity not yet established. Legacy retained, remaining variants and asset/locale fidelity pending.


UX-59 CI #105 unified-canvas verified initial migration. UX-60: 41/41 native variant coverage, 5 presets, direct structural/export checks passed; exact visual fidelity, semantic matrix, original stage/index behavior and palette-aware vector art remain unresolved. Next migration of schema-1 projects and fidelity improvements. Browser verification pending.


UX-60 CI #106 unified-canvas verified full catalogue/presets. UX-61 legacy conversion: initial non-destructive JSON adapter with explicit field-level report, incomplete fidelity and unsupported legacy settings documented. Native multi-project/concept management, full asset/font migration and visual parity remain open. Browser verification pending.


UX-61 verified CI #107 all jobs passed. UX-62 native workspace: project and concept management, static compare and portable backup implemented; browser verification pending. Real quota failures, concurrent tab conflicts and multi-page management require additional evidence; comparison does not execute visitor scripts.


UX-62 verified CI #108 all jobs passed. UX-63 custom scene palettes and project-aware trusted vector studies implemented; custom palette material support, typography/identity migration, art-specific contrast and visual parity still open. Browser verification pending.


UX-63 CI #109 unified-canvas verified. UX-64 imported fonts and insertable identity: implemented native assets, offline font CSS and fallback, pending browser verification and legacy typography migration. Full identity board, WOFF2 and portable font packages remain outstanding.


UX-64: CI #110 stopped at computed font-family quote serialization (expected alias present); test corrected, load and export checks retained. UX-65: legacy font records and role weights mapped with bounds and report, actual binary loading and complete typography parity pending. Native role weight controls added; explicit local values override defaults.


UX-64/65: CI #111 unified-canvas passed repaired font test and migration. UX-66: guided onboarding, searchable inspector and contextual field help implemented; coverage of static controls and visual/docking refinement still open. Browser verification pending.


UX-66 CI #112 unified-canvas passed. UX-67 selection quick actions implemented; full browser gesture regression, touch positioning and contextual inspector docking still pending. Expanded menu is opt-in to reduce interference with canvas movement.


UX-67 verified CI #113 unified-canvas. UX-68 workspace panels and layer navigation implemented; mobile and desktop browser regression pending. True draggable/dockable inspector, richer layer keyboard semantics and visual review remain open.


UX-68 CI #114 unified-canvas passed. UX-69 direct text editing, visual zoom and hand navigation implemented; integrated browser verification and physical touch review pending. Fixed zoom increments rather than infinite canvas; exported scene remains unchanged by navigation.


UX-69 CI #115 unified-canvas passed. UX-70 template fidelity: weighted grid tracks, responsive image framing and nearest semantic surface text bindings implemented; direct full variant coverage passed, browser verification pending. Exact visual parity and some behavior mappings remain open.


UX-70 CI #116 passed. UX-71 native semantic table and process tab presentations implemented; direct full catalogue passed, hosted browser verification pending. Contact form interaction, independent visual evidence and precise visual parity remain open.


UX-71 CI #117 unified-canvas passed. UX-72 native preview-only forms implemented, direct validation passed, hosted browser verification pending. No submission backend, field-level canvas dragging or actual multi-step wizard; contact forms explicitly local preview only. Visual parity and QA remain open.


UX-72 CI #118 unified-canvas passed. UX-73 independent release QA harness added; initial evidence not yet available. Triage concrete findings before claiming release readiness. Automated geometry/axe scans do not replace manual review.


UX-73 CI #119 baseline complete: all six jobs green, 204 cases, no export overflow, 4 identical canvas-hint contrast violations. UX-74 corrections: darken muted copy, give layers named group role, enlarge narrow-screen layer/link/summary targets, mobile immersive art in flow; gates for zero confirmed axe violations and overflow now enabled. Verification pending. Incomplete axe rules remain diagnostic; screenshot parity and physical touch review not signed off.


UX-74: CI #120 independent unified-canvas QA and functional builder passed at inspection. UX-75 (source-inspection usability issue): narrow stacked layout lacked direct panel navigation and a return path; mobile-only panel jumps, sticky return controls and focus/scroll regression added. Hosted and physical touch verification pending. No scene changes.


UX-75: CI #121 independent QA and functional builder passed at inspection. UX-76 (source-inspection help gap): static project/library actions and fields lacked contextual guidance. Added explicit section dialogs, field help, dynamic variant descriptions and static action titles; new hosted regression pending. Physical touch review and complete dynamic-control coverage remain open.


UX-76: expanded library help committed; CI #122 independent QA still running at inspection. UX-77 (workspace ergonomics): desktop side panels previously had fixed widths. Added accessible bounded splitters, keyboard/pointer resizing and session-local width retention on collapse, with fixed-preview/scene-invariance regression. Hosted verification, free-floating inspector and physical interaction review pending.


UX-77: splitter regression CI #123 running at inspection. UX-78 (workspace ergonomics): added floating/docked inspector, movement controls, bounded position, versioned chrome preference storage and reset. New browser regression pending; left dock remains docked only, visibility is session-local, physical interaction review pending.


UX-77/78: CI #124 green across all six jobs, including combined splitter, floating inspector and preference regression. UX-79: editor chrome hierarchy and visible save/mode feedback improved; new browser regression and screenshot review pending. No claim of final visual quality.


UX-79: CI #125 running at inspection. UX-80: blank-start guidance and discoverable native template gallery added; actual preview/locale/width, safe cancellation, and existing section picker handoff. New hosted regression pending; visual quality and full gallery apply flow still need evidence.


UX-80: gallery regression pending; added successful application coverage. UX-81: native component discovery previously relied on a small dropdown; searchable categorized component browser with real default specimen and guarded insertion added. New hosted regression and screenshot review pending. Existing saved/linked libraries unchanged.


UX-81: CI #127 running. UX-82: destination-aware specimen and toolbar drag-to-container added; normal history path, script-disabled preview, guarded target, invalid-drop cancellation. Browser regression pending; physical touch/cross-browser and absolute drop geometry remain open.


### P11f6j follow-up — component search Escape
CI #127 independent QA failed at the no-results search Escape/focus assertion before the render matrix; unified-canvas and preservation passed. Explicitly handle Escape at the browser dialog boundary (including native search fields), restore opener/drag-grip focus, and assert actual closure before focus. The likely native search Escape interception is addressed but root cause and fix are not browser-confirmed yet. All earlier regression assertions retained. Hosted verification required before closing UX-81/82.


### P11f6j verification follow-up — advanced picker navigation
CI #129 core unified-canvas, preservation, legacy visual-editor and UX evidence passed; active-site running at inspection. Independent QA passed the earlier Escape/focus, searchable component browser, context toggle, drag insertion/undo and successful Persian gallery apply assertions, then timed out attempting to select English in a collapsed advanced template picker. Corrected the test sequence to select EN only after the existing explicit picker-open action, and added value/scene-locale assertions. This is a test navigation correction, not an application workaround or removal of assertions. Full independent render/axe matrix was not reached; hosted rerun required. Precise absolute drop placement remains deferred until the accumulated regression suite is green.


UX-82 follow-up: explicit bounded free placement alongside flow; new zoomed-drop and undo regression authored. Browser confirmation and operator review pending.


### P11f6k verification correction — CSS-zoom drop coordinates
CI #131 finished with five of six jobs passing; independent QA stopped at the zoomed free-placement marker visibility assertion. Reproduced Playwright's nested-frame bounding-box mismatch in a local minimal Chromium fixture: at 125% CSS zoom, a physical iframe x=165.25 and width=487.5 were reported as x=132.2 and width=390.4 for the nested page. The prior test therefore aimed outside the actual iframe. Updated QA to project parent-local coordinates through the real iframe rectangle and assert both zoom factors and outer/inner hit targets before moving the real pointer. Retained marker, geometry, width and undo assertions, and added an outside-canvas cancellation regression. Application code unchanged; full integrated CI is still required, not inferred from the minimal reproduction. Precision enhancements deferred until the accumulated gate passes.


### P11f6l — selectable precision nudge increments
Added editor-only 1/4/8/16px nudge selector, default 8px; Shift+arrow moves three increments (preserving existing 24px default), shared by canvas key handling, Layers key handling and inspector nudge buttons. No scene schema, compiler, storage or legacy changes; preference is session-local. Alt+Up/Down remains Layers navigation; existing free-object/scope/bounds guard remains authoritative. Browser regression adds 1px and Shift+3px position assertions and independent undo verification after the zoomed placement test. Hosted verification pending.


### P11f7a — native composition fidelity: spacing and hero proportion
Compared native scene definitions against legacy master/composition styles. Native sections now use a 1280px outer measure, more deliberate desktop cadence, reduced double mobile gutters, and responsive spacing. Split hero gains a 4:3 art frame (16:9 mobile), wider desktop gap and centered copy column with mobile height reset. Centered hero copy and body have bounded measures; masthead variation and RTL heading line-height are more intentional. Headlines remain at or below 48px rather than reproducing the legacy manifesto's oversized type. All values remain ordinary editable scene properties; no imported CSS/HTML, new schema or legacy changes. Added structural checks for all five hero variants in both locales; the existing 204-case render/overflow and accessibility gates and ten paired captures remain. Source-based refinement, not pixel parity or visual sign-off. New hosted verification pending.


### P11f7b — services, cases and pricing composition fidelity
CI #134 independent QA verification step and artifact upload passed before job cleanup, preservation and visual-editor passed. Source-based refinement against the legacy master and composition variants. Services list now has a distinct four-column editorial row with responsive stacking; service cards gain deliberate padding and bento lead height resets on mobile. Featured portfolio uses 8:5 art/copy columns, 16:9 lead artwork, centered copy and wide supporting case artwork with mobile framing; grid/exhibition/index artwork frames differ by variant and breakpoint. Editorial pricing has explicit weighted content columns, while the focused middle plan retains emphasis on desktop without forced height on mobile. Existing scene nodes, migration capture mappings, localized copy, interactions and palette bindings preserved. No renderer or schema changes, and no legacy modifications. Added bilingual structural assertions; full 204-case export and accessibility matrix remains mandatory. Actual screenshot parity/visual review and new hosted regression remain open.


### P11f7c — remaining native section composition refinements
CI #135 independent QA, core canvas, UX evidence, visual-editor and preservation passed; active-site pending at inspection. Refined studio column balance and principle grouping, editorial headline measure and Persian line-height; process stage panels use an editable weighted split with compact art and responsive stacking (diagram retains centered content); insights variants use distinct lead, compact and mobile art framing; contact split favors the form and narrows minimal presentation, with responsive form container padding; footer directory has an explicit weighted grid and mobile stack, signature type reduced to 48px, centered copy aligned. Existing native component behavior, localized copy, media/group capture keys and offline export retained. No scene schema, renderer, legacy site or saved project changes. Bilingual structural assertions added; full 204-case render/axe suite still required. This completes the planned first source-based pass over ten sections, not a visual parity or operator sign-off. Next: release-candidate evidence, remaining editor ergonomics and consolidated manual review checklist.


### P11f7c follow-up — process panel construction and candidate review draft
CI #136 independent QA failed before the full matrix at missing process-panel tracks; preservation passed. Root cause: each WPScene.command clones the document, so plain(p,desc) invalidated the cached panel reference before later grid/diagram alignment mutations. Resolve the panel only after adding the copy; retain the same structural assertions and add all four process variants in both locales (32 stage panels, exact four per variant). No schema or legacy changes. Drafted docs/UNIFIED-CANVAS-REVIEW.md with explicit release gates and single-session operator checks; not activated until corrected CI and actual evidence review. Full QA remains pending, and operator review is not requested yet.


### P11f8a — release evidence and compact mobile workspace
CI #137 independent QA verification passed. Downloaded artifact 17005283630 and read report.json: 204 cases, 10 pairs, 14 axe scans, zero confirmed violations/overflow/errors, incomplete color-contrast on editor controls only, max load 47ms and compile 3.1ms (runner measurements). Visually inspected actual desktop populated editor, component-browser and narrow editor screenshots. Desktop chrome broadly orderly; contextual specimen can be clipped horizontally at actual canvas width (scrollable; retain exact width for now). Narrow 390px editor screenshot had canvas top about 744px, materially reducing usable editing area despite zero horizontal overflow. Added narrow-only More / More tools toggles with accessible state, existing controls retained and guide/drag handoff reveals relevant group; keep width/zoom and primary tools visible. Added <=520px populated canvas-top gate and expand/collapse invariance regression; new screenshot and physical input review pending. Added explicit --builder launcher flag without changing default root/workspace behavior, and corrected stale prototype/legacy route guidance. No release approval; new CI required. The previous native render suite passed, but actual full paired screenshot review is still outstanding.


### P11f8a verification follow-up — touch navigation and actual visual evidence
CI #138 completed five of six jobs successfully (independent QA, preservation, legacy visual-editor, active-site and editor-ux-evidence). Core unified-canvas failed solely at the old touch test trying to tap hidden Snap; updated the test to open More tools, assert expanded state, toggle Snap off, assert state, collapse tools and retain all original touch movement assertions. Application unchanged. Downloaded and inspected artifact 17006841330: report.json confirms 204 cases, 10 pairs, 14 axe scans, zero confirmed violations, zero overflow, zero errors, incomplete color-contrast diagnostics, max load 132ms, max compile 3ms on CI runner. Actual populated mobile screenshot shows canvas begins at 344px (previous ~744px), with usable header, panel jumps and controls; independent measurement is 344px vs <=520 gate. Inspected ten paired top-of-page captures (five EN desktop and five FA dark mobile) and native desktop full-page overviews; distinct preset hierarchies, restrained headings and legible dark RTL appear intact. Legacy review chrome consumes substantial screenshot height, so direct pixel or whole-page parity is not established. Remaining aesthetic concerns: header variants are less differentiated than legacy, contained wide artwork sometimes looks undersized, cinematic composition is substantially taller; record as operator visual review items, not confirmed functional defects. Full-section visual sign-off and physical input/cross-browser remain open. Candidate review stays draft until all six jobs are green; no merge/deploy.


### P11f9 — operator-requested spotlight tour and tooltips
Previously verified CI #139 was green; operator requested an in-context spotlight tour and comprehensive tooltips before review. Implemented viewport-sized native modal guide with a live target cutout and black overlay, adaptive explanatory card, ten steps, navigation, focus recovery, compact panel reveal and missing-tab fallback. Added editor-wide static/dynamic tooltip annotation, specific operation descriptions, hover/focus tooltip and native iframe chrome titles. Existing contextual question-mark help retained. No changes to scene schema or exports. Expanded core and independent QA for tour geometry, full step sequence, non-mutation, tooltip audit, dismissal and narrow workflow. Review is temporarily held for new CI and screenshots. See docs/SPOTLIGHT-GUIDE.md.


### P12a — UC-01 FIX and guided workspace redesign
Operator rejected generic UI and simultaneous decisions; asked for SudoMedia calculator colors, square controls, premium desktop software ribbon, step-by-step project/source/structure and subsequent design workflow, icons and animated explanatory tooltips. Manual review suspended. Verified calculator/style.css at d630404 red #F23C41 and navy #101D38. Researched Office ribbon, Framer layouts, Figma auto layout, Webflow navigator; sources and complete staged plan in docs/GUIDED-WORKSPACE.md. Initial guided opt-in /builder/?workflow=guided implements real project creation/open/resume, blank/template starting point, stage ribbon and reversible navigation, neutral preview-only structure canvas, square red/navy chrome, initial icons and CSS tooltip examples with reduced-motion fallback. Existing verified /builder/ remains available; no default cutover until full migration. Added browser regression for actual project/scene/stage invariance. Remaining: full stage-specific UI/controls, source/template flow regression, icon and animated tooltip expansion, stage-aware guide, actual visual critique and final detailed checklist. No manual review requested, no merge/deployment.


### P12b — structural workspace and visual geometry controls
CI #143 core and independent QA passed (five jobs green; active-site pending at initial inspection). Downloaded actual guided-structure screenshot from artifact 17135522962: new palette and ribbon are present, but generic inspector remains too dense and selection chrome green. Added visual Stack/Row/Grid, Fill/Fit/Fixed and Flow/Free controls mapped to existing native selects and undoable scene commands, meaningful diagrams with hover animation and reduced-motion fallback, stage-scoped structural inspector tabs, advanced geometry disclosure, layer icons, faint drawing-paper grid and red selection chrome. Structure hides component libraries and unrelated controls; All tools and property search still reveal existing options. No schema/renderer/export changes. Added tests for actual layout command, animated tooltip, advanced geometry and nested box insertion/undo. More stage-specific design/content, start flow, visual quality and mobile work remain. New CI pending; no operator review.


### P12c1 — component conversion in the guided content stage
CI #144 all six jobs passed on cc8f707 (https://github.com/FouadSarhadi/web-palette/actions/runs/50098444915). Added an explicit Choose component type action for selected independent box/group placeholders in the Components stage. Reused the existing searchable component browser in conversion mode, with a read-only in-context candidate compiled from WPScene.command, per-type incompatibility messages, disabled invalid conversion, separate confirmation and hidden drag action. Retain the object ID, compatible layout and existing children; interactive groups may require stack layout, and incompatible child structures are rejected rather than silently discarded. Existing insert mode and direct type selector remain available in All tools. Components stage focuses Content/Layout, hides unrelated design/behavior tabs, adds browser icons and a compact conversion shelf. Tests cover preview/cancel invariance, heading conversion with unchanged geometry, undo, and rejection for a populated box. No renderer, storage schema, legacy, or export changes. New CI pending; review suspended. Next: stage-specific visual design and responsive controls.


### P12c2 — focused guided visual design
CI #145 independent QA, core canvas, preservation, UX evidence and legacy visual editor passed on d3d8484; active-site still running when inspected. Design stage now groups real existing controls into Colors, Style, Typography and Identity; separates page-wide settings from selected-object styling, adds a direct Project settings action, expandable custom palette controls, compact color swatches and searchable palette previews for project/local palettes. Choosing a candidate remains non-mutating until the existing explicit Apply action. All tools remains an escape hatch; property search reveals hidden controls. No renderer, schema, project storage or legacy changes. Added guided browser checks for scope, category visibility, custom disclosure, non-mutating palette choice, Apply/undo, font and identity access. CI and actual visual review of this slice pending. Next: richer material and typography previews, responsive and interactions stages, then guided review/export and onboarding. Manual review still suspended.


### P12c3 — actual material and typography specimens
CI #146 core canvas, independent QA, preservation and legacy visual editor passed on 13d0bd1; UX evidence/active-site still in progress when checked. Added reusable preview dialog from shared and local material and font-family fields. Material uses real canonical WPScene.command + WPBuilderDesign.material on a candidate scene and renders the selected object in page context; typography uses actual embedded fonts and project typography in an isolated bilingual sample. Preview is read-only, no scene mutation until Apply, stale scene/selection guard, Escape/close, normal existing undoable operation, no new dependencies or renderer schema. Added regression for rendered serif font, material candidate, preview/cancel invariance, apply and undo; new CI and screenshot inspection pending. Next: dedicated responsive workspace, interactions and review/export, onboarding and final visual verification. Manual review remains suspended.


### P12d1 — guided responsive workspace
CI #147 on 113ad05: five of six jobs passed at inspection; active-site was still running. Responsive stage adds explicit Fit/1440/768/390/320 preview width controls, independent base/mobile editing scope cards, mismatch notice and selected-object inheritance guidance. Existing canonical layout fields, mobile reset, undo, width and scene renderer are reused; no additional breakpoint or storage schema. Focused Layout tab and existing All tools/search escape hatch. Added browser regression for non-mutating width/scope switches, mobile gap override, reset and undo, and screenshot capture. New CI, narrow/device and visual assessment pending. Next: interactions and review/export, onboarding, full verification and consolidated manual review. No main merge or operator review.


### P12d2 — guided interactions and markup review
CI #148 at 578f87d: responsive regression, core canvas, preservation, editor UX evidence and legacy visual editor passed; active-site still running at inspection. Added focused Behavior/HTML inspector, existing-object local-fragment destination picker, direct Build/Play switch, Page metadata shortcut and limited markup review (missing local destinations, empty page metadata and image alternative-text review, explicitly not full accessibility certification). Review findings select the object and appropriate inspector, including from Play. Multi-selection retains existing Type/Layout fallback. Existing commands, renderer, scene schema, storage, runtime and undo are unchanged; new independent QA cases cover link apply/undo, missing-target review/jump, metadata, mode switching and scene invariance. New CI and screenshot inspection pending. Next: dedicated Review/export, onboarding, full visual/device and regression verification, then consolidated manual review. Main unchanged; no operator review requested.


### P12d3 — guided review and exports
CI #149 at 53298bd: preservation and legacy visual editor passed at initial inspection; remaining jobs in progress. Review stage presents Build/visitor preview/raw HTML modes, existing viewport width buttons, object count and limited markup findings, a shortcut to the existing saved concepts workflow, standalone HTML, current-scene JSON and saved-project JSON. Project export follows the canonical save status/disabled state; unsaved drafts retain Scene JSON access. No duplicate renderer, export implementation, schema, or storage. Added independent QA for mode/width changes, exact code-to-downloaded-HTML equality, JSON export, navigation to findings/concepts and scene invariance. Hosted tests and visual inspection pending. Next: contextual onboarding, file entry/resume and full visual/device/QA, then consolidated manual review. Main unchanged.


### P12d4 — stage onboarding and project resume
CI #150 at 3e8f8cc: preservation passed at initial inspection; other jobs running. Added contextual two/three-step tours for each stage using the existing spotlight guide (global guide remains available), independent per-project last-stage preference in localStorage, entry dialog current/selected project details and native project JSON import as a separate copy. Preferences never change scene or backup formats; invalid/unavailable preference storage falls back to Structure. Existing import validation, project limits, unique naming and save pipeline reused. Added regression for stage guide navigation/focus, scene invariance, reload/resume, import-as-copy and per-project stage restoration. Hosted verification and visual assessment pending. Next: comprehensive stage, device, accessibility, screenshot and migration QA before default switch and consolidated operator review. Main unchanged.


### P12e1 — screenshot-led chrome polish and integrated stage matrix
CI #151 on 8cadb0b: independent QA (including resume/import), core canvas, editor UX evidence, preservation and legacy visual editor passed; active-site still running at inspection. Downloaded actual CI #150 artifact 17140356729 and inspected all eight guided screenshots. The prior 204 export cases, ten comparison pairs, fourteen axe scans, zero reported violations/overflow and no errors passed; color-contrast incomplete remains. Visual findings: duplicated project/preview commands, inconsistent legacy green dialog actions, tiny inspector labels and generic navigation density. Removed duplicate start commands from focused stages (File and All tools remain), duplicate viewport controls from Responsive/Review and duplicate review export/view commands; unified modal accents/shape, improved hierarchy and navigation grouping. Added independent 36-case guided stage matrix (EN/FA templates × 1440/768/390 × six stages), 24 captures, six diagnostic axe scans and mobile stage-guide focus/scene invariance checks. Existing export/legacy hard gates unchanged. New CI and screenshots pending; no aesthetic, device or accessibility approval. Next triage actual matrix results, fix findings, verify all six jobs and default migration before manual review.


### P12e2 — narrow-screen density and accessibility gate
CI #152 at b1d78c9 fully green (all six jobs). Downloaded artifact 17138599193; independently parsed report.json and inspected 24 desktop/mobile EN/FA stage screenshots. All 36 guided configurations and 204 export cases passed; no root overflow, duplicate IDs or reported axe violations across 14 existing plus six guided scans. Color-contrast incomplete remains. Six guided matrix configurations showed a single undersized interaction target (#workflow-semantic-summary). Mobile screenshots also show persistent expanded canvas tools after guide use and review controls crowding the preview. Increased disclosure hit area, compacted header and panel navigation on narrow screens, collapse expanded toolbars on stage transitions, moved secondary review/check/export controls behind an accessible disclosure on mobile with guide-target reveal. Expanded matrix to 48 configurations (adds 320px), 24 guided axe scans across EN/FA desktop and mobile with a new zero-violation gate, and mobile disclosure/tour checks. New CI pending; keep guided opt-in until verification and further visual inspection. Remaining: migration/default switch, cross-mode preservation and consolidated manual review.


### P12e3 — cross-workspace preservation and explicit fallback
CI #153 on 04cd83e: preservation, core canvas, editor UX evidence and legacy visual editor passed at inspection; independent expanded guided QA and active-site remained in progress. Added explicit /builder/?workflow=classic fallback from the guided File dialog, route documentation, and save-state guard for interface switching (pending/error/blocked workspace must be resolved or backed up first). Guided remains opt-in until the all-stage gate is confirmed. Added real same-context guided→classic→guided browser round trip: preserve project identity, saved concept, exact scene and canonical rendered HTML, edit in classic, then verify guided resumes its previous stage with the updated scene. No project migration, duplicated storage or export changes. New CI pending. Next: inspect #153 findings and #154 round-trip; switch default only when verified, retain explicit classic and separate legacy routes, then consolidated manual review. Main unchanged.


### P12e4 / P12f — guided default and consolidated review candidate
CI #154 on 26f3179 fully green: all six jobs including guided/classic round-trip with saved concept, exact scene/compiler preservation, classic edit and stage resume; 48 guided configurations, 204 export render cases, 38 axe scans with no reported violations. Set /builder/ to guided by default; retain /builder/?workflow=guided alias and /builder/?workflow=classic fallback. Existing core and legacy regression runs use explicit classic route; guided end-to-end now starts at bare default URL. Update route directory, README and route documentation. Replace active review with a single 17-task checklist in docs/UNIFIED-CANVAS-REVIEW.md and preserve P11 checklist as historical regression. Final candidate CI and latest visual inspection pending; do not start operator review until verified. No schema/storage/compiler changes or main merge.

### P12 operator discoveries — 2026-12-18

| ID | Severity / evidence | Resolution and remaining work |
|---|---|---|
| P12-R1 | Medium · operator 01, source hover cascade and duplicate tours | Guided primary hover and guide colors corrected, one stage launcher. Browser hover assertion and screenshot passed. Classic walkthrough retained. Check remaining secondary chrome visually. |
| P12-R2 | Medium · operator 02 and additional text feedback | Per-object RTL/LTR/auto in content, inline and Fonts, Persian system stack and specimen, italics, decoration, tracking, justify. Inline undo and exported CSS checked. Local fonts vary by device. Per-range rich text remains open. |
| P12-R3 | Medium · operator 03 and prior ancestor assertion | Search now lists exact matching rows for substring queries. Both browser suites for core and review fixtures verify matches. Clear restores the tree. |
| P12-R4 | Medium · operator 03/05, design judgment | Dedicated layer symbols, revised guide copy and layout-specific motion with reduced-motion fallback. Further usability and motion review open. HTML element exposed beside content with contextual help and original HTML tab preserved. Tag change verified in exported DOM. |
| P12-R5 | High · operator 06, srcdoc base URL | Play intercepts fragment activation and focuses and scrolls within preview. Real button navigation tested without embedded editor. External destinations remain outside the scene link contract. |
| P12-R6 | High · operator 09, bound-only behavior | Inspectable page role hierarchy with stable IDs, linked-only alternative and undoable surface treatment. Tested nested roles, new text binding, undo/redo, material assignment and ten themed template outputs. Material application is a snapshot. Reapply for later additions. Local colors can be replaced in whole-page mode. |
| P12-R7 | Medium · confirmed short-page screenshot | Renderer painted white below dark root. Use effective page fill for body. Verified at 320, 390 and 768 px and reviewed 390 px capture. |

### P13 live design findings

| ID | Evidence and severity | Resolution / next check |
|---|---|---|
| P13-01 | High, source inspection. Template changes reset the whole scene and undo history. | Separate one-section operation with validation and undo. Full template load remains an explicit reset. |
| P13-02 | Medium, source and browser. Styling controls split across page and object tools. | Live design consolidates palette, theme, mode, tone and material preview. Material output is a snapshot. Legacy shape and surface controls remain separate. |
| P13-03 | High, capability. Rebuilding children can orphan links or discard edited content. | Preserve unique name/type matches and section IDs. Block broken inbound links and linked instances. Acknowledge missing items and unresolved destinations before Apply. Semantic slot mapping and a detailed content diff remain open. |
| P13-04 | Medium, screenshot. Template wrapper fills leaked through after automatic binding, and an unnecessary acknowledgement appeared. | Build template roles before enabling future auto-binding. Restore hidden label behavior. Regression covers both. |
| P13-05 | High, local test. Windows line endings in embedded runtime code broke export parity. | Normalize compiler runtime source and pin file EOL. Exercise CRLF delivery in the FA path and retain full standalone comparison. |
| P13-06 | High, isolated blank-project browser check. Live design stayed disabled after workspace creation. | Remove stale busy-state flag on the launcher. Header inert state and action guard cover the busy period. Retest insertion immediately after creation. |

P13-07 · High, renamed content loss. A rename broke match-by-name. Stable slots now use the final generated tree after an initial stale-root regression was caught and corrected. EN/FA replacement tests preserve renamed heading copy. Older scenes lacking slots still require original names. Duplicate keys remain intentionally unmatched.

### P13 operator follow-up
- R02/03/04 · high, operator. Selection colors were mixed with materials. Separated selection palette from recipes and added one-command subtree colors with local artwork. Reviewed actual Hero result. Branch palettes are snapshots, not inheritance for future additions.
- R05/06 · high, operator. Section switch hard to find. Direct Components, quick action and layer context entry. Shared artwork library remains distinct and still needs contextual curation.
- R06 · medium, operator. Added layer reveal, double-click jump, slow rename, F2 and right-click clipboard and movement. Test caught repeat-click confusion after switching selection. Guard subsequent clicks against changed selection.
- R07 · high, operator. Added in-page destinations beside content and in button preview. External actions remain outside the local fragment contract.
- R10 · medium, operator. Spacing labels, vertical margin, per-layer palette, identity insertion and quick actions improved. Templates, libraries, button states and visual polish remain open.
- R10-scroll · high, source and browser. Preview regeneration reset scroll. Restore scroll on attach. Verified nonzero position after reordering.
- R10-play · high, operator. Nested editor reported again. Added navigation interception and auxiliary click handling. Starter template visible links stayed inside the preview locally. Exact operator sequence unresolved.

R06-jump · CI 50305888386 failed the footer viewport assertion. Stabilized layer position and deferred jumps while loading. Local retest passed.

P14-01 · medium, screenshot. Destination card preview clipped to the image. Fit actual canvas preview to component bounds and center it. Reviewed corrected capture.
P14-02 · medium, screenshot. Quick edit exposed an empty Identity tab on layers. Limit Identity to the page and label its location.
P14-03 · high, capability. New native children and matched section replacements lost branch palettes. Persist section colors, respect them in button editing and offer page rebinding. EN/FA native addition, replacement and reset tested. Existing copies, manually moved objects and saved components keep their own overrides.

### P14 feedback and P15 register
R10-play closed by operator R09. Retain the Play regression tests.

| ID | Severity / evidence | Next action |
|---|---|---|
| P15-01 | High · operator reports Properties bottom inaccessible | Reproduce at short heights, fix scrolling and keyboard reach |
| P15-02 | High · operator reports numeric typing stops while arrows work | Capture exact field and sequence, test draft validation and focus |
| P15-03 | High · source confirms scalar spacing and limited width modes | Expand spacing and units with backward-compatible layout model |
| P15-04 | High · source confirms 250000-byte checks and additional data budgets | Remove upload cap with safe asset persistence and round-trip tests |
| P15-05 | Medium · capability, layer menu missing from canvas | Share contextual commands and preserve text and Play menus |
| P15-06 | High · capability, local fragments and read-only code | URL actions and isolated per-element code workflow |
| P15-07 | High · capability and operator judgment | Border, opacity, blur, lighting, shadow, glow, material quality and real refraction |
| P15-08 | High · operator R10 and inventory gaps | Refine existing blocks and add missing component families in P15d |

P15-09 · medium, operator and source. Selection menu launcher was 32 × 30 px on desktop. Changed to a 44 × 44 px button with visible states. Local EN/FA Fit and 390 px inspector tests and screenshot review passed.

P15a first pass · P15-01 and P15-02 have short-window scroll and four-digit keyboard regression coverage. The exact original typing sequence remains unknown. P15-03 adds physical sides, gap axes and unit controls in Guided. P15-05 shares layer actions on canvas. See tests/builder_layout.py. Touch and actual operator review remain open.

P15-04 · Removed individual 250 KB upload checks and aligned scene, master and backup limits. A generated 2.46 MB PNG passed local persistence, component serialization, project and HTML round trips. Large repeated assets still consume aggregate storage. P15-06 · Web, email and telephone destinations implemented. Element code remains open.

P15-06 · First code workflow implemented. The host element accepts CSS declarations and selected attributes. Widget HTML and JavaScript use a sandboxed 180 px frame on eligible containers. No direct host JavaScript. Imported code remains inactive. Custom widget sizing remains open.
P15-07 · First effects pass implemented. The moving lens test checks Chromium backdrop pixels at two locations and forced-colors fallback. Other engines, sustained frame rate, clipping and material quality remain open for review.
