# Issue register

IDs are stable; evidence from P0 audit is preliminary, not design approval. Priority: B blocks readiness/testing, H major UX/design concern, M ordinary follow-up. Track status here unless moved to a linked GitHub issue.

| ID | Priority | Finding / reproduction | Evidence | Target | Status |
|---|---|---|---|---|---|
| R-01 | B | Historical snapshots and binary references absent from initial remote checkout | Main tree, archive manifest | R0 | Partial: v02/v03/v23 online; 20 HTML + 26 binary pending |
| R-02 | B | Baseline test originally requires immutable index.html and missing archives | tests/baseline.py | R2 | Split online; local PASS; verify CI |
| R-03 | B | Original native Git DNS unavailable | Recovery audit | R0/R3 | Open; preserve bundle |
| R-04 | B | CI run #1: missing archives and unsupported Ubuntu 26.04; clean checkout ran but full checks not passing | Actions run #1; runner pinned to 24.04 | R2/R3 | Open pending next run |
| P0-01 | H | Portfolio dominates desktop scroll; pricing/insights lengthy on mobile | P0 audit metrics | P0/P1 | Open |
| P0-02 | H | Dense studio controls, unclear visitor/operator separation | Inventory, P0 audit | P0/P1 | Open |
| P0-03 | H | Actual Persian font load/weights and typography quality unverified | Fallback capture logs | P0 | Open |
| P0-04 | H | Reload persistence and complete dialog/CRUD/identity flows unverified | Injected smoke limitation | P0 | Open |
| P0-05 | H | Keyboard focus, Escape, touch, reduced motion and accessible labels need review | P0 audit | P0 | Open |
| P0-06 | M | Color presence and five heroes across sections need review | v23/P0 audit | P0 | Open |
| P0-07 | M | Repeated exhibition-scale art competes with hierarchy | P0 audit | P1–P3 | Open |
| P0-08 | M | Accumulated CSS/JS wrappers increase extraction risk | Architecture | P7 | Open |
