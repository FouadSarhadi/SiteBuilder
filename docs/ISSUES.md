# Issue register

IDs are stable; targets below use the current ROADMAP phase numbering (historical issue IDs are unchanged). evidence from P0 audit is preliminary, not design approval. Priority: B blocks readiness/testing, H major UX/design concern, M ordinary follow-up. Track status here unless moved to a linked GitHub issue.

| ID | Priority | Finding / reproduction | Evidence | Target | Status |
|---|---|---|---|---|---|
| R-01 | M | Historical snapshots and binary references absent from initial remote checkout | Main tree, archive manifest | Phase 0 (deferred) | Source complete; binary transfer deferred (26 not uploaded, original bundle recovered, later P0 bytes inaccessible) |
| R-02 | B | Baseline test originally requires immutable index.html and missing archives | tests/baseline.py | Phase 0 | Resolved — split tests passed run #3 |
| R-03 | M | Original native Git DNS unavailable | Recovery audit | Phase 0 (deferred) | Deferred; original graph recoverable; preserve bundle |
| R-04 | B | Initial CI failures (missing archives and unsupported Ubuntu 26.04) | [Run #3](https://github.com/FouadSarhadi/web-palette/actions/runs/49264045430) | Phase 0 | Resolved: both jobs passed |
| P0-01 | H | Portfolio dominates desktop scroll; pricing/insights lengthy on mobile | P0 audit metrics | Phases 3–4 | Open |
| P0-02 | H | Dense studio controls, unclear visitor/operator separation | Inventory, P0 audit | Phases 3–4 | Open |
| P0-03 | H | Actual Persian font load/weights and typography quality unverified | Fallback capture logs, upstream OFL sources, font_probe.py | Phase 3 | Licenses checked; actual browser loading pending |
| P0-04 | H | Basic settings reload verified; broader custom/identity persistence and edge cases | Runs #3, #5–#7 | Phase 3 | Expanded studio and persistence passed run #5; additional edge cases remain Phase 3 |
| P0-05 | H | Keyboard focus, Escape, touch, reduced motion and accessible labels need review | P0 audit | Phase 3 | First dialog names and panel/menu focus fixes; new touch/keyboard audit pending CI |
| P0-06 | M | Color presence and five heroes across sections need review | v23/P0 audit | Phase 3 | Expanded role and actual-surface matrix implemented; results pending |
| P0-07 | M | Repeated exhibition-scale art competes with hierarchy | P0 audit | Phases 4–6 | Open |
| P0-08 | M | Accumulated CSS/JS wrappers increase extraction risk | Architecture | Phase 1 | M1–M3 verified; M4 dependency map, cross-system guards and all five callback chains implemented; M5 verified CI #16; L1 accepted; L2 deferred by operator |
