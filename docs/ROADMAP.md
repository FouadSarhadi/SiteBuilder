# Web Palette — single development roadmap

Revised 2026-12-14 after operator direction: finish recovery, modularize early, establish the development workspace, then resume the product. This supersedes the separate readiness plan and original P0–P9 sequencing; retained historical decisions are recorded in DECISIONS.md. STATUS.md is the live cursor, not a second plan. Main remains the preserved import; no automatic merge.

## Product and non-negotiables
Two connected experiences: premium bilingual agency sample site for visitors; reusable Palette Studio for designers and clients. SudoMedia should stand apart from typical navy/blue agency identities; energetic colors and monochrome with accent are valid. Preserve v23 and earlier alternatives, 96 palettes (54 original, 30 studio, 12 product), five heroes (Signal Classic default, Diffraction, Open Atelier, Index, Manifesto), eight sections, RTL/LTR, themes, full/mono, color presence, independent EN/FA typography, palette CRUD/favorites/import/export, comparison, identity/board, live artwork and demo-only contact. Treat palette, identity and composition as distinct choices. No broad redesign before page architecture; never replace a good variant merely to make a new one. No false client claims.

## Sequence and exit criteria
| Phase | Deliverable | Exit / review |
|---|---|---|
| 0 Recovery & lean workflow | Close completed R0–R4 work; verify source, tests, recovery and docs; isolate remaining binary limitation | Passing CI and recoverable source; explicit exceptions, no design approval |
| 1 Modular source & build | Extract v23 into editable, bounded source modules and a deterministic standalone export, without visual changes | M: equivalent build, preserved functionality and reference parity |
| 2 Development workspace | Local preview, section/component isolation, shared fixture state, concise independent test commands and evidence; no new framework by default | Stable repeatable development loop |
| 3 Sample-site baseline (old P0) | Finish real-font/interaction/accessibility audit, inventory and reference-only polish | A: user reviews retained baseline and remaining issues |
| 4 Product architecture (old P1) | Separate visitor/studio journeys, page hierarchy, content purpose, navigation and operator workspace UX | B: user reviews hierarchy and flows |
| 5 Whole-page wireframe (old P2) | Low-fidelity composition, rhythm, responsive/RTL structure and pacing | C1: master composition review |
| 6 Section & interaction wireframes (old P3) | Every section, header/footer, responsive layouts and studio wireflows | C2: review flexible section contracts |
| 7 Visual foundations (old P4) | Semantic roles, spacing, grids, type, motion, material and accessibility rules | D1: review visual grammar |
| 8 Reusable components (old P5) | Shared accessible controls, navigation, forms, cards, artwork and variant contracts | D2: review component system |
| 9 Cohesive reference implementation (old P6/P7) | Build one premium reference end-to-end in modular source; integrate studio controls | E/F: visual reference and engineering review |
| 10 Product identities & studio (old P8) | Curate complete presets, composition variants, saved designs, compare and presentation | Review identity independence and quality |
| 11 Full polish & release (old P9) | Cross-device usability, accessibility, performance, production handoff, final review | G: release approval |

Review gates are useful milestones, not compulsory bureaucracy. Small implementation batches within a phase need not wait for extra approval unless they change approved design/behavior or have a genuine blocker. Operator local testing is required at substantial runnable checkpoints below, not every commit.

## Phase 0 — close recovery, do not restart it
- Done: imported main; verified all 23 exact HTML snapshots, immutable v23 checksum and active source; clean hosted checkout, pinned Ubuntu/Python/Playwright, preservation/active smoke, extended studio CRUD/compare/board/persistence, reference captures. CI #5/#6 green.
- Done: previous runner and timing-sensitive artwork restoration assertion fixed. Original v23 bundle independently recovered and hash-verified; original graph is separate from remote.
- Remaining: 26 binary reference files not online; 17 original references in verified bundle, P0 archive filenames/sizes confirmed but later P0 bundle and capture ZIP bytes inaccessible in current session; full historical ZIP not rehashed. Treat binary upload and original-history publication as deferred preservation tasks, not prerequisites for modular source development, because source and reproducible evidence are verified. No claim of complete binary transfer. Recover original P0 bytes when authorized access becomes available; do not resend archives through agent context. Preserve Library assets and manifest.
- Keep the existing read-only CI and independent scripts; no redundant agent monitoring, no auto-deploy/merge. Retrieve result summaries and failure excerpts; retain screenshots as artifacts. Keep core checks always triggered; only move costly extended evidence to optional manual runs if measured benefit and no coverage loss. Docs-only commits need not be manually babysat. One canonical roadmap, short status, decisions and append-only log; read only pertinent sections.

