# 13: Align, validate and save all three layouts

**What to build:** Align one panel at a time, repair invalid geometry and reuse the confirmed layout.

**Blocked by:** [10 Select Controls and inspect the outer area](10-controls.md), [11 Search, add and order individual Buttons](11-buttons.md), [12 Set both required grid dimensions](12-grid.md)

**Status:** completed

- [x] Match R1, R1b and R2–R7. Show the active handles, fixed labeled orange boxes and separate panel counter. Confirm the nine-panel example in guided order, including Shazam's two-row span.
- [x] Preserve UI-thread gesture drafts, cancellation, haptics, global Low/Balanced/Strong, edge snapping and directional interior gaps. Never write each frame to React or storage. Block Next during a pending commit and reject stale tokens.
- [x] Allow transient overlap during movement. Prevent invalid progression with a named conflict, dashed outline and alert cue. Review checks all selected panels for bounds and overlap, supports the named Fix action and returns to the saved draft.
- [x] Save only a valid complete layout. Test independent grids and rectangles, disabled Controls, single-family counters and Controls + Buttons ordering. Reopen through P1 and abandon recalibration without changing the prior save.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)

The [Ticket 14 photo scenarios](../../../docs/screenshot-reference.md#photo-editor) cover the P1 handoff and same-target recalibration.
