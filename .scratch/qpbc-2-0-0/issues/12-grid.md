# 12: Set both required grid dimensions

**What to build:** Adjust columns and rows together with independent steppers and judge the grid against the screenshot.

**Blocked by:** [09 Guide screenshot import and the outer crop](09-setup.md)

**Status:** verified

- [x] Implement Q6–Q7 on the confirmed crop. Each count is required and limited independently to integer 1–8. At 4 × 8 only Rows + is disabled. Test 1 × 1, 1 × 8, 8 × 1 and 8 × 8.
- [x] Render 21 interior dots at 4 × 8. Keep outer snap edges coincident with the crop. How to set the grid uses the same geometry and returns to unchanged counts.
- [x] Use the frozen 48 dp stepper targets and display values and disabled states at both limits. Returning from alignment restores the draft. Saving one target never changes another target's counts.

Verified on `ticket/12-grid` (integrated into `ui/revamp`): `npm run verify`, `npm run screenshots:test`, 162 S25+ captures across Dark/Light, Gesture/Three-Button navigation and `en`/`zh`/`es`, plus all 6 end-to-end journeys (including Q7 Help/Back preservation, grid stepping, alignment round-trip Back restoration, and Good Lock export order). See [S25+ verification record](../../../docs/screenshot-reference.md#ticket-12).

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
