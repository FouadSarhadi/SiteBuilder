# Handoff — release-candidate consolidation

Continue [FouadSarhadi/web-palette](https://github.com/FouadSarhadi/web-palette), branch `feat/modular-source`; verify remote HEAD and current CI before edits. Read AGENTS.md, STATUS.md, then the active end of docs/ROADMAP.md (sole plan). Read relevant contracts in docs/EDITOR-UX.md and docs/module-map.json before changing source. Do not load giant embedded asset strings or modify archive/versions/v23.html. Main remains imported v23; no merge or deployment without approval.

The product is a local-first bilingual design and client-presentation workspace, with the original agency sample site retained separately. Start with `start.bat` (Windows) or `python scripts/start.py`; open /editor/ for the unified editor, / for the original sample, /routes/ for all review tools. /workspace/ is an internal isolated fixture viewer, not the client editor.

E0–E4g implemented: registered direct editing, responsive sizing and layout, compatible library insertion/replacement, contextual help and replayable Guide, 96 built-in palettes and custom palettes, independent EN/FA type, local imported fonts, styles, identity/PNG board, named local projects, saved concepts, up to 10 detached comparisons with two live previews, complete project backup, clean presentation and single-language offline HTML export. No arbitrary positioning/reparenting, cloud/auth, production submission or live bilingual HTML export. Preserve operator-liked dashboard, chair/object, meaningful technical drawings, dotted fields and scroll-fill visuals. Anti Slop is optional advisory only.

RC1 functional candidate 99c2bda0f25854b2bf9650023e9e51085a8a5ecb passed [CI #66](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896) in full; includes E4c–g delivery readiness/retry, keyboard continuity, asynchronous state safety, mobile shortcuts and selection consistency. The subsequent docs-only commit consolidates the single operator checklist in docs/LOCAL-CHECKPOINT.md. Functional development is frozen for the deferred manual review; next action is operator testing/feedback, then targeted fixes. Do not infer acceptance or start production integration. MR-01 three-dot element still requires identification; actual device, font/glyph, accessibility, performance and aesthetics remain unapproved.

Development loop: inspect affected contracts, run impact mapping for source changes, use independent tests and real browser evidence, update STATUS/ROADMAP/affected logs, commit and check CI. Do not claim local testing or release approval from CI alone.

## Active Phase 10 (supersedes RC1 freeze)
Operator RC1 verdict FIX/alpha. Read docs/UX-QUALITY.md and active ROADMAP. Independently implement P10a–f, start by verifying the new UX evidence job and examining baseline findings; then first-run/workspace, real free positioning, creative/interaction polish and measured regression. User requested no further manual review until revised build and checklist. Prior functional and manual checklists retained as regression coverage. No approval or deployment.

P10a CI #68 green at c12dfe9. Optional pinned official MCP repository trial added per operator request; verify diagnostic workflow result and use it where supported, otherwise continue existing CDP plan. Local npm DNS blocked; no claim of hosted assistant MCP registration. Read docs/DEVTOOLS-MCP.md.

## Next-session start — P10b
Operator explicitly said update logs now and begin building in the next query. [Official MCP diagnostic #1](https://github.com/FouadSarhadi/web-palette/actions/runs/49547359368) succeeded at a9b76d7; [MCP evidence](https://github.com/FouadSarhadi/web-palette/actions/runs/49547359368/artifacts/16883461041) and [CI #68 UX baseline](https://github.com/FouadSarhadi/web-palette/actions/runs/49530458130/artifacts/16874056048) uploaded. CI #69 was running at last inspection. Recheck HEAD and CI; obtain safe textual baseline observations/review JSON and visual evidence where possible (binary CI artifact access not verified). Do not report visual assessment without seeing screenshots. Begin P10b clear first-run actions and workspace interaction architecture, comparing relevant mature editor patterns, using bounded implementation and independent browser evidence; then P10c genuine free placement. Existing MCP smoke script, Playwright/CDP, UX evidence checker and original regressions remain intact. Prior checklist remains historical, no user manual review until polished P10f. Do not merge/deploy.

P10b1 pushed: nonblocking start welcome, five-layout project chooser and direct sample edit; separate named project creation uses existing store, no destructive preset apply. MCP diagnostic extended to relevant source changes, chooser captures, independent trace summary; UX review prints numeric summary. Baseline #68 logs 56 flags/28 screenshots/zero page errors; not confirmed defect count. Verify CI, fix any regressions, complete first-run journey tests and shell refinement, then P10c. No new manual review.

P10b2 adds quick find, explicit task navigation and breadcrumb selection. Verify newest CI/MCP, inspect detailed UX flags, fix any regressions. Continue P10b refinement/P10c genuine free placement. MCP #2 bounded guide trace step passed, not a general performance or visual verdict.

P10c1: real two-axis free-offset pilot on split hero title/body/art, retaining flow slot. Shared WPSpatial geometry and optional component offsets, independent viewport scopes, pointer/keyboard and delivery parity. CI #72 editor/UX failed Escape and mobile navigation; corrected with explicit Escape and conditional reveal; print traceback. MCP #3 green. Recheck CI; expand true absolute frame editing and resize/stacking/registered targets after verified pilot. No manual review.

P10c6: compatible Shift-drag transfer and sustained pointer benchmark pushed; CI #77/MCP #8 green for previous frame selector. Verify latest CI/MCP, inspect pointer summary and issues UX-26/27, correct failures; proceed with spatial coverage and P10d polish. No manual review yet.

P10d1: #79 editor/preservation green, UX blocked by apt 403 before benchmark, active-site running at inspection. MCP #9 green. New install helper plus project manager hierarchy/search/conditional cancel form and full name accessible label. Verify latest CI, retrieve sustained pointer summary, continue library/inspector polish. No manual review.

P10d2: #80/MCP #10 green, pointer metrics verified as above (lab callback gaps). Compact library with single focused iframe, current/proposed and hidden/no-op selection guards, sidebar context. UX-30/31 added; verify latest CI, then Inspector organization and remaining spatial coverage/visual assessment. No manual review.

P10d3: Inspector disclosure groups and semantic component labels, guide and regression updates. CI #81 editor/preservation and MCP #11 green, UX/active-site running at inspection. Verify latest CI and fix any tests needing explicit secondary group expansion. Continue property grouping, workspace consistency and remaining spatial scope; UX-32/33 tracked. No manual review.

P10d4: #81 green; #82 editor/UX/preservation and MCP #12 green; active-site running at inspection. Actual screenshot retrieval works via GitHub download_workflow_artifact (uploaded ZIP in /mnt/data); artifact 16909930194, visually inspected six states. New mobile chrome/More and property readout/frame alignment; verify hosted and inspect updated images, then compare density and other outstanding UX-12/14/36. No manual review.

### Unified canvas direction
Read docs/UNIFIED-CANVAS.md and new P11 roadmap. User wants single draw/type/style/play/export workflow, blank or editable templates. Research and proposal committed only, no new engine. Existing fixed-slot editor remains legacy while scene model is proven; preserve all assets and schema-1 backups. CI #83 failed only visual-editor mobile gate 443.296875 > 440 (UX-37), MCP #13 green. First fix baseline, then P11a scene model/renderer spike and P11b vertical slice. No manual review or main merge.

UX-37 baseline stabilization patch: CI #84 reproduced 443.296875px vs <=440. Mobile spacing-only change, unchanged geometry gate, actual height printed in test. Verify new CI and report status before branching to the unified canvas environment; no new builder code.

P11a: work only on feat/unified-canvas, based on fully green 596d917 (CI #85/MCP #14; UX-37 resolved 421.30px). /builder/ native isolated scene model/compiler spike; schema namespace web-palette-scene v1 distinct from editor schema-1; no old storage changes. 12 direct engine assertions passed; browser CI pending. Next verify builder and legacy tests, implement P11b drawing and direct manipulation/local save, then compare against documented engine options before larger commitment. No review or deploy.

P11a follow-up: #87 legacy checks passed; builder job setup failed due mistyped upload-artifact SHA, fixed to existing CI pin. Verify new run before P11b. Existing P11 roadmap and UNIFIED-CANVAS acceptance criteria sufficient; no duplicate plan. Defer manual UI/UX review to P11f.

P11b1: #88 builder/preservation green, remaining legacy jobs running at inspection. New direct DOM gestures, optional absolute position, Build/Play, isolated local autosave and validated backup/open. Script-disabled same-origin iframe; strict compiler. Verify latest hosted tests; refine placement/reparent, responsive/touch/keyboard, add image/button and shared style engine. No manual review.

P11b2: #88/#89 green; artifact 16972128217 desktop/mobile inspected. Responsive per-field mobile layout (<=700), exact viewport scrolling, common CSS compiler, Shift-drag atomic transfer and parent/order controls, keyboard nudge, locale/title. Reset old parent-relative positions on transfer, preserve remaining overrides. Model checks passed; new browser tests pending. Next image/button and palette/material engine, responsive/touch and contextual UX.


P11b3: verified parent ba75ea7, CI #90 all green. Current batch adds local raster image import/alt, semantic navigation button, five local material presets, text/transparent fill controls and export checks. Recheck hosted CI before advancing; full shared palette/recipe integration and advanced responsive sizing remain open. No manual review yet.


P11c1: CI #91 green at 77e9f41. Current batch adds optional responsive width modes/max width, alignment/distribution/grid and physical horizontal anchors with gesture integration. Recheck hosted CI; next multi-selection and atomic editing/alignment, intrinsic free-content reserve and touch. Legacy untouched; no manual review.


P11c2: Ctrl/Meta-click or explicit Multi-select mode for same-parent objects; independent outlines, one-command duplicate/remove, fresh subtree IDs with internal fragment remap, group/ungroup consecutive flow siblings, align/distribute free siblings using measured preview geometry and matching responsive scope. Grouping may reflow layout intentionally; free/mixed/nonconsecutive groups rejected. No batch drag/snapping yet. Existing v1 scenes remain valid. Verify CI #92 and latest push before further work. Next snapping/guides, multi-object drag and touch/focus. No manual review.
