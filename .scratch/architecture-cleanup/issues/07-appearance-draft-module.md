# 07: Deepen appearance draft transitions and clean up Customize hooks

**What to build:** Separate the pure transactional Button appearance draft state machine from Reanimated and picker bindings behind a thin React adapter, fold the single-caller Customize actions wrapper into the screen hook, and replace raw store mutation with an explicit store action.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md), [03 Consolidate Result ownership, break the preview cycle and enforce feature seams](03-result-ownership-seams.md)

**Status:** ready-for-agent

- [ ] A pure appearance-draft module (zero React, Reanimated, or i18n runtime imports) owns Quick vs Parts tab state, Icon-mode hidden label preservation, HSV zero-brightness hue/saturation preservation, Match opacity pending/undo snapshots, Restore defaults undo snapshots, and HEX normalization/validation.
- [ ] Direct unit tests verify all appearance-draft state transitions and undo invariants across the pure module interface without mounting a UI renderer.
- [ ] The appearance draft React hook remains a thin adapter synchronizing the pure draft state with Reanimated shared values and the imperative color picker reference, preserving live drag performance, full-preview/HEX round-trip state retention, and capture transformer state seeding.
- [ ] The 15-line `useCustomizeActions` pass-through is folded into `useCustomizeScreen`, and dismissing an import error calls an explicit store action instead of raw `setState`.
- [ ] Existing appearance sheet, picker lifecycle, preview stage, and Customize screen tests pass alongside `npm run screenshots:test` and `npm run verify`, with referencing documentation updated.

[Specification](../spec.md) · [Ticket index](../README.md)
