# 18: Match opacity and undo draft resets

**What to build:** Let users unify mixed values or restore defaults without accidentally committing the change.

**Blocked by:** [17 Edit and confirm per-part appearance](17-appearance.md)

**Status:** Completed · [Device verification](../../../docs/screenshot-reference.md#ticket-18)

- [x] Cover D7, D7b and D7c. Show Custom in Parts and both presets unselected when colors differ from presets. Preserve 82%, 100%, 95% on opening Match opacity and returning without a change.
- [x] Initialize the pending thumb from Icon. The first real adjustment sets all visible parts together. Undo after setting 70% restores only the previous individual values.
- [x] Restore defaults immediately updates all visible parts in Quick or only the selected part in Parts. Show inline Undo and restore the exact draft without a review dialog. No E3 or E3b.
- [x] Preserve hidden label values, other colors, position, image intensity and transform. Validate Confirm persists, Back/Cancel discard, and the localized Undo action remains reachable at narrow widths.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
