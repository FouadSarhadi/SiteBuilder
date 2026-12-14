# Visual foundations — Phase 7 candidate / Gate D1

Status: proposed, not approved. Phase 5/6 drafts verified CI #28/#29; local L2/L3 and architecture/design review gates still open. The review lab at /foundations/ is isolated from the product and is not a new production identity. Keep the 41 section variants independent of these choices. No migration or replacement of existing settings is authorized by this draft.

## Color: reuse the engine

Palette source (five colors) → existing semantic roles (tokens) → component surfaces and states. Identity includes typography, color presence, surface material and art direction; composition remains independent. The lab directly loads src/presets/palettes.js, core/color-math.js, semantic-tokens.js and contrast-contract.js. It supplies explicit local theme/mode/tone inputs; does not load storage or write product state. Preserve all 96 palettes and the current semantic names.

| Role family | Intended use |
|---|---|
| --bg / --fg / --muted | Page and readable copy |
| --surface / --gallery / --gallery-2 | Cards, sections and supporting surfaces |
| --accent / --on-accent / --accent-text | Primary actions and readable brand accents (not interchangeable) |
| --ink / --paper / --dark-surface / --art-accent / --art-support | Dark features and art/data surfaces |
| --line / --strong-line / --art-line | Subtle or meaningful boundaries; decorative line is not a focus ring |
| --presence-surface / --presence-feature / --tint | Quiet, balanced, bold presence; preserve contrast when compositing |

The existing 18 calculated role pairs plus an additional diagnostic for feature tint are displayed with actual values. Role math is not proof of rendered contrast, especially with art, opacity, overlays or gradients. Use 4.5:1 for ordinary text, 3:1 for applicable large text and non-text UI contrast; inspect actual components, keyboard focus, labels and reflow. Follow [WCAG 2.2](https://www.w3.org/TR/WCAG22/); the nine baseline axe views passed with incomplete checks outstanding. Do not silently change the production engine to satisfy a draft specimen.

## Typography: candidate systems, not merely font names

All eight display families below have upstream Google Fonts METADATA.pb declaring OFL, checked 2026-12-14. Exact requested weights are within listed variable ranges or static Amiri 400/700. License references are linked individually; no font binaries vendored. If distributing font files later, preserve relevant copyright/license files and review naming restrictions. Network-loaded lab fonts do not change production fonts or standalone behavior.

| Language / system | Heading family / weight | Body family / weight | License metadata |
|---|---|---|---|
| EN Modern | Manrope 700 | Manrope 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/manrope/METADATA.pb) |
| EN Editorial | Source Serif 4 600 | Manrope 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/sourceserif4/METADATA.pb) |
| EN Graphic | Space Grotesk 700 | Manrope 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/spacegrotesk/METADATA.pb) |
| EN Technical | IBM Plex Sans 600 | IBM Plex Sans 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/ibmplexsans/METADATA.pb) |
| FA Modern | Vazirmatn 800 | Vazirmatn 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/vazirmatn/METADATA.pb) |
| FA Editorial | Amiri 700 | Vazirmatn 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/amiri/METADATA.pb) |
| FA Technical | Noto Sans Arabic 700 | Noto Sans Arabic 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/notosansarabic/METADATA.pb) |
| FA Literary | Noto Naskh Arabic 700 | Noto Sans Arabic 400 | [OFL](https://github.com/google/fonts/blob/main/ofl/notonaskharabic/METADATA.pb) |

Independent EN/FA selectors, three type scales (display max 44/60/88; heading max 28/36/44; body 16/17/18 CSS px). Responsive clamps and natural wrapping; not mandatory section dimensions. Persian headings use normal letter spacing, generous line height and correct RTL; mixed Latin terms use bdi. Review Persian glyph shaping, numerals, zero-width non-joiner and punctuation on actual devices, not just CSS family names. Reference [W3C Arabic & Persian Layout Requirements](https://www.w3.org/TR/alreq/). The lab reports loaded FontFace status; separate Chromium diagnostic inspects actual platform glyph fonts. Neither CSS declarations nor successful face loads alone prove all glyphs/weights. No new production font selection until review.

## Geometry, material and motion

- Rhythm choices: compact (12 gap / 16 component padding / 32 section), balanced (24 / 24 / 64), exhibition (40 / 32 / 104). These are sample tokens, not fixed global padding or section heights. Allow mobile to use reduced spacing. Relative hierarchy and content needs take precedence.
- Reference grid: 12 desktop, 8 tablet, 4 narrow; optional alignment aid. Centered, immersive, text-only, asymmetric and art-led compositions remain valid; do not force every region into two columns.
- Material candidates: flat/precise (2px, strong boundary), soft/layered (16px, subtle line and shadow), editorial/open (0px, horizontal rules). Use meaningful boundaries, maintain focus indication; surface choice does not replace semantic roles.
- Motion: optional short 320ms demonstration, no forced scroll or motion-dependent meaning; reduced-motion preference disables it. Actual components may use shorter motion or no animation. Native keyboard/focus behavior remains independent.
- Artwork: distinguish fully recolorable, selectively recolorable and fixed assets; preserve contrast over actual content and provide optional alternative composition rather than requiring artwork.

## Review and verification

Open [foundations](http://127.0.0.1:8000/foundations/) after start.bat. All nine controls are URL-addressable. Examples in ROUTES.md. Compare the same samples in Ember/Citron/Iris/Carbon, light/dark, full/mono and quiet/balanced/bold. Compare English/Persian type separately, then combine material/rhythm/scale. The lab is not a new page layout, does not save settings, and cannot replace review of a complete identity or component system.

Run python scripts/verify.py foundations. Offline regression covers reference color cases, all independent type pairs at narrow/desktop widths, grid/reflow, controls and URL restoration, reduced motion and storage isolation. Network-dependent font evidence reports face loads and glyph families separately; network failure is not font approval. Candidate review still pending. Phase 8 component work should consume reviewed foundations rather than hard-code these draft values.

## Expanded visual-style scope (operator, 2026-12-14)
[VISUAL-STYLE-RESEARCH.md](VISUAL-STYLE-RESEARCH.md) supersedes the three sample material options as the full exploration scope, not as a deletion of working options. Independent shape profiles, surface effects, art direction and system-inspired profiles are separate from composition and colors. S1 research complete; S2/S3 style lab implementation next. CI #30 verified the existing lab (48 token states, 32 type combinations, six widths and eight loaded font systems with expected glyph families); existing lab is unchanged. CDP family labels may reflect variable font naming, not exact weight proof. New style candidates are research-only, no design approval.
