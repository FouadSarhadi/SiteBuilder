# P0 — First consolidation review (2026-12-14)

Status: in progress; no approval gate passed. Source remains exactly baseline-v23. This review combines source inventory with newly rendered Chromium evidence, not a comprehensive accessibility or design approval.

## Recovery and verification
- Recovered original complete Git bundle and cloned original commit `82324249eba34780c204958c90648f9d5ff1559c` / tag `baseline-v23`. All 53 tracked files preserved. `python tests/baseline.py` passed; includes source SHA-256, 96 palettes and exact inventory, eight sections, and 22 historical HTML snapshots.
- GitHub destination `FouadSarhadi/web-palette` exists, default branch main, initially empty, connector push permission verified. Native git HTTPS failed at DNS resolution in sandbox. Connector accepts individual text/blob contents but does not import a local Git bundle or retain its original commit/tag graph. Do not initialize remote with unrelated history merely to show a push. Upload original main and P0 branch with native Git from an authorized environment.
- Fresh injected-document Chromium smoke passed. Local HTTP navigation blocked (`ERR_BLOCKED_BY_ADMINISTRATOR`). Reference audit used fallback fonts (external Google Fonts blocked), reduced motion, fresh page per case. No persistence, external font, full keyboard, touch, or contrast/accessibility certification implied.

## Measured reference states
`tests/p0_reference.py` records viewport, scroll dimensions, section geometry, headings, control counts, font-face status and page errors. `references/p0/` contains eight viewport captures, section overview and raw metrics. Full-page captures are in the supplementary evidence archive. These are reference images, not approved design.

| Width | Language | Theme | Palette | Height | Horizontal overflow | JS errors |
|---:|---|---|---|---:|---:|---:|
|1440|FA|Light|Ember|14579|0|0|
|1440|EN|Light|Ember|14598|0|0|
|1440|EN|Dark|Citron|14598|0|0|
|1440|FA|Dark|Iris|14579|0|0|
|390|FA|Light|Ember|15670|0|0|
|390|EN|Dark|Carbon|15759|0|0|
|768|FA|Dark|Carbon|11918|0|0|
|320|EN|Light|Citron|16144|0|0|

## Section review (provisional, EN Ember desktop and FA mobile captures)
| Area | Retain | Refine / alternatives | Evidence and reason |
|---|---|---|---|
| Header | Locale/theme/studio access, wordmark | Separate visitor navigation from designer controls; assess mobile priority | Actual panel already has numerous controls; review focus/navigation |
| #home | Signal Classic default, all five hero variants | Clarify offer and CTA precedence; avoid mandatory sculpture | Strong standalone visual; measured 888px desktop, 832px FA mobile |
| #services | Interactive service selector, SEO dashboard, design and strategy visuals | Align service hierarchy, reduce exhibition-like density | 1600px desktop, 1574px FA mobile; three services should be discoverable without excessive reading |
| #work | Forma, Orbit, Aperture graphics and project viewer | Feature one case; compact secondary cases or move deeper detail to optional view; retain gallery as variant | 3641px desktop, 3482px FA mobile; about one quarter of page height |
| #studio | Manifesto, materials, original art | Differentiate from hero/process visual language, clarify agency philosophy vs designer tool | Similar dark sculpture-led visual treatment in hero and studio; not an instruction to remove art |
| #approach | Four stages, stage-specific visuals and deliverables | Establish a clear stage selection hierarchy, keyboard and touch behavior | 1327px desktop; overlaps studio aesthetic, four visible controls in DOM |
| #pricing | Package hierarchy, scope comparison | Prioritize actionable scope, readability and CTA; reduce mobile density | 1751px desktop, 2131px FA mobile; illustrative scope/prices |
| #insights | Editorial covers, differentiated motifs | Verify article affordance and actual keyboard interaction, prioritize article discovery | 1502px desktop, 2400px FA mobile; zero native button/link/form controls inside section in tested DOM; investigate, not proof of absent JS interactions |
| #contact | Project brief concept and enquiry CTA | Clarify required fields, feedback, validation and real/demo status; RTL form order | 983px desktop, 1384px FA mobile; demo only |
| Footer/interludes | Signature and useful navigation | Simplify chapter markers, transitions and overlapping navigation; retain alternatives | Gaps between major sections account for substantial additional height; evaluate in whole-page context |
| Palette studio | Existing palette, identity, compare, typography, export and management functionality | Audit panel density and separation into present/design/compare; keep persistence keys | Smoke verified switching controls, not all flows |

