# SiteBuilder feature map for agents

Snapshot of guided builder at `61823ec`. Update this file when a user entry point, owner or feature boundary changes. The [roadmap](ROADMAP.md) owns sequencing and [module-map.json](module-map.json) owns dependency checks. Planned features are not current functionality.

## First five minutes

1. Read current STATUS tail, active ROADMAP phase and relevant issue IDs. Run `python scripts/impact.py unified-canvas`. Avoid bulk reads of embedded artwork or archives.
2. Start with `python scripts/start.py --builder` and open /builder/. Guided is default. /builder/?workflow=classic shares projects. /editor/ is a distinct legacy editor. Root index.html is generated and is not the builder.
3. Search the control ID below in builder/ and tests/. app.js constructs many fields during render, so absence in index.html is not evidence of absence in the UI. workflow.js filters tabs by stage. inspector.js rearranges existing controls.
4. Follow edits from a UI event through app.js act → scene.js command and validate → history → render and persistence. Preview and standalone HTML share WPScene.render. Preserve IDs, undo, preview sandbox, runtime hashes and backup compatibility. Never mutate the rendered website as the stored model.
5. Check changes with impact --check, build.py, verify.py quick, builder and builder-qa. Use isolated browser storage, EN/FA and narrow exported pages. See tests/README.md for dependencies.

## Menu → control → owner

All file paths in this table are relative to builder/. Availability depends on selection, stage and Play state.

| Entry | What is available | Search anchors and owners |
|---|---|---|
| File / startup | Blank, named projects, EN/FA presets, import and classic fallback | workflow-start, workflow-template, workflow.js, projects.js |
| Projects and concepts | Local drafts, duplicate, rename, delete, saved snapshots, compare, restore, retry | project-select, concept-compare, workspace-retry, app.js, projects.js, storage.js |
| Structure | Select, draw section or box, flow/free placement, pan, snap, multi-select, nudge, group, align, reorder | tool-section, placement, viewport-stage, interaction.js, scene.js |
| Layers | Search, expand, collapse, selection path, jump, F2 or slow rename, context menu with copy, cut, paste, duplicate and move | layer-search, layerClick, layerActions, navigation.js, app.js |
| Components → Browse | Search and filter 16 blocks, real insertion preview, drag or convert a shape. Section layouts opens Live design | component-results, component-preview-frame, componentTarget, inspector.js, app.js |
| Components → selected object | Type, name, HTML element, content, direction, image or artwork, alt, linked master operations, button destination | element-tag, content-link, image-file, change-section, app.js |
| Libraries / All tools | Saved copies, linked instances, publish and detach, component import/export, whole template picker, legacy conversion and report | saved-component, linked-master, template-picker, legacy-preview, component-library.js, legacy-migration.js |
| Layout | Stack, row, grid, tracks, alignment, row and column gaps, four-sided padding and margin, Fill/Fit/Custom width, height and min/max dimensions, placement, anchors and parent | panel-layout, width-mode, workflow-geometry-more, inspector.js dimensions and spacing, scene.js effectiveLayout |
| Design → Colors | Page palette, custom colors, theme, presence, whole-page or linked-only, selection palette, apply to descendants, page reset and local overrides | project-palette, apply-branch, inherit-page, token-pair, design-library.js, scene.js branchColors |
| Design → Style | Material samples, 14 recipes, opacity policy, corner radius, preview and keep colors | surface-samples, library-recipe, keep-layer-colors, workflow.js materialCommand, foundations/styles/engine.js |
| Design → Effects | Layer and fill opacity, borders and corners, shadow, light, glow, blur, refraction. Sparse style.effects overrides material defaults. Reset by group or all. | detail-controls.js effects, details.js paint and filters, scene.js rules |
| Interactions → HTML / SEO or selection ⋯ → Custom code | CSS declarations, title, aria-label, data-custom-* attributes. Eligible containers can append an isolated HTML and JavaScript widget. | detail-controls.js editor and exportPage, details.js check and widget, scene.js code |
| Design → Typography / Identity | Imported fonts, heading/body settings, local text styling, direction, wordmark and logo. Identity is page-level and inserts independent copies | project-font-file, font-family, direction, brand-save, place-brand, app.js, editor/fonts.js |
| Responsive | Fit and device widths, base and mobile layout overrides at ≤700 px, reset inheritance | layout-scope, mobile-inherit, workflow.js, scene.js |
| Interactions / Actions | In-page destinations, web URLs, email, telephone, same/new tab for web URLs, tabs, carousel, accordion and local form behavior, Play, markup checks | href, workflow-link-target, workflow-test-behavior, interaction.js, scene.js attach functions |
| Review and command bar | Undo/redo, Play, generated code viewer, HTML download, scene JSON backup/restore, project transfer | mode, code-source, download, backup, restore, app.js |
| Canvas → right-click or ⋯ → Layer actions | Same actions as Layers, including rename, clipboard and order. Native menus remain during text editing and Play | interaction.js contextmenu, navigation.js canvasMenu, app.js layerActions |
| Canvas → ⋯ → Quick edit | Floating Type, Layout, Design, Actions and HTML inspector. Same control tree as sidebar. Done restores the prior stage | builder-quick-toggle, quickActions, quickEditor, inspector.js popup |
| Live design | Page style, section swaps or insertion, button appearance and internal targets, Fit/390 preview, Apply/Cancel | live-launch, sectionChoice, buttonDraft, live-design.js, templates.js |
| Help and workspace | Stage walkthrough, contextual help, property search, dock/float and panel resizing | workflow-stage-guide, property-search, help.js, navigation.js |