## Phase 1 — incremental modularization (next implementation)
Goal: readable source and predictable ownership, not a rewrite or redesign. Start from the verified immutable v23. Use native HTML/CSS/JS and a small deterministic Python build/export script initially (existing Python tooling). Vite or another bundler may be evaluated only if a demonstrated need outweighs dependency/compatibility cost.
1. M1 dependency map and extraction: identify exact stylesheet/script/markup boundaries, global declarations and wrapper execution order, inline handlers, SVG IDs, canvas/material maps, storage keys, EN/FA dictionaries, default state. Establish before/after browser reference captures in a consistent environment. Extract raw stylesheet and classic script, and split HTML into header, eight sections, footer and studio/dialog shells only at proven boundaries. Build reproduces original bytes before any semantic changes; preserve tag positions, script scope and order. First extraction is a mechanical change, not a conversion to ES modules.
2. M2 isolate data and artwork: move palette definitions, locales and large embedded artwork/material maps into named assets/data modules; preserve exact values, dimensions, SVG IDs, initialization ordering and export behavior. Remove giant data strings from normal source reads. Assets stored as files where practical; standalone export inlines required assets. Verify imports, canvas/export and no missing resources.
3. M3 separate styles and section code: tokens/base, components, layout, section styles, hero variants and studio styles; preserve cascade and media-query ordering during first extraction. Separate section behavior and artwork renderers without changing public selectors/DOM contract. Avoid one giant legacy module as final state; use bounded compatibility adapters temporarily.
4. M4 core and studio: extract state/storage, palette roles/contrast, theme/mode/presence, typography/locale, shared events/rendering, library/editor, compare, identity/board and presentation. Explicit dependency/init contracts replace wrappers one at a time. Preserve storage keys or implement verified migration. Native ES modules only when global scope/defer differences are handled; do not convert all scripts at once.
5. M5 integrate: modular source is sole editable source; root index.html remains generated, independently usable standalone distribution (with existing online-font caveat). Document one build/check command; CI fails stale export. Tests cover generated standalone and local served source/preview where applicable. Preserve archives untouched. Each batch requires relevant smoke and regression; validate exact output for mechanical passes and same-environment reference parity for behavioral refactors, with explicit approved differences only.

## Phase 2 — development space
L1 accepted by operator (Windows launcher/main functions verified, deeper review deferred to L2). Implement development-only workspace; retain all Phase 2 exit criteria and local gate L2.
- One lightweight local preview and reusable component/section playground: load isolated hero/section/controls in representative real tokens, presets, locales and widths; inspect full page as well. Use fixture data and actual shared modules, not copies or a separate competing design. No heavy Storybook dependency unless needed.
- One build/verify interface over existing scripts; deterministic quick checks and expanded visual/interaction runs; CI executes same commands. Use short result summaries and failure screenshots; tests remain independently runnable.
- Establish source map/ownership, fixture/config conventions, screenshot output paths, and stable preview URLs. Keep standalone export easy to open; HTTP for persistence. Do not build operator-facing features in the development playground.

## Phase 3 — finish sample-site baseline
Operator exception 2026-12-14: L2 local review deferred while on mobile; continue Phase 3, retain L2 as pending and collect actual verdict later. Other review gates unchanged.
Continue existing P0, not a restart: eight reference captures and 12 reflow cases are verified, extended studio and persistence passed. Finish actual font loading/weights/licensing, visible color presence across themes and sections, font discoverability, keyboard/focus/touch/reduced motion and accessible labels, contrast/axe smoke, error-free demo forms and artwork. Review Ember/Citron/Iris/Carbon across themes, languages and 320/390/768/1024/1440/1920. Classify existing components and art retain/refine/alternative/archive, record hierarchy, page length, density, alignment and interaction inconsistencies. Fix only test/reference blockers; do not redesign the homepage now. Gate A: user reviews test-ready reference and remaining issues.

