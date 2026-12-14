# Initial inventory — P0 input, not final approval

| Area | Current implementation | Preliminary status |
|---|---|---|
| Header/footer | Wordmark, logo mark, locale, theme, Studio panel, mobile nav, footer signature | Retain function, refine hierarchy |
| Hero | Signal Classic, Diffraction, Open Atelier, Index, Manifesto; canvas material renderer | Retain all as alternatives; Signal default |
| Services | Interactive SEO dashboard, web design specimen/folded-paper graphic, strategy visual | Retain assets; refine page hierarchy and discovery |
| Work | Forma chair, desktop/mobile and print campaign; Orbit analytics dashboard; Aperture gallery, elevation and materials; project viewer | Retain as reusable illustrative cases, refine narrative/density |
| Studio | Manifesto, interlocking rendered forms, material studies (ceramic/textile/stone), principles | Retain assets, refine composition, consider alternatives |
| Process | Four stage artworks (discovery/definition/creation/evolution), tabs/description/deliverables | Retain interactions/art, refine usability |
| Pricing | Horizontal editorial packages and scope comparison | Refine clarity and content |
| Insights | Three editorial optical/data-inspired covers and expandable content | Retain art, refine navigation |
| Contact | Integrated project brief, demo form/dialog and onboarding steps | Refine UX; no real submission |
| Interludes/navigation | Chapter markers, active indicators, progress, scroll-linked graphics | Alternative/refine; avoid unnecessary complexity |
| Palette engine | 5 source colors: ink, surface, brand, detail, paper; derived tokens and contrast | Retain; validate product role mapping |
| Palette management | Library search/family/collection, favorites, add/edit/duplicate/delete, custom, import/export, copy CSS, report, share | Retain, audit usability |
| Identity tools | Editable wordmark, marks/logo upload, 3+3 type presets, tone, PNG board export | Retain, refine discoverability and real typography |
| Comparison | Two palettes, representative hero previews, theme/mode, colors, contrast/favorites | Retain, later full-page compare |
| Historical artifacts | v1–v22 HTML archived; selected screenshots | Archive, recover good variants rather than overwrite |

## Implementation map
`index.html` embeds all CSS, markup and JS. Built-ins are `PRESETS` JSON. `readState`, `persist`, `tokens`, `pairs`, `refresh`, `select`, `setTheme`, `setMode`, `setLanguage`, `renderLibrary`, `openEditor` are core functions. `renderSignal`, `v10Draw`/`v10Load`, `v11Draw`, `v13Paint`/`v13DrawStage` are canvas/rendering; `v12SelectService`, `renderStage`, `v13CaseOpen`, `v13RenderComparison`, `v14ApplyIdentity`, `v14SetTone`, `v14BoardDraw`, v22/v23 IIFEs extend behavior. Later wrappers redefine previous functions; inspect ordering before extracting. IDs: #studioBtn, #panel, #library, #editor, #report, #enquiry, #v22Hero, #v23EnType, #v23FaType. Main sections #home, #services, #work, #studio, #approach, #pricing, #insights, #contact. Main content is bilingual via data-t and en/fa dictionaries. Local storage keys: sudo-palette-studio-v2, palette-studio-tone-v14, palette-studio-identity-v14, palette-studio-hero-v22, palette-studio-fa-type-v23. Don't rename without migration. Google Fonts CSS uses Vazirmatn and Amiri; no local font assets bundled. All original rendered material maps are embedded; separate generation source not recovered.

## History map
v1 54 static palettes; v2 84, five-section interactive site; v3–v8 redesign and eight sections; v9 rendered Signal; v10 chair/studio; v11 architecture and editorial pricing; v12 interactive services/contact; v13 comparison/project viewer/process renders; v14 identity/board/presence; v15–v18 chapters, optics, portfolio and unified hero; v19 materials/design/strategy; v20 Diffraction; v21 continuity and chapter navigation; v22 restore Signal + selectable variants; v23 visible presence, independent type controls, 12 Product palettes (96 total). See archived HTML for actual historical behavior, not just description.

