# 06: Unify the Advanced calibration screen controller and phase sequence

**What to build:** Collapse the parallel single-family and Combined calibration screen hooks, step helpers, and screen wrappers into one target-parameterized calibration controller that drives the shared calibration flow for Controls only, Buttons only, and Controls + Buttons.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md), [05 Unify calibration draft state and target-scoped store actions](05-calibration-store-draft.md)

**Status:** completed

- [x] One target-parameterized calibration controller replaces the duplicated single-family and Combined calibration screen hooks, owning phase navigation, grid dimensions (1–8 clamping), `leavingDraft` exit stability, setup lifecycle, active/review validation, and the panel commit gate across all three targets.
- [x] Step and phase ordering derive from one unified step-sequence module covering six steps for single-family targets and seven steps for Controls + Buttons, retiring redundant Combined step wrapper functions.
- [x] Active-panel worklet drafts, snap sensitivity, haptics, stale-token commit rejection, blocking validation on overlap/out-of-bounds, and one-tap named panel repair from Review behave identically across all three targets.
- [x] The capture transformer's `phase` and `grid` state-seeding entries are updated to target the unified controller, and `npm run screenshots:test` passes with zero unmatched hook warnings.
- [x] Existing calibration setup, panel selection, grid, alignment/review, gesture, and commit-gate tests pass against the unified controller, documentation is updated, and `npm run verify` passes.

## Verification

For [#92](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/92), `npm run verify` passed 1,162 tests across 95 suites (0 ESLint errors or warnings, TypeScript clean, 169 Markdown files checked, `git diff --check` clean), covering the unified `useAdvancedCalibrationScreen` controller, unified `advanced-steps.ts` six/seven-step sequence and phase helpers, `leavingDraft`/`leavingPhase` exit stability across all three targets, setup lifecycle, panel selection, grid clamping, alignment/review validation, gesture commit gating, and ESLint boundaries. All 25 host screenshot checks (`npm run screenshots:test`) passed with zero unmatched hook warnings after updating `screenshots/transformer.cjs`, `screenshots/checks.cjs`, and `screenshots/runner/inventory.cjs` to target `useAdvancedCalibrationScreen` and `AdvancedCalibrationScreen`.

A clean Android production export (`npx expo export --platform android --source-maps`) confirmed all five dev routes, `src/dev`, `screenshots/runtime`, `screenshots/transformer`, and retired Combined controller/screen/step symbols are absent from both the Hermes bundle and source map (0 forbidden hits across 2 exported artifacts), while the unified `advanced-calibration`, `useAdvancedCalibrationScreen`, and `CalibrationFlow` symbols remain present.

On the paired Samsung Galaxy S25+ running QPBC Dev (Dark theme, `en`), all six fresh and saved target journeys passed end-to-end (`controls-journey-new` 56 taps, `controls-journey-saved` 18 taps, `buttons-journey-new` 83 taps, `buttons-journey-saved` 18 taps, `combined-journey-new` 101 taps, `combined-journey-saved` 18 taps), and 10 targeted calibration captures across all three targets (`controls-grid`, `controls-review`, `buttons-grid`, `buttons-review`, `combined-controls`, `combined-buttons`, `combined-grid`, `combined-review`, `combined-bounds-error`, `combined-overlap`) validated cleanly (`10 verified`, zero unapplied hook seeds, zero differences for review). Light theme, Traditional Chinese, and Spanish were verified on the host; real Gallery writes and QuickStar visual integration remain outside automated fixture scope.

[Specification](../spec.md) · [Ticket index](../README.md)
