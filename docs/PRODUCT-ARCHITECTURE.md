# Product architecture — draft for Gate B

Status: proposed, not approved. Phase 3 evidence: CI #21/#22, P0-AUDIT.md and INVENTORY.md. L2 local review deferred; L3/Gate A still pending. Prepare architecture for review while outstanding baseline evidence is completed; do not implement a new visual system or treat a draft as approval. ROADMAP.md remains the only execution plan.

## 1. Three surfaces, one product engine

| Surface | Primary purpose | Audience | Boundary |
|---|---|---|---|
| Sample agency site (root) | Understand the offer, see illustrative work, evaluate approach, start a project | Visitor / prospective client | Complete coherent website without opening design tools |
| Palette Studio | Build, compare and present distinct visual identities using the same sample | Designer/operator and client in presentation mode | Real product; not the development workspace |
| Development workspace (/workspace/) | Inspect actual generated website, isolated sections, viewport and fixture combinations | Developer | Local test fixtures only; no client project persistence |

No authentication roles are implied. Present/Design/Compare are proposed experience modes, not security boundaries. A visitor should not need to learn palette tooling; a client should not have to navigate developer controls. Preserve existing floating-panel entry and every current function until a reviewed replacement exists.

## 2. Visitor journey and navigation

```mermaid
flowchart LR
    A[Landing / clear offer] --> B[Services / find fit]
    A --> C[Work / assess capability]
    B --> C
    C --> D[Approach and scope]
    D --> E[Contact / brief]
    C --> F[Optional concept detail]
    F --> C
    A --> G[Studio entry]
    G --> H[Present or design]
    H --> A
```

Primary navigation: Services, Work, Approach, Pricing, Contact. Home via brand; Insights and Studio may remain secondary in header/footer, to be reviewed in wireframes. Keep theme and language accessible, separate palette-studio entry. Mobile nav should make project CTA, menu, language and studio entry distinguishable. The chapter dock remains an optional presentation variant, not required visitor navigation. All eight existing anchors remain meaningful; don't silently rename IDs or break links.

| Content region | Visitor's question | Main page content contract | Optional detail / alternative |
|---|---|---|---|
| Header | Where am I and how do I navigate? | Brand, primary nav, one clear CTA or contact entry, locale and access to studio | Alternate editorial header; mobile drawer |
| Home | What do you do and why should I care? | Clear offer, short support, primary project CTA, optional secondary work link | Five preserved hero compositions; art is optional |
| Services | Can you help my problem? | Three service propositions with concrete scope and a discoverable selection | Existing tab/visual system or detail panels |
| Work | Can you demonstrate capability? | Three illustrative concepts, visible honest labels; featured + supporting is one option | Existing live case viewer; full exhibition as alternative |
| Studio | What makes the agency different? | Short point of view and principles, optional material demonstration | Longer manifesto / art-led variant |
| Approach | What happens if we work together? | Four clear steps, expected outputs, stage selection | Current stage art and localized evidence; deeper explanations optional |
| Pricing | What kind of engagement fits? | Three engagement types, comparable scope, next step | Expand scope matrix; package-specific brief prefill proposed, not yet implemented |
| Insights | Is there relevant expertise? | Three readable article previews, headline/category and explicit read affordance | Native disclosure or later article detail, not compulsory giant covers |
| Contact | How do I start? | Brief form, clear demo-only status, expectations, validation and success feedback | Future production form/CRM is outside current demo |
| Footer | Where else can I go? | Brand, useful directory and contact path | Signature treatment alternative |

Reading order is not a fixed geometry. Keep overall narrative Offer → Fit → Evidence → Differentiator → Method → Scope → Expertise → Action. Work/pricing/insights consume 47.3% desktop and 51.3% FA-mobile height in measured baseline; use optional detail and stronger hierarchy rather than blanket compression. No invented client results or fake trust logos.

## 3. Palette Studio journey

```mermaid
flowchart LR
    S[Studio entry] --> P[Present current identity]
    S --> D[Design]
    D --> L[Choose or create palette]
    L --> I[Identity and type]
    I --> C[Composition and presence]
    C --> V[Preview]
    V --> Q[Compare]
    Q --> V
    V --> P
    P --> X[Share palette or export board]
```

Proposed shell organization: a visible preview, mode choice, contextual settings panel, clear active configuration summary, and reversible transitions. On narrow screens use a dedicated view/drawer instead of a permanently obstructive panel. Current floating panel is the compatibility entry while a later reviewed shell is built.

