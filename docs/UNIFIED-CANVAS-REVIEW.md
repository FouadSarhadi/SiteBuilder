# Unified Canvas — consolidated guided candidate review (P12)

**P12 branch:** `feat/unified-canvas`

**P13 work:** `codex/live-design-workflow`

**Default:** http://127.0.0.1:8000/builder/  
**Status** — Operator returned FIX after the P12 review, recorded locally 2026-12-18. Base checkout c7305f8. The exact reviewed SHA was not supplied. No release approval.

- FIX on 01, 02, 03, 05, 06 and 09. See ISSUES P12-R1–R7 for the implementation and remaining limits.
- PASS on 04. Tentative pass on 07. Partial successful sample on 08.
- Untested by operator on 10–17. Prioritize mobile output over mobile authoring. Keep the existing regression coverage for both.
- Focused retest when ready — hover Create, replay the single stage guide, search Text and clear, edit an HTML element and Persian text inline, test an anchor in Play, then switch between whole-page and linked-only updates. Verify the role map, local override, Undo and exported phone layout. No new intermediate review required.

The [P11 review](UNIFIED-CANVAS-REVIEW-P11.md) is historical regression coverage, not a second manual review. This is the single active checklist.

## P13 focused checks for the next consolidated review

- Start from a blank project. Insert a Hero in Live design and check how absent destinations are reported. Undo, then try a complete template.
- Preview light, dark, material and palette changes. Compare Fit and 390 px. Cancel and verify original colors. Apply and verify a single Undo.
- Edit a heading, select the section, then compare layouts in Live design → Sections. Compare page styling with template defaults, then check outer size, mobile spacing, retained text and destination links. Check unmatched content before committing. Repeat with Persian.
- Check the exported page at real widths and inspect saved projects after reload. Verify the old editor remains independently usable.

## Start safely

Stop the existing server. Preserve uncommitted work before switching branches or pulling.

```bash
git status --short
git fetch origin
git switch feat/unified-canvas
git pull --ff-only
git log -1 --oneline
./start.bat --builder
```

If the branch is not local, use `git switch --track origin/feat/unified-canvas`. Use the same local origin/port as before. Do not clear storage. Back up valuable projects first. Use disposable projects named **Review — blank EN** and **Review — template FA**. Save a concept named **Before refinement** in the template project before substantial changes.

Report each ID as PASS / FIX / NOT TESTED. A short note and screenshot for failures are enough. You do not need to repeat the automated 204-case matrix.

## 1. Opening and working environment

- [ ] P12-01 — First impression. Open the default URL. Verify that the file dialog opens first, with project creation, saved projects, continue and import. Assess whether the red/pink and navy chrome, square controls, typography, density, icons and ribbon feel like a polished professional application rather than generic web UI. The site preview should remain visually distinct from editor chrome.
- [ ] P12-02 — Create a project and choose Blank. Create the second project using From template; preview several presets in the gallery, change the language to Persian and apply one. Canceling the gallery should return to source selection without replacing the draft. Switching projects must preserve both.
- [ ] P12-03 — Guide and workspace. Open Stage guide on each stage; test Next, Previous, Go to, Escape, Close and focus return. Open the global guide too. Hover and keyboard-focus structural choice tiles and inspect helpful animated diagrams; inspect question-mark help. Try Layers search, panel collapse/reopen, resize and floating inspector in All tools. Report controls that are unclear, redundant or hard to locate.

## 2. Structure — draw a page before styling

- [ ] P12-04 — In the blank project, draw three regions (header/hero, main and footer). Draw and resize generic boxes within them, create a nested group and use the hierarchy to select and reorder. Test drag, free placement, flow, multi-selection, duplicate, delete, undo/redo, zoom, pan and keyboard nudge on a disposable object.
- [ ] P12-05 — Try Stack, Row and Grid; switch Fill/Fit/Fixed and Flow/Free; adjust gap, padding and alignment. Verify that the neutral paper stage is uncluttered and genuinely helps you reason about geometry. Switching away and back should preserve the design, not delete appearance. Are controls understandable without reading a guide?
- [ ] P12-06 — Jump between stages, return to Structure and change layout. The same hierarchy, object identity and edits must remain. Test All tools and property search as escape hatches.

## 3. Components and content

- [ ] P12-07 — Convert a placeholder into a heading, then another into a button or card. Preview and cancel one conversion; confirm another. Identity and compatible geometry should remain, and populated incompatible containers should not silently lose content. Undo and redo the confirmed conversion.
- [ ] P12-08 — Browse/filter native components, inspect actual candidate previews and insert into the intended container. Try text, image, link/button, tabs or accordion, carousel, table and form. Edit text and content. Test component drag placement and independent saved copies; in All tools, test a linked master, local override and detach. No accidental changes on cancel.

## 4. Design