Design observations are preliminary. Existing typography, contrast and editorial compositions have real strengths, especially the hero and the three project artworks. There is a shared color language but the repeated full exhibition scale competes for attention. Do not apply arbitrary fixed heights or force all sections into identical layouts. The next design decision is what earns prominence and what belongs in a detail view. Preserve all artwork and variants.

## Next P0 batch
1. Verify actual served-origin storage, settings reload, imported/custom palette behavior and all dialogs, keyboard focus return/escape/tab order and mobile navigation.
2. Verify real font files and weights (Persian and English independently) and assess typography at 320–1920px. Current fallback screenshots cannot approve typography.
3. Review color presence across all sections and five hero variants; test selected role contrast, not just a single hero. Finish reference matrix including 1024/1920 widths, pointer/touch and motion states.
4. Fix only demonstrated test-blocking usability defects, then rerun tests. Record changes and obtain operator review at checkpoint A. P1 information architecture and P2/P3 wireframes follow; no premature high-fidelity redesign.

## Remote correction (Dec 14, 2026)
Remote main is now populated with verified v23 source and text files at b88a582. The earlier uninitialized-remote instruction is superseded; do not rewrite main to import the original graph. Readiness branch tracks archive transfers and CI. Historical injected measurements above remain valid for their stated scope only. No new visual approval or source changes.


## Consolidated roadmap correction (Dec 14, 2026)
This is a historical/in-progress design audit, not a second execution plan. Follow ROADMAP.md: Phase 1 modular source and Phase 2 development workspace precede the remaining P0 work (now Phase 3), then Gate A and Phase 4–6 architecture/wireframes. Hosted runs #5–#7 passed extended interaction and persistence checks; remaining font, accessibility and design observations still require review. Original binary references remain deferred as documented in STATUS.md. No new design approval.

