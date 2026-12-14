# Issue register

IDs are stable; evidence from P0 audit is preliminary, not design approval. Priority: B blocks readiness/testing, H major UX/design concern, M ordinary follow-up. Track status here unless moved to a linked GitHub issue.

| ID | Priority | Finding / reproduction | Evidence | Target | Status |
|---|---|---|---|---|---|
| R-01 | B | Historical snapshots and binary references absent from initial remote checkout | Main tree, archive manifest | R0 | Source complete (23 HTML verified); original v23 bundle independently recovered (17 reference files); 26 binary references not uploaded, later P0 archive bytes inaccessible in current session |
| R-02 | B | Baseline test originally requires immutable index.html and missing archives | tests/baseline.py | R2 | Resolved — split tests passed run #3 |
| R-03 | B | Original native Git DNS unavailable | Recovery audit | R0/R3 | Open; preserve bundle |
| R-04 | B | Initial CI failures (missing archives and unsupported Ubuntu 26.04) | [Run #3](https://github.com/FouadSarhadi/web-palette/actions/runs/49264045430) | R2/R3 | Resolved: both jobs passed |
| P0-01 | H | Portfolio dominates desktop scroll; pricing/insights lengthy on mobile | P0 audit metrics | P0/P1 | Open |
| P0-02 | H | Dense studio controls, unclear visitor/operator separation | Inventory, P0 audit | P0/P1 | Open |
| P0-03 | H | Actual Persian font load/weights and typography quality unverified | Fallback capture logs | P0 | Open |
| P0-04 | H | Basic settings reload verified; broader custom/identity persistence and edge cases | Run #3; local studio smoke PASS | P0 | Expanded studio and persistence passed run #5; additional edge cases remain P0 |
| P0-05 | H | Keyboard focus, Escape, touch, reduced motion and accessible labels need review | P0 audit | P0 | Open |
| P0-06 | M | Color presence and five heroes across sections need review | v23/P0 audit | P0 | Open |
| P0-07 | M | Repeated exhibition-scale art competes with hierarchy | P0 audit | P1–P3 | Open |
| P0-08 | M | Accumulated CSS/JS wrappers increase extraction risk | Architecture | P7 | Open |