## Phases 4–10 — product design and implementation
Phase 4 review input: [PRODUCT-ARCHITECTURE.md](PRODUCT-ARCHITECTURE.md) (draft, not approved). Prepare architecture while outstanding baseline findings are triaged; preserve Gate A/B and do not implement visual changes ahead of review.
Architecture before isolated high-fidelity refinements. Define user journeys, visitor vs operator navigation, what belongs in main page, studio or detail view. Wireframe whole page, all sections and responsive states. Then foundations, components, cohesive reference and curated product identities. Develop the operator workspace as a distinct experience with discoverable settings, meaningful preview, compare and presentation flows; preserve existing floating-panel access as a compatible entry point unless a reviewed design supersedes it.

## Proposed narrative (not fixed)
Header → Hero (what/who, offer + CTA) → Services (how help) → Portfolio/evidence (why trust) → Studio (differentiators) → Process (working together) → Pricing/scope (expectations) → Insights (expertise) → Contact (start) → Footer. Optional proof, logos, team, FAQ, results/industries, before/after may be introduced later if useful. Don't make mock claims sound real. Consider whether to move detail to modals/individual pages and reduce scroll length. Website and studio navigation have distinct purposes.

## Wireframing deliverables
A: full page hierarchy, pacing, density, transitions. B: annotated section wireframes: Header logo/nav/CTA/theme/lang/studio; Hero headline/support/CTA/optional visual; Services discovery and detail; Portfolio featured/secondary cases + detail; Studio positioning; Process sequence, stage states, deliverables; Pricing packages/scope/CTA; Insights content discovery; Contact form/states; Footer directory/signature. C: intentional responsive layouts, not just stacking; Persian layouts and bidirectionality designed independently. D: interaction wireflows for studio, palette/customization, comparison, project viewer, service/process tabs, contact, dialogs, mobile menu. Low-fidelity first; high-fidelity only after architecture review. Prefer Figma/FigJam plus live browser prototype; HTML wireframes acceptable when no Figma access.

### Composition library (operator direction, 2026-12-14)
The first master is a simple baseline only, not a design restriction. Explore several genuinely distinct wireframes per region (not just changed color, imagery, or swapped columns). Include centered, full-width/overlay, text-led, asymmetric, list/grid, featured, exhibition and other appropriate structures. The catalog provides independent region alternatives plus five coherent starting compositions; review and refine them, not necessarily implement every variant in production. Keep reading order, meaning, behavior and RTL/reflow consistent. Persist route references in docs/ROUTES.md and browser /routes/. No automatic approval of Phase 5/6.

Phase 6 candidate: [SECTION-CONTRACTS.md](SECTION-CONTRACTS.md) defines region purpose, interaction and flexible responsive rules; /wireframes/flows/ provides ten clickable state diagrams. Review alongside the verified composition library before C2. No production integration or approval.

### Constraint hierarchy
Required: section purpose, content hierarchy, reading order, behavior, accessible reflow, shared tokens. Guidelines: alignment, column ratios, section heights, spacing, color distribution. Freedom: artwork, image crops, asymmetry, grid breaks, visual motifs, transitions. Example hero requires headline, supporting copy and primary CTA; artwork and secondary CTA optional. No fixed coordinates, fixed-height mobile layouts or compulsory sculpture. A manifesto and cinematic hero can both comply.

### Provisional foundations
Phase 7 review candidate: [VISUAL-FOUNDATIONS.md](VISUAL-FOUNDATIONS.md) and /foundations/ lab. Compare actual semantic tokens, eight candidate type systems, rhythm/scale/material options and motion independently of composition. No production changes or D1 approval.
Desktop 12-column, tablet 8, mobile 4; content max ~1280–1440px; desktop margins 48–80px, mobile 20–24px; 4/8px spacing increments. Micro 4–12, component 16–32, composition 32–64, section 64–128, exhibition 128+ px. These are hypotheses, not locked requirements. Design tokens → semantic roles → components → patterns → sections → compositions. English and Persian typography separate, curated 8–12 systems over time; actual licensed font availability and type scales, weights, numerals, optical sizing, body and label roles. Font families are not enough.

## Product identity direction
Palette = source colors + functional roles; identity = color + type + surfaces + components + art; composition = section layout. Keep individually configurable. Reference palette shortlist Ember, Citron, Iris, Carbon (IDs product-ember, product-citron, product-iris, product-mono). 12 curated Product palettes first, all 96 remain available. Six future directions: Editorial, Cinematic, Graphic, Technical, Chromatic, Monochrome. Avoid simply changing artwork or palette; genuine differences in hierarchy and composition. Later perceptual OKLCH scales, role locks, swaps, theme overrides, finer intensity, extraction from logo, DTCG JSON. No new arbitrary swatch flood.

