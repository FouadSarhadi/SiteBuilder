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
