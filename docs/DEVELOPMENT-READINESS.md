# Development readiness — pre-P0 implementation gate

Status: proposed execution plan, 2026-12-14. No visual redesign authorized by this document. Work on `chore/development-readiness`; base `main` at b88a582. No automatic merge. This preparation precedes further P0 homepage polishing, not a replacement for P0–P9 or checkpoint A.

## Verified starting point
- GitHub main has 17 files: original v23 index (blob b74075f840f4b7f5b85d8f5b0d827c506011f2ef), eight Markdown project/test documents plus other supporting text files, palette inventory, original checksum, tests and P0 metrics. All transferred hashes matched local source. No workflows exist.
- Local recovered bundle has original main 8232424, local P0 branch b13509b and tag baseline-v23. Remote main is a separate import history; do not pretend those original commits or tag are remote.
- Local archive has 22 HTML snapshots, 17 selected historical reference images, eight P0 viewport screenshots and one overview. Full-page P0 captures are in a 12-entry supplementary ZIP. Original 110-image historical archive is separate. The assets are not yet all online.
- README, STATUS, DECISIONS, HANDOFF and P0-AUDIT contain stale remote/recovery instructions. The current baseline test requires 22 archived HTML files absent from remote and locks mutable index.html to the original checksum.
- Prior browser evidence: eight injected HTML configurations, fallback fonts, no overflow or JS errors. Served HTTP, reload persistence, real fonts, keyboard/touch, wider matrix remain unverified.

## R0. Freeze, inventory and transfer (no design changes)
1. Record remote tree, local bundle refs and immutable source checksums; compare all paths, bytes, blob IDs and SHA-256.
2. Create archive/manifest.json listing every archived file, provenance/version, size, checksum and location; distinguish historical reference, v23 baseline and new evidence.
3. Restore all 22 historical HTML files byte-for-byte under archive/versions/ and copy v23 to archive/versions/v23.html as immutable baseline. Preserve original checksum; do not edit old versions or flatten source.
4. Transfer 17 historical selected screenshots, eight P0 viewport captures and section overview to original reference paths. Keep metrics JSON. Preserve full-page reference ZIP, original historical screenshots ZIP and Git bundle as archival attachments (prefer GitHub Release assets if authorized transport supports named binary files, otherwise retain in user Library with manifest and recovery instructions). Do not commit the 209 MB full historical archive to ordinary Git or claim upload succeeded without verifying. If original Git graph can be imported via authorized native Git, publish it as separate preservation refs without rewriting main; otherwise record exact bundle and refs. Verify byte-for-byte. Do not use unlabelled opaque uploads or bypass approvals. Never publish secrets or personal data; inspect existing assets before uploading to public repo.
5. Record each transferred item and explicit exclusions with reason. Required historical HTML and reproducible baseline must be online before gate; full archive/release availability may be a documented nonblocking exception if recovery is verified. No destructive force push. Separate commits for archival source and reference assets.

## R1. Documentation repair and operating system
Update existing files rather than duplicate their role:
- README.md: repo and branch, quickstart (local HTTP), dependencies, test commands, folder map, preview/demo caveats, archive location.
- AGENTS.md: exact working loop (read logs -> inspect -> plan -> implement small batch -> test -> screenshot -> log -> commit -> review); user decisions vs proposals, no automatic merge, preserve approved variants, no design scope creep, actual browser evidence, Persian/English parity, stop only on genuine blockers.
- STATUS.md: current checkpoint, remote truth, active work, known blockers, next task, last verified commit and tests with dates/scope; concise living snapshot.
- docs/DECISIONS.md: append decisions with stable IDs/date/status/source/rationale; supersede D06 and remote-initialization guidance without deleting history.
- docs/HANDOFF.md: actual repository/branch, reading order, run/test commands and next action; distinguish original bundle refs from remote refs.
- docs/ROADMAP.md: add readiness gate R0–R4 ahead of remaining P0, keep P0–P9 and existing approval boundaries intact; distinguish readiness from Gate A.
- docs/INVENTORY.md: verify counts and source selectors, classify assets/components by retain/refine/alternative/archive with evidence; add gaps, not invented approvals.
- docs/P0-AUDIT.md: append dated correction to recovery instructions and link current evidence; preserve original measured results and limitations.
- tests/README.md: reproducible local/CI commands, dependency versions, output paths, normal vs offline/injected behavior and limitations.
- docs/baseline.sha256: deliberately migrate target to immutable v23 copy; retain original hash value. Palette inventory remains historical reference, not a mutable assertion against future approved changes.