## P0 open tasks
Complete element-level inventory with source selectors, screenshots, responsive states, role/relationships, status and rationale. Record spacing/alignment, heading hierarchy, content density, control conflicts, overlapping/focus issues, font availability, color presence per section, and actual user journey blockers. Do not approve the preliminary retain/refine labels without review. Preserve a reference matrix of actual v23 screenshots; historical refs are not substitutes. Use four reference palettes and actual Persian/English text. Fix only blockers before P1/P2; document everything else for design consolidation.

## Readiness inventory note
`archive/manifest.json` inventories 23 HTML files (22 predecessors plus v23), selected historical images, P0 images and metrics with checksums. Presence in the manifest does not imply a file is on GitHub. See STATUS/development log for transfer results. Preserve all five hero variants and 96 palette entries in the baseline; element-level design classification remains P0 work.

## Phase 3 source ownership correction
Use docs/module-map.json and scripts/impact.py, not the historical monolithic map above. Insights has three native details/summary controls; retain editorial art and disclosures, refine placement/hierarchy later. Studio dialogs and header entry receive programmatic names; panel/menu focus behavior is a baseline usability correction. The 17 workspace targets are developer fixtures, not visitor-facing components. Existing retain/refine judgments remain provisional until audit evidence and Gate A.

## Phase 3 verified retain/refine/alternative classification

Based on source and CI #21 desktop and mobile reference captures. Detailed section geometry and font observations: P0-AUDIT.md. These are proposed design inputs, not approved layouts.

| Component/asset | Classification | Next action / ownership |
|---|---|---|
| Header logo, locale, theme, nav, studio trigger | Retain function / refine hierarchy | Separate visitor CTA from operator access; mobile icon discoverability (shell/navigation) |
| Five hero variants and two original map sources | Retain alternatives | Preserve Signal default; offer both artwork-led and typography-led compositions (hero/artwork) |
| Studio strip, chapter registers, progress dock, interludes | Alternative / refine | Keep useful navigation, reduce repetitive visual framing; no forced scroll (presentation/navigation) |
| Services three tabs, dashboard, folded-paper specimen, growth diagram | Retain / refine | Prioritize service choice and summary, optional detail; don't clone diagrams (process/presentation/artwork) |
| Forma, Orbit, Aperture concept studies and live case dialog | Retain assets / alternative layout | One featured + two compact candidates; keep full exhibition layout as alternative; concepts clearly illustrative (cases/artwork) |
| Studio manifesto, interlocking forms and three material studies | Retain / refine | Distinct agency philosophy vs palette operator experience (presentation/artwork) |
| Four stage cards, material maps and localized evidence | Retain / refine | Improve scanning/step sequence; preserve current interactive rendering (process) |
| Three packages, scope matrix and contact links | Retain information / refine | Clear selection and scope; package links currently navigate to contact; explore prefill only in reviewed flow (shell) |
| Three journal covers, native disclosures | Retain / alternate composition | Compact card/discovery hierarchy; maintain actual reading affordance (shell) |
| Inline brief, name/email/service/message/feedback | Retain / refine | Demo only, accessible input/feedback, honest expectations (navigation/contact) |
| Footer signature, anchor directory | Retain / refine | Simplify useful navigation and retain signature alternative (shell/styles) |
| Palette management, contrast, comparison, identity and board | Retain engine / refine UX | Separate present/design/compare journeys; 96 palettes and persistence contracts remain (library/identity/comparison) |
| EN/FA type selectors and tone settings | Retain / refine | Actual font-family/weight choices need foundation review; not six bundled families (typography/tokens) |
| v1–v23 historical versions | Archive | Reference alternatives, never edit archived source (build) |

No current reusable asset is marked for deletion. Future architecture should distinguish visitor needs from designer/client controls, and design new compositions using the existing component/asset library where useful.
