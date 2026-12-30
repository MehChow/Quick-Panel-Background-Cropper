# 04: Split the storage facade into domain-scoped modules

**What to build:** Replace the wide multi-domain storage facade with narrow, cohesive domain storage modules over the private persistence implementation, move release announcement ownership out of storage, and preserve the lazy 1.x → 2.x startup reset contract and every persisted key unchanged.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md)

**Status:** completed

- [x] Public storage access is split into cohesive domain modules (startup reset boundary/diagnostics, calibration and last-exported target persistence, editor/interaction preferences, and launch announcement/Play update preferences), while persistence internals remain ESLint-sealed.
- [x] The active release announcement identifier lives in the release module rather than storage, and Play update preference hooks receive or derive announcement acknowledgement cleanly without hardcoding release metadata inside storage.
- [x] Unused re-exports (language helpers) and unused hooks (`useHasSeenHelp`, if unreferenced outside its own test) are pruned without breaking `markHelpSeen` or compatibility storage behavior.
- [x] Lazy MMKV initialization and all ADR 0001 startup reset guarantees remain intact: zero reads or writes against legacy `quick-panel` before Continue consent, idempotent retry on failure, and zero changes to `quick-panel-v2` keys or codecs.
- [x] The capture transformer isolates every split storage module that touches MMKV against in-memory storage, verified by `npm run screenshots:test`.
- [x] Existing persistence, startup reset, and compatibility tests pass against the domain interfaces, documentation is updated, and `npm run verify` passes.

## Verification

For [#90](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/90), `npm run verify` passed 1,130 tests across 96 suites (0 ESLint errors or warnings, TypeScript clean, 169 Markdown files checked), including expanded ESLint boundary cases sealing `store/persistence` and keeping storage modules independent of release metadata and feature workflows, lazy MMKV instantiation checks, compatibility codecs, and ADR 0001 startup reset tests. All 25 host screenshot checks (`npm run screenshots:test`) passed, verifying in-memory MMKV isolation across `preferences-storage.ts`, `launch-storage.ts`, and `storage-instance.ts`, and `npm run screenshots:inventory` retained 289 scenarios and 6 journeys.

A clean Android production export (`npx expo export --platform android --source-maps`) confirmed all four domain storage modules and `ReleaseAnnouncementContent.ts` are bundled while all five dev routes, `src/dev`, `screenshots/runtime`, `screenshots/transformer`, and the removed `store/storage.ts` facade remain absent from both the Hermes bundle and source map.

QPBC Dev validated six targeted Dark / English states (`home`, `target-controls-saved`, `target-buttons-saved`, `controls-snap-strong`, `buttons-image-32`, `combined-positioned`; 6/6 verified, 0 differences for review) proving capture MMKV isolation and domain storage reads on device. Light theme, Traditional Chinese, and Spanish were covered on the host; real Play in-app update flows, real Gallery writes, and live 1.x → 2.x Play Store upgrades remain outside automated fixture scope.

[Specification](../spec.md) · [Ticket index](../README.md)
