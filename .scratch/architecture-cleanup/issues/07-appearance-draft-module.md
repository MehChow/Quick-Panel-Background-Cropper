# 07: Deepen appearance draft transitions and clean up Customize hooks

**What to build:** Separate the pure transactional Button appearance draft state machine from Reanimated and picker bindings behind a thin React adapter, fold the single-caller Customize actions wrapper into the screen hook, and replace raw store mutation with an explicit store action.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md), [03 Consolidate Result ownership, break the preview cycle and enforce feature seams](03-result-ownership-seams.md)

**Status:** completed

- [x] A pure appearance-draft module (zero React, Reanimated, or i18n runtime imports) owns Quick vs Parts tab state, Icon-mode hidden label preservation, HSV zero-brightness hue/saturation preservation, Match opacity pending/undo snapshots, Restore defaults undo snapshots, and HEX normalization/validation.
- [x] Direct unit tests verify all appearance-draft state transitions and undo invariants across the pure module interface without mounting a UI renderer.
- [x] The appearance draft React hook remains a thin adapter synchronizing the pure draft state with Reanimated shared values and the imperative color picker reference, preserving live drag performance, full-preview/HEX round-trip state retention, and capture transformer state seeding.
- [x] The 15-line `useCustomizeActions` pass-through is folded into `useCustomizeScreen`, and dismissing an import error calls an explicit store action instead of raw `setState`.
- [x] Existing appearance sheet, picker lifecycle, preview stage, and Customize screen tests pass alongside `npm run screenshots:test` and `npm run verify`, with referencing documentation updated.

## Verification

For [#93](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/93), `npm run verify` passed 1,211 tests across 96 suites (0 ESLint errors or warnings, TypeScript clean, 169 Markdown files checked, `git diff --check` clean), covering the pure Node unit suite (`__tests__/appearance-draft.test.ts`), appearance sheet, picker lifecycle, preview stage, Customize screen/cache/import lifecycle, store transitions (`clearImportError`), and ESLint boundary enforcement forbidding React, React Native, Reanimated, picker, and i18n runtime imports in `customize/appearance-draft.ts`. All 25 host screenshot checks (`npm run screenshots:test`) passed with zero unmatched hook seeds on `useButtonAppearanceDraft`.

A clean Android production export (`npx expo export --platform android --source-maps`) confirmed all five dev routes, `src/dev`, `screenshots/runtime`, `screenshots/transformer`, and retired `useCustomizeActions` are absent from both the Hermes bundle and source map (0 forbidden hits across 2 exported artifacts), while `appearance-draft`, `useButtonAppearanceDraft`, `useCustomizeScreen`, and `clearImportError` remain present.

On the paired Samsung Galaxy S25+ running QPBC Dev (Dark theme, `en`), 12 targeted Appearance and Customize captures (`buttons-replacement-failed`, `buttons-appearance-mixed`, `buttons-appearance-pending`, `buttons-appearance-matched`, `buttons-appearance-restored`, `buttons-appearance-restored-part`, `buttons-appearance-parts-icon`, `buttons-appearance-parts-label`, `buttons-appearance-invalid`, `buttons-appearance-overall`, `buttons-appearance-zero-brightness`, `buttons-appearance-icon-quick`) validated cleanly (`12 verified`, zero unapplied hook seeds, `0 differences for review`) with visual inspection confirming Match opacity Undo, Parts Restore defaults Undo, invalid HEX error state, Icon-mode Quick state, and photo replacement error dialog. Both `buttons-journey-new` (83 taps) and `buttons-journey-saved` (18 taps) passed end-to-end. Light theme, Traditional Chinese, and Spanish were verified on the host; real Gallery writes and QuickStar visual integration remain outside automated fixture scope.

[Specification](../spec.md) · [Ticket index](../README.md)
