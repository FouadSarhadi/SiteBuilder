# Optional official Chrome DevTools MCP

Pinned official package `chrome-devtools-mcp@1.16.0`, confirmed upstream release 2026-12-09; [release](https://github.com/ChromeDevTools/chrome-devtools-mcp/releases/tag/chrome-devtools-mcp-v1.16.0), [configuration](https://developer.chrome.com/docs/devtools/agents/get-started/configuration/), [versioned tools](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/chrome-devtools-mcp-v1.16.0/docs/tool-reference.md). Requires supported Node.js (20.19+, 22.12+, or >=23 according to pinned manifest; prefer active LTS), npm and current Google Chrome/Chrome for Testing.

Repository `.mcp.json` declares a pinned headless isolated stdio server for clients that recognize this file. Approve/start it in that client; other clients require importing equivalent configuration. This file does not register a tool in a hosted ChatGPT session. No global installation, product runtime dependency, new exposed server port, real browsing profile, or automatic connection to logged-in Chrome. Usage statistics, CrUX lookup and update checks are disabled. Fresh test profile may request the sample site's usual external font assets; no customer/project data or credentials are loaded.

Run from repository root:

```bash
python scripts/devtools_mcp_smoke.py --install
```

This installs the pinned package with npm into ignored test-results/devtools-mcp-deps/ (install scripts disabled), starts a loopback-only static test server, launches the official MCP subprocess and performs a genuine MCP initialize/tools/list/tools/call exchange. It requires actual editor readiness, a screenshot, accessibility tree and raw interaction trace. Outputs: test-results/devtools-mcp/ (install/server logs, tool schemas, responses, smoke.json, screenshot, accessibility text, trace). Run without --install to reuse the existing package. CHROME_PATH can point to Chrome. Browser cleanup is handled by isolated server process on exit. This is diagnostic only; not an accessibility or UX approval.

Separate read-only GitHub Actions workflow `Chrome DevTools MCP diagnostic` triggers on changes to config/script/workflow or manually. It tests npm installation plus actual browser tool use; artifacts uploaded even on failure. Normal Playwright/CDP/axe and UX evidence jobs remain unchanged. The local execution sandbox failed DNS resolution for registry.npmjs.org; cannot install there. Hosted install/launch result must be checked before saying MCP is operational. If optional diagnostic is blocked, retain existing P10 plan and continue with Playwright CDP, not a blocking dependency.

Once operational, inspect accessibility snapshots, console/network and performance traces for Phase 10. Repository-local automation does not imply the current assistant can directly invoke newly added MCP tools or view binary CI artifacts. Do not copy private browser data into artifacts; restrict future diagnostics to test profiles and safe local fixtures.

## Hosted installation and smoke result (2026-12-15)
[Diagnostic #1](https://github.com/FouadSarhadi/web-palette/actions/runs/49547359368) at a9b76d7 completed successfully, including install and actual editor exercise. [Evidence artifact](https://github.com/FouadSarhadi/web-palette/actions/runs/49547359368/artifacts/16883461041) uploaded (543494 bytes at inspection). The smoke test requires nonempty accessibility, screenshot and interaction trace files before success; this establishes hosted operational capability, not manual visual review or trace analysis. Local sandbox registry DNS remains unavailable; direct hosted-chat MCP registration is still not established. Keep Playwright/CDP as a complementary/fallback diagnostic. Use repository runner/client invocation in Phase 10, with isolated test profiles and no customer data.

### P10b1 integration
Diagnostic automatically runs on editor, composer and style-engine changes; captures initial editor plus Start chooser accessibility snapshot/screenshot and original interaction trace. Independent scripts/devtools_mcp_review.py reads gzip trace, identifies renderer main threads, reports task/layout/paint/function/event counts and durations in trace-review.json and CI logs. Nested timings overlap, absent categories are not zeros, trace is lab-only. Continue using Playwright for real interaction/regression. New hosted result pending.
