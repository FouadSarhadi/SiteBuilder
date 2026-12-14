# Consolidation roadmap

## Design intent
Build the whole before polishing its pieces. Two layers: an agency homepage for visitors (understand offer, evidence, trust, enquiry) and a studio for designers (explore, compare, customize, save/present). Design variants should be alternatives, not successive replacements. The final composition should be cohesive, premium, and commercially clear in the Iranian market, with genuine Persian/English design. Keep freedom within flexible contracts.

## Milestones and gates
| Phase | Work | Exit / review |
|---|---|---|
| P0 Baseline | Inventory all assets/components/flows, retain/refine/alternative/archive, test-ready prototype, screenshots, log visual inconsistency and usability blockers | A: agree retained baseline and issues |
| P1 Information architecture | Separate visitor and studio journeys; purpose, content priority, navigation, what belongs on page versus detail view; assess excessive page length | B: agree hierarchy, purpose, sequence |
| P2 Master wireframe | Whole-page structure, relative visual weight, alignment, rhythm, transitions, responsive page architecture | C1: approve master wireframe concept |
| P3 Section wireframes | Annotated desktop/tablet/mobile/RTL layouts for header, all eight sections, footer; variants and interaction wireflows | C2: approve section relationships and flexible contracts |
| P4 Foundations | Grid, typography, spacing, semantic colors, radius, shadows, motion, responsive rules | D1: approve visual grammar |
| P5 Components | Reusable buttons, links, navigation, forms, tabs, cards, section headers, comparisons, interaction states | D2: review component system |
| P6 High fidelity | Apply one coherent reference design; curated asset selection; validate contrasting palettes and both languages | E: approve a cohesive premium reference, not just isolated parts |
| P7 Engineering | Incremental extraction and integration; shared variant contracts; preserve active behavior; standalone distribution | F: verify implementation and regressions |
| P8 Product identities | Complete presets including color roles, type, components, layout, art, motion; modular combinations and save/compare workflows | Review identity quality and independence |
| P9 Polish | Full experience critique, accessibility, performance, motion, responsiveness and commercial clarity | G: final review |

Milestones not fixed version numbers or time estimates; iterate and document intentional changes. No need to wait for perfection at each stage; approvals define working baselines rather than irreversible decisions.

## Proposed narrative (not fixed)
Header → Hero (what/who, offer + CTA) → Services (how help) → Portfolio/evidence (why trust) → Studio (differentiators) → Process (working together) → Pricing/scope (expectations) → Insights (expertise) → Contact (start) → Footer. Optional proof, logos, team, FAQ, results/industries, before/after may be introduced later if useful. Don't make mock claims sound real. Consider whether to move detail to modals/individual pages and reduce scroll length. Website and studio navigation have distinct purposes.

## Wireframing deliverables
A: full page hierarchy, pacing, density, transitions. B: annotated section wireframes: Header logo/nav/CTA/theme/lang/studio; Hero headline/support/CTA/optional visual; Services discovery and detail; Portfolio featured/secondary cases + detail; Studio positioning; Process sequence, stage states, deliverables; Pricing packages/scope/CTA; Insights content discovery; Contact form/states; Footer directory/signature. C: intentional responsive layouts, not just stacking; Persian layouts and bidirectionality designed independently. D: interaction wireflows for studio, palette/customization, comparison, project viewer, service/process tabs, contact, dialogs, mobile menu. Low-fidelity first; high-fidelity only after architecture review. Prefer Figma/FigJam plus live browser prototype; HTML wireframes acceptable when no Figma access.

### Constraint hierarchy
Required: section purpose, content hierarchy, reading order, behavior, accessible reflow, shared tokens. Guidelines: alignment, column ratios, section heights, spacing, color distribution. Freedom: artwork, image crops, asymmetry, grid breaks, visual motifs, transitions. Example hero requires headline, supporting copy and primary CTA; artwork and secondary CTA optional. No fixed coordinates, fixed-height mobile layouts or compulsory sculpture. A manifesto and cinematic hero can both comply.

