# 06: Unify the Advanced calibration screen controller and phase sequence

**What to build:** Collapse the parallel single-family and Combined calibration screen hooks, step helpers, and screen wrappers into one target-parameterized calibration controller that drives the shared calibration flow for Controls only, Buttons only, and Controls + Buttons.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md), [05 Unify calibration draft state and target-scoped store actions](05-calibration-store-draft.md)

**Status:** ready-for-agent

- [ ] One target-parameterized calibration controller replaces the duplicated single-family and Combined calibration screen hooks, owning phase navigation, grid dimensions (1–8 clamping), `leavingDraft` exit stability, setup lifecycle, active/review validation, and the panel commit gate across all three targets.
- [ ] Step and phase ordering derive from one unified step-sequence module covering six steps for single-family targets and seven steps for Controls + Buttons, retiring redundant Combined step wrapper functions.
- [ ] Active-panel worklet drafts, snap sensitivity, haptics, stale-token commit rejection, blocking validation on overlap/out-of-bounds, and one-tap named panel repair from Review behave identically across all three targets.
- [ ] The capture transformer's `phase` and `grid` state-seeding entries are updated to target the unified controller, and `npm run screenshots:test` passes with zero unmatched hook warnings.
- [ ] Existing calibration setup, panel selection, grid, alignment/review, gesture, and commit-gate tests pass against the unified controller, documentation is updated, and `npm run verify` passes.

[Specification](../spec.md) · [Ticket index](../README.md)
