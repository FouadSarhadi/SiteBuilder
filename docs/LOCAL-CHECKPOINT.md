# Consolidated local review — historical December 14 checkpoint and current December 15 preparation

**Current preparation (December 15):** E4b verified at `5e45bfe` by [CI #61](https://github.com/FouadSarhadi/web-palette/actions/runs/49419183854). Intermediate manual checks are deferred by the operator. Release-candidate audit is active; the exact candidate SHA and final checklist will be refreshed before requesting the single manual review. The earlier checkpoint immediately below is historical, not the current review target.

Branch: `feat/modular-source`
Verified runnable commit: `10ee8b440d0ac5ca2b0a1e80ecb0022000db9abf`
[CI #36](https://github.com/FouadSarhadi/web-palette/actions/runs/49315907345): completed successfully, preservation and active-site jobs green. The subsequent checkpoint commit is documentation-only. Operator is back at PC and requested this consolidated review. **Operator feedback received: FIX / incomplete; see recorded review below.** L1 was accepted; L2 explicitly deferred, L3 and design gates pending. This is not L4 approval (integrated production components), L5 approval (cohesive reference site) or final release.

## 0. Launch

Stop the previous server. In Git Bash, from the repository root:
```bash
git status --short
git fetch origin
git switch feat/modular-source
git pull --ff-only
git log -1 --oneline
./start.bat
```
If the local branch does not exist, use `git switch --track origin/feat/modular-source`. Preserve local modifications before switching or pulling; no reset/force checkout/merge to main. Note the actual tested commit. Python 3.10+ required; no npm or browser test packages required for manual preview. Use 127.0.0.1:8000 consistently (localhost or another port has separate storage). If occupied, stop the other server or use `./start.bat --port 8001` and substitute the port. Do not wipe existing saved site data. All addresses: [ROUTES.md](ROUTES.md) and [browser directory](http://127.0.0.1:8000/routes/).

## 1. Actual site — baseline and L3

[Root website](http://127.0.0.1:8000/).

- [ ] Windows starter succeeds; route directory opens all intended pages. Natural scrolling, eight sections, header/footer, no missing art or clipping.
- [ ] Desktop and mobile navigation; Persian/English and RTL, mixed-script content, numerals, shaping, punctuation, wrapping and actual font weights. Check each available production type option.
- [ ] Ember/Citron/Iris/Carbon (product-mono), light/dark, full/mono, quiet/balanced/bold: readable actions and coherent palette/artwork changes.
- [ ] Five actual hero variants: Signal Classic, Diffraction, Open Atelier, Index, Manifesto; correct artwork/copy on switch.
- [ ] Service selection/keyboard, four process stages and evidence, portfolio viewer open/close and focus return; pricing and insights.
- [ ] Demo contact: missing fields, correction, confirmation with no real submission. Use invented values only.
- [ ] Studio library search/filter/favorites; create or duplicate, edit and delete a temporary custom palette; JSON export/import and invalid JSON rejection. Do not delete existing user palettes.
- [ ] Compare: candidate does not mutate active state until explicit Apply; cancel/swap/apply as provided.
- [ ] Temporary identity name/mark and independent type settings; header/footer, contrast, comparison, CSS/JSON and PNG board export, share link as implemented (not full-design export).
- [ ] Reload persists actual site preferences, favorites and custom data. Restore test settings as desired.
- [ ] Keyboard Tab/Shift+Tab, Enter/Space, Escape/focus restoration; touch, focus visibility, actual contrast, console errors and scrolling performance.

## 2. Development workspace — L2

[Workspace](http://127.0.0.1:8000/workspace/), [mobile hero fixture](http://127.0.0.1:8000/workspace/?view=home&width=390&language=fa&palette=product-iris&hero=diffraction).

- [ ] Whole page and isolated sections show the real generated export, not a duplicate.
- [ ] Panel/library/report/compare/identity/board targets, real preview controls.
- [ ] 390 and 1440 widths; palette/theme/language/type/hero/presence update correctly, no overflow.
- [ ] URL/reload/reset; change fixture then check root retains its own settings.
- [ ] Verify real font rendering, clipboard/download on actual site where sandboxed preview limits apply.

## 3. Architecture and layouts — B/C1/C2

[Composition gallery](http://127.0.0.1:8000/wireframes/), [neutral composer](http://127.0.0.1:8000/wireframes/compose/), [original master](http://127.0.0.1:8000/wireframes/master/), [interaction wireflows](http://127.0.0.1:8000/wireframes/flows/).

- [ ] Visitor journey and separate client/design Studio experience make sense; hierarchy and optional details support the offer, not a mandatory geometry.
- [ ] Five hero alternatives genuinely distinct (split/centered/immersive/manifesto/asymmetric); sample alternatives in each other region, including list/bento/showcase, grid/exhibition/index, pricing matrix and footer.
- [ ] Five neutral whole-page presets: baseline, centered, editorial, cinematic, graphic. Note promising vs repetitive compositions.
- [ ] Independently mix regions, change language and width, reload URL; other selections preserved.
- [ ] Showcase, case index, process selection, mobile menu, disclosures and keyboard return; distinguish placeholder prototype behavior from real site.
- [ ] Ten wireflows: navigation, service, case, process, scope, journal, contact, Studio, palette, identity. Check invalid/success, comparison apply/cancel, import rejection and back/reset. These are simulated state diagrams, not live implementation.

## 4. Foundations — D1 candidate

[Foundations](http://127.0.0.1:8000/foundations/).

- [ ] Eight candidate type systems total (four EN + four FA), independently selectable: actual family/weight, heading/body hierarchy, Persian shaping and mixed script. Note favorites and bad candidates. CI font load success is not local font proof.
- [ ] Three material/rhythm/scale choices, 320/390/1440 widths. Optional grid is not mandatory composition.
- [ ] Four reference palettes and quiet/bold, light/dark: color role values and calculated contrast, inspect actual rendered readability separately.
- [ ] Optional motion demo; OS reduced-motion preference disables animation.

## 5. Styles — S2–S4

[Style lab](http://127.0.0.1:8000/foundations/styles/), [glass vs neobrutal](http://127.0.0.1:8000/foundations/styles/?style=glass&compare=neobrutal&palette=product-iris&theme=dark&layout=bento), [liquid vs clay](http://127.0.0.1:8000/foundations/styles/?style=liquid-glass&compare=clay&palette=product-iris&theme=dark&layout=centered).

- [ ] Compare 14 implemented styles: minimal, flat, editorial, neobrutal, glass, Material 3-inspired, Fluent 2-inspired, Apple HIG-inspired, Liquid Glass-inspired, neumorphism, claymorphism, tactile, luxury, Carbon-inspired. Evaluate visual distinctness and credibility; rank or describe weaknesses. Four batch-3 research candidates (organic, graphic/Bauhaus, retro, maximalist) not implemented.
- [ ] Eight shape profiles, card radius 0 and control radius 9999; independent fields/dialogs/chips/media/icons. Continuous and chamfered may use regular rounding fallback.
- [ ] Independently override surfaces, border, elevation, rhythm: editorial + bold/hard, relief + no elevation, clay + square. Recipe switch resets only recipe defaults and radii, not palette/type/layout. Compare under same conditions; URL reload and reset.
- [ ] Glass/acrylic/liquid: auto vs Always opaque; text contrast and border visibility over bright/dark background, scroll smoothness and fallback. Liquid Glass is CSS-inspired, not native refraction.
- [ ] Buttons, selected/disabled, validation, dialog and keyboard focus. No real submission or root storage mutation.

## 6. S5 full-page pilot — priority new review

| Composition and style | Preview |
|---|---|
| Structured / Material 3 | [Open](http://127.0.0.1:8000/wireframes/compose/?preset=baseline&style=material3) |
| Centered / luxury | [Open](http://127.0.0.1:8000/wireframes/compose/?preset=centered&style=luxury) |
| Editorial / neobrutal | [Open](http://127.0.0.1:8000/wireframes/compose/?preset=editorial&style=neobrutal) |
| Cinematic / liquid | [Open](http://127.0.0.1:8000/wireframes/compose/?preset=cinematic&style=liquid-glass&theme=dark&palette=product-iris) |
| Graphic / clay / FA | [Open](http://127.0.0.1:8000/wireframes/compose/?preset=graphic&style=clay&lang=fa) |

- [ ] All ten regions load; desktop 1440, mobile 390, spot-check 320. No overflow, clipped text, overlaps, broken menu or blank page.
- [ ] Change recipe, palette/theme, independent EN/FA typography, shape, border, surface. Preserve composition and unaffected inputs across language switch.
- [ ] Change centered hero to manifesto, work to grid/exhibition/index; retain style and other regions through navigation/reload. Try Apply to full composition from style lab.
- [ ] Neutral return removes style but preserves composition/language; actual root settings unchanged.
- [ ] Cinematic optical layer: opaque vs auto, contrast and actual device performance. Full-page blur deliberately limited to at most one hero layer.
- [ ] Overall hierarchy, coherent shape/spacing/surface transitions, CTA prominence, mobile/RTL and premium character. Placeholder copy/art and illustrative flows are known; not polished production site.

## 7. Report

Exact commit: ___ | Browser / OS: ___ | viewport: ___

| Review block | PASS / FIX / DEFER | Notes |
|---|---|---|
| Launcher + actual site (L3) | Pending | |
| Workspace (L2) | Pending | |
| Architecture and composition (B/C1/C2) | Pending | |
| Foundations (D1) | Pending | |
| Style lab S2–S4 | Pending | |
| Styled pilot S5 | Pending | |

For a defect: exact URL including query, screenshot, viewport, expected vs actual, reproduction steps. Record preferences separately from bugs. Sample representative combinations; CI covers much of the exhaustive matrix. Do not approve new design or production milestones merely because prototypes load.

## Verified evidence and outstanding work

CI #36: preservation, build/launcher, all browser suites, 142 neutral composition states, 112 style states, 48 shape/width states, 88 styled composition states, all eight font systems loaded, production axe 9 / style lab axe 32 / styled composition axe 10 scans with zero reported violation occurrences. Incomplete ARIA/contrast checks remain; no whole-site WCAG conformance claim. Max three blurred panels in isolated style lab, at most one in styled main content; not a device performance benchmark. Actual Windows rendering, manual keyboard/touch/contrast, aesthetic quality, and performance pending.

After operator feedback: record explicit verdicts in STATUS and DEVELOPMENT-LOG; fix confirmed blockers and retest affected checkpoints, refine selected directions, then Phase 8 reusable integrated components/L4 and Phase 9 cohesive reference site/L5. No main merge. No further production integration before the review verdict or explicit deferral.

## Recorded operator review — 2026-12-14 (supersedes pending-only verdict)

Reported against a running local copy; exact local SHA, viewport and screenshots were not supplied. Remote reference remains CI #36 at 10ee8b4 plus subsequent documentation commits. This is feedback, not blanket approval. See ISSUES.md MR-01–MR-17 for actionable status; ROADMAP.md for sequencing.

| Block | Verdict | Reason |
|---|---|---|
| L3 actual site | FIX | Studio interaction, comparison, font import, search, reset, notifications and discoverability |
| L2 workspace | Incomplete / FIX | Move Copy palette link to main toolbox; no blanket approval of other items |
| B/C1/C2 composition and flows | FIX / incomplete | Insufficient distinction and page coherence; controls unclear; explain and retest |
| D1 foundations | Incomplete | Root typography options were seen, separate candidate lab not confirmed |
| S2–S4 style lab | Not reviewed / not integrated | Operator reports not implemented; separate review route exists in remote source, local availability/render not confirmed |
| S5 styled pilot | Not reviewed | No verdict supplied |
| L4/L5 | Future | No production integration approval |

### Where to test next (separate pages, not root website)

- [Actual site](http://127.0.0.1:8000/): production controls; currently 3 English and 3 Persian typography modes, five actual heroes. Pricing/footer alternatives, candidate fonts and style recipes are not integrated here.
- Identity: open Palette Studio > Identity settings; temporarily edit the two wordmark parts, try a built-in mark or an allowed small uploaded image, preview light/dark, Apply identity, check root header/footer/comparison, reload, restore original. Cancel/reset should not unexpectedly overwrite saved identity. Brand board > Download PNG produces a 1600×1000 illustrative presentation board, not a full-site export. Check light/dark boards, logo, five source colors and labels, canvas text and download opening; known fidelity limits must be documented. Share link currently encodes palette/theme/mode, not complete identity.
- [Workspace](http://127.0.0.1:8000/workspace/): actual generated site in isolated fixtures, not a separate visitor page. Verify fixture changes don't mutate root settings.
- [Composition library](http://127.0.0.1:8000/wireframes/): use Section dropdown for region variants, Whole-page preset dropdown + Open composition for presets; Your composition at bottom has ten independent selectors. Choose individual region variants then Preview selected composition. Example [centered hero + bento services + exhibition cases + matrix pricing + minimal footer](http://127.0.0.1:8000/wireframes/compose/?home=centered&services=bento&work=exhibition&pricing=matrix&footer=minimal). [Pricing](http://127.0.0.1:8000/wireframes/?section=pricing), [footer](http://127.0.0.1:8000/wireframes/?section=footer), [heroes](http://127.0.0.1:8000/wireframes/?section=home). Presets: [baseline](http://127.0.0.1:8000/wireframes/compose/?preset=baseline), [centered](http://127.0.0.1:8000/wireframes/compose/?preset=centered), [editorial](http://127.0.0.1:8000/wireframes/compose/?preset=editorial), [cinematic](http://127.0.0.1:8000/wireframes/compose/?preset=cinematic), [graphic](http://127.0.0.1:8000/wireframes/compose/?preset=graphic). Neutral layouts are drafts, not final design. Operator wants significantly more distinct alternatives and curated composition, not a forced master geometry.
- Interactive wireframe examples: [service showcase](http://127.0.0.1:8000/wireframes/compose/?only=services&services=showcase) (select service, evidence changes), [case index](http://127.0.0.1:8000/wireframes/compose/?only=work&work=index) (choose case and view its placeholder detail), [process tabs](http://127.0.0.1:8000/wireframes/compose/?only=approach&approach=tabs) (stage changes), [minimal header](http://127.0.0.1:8000/wireframes/compose/?only=header&header=minimal) (menu), [minimal contact](http://127.0.0.1:8000/wireframes/compose/?only=contact&contact=minimal) (open brief). Keyboard return means focus goes back to invoking control when closing an overlay; test with Tab, Enter, Escape. Do not equate mock content/actions with production functionality.
- [Wireflows](http://127.0.0.1:8000/wireframes/flows/): interaction/state diagrams, not UI art or real operations. Use Interaction selector, State map, action buttons, Previous state and Reset flow. Ten: navigation (menu/destination), service (overview/detail/brief), case (index/detail/next), process (stage), scope (options/matrix/brief), journal (index/read), contact (empty/invalid/valid/success), Studio (present/design/compare/apply/export), palette (library/edit/import/rejected/saved), identity (summary/edit/composition/board). Try [contact invalid](http://127.0.0.1:8000/wireframes/flows/?flow=contact&state=invalid), [Studio compare](http://127.0.0.1:8000/wireframes/flows/?flow=studio&state=compare), [palette rejection](http://127.0.0.1:8000/wireframes/flows/?flow=palette&state=rejected); follow transitions and inspect actual implementation link separately. Review logical actions and exits, not styling or real downloads/submissions.
- [Foundations](http://127.0.0.1:8000/foundations/): 4 EN systems (Manrope, Source Serif 4, Space Grotesk, IBM Plex Sans) and 4 FA systems (Vazirmatn, Amiri, Noto Sans Arabic, Noto Naskh Arabic); eight total, independently selectable, not eight per language. Compare heading/body shape, Persian glyphs, actual font load status below specimens. Google Fonts network access is needed for candidate webfonts; fallback/unverified status is not success. Material = flat/soft/editorial surface treatment; rhythm = compact/balanced/exhibition spacing; scale = quiet/balanced/expressive type size. Try changing one at a time. Use browser responsive mode at 320/390/1440 (not a page width control); spacing ruler is an optional grid reference. Palette selector includes all 96 presets; sample Ember/Citron/Iris/Carbon, Theme and Presence; inspect role swatches (computed colors) and contrast pairs below. Motion: Play optional transition near bottom, then use OS or DevTools reduced-motion preference; animation should stop, not block interaction. No root setting changes.
- [Style lab](http://127.0.0.1:8000/foundations/styles/): isolated prototype, not integrated in root. Remote source contains 14 implemented recipes and shape/surface/border/elevation/opacity controls; no claim that operator saw them locally. Open direct link and [glass/neobrutal](http://127.0.0.1:8000/foundations/styles/?style=glass&compare=neobrutal&palette=product-iris&theme=dark&layout=bento) example. If blank or 404, record URL, actual git log and browser console; check whether local route files exist after safe pull. No approval inferred. S5 links above are a separate whole-page pilot.
- Server log: repeated GET /.well-known/appspecific/com.chrome.devtools.json 404 is a Chrome DevTools discovery probe, not evidence of broken site functionality; /favicon.ico 404 is a missing icon request, ordinary GET / 200 and 304 are normal success/cache responses. Add a lightweight intentional favicon; don't add fake DevTools endpoints just to hide a harmless 404. Console JS errors or 404s for real assets/routes are different and should be reported.

### Creative direction from operator

Current sections are not coherent or polished enough. The experimental vibe-coded site is a source of inspiration, not a final template. Preserve and curate dashboard illustrations, chair/object visuals, geometric/technical drawings, subtle dotted SVG field (v21dots), and scroll-driven fill/reveal shapes. Avoid meaningless ornament, generic overlarge headings, and five near-duplicate variants. Explore genuinely different art directions and page-scale composition, refine each section's narrative and useful visual evidence before combining. Retain old designs and their components, don't discard them in a broad rewrite. Anti-slop remains optional advisory, not a constraint on exploration.

## Consolidated final-stage review (operator request 2026-12-15)
Intermediate manual review deferred by operator; continue development and automated checks. The eventual checkpoint will be refreshed against the exact release-candidate SHA. Do not treat this list as approval or ask the operator to test after every commit.
- Root /: floating toolbox grip (mouse/touch/keyboard/Home), viewport clamp, library header JSON, custom Default/Cancel/Save, invalid import, visible toast, share, independent two-palette theme/mode/presence and swap/apply, identity/PNG, RTL case arrows, interlude fonts, favicon. Root remains separate from editor project data.
- /editor/: direct selection and nested layer editing, compatible drag/reorder/insert/duplicate/remove/replace, registered media and container sizes/overrides, Page/Library/Design navigation, non-linear Guide/help, composition variants/presets, 96 built-ins/custom/reset/JSON, 4+4 candidate type systems, supported local fonts/weights, materials/radii, brand board, named local projects, saved concepts, up to 10 detached comparisons and two live previews, share/cancel/undo/reload. Check actual responsive EN/FA layout, local font glyph coverage and storage feedback.
- E3/E4 items to be filled as implemented: meaningful distinct creative alternatives, actual art and narrative coherence, full-page typography/scale/RTL/mobile, presentation and delivery, review evidence and explicit known limitations. Review actual browser output rather than schematic examples; verify device performance and keyboard/touch. No automatic release approval, no main merge.
- E3a workspace: collapse either desktop panel; drag dividers; use keyboard arrows/Shift/Home; reset; focus canvas; reload preferences without project changes; check Guide restores previously hidden panels; at phone width switch Navigation/Inspector/Canvas and keep actual page preview usable. Review toolbar density, scroll and touch ergonomics on your device.
- E3b art direction: compare all five hero treatments in actual EN/FA desktop/mobile styled previews, check search console/brand/device/material/process art against adjacent content, swap each in media library, undo/restore original, test palette/theme changes. Judge heading size, contrast, density, clipping, mobile legibility, and whether visuals are useful rather than ornamental. Internal English mockup labels are illustrative; confirm desired localization. Original root art remains queued for separate refinement.
- E3c narrative: review EN/FA agency copy and service descriptions for accuracy and tone, distinct concept/note details, scope language, process deliverables, locale switching and existing saved overrides. Compare exhibition/pricing/footer choices at desktop/mobile; contact is explicitly a non-submitting mockup. Approve public content separately from visual quality.

### E3d review additions — root visual polish (pending operator review)
Automated evidence: CI #58 passed for E3c. E3d syntax passed, browser/build result pending at implementation. These are review tasks, not acceptance statements.
- [ ] MR-13 / root contact: inspect EN and FA, light and dark; redundant optical scribbles must be absent behind CTA copy, but the live enquiry form and three next-step captions must still work/read clearly.
- [ ] MR-13 / transition plates: scroll forward and backward across both transitions (before Work and before Pricing); confirm progressive four-node fills and connectors are meaningful, the dotted field remains subtle, and the icons/text are legible at actual desktop/mobile sizes. Enable reduced motion: all fills visible, no reveal dependence. Internal diagram labels are English illustrative labels; decide whether to localize them.
- [ ] MR-13 / root typography: use all five legacy hero alternatives and EN/FA type profiles at 320, 390, 768 and 1440 widths; check H1/contact heading size, wrapping, optical balance, no clipping/overflow; compare with styled composer rather than assuming these are the same variants.
- [ ] MR-01 / unresolved identification: locate the reported three dots in the bottom-right of section five. If still present, note the route, section, selected variant, viewport and screenshot or DOM selector. Static search-window dots in another section are not a confirmed match; no fix claimed.
- [ ] Retained art: compare original dashboard, chair, geometric material, process stage illustrations and interlude; confirm desired assets remain and their presence has a reason. Check that the four process stages update both artwork and deliverables.

Review-log maintenance: add specific route/action, expected behavior, automated evidence and outstanding limitation for each future batch; retain historical notes, consolidate duplicates into a current release-candidate checklist at the final gate. Operator approval remains unchecked until explicitly given. No intermediate review requested.

### E4a review additions — full project portability (pending operator review)
Automated evidence: CI #59 passed E3d; E4a standalone schema/round-trip and syntax passed, browser regression pending at implementation.
- [ ] In /editor/ Projects, export a project with bilingual content, custom palette, local photo, font weights, logo and at least one saved concept. Verify .webpalette.json downloads and keep it private.
- [ ] Import the same backup: preview displays project name and asset/concept counts. Cancel leaves project count and draft untouched; confirm creates a new uniquely named project, with independent concepts and complete design/assets; original remains intact. Reload and verify imported copy, then switch to original.
- [ ] Try a palette-only JSON, malformed backup, unsupported version, invalid image/font and full project/storage limit: persistent clear error and no partial import. Confirm same project can be imported twice without overwriting existing names/IDs.
- [ ] Use a second browser profile or device with the same editor build to import a backup and inspect local fonts/photos/logo in actual EN/FA canvas and saved concept restore. No cloud synchronization; export excludes undo history and chrome preferences; font/asset licenses still apply. Do not send private backups publicly.

### E4b review additions — presentation and website delivery (pending operator review)
Automated evidence: CI #60 passed E4a. E4b source syntax and local stylesheet dependency checks passed; standalone downloaded-file regression pending at implementation.
- [ ] Open Present / Export with a customized project; compare exact generated preview to editor at Fit/1440/768/390/320, including responsive group/media overrides, theme, type hierarchy, photos, logo and removed regions/components. No selection outline, edit chrome, wireframe annotations or toolbox.
- [ ] Export EN and FA separately. Open both .html files directly from disk, preferably offline or in a fresh browser. Verify correct language/direction, selected local font faces and embedded images, no external requests, no project IDs/history/concepts or storage effects. Built-in web fonts may fall back; assess that limitation explicitly.
- [ ] Test mobile navigation and Escape, section anchor links, disclosures, process keyboard tabs, service and case choices where selected; removed sections should not leave broken links. Verify exported content is suitable for sharing and has no hidden deleted content.
- [ ] Confirm presentation width/language changes and closing do not mutate draft, history or project storage; downloaded page has no functioning contact form/backend or live language switcher. Confirm licenses and intended delivery workflow. Keep editable .webpalette.json backups separately; do not treat HTML output as production hosting or a complete SaaS release.

### E4c review additions — delivery readiness and removed content
- [ ] Present / Export: Download stays disabled while preparing and enables only when the exact-file preview initializes. Change language rapidly, close/reopen, then export; confirm the selected language matches the file. If preparation fails, Retry preview should restore the frozen snapshot without altering project history.
- [ ] Remove Approach, export a file, and confirm the section and its stage description payload are absent. Undo restores the original project. CI #61 verifies the prior E4b; new error/retry and removed-stage automated checks pending.

### E4d review additions — keyboard editing continuity
- [ ] Tab to a Page region and activate with Enter; focus stays on the region. Select a group or layer using Enter; focus stays on the selected row. In Inspector activate variant arrows or move controls repeatedly with the keyboard, including after canvas reload; focus remains on the same action or a meaningful fallback when unavailable. Confirm focus indicators and normal Tab order.
- [ ] Focus each visible desktop separator; arrow keys adjust width, Shift changes increment, Home restores default, End requests maximum subject to space. Screen reader should announce pixel width. Verify project history remains unchanged by workspace resizing. Actual assistive technology and local review pending.

### E4e review additions — state safety
- [ ] Start a large allowed photo/font/palette import, switch projects before it completes, including switching back. Late results must not mutate either draft or undo history. Replace a pending photo target or reset the draft; stale import must not overwrite the replacement.
- [ ] Check Saving locally / Saved on this device and visible errors. On pending/failed save, try leaving the page (cancel any browser warning and export a backup if needed). After a confirmed save, normal navigation should not warn. Browser warnings are best-effort, not a substitute for backups.
- [ ] During validated project import confirmation, verify the workspace reports saving and does not permit conflicting project edits until completion. Existing data remains intact on errors; CI regression pending.

### E4f review additions — mobile editing shortcuts
- [ ] At 320/390/768 CSS px, tap a registered text/art element. Selection summary reflects the selected region/component; Edit selection opens the relevant Inspector without needing to reach the top toolbar. Back to canvas stays reachable while scrolling the Inspector/Navigation and returns to the current canvas without losing selection or changing history.
- [ ] Test portrait/landscape, physical touch, keyboard focus, 44px shortcut targets, page scroll and iframe scroll. Verify desktop and Done editing do not show mobile editing shortcuts. CI #63 editor/preservation green, active-site canceled; newer complete verification pending.

### E4g review additions — component selection consistency
- [ ] Select artwork or text, Remove component, confirm no unrelated section outline or floating toolbar/resize handle; Inspector remains on that removed component with Restore. Restore and Undo/Redo should affect the same item only. Select an unavailable/hidden item via tree where possible; settings persist, selection label distinguishes Not visible, no actions appear over other geometry. Verify actual EN/FA canvas.
- [ ] Require a complete green CI run at the final candidate: #63 and #64 were canceled in part by newer pushes under current concurrency policy; no full pass claimed for those commits.
