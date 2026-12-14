# Anti Slop — project installation

- Upstream: https://github.com/miqdadbadjuber/anti-slop
- Version: 4.1.1
- Pinned revision: [823aa67efe896817bc6699769dd778f0dea04059](https://github.com/miqdadbadjuber/anti-slop/tree/823aa67efe896817bc6699769dd778f0dea04059)
- Location: `.agents/skills/` (project scope). All seven upstream skill folders and supporting files are copied without edits, with MIT and bundled third-party notices preserved. 28 files in total including upstream LICENSE under antislop/.

Read the root AGENTS.md pointer if a coding agent does not discover this directory automatically. Core first, then the relevant supplemental skills:

| Skill | Use |
|---|---|
| antislop | Core filter and delivery gate |
| antislop-ui | Visual hierarchy, surfaces, components, motion |
| antislop-human | Accessibility, contrast and focus |
| antislop-layoutmobile | Responsive layout |
| antislop-copywriting | User-facing copy |
| antislop-code | Comment hygiene |
| antislop-pixel | Reference measurement, only when requested |

The filter is not a style prescription. Existing Palette Studio direction is documented in PRODUCT-ARCHITECTURE.md, SECTION-CONTRACTS.md, VISUAL-FOUNDATIONS.md and VISUAL-STYLE-RESEARCH.md. Deliberate user-selected visual treatments and composition alternatives remain available; review their purpose and quality rather than removing them categorically. Keep direct operator feedback, actual browser evidence, project verification and checkpoint gates authoritative. The upstream mode selection is unchanged; during is suggested for ongoing builds, after for a separately requested audit. No global preference has been set.

No CLI or plugin installer was executed, no dependencies installed, no optional helper or MCP server enabled. Project skill files are available offline; coding agents that only discover skills at session startup may need a new session. Review optional scripts and requirements before executing them. Update only deliberately from upstream, recording the new revision and checking license notices and compatibility.
