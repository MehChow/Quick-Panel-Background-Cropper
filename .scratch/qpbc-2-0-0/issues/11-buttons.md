# 11: Search, add and order individual Buttons

**What to build:** Build an ordered Button list including custom labels and icons on either Button target.

**Blocked by:** [09 Guide screenshot import and the outer crop](09-setup.md)

**Status:** verified

- [x] Cover Q1, Q1b and Q2–Q5. Search localized and canonical names, select and deselect via rows or chips, and retain stable IDs and selection order. No drag reordering.
- [x] Use separate built-in and custom cues, checked selected rows, wrapping chips with nonoverlapping hit areas, and a bounded scrolling catalog. Keep Peek and actions reachable with the keyboard.
- [x] Check empty selection, duplicate handling and a custom label with both preset and generic icon catalogs. Choose Music for Shazam and verify the five-chip example. Dismissing the picker preserves the search and selections.
- [x] Require at least one Button. In Controls + Buttons also require a Control. Test Back to selection, Peek on the exact confirmed crop, and order through alignment and export.

Verified on `ticket/11-buttons` (integrated into `ui/revamp`): `npm run verify`, `npm run screenshots:test`, 162 S25+ captures across Dark/Light, Gesture/Three-Button navigation and `en`/`zh`/`es`, plus all 6 end-to-end journeys (including Shazam/Music custom icon flow, Q5 cancellation preserving search and selections, five-chip Q1b order, exact-crop Peek, alignment and export order). See [S25+ verification record](../../../docs/screenshot-reference.md#ticket-11).

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
