# RC1 — consolidated operator review

**Branch:** `feat/modular-source`  
**Verified functional candidate:** `99c2bda0f25854b2bf9650023e9e51085a8a5ecb`  
**Automated evidence:** [CI #66 — all three jobs passed](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896), including archive preservation, visual-editor browser tests, build/launcher, root browser/core and audit, font diagnostic, accessibility scans, style/styled-composition browser checks and reference captures. [Editor reference artifact](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896/artifacts/16824472217) · [Site reference artifact](https://github.com/FouadSarhadi/web-palette/actions/runs/49421645896/artifacts/16825317286). Artifacts may expire; CI success is not a visual or accessibility approval. The subsequent consolidation commit changes documentation only.

**Status:** RC1 manual review stopped with FIX / alpha on 2026-12-15. Checklist below retained as historical regression coverage, not an active request to retest. Phase 10 is active; a revised checklist will be issued after implementation and independent evidence. Operator feedback: alpha appearance, unclear starting point, unfriendly UX despite uncrowded interface, inability to move components freely. The operator requests independent research, tooling and polishing before the next review. See [UX-QUALITY.md](UX-QUALITY.md). L1 launcher was accepted previously; the December 14 review was FIX/incomplete. All other manual/design verdicts remain open. No merge to main, deployment, production migration or release authorization. Read this file as the sole active checklist. The [full historical checklist and original operator feedback](https://github.com/FouadSarhadi/web-palette/blob/99c2bda0f25854b2bf9650023e9e51085a8a5ecb/docs/LOCAL-CHECKPOINT.md) remain pinned in Git history; MR identifiers remain in [ISSUES.md](ISSUES.md).

## 0. Start safely

Stop the previous server. From Git Bash in your existing repository:

```bash
git status --short
git fetch origin
git switch feat/modular-source
git pull --ff-only
git log -1 --oneline
./start.bat
```

Preserve local modifications before switching/pulling; do not reset, wipe browser data or merge main. If the branch is absent, use `git switch --track origin/feat/modular-source`. Python 3.10+; no npm or browser test dependency for ordinary manual use. Use the same address/port to retain local storage. If occupied, stop the other server or use `./start.bat --port 8001` and substitute the port. Record actual HEAD; it may be a documentation-only descendant of the verified candidate. On other platforms use `python scripts/start.py`.

| Route | Purpose | Review priority |
|---|---|---|
| [/editor/](http://127.0.0.1:8000/editor/) | Unified local-first visual design workspace | Primary |
| [/](http://127.0.0.1:8000/) | Original agency sample with legacy Palette Studio | Primary regression |
| [/routes/](http://127.0.0.1:8000/routes/) | Route directory | Navigation check |
| [/workspace/](http://127.0.0.1:8000/workspace/) | Internal isolated developer fixtures | Secondary |
| [/wireframes/](http://127.0.0.1:8000/wireframes/) and [/wireframes/compose/](http://127.0.0.1:8000/wireframes/compose/) | Architecture/layout alternatives and styled/neutral review | Secondary |
| [/foundations/](http://127.0.0.1:8000/foundations/) and [/foundations/styles/](http://127.0.0.1:8000/foundations/styles/) | Type/token/style specimens | Secondary |
| [/wireframes/flows/](http://127.0.0.1:8000/wireframes/flows/) | Simulated interaction diagrams, not live operations | Secondary |

Start with the editor, then the original site, then spot-check labs. Use a disposable named test project/copy and assets you have permission to use. Sample representative combinations rather than manually repeating every automated matrix. Keep existing projects/palettes intact. Record defects and design preferences separately.

## 1. Editor workflow, guide and editing

- [ ] Open /editor/. Create a test project; identify Page, Library, Design, canvas, Inspector, viewport/language, Undo/Redo, projects, Compare, Share palette and Present / Export without needing to read the source. Judge hierarchy, toolbar density, labels and discoverability.
- [ ] Replay Guide, Next/Back/Skip/Escape/Finish; contextual circled ? help near relevant options. Check highlighted targets, explanations, focus return and previous tab/panel/presentation state restoration.
- [ ] Select regions, headings, paragraphs, links, artwork and registered containers via canvas and layer tree. Inline double-click text editing and Inspector Apply text; Enter commits, Escape cancels inline; independent EN/FA copy. Verify selection and undo/redo.
- [ ] Change region variant with arrows and full-width alternative gallery; search, 1440/768/390/320 previews, Apply/Cancel. Mix region layouts independently; try all five starting compositions. Header/footer remain anchored.
- [ ] Reorder sections via drag grip and move buttons. Remove/restore sections and undo. Registered groups: reorder sibling components, insert paragraph/heading/action, duplicate, delete/restore. Library search, Add/Replace target selector and compatible canvas drag; incompatible drop must not mutate draft.
- [ ] Removed/hidden/unavailable selections remain understandable in Inspector. Restore removed components; no mismatched parent outline, floating toolbar or resize handle. Confirm undo/redo and variant-specific availability.
- [ ] Artwork: try curated alternatives and original restoration; import local PNG/JPEG/WebP (max 250 KB), independent slots and EN/FA descriptions. Resize via handle and slider, desktop/mobile overrides, inherit/reset. Layout-constrained slots should explain limitations.
- [ ] Registered containers: native/stack/wrapping row/grid, spacing/padding/alignment/distribution/text alignment/max width/columns, all/desktop/mobile scopes, individual inheritance and resets. Verify normal flow and no accidental overlap.
- [ ] Desktop keyboard: Tab/Shift+Tab, Enter/Space, repeated variant/move actions; tree/Inspector focus retained through rebuilds, meaningful fallback at boundaries, visible focus. Sidebars collapse/resize via drag or arrows/Shift/Home/End, announced pixel width; workspace preferences persist without changing project history.
- [ ] Narrow editor (320/390/768 CSS px and physical touch if possible): select element, Edit selection, relevant Inspector, sticky Back to canvas from either panel. Verify scroll and focus transfer, tap sizes, portrait/landscape, no horizontal overflow; Guide restores prior views. Done editing hides editing shortcuts.
- [ ] Confirm desktop and mobile preview widths reflect the same draft; responsive overrides apply where expected, language changes website not editor chrome. Check actual scrolling and responsiveness on your device.

## 2. Design system and creative quality

- [ ] 96 built-ins: representative Ember/Citron/Iris/Carbon, search name or HEX with/without # and shorthand, family/collection filters, light/dark, full/mono, presence. Resolved roles and calculated contrast make sense; check actual legibility separately.
- [ ] Custom palette New/Customize/Edit, original Default, Save/Cancel, JSON import/export, malformed/schema-invalid JSON persistent error, no partial mutation. Modal notices remain visible. Test on disposable palettes.
- [ ] Four EN and four FA candidate type systems, independent heading/body and weight. Import licensed TTF/OTF/WOFF, additional faces of same family, invalid/duplicate files, limits and reload. Review actual Persian glyphs, shaping, mixed-script text, fallback and heading scale. WOFF2 is not supported.
- [ ] Compare 14 recipes with same palette/composition: minimal, flat, editorial, neobrutal, glass, Material 3-inspired, Fluent 2-inspired, Apple HIG-inspired, Liquid Glass-inspired, neumorphism, clay, tactile, luxury, Carbon-inspired. Independent shape/surface/border/elevation/rhythm, eight shape profiles, per-component corners (0, 9999), reset. Optical effects are approximations; opaque preference and reduced motion.
- [ ] Judge actual full-page composition in EN/FA desktop/mobile: all five distinct hero treatments, service list/bento/showcase, work grid/exhibition/index, pricing matrix, footer choices. Meaningful section transitions and clear CTA, not arbitrary ornament or exaggerated H1. Assess whether alternatives are truly different, not merely recolored.
- [ ] Review curated search-console/dashboard, brand identity, responsive devices, material/object and delivery/process SVG art; preserve useful original chair, dashboard and technical geometry. Test theme/palette effects, per-slot replacement, contrast, density, clipping, English mockup labels and desired localization.
- [ ] Review bilingual agency content, service scope, case/journal detail, process deliverables, pricing and contact mockup. Illustrative claims/content are not actual client results; approve content separately. Record artistic preferences and low-quality sections.
- [ ] Identity: custom wordmark/accent/mark/local logo, preview light/dark, Apply/Cancel/native restore. Actual header/footer and 1600×1000 brand-board PNG; open downloaded file, inspect typography, contrast and logo. Board is illustrative, not full-page capture or full guideline.

## 3. Projects, comparison and safety

- [ ] Named local projects: create, rename, duplicate, switch, delete only test project; autosave and reload; independent assets/settings, project-session undo history. Save concept, change draft, restore/undo/redo; concept snapshots immutable. Limits: 12 projects, 10 concepts each, 16 Mi-character workspace budget.
- [ ] Compare up to 10 detached candidates: independent palette/theme/distribution/presence/type/style/layout, duplicate/reorder/remove, add saved concepts, swap two actual live previews, viewport/language. Save one concept, Apply one draft undoably; Cancel unchanged. Inspect responsiveness at 2/5/10 and mobile (overview schematic; only two live frames).
- [ ] Share palette: copy/open in accessible same-build editor, explicit Apply/Cancel; link contains colors/theme/mode/presence only, not project content or identity. Clipboard fallback and modal feedback.
- [ ] Asset processing race: if feasible start allowed photo/font/palette import, switch away/back or restore/reset; stale result cannot modify wrong draft. Replace pending photo target; newest request wins. Check history and save status.
- [ ] Pending/error save shows explicit status and best-effort browser navigation warning; saved state does not warn. Test safely with disposable data; no forced shutdown or storage wipe. If storage error, export backup before reload. Two-tab revision conflict should not silently overwrite another tab.
- [ ] Project backup: export test project with bilingual text, palette, font(s), local image/logo, responsive overrides and concept. Import preview shows counts; Cancel unchanged; confirm creates separate new IDs/name and preserves original. Repeat import, reload, restore concept, switch back. Try malformed JSON, palette-only JSON, unsupported version/invalid assets; no partial import. If feasible import in fresh browser profile with same build. Files contain private assets; 24 MiB file limit, workspace limit also applies. No cloud; excludes history/chrome/other projects.

## 4. Presentation and website export

- [ ] Present / Export: compare actual clean preview at Fit/1440/768/390/320 with editor's customized page. No annotations, controls, selections or explicitly deleted content. Check RTL, fonts, logo, media widths and group overrides. Change language quickly/close/reopen; Download enabled only after runtime ready. Retry on preparation error; draft unchanged.
- [ ] Download EN and FA separately; open actual .html files from disk, preferably offline/fresh profile. Correct language/direction, local font/image embedding, no external requests or project storage/history/concepts. Built-in web fonts may fall back; assess fidelity. Removed Approach stage strings must be absent; no broken section anchors.
- [ ] Export interactions: mobile menu/Escape, process keyboard tabs, disclosures, service/case choice where applicable. No live language switcher, working contact submission, backend, hosting or SEO publication. Keep editable .webpalette.json separately and review licenses.
- [ ] Presentation/width/locale/close do not alter project or history. Decide whether this is suitable for local client presentation/delivery.

## 5. Original site regression and prior feedback

Use [root](http://127.0.0.1:8000/), not editor. Root preferences are independent. MR references correspond to the earlier reported issues.

- [ ] Launch and navigation, eight sections/header/footer, five original hero variants (Signal Classic, Diffraction, Open Atelier, Index, Manifesto), EN/FA, RTL arrows (case link popup), interlude typography, actual three EN + three FA type settings, palette/theme/distribution/presence, mobile layouts. No clipping or missing artwork.
- [ ] MR-02/03: legacy two-palette comparison with independent theme/mode/presence, same palette permitted, swap/apply/cancel. Ten complete candidates are in editor, not duplicated in root.
- [ ] MR-04/05/07/10/11: Default restores correct original, Cancel/Save, library header JSON import/export, HEX/family/favorites, malformed JSON prominent persistent error, top-layer notification. Test temporary data only.
- [ ] MR-06/08/12: main toolbox identity/board, PNG, share link, draggable toolbox header (mouse/touch/keyboard/Home), viewport clamp and controls remain clickable. Reload settings. MR-09 local font import/expanded type is editor-only.
- [ ] Service selection, four process stages and deliverables, portfolio viewer and focus return, pricing, insights, non-submitting demo contact missing-fields/correction/confirmation (invented data).
- [ ] MR-13: no arbitrary contact scribbles; both transition diagrams (before Work/Pricing) have meaningful four-step scroll fills/connectors, dotted SVG field retained, reduced motion complete. Preserve dashboard/chair/technical visuals. Check H1/contact sizes across 320/390/768/1440 EN/FA and light/dark.
- [ ] MR-01 remains unidentified: if the three dots at bottom-right of section five are present, provide exact route/section/variant, viewport and screenshot or selector. Static decorative search-window dots elsewhere are not a confirmed match.
- [ ] MR-17 favicon appears; real route/asset errors and JS exceptions are reportable. Chrome DevTools discovery probe `/.well-known/appspecific/com.chrome.devtools.json` 404 is benign; direct favicon.ico probe may still 404 even with explicit SVG favicon. 200/304 normal.
- [ ] Keyboard and touch navigation, actual contrast, scrolling performance, typography and visual quality. Verify editor and workspace activity did not modify root preferences.

## 6. Secondary labs and route discoverability (MR-14–16)

- [ ] [/workspace/](http://127.0.0.1:8000/workspace/): whole/isolated actual site fixtures and studio controls, widths 390/1440, palette/theme/language/type/hero/presence, URL/reload/reset. Root unchanged. Test actual clipboard/storage/download on root/editor rather than isolated preview.
- [ ] [/wireframes/](http://127.0.0.1:8000/wireframes/): discover region alternatives including pricing/footer, five whole-page presets, mix independently and preview; [/neutral composer](http://127.0.0.1:8000/wireframes/compose/), [/master](http://127.0.0.1:8000/wireframes/master/). Distinguish neutral planning from styled output. Test showcase, case index, process tabs, menu and brief.
- [ ] [/flows/](http://127.0.0.1:8000/wireframes/flows/): sample ten simulated flows (navigation/service/case/process/scope/journal/contact/Studio/palette/identity); invalid/success, apply/cancel, previous/reset. These diagrams do not submit or modify real data.
- [ ] [/foundations/](http://127.0.0.1:8000/foundations/): four EN/four FA (eight total), material/rhythm/scale, actual browser widths, roles/contrast, optional motion and reduced-motion behavior. Google Fonts network access may affect rendering.
- [ ] [/style lab](http://127.0.0.1:8000/foundations/styles/): sample [glass vs neobrutal](http://127.0.0.1:8000/foundations/styles/?style=glass&compare=neobrutal&palette=product-iris&theme=dark&layout=bento) and [liquid vs clay](http://127.0.0.1:8000/foundations/styles/?style=liquid-glass&compare=clay&palette=product-iris&theme=dark&layout=centered), independent overrides, opaque fallback and query reload. Four research-only styles (organic, graphic/Bauhaus, retro, maximalist) not implemented.
- [ ] Styled pilot: [structured/Material 3](http://127.0.0.1:8000/wireframes/compose/?preset=baseline&style=material3), [centered/luxury](http://127.0.0.1:8000/wireframes/compose/?preset=centered&style=luxury), [editorial/neobrutal](http://127.0.0.1:8000/wireframes/compose/?preset=editorial&style=neobrutal), [cinematic/liquid](http://127.0.0.1:8000/wireframes/compose/?preset=cinematic&style=liquid-glass&theme=dark&palette=product-iris), [graphic/clay/FA](http://127.0.0.1:8000/wireframes/compose/?preset=graphic&style=clay&lang=fa). Sample desktop/mobile, independent style/region selectors, neutral return preserves composition/language, style lab Apply to full composition. No root mutation.

## 7. Known scope and release decision

- Registered normal-flow editing only: no universal free positioning, arbitrary HTML/CSS or cross-group reparenting. Nine registered groups, 14 media slots, up to 40 added instances. Local font imports are bounded (750 KB/file, 18 faces, 2.4M encoded chars), not glyph coverage guarantees. Browser storage and warning behavior are best effort; use backups.
- Original root remains separate; imported fonts and ten-candidate comparison are intentionally editor-only. No production L4/L5 integration, cloud account/sync, arbitrary website import, hosting, working contact backend or production SEO publication. No commercial asset/license clearance implied.
- CI Chromium coverage, screenshots, calculated contrast and accessibility scans are evidence, not complete WCAG conformance, Windows/Persian font validation, real touch/device performance or aesthetic approval. Reference screenshots were generated by CI; no claim that every screenshot was manually reviewed. MR-01 requires identification. Anti Slop remains optional advisory.
- The previous CI cancellations #63–65 were due to newer pushes under same-branch concurrency; #66 is a full successful run of the combined functional candidate. Do not confuse older pending evidence notes with current status.

## 8. Report once

Exact tested commit: ___ | OS/browser: ___ | viewport/device: ___

| Review block | PASS / FIX / DEFER | Notes |
|---|---|---|
| 1 Editor workflow / guide / direct editing | Pending | |
| 2 Design and creative quality | Pending | |
| 3 Projects / comparison / storage safety | Pending | |
| 4 Presentation / offline exports | Pending | |
| 5 Root and previous MR issues | Pending | |
| 6 Internal labs / discoverability | Pending | |

For each defect: URL/query, selected project/variant/language/width, reproduction steps, expected vs actual and screenshot if useful. For design feedback: identify the section, what to preserve/change, and preferred alternative. Mark untested items DEFER, not PASS. A single consolidated report is sufficient; no need to test every permutation. Next development is driven by actual feedback; fix confirmed defects, verify affected suites, record explicit acceptance before production integration or merge.

### Phase 10 deferred additions (P10b1)
- [ ] Fresh browser: immediately understand Edit the sample / New project. Start creates a separately named project from each layout; cancel leaves current project untouched. Open existing and Guide routes work. Dismissed welcome stays dismissed; Start remains accessible. Existing migrated data unchanged. Judge clarity/visual polish and mobile/keyboard chooser. Schematic thumbnails are not actual composition screenshots. Further checks will be consolidated at P10f.

### Phase 10 deferred additions (P10b2)
- [ ] Find by name/key/action, search no results, use arrows/Enter/Escape/Ctrl or Command+K, select from search and navigate to parent via breadcrumb. Inspect label clarity, touch targets, focus and modal behavior. Confirm all navigation leaves draft unchanged; judge whether it reduces search friction.

### Phase 10 deferred additions (P10c1)
- [ ] Split hero heading/body/art: enable Free offset via Inspector or canvas toolbar, drag Move in X/Y, test snap/Alt, arrows/Shift and signed inputs, clamp at section bounds, undo, mobile separate offsets, native Flow and reset, variant dormancy/restoration. Inspect comparison/delivered EN/FA. Original flow space is reserved; absolute positioning and reparenting remain future P10c work. Test Quick Find Escape and Guide mobile return.

### Phase 10 deferred additions (P10c2)
- [ ] Absolute mode on split hero title/body/art: check genuine out-of-flow placement, sibling reflow, original parent frame dimensions, width/height or text min-height, layer order, intentional overlap, bounds, independent breakpoint modes, undo/flow restoration, EN/FA and offline delivery. Check toolbar after breakpoint and font changes; compare requested vs applied geometry. UX-05–14 tracked in ISSUES.md; investigate actual target size/clipping and performance, not just flag counts.

### Phase 10 deferred additions (P10c3)
- [ ] Absolute corner resize both axes, keyboard arrows/Shift, Alt snap bypass, cancel and one undo; artwork fixed height vs text min height. Test split/centered/asymmetric hero and section introductions, variant changes, breakpoint isolation and frame sizing. Review help hit targets and wrapped layer labels, compare controls and full project-name discoverability.

### Phase 10 deferred additions (P10c4)
- [ ] Select positioned layer, drag directly in both axes, click/double-click without accidental move, check guides at frame/sibling edges and centers, Alt bypass, Escape/cancel and undo, scroll/resize during gesture, touch interaction, clean export without guides. Flow must retain its native behavior. Compare reorder and live toggle target size, full project name and longer button labels remain review items.

### Phase 10 deferred additions (P10c5)
- [ ] Absolute hero layer: select containing frame, transfer title/body to whole hero or artwork into copy frame, drag/resize, undo, switch responsive preview, return Flow, inspect logical native layer identity, export EN/FA desktop/mobile. Verify native slot restored and no duplicate layers or visible origin markers. Compare reorder and live toggle target sizing.

### Phase 10 deferred additions (P10c6)
- [ ] Shift-drag a positioned hero heading from copy to whole frame and back; art to copy and back; destination highlight, release/cancel, no transfer without modifier, native origin, undo and responsive/export. On touch use frame selector. Judge guide visibility and intended overlap. Sustained dragging on real hardware still needed.

### Phase 10 deferred additions (P10d1)
- [ ] Project manager: immediately locate current project, search projects/concepts, new/rename/duplicate/save forms appear only on demand and cancel cleanly, empty search states, open/restore/delete/backup workflows, full long name discoverability, mobile layout and focus. Verify local storage/error/retry and import validation still work.

### Phase 10 deferred additions (P10d2)
- [ ] Browse layout/artwork catalogue: current versus proposed choice, single focused real preview and actual preview width, search/empty state, hidden selection cannot apply, unchanged draft until Apply, cancel, selection focus and mobile layout, current tags and compatible library target context. Judge preview readability and browsing speed.

### Phase 10 deferred additions (P10d3)
- [ ] Inspector: text/artwork/position and container controls immediately accessible; secondary groups expand/collapse with mouse/keyboard, retain preference on redraw, no project history mutation; selection change, undo, responsive switch and focus. Judge readable component names, full name accessibility, and discoverability of insert/order/reset/remove. Mobile panel and help behavior.

### Phase 10 deferred additions (P10d4)
- [ ] Mobile compact chrome: More opens Share/Compare/Original, keyboard/Escape/focus and dialog return, enough visible canvas at 390/320 widths, no overflow; test on actual phone. Position: coordinates/dimensions/frame and stacking groups, requested vs rendered readout, clamping, align left/center/right and top/middle/bottom, undo, responsive scopes and content-driven height. Compare dense 10-card workflow and desktop typography; actual #82 screenshot review identified these for polish.

### P11b1 deferred manual checks
- [ ] Draw flow section and positioned box, select/drag/resize/cancel, convert type, undo/reload, Build/Play and JSON backup/open. Check visual feedback and actual phone interaction; responsive anchors/reparent still under development. Manual review remains deferred until P11f.

### P11b2 deferred checks
- [ ] Shift-drag across nested containers, reject own descendants, undo, parent/order controls, keyboard nudge, exact viewport widths, mobile overrides/inherit and desktop isolation, exported responsive CSS and RTL direction. Test actual touch and long text. No review until P11f.

### Deferred P15a checks for the next combined review
- On your usual screen, reach the last Layout control in docked Properties and Quick edit. Try typing, replacing and cancelling a width, then set a percentage.
- Open Individual sides, vary one margin and one padding, and check a mobile override. Try a canvas right-click and ⋯ → Layer actions. Check rename, move, undo and text selection.

Deferred P15b review · Try a photo and logo over 250 KB. Verify them after reopening. In Live design → Buttons, switch between a page destination and URL, choose the tab behavior, and compare Play with downloaded HTML.

### P15 combined operator review · pending

Start with python scripts/start.py --builder in Chromium. Use a copy of a template.

1. Select a card. Under Design → Effects, drag opacity, then fill opacity. Compare the effect on text. Try a single border edge, two different corners, an inset shadow, glow and a light from the top right. Check undo and group resets.
2. Place a free box over detailed artwork or text. Set refraction near 24 px, backdrop blur near 1 px, and fill opacity near 20%. Move the box. Check readability and responsiveness. Compare with refraction at zero.
3. Select a section. Choose ⋯ → Custom code or Interactions → HTML / SEO. Try CSS `letter-spacing: 2px;` and Preview CSS. Under Attributes try `data-custom-name=offer`.
4. Under HTML use `<button id="demo">Click me</button>`. Under JavaScript use `document.querySelector("#demo").onclick = e => e.target.textContent = "Done";`. Test widget, save, then reopen. The editor and Play should stay inert.
5. Export once with no boxes checked, then include just this section. Open both files. Only the second should show the working button. Check phone width. Only execute code you trust.

Report the step and what felt confusing or broken. Include browser and layer type for visual issues.