Create only missing complementary files:
- CHANGELOG.md: concise milestone/release-facing changes, no fabricated history.
- docs/DEVELOPMENT-LOG.md: append-only session entries (date, branch/commit, work, tests, evidence, decisions, next step).
- docs/ARCHITECTURE.md: current monolith map, shared state/tokens and dependencies, render/wrapper order, storage keys, locale/RTL, design layers; proposed incremental structure explicitly separate.
- docs/TESTING.md: test tiers, acceptance matrix and known limitations; distinguish automated assertions from visual judgement.
- docs/ISSUES.md: stable IDs, severity, affected section/control, reproduction, evidence, status and target milestone. Seed from P0 audit; avoid duplicate issue tracker if using GitHub Issues, link canonical record.
- archive/manifest.json and references/README.md: source integrity, asset provenance, reference configuration, screenshot generation and external archive recovery locations.
- wireframes/README.md: reserved scope for whole-page, section, responsive and interaction wireframes; no design choices locked before P1/P2/P3.
- requirements-dev.txt (or equivalent pinned Python dependency manifest), .gitignore review and .github/workflows/ci.yml.
Update docs index/reading order. Use one canonical home for each fact; logs should be useful, not bureaucratic.

## R2. Tests and CI
- Split tests/baseline.py into immutable preservation assertions (archive v23 checksum, exact historic palette inventory, eight baseline section IDs, 22 earlier HTML snapshots and manifests) and active app invariants that permit approved changes. Never refresh the baseline hash simply to hide a regression.
- Keep existing Python/Playwright stack; do not introduce a frontend framework or Node build system merely for CI. Pin a verified Playwright version; install matching Chromium and dependencies. Use localhost HTTP as the default; injection remains explicitly offline fallback.
- Add/extend functional checks: default settings, all 5 hero variants, all 96 palette IDs and valid roles, theme, full/mono, presence, separate EN/FA type, locale direction, custom CRUD, import/export, favorites, comparison, identity/board, service/process/project/contact dialogs, keyboard Escape/focus and settings persistence after reload. Verify actual selectors before implementation. Demo contact remains non-sending.
- Cover 320/390/768/1024/1440/1920 widths across EN/FA, both themes and four contrasting Product palettes (Ember, Citron, Iris, Carbon); representative pairwise automated smoke, broader manual/optional matrix. No horizontal overflow, no uncaught JS errors. Record actual font faces/weights in separate online font check; fallback-only evidence does not establish typography quality. Test touch and reduced motion as applicable. Add automated accessibility smoke (axe or justified equivalent) with a tracked baseline; do not equate results with conformance.
- Make tests/p0_reference.py support served-origin mode and explicit offline mode, assert meaningful failures, produce metrics and representative full-page/viewport screenshots. Do not use screenshots alone to judge premium quality. Preserve baseline screenshots separately from new results.
- CI workflow: pull requests and pushes to relevant branches; read-only contents permission, timeout and concurrency cancellation, pinned supported checkout/setup-python/upload-artifact actions, install pinned requirements + Playwright Chromium, run preservation + active smoke and representative reference tests. Upload reports/screenshots even on failures; avoid committing generated artifacts. No secrets, publishing, deployment, or write permissions. Verify action versions against current upstream documentation during execution. Optional workflow_dispatch for expanded matrix/accessibility and real-font checks, with explicit network dependencies.
- Do not make screenshot pixel-perfect comparisons a mandatory gate until consistent runner/font baseline and intentional visual-change process exist. Record limitations and tests that actually executed. Verify first CI run and log its URL/result; distinguish pending/blocked from pass.

## R3. Independent verification and review
Clean clone the readiness branch from GitHub. Compare manifest/checksums against local bundle, verify active HTML unchanged, run all documented commands and CI, inspect screenshots in four reference palettes, both languages/themes. Confirm no missing links, stale repo names, contradictory instructions or tests depending on absent files. Audit public archive for accidental secrets. Record what could not be transferred or verified. Small commits: archival source, references, docs, tests/CI, final log; review diff and present before merging.

## R4. Readiness acceptance gate (not P0 approval)
Required:
- Original active v23 unmodified; immutable copy + original checksum verified; all 22 prior HTML snapshots and selected reference evidence accounted for, required archives accessible; source recovery verified.
- Clean remote checkout reproduces test baseline; tests can tolerate deliberate active-source edits while protecting immutable history.
- Documentation is coherent, current and versioned, logs/issue IDs usable, handoff self-contained.
- CI workflow runs successfully (or explicitly report blocker; do not claim ready), screenshots and metrics retrievable. Test matrix, remaining design/UX gaps and caveats visible.
- Working branch review and operator approval; main protected from accidental overwrite. No new layouts, themes or visual changes in readiness branch.

After readiness: finish P0 with the documented remaining usability/font/persistence/color-presence checks, classify elements, fix only test-blocking issues and establish the sample-site reference. Present Gate A for review. Then P1 page architecture, P2 master wireframe, P3 every section/responsive/wireflow, P4–P9 as originally planned. Early sample-site polish is limited to making the existing prototype a reliable test reference; final theme and layout refinement comes after architecture, not before.