### Provisional foundations
Desktop 12-column, tablet 8, mobile 4; content max ~1280–1440px; desktop margins 48–80px, mobile 20–24px; 4/8px spacing increments. Micro 4–12, component 16–32, composition 32–64, section 64–128, exhibition 128+ px. These are hypotheses, not locked requirements. Design tokens → semantic roles → components → patterns → sections → compositions. English and Persian typography separate, curated 8–12 systems over time; actual licensed font availability and type scales, weights, numerals, optical sizing, body and label roles. Font families are not enough.

## Product identity direction
Palette = source colors + functional roles; identity = color + type + surfaces + components + art; composition = section layout. Keep individually configurable. Reference palette shortlist Ember, Citron, Iris, Carbon (IDs product-ember, product-citron, product-iris, product-mono). 12 curated Product palettes first, all 96 remain available. Six future directions: Editorial, Cinematic, Graphic, Technical, Chromatic, Monochrome. Avoid simply changing artwork or palette; genuine differences in hierarchy and composition. Later perceptual OKLCH scales, role locks, swaps, theme overrides, finer intensity, extraction from logo, DTCG JSON. No new arbitrary swatch flood.

## Later modular variants and studio
Preserve five hero layouts; add photographic/data/interactive only after architectural baseline. Header minimal/centered/editorial; services list/bento/showcase/chapters; portfolio featured/grid/exhibition; studio photographic/manifesto/architectural/team; process timeline/exhibit/diagram; pricing comparison/editorial/cards; insights magazine/journal; contact minimal/form/conversational; footer minimal/directory/signature. These are exploratory options, not requirements to implement all. Shared tokens and variant contract; save named compositions, thumbnail gallery, undo/redo, full page compare, client shortlist/notes, import/export, shareable configs and responsive preview later. Present / Design / Compare modes separate. Assets categorized fully recolorable, selectively recolorable, fixed. Preserve material maps and original photography/brand imagery appropriately.

## Engineering and review
Incremental source extraction into core/tokens/components/sections/artwork/studio/presets/locales; wireframes/docs/tests/dist. Preserve standalone HTML export and archive; don't introduce complex framework without justification. Isolated component/section development (Storybook or lightweight equivalent), Playwright screenshots and regression, DevTools, axe, Lighthouse. Check architecture, UX, visual cohesion, typography, responsive, accessibility, engineering, regressions. Reference palettes four, themes two, languages two, widths 320/390/768/1024/1440/1920, reduced motion, keyboard/touch/pointer, all interactive states. Select manual representative cases; automate broad matrix. Production targets (not measured): LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. No forced scroll. Maintain separate production SEO strategy (localized URLs, service/case pages).

## Research references for future verification
Agency examples: https://www.instrument.com/ ; https://www.basicagency.com/ ; https://locomotive.ca/en ; https://wearecollins.com/ ; https://clay.global/ ; https://websima.com/ ; https://www.dmsafir.com/projects/ ; https://onliner.co/ ; https://webima.co/. Study clarity, typography, art direction, commercial trust; do not clone. Tools: https://www.realtimecolors.com/ ; https://www.happyhues.co/ ; https://huemint.com/ ; https://leonardocolor.io/ ; https://www.radix-ui.com/colors . Professional references: Design Council Double Diamond, NN/g wireflows and usability, Figma Auto Layout and variants, W3C Arabic/Persian layout requirements and WCAG 2.2, Design Tokens Community Group format, web.dev Core Web Vitals, Playwright visual comparisons. Previous research did not independently test all agency live interactions; refresh when necessary.

## Preparation gate (added Dec 14, 2026)
Before further P0 implementation, execute R0 preservation, R1 documentation, R2 tests/CI, R3 independent verification, R4 readiness review as specified in `DEVELOPMENT-READINESS.md`. This gate is not checkpoint A or final design approval. Do not edit the active sample homepage during readiness. After R4, resume P0 audit and test-blocker polish, then preserve the P1–P9 order and approval points.
