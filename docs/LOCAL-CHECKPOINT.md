# Consolidated local review — December 14, 2026

Branch: `feat/modular-source`
Verified runnable commit: `10ee8b440d0ac5ca2b0a1e80ecb0022000db9abf`
[CI #36](https://github.com/FouadSarhadi/web-palette/actions/runs/49315907345): completed successfully, preservation and active-site jobs green. The subsequent checkpoint commit is documentation-only. Operator is back at PC and requested this consolidated review. **Verdict pending.** L1 was accepted; L2 explicitly deferred, L3 and design gates pending. This is not L4 approval (integrated production components), L5 approval (cohesive reference site) or final release.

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

- [ ] Eight independent EN/FA type systems: actual family/weight, heading/body hierarchy, Persian shaping and mixed script. Note favorites and bad candidates. CI font load success is not local font proof.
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
