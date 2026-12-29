# 08: Choose a target directly and reuse its layout

**What to build:** Go straight to setup or Choose background from one of three saved-layout cards.

**Blocked by:** [06 Protect the one-time 1.x data reset](06-reset.md)

**Status:** verified

- [x] Match T1–T4 with one looping carousel, side peeks, dots, swipe and 48 dp previous/next controls. Help uses Which target should I choose? and returns to the original selection.
- [x] Use one continuous illustration crop across selected panels. Keep example geometry separate from user data. Verify all three target masks and both themes.
- [x] Preselect Controls only until a successful 2.x export. Mount only Controls only, Buttons only and Controls + Buttons. Default, legacy Advanced choice screens and obsolete deep links cannot start a fourth path.
- [x] Continue respects Saved layout or Needs setup for the selected target. Verify a saved target opens P1, a fresh one opens S1 and cancellation never changes the last successful preselection.

## Verification

Compared T1–T4, the full and Mini cards and Quick Panel targets in both frozen libraries. The file matches the `aa150e0` LFS digest. The sample sunset uses one crop in illustration coordinates.

On Galaxy S25+ with QPBC Dev 1.7.5-dev (30000051), reviewed 56 [target captures](../../../docs/screenshot-reference.md) at regular text size. T1–T4 passed in Dark and Light, gesture and three-button navigation, in English, Traditional Chinese and Spanish. Extra English captures cover each alternate layout state and swipe wrap in both themes. Component tests also exercised 320, 390 and 600 dp widths. These screens have no text inputs.

All six English Dark journeys passed. Each fresh target went through S1 and exported in Good Lock order. Each saved target opened P1 and could start recalibration. In each language, switching themes with Help open kept the selection. Cancelling combined setup in both themes preserved the previous Buttons export and its layout. Checks used the isolated picker, calibration coordinates and temporary output, leaving Gallery and production data untouched.

`npm run verify` passed 835 tests in 92 suites, type checking and lint. All seven host screenshot checks passed.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)

The [Ticket 14 photo scenarios](../../../docs/screenshot-reference.md#photo-editor) cover the P1 handoff and same-target recalibration.