## Later modular variants and studio
Preserve five hero layouts; add photographic/data/interactive only after architectural baseline. Header minimal/centered/editorial; services list/bento/showcase/chapters; portfolio featured/grid/exhibition; studio photographic/manifesto/architectural/team; process timeline/exhibit/diagram; pricing comparison/editorial/cards; insights magazine/journal; contact minimal/form/conversational; footer minimal/directory/signature. These are exploratory options, not requirements to implement all. Shared tokens and variant contract; save named compositions, thumbnail gallery, undo/redo, full page compare, client shortlist/notes, import/export, shareable configs and responsive preview later. Present / Design / Compare modes separate. Assets categorized fully recolorable, selectively recolorable, fixed. Preserve material maps and original photography/brand imagery appropriately.


## Phase 11 — final quality and release
Review end-to-end architecture, UX, typography, hierarchy, art direction, responsive RTL/LTR, accessibility, motion and engineering; compare identities rather than just swatches. Automated reflow/keyboard/pointer/touch/reduced-motion checks, manual representative visual review, axe and Lighthouse. Production targets (not measured): LCP <=2.5 s, INP <=200 ms, CLS <=0.1; separate production SEO plan (localized URLs, service/case pages). Confirm standalone export, reproducible build, documentation and no accidental archive changes. No forced scroll, fake metrics or real form submission. User approval before release/merge.

## Engineering evidence and research
- MDN modules: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules — module scope and deferred execution differ from classic script; preserve order first.
- Vite production build: https://vite.dev/guide/build — viable static bundler if needed; not mandatory for this standalone project.
- Playwright visual comparison: https://playwright.dev/docs/test-snapshots — compare using consistent environments; do not make fallback-font captures aesthetic approval.
- GitHub required checks: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks — skipped required workflows can remain pending; keep core CI stable.
## Research references for future verification
Agency examples: https://www.instrument.com/ ; https://www.basicagency.com/ ; https://locomotive.ca/en ; https://wearecollins.com/ ; https://clay.global/ ; https://websima.com/ ; https://www.dmsafir.com/projects/ ; https://onliner.co/ ; https://webima.co/. Study clarity, typography, art direction, commercial trust; do not clone. Tools: https://www.realtimecolors.com/ ; https://www.happyhues.co/ ; https://huemint.com/ ; https://leonardocolor.io/ ; https://www.radix-ui.com/colors . Professional references: Design Council Double Diamond, NN/g wireflows and usability, Figma Auto Layout and variants, W3C Arabic/Persian layout requirements and WCAG 2.2, Design Tokens Community Group format, web.dev Core Web Vitals, Playwright visual comparisons. Previous research did not independently test all agency live interactions; refresh when necessary.



## Local operator checkpoints (Windows)
Stop at a stable runnable commit after a substantial implementation batch; do not automatically advance to the next major phase until the operator tests locally and approves or reports fixes. Mark pending/passed/failed in STATUS with exact branch/commit, CI result, a concise checklist and the operator's actual verdict. Never self-approve a local gate or claim Windows verification from Linux CI.

| Checkpoint | When | Local focus |
|---|---|---|
| L1 — modular source | After M5 integration and parity checks | Launch start.bat, whole page, EN/FA, palette/presence/hero, service/process/case, compare/board, persistence |
| L2 — development workspace | After Phase 2 | Preview routes, shared fixture controls, rebuild and checks; no duplicated design |
| L3 — test-ready baseline | Phase 3 / Gate A | Real fonts, layout, accessibility, local feel and representative combinations |
| L4 — first integrated visual system | After Phase 8 or first substantial runnable component batch, before broader implementation | Components, responsive, RTL, shared tokens |
| L5 — cohesive reference | Phase 9 / E-F | Full reference page and visitor/studio flows |
| L6 — studio & release | Phase 10 and final Phase 11 (separate recorded verdicts) | Saved identities/compositions, compare/export, final UX and release |

Architecture/wireframe design reviews B/C/D still apply; local checkpoints apply to runnable batches. Add another checkpoint only when meaningful risk or scope warrants it. Windows launcher is start.bat (Python 3.10+, no package install for preview); use a consistent loopback URL and port for persistence. For each checkpoint provide pull/switch instructions and distinguish new test profiles from old origin storage. Fix issues in bounded batches and repeat the affected checkpoint before advancing.
