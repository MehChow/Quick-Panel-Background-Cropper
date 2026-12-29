# 05: Unify calibration draft state and target-scoped store actions

**What to build:** Consolidate the three separate calibration draft slots and 15 target-duplicated store actions into one active target-parameterized calibration draft union and unified store action interface, eliminating duplicated draft scaling logic and the bidirectional `store` ↔ `calibration` dependency.

**Blocked by:** [04 Split the storage facade into domain-scoped modules](04-split-storage-facade.md)

**Status:** ready-for-agent

- [ ] Store state holds a single active calibration draft union keyed by `target` (`controls` | `buttons` | `combined`) rather than three separate draft slots, while preserving all three independent saved calibrations unchanged.
- [ ] Target-duplicated calibration store actions are collapsed into one unified action interface (`setScreenshot`, `setOuterRect`, `confirmOuterRect`, `setEnabledControls`, `setButtons`, `setPanel`, `acceptCalibration`) covering Controls only, Buttons only, and Controls + Buttons.
- [ ] Draft creation, outer-crop rescaling, panel validation, and calibration serialization live in one cohesive calibration draft module with one shared rectangle-scaling helper and zero dead Combined error helpers.
- [ ] Bidirectional coupling between `store` and `calibration` is eliminated and enforced by ESLint boundary rules and tests.
- [ ] Disabled Control rectangles are still preserved alongside `enabledPanels` on save, validation still excludes disabled Controls, and abandoning recalibration still restores the prior saved preset without mutating persisted storage.
- [ ] All store transition, atomic panel commit, control selection, combined preset, and compatibility tests pass, referencing documentation is updated, and `npm run verify` passes.

[Specification](../spec.md) · [Ticket index](../README.md)
