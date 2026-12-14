# Status — readiness preparation (2026-12-14)

## Current checkpoint
- Remote: https://github.com/FouadSarhadi/web-palette. Main import commit `b88a5822dd0ab560b56205eab6dc0a0c11d83ab3` contained 17 verified source/text files. Active branch `chore/development-readiness` (readiness work; see branch head). No merge or design edits.
- Original local graph: `8232424` / `baseline-v23`, audit `b13509b`; preserved bundle, not remote history. Active v23 source SHA-256 `0757495117296537203162659934fe40d945e00407c4292adda5a893edf14790`. All 96 palettes, 5 heroes, 8 sections; default Signal Classic, Ember, light/full/Persian. See inventory for details.
- Readiness R0–R4 in progress; P0 audit started earlier, no Gate A approval. See readiness plan, archive manifest and development log for transfer and verification status.

## Evidence and limitations
- Prior injected Chromium smoke and eight P0 configurations passed no overflow or uncaught JS errors; fallback fonts, not served-origin persistence or accessibility certification. Reference metrics and original evidence are retained; see P0 audit.
- Native Git HTTPS DNS failed in sandbox; connector supports named UTF-8 files but full binary archives/original history require separate authorized transfer. Remote `0dfbd0d` contains all 22 historical HTML snapshots and immutable v23, 23 exact blob hashes verified; 26 original binary references remain pending. Original bundle and images remain recoverable; new CI screenshots are available as artifacts.
- Open P0 work: actual fonts/weights, broader studio/identity persistence and interaction states, accessibility/touch, color presence and hierarchy (basic reflow and settings reload now verified). See issues.

## Readiness verification (local)
- `python tests/baseline.py --references`: PASS, all 50 manifest entries verified; `python tests/active.py`: PASS, 96 palettes and eight sections.
- Expanded injected smoke: PASS, all five heroes, typography, 12 viewport/language combinations, no uncaught JS errors. HTTP smoke blocked by `ERR_BLOCKED_BY_ADMINISTRATOR`; storage reload is not verified locally.
- Eight reference cases rerun with explicit injection: PASS, no horizontal overflow/JS errors. CI run [#1](https://github.com/FouadSarhadi/web-palette/actions/runs/49262891948): preservation correctly failed for 20 missing archives; browser installation failed because ubuntu-latest resolved to Ubuntu 26.04 unsupported by Playwright 1.57.0. Pinned Ubuntu 24.04. Run [#2](https://github.com/FouadSarhadi/web-palette/actions/runs/49263081259) passed the active job including real-origin persistence; archive job correctly failed. Run [#3](https://github.com/FouadSarhadi/web-palette/actions/runs/49264045430) at `0dfbd0d` passed both jobs: clean checkout, 23 archived HTML files, active invariants, five heroes, 12 reflow cases, settings reload, eight reference captures, and artifact upload. New studio smoke passed in local injected mode. Hosted [run #4](https://github.com/FouadSarhadi/web-palette/actions/runs/49264872400) at `c4a171a`: preservation, active invariants, smoke and reference generation passed; extended studio failed at the immediate artwork-count assertion after dialog close. Earlier custom/identity persistence assertions completed. Test changed to an auto-retrying count assertion; hosted confirmation pending.

## Next action
Verify corrected extended studio test in CI, resolve or explicitly document binary archive recovery, and review readiness. Use targeted source/document reads and compact test evidence per AGENTS.md; preserve existing tests and archive. Clean hosted checkout and base CI verified. Only then finish P0 sample-site testing and blocker-only polish. User review before architecture/wireframes.
