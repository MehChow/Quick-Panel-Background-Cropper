# 10: Select Controls and inspect the outer area

**What to build:** Choose the Controls present in the screenshot and inspect the crop without disturbing selection.

**Blocked by:** [09 Guide screenshot import and the outer crop](09-setup.md)

**Status:** verified

- [x] Show S6 for Controls only and Controls + Buttons, with four labeled toggles. Require one or more. Buttons only skips this step. Disabled Control rectangles survive but do not validate or export.
- [x] Compare S7 with S4. Peek includes the exact crop and green outline, no handles or guessed annotations. Keep the background and current switches in place.
- [x] Dismiss by tapping anywhere or using Back, with the selection unchanged. Confirm the next step is Grid or Select Buttons as appropriate.

## Verification

Compared S4, S6 and S7, both Foundation and Components libraries, and the legacy gallery through read-only OpenPencil MCP. The frozen file still matches the `aa150e0` SHA-256 digest.

The [device record](../../../docs/screenshot-reference.md#ticket-10) covers both schemes and navigation modes in all three languages. All six fresh and saved journeys passed. With Volume off, the Control targets skipped Volume during alignment and export. Image taps, outside taps and Android Back closed Peek without changing enabled IDs or crop coordinates.

The [selection tests](../../../__tests__/control-selection.test.ts) cover disabled rectangles, saved siblings and validation after re-enabling. Full verification passed with 902 tests in 95 suites and 10 separate screenshot harness tests.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
