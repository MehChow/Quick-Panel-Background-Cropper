# 09: Guide screenshot import and the outer crop

**What to build:** Start the right calibration sequence, retry a bad screenshot and leave safely.

**Blocked by:** [08 Choose a target directly and reuse its layout](08-targets.md)

**Status:** completed · [GitHub #72](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/72) · [Device record](../../../docs/screenshot-reference.md#ticket-09)

### Original acceptance criteria

- Build a single step list per target. Include six consecutive steps for single-family targets and seven for Controls + Buttons. The header retains the target, aligned Back, optional Help and progress through errors and overlays.
- Cover S1–S5 with Choose from album, busy and retry states, crop tutorial, re-import and cancellation. Reject duplicate and stale completions. Retain the previous valid screenshot until a replacement succeeds.
- Preserve full screenshot coordinates as the crop moves or resizes. Validate bounds and commit gestures before progression. Reuse the one confirmed crop downstream.
- Distinguish footer Back from exit. Exercise hardware Back and top-left Back, the existing leave guard, R8 Stay and Leave calibration, and recalibration abandonment without overwriting any saved layout.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
