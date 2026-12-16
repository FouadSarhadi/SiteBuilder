# P11f9 — Spotlight onboarding and complete editor help
Requested before consolidated operator review. Upgrade the existing guide rather than create a second competing onboarding system.

## Plan
1. Replace the centered guide with a real modal spotlight: transparent viewport-sized dialog, black dimming outside a highlighted live control, adaptive explanation card, progress, Previous/Next/Finish/Go to/Close/Escape.
2. Cover the real editor workflow in ten steps; reveal compact tools and hidden panels as needed, scroll the target into view, support missing tabs gracefully, preserve the draft and restore focus. Starting from Play/Code returns to Build; tour is explanatory, not a mandatory wizard.
3. Audit static and dynamic controls (including library summaries, dialogs, inspector fields, layers, actions, resizers, file inputs). Use meaningful registry descriptions and dynamic control patterns; title fallback plus accessible hover/focus tooltips and existing question-mark help. Add native titles to iframe-only editing controls. Visitor content is not annotated.
4. Verify desktop/narrow spotlight bounds and focus, all ten steps, scene invariance, tooltip coverage, tooltip dismissal, existing axe and export gates. Inspect screenshots and resolve confirmed defects before reopening the manual review.

## Scope
No additional dependency, network call, scene schema or export changes. Native modal blocks click-through edits; Go to exits the tour and focuses the actual control. Tooltip coverage is measured for rendered controls, not an assertion that every future control will be perfectly explained. Physical touch and visual quality require manual review. 


### P11f9 — combined operator review active
CI #141 all six jobs passed on f5cd2d58317386d964ed4f67f10681c1bad808f1. [Workflow](https://github.com/FouadSarhadi/web-palette/actions/runs/49814406730) and [QA evidence](https://github.com/FouadSarhadi/web-palette/actions/runs/49814406730/artifacts/17008495867). Operator explicitly elected to inspect the guide and editor in the same manual review; new guide screenshot aesthetic assessment is deferred to that session, not claimed complete. All ten steps and editor tooltip coverage passed automated gates. Active checklist: docs/UNIFIED-CANVAS-REVIEW.md. No code changes, merge or deployment.
