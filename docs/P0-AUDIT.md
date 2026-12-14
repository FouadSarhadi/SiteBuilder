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