| Mode | Required user task | Existing capability to reuse | Later work, not current promise |
|---|---|---|---|
| Present | View a coherent identity with minimal chrome; switch locale/theme; choose preview width when useful | Real page, hero choices, theme/lang, panel toggle, PNG board | Full-screen presentation and client shortlist |
| Design | Browse/filter/favorite 96 palettes, custom CRUD, source roles, color presence, typography, identity and hero composition | Palette library/editor, contrast report, identity settings, existing state/hooks | Named design configurations, undo, more section compositions |
| Compare | Compare A/B under consistent settings without changing active choice until explicit Apply | Two palette previews, shared theme/mode, favorites, swap, apply | Full-page compare across identity/composition; independent variants |
| Export/share | Communicate selected palette and brand visual | CSS copy, JSON palette import/export, palette share link, 1600×1000 board PNG | Complete identity/composition export and share, not conflated with current palette link |

### Configuration boundaries

- Palette: stable ID, five source colors, derived semantic tokens. Theme, full/mono and tone are display inputs; avoid duplicating palette data across modes.
- Identity: editable wordmark/mark/logo, EN and FA typography, palette application and surface/art direction. Current identity and tone keys stay compatible.
- Composition: layout choices per region; currently only five selectable hero variants exist. Other section variants are proposed for Phase 6 onward.
- View: locale, viewport, selected tab/dialog, operator mode and comparison context. Do not accidentally persist transient test fixtures as client configuration.
- Storage: preserve existing keys and saved behavior. Future named designs require a versioned schema/migration and independent review; no migration now.
- Share/export: current palette link contains palette + theme/mode, not every identity/type/composition input. Label it accurately. No promise of full-design share until implemented.

## 4. Responsive and accessibility contracts

- Desktop, tablet and mobile are intentional compositions, not one layout scaled down. RTL is a real reading/order contract; preserve Latin artwork/technical labels when appropriate and use semantic direction.
- Primary action, readable headings, accessible controls and logical focus order are requirements. Avoid forced scroll, inaccessible hover-only controls and excessive ornamental transitions. Native details/dialogs and current focus restoration remain valid patterns.
- Art is optional to meaning; fully recolorable, selectively recolorable and fixed assets have different roles. Do not impose one mandatory sculpture in all variants.
- Maintain full 96-palette compatibility, existing storage and 17 dev preview targets. Validate against four reference palettes, both themes/languages and all six widths; actual font/contrast/device checks complement automated tests.
- Future design contract separates required purpose/content/behavior from flexible proportions, spacing, rhythm and artistic treatments.

## 5. Review decisions before Phase 5

Recommended starting direction: retain the eight-section narrative; compact main-page proof/scope/journal using optional detail; give visitor site priority while making Studio a distinct accessible experience; preserve current artwork and five hero alternatives. Alternatives: full exhibition as selected composition, or shorter landing page with more separate details. Do not lock absolute heights, mandatory layout ratios, exact type families or a particular palette at this gate.

Review Gate A: baseline is technically testable, unresolved audit items and deferred local checks explicitly listed. Gate B: approve/change content hierarchy, navigation, visitor vs studio split, and main/detail boundaries. Then Phase 5 master whole-page wireframes (desktop/mobile/RTL), Phase 6 every section and interaction flow, and Phase 7 foundations. Existing product remains runnable; no source redesign in this draft.

## Composition choice clarification
Operator direction: the structured master is only one proposal. Every region may have centered, asymmetric, immersive, typographic, editorial, grid/list or other layouts suited to its purpose. The wireframe catalog now defines independent options and five mixed whole-page starting points; content purpose and interactions are shared, not fixed geometry. No production variant selection is approved by this draft.

## Subsequent operator direction: unified visual editor
The initial three-surface model evolves toward a local-first SaaS-style design product with a direct-manipulation canvas, contextual inspector, section/component/asset library, integrated design system and independent saved concepts. /workspace/ remains internal engineering preview and /wireframes/flows/ internal interaction specification, not customer-facing menus. Guided creation is optional and non-linear; the replayable instructional tour and contextual ? help are required features. First prototype /editor/ uses the existing real composer renderer, independent local state, and bounded registered editing, not production root integration. See EDITOR-UX.md for current interaction contracts and ROADMAP.md for sequencing. Previous surface boundaries remain compatibility constraints until reviewed migration.
