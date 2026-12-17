# P12 — Guided zero-code workspace redesign

## Operator feedback and acceptance
UC-01 FIX: previous UI generic/unpolished, resembles the retired SEO software. Use SudoMedia calculator red/pink, restrained typography, square buttons, professional software-inspired command rows, meaningful icons and hover help. Start with project selection, then blank/template, then a paper-like structural drawing stage. Reduce simultaneous decisions; do not restrict the number of stages. Keep raw HTML viewer. No operator review until integrated redesign is ready. Reviews must be simple but thorough.

## Sources and design decisions
- Calculator source: FouadSarhadi/sudomedia-catalogs hotfix/calculator at d630404ac0adf83cdc079d27ab4ba8d8cc1f7e44, calculator/style.css. Verified accent #F23C41 and ink #101D38. Use deeper #b82432 for accessible text/filled buttons, pale pink selection states. Chrome only, never override the user's website palette.
- Microsoft Office ribbon: https://support.microsoft.com/en-us/powerpoint/where-are-the-menus-and-toolbars — commands grouped by task, contextual tabs, separate file operations.
- Framer layout: https://www.framer.com/academy/topics/layout — frames, stacks, sizing, positioning, breakpoints.
- Figma auto layout: https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma — vertical/horizontal/grid flows and visual examples.
- Webflow navigator: https://help.webflow.com/hc/en-us/articles/33961320786451-Navigator — separate hierarchy, styling, settings and interactions.
Do not copy product appearance or add external runtime dependencies.

## Intended sequence
1. Project: create, open local project, import, continue. Preserve previous drafts.
2. Starting point: blank drawing paper or preview/apply editable template.
3. Structure: regions, generic boxes, nesting, hierarchy, grid/row/stack, resizing and placement. Neutral preview only; no destructive style removal.
4. Components and content: convert drawn placeholders, fill text/media, reusable items and linked masters. Preserve geometry/identity where compatible.
5. Visual design: palette and token binding, fonts, theme/materials, styles, appearance. Show actual preview and stage-appropriate options.
6. Responsive: widths, base/mobile overrides, automatic layout, visual checks. Remain reversible.
7. Interactions: navigation, semantic HTML/SEO, native behavior, keyboard and accessibility checks.
8. Review and export: visitor preview, code viewer for troubleshooting, backup/export and optional concept snapshots.
All stages are views over the same scene and history, not a mandatory destructive wizard. Allow jumping backward, preserve edits, provide All tools escape hatch.

## Delivery plan
- P12a (implemented first slice, pending CI): isolated guided workspace opt-in at /builder/?workflow=guided; real project entry, source choice, six working-stage ribbon, neutral paper preview, square chrome, actual red/navy palette, initial icons and small CSS tooltip demos. Existing /builder/ remains verified during migration. Stage switches preserve scene. This is NOT the finished UX, nor a new review request.
- P12b: dedicated structural controls/shape roles; responsive layout picker with three visual animated choices; reduce irrelevant properties and library chrome without losing functionality; keyboard/accessibility.
- P12c: contextual component/content stage, visual design stage, palette/typography and materials workflow, meaningful iconography throughout; improve inspector ergonomics and advanced controls; animations explaining sizing, spacing, positioning, layout, fill/fit, anchors and responsive scope. Native select option hover is not a reliable cross-browser interaction; use accessible visible choice tiles where demonstration matters.
- P12d: responsive and interaction stages, review/export; file operations and return/resume state; integrate spotlight tour into stages. Ensure no hidden-control search/navigation traps, no accidental resets, local persistence and offline output parity.
- P12e: independent Chromium evidence for both workflows, all stages, EN/FA, narrow, focus/touch, conflict handling, reduced motion, hover/focus tooltip coverage, 204-case existing export matrix and all six jobs. Inspect actual screenshots and compare professional density, spacing, hierarchy. Make guided workspace the default only after integration and verified migration; preserve old editor as explicit advanced/legacy fallback.
- P12f: replace the previous checklist with a single detailed task-based manual review, step-by-step expected results, small failure-report template, representative projects and mobile checks. Do not request operator review prematurely.

## Guardrails
Existing project namespace, scene schema, native renderer/export, history, templates, original site and legacy editor stay unchanged unless a separately tested change is needed. Guided stage state is workspace-only. No main merge/deployment. Pending: initial slice CI, actual screenshots, full staged migration, icon/animation expansion, complete manual review.


### P12b — structural workspace and visual geometry controls
CI #143 core and independent QA passed (five jobs green; active-site pending at initial inspection). Downloaded actual guided-structure screenshot from artifact 17135522962: new palette and ribbon are present, but generic inspector remains too dense and selection chrome green. Added visual Stack/Row/Grid, Fill/Fit/Fixed and Flow/Free controls mapped to existing native selects and undoable scene commands, meaningful diagrams with hover animation and reduced-motion fallback, stage-scoped structural inspector tabs, advanced geometry disclosure, layer icons, faint drawing-paper grid and red selection chrome. Structure hides component libraries and unrelated controls; All tools and property search still reveal existing options. No schema/renderer/export changes. Added tests for actual layout command, animated tooltip, advanced geometry and nested box insertion/undo. More stage-specific design/content, start flow, visual quality and mobile work remain. New CI pending; no operator review.


