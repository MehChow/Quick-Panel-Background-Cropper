# 20: Inspect ordered PNGs and open Good Lock

**What to build:** Read the order of exported tiles, reach the final row and apply files manually when needed.

**Blocked by:** [19 Report progress and recover from export failures](19-export.md)

**Status:** completed · [GitHub #83](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/83) · [Device record](../../../docs/screenshot-reference.md#ticket-20)

### Original acceptance criteria

- Match X1–X2. Use one continuous number sequence, panel-only labels, rounded image tiles, bottom scroll fade and equal-height 56 dp actions. Check one tile, an odd count and a long list.
- Verify filenames, order badges and Gallery contents for all targets. Enabled Button box, Media player, Brightness and Volume come before Buttons in selection order. Ignore disabled Controls.
- Open Good Lock, handle unavailable or cancelled handoff, and offer Close, Galaxy Store and localized manual Gallery guidance. Preserve the result while external apps open. Prevent duplicate launches.
- Back home releases only Result-owned captures. Gallery copies survive. A successful export alone preselects the target on return and next launch.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
