# Anti Slop — project installation

- Upstream: https://github.com/miqdadbadjuber/anti-slop
- Version: 4.1.1
- Pinned revision: [823aa67efe896817bc6699769dd778f0dea04059](https://github.com/miqdadbadjuber/anti-slop/tree/823aa67efe896817bc6699769dd778f0dea04059)
- Location: `.agents/skills/` (project scope). All seven upstream skill folders and supporting files are copied without edits, with MIT and bundled third-party notices preserved. 28 files in total including upstream LICENSE under antislop/.

## Project usage policy (supersedes prior mandatory invocation)

AGENTS.md controls when these vendored skills are used in this repository. Installation or automatic skill discovery does not make invocation mandatory. Use them primarily as an optional, focused post-design or post-implementation audit (`after` mode); load the core first and only the relevant supplemental skills if a review is useful. `during` mode is opt-in only when explicitly requested. Do not impose upstream delivery gates, mandatory reports or pre-edit skill loading on normal work.

| Stage | Usage |
|---|---|
| Brainstorming / experimental variants | No default invocation; preserve creative freedom |
| Art direction / wireframes | Optional |
| Implementation | Advisory; no required skill pass |
| Visual polishing | Optional, recommended when a focused audit is useful |
| Accessibility / functionality / responsiveness / truthful content | Project quality checks remain mandatory independently of skill use |
| Routine edits / minor fixes / unrelated tasks | No mandatory review or report |

## Available skills (when deliberately selected)


| Skill | Use |
|---|---|
| antislop | Core filter and optional audit guidance; upstream gate is not a project requirement |
| antislop-ui | Visual hierarchy, surfaces, components, motion |
| antislop-human | Accessibility, contrast and focus |
| antislop-layoutmobile | Responsive layout |
| antislop-copywriting | User-facing copy |
| antislop-code | Comment hygiene |
| antislop-pixel | Reference measurement, only when requested |

The filter is not a style prescription. Existing Palette Studio direction is documented in PRODUCT-ARCHITECTURE.md, SECTION-CONTRACTS.md, VISUAL-FOUNDATIONS.md and VISUAL-STYLE-RESEARCH.md. Deliberate user-selected visual treatments and composition alternatives remain available; review their purpose and quality rather than removing them categorically. Keep direct operator feedback, actual browser evidence, project verification and checkpoint gates authoritative. Treat aesthetic rules as recommendations, not absolute restrictions. Explicit operator preferences, approved identities, intentional creative choices and experimental styles take precedence, including gradients, glassmorphism, Liquid Glass-inspired treatments, diverse corner styles, bento or other layouts, color, typography and purposeful motion. Evaluate findings against the actual brief and browser evidence; correct genuine usability, accessibility and functionality defects under the existing project standards. Do not silently flatten or homogenize a deliberate style to satisfy the filter. Review findings selectively; no mandatory compliance report or separate approval gate. This is a project-specific invocation policy, not a modification of upstream files. No global preference has been set.

No CLI or plugin installer was executed, no dependencies installed, no optional helper or MCP server enabled. Project skill files are available offline; coding agents that only discover skills at session startup may need a new session. Review optional scripts and requirements before executing them. Update only deliberately from upstream, recording the new revision and checking license notices and compatibility.
