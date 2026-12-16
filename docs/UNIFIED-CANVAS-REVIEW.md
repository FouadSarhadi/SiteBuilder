# Unified Canvas — consolidated candidate review (active)

**Branch:** `feat/unified-canvas`  
**Primary route:** `/builder/` (not the legacy `/editor/`)  
**Status:** Temporarily held for operator-requested spotlight tour and tooltip changes. Previous verified candidate: all six CI #139 jobs passed on `9137786bb980cad81b41826e5035998a02817252`. Actual screenshot evidence assessed; remaining aesthetic concerns below. Not a production release or design approval. Previous RC1 checklist remains historical in LOCAL-CHECKPOINT.md.

## Safe start

Stop the old local server, preserve local modifications, then run in Git Bash:

```bash
git status --short
git fetch origin
git switch feat/unified-canvas
git pull --ff-only
git log -1 --oneline
./start.bat --builder
```

If the branch is not local, use `git switch --track origin/feat/unified-canvas`. Open http://127.0.0.1:8000/builder/ (same origin/port for persisted projects). No reset, storage wipe, merge, deployment or legacy migration without explicit approval. Use a disposable new project or exported backup for destructive checks.

## Release gates before operator review

- All six CI jobs green on the actual candidate; 204 export render cases, 10 native/legacy pairs, at least 14 existing axe scans, zero hard runtime/network/asset/fragment/duplicate-ID errors, zero confirmed axe violations or horizontal overflow.
- Browser evidence includes blank and populated editor, desktop/narrow layouts, template and component galleries, saved projects, precision interactions and floating inspector. Inspect actual screenshots and record observations; no pixel-parity claim from source changes alone.
- Confirm conflict handling, save/reload, undo/redo, export and legacy preservation. Review incomplete axe diagnostics separately; automated scan is not WCAG certification.
- Document any remaining bugs, physical touch/cross-browser limitations, and deferred tasks. Do not promote merely because a workflow uploaded artifacts.

## Single operator session

Use English and Persian, desktop and narrow viewport, with a disposable blank project and one template. Report PASS / FIX / NOT TESTED, screenshots and a brief reproduction for each problem.

| ID | Area | What to review |
|---|---|---|
| UC-01 | First impression | Clear purpose, premium non-generic UI, sensible header hierarchy, usable canvas size, no unnecessary controls or oversized text. |
| UC-02 | Start and guide | Blank start, starter, template gallery, all five presets, individual variants, EN/FA, optional guide and question-mark help. Cancel leaves draft unchanged. |
| UC-03 | Free canvas | Draw sections and boxes, insert native objects, move/resize/reparent, undo/redo, duplicate/delete, keyboard shortcuts, zoom/pan and multi-select. Try Flow and Free position with nested containers. |
| UC-04 | Inspector | Type/content, layout, appearance, behavior and HTML/SEO tabs; property search, theme recipes/materials, color, blur, corners, typography, semantic tags and responsive overrides. Check clarity of disabled controls. |
| UC-05 | Workspace | Hide/reopen/resize panels, float and drag inspector, reload preferences, reset, search/collapse layers, keyboard focus and narrow-screen navigation. |
| UC-06 | Libraries | Browse/filter/preview/insert native components; saved independent copies and linked masters, update/detach; correct insertion destination and no change on cancellation. |
| UC-07 | Design system | Palette variations, light/dark, token bindings, custom palettes, font import, artwork and identity; compare selected designs and confirm changes are intentional. |
| UC-08 | Page composition | Header/hero, services, work, studio, process, pricing, insights, contact and footer. Check hierarchy, density, alignment, artwork, typography and RTL at representative widths. Use original composition as a reference, not pixel equality. |
| UC-09 | Visitor preview | Navigation, disclosures, tabs, carousel, comparison table and local form validation. Preview/Code cannot accidentally modify the scene; form has no backend. |
| UC-10 | Projects | Create/rename/save/switch, concepts, backup/restore, reload; explicit legacy import preview/report and cancel; use a separate test project for replacement. |
| UC-11 | Export | Standalone HTML opens offline, matches saved preview, respects locale, layout and interactions; no editor UI, outbound requests or unexpected external dependencies. |
| UC-12 | Physical input | Real mouse/trackpad and touch if available; scroll, focus, keyboard, drag and narrow controls. Note device/browser/width. |
| UC-13 | Legacy regression | Root sample, legacy editor and route directory remain available; original storage unaffected. Only smoke-test, not a repeat of the old full review. |

## Explicit scope limits

Local-first application, not a hosted collaborative design service. Forms are illustrative, no submission backend. Existing native component schema and allowlisted HTML/CSS capabilities are intentionally bounded; exact legacy visual parity, full cross-browser/physical input certification, and arbitrary code import are not claimed. Record any additional operator-requested refinements before marking the candidate approved.

## Latest visual evidence (CI #138)

[Independent QA report and screenshots](https://github.com/FouadSarhadi/web-palette/actions/runs/49809880103/artifacts/17006841330). Populated mobile canvas top 344px; 204 rendered cases, ten paired screenshots, 14 axe scans, zero confirmed violations or overflow. Reviewed paired top-of-page captures in both languages and native full-page desktop overviews. During UC-08, pay particular attention to header variant distinction, sizing of contained artwork in wide frames, and pacing/height of the cinematic preset. Legacy reference screenshots include control chrome and do not establish pixel equality. Core touch test rerun passed in CI #139. Operator review is now active.

## Final automated verification (CI #139)

[Successful workflow](https://github.com/FouadSarhadi/web-palette/actions/runs/49811897008) · [Independent QA evidence](https://github.com/FouadSarhadi/web-palette/actions/runs/49811897008/artifacts/17007107684). All six jobs passed, including corrected touch navigation and active-site verification. Review may begin. Physical input, cross-browser coverage, aesthetic judgment and operator approval remain open.

### New operator-requested review item
UC-02/04: Run the actual spotlight guide from the header and blank canvas, inspect every highlight, Previous/Next/Go to/Finish/Escape, and check tooltip clarity on desktop hover/keyboard and help access on touch. Manual review is held until the new implementation passes CI.