## Phase 3 follow-up — 2026-12-14
Phase 1 and Phase 2 automated verification completed (#16/#19/#20); L1 accepted for main functions, L2 explicitly deferred by operator while mobile. The active export is modular and no longer byte-identical internally; same-environment migration screenshots matched. Current baseline corrective scope is narrow, not a redesign.
- Confirmed insights contains three native details/summary disclosures. Earlier zero controls count excluded summary, not evidence of missing interaction.
- Source-confirmed accessible-name gaps: library/editor/report/enquiry dialogs lacked a programmatic name; header studio entry could rely on icon/visible label alone. Added names. Restore focus to studio trigger when a focused descendant is hidden on close; restore mobile menu trigger when Escape hides a focused link. Browser verification pending.
- Expanded automated evidence: `python scripts/verify.py audit` measures 96 viewport × language × theme × palette states (6×2×2×4), 48 role contrast states (4 palettes×2 themes×2 modes×3 tones), 30 surface states (5 heroes×2 themes×3 tones, default palette), unnamed interactive nodes via Chromium accessibility tree, touch/keyboard/RTL and reduced-motion context. Role ratios and names are diagnostic, not full WCAG conformance. Actual screenshots and design judgment remain separate.
- Font licensing: [Vazirmatn upstream](https://github.com/rastikerdar/vazirmatn) states SIL OFL 1.1; [Google Fonts Amiri metadata](https://github.com/google/fonts/blob/main/ofl/amiri/METADATA.pb) lists OFL, regular and bold 400/700; [Amiri upstream](https://github.com/aliftype/amiri) confirms OFL. The current template requests Vazirmatn 400/500/600/700/800/900 and Amiri 400/700. These families permit use under their license; retain copyright/license if distributing binaries. No font binaries copied into project. Georgia/Arial/Tahoma and other system fallbacks are not redistributable assets supplied by this repo. `python scripts/verify.py fonts` is a network-dependent probe of actual loaded faces and Chromium rendered glyph fonts for six typography selections. CSS declarations alone do not prove font availability. No typography aesthetic approval or verified load result yet.
- Next: inspect audit results, resolve demonstrated blockers, finish per-section retain/refine/alternative classification with actual metrics, assess font behavior and color presence. Preserve P0 scope; broad hierarchy changes wait for architecture/wireframe gates.

## Verified baseline evidence — CI #21 (2026-12-14)

[CI #21](https://github.com/FouadSarhadi/web-palette/actions/runs/49295838050) passed at 1915366. Reviewed the actual downloaded artifact ZIP 16756341098: baseline.json, fonts.json, metrics.json, parity report and desktop/FA-mobile full-page captures. This supersedes earlier claims that the current site had not run under HTTP or loaded actual fonts.

- 96 width/language/theme/palette combinations: zero horizontal overflow, zero empty visible translation keys, no JS errors. Page heights range 11,962–16,005 CSS px at 900px viewport height. All 48 reference role configurations pass all 18 selected 4.5:1 text-pair checks (864 checks; lowest ratio 4.502). These are role calculations, not actual composited text contrast or whole-site WCAG compliance.
- All 30 hero/theme/tone cases apply the expected quiet/bold distinction. In light Ember, Signal changes from #211D1A (quiet) through #3C241E (balanced) to #582C22 (bold). Other four heroes keep light base in quiet/balanced, then take #EFBBAC in bold. Balanced presence remains visible in shared strips; bold changes services/pricing/journal headings and studio background. Preserve the distinction; test meaningful surface hierarchy during design.
- Accessibility tree: zero unnamed nodes in the four audited views (mobile page, library, editor, contrast). Mobile touch, Escape/focus restoration and native disclosures passed; studio and workspace tests passed. No claim of complete keyboard order, actual-color contrast, screen reader or WCAG conformance.
- Font probe: eight of eight requested weights loaded, zero failed requests, 18 rendered samples. Actual Chromium glyph data: FA Modern headlines/body = Vazirmatn; FA Editorial headlines = Amiri, body = Vazirmatn; FA Compact headlines = Vazirmatn fallback (Tahoma absent on hosted Linux). EN Editorial headline combines Liberation Sans/Serif; body uses Liberation Sans. EN Grotesk uses Liberation Sans, EN Classic uses Liberation Serif headings and Liberation Sans body. Inter/Inter Display, Georgia and Tahoma are not bundled by the project; their availability is platform-dependent. Typography control changes are real but not six guaranteed distinct self-contained font families. Some computed CSS headline weights are 750, 620, or 600 despite nominal preset rules; verify actual weight/role consistency in Phase 7. Do not replace families or add web fonts before typography foundations review.
- Screenshot parity: all six same-environment fallback-font comparisons exactly matched v23; nonvisual accessibility fixes do not change default appearance.

### Section geometry evidence

Selected light Ember cases (CSS px; fallback fonts, reduced motion). Full page includes header/footer and interludes.

| Area | 1440 EN | 390 FA | Design direction (provisional) |
|---|---:|---:|---|
| Hero | 885 | 832 | Retain Signal and four variants; keep the main message/CTA strong |
| Services | 1685 | 1542 | Retain tabs and artwork; make disciplines easier to scan |
| Portfolio | 3726 | 3482 | Biggest section, about 25%/22% of page; feature one project and support optional detail |
| Studio | 1369 | 1316 | Retain material studies and manifesto; reduce resemblance to hero/process presentation |
| Process | 1327 | 1250 | Retain live four-stage system; simplify path from stage to deliverables |
| Pricing | 1752 | 2131 | Clarify package differences, compare scope, contact CTA; mobile density needs work |
| Insights | 1542 | 2424 | Retain three covers and native disclosures; prioritize discovery over oversized art |
| Contact | 983 | 1377 | Retain inline demo brief; prioritize form and expectations |
| Other (header/footer/interludes/gaps) | 1582 | 1300 | Retain useful signature/nav; consolidate transitional emphasis |
| Total | 14851 | 15654 | Whole-page wireframe should balance rhythm; no fixed target height |

Portfolio + pricing + insights occupy 7,020px (47.3%) desktop and 8,037px (51.3%) mobile. Full-page captures confirm that large portfolio exhibits, generous chapter spacing, repeated sculptural features, package blocks and editorial covers dominate the reading path. These are design questions, not automatic defects; retain alternatives and source artwork.

### Remaining baseline scope

No confirmed severe functional blocker in the tested scenarios. Font rendering references at 390/1440 for all six type choices are now added to the existing network probe; compare actual reflow and font appearance after the next CI. Turn the earlier zero-regression findings (role contrast, empty translations, unnamed audited controls) into assertions, without expanding them into false conformance claims. Continue recording untested states (other browsers, normal/reduced motion comparisons, screen readers, actual-text contrast and Windows installed fonts). L2 deferred, L3/Gate A pending; broad visual architecture decisions remain unapproved.

## CI #22 reference follow-up
CI #22 passed on 2e32e35. All twelve actual-font 390/1440 reference configurations showed zero overflow; eight of eight requested web-font weights loaded, no failed requests. FA modern/compact identical page heights on hosted Linux (15,574 mobile and 14,571 desktop); FA editorial 15,367/14,492. EN editorial/grotesk/classic heights 15,900/15,806/15,717 mobile and 14,851/14,773/14,676 desktop. No distinct compact family guarantee. Scoped regression assertions passed (96 layouts with no empty translations; 864 role pairs, 30 presence states, no unnamed audited controls). Added independent axe-core smoke for real rendered page and visible studio states; review violations and incomplete checks before baseline closeout. No whole-site compliance claim. Draft product architecture prepared in PRODUCT-ARCHITECTURE.md without changing source or approving gates.

## Independent accessibility findings — CI #23
CI #23 passed execution, not conformance. Downloaded artifact 16756751629 and reviewed all violation nodes. Nine scanned views, two rule IDs, 20 violation occurrences (repeated across configurations): 6 aria-prohibited-attr occurrences and 14 color-contrast occurrences. Four dialog views had no automated violations; incomplete checks remained. The four main-page views plus panel repeated the same underlying defects.

| Finding | Actual evidence | Targeted correction |
|---|---|---|
| Palette material swatches and panel surface swatches | aria-label on generic div, no valid role | role=img retains meaningful group label |
| Signal scroll cue | 3.85:1 Ember light, 4.01:1 Iris/Carbon dark | existing paper role, no parent opacity |
| Process caption description | 3.93:1 Ember and 4.08:1 Citron | remove inherited opacity; preserve muted role |
| Contact chapter register | 2.72–3.21:1, page-muted/accent text on fixed dark ink | existing paper/art-accent roles, dark-surface border and marker |

These are intentional narrow appearance corrections, not composition changes. Add explicit zero-violation assertion to the nine-view axe diagnostic; incomplete results still require manual investigation and do not imply full WCAG compliance. Preserve previous exact migration evidence (#16/#19/#21–23), immutable archives and optional historical parity command; remove pixel equality as a mandatory active gate because it would reject necessary text-color improvements. Verify current rendered evidence in CI. No Gate A/B approval inferred.

## Corrective batch verified — CI #24
CI #24 fully green at 74819da. All nine axe cases: zero violations, down from 20 occurrences in #23. Incomplete rules aria-prohibited-attr and color-contrast remain for manual review. Existing 96-state layout, translation, 864 role-pair checks, touch/keyboard and interaction tests passed again. All eight requested fonts loaded. Baseline is technically test-ready for Gate A/L3; do not claim full WCAG or real Windows approval. L2 deferred; outstanding typography differentiation, hierarchy and discoverability move to reviewed design phases. No remaining confirmed severe blocker in measured cases. Current export has intentional text-color corrections only.
