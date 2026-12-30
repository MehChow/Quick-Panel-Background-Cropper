# 05: Unify calibration draft state and target-scoped store actions

**What to build:** Consolidate the three separate calibration draft slots and 15 target-duplicated store actions into one active target-parameterized calibration draft union and unified store action interface, eliminating duplicated draft scaling logic and the bidirectional `store` ↔ `calibration` dependency.

**Blocked by:** [04 Split the storage facade into domain-scoped modules](04-split-storage-facade.md)

**Status:** completed

- [x] Store state holds a single active calibration draft union keyed by `target` (`controls` | `buttons` | `combined`) rather than three separate draft slots, while preserving all three independent saved calibrations unchanged.
- [x] Target-duplicated calibration store actions are collapsed into one unified action interface (`setScreenshot`, `setOuterRect`, `confirmOuterRect`, `setEnabledControls`, `setButtons`, `setPanel`, `acceptCalibration`) covering Controls only, Buttons only, and Controls + Buttons.
- [x] Draft creation, outer-crop rescaling, panel validation, and calibration serialization live in one cohesive calibration draft module with one shared rectangle-scaling helper and zero dead Combined error helpers.
- [x] Bidirectional coupling between `store` and `calibration` is eliminated and enforced by ESLint boundary rules and tests.
- [x] Disabled Control rectangles are still preserved alongside `enabledPanels` on save, validation still excludes disabled Controls, and abandoning recalibration still restores the prior saved preset without mutating persisted storage.
- [x] All store transition, atomic panel commit, control selection, combined preset, and compatibility tests pass, referencing documentation is updated, and `npm run verify` passes.

## Verification

For [#91](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/91), `npm run verify` passed 1,157 tests across 95 suites (0 ESLint errors or warnings, TypeScript clean, 169 Markdown files checked, `git diff --check` clean), including unified calibration draft unit tests (`__tests__/calibration-draft.test.ts`), expanded ESLint boundary assertions enforcing the one-way `calibration -> store -> model` seam (`__tests__/eslint-boundaries.test.ts`), atomic panel writes, control selection disabled-panel persistence, combined preset conversion, and compatibility codecs. All 25 host screenshot checks (`npm run screenshots:test`) passed, verifying capture hook seeding on both existing controllers and runtime draft setup compatibility.

A clean Android production export (`npx expo export --platform android --source-maps`) confirmed all five dev routes, `src/dev`, `screenshots/runtime`, and `screenshots/transformer` remain absent from both the Hermes bundle and source map (0 forbidden hits across 2 exported bundle/map artifacts).

On the paired Samsung Galaxy S25+ running QPBC Dev (Dark theme, `en`), all six fresh and saved target journeys passed end-to-end: `controls-journey-new` (56 taps), `controls-journey-saved` (18 taps), `buttons-journey-new` (83 taps), `buttons-journey-saved` (18 taps), `combined-journey-new` (101 taps), and `combined-journey-saved` (18 taps), covering draft creation, selection, grid, alignment, save, recalibration abandon without mutating storage, and sequential export. Light theme, Traditional Chinese, and Spanish were verified on the host; real Gallery writes and QuickStar visual integration remain outside automated fixture scope.

[Specification](../spec.md) · [Ticket index](../README.md)
