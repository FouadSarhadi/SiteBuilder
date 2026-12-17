# Local route directory — canonical reference

Start `start.bat` from the repository root (or `python scripts/start.py`). The default local origin is **http://127.0.0.1:8000**. Use the same origin to preserve actual site settings. If you specify `--port 8001`, substitute that port in every link. These are local addresses, not deployed public websites. Keep this file, README and the browsable route index synchronized when adding or moving a page.

## Main surfaces

| Address | Purpose |
|---|---|
| [http://127.0.0.1:8000/builder/](http://127.0.0.1:8000/builder/) | Unified Canvas — current default (classic during verification) |
| [Guided workspace](http://127.0.0.1:8000/builder/?workflow=guided) | Staged redesign, opt-in until final verification |
| [Classic workspace](http://127.0.0.1:8000/builder/?workflow=classic) | Explicit fallback using the same native projects and renderer |
| [http://127.0.0.1:8000/editor/](http://127.0.0.1:8000/editor/) | Legacy visual editor: page tree, live composition, inspector, design controls and Guide |
| [http://127.0.0.1:8000/](http://127.0.0.1:8000/) | Actual generated agency sample website and real Palette Studio (header entry) |
| [http://127.0.0.1:8000/routes/](http://127.0.0.1:8000/routes/) | Browser route directory |
| [http://127.0.0.1:8000/workspace/](http://127.0.0.1:8000/workspace/) | Real generated-site development workspace and isolated fixtures |
| [http://127.0.0.1:8000/wireframes/](http://127.0.0.1:8000/wireframes/) | Wireframe composition library; compare alternatives by region |
| [http://127.0.0.1:8000/wireframes/master/](http://127.0.0.1:8000/wireframes/master/) | Original structured master draft (one option, not required layout) |
| [http://127.0.0.1:8000/wireframes/compose/](http://127.0.0.1:8000/wireframes/compose/) | Independent combined wireframe preview; query-selected layout per region |
| [http://127.0.0.1:8000/wireframes/flows/](http://127.0.0.1:8000/wireframes/flows/) | Clickable draft interaction wireflows with real workspace fixture links |
| [http://127.0.0.1:8000/foundations/](http://127.0.0.1:8000/foundations/) | Visual grammar review lab using real token engine |
| [http://127.0.0.1:8000/foundations/styles/](http://127.0.0.1:8000/foundations/styles/) | Shape, surface and 14 initial style recipes; comparison review |
| [http://127.0.0.1:8000/archive/versions/v23.html](http://127.0.0.1:8000/archive/versions/v23.html) | Immutable original v23 reference; avoid editing archive |

## Actual website sections and developer fixtures

Root anchors: `/#home`, `/#services`, `/#work`, `/#studio`, `/#approach`, `/#pricing`, `/#insights`, `/#contact`. Header opens Palette Studio; no separate production Studio page currently exists.

Development workspace: `/workspace/?view=TARGET`; supported targets: `page, header, home, services, work, studio, approach, pricing, insights, contact, footer, panel, library, report, compare, identity, board`. Width `fit|320|390|768|1024|1440|1920`, height, language `en|fa`, palette ID, theme, mode, tone, hero, enType and faType are URL fixtures (see workspace/fixtures.json). Example: [mobile Persian Iris hero](http://127.0.0.1:8000/workspace/?view=home&width=390&language=fa&palette=product-iris&hero=diffraction). These are test fixtures, not saved client designs.

## Wireframe routes

The [catalog](../wireframes/catalog.json) is authoritative for variant IDs, region IDs and preset mappings. Each region is independently selectable. Use the gallery to generate and copy exact URLs.

- [Hero alternatives](http://127.0.0.1:8000/wireframes/?section=home&width=1024)
- [Portfolio alternatives](http://127.0.0.1:8000/wireframes/?section=work)
- [Centered hero, isolated](http://127.0.0.1:8000/wireframes/compose/?only=home&home=centered&lang=en)
- [Baseline composition](http://127.0.0.1:8000/wireframes/compose/?preset=baseline)
- [Centered / minimal](http://127.0.0.1:8000/wireframes/compose/?preset=centered)
- [Editorial / typographic](http://127.0.0.1:8000/wireframes/compose/?preset=editorial)
- [Cinematic / exhibition](http://127.0.0.1:8000/wireframes/compose/?preset=cinematic)
- [Graphic / modular](http://127.0.0.1:8000/wireframes/compose/?preset=graphic)
- [Mixed Persian RTL composition](http://127.0.0.1:8000/wireframes/compose/?preset=editorial&lang=fa&home=centered&work=grid&contact=steps)

Composition parameters: `preset`, `lang=en|fa`, `only=REGION` (optional isolation), `REGION=VARIANT_ID` for overrides, `notes=0` to hide rationale, `embed=1` for a gallery frame. Region IDs: header, home, services, work, studio, approach, pricing, insights, contact, footer. Gallery uses `section=REGION` and `width=fit|320|390|768|1024|1440|1920`. All wireframes are provisional and separate from production runtime, with no product storage or actual form submission.

## Starting and verifying

`start.bat` opens root; `start.bat --workspace` opens workspace. The server serves all listed pages. Run `python scripts/verify.py compositions` to test route links, catalog, independent selections and responsive/RTL preview. Add any future real route here and to routes/index.html; do not invent URLs for planned pages.

Wireflow review links: [Studio Compare](http://127.0.0.1:8000/wireframes/flows/?flow=studio&state=compare&lang=en), [Persian demo validation](http://127.0.0.1:8000/wireframes/flows/?flow=contact&state=invalid&lang=fa). Parameters `flow`, `state`, `lang` select a diagram. See [flows.json](../wireframes/flows/flows.json) for valid IDs. These are simulated state diagrams, not live product changes. Run `python scripts/verify.py flows` for verification.

Foundations examples: [Editorial Ember](http://127.0.0.1:8000/foundations/), [Dark Iris / technical](http://127.0.0.1:8000/foundations/?palette=product-iris&theme=dark&en=technical&fa=technical&material=soft), [Bold Citron / graphic](http://127.0.0.1:8000/foundations/?palette=product-citron&tone=bold&en=graphic&fa=literary&scale=expressive). All nine selectors are URL fixtures: palette, theme, mode, tone, en, fa, scale, rhythm, material. [Catalog](../foundations/catalog.json) defines the choices. Review only; no production storage changes.

Style lab example: [Glass versus neobrutalism](http://127.0.0.1:8000/foundations/styles/?style=glass&compare=neobrutal&palette=product-iris&theme=dark&layout=bento). Query selectors: style, compare, palette, theme, mode, tone, language, type, layout, shape, surface, border, elevation, rhythm, transparency; r-control/r-field/r-card/r-dialog/r-chip/r-media/r-icon override individual radii. `transparency=opaque` opts out of blur. `recipes.json` lists implemented recipes, `style-research.json` lists research candidates. These are independent review fixtures, not product settings.

Advanced style example: [Liquid Glass-inspired vs clay](http://127.0.0.1:8000/foundations/styles/?style=liquid-glass&compare=clay&palette=product-iris&theme=dark&layout=centered). All style IDs in foundations/styles/recipes.json; opaque fallback via transparency=opaque. No native optical material claim.

## S5 styled composition pilot (review only)
[Styled whole page](http://127.0.0.1:8000/wireframes/compose/?preset=centered&style=luxury) uses the existing compose route with explicit style. Without style (or style=none) it remains neutral and does not load palette/font assets. Examples: [editorial/neobrutal](http://127.0.0.1:8000/wireframes/compose/?preset=editorial&style=neobrutal), [cinematic/liquid](http://127.0.0.1:8000/wireframes/compose/?preset=cinematic&style=liquid-glass&theme=dark&palette=product-iris), [graphic/clay RTL](http://127.0.0.1:8000/wireframes/compose/?preset=graphic&style=clay&lang=fa). Independent selectors: style, palette, theme, mode, tone, enType, faType, shape, surface, border, elevation, rhythm, transparency and r-component overrides; existing preset/region choices remain valid. Style lab links to full composition and transfers its chosen style inputs, not its specimen-only layout. Return to neutral removes style inputs and preserves composition/language. No real website integration or saved client data.

Current candidate review draft: [UNIFIED-CANVAS-REVIEW.md](UNIFIED-CANVAS-REVIEW.md). The earlier [LOCAL-CHECKPOINT.md](LOCAL-CHECKPOINT.md) is historical. CI #36 verified the S5 route at 10ee8b4. Local and design verdicts pending.

## Visual editor E0–E4
Open [http://127.0.0.1:8000/editor/](http://127.0.0.1:8000/editor/). Guide in top bar and circled ? controls explain actual features. The editor uses a private opt-in editor=1 query on existing composer frames to hide review-only chrome without forcing embedded geometry. Independent local state; original root preferences and legacy review routes unaffected. See EDITOR-UX.md; run python scripts/verify.py editor. No public SaaS deployment yet.

The legacy editor retains its original design workflow: Page / Library / Design, responsive canvas and inspector, named local projects, Compare, Share palette and Present / Export. Project backup and presentation are editor dialogs, not separate routes. /workspace/ remains an internal fixture viewer. See STATUS.md for the latest verified commit and LOCAL-CHECKPOINT.md for deferred operator checks.
