# Development log (append-only)

## 2026-12-14 — recovery and remote import
- Recovered original v23 bundle (`8232424`, tag baseline-v23), P0 local audit `b13509b`. Prior injected browser evidence: eight cases, no overflow/JS errors, fallback fonts, no persistence verification.
- Remote main import `b88a582`: 17 source/text paths, matching Git blob hashes. No original history push; native DNS blocked. No design edits.
- Readiness plan on `chore/development-readiness`, commit `480882e`. R0–R4 before further P0.

## 2026-12-14 — first readiness implementation
- Local immutable v23 copied; manifest of 50 selected file entries generated from actual bytes; original checksum unchanged. Original and P0 bundles and capture ZIP independently hashed; full historical image ZIP remains Library recovery artifact with checksum pending.
- Reconciled docs and created architectural/issue/testing guidance. Prepared strict preservation checks and active invariants separately. See verification entry for actual executed results and remote transfer scope.

## 2026-12-14 — first verified remote implementation
- `177f49d`: 21 text file changes and immutable v23 path; all expected hashes plus active index verified. `c2daa0d`: v02/v03 exact historical source hashes verified; 31 remote files at this checkpoint. 20 predecessors and 26 binary references remain pending.
- Local strict preservation plus references PASS (50 manifest paths), active invariants PASS (96 palettes, eight sections), SHA-256 immutable v23 PASS. `index.html` unchanged.
- Extended smoke: all five hero variants, both type selectors, six widths × two locales; injected Playwright PASS, zero JS errors. HTTP mode attempted and blocked by sandbox administrator; no persistence pass claimed. Extended reference generator: eight injected cases PASS; no overflow/errors; fallback fonts only.
- CI workflow prepared with separate preservation/active jobs, read-only permissions, pinned action commit SHAs resolved from official repos, Python 3.13/Playwright 1.57.0, HTTP smoke, screenshot artifacts. YAML parsed locally; full CI status not verified yet. Strict preservation expected to report missing remote archives. No design changes.
- Next: finish archive transfers, validate CI on remote, resolve remaining workflow/persistence/font coverage, then R3/R4 review.

