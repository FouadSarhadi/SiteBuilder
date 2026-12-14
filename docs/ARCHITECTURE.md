# Architecture — current v23 and future direction

## Current implementation (source inventory)
`index.html` is a standalone HTML document with inline CSS/JS and embedded assets, not a framework app. PRESETS contains 96 five-color palette definitions; `readState`/`persist` manage preferences; `tokens`/`pairs` derive functional color roles and contrast; `refresh`/`select`/`setTheme`/`setMode`/`setLanguage` propagate state. Bilingual content uses data-t and en/fa dictionaries. Locale and direction are distinct from palette/theme. No production backend; form and portfolio content are demo.

The source is layered across iterative wrappers; preserve ordering and behavior before extracting. `renderSignal`, `v10Draw`/`v10Load`, `v11Draw`, `v13Paint`/`v13DrawStage` render artwork; v12 service selection, v13 case/comparison, v14 identity/tone/board, v22 hero and v23 typography/presence extend earlier behavior. Source selectors and persistence keys are enumerated in INVENTORY.md; verify against actual source before refactors. Storage keys must not be renamed without migration. Google Fonts Vazirmatn and Amiri plus system stacks; font verification outstanding.

## Experience boundaries
Agency visitor: header, home, services, work, studio, approach, pricing, insights, contact, footer. Studio operator: palette library and custom editor, identity, type/theme/presence, comparison, export/presentation. These layers share tokens and preview state, but their navigation and goals differ. Palette = source colors + roles; identity = palette/type/material/component treatments; composition = layout and hierarchy. Keep these independently configurable.

## Proposed later extraction (not implemented)
`src/core`, `src/tokens`, `src/components`, `src/sections`, `src/artwork`, `src/studio`, `src/locales`, `src/presets`; docs/wireframes and tests separate, standalone HTML distribution retained. Incremental extraction only after architecture review and tests. No framework or build-tool migration during readiness. P1–P3 determine structure; P4–P7 establish system and implement. Archives and references never serve as mutable production source.
