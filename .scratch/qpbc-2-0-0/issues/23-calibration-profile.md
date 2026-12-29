# 23: Profile calibration after functional parity

**What to build:** Identify measurable calibration delays and decide if a follow-up optimization is worthwhile. This investigation does not block the release unless it reveals a regression.

**Blocked by:** [13 Align, validate and save all three layouts](13-align.md)

**Status:** completed

[Device measurements, replay sequence and verification](../calibration-profile.md)

- [x] Repeat the same baseline scenario with the same Samsung phone, build type, image, panel count and gesture sequence. Include a one-cell grid, dense 8 × 8, mixed spans, edge drags, resizes and rapid Next.
- [x] Record repeatable UI/JS frame timing, dropped frames, render or subscription counts, memory and release-to-commit latency. Separate import time from alignment. Compare the same run conditions and record uncertainty.
- [x] Check repeated canvas measurement, unnecessary subscriptions, redraws of completed boxes, snap calculations and haptic frequency. Preserve worklet drafts, snap accuracy, atomic commits and stale-token protection.
- [x] Report evidence and either a focused follow-up with a measurable target and regression test, or a reason to keep the existing implementation. Do not bundle a rewrite.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
