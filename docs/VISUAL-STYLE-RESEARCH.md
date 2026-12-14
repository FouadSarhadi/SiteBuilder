# Visual style, shape and design-system research
Date: 2026-12-14. Status: research and proposed scope only; operator requested a dedicated investigation before implementation. This expands Phase 7/D1 and Phase 8/D2, not a new parallel roadmap. See ROADMAP.md. Machine-readable research candidates: [foundations/style-research.json](../foundations/style-research.json). No runtime consumes that file yet.

## 1. Separate the dimensions
Do not make an identity a single CSS class that changes everything indiscriminately. Preserve palette source/semantic roles, independent EN/FA typography, composition (41 current wireframe alternatives), theme and color presence. Add shape profiles (per-component geometry), surface treatments (fill, stroke, shadow, transparency, texture), art direction (typography, hierarchy, density, imagery and motif defaults), and optional design-system-inspired profiles (coordinated defaults and behavior constraints). An identity is a curated combination; individual overrides are allowed but warn when the defining style is lost or a combination fails contrast/behavior. Bento is a layout pattern, not a material or a brand identity. A centered hero may be flat, glass, brutalist or editorial; a bento can be square or rounded. Keep existing material IDs and storage compatibility until deliberate versioned migration.

Resolution model: semantic palette roles → style/profile recommendations → explicit user overrides (shape, material, type, rhythm, presence, layout) → accessibility and compatibility constraints. No preset can overwrite palette or composition without an explicit action. Protect focus, interaction state and semantic meanings. Do not generate a giant cross-product or promise every possible combination is coherent.

## 2. Shape language (independent of style)
Candidate geometry defaults for control / input / card / dialog in CSS px (not final production values):
| Profile | Button | Field | Card | Dialog |
|---|---:|---:|---:|---:|
| Square | 0 | 0 | 0 | 0 |
| Sharp | 2 | 2 | 4 | 4 |
| Moderate | 6 | 8 | 12 | 16 |
| Soft | 12 | 12 | 24 | 28 |
| Capsule controls | full | 12 | 20 | 24 |
| Continuous / squircle-inspired | 10 | 12 | 24 | 28 |
| Chamfered | 8 | 8 | 12 | 16 |
| Mixed | full | 4 | 0 | 12 |