- [ ] P12-09 — Select Page, apply a project palette and light/dark identity; select a single object and try local colors, semantic role, style recipe, corners, blur/material and typography. Compare real material and font specimens; cancel once, apply once and undo. Try a custom palette and font import if available. Ensure controls clearly distinguish project-wide vs selected-object changes.
- [ ] P12-10 — In the Persian template, assess header/hero, services, work, process, pricing, insights, contact and footer. Inspect RTL typography, artwork, hierarchy, rhythm, spacing and contrast. Try another preset or section variation in a disposable project if useful. Do not expect exact legacy pixel parity.

## 5. Responsive

- [ ] P12-11 — Select Fit, 1440, 768, 390 and 320 widths. Verify preview size independently of layout scope. Change a mobile gap or padding, compare desktop and mobile, then reset the mobile override and undo. Check that mismatch guidance is clear; base layout should not change unintentionally.
- [ ] P12-12 — Resize the actual browser to 390 and 320 pixels (and use a real phone/touch device if available). Try stage navigation, More tools, Layers/Properties jump and back, mobile review disclosure, guides and focus. Check that the canvas retains useful space, targets are reachable, scrolling works and the workspace does not overflow horizontally. Note device and browser for actual touch testing.

## 6. Interactions

- [ ] P12-13 — Select a button or link, choose an existing destination, test it in Play, return to Build. Try tab/accordion initial states, manual carousel controls and keyboard navigation. Test a form's local required-field validation (no backend). Play should not edit the scene.
- [ ] P12-14 — Add meaningful image alternative text and page title/description; choose a supported semantic tag. Create a deliberately missing fragment target and use the markup review to locate it, then fix/undo. Review decorative images, keyboard order and text/background contrast manually; the automated review is limited.

## 7. Review, persistence and export

- [ ] P12-15 — In Review, toggle Build, Visitor preview and Raw HTML. Switch widths in preview. Confirm the same page/content is retained. Download HTML and open it offline; check EN/FA, responsive layout and native interactions without editor chrome. Download scene JSON and project JSON; check that the distinctions are clear.
- [ ] P12-16 — Save a concept, make a reversible change, compare to the concept, restore only in the disposable project. Rename/switch projects, reload, continue the last stage and verify saved edits. Import a project JSON backup as a separate copy, not a replacement. Try scene restoration only in a disposable project.
- [ ] P12-17 — In File, use Open classic workspace after saving. Confirm the same project and concepts. Edit a disposable object, save and return to Guided workspace; confirm the edit and last stage. Open the separate legacy editor and original root site only for a smoke check; do not migrate or overwrite their data.

## Feedback

Copy this format for each failure or design refinement:

```text
ID:
PASS / FIX / NOT TESTED:
Project / language / stage:
Browser / device / width:
What I did:
Expected:
Actual / what should change:
Screenshot (if useful):
```

For a general visual impression, name the stage and describe what feels wrong (font, density, hierarchy, color, icons, placement, interaction or missing capability).

## Known boundaries

Local-first and native/allowlisted components; no live submission backend, arbitrary code import or hosted collaboration. Automated axe scans do not establish WCAG conformance; color-contrast diagnostics remain incomplete. Physical touch, cross-browser and operator aesthetic judgment remain open. Review only the candidate after its final CI gate passes. Main is untouched.

## P13b review additions

Rename a new template heading, change its text and swap Hero layouts with matching content enabled. Check the removal list before Apply. Try Buttons with a different role, pill corners and full width. Verify its link in Play, then Undo. Try both languages.

### Focused follow-up
Check the exact button that nested an editor under Test in Play. Try changing a Hero via Components and layer right-click, applying a branch palette, moving a lower section, and double-clicking its layer to jump. Check identity insertion and editing a button destination. No general repeat of R01 or R09 requested.

### P14 — current focused manual review
Use a fresh template in the guided builder. Prior checklists are historical context.
1. Components → Browse components. Inspect a Card and compare with Section layouts. Try switching the Hero without disturbing the rest of the site.
2. Select the Hero and open … → Quick edit. Switch Layout, Design and Actions. Adjust padding, gap and margin. Close and undo one edit.
3. Design → Colors. Apply a dark palette to the Hero and its children. Insert a new button inside it. Check the rest of the page and try another Hero layout.
4. Design → Style. Preview two materials. Apply one while keeping colors. With an active page palette, return to Colors and choose Use page colors again.
5. Test the original problematic button in Play. Review the output on a phone width and repeat any confusing workflow in Persian. Record friction, wrong results or missing controls.

### P14 operator response
R01 improved Design, Typography and Identity. R02 spacing and numeric input follow-up. R03 and R04 accepted. R05 clarification only — select an object → canvas ⋯ → Quick edit. R06 accepted. R07 materials need individual polish. R08 extend right-click to canvas. R09 nested editor fixed. R10 insufficient professional components and controls. Next consolidated review follows [P15](ROADMAP.md).

R05 follow-up — operator approved keeping Quick edit and requested ongoing polish. Launcher height increased. Retain contextual editing and organize future additions by task.
