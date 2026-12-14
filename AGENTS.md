# Project instructions

## Objective and priorities
Create a genuinely premium, cohesive digital agency test website and reusable client-facing design/palette studio. SudoMedia should differentiate from other navy/blue brands; energetic, happy colors are welcome but premium quality is non-negotiable. A mostly black/white site with colorful wordmark and restrained accents is a valid direction. Do not confuse palette selection, complete visual identity, and page composition. Prioritize defined product-like identities over more arbitrary swatches.

## Operator's latest direction (Dec 14, 2026)
Many existing elements are individually good but not part of a coherent whole. Finalize the experimental baseline first; then define the whole page and wireframe each section, with clear placement, hierarchy, responsive behavior and usability. Constraints should guide rather than choke artistic freedom. Work as UX/UI designer, art director/web designer, design architect, and engineer. Plan before polishing; don't one-shot the project or repeatedly redesign individual sections in isolation. Preserve old hero and new alternatives; do not replace approved variants with new ones. Signal Classic (v19) is restored default; Diffraction and other variants are retained.

## Working rules
- Start with P0 in docs/ROADMAP.md; no broad redesign or P1/P2 implementation before reviewing P0 with operator. Roadmap is proposed/endorsed in principle, not approval of exact wireframes or final design.
- Use current `index.html` (v23); archives read-only. Create a branch for work and make small, coherent commits; do not merge automatically. Keep STATUS.md and decision log current.
- Inspect existing implementation and render actual browser screenshots before deciding what to change. Keep approved artifacts and user settings working. Do not invent results or claim a browser test was run if it was not.
- Preserve 96 palettes, hero variants, light/dark, full/mono, color presence, independent Persian/English typography, custom palettes, favorites, identity, comparison, import/export and artwork behavior unless a documented decision supersedes them.
- Separate website visitors' experience from designer/presenter controls. Do not overload the floating panel. No forced scrolling. Keyboard, touch, RTL, reduced motion and reflow are first-class.
- Make intentional exceptions to grids when useful. Mandatory: semantics, reading order, purpose, interaction and accessibility; flexible: column ratios, spacing, section heights; free: artwork, asymmetry, decorative treatments and transitions.
- Use Figma/FigJam when available for wireframes; browser prototypes for actual RTL/responsiveness/palette behavior. Use Playwright, visual regressions and later axe/Lighthouse. Install Playwright locally if appropriate, don't request elevated permissions for every run. Ask operator for unavailable material only if essential.
- Keep source migration incremental. Standalone HTML remains an export. Do not rewrite engine simply for architecture purity.
- Be clear about test content (fictional cases/metrics, no real form submission); no invented business claims. Verify actual font loading and licensing before approving typography. Contrast checks are not a full accessibility audit.

## Readiness stage and working loop (Dec 14, 2026)
Use `FouadSarhadi/web-palette`; `main` is the verified imported v23, not the original bundle graph. Prepare on `chore/development-readiness`, no automatic merge. Read the relevant R0–R4 subsection of `docs/DEVELOPMENT-READINESS.md` before readiness work; read the relevant P0 subsection of `docs/ROADMAP.md` before P0 work. R0–R4 gate is infrastructure readiness, not design approval. Do not edit index.html during preparation. Record archive transfers and never represent missing files as online.

For each batch: read current status and only relevant decisions/plan sections → inspect targeted source and evidence → define scope and acceptance → implement smallest coherent batch → test and render when design changes → review diff and actual failures → append development log and update status/issues/decisions as applicable → commit and present. Record branch, commit, commands, outcomes, limitations and remaining work. Keep facts in their canonical document; distinguish user decisions, proposals, verified results and open issues. Preserve archives byte-for-byte. No opaque transfer bypass, secret publication, forced pushes, fabricated tests or automatically merging. Readiness exceptions require explicit disclosure.

## Context-efficient execution
- Session start: AGENTS.md + STATUS.md, then retrieve only the relevant plan, decision, issue or inventory section. HANDOFF.md is optional recovery/orientation; do not reread the full history or archive by default.
- Treat index.html as a large monolithic source: search selectors/functions, extract bounded excerpts, and avoid returning embedded image data, full historical HTML, or complete logs to an agent. Use scripts for deterministic checks and summarize results; inspect full evidence only when needed.
- Keep tests independently executable; CI invokes the same scripts. Retrieve job conclusions and failing excerpts first. Batch related edits into coherent commits, and update STATUS plus only the canonical log/decision/issue records affected. Do not duplicate facts or generate documentation solely for its own sake.
- Do not weaken tests to save tokens. Keep preservation and existing coverage; make expanded evidence collection optional only after the readiness gate and a documented review of requirements.
