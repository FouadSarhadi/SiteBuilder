# Material maps — preserved v23 source

These named UTF-8 .uri files contain the original PNG data URLs exactly, without trailing newlines. The assembler inlines each URI at its original classic-script string position. This keeps the standalone output independent of extra image requests and removes encoded assets from ordinary code reads. Do not convert/recompress these maps during mechanical migration; canvas uses their encoded geometry and color channels. Named binary asset conversion can be considered separately after preservation/visual verification.

| File | Dimensions | Consumer |
|---|---|---|
| signal-classic.uri | 860 × 680 | signalImage / renderSignal |
| chair-study.uri | 520 × 440 | v10Load('chair') |
| studio-study.uri | 520 × 440 | v10Load('studio') |
| v11-process.uri | 640 × 440 | v11Image / v11Draw |
| process-01.uri through process-04.uri | 460 × 360 each | V13_SOURCES in original array order; v13Paint / v13DrawStage |
| diffraction.uri | 860 × 680 | v22 hero variant, diffractionSrc |

Do not read these payloads into agent context unless debugging a specific asset. Use programmatic metadata/checks and browser screenshots.
