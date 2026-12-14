# Development workspace (Phase 2)

Start the local server using `start.bat --workspace` or `python scripts/start.py --workspace`. If already running, visit http://127.0.0.1:8000/workspace/. The root URL still opens the actual website. No additional runtime dependencies, no production UI changes.

## Fixtures and views

- Full site; header/footer; eight real section views; panel, library, contrast, compare, identity and board.
- Exact iframe viewport widths (320/390/768/1024/1440/1920 or fit), selectable height. Wide previews scroll horizontally, not scaled.
- Presets supplied by the real runtime (96), locale, theme, distribution, presence, hero, EN/FA type. Defaults/options are in fixtures.json; the real runtime validates supported values. Query parameters hold fixture state, e.g. `/workspace/?view=home&width=390&language=en&palette=product-iris&hero=diffraction`.
- Rebuild `python scripts/build.py` then Reload export. Reset fixtures restores defaults. Changing the target preserves the same fixture controls; in-frame changes are temporary and may be replaced by the next fixture change. Do not treat this as client-facing Studio or a saved-design editor.

## Architecture and limitations

The workspace fetches the generated standalone index and appends preview-bridge.js in an opaque-origin sandboxed srcdoc iframe. No allow-same-origin permission. Actual product HTML/CSS/JS, tokens, maps, hooks and dialogs initialize normally; existing guarded storage calls fall back to in-memory defaults, without touching root-origin preferences. A narrow postMessage protocol checks frame source, origin, session and request revision. No user HTML injection. For isolation, hide siblings while preserving the DOM and native dialog hosts; never independently mount a section whose runtime depends on other sections. Source is outside src/ and never included in standalone build. Native clipboard, storage persistence, downloads/real fonts and forms have sandbox/browser-specific limitations; use root site for actual user behavior tests. No claim of independently mountable ES modules.

## Verification

Run `python scripts/verify.py quick`, `python scripts/verify.py browser`, or independently `python tests/workspace.py`. Install Playwright via requirements-dev.txt and `python -m playwright install chromium` for browser checks. Screenshots in test-results/workspace; CI uploads them. Use `python scripts/impact.py workspace` before changing shared preview contracts. L2 local review covers startup, exact widths, fixtures, isolation, dialogs, reload/reset, and normal-site preferences.

## L2 checkpoint (verified CI #19, commit 4259170)
Close the previous server, pull the feature branch and run `start.bat --workspace`. Try full and section views, fixed widths, shared fixture combinations, real dialogs and service/process/case interactions, URL reload and reset. Open the normal site and verify its settings did not change. Report local issues or approval; Phase 3 does not start until the operator accepts L2. CI evidence uses Chromium with external fonts blocked.
