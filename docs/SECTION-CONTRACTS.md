# Section and interaction contracts — Phase 6 candidate

Status: draft for C2 review. Read PRODUCT-ARCHITECTURE.md for proposed journeys, ROADMAP.md for execution sequence, and wireframes/catalog.json for 41 independently selectable region layouts. CI #28 validates their scheduled 142 responsive configurations, not a final design choice. Every region may have additional appropriate structures. These contracts define meaning and behavior rather than mandatory columns, sizes, artwork or surface colors.

## Region review matrix

| Region | Required content / function | Responsive and variant-specific guidance | Interaction / real source |
|---|---|---|---|
| Header | Brand/home, accessible primary destinations, project action, locale and Studio access | Inline, centered, minimal, editorial; keep utilities discoverable without horizontal overflow; mobile menu distinct from Studio | navigation wireflow; workspace header |
| Hero | Clear offer, supporting copy, primary CTA | Split, centered, immersive, manifesto, asymmetric; art optional; overlay requires readable protected text; text-first mobile order unless meaning warrants otherwise | Existing five hero modes and real artwork; workspace home |
| Services | All three service propositions, scope and optional evidence | Cards, list, bento, showcase; featured service never hides access to others; no hover-only selection | service wireflow; workspace services |
| Portfolio | Forma, Orbit, Aperture concept labels; honest illustrative status; details | Featured, grid, exhibition, index; imagery may dominate selected layout, but detail action must remain visible; avoid invented client metrics | case wireflow; workspace work |
| Studio | Agency point of view and principles; differentiate positioning from the design tool | Split, centered manifesto, visual-led, editorial; portrait/material field optional; readable text line lengths | workspace studio; separate Studio modes wireflow |
| Process | Four ordered stages and outputs | Tabs, horizontal/vertical timeline, diagram; selected stage visible; on mobile preserve full sequence, use wrapped or vertical controls | process wireflow; workspace approach |
| Pricing | Three engagement types, comparable scope, enquiry path | Cards, matrix, editorial rows, featured; maintain comparable meaning even if featured; label matrix row/column associations; no invented prices | scope wireflow; workspace pricing |
| Insights | All three article titles, category and clear reading action | Grid, magazine, list, editorial; cover size optional; no truncated reading affordance | journal wireflow; workspace insights |
| Contact | Labels, expectations, editable brief, demo notice, validation and confirmation | Split, centered, minimal disclosure, guided grouping; no actual submission; focus invalid fields; keep input when validation fails | contact wireflow; workspace contact |
| Footer | Brand, useful navigation and contact path | Directory, minimal, signature, centered; large signature never displaces essentials; all links reachable | navigation wireflow; workspace footer |

## Cross-region behavioral contracts

- Preserve logical DOM order, keyboard focus, Escape and return paths, mobile touch and reduced motion; RTL changes reading order intentionally, not all artwork or mixed-script content.
- A section variant is composition, not a palette, typography or identity change. Retain shared IDs, locale and state connections during eventual integration. No variant-specific shadow palette engine.
- Detail may be a native disclosure, dialog or later page: select based on content and user need, not one mandatory UI. Modal states must trap/restore focus through native behavior and have accessible names.
- Preserve demo-only project brief and concept labeling. No real personal information collected by these review prototypes.
- The prototype's state cards are clickable review diagrams; transitions simulate intended states. They do not implement forms, storage, export, actual palette imports or real Studio mode changes. Use the linked real fixture for current behavior.

## Studio interaction review

Review present/design/compare and export, palette selection/custom copy/import validation, identity/independent EN-FA typography/board, and composition as separate concerns. Compare candidates must not change the active configuration until explicit Apply; cancel keeps it. Existing palette selection in the real Studio remains live. Proposed named designs and whole-composition export are future work, require storage and schema review. Keep current 96 presets, custom/favorite behavior, contrast, board PNG, palette share/JSON/CSS functionality intact.

Open [wireflows](http://127.0.0.1:8000/wireframes/flows/) after starting the server. Ten flows, 37 states and 66 action transitions are defined in wireframes/flows/flows.json. Each includes the associated real workspace fixture. The route directory is docs/ROUTES.md. No C1/C2 approval inferred; high-fidelity foundations and implementation remain separate.

CI #29 verified the wireflow graph/browser tests in both languages (74 review states and 132 action executions), as well as all scheduled composition states and product checks. Gates remain provisional. Visual foundations candidate: [VISUAL-FOUNDATIONS.md](VISUAL-FOUNDATIONS.md).
