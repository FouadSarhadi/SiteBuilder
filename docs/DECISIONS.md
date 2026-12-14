# Decision log
- D01: Premium is non-negotiable; differentiate from other navy/blue brands; consider brighter colors and black/white with accent. User direction.
- D02: Palette Studio is a reusable client-facing tool around a realistic homepage; preserve light/dark, floating header-triggered panel, library and custom palettes. User direction.
- D03: Restore old Signal hero, retain later heroes as selectable variants; v22 selects v19 as restoration baseline, not a claim that every earlier hero is identical.
- D04: v23 strengthens presence, surfaces typography in panel, 12 intentional product palettes. User wants actual product-like color systems; further refinement open.
- D05: Shift to whole-page architectural consolidation, then flexible wireframes and design system; no overly tight constraints. User explicitly requests a plan before polishing. P0–P9 roadmap is a proposed working plan; no final layouts approved.
- D06: Preserve monolithic HTML and all versions before modular migration. No remote push was possible in handoff session; local repo/bundle are recovery artifacts, suggested remote `FouadSarhadi/sudomedia-palette-studio` is NOT verified or created.

## Continuation: preserve the original graph (2026-12-14)
Use `FouadSarhadi/web-palette` as the remote. Recover the actual v23 bundle, retain original `main` and `baseline-v23`, and work on `feat/p0-consolidation`. Keep the remote uninitialized until the original graph can be pushed; do not replace it with a docs-only history. Record fresh evidence separately from historical captures. No homepage layout, artwork or theme changes before the P0 review establishes what needs fixing.

## Readiness decisions (2026-12-14)
- D07 (verified): Remote `FouadSarhadi/web-palette` main holds v23 and imported text files at b88a582; this supersedes the uninitialized-remote instruction above. Original local graph remains recoverable via bundle, no rewrite of remote main.
- D08 (operator direction): Complete preparation and logs before further sample-site polish. Work on `chore/development-readiness`; R0–R4 precede remaining P0 and preserve existing gates. No layout changes in readiness.
- D09 (implementation): Immutable archive v23 holds original checksum; active source checks protect behavior, not byte identity forever. CI read-only, evidence-producing, no deployment. Preserve missing archives independently and record transfer limitations.

- D10 (operator direction, 2026-12-14): modularize before substantial new product development; establish development workspace, then resume product. Consolidate all readiness and P0–P9 phases into ROADMAP.md, replacing D08's sequencing. Preserve approved layouts/behaviors and gates; no automatic merge.
- D11 (implementation choice): keep existing independent tests and read-only CI; selective source/log retrieval rather thanremoving coverage. Initial deterministic Python export and classic-script extraction, then incremental semantic modules; avoid framework migration unless justified. Deferred binary recovery explicitly tracked as a preservation limitation, not a barrier to source work.

- D12 (implementation, 2026-12-14): Fix confirmed rendered accessibility issues before broader design. CI #23 completes the exact migration parity evidence; retire mandatory active pixel equality after the scoped color corrections, preserving historical archive hashes and optional comparison. Require zero axe violations in audited views; incomplete/manual checks remain separate. This is not aesthetic approval.

- D13 (operator direction, 2026-12-14): Maintain a durable local route directory outside chat context. The original master wireframe is a simple baseline, not a restriction; explore multiple structurally different wireframes for every section, including centered and non-split hero layouts. Apply the same freedom across header, eight sections and footer. Keep catalog choices independently composable and review before high-fidelity work.

- D14 (operator direction, 2026-12-14): expand foundations with independently configurable square/rounded and other shape profiles, material effects (glass, Liquid Glass-inspired, neumorphism, clay), visual directions (minimal, neobrutal, etc.), and established design-system references (Material 3, Fluent 2, Apple HIG and others). Research before implementation; bento remains composition. No native-system equivalence claims, no unreviewed product changes. See VISUAL-STYLE-RESEARCH.md and S1–S5 in Phase 7/8.

- D15 (operator direction, 2026-12-14): adopt miqdadbadjuber/anti-slop instead of an authored anti-slop skill. Pin upstream v4.1.1, load only task-relevant skills, preserve user-selected style direction and existing project verification/approval workflow.
- D16 (operator direction, 2026-12-14; supersedes D15's invocation policy): retain pinned Anti Slop v4.1.1 as an optional advisory review resource, preferably in after/audit mode. During mode is explicitly opt-in; no automatic loading, upstream delivery gate or routine mandatory report. Approved design direction and intentional styles override aesthetic recommendations. Accessibility, responsiveness, functionality, truthful content and project verification/approval gates remain strict independently.