A pill is for appropriate short controls, not every rectangular surface. Circles for avatars/icon-only affordances. Geometry tokens should distinguish button, field, card, dialog, chip, media and icon, with coherent nested radii and logical corner handling for RTL. Preserve actual hit area and focus outlines. A squircle is a continuous/rounded-square curve, not simply a huge border-radius. MDN marks corner-shape as limited availability; use feature detection and standard border-radius fallback. Chamfers and asymmetric shapes optional, no reliance on unsupported CSS or clipped controls. Fluent 2 and Atlassian use component-aware shape/radius guidance; our values are original proposals, not copies of official scales. [Fluent shapes](https://fluent2.microsoft.design/shapes/), [Atlassian radius](https://atlassian.design/foundations/radius/), [MDN border-radius](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/border-radius), [MDN corner-shape](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape).

## 3. Style taxonomy and proposed initial library
These 18 candidates include broad directions, surface effects and platform-inspired profiles. They are not 18 mutually exclusive design systems. Historical terms (Swiss, Bauhaus) are contemporary inspirations rather than claims of exact historical fidelity. No one palette, background color or hero layout is compulsory.

| Candidate | Signature | Batch |
|---|---|---|
| Minimalism | restrained decoration; clear typographic hierarchy; deliberate whitespace | 1 |
| Flat / Flat 2.0 | solid fills; simple geometry; clear controls; optional restrained elevation | 1 |
| Editorial / Swiss-inspired | typography-led hierarchy; rules and alignment; asymmetric grid and controlled rhythm | 1 |
| Neobrutalism | bold outlines; hard offset shadows; strong color blocks; direct typography | 1 |
| Glassmorphism | translucent panels; blurred backdrop; subtle edges; layered depth | 1 |
| Material 3 / Expressive-inspired | semantic tonal surfaces; shape scale; visible states; expressive hierarchy and motion | 1 |
| Fluent 2-inspired | restrained shape hierarchy; solid base; layered elevation; selective acrylic-like overlays | 1 |
| Apple HIG-inspired | content-first hierarchy; consistent nested shapes; clear controls; restrained interface chrome | 1 |
| Liquid Glass-inspired | selective floating navigation; translucency; edge highlights; optional optical effects | 2 |
| Neumorphism / Soft UI | same-tone raised and inset surfaces; paired directional shadows | 2 |
| Claymorphism | inflated forms; inner highlight and shade; soft outer shadow; colored tactile surfaces | 2 |
| Skeuomorphism / tactile | physical material metaphors; texture; directional lighting | 2 |
| Luxury / quiet premium | generous whitespace; restrained detail; precise typography and imagery | 2 |
| IBM Carbon-inspired / technical | structured grid; productive density; precise boundaries; data-oriented hierarchy | 2 |
| Organic / soft geometric | curves; asymmetry; natural or flowing forms | 3 |
| Graphic / Bauhaus-inspired | geometric motifs; strong contrast; typographic composition | 3 |
| Retro / tactile digital | period-inspired graphic vocabulary; selective texture; distinct type | 3 |
| Expressive / maximalist | layered graphics; strong rhythm; deliberate visual abundance | 3 |
Batch 1 covers broad practical directions plus Material/Fluent/HIG-inspired profiles and glass. Batch 2 expands optical/tactile and premium/technical directions; Batch 3 remains exploration, not a fixed promise. Optional later references: Atlassian productive UI, GOV.UK clarity and other domain systems; photographic, dark cinematic, handcrafted and gradient art direction can be separately reviewed. Dark mode and monochrome are display inputs, not separate compulsory styles.

Research distinctions:
- Minimalism is removal of unnecessary visual elements, not absence of navigation or affordances. Flat 2.0 preserves cues to interaction. NN/g: [minimalism](https://www.nngroup.com/articles/characteristics-minimalism/), [flat design](https://www.nngroup.com/articles/flat-design/).
- Neobrutalism uses conspicuous outlines, hard shadows and bold hierarchy; don't intentionally break usability. [NN/g](https://www.nngroup.com/articles/neobrutalism/).
- Glassmorphism uses translucency and backdrop-dependent layering; overuse makes content separation and text contrast difficult. [NN/g](https://www.nngroup.com/articles/glassmorphism/). Liquid Glass is Apple's dynamic platform material, including optical behavior and adaptation; a web CSS imitation must be called Liquid Glass-inspired, not the authentic native material. Prioritize floating controls, not glass behind every paragraph. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/materials), [Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/liquid-glass).
- Neumorphism uses same-tone extruded or inset objects via light/dark shadows; critical states must have visible borders/labels/focus independent of relief. Skeuomorphism instead imitates material or physical objects more directly. [NN/g](https://www.nngroup.com/articles/skeuomorphism/).
- Claymorphism uses puffy shapes and inner/outer shadow layers for volume; unlike neumorphism, colored surfaces may be visually separate. Use selectively, not inflated forms everywhere. [Smashing Magazine](https://www.smashingmagazine.com/2022/03/claymorphism-css-ui-design-trend/).

## 4. Established systems: reference, not imitation
| System | Study | Our boundary |
|---|---|---|
| Apple HIG | Content hierarchy, nested shape, controls, materials, Liquid Glass and system accessibility | HIG is broader than glass; native APIs/system assets not available by default on the web |
| Google Material 3 / Expressive | Semantic tonal color, shape, containment, scale, expressive motion and component states | Use original palette roles; a Material-inspired profile is not actual Material compliance |
| Microsoft Fluent 2 | Solid, mica, acrylic, smoke, shape hierarchy and consistent elevation | Selective web acrylic-like effects; not native Windows Mica |
| IBM Carbon | Grid, spacing, productive typography and data-oriented patterns | Study technical clarity; do not require IBM branding or copy a component library |
| Atlassian | Component-aware radius and semantic tokens, productive density | Useful token architecture; not a separate branded skin yet |
| GOV.UK | Plain language, conventional affordances, accessible forms | Useful usability reference rather than visual preset |

Official references: [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/materials), [Google Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research), [Fluent material](https://fluent2.microsoft.design/material/), [Fluent elevation](https://fluent2.microsoft.design/elevation/), [Carbon grid](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/guidelines), [Atlassian tokens](https://atlassian.design/foundations/tokens/design-tokens/), [GOV.UK styles](https://design-system.service.gov.uk/styles/). No proprietary fonts, logos, iconography, official UI kit or native component code copied. If reusing any external asset/code later, verify license, attribution and branding separately.

## 5. Implementation sequence (within the single roadmap)
S1 — This research record and machine-readable candidate catalog. Verify existing Phase 7 lab first (CI #30 passed).
S2 — Independent shape and surface controls in /foundations/ or a linked style specimen page. Extract component-aware shape roles; add stable IDs, URL fixtures, visible fallback status. Preserve the original three material choices as compatibility entries. Implement real surface effects (not just different radius), compare identical content in same palette/type/composition. Make baseline reset explicit. Add actual links to README and ROUTES only when implemented.
S3 — Batch 1 style profiles, with recommended defaults and clear override behavior. Show button, input, card, navigation, dialog, tabs, focus, hover, pressed, selected, disabled and validation examples in both languages. Keep component HTML and semantics shared. Side-by-side comparisons plus light/dark, 96-palette availability, independent shape, type and composition. No changes to actual production page until reviewed.
S4 — Batch 2 optical/tactile profiles: progressive enhancement for frosted/reflective glass and layered shadows. Start from opaque readable fallback; avoid live refraction, expensive animation and many backdrop filters across the entire page. Support explicit reduced-transparency setting even when browser media query unavailable; respect reduced motion. Use CSS feature detection and regular shape fallback; test on actual devices. Batch 3 only if useful.
S5 — Combine selected profiles with two or more very different existing composition presets (including centered/non-split), review full-page coherence and component consistency; do not ship all combinations blindly. Record chosen directions and permitted overrides at D1/D2. Then integrate one cohesive reference site before extending Studio persistence. Preserve existing functionality and archived variants. L4 is a substantive local checkpoint after integration, not self-approved.

## 6. Quality gates and tests
- All controls maintain clear affordance, accessible names, keyboard operation, focus visibility, disabled/selected/error states. Test logical reading order and EN/FA.
- Test rendered contrast, not only source palette pairs: opaque fallback and transparent state over light/dark, mixed artwork, hover/focus/selected/disabled; relevant WCAG criteria and non-text contrast. Do not rely on shadow-only boundary for input or state. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- Check four reference palettes, two themes and appropriate presence/mode combinations, six widths (320–1920), both languages. Use pairwise coverage for expanded knobs plus risky combinations and actual specimen screenshots. Verify no storage changes from review pages, URL round-trip, style override/reset and previous product regression. No claim of full compliance based on axe alone.
- Test backdrop support, opaque fallback, reduced transparency, reduced motion, forced colors, keyboard focus and mobile performance. [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter), [MDN reduced transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-transparency). The latter is limited across browsers; explicit opaque preference is essential. Measure rather than assume acceptable rendering cost.
- Record visual quality review separately from structural smoke. Evaluate distinctness, hierarchy, coherence, local device rendering and performance. Prototypes are not production or design approval. No final style chosen; L2/L3 still deferred and D1/D2 remain open.

## Source quality
Vendor documentation and NN/g are primary guidance for terminology, system behavior and usability. Smashing Magazine supplies practitioner description for claymorphism. Editorial/Swiss-inspired, luxury, graphic, organic, retro and maximalist are proposed direction labels, not standards with universal prescriptions. Research did not exhaustively review every current design system or test native implementations. Initial implementation now lives at /foundations/styles/: S2 and first eight S3 recipes. S4 advanced treatments and S5 combined full-page compositions remain planned. The research catalog remains the source of labels and candidates; separate recipes.json marks implemented specimens.

## S2 / initial S3 implementation
The review lab directly loads the current production palette and color functions. `engine.js` resolves explicit palette/theme/mode/tone, shape profiles and per-component overrides, surface, border, elevation, rhythm, transparency preference; `lab.js` builds the same interactive specimen for both selected recipes. Recipe selection explicitly applies only shape/surface/border/elevation/rhythm recommendations, clears individual radii, and preserves palette/type/language/layout. Compare uses shared view inputs and reference recipe defaults. Layout options demonstrate bento, centered and list on shared sample content, not full website compositions. Glass/acrylic are bounded CSS translucent panels over safe tonal backdrops, with opaque fallback for unsupported blur, reduced transparency, explicit preference and forced colors. Continuous/cut corners use CSS feature detection, otherwise ordinary rounding. The lab is a first review draft; numeric role checks are not rendered accessibility or performance certification. Next S3: inspect actual screenshots and rendered accessibility, strengthen component quality. Advanced S4 effects are not implemented yet.

## S4 first implementation batch
CI #33 verified the initial eight S3 recipes. Added all six batch-2 research candidates to recipes.json; now 14 implemented review recipes. Liquid Glass-inspired uses static optical edge highlights and bounded CSS blur, not real refractive distortion. Same-tone relief uses paired directional shadows and inset fields, with visible independent control edges. Clay uses colored surface gradients and internal shading; tactile uses restrained texture and smooth text-bearing panels. Luxury and Carbon-inspired use different defaults/chrome rather than proprietary UI kits. Effects use semantic roles and bounded contrast samples. All material choices remain independently replaceable; shape overrides remain independent. Explicit opaque and forced-color paths disable optical effects. Reduced transparency is respected when supported. These are initial specimens, not polished full-page styles; compare actual screenshots, audit rendered contrast/focus and test devices before D1/D2. Four batch-3 directions remain candidates; S5 follows reviewed integration.

## CI #34 visual review and refinement
The 14 recipes passed all scheduled smoke checks. Actual fallback-font captures reveal overly similar colored staging for otherwise different restrained styles. Flat/editorial/relief now use neutral base, other materials use their own bounded backdrop strength responsive to presence; optical static fields and clay shading are differentiated without introducing native refraction or a universal rounded-card layout. Added 32 rendered axe review states (28 recipe specimens, four opaque validation/dialog states) and 28 actual cropped captures. Findings/incomplete checks require review before S5; measured blur-panel count is a complexity diagnostic, not GPU performance. No style or platform-compliance approval.

## S5 pilot (review only)
CI #35 green at 0e1cf3b; 32 style-rendered cases zero violations, color-contrast incomplete, max three blurred panels in isolated specimen. Added opt-in style bridge to existing composer: shared resolver, selected recipe, palette, EN/FA type, shape/surface/elevation/rhythm, independent composition controls, URL and neutral return. Neutral doesn't load style/palette/font dependencies. Full-page optical treatments limited to one hero copy panel over bounded tonal backdrop, other content solid; this is a pilot adaptation, not native glass or a performance benchmark. Existing wireframe artwork/copy are placeholders. 88 scheduled browser states and 10 rendered axe diagnostic views added; CI pending. Full visual identity quality and device review remain open; no production source changes.

CI #36 verified S5 pilot: 88 responsive and ten rendered audit states, zero reported automated violations, incomplete ARIA/contrast. Operator review now active; see LOCAL-CHECKPOINT.md. Four batch-3 directions remain research-only and no production integration has been approved.