## Catalog and boundaries

- Blocks in app.js componentCatalog: section, box, group, card, heading, text, image, navbar, link, button, accordion, tabs, carousel, gallery, table, form. Check scene.js registry for internal panel types.
- templates.js supported: 5 complete starting points, 41 variations covering header, hero, services, work, studio, process, pricing, insights, contact and footer. Whole-template loading resets the scene. Single-section replacement is undoable. regionKey and slotKey support content matching. Ambiguous names require review.
- 96 built-in palettes. New native children inherit a scoped branch palette. Existing moves, saved copies and explicit overrides need separate handling. Materials are resolved snapshots. Current glass treatment is an approximation.
- Code view displays the default HTML without custom additions. JSON stores code as inert strings. HTML export requires explicit layer choices each time. CSS preview disables scripts. Test widget runs only in a sandbox after confirmation. Live design → Buttons, Components and Actions share href and optional newTab. Play displays external destinations. Standalone HTML uses real links. Forms have no submission backend. Image and logo uploads preserve originals up to 16 megapixels within the serialized scene budget (16 Mi characters). Workspace limit is 64 Mi characters. The separate localStorage component library can hit browser quota earlier. See P15 for missing capabilities.
- Regression entry points in tests/: builder.py for core and export, builder_review.py for Play and typography, builder_live.py for swaps, builder_controls.py for layers, builder_inspector.py for Quick edit and inheritance, builder_qa.py for broader visual and accessibility evidence.

## Placement rules for future controls

Give each task one primary location. Shortcuts should open that same control or call the same command. Show the active scope and resulting change in plain language. Keep navigation available in any order.

| User question | Primary location | What belongs here |
|---|---|---|
| Which project or version? | File and Projects | Create, open, restore, import and compare |
| Where does it go? | Structure and Layers | Draw, arrange, nest, move, select and find |
| What goes here? | Components | Insert, replace, browse variations and edit content. Separate sections, blocks, saved items and artwork. |
| How big and how far apart? | Layout | Dimensions, units, spacing and placement. Keep shorthand visible and expand sides on demand. |
| What should it look like? | Design | Colors, Typography, Identity, Style and planned Effects. Distinguish page, branch and layer. Show inheritance and reset next to overrides. |
| What changes by screen size? | Responsive | Preview widths, overrides, inherited values and reset |
| What happens on activation? | Interactions | Destinations, actions, states, behavior and Play |
| Is it ready? | Review | Semantics, accessibility checks, preview and delivery |

Use Live design for visual comparisons. Keep Quick edit as a contextual shortcut to the inspector. Put frequent actions first in the ⋯ menu and share context commands with Layers. Preserve a compact default view. Use disclosures for deeper controls, the wider canvas or dialogs for comparisons, and the stage guide for the next useful action. Do not require the guide or force a sequence. Keep labels, keyboard access, touch targets, help, undo and preview behavior consistent across surfaces.
