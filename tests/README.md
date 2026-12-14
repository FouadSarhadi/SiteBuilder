# Development tests

From repository root: `python -m pip install -r requirements-dev.txt` then `python -m playwright install chromium`. Linux CI may need `python -m playwright install --with-deps chromium`.

- `python tests/baseline.py`: immutable archived v23, original inventory and 22 predecessors; fails if required files missing.
- `python tests/baseline.py --references`: also check all selected reference hashes. Not a substitute for archive recovery.
- `python tests/active.py`: active palette and section invariants; permits intentional visual changes.
- `python tests/smoke.py`: local HTTP browser check; external fonts intentionally blocked. Set `CHROMIUM_PATH` for installed browser, `INJECT_HTML=1` only for explicit offline fallback (no origin persistence). 
- `python tests/p0_reference.py`: representative screenshots and metrics in `test-results/p0/` (or `P0_OUTPUT`). Currently injected/fallback-font evidence; served-origin mode still planned.

See docs/TESTING.md and STATUS.md for scope and actual verification. Preserve original checksums; never change them to make active development pass. CI and expanded user-flow/real-font checks remain readiness work.
