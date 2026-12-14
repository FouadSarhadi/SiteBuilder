# Development log (append-only)

## 2026-12-14 — recovery and remote import
- Recovered original v23 bundle (`8232424`, tag baseline-v23), P0 local audit `b13509b`. Prior injected browser evidence: eight cases, no overflow/JS errors, fallback fonts, no persistence verification.
- Remote main import `b88a582`: 17 source/text paths, matching Git blob hashes. No original history push; native DNS blocked. No design edits.
- Readiness plan on `chore/development-readiness`, commit `480882e`. R0–R4 before further P0.

## 2026-12-14 — first readiness implementation
- Local immutable v23 copied; manifest of 50 selected file entries generated from actual bytes; original checksum unchanged. Original and P0 bundles and capture ZIP independently hashed; full historical image ZIP remains Library recovery artifact with checksum pending.
- Reconciled docs and created architectural/issue/testing guidance. Prepared strict preservation checks and active invariants separately. See verification entry for actual executed results and remote transfer scope.