## CI run #1 and runner correction
- [Run #1](https://github.com/FouadSarhadi/web-palette/actions/runs/49262891948) at `318a7b2`: preservation explicitly reports 20 missing predecessor HTML files; existing archive hashes passed. Browser job failed installing Playwright 1.57.0 on Ubuntu 26.04 (ubuntu-latest). No hosted browser result claimed.
- Pin both jobs to Ubuntu 24.04, run active static checks before browser install, and only attempt screenshots if browser install succeeds. Rerun and inspect actual job results. No source edits.

## 2026-12-14 — archive completion and green CI
- [Run #2](https://github.com/FouadSarhadi/web-palette/actions/runs/49263081259) confirmed Ubuntu 24.04 fixed the runner and served-origin settings persistence passed; preservation failed only for 20 missing HTML snapshots.
- `0dfbd0d`: restored every missing historical HTML by filename; all 23 archived HTML blobs match manifest, index unchanged. [Run #3](https://github.com/FouadSarhadi/web-palette/actions/runs/49264045430) passed both jobs; 23 manifest files verified with SHA-256 from clean checkout, 12 viewport/locale reflow checks, five heroes, 96 palettes, eight sections, reload persistence, eight reference captures with zero overflow or JS errors. Artifact 16740125376 uploaded (10,971,600 bytes; 14-day retention).
- Added tests/studio.py: actual UI CRUD/favorite/filter/import/export, compare/swap, contrast dialog, identity/PNG board, English/Persian service keyboard navigation, process selection, case viewer focus return, mobile Escape, inline demo project brief. Injected local PASS; real-origin custom and identity reload to be verified in next CI. Corrected the initial test's stale CTA selector to the actual inline form. No HTML change.
- Original 26 binary screenshots not yet online; source archives are complete. Full historical bundle and screenshot archive remain preserved separately. Native history import and binary transfer remain open.

## 2026-12-14 — session recovery and context-efficiency pass
- Hosted [run #4](https://github.com/FouadSarhadi/web-palette/actions/runs/49264872400) at `c4a171a` passed preservation, active invariants, smoke and reference generation; extended studio failed at `#work .project-art` immediate count following dialog close. Previous custom/identity reload assertions completed. Source shows artwork moves into the dialog and is restored by its close handler. Replaced immediate count with Playwright's auto-retrying count assertion; same expected count, no active HTML edit. Confirmation pending next hosted run.
- Research: GitHub Actions supports independent scripts and selective triggers; Playwright recommends retrying assertions; repository guidance should be concise and task-specific. Retain existing CI and tests; reduce agent-facing bulk source/log/history retrieval. Updated AGENTS/HANDOFF startup rules; no new tooling framework or archive changes. Token telemetry unavailable, so suspected costs are not measured.
- Sources: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/add-scripts ; https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow ; https://playwright.dev/python/docs/actionability ; https://learn.chatgpt.com/docs/agent-configuration/agents-md

## 2026-12-14 — hosted verification and archive recovery
- [Run #5](https://github.com/FouadSarhadi/web-palette/actions/runs/49265862881) at `79aca0b` completed successfully; both preservation and active-site jobs passed, including extended studio regression. Remote tree confirms unchanged index blob `b74075f840f4b7f5b85d8f5b0d827c506011f2ef` and all 23 immutable HTML versions.
- Independently materialized `SudoMedia-Palette-Studio-v23.bundle` from Library; SHA-256 matches manifest (`c41d2245…`), clean clone and `git fsck` passed, original HEAD/tag at `8232424`, active HTML SHA-256 `07574951…`, 17 reference files present. All four external archive filenames and sizes match Library listing. P0 bundle and reference ZIP materialization denied in current session; full historical ZIP not rehashed. No binary transfer to GitHub; preserve this as a documented limitation, not a completed gate.
- Next: targeted R3/R4 review, including remaining archive access, documented acceptance exception if appropriate, and operator approval. No design changes or merge.

## 2026-12-14 — unified roadmap and migration priority
- Verified CI #6 at 5ee9e78 passed. Recovered prior session decisions and original P0–P9 plan. Operator requested early modularization, workflow discretion based on factual research, one roadmap and return to project development.
- Replaced competing active plans with a single Phase 0–11 ROADMAP; old readiness plan remains in Git history. Updated AGENTS, STATUS, HANDOFF, README, architecture and decision records to remove contradictory sequencing. Retained previous design directions, gates and all tests. Phase 1 M1 next, followed by development workspace and remaining sample-site P0. No source/design change. Original binary recovery remains deferred and explicitly disclosed.
- MDN confirms classic/module scope and timing differ; Playwright recommends consistent snapshot environment; GitHub warns skipping required workflows may leave pending checks; Vite static build available but not required. Sources in roadmap. Initial Python mechanical extraction proposed, not implemented. No merge.

## 2026-12-14 — final pre-development verification
- At `0c3a8e3`, hosted [CI #7](https://github.com/FouadSarhadi/web-palette/actions/runs/49267339499) completed successfully; inspected both jobs and all individual steps. Active site blob `b74075f840f4b7f5b85d8f5b0d827c506011f2ef` unchanged; 53 tracked files; 23 HTML archive blob IDs and sizes match manifest exactly. 26 known binary references absent; no new missing source. Evidence artifact 16741905369 (10,971,600 bytes) present, expires Dec 28. Checked all 17 Markdown files for relative link destinations: zero broken file links. Fixed remaining old phase targets, historical audit clarification, obsolete test warning and reference artifact pointer; no code, CI or archive changes. Next Phase 1 M1; check final docs-only commit CI when it completes. No merge or visual approval.

## 2026-12-14 — Phase 1 M1 mechanical extraction
- CI #8 passed at 67f5a3d; created feat/modular-source from that readiness checkpoint. Source inspection found one inline CSS block and one classic script, plus header, eight sections, footer and studio shell. Extracted exact fragments using bounded original tag positions; template preserves whitespace and tag order. In-memory reconstruction matches original v23 text exactly; original index and archive untouched.
- Added deterministic byte-oriented Python assembler, `--check` freshness and `--baseline` parity options, LF policy for editable sources/export and CI check. Existing browser and preservation checks retained. Updated concise source/editing instructions; hosted clean-checkout byte and behavior checks pending. No design changes. Raw stylesheet/runtime intentionally remain temporary legacy files; M2–M4 split their responsibilities after mapping dependencies.

## 2026-12-14 — M1 verified; M2 data isolation
- CI #10 at 070e0ca passed both jobs. Build produced 1,431,701 bytes, SHA-256 0757495117296537203162659934fe40d945e00407c4292adda5a893edf14790 (exact v23); active invariants, all five heroes, 12 reflow checks, extended studio and custom/identity reload, reference evidence passed. Independently cloned original bundle at 8232424 and confirmed original checksum.
- Inspected runtime wrappers, storage keys and nine PNG map payloads programmatically. Extracted 96-palette declaration, two base locale dictionaries, initial locale patches and nine named material-map data URI text files; no re-encoding. Nested deterministic build includes keep all original lexical positions and exact runtime reconstruction. Later feature-specific locale patches remain coupled to feature behavior until M3. CSS unchanged. Documented dependency map and asset dimensions; no new framework, behavioral changes, archive or index edits.
- Hosted check for M2 commit pending; next M3 ordered CSS/section behavior split, then M4 core/studio extraction. No automatic merge.

## 2026-12-14 — M2 verified, M3 ordered extraction
- CI #11 at 945b9eb passed; previous data extraction is fully verified by hosted tests.
- Split stylesheet into 32 ordered fragments, including base, studio chrome, section-specific rules and preserved historical cascade layers. Split runtime into 28 named ordered fragments: core, studio, artwork, section behavior and intact versioned IIFEs. Both manifests expand to exactly their prior text; no reorder, re-encoding, source semantics or index/archive change. Early physical core/studio ownership is established, but shared-state and wrapper refactoring remains M4. Retain original feature-local translation patches alongside behavior.
- Tightened CI build command to require unchanged v23 bytes during mechanical migration; freshness remains permanent, parity flag can be relaxed only after approved behavior/design change. Hosted confirmation pending. No merge.

## 2026-12-14 — M4 connection contracts
- CI #12 at d970fa3 passed. Operator explicitly requested preservation of cross-module relationships even for lightweight models. Added canonical system map and compact impact lookup, automatic wired-source/ownership and ordered-hook checks, cross-feature browser regression; AGENTS requires connection-aware reads and mapped verification. This is curated dependency metadata, not proof of every dynamic reference.
- Physically separated core state/storage, color math, presence, semantic tokens and contrast using exact boundaries; reconstructed previous text exactly. No runtime semantic changes or wrapper replacements; byte parity stays mandatory. Hosted verification pending. Next: incremental wrapper decoupling only after new tests pass; preserve all consumers and storage contracts. No merge.

## 2026-12-14 — M4 explicit render callbacks (batch 1)
- CI #13 at 0224592 passed source wiring, exact v23, existing smoke/studio and new combined connections regression. Replaced refresh (4) and renderStage (2) wrappers with named synchronous registrations and one stable dispatch per entry point. Preserved initial direct calls and callback order; no product/design changes intended. Checker validates migrated registration paths/IDs/order and rejects legacy reassignments; browser regression checks runtime registry order. Generated export updated from the same exact source substitutions. Active byte parity flag removed only now for intentional internal refactoring; immutable archive and freshness tests retained. Hosted verification pending. Remaining three chains not touched. No merge.

## 2026-12-14 — M4 final callback batch and operator checkpoints
- CI #14 at 85433a8 passed all checks. Migrated language (4), identity (5), comparison (1) wrappers into named synchronous registrations. All five mapped chains now explicit; added runtime order assertions for the remaining chains. Generated export refreshed using exact corresponding substitutions; CI freshness verifies it. No intended visual or product change.
- Operator requested local Windows tests after large batches and a .bat starter. Added start.bat and scripts/start.py (standard library, loopback, build/wiring check, browser open, alternate port and check-only). Roadmap L1–L6 records review boundaries; L1 after M5 and before Phase 2. No Windows run claimed; CI will exercise launcher check-only. Hosted verification pending. Main untouched.

## 2026-12-14 — M5 integration evidence
- Added same-environment v23 versus modular export parity check: four isolated Chromium configurations across desktop/tablet/mobile, EN/FA, themes, palette and hero variants; six screenshot byte comparisons plus tokens/section geometry/DOM snapshot. Wait for map decode; external fonts intentionally blocked; retain JSON and mismatch screenshots. CI includes this migration-specific check; not a perpetual design constraint. L1 operator gate follows passing integration, before Phase 2. Actual Windows test/approval pending.