### P12c1 — component conversion in the guided content stage
CI #144 all six jobs passed on cc8f707 (https://github.com/FouadSarhadi/web-palette/actions/runs/50098444915). Added an explicit Choose component type action for selected independent box/group placeholders in the Components stage. Reused the existing searchable component browser in conversion mode, with a read-only in-context candidate compiled from WPScene.command, per-type incompatibility messages, disabled invalid conversion, separate confirmation and hidden drag action. Retain the object ID, compatible layout and existing children; interactive groups may require stack layout, and incompatible child structures are rejected rather than silently discarded. Existing insert mode and direct type selector remain available in All tools. Components stage focuses Content/Layout, hides unrelated design/behavior tabs, adds browser icons and a compact conversion shelf. Tests cover preview/cancel invariance, heading conversion with unchanged geometry, undo, and rejection for a populated box. No renderer, storage schema, legacy, or export changes. New CI pending; review suspended. Next: stage-specific visual design and responsive controls.


### P12c2 — focused guided visual design
CI #145 independent QA, core canvas, preservation, UX evidence and legacy visual editor passed on d3d8484; active-site still running when inspected. Design stage now groups real existing controls into Colors, Style, Typography and Identity; separates page-wide settings from selected-object styling, adds a direct Project settings action, expandable custom palette controls, compact color swatches and searchable palette previews for project/local palettes. Choosing a candidate remains non-mutating until the existing explicit Apply action. All tools remains an escape hatch; property search reveals hidden controls. No renderer, schema, project storage or legacy changes. Added guided browser checks for scope, category visibility, custom disclosure, non-mutating palette choice, Apply/undo, font and identity access. CI and actual visual review of this slice pending. Next: richer material and typography previews, responsive and interactions stages, then guided review/export and onboarding. Manual review still suspended.


### P12c3 — actual material and typography specimens
CI #146 core canvas, independent QA, preservation and legacy visual editor passed on 13d0bd1; UX evidence/active-site still in progress when checked. Added reusable preview dialog from shared and local material and font-family fields. Material uses real canonical WPScene.command + WPBuilderDesign.material on a candidate scene and renders the selected object in page context; typography uses actual embedded fonts and project typography in an isolated bilingual sample. Preview is read-only, no scene mutation until Apply, stale scene/selection guard, Escape/close, normal existing undoable operation, no new dependencies or renderer schema. Added regression for rendered serif font, material candidate, preview/cancel invariance, apply and undo; new CI and screenshot inspection pending. Next: dedicated responsive workspace, interactions and review/export, onboarding and final visual verification. Manual review remains suspended.


### P12d1 — guided responsive workspace
CI #147 on 113ad05: five of six jobs passed at inspection; active-site was still running. Responsive stage adds explicit Fit/1440/768/390/320 preview width controls, independent base/mobile editing scope cards, mismatch notice and selected-object inheritance guidance. Existing canonical layout fields, mobile reset, undo, width and scene renderer are reused; no additional breakpoint or storage schema. Focused Layout tab and existing All tools/search escape hatch. Added browser regression for non-mutating width/scope switches, mobile gap override, reset and undo, and screenshot capture. New CI, narrow/device and visual assessment pending. Next: interactions and review/export, onboarding, full verification and consolidated manual review. No main merge or operator review.


### P12d2 — guided interactions and markup review
CI #148 at 578f87d: responsive regression, core canvas, preservation, editor UX evidence and legacy visual editor passed; active-site still running at inspection. Added focused Behavior/HTML inspector, existing-object local-fragment destination picker, direct Build/Play switch, Page metadata shortcut and limited markup review (missing local destinations, empty page metadata and image alternative-text review, explicitly not full accessibility certification). Review findings select the object and appropriate inspector, including from Play. Multi-selection retains existing Type/Layout fallback. Existing commands, renderer, scene schema, storage, runtime and undo are unchanged; new independent QA cases cover link apply/undo, missing-target review/jump, metadata, mode switching and scene invariance. New CI and screenshot inspection pending. Next: dedicated Review/export, onboarding, full visual/device and regression verification, then consolidated manual review. Main unchanged; no operator review requested.


### P12d3 — guided review and exports
CI #149 at 53298bd: preservation and legacy visual editor passed at initial inspection; remaining jobs in progress. Review stage presents Build/visitor preview/raw HTML modes, existing viewport width buttons, object count and limited markup findings, a shortcut to the existing saved concepts workflow, standalone HTML, current-scene JSON and saved-project JSON. Project export follows the canonical save status/disabled state; unsaved drafts retain Scene JSON access. No duplicate renderer, export implementation, schema, or storage. Added independent QA for mode/width changes, exact code-to-downloaded-HTML equality, JSON export, navigation to findings/concepts and scene invariance. Hosted tests and visual inspection pending. Next: contextual onboarding, file entry/resume and full visual/device/QA, then consolidated manual review. Main unchanged.


### P12d4 — stage onboarding and project resume
CI #150 at 3e8f8cc: preservation passed at initial inspection; other jobs running. Added contextual two/three-step tours for each stage using the existing spotlight guide (global guide remains available), independent per-project last-stage preference in localStorage, entry dialog current/selected project details and native project JSON import as a separate copy. Preferences never change scene or backup formats; invalid/unavailable preference storage falls back to Structure. Existing import validation, project limits, unique naming and save pipeline reused. Added regression for stage guide navigation/focus, scene invariance, reload/resume, import-as-copy and per-project stage restoration. Hosted verification and visual assessment pending. Next: comprehensive stage, device, accessibility, screenshot and migration QA before default switch and consolidated operator review. Main unchanged.
