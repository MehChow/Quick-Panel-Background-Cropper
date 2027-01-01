# Production manual acceptance

Use current [product behavior](product-behavior.md) and
[architecture](architecture.md), not an old release's checklist. Record results
for the exact APK/AAB and package tested. Do not treat blank items as passes.

## Test record

- Version / versionCode / commit:
- Artifact SHA-256 / Play track:
- Package (production, .dev or .apk):
- Device / Android / One UI / QuickStar versions:
- Tester / date / result / remaining issues:

## Upgrade and startup

- [ ] On the [first 1.x to 2.x upgrade](../.scratch/qpbc-2-0-0/spec.md#first-launch-and-updates),
  verify automatic cleanup before the single **What’s new** dialog. Interrupt
  cleanup and relaunch. Check that Gallery files survive. Close before
  dismissal and confirm only the notice repeats. Acknowledge and relaunch.
- [ ] Check the same notice on a clean 2.0 install. With later highlights,
  only an unacknowledged direct 1.x upgrade includes the note. Check storage
  recovery separately with **Try again** and **Exit**.
- [ ] On a subsequent 2.x update, preserve saved layouts, custom Buttons,
  last successful choices, help state, intensity and appearance. No reset
  prompt or forced recalibration.
- [ ] Active announcement appears once and acknowledgement survives relaunch.
- [ ] Record the [Play update](dev-release-flow.md#internal-test-procedure)
  builds and result. Verify a queued announcement suppresses Update complete.
  Test the completion-only fallback separately and check for repeats.
- [ ] Clean install opens normally and resolves English, Traditional Chinese
  and Spanish device locales; unsupported locales fall back to English.

## Three targets

Run Controls only, Buttons only and Controls + Buttons through Result and
QuickStar. Check six consecutive steps for either single family and seven
for Controls + Buttons. Repeat entry with a saved layout for each target.

- [ ] Start on Controls only, loop both ways by side card tap, swipe and chevron, check
  dots, side cards and status, and dismiss Help back to each target.
- [ ] Tap the outgoing card to reverse a slide. Tap the incoming card again
  and check that the slide finishes without restarting. Tapping the centered
  card should leave the screen unchanged. A short drag on a side card
  should return to the current selection.
- [ ] Drag slowly, release short, flick and reverse mid-slide. Verify the
  incoming card grows smoothly and its title, status and dot change together
  at rest. Check immediate selection with reduced motion.
- [ ] Continue opens setup for a fresh target and Choose background for a
  saved one. Verify only successful export changes preselection after relaunch.
- [ ] Open the retired `/calibration` link. Verify `/select-mode` shows exactly three targets.
- [ ] On the minified candidate, verify [development screens](screen-inventory.md#additional-states) are absent from the route graph and bundle.
- [ ] Controls: disable missing panels; edit only enabled panels in guided order.
- [ ] Buttons: search localized/canonical labels, choose built-in and custom
  labels, use both preset and generic icon tabs, and preserve selection order.
- [ ] In [Q1–Q5](../design/ui-revamp-progress.md#button-selection), open
  Peek beside search. Check that only selected rows have checkmarks and
  that removing a chip preserves the order of the remaining Buttons.
  Check the empty, duplicate and custom Button paths with the keyboard open.
- [ ] Combined: require a Control and Button, edit Controls then Buttons, and
  maintain one continuous background across both families.
- [ ] Each path retains independent calibration and Advanced grid counts.
- [ ] Reimport/recalibrate, back navigation and leave confirmation work.
  Cancel a replacement and try a failing one. Verify the original crop remains
  editable, then replace it successfully. Move the box and resize each edge
  and corner. Try Next during a drag and just after release. Return from selection
  using footer Back and check the exact bounds. Close S5 with Android Back.
  From selection, try header and Android Back, Stay, then Leave calibration.
  Reopen each saved target and verify all three layouts are unchanged.
- [ ] In [both themes](../design/ui-revamp-progress.md#calibration-target),
  follow each target from mode selection through review and recalibration.
  Verify the name above the counter, including during panel alignment.
  Check forward and backward motion, rapid reversals and reduced motion.
  The bar stays put on entry and between panels within Alignment.
- [ ] In both revamp themes, check that only selected panels show the sunset
  on center and side cards. Open Help and compare its backdrop with T1.
- [ ] Check the top-left Back arrow from import through layout review.
- [ ] In both Control targets, turn all four switches off. Verify one error
  note and disabled Next. Enable just one and advance to Grid or Select
  Buttons. Return with footer Back, then re-enable a previous Control
  and check its rectangle. Buttons only must skip S6.
- [ ] Check that the S6 Controls section sits midway between header and
  footer. Tap **Peek** and verify that the full section stays in place behind S7.
- [ ] Check that S7 shows only S4’s selected area and green outline.
  Verify that both bottom panels are fully visible. Tap the image, tap outside it and try Android Back
  on separate visits. Each should return to S6 with selections intact.
- [ ] On import, check that the screenshot stays at full
  brightness and the disabled button shows a spinner while loading. Verify
  that a failed import replaces the instructions with the error and retry
  guidance. In the revamp, **Choose from album** should work again without moving.

## Calibration and gestures

- [ ] In [Get the best crop](../design/ui-revamp-progress.md#outer-area-tutorial)
  (S5), verify the green box fits exactly and the dashed red box clips the panels.

- [ ] In both themes, check the [title gap](styling.md#shared-layout)
  at each step. Verify that keyboard and overlap states leave actions reachable.

- [ ] Grid axes accept 1 through 8, including single-row/column layouts.
      For the [Q6 design](../design/ui-revamp-progress.md#snapping-grid),
      match the crop to S7 and check that Q6 and Q7 both show `1 - 8`.
      Check Q7’s numbered guides against Wi-Fi in columns 1 and 2 and
      the Button box in rows 2 and 3.
      Check that each circular control responds across its full 48 × 48 dp target
      and that only Rows + is disabled at 4 columns and 8 rows.
- [ ] In [Step 6](../design/ui-revamp-progress.md#panel-alignment), select
      the four S6 Controls and five Q1b Buttons, including custom Shazam.
      Verify zero, one and eight confirmed
      orange boxes at panels 1, 2 and 9. Check that outer handle centers
      land on the green boundary. Start with Wi-Fi over Button box. Check
      that only Next reveals the overlap and blocks advance. The warning replaces
      the instruction without moving the preview, count or slider. Resize into a
      smaller overlap, verify the warning clears, tap Next again, then fix it. Earlier
      boxes must stay visible. Check the slider thumb and label at all three stops.
- [ ] Advance to [R5](../design/ui-revamp-progress.md#layout-review).
      Check that the same crop shows nine orange boxes with no handles or
      green status card.
- [ ] Open Step 7 Help. Check that Aligned shows two centered rows of dots
      and Too high shows the middle box crossing the upper dots. Tap
      **Got it** and verify that the layout is unchanged. Tap **Back** below
      the layout to return to alignment.
- [ ] Low/Balanced/Strong snapping and haptics work at different canvas sizes.
- [ ] Move/resize stays within the outer area; completed boxes stay fixed.
- [ ] Drag a completed box, then revisit it with Back. It should move only
      once active, starting at its last committed position.
- [ ] Overlap may occur during editing but blocks Next/save as appropriate.
- [ ] Rapid move/resize followed by Next cannot lose or misapply the final box.
- [ ] Back/Next and gesture cancellation cannot commit to the wrong panel.

## Images and appearance

- [ ] Check the [panel illustrations](../design/ui-revamp-progress.md#panel-grid)
  at compact and large sizes. Compare the three 4×1 pills and count eight
  evenly spaced circles in the double-height box. On all three targets,
  check that the outer circles have even clearance as each card moves
  from the center to the side. Check calibrated previews separately
  against the imported screenshot.

- [ ] Open P1 for each saved target. Check Choose image, then compare the
  photo tile during F1 and F2. Recalibrate must reopen the same target.
- [ ] Reposition a high-contrast photo. Open A8 and dismiss it. Cancel a
  replacement, fail the next one, choose Keep current and inspect the crop.
  Repeat with Try another and confirm that only success resets the fit.
- [ ] For [Customize 3](../design/ui-revamp-progress.md#customize-3),
  repeat these checks in Dark theme and Light theme.
  Check Controls only skips Button tools. Adjust image intensity
  and verify that icons and labels stay in place. Check that B6’s longest
  label fits on one line without touching the circle. Switch Together and
  Apart on a mixed grid. Reset padding and check both position values survive.
  Compare long labels at maximum padding in preview and exported PNGs.
- [ ] Check that Change photo and Reset fit are distinguishable from the
  background and that Export PNGs remains the most prominent action.
  Check that the gap between the two secondary actions matches the
  space above Export PNGs on all three targets.
- [ ] Check that Position and Appearance stand out from the background.
  Verify that the theme highlight follows the selected mode, arrangement
  and preset. Check that the same identifier draft gives identical PNGs
  in both themes. In the mixed example D7, neither preset should look selected.
- [ ] Select Both, Icon and None in turn. Check that the Identifiers tab
  icon matches the selected symbol before and after returning to Image.
  Verify that changing image intensity leaves the selected mode intact.
- [ ] Switch tabs in Buttons only and Controls + Buttons. Check the preview,
  tabs and export action stay fixed. Try Position, cancel a change, then
  confirm one. Repeat at regular text size in all three languages.
- [ ] Reopen a saved color such as `#13767F`. Switch between Quick and Parts,
  hide only the circle, try invalid HEX and return from Full preview.
  Check Cancel leaves saved values intact and Confirm updates every Button.

- [ ] Small, large, rotated/mirrored and transparent inputs render correctly;
  large images use silent working-source preparation in every path.
- [ ] Cancel, failure, rapid repeated import and navigation preserve the prior
  selection and do not install a stale result.
- [ ] Pan/pinch and pointer lift preserve image position without blank areas.
- [ ] Both/Icon/None and horizontal/vertical position behave for square, long
  and multi-cell Buttons. None disables irrelevant appearance controls.
- [ ] Buttons-only and Combined share identifiers but keep separate intensity.
- [ ] Appearance Confirm persists; Cancel/backdrop/Back discards the draft.
- [ ] In the Appearance sheet, open Quick and adjust the icon with the wheel,
  editable HEX field and brightness slider. Switch to Parts and verify that the
  pencil field stays put and the icon color is unchanged. Check dark swatches
  on both segment backgrounds, the checkerboard track, part names and 0% feedback.
  Verify multi-row labels are readable and the tile clears the preview dots.
- [ ] Return to Quick with custom part colors and different opacities. Verify
  the **Custom in Parts** swatch cue beside Circle and label, and that each muted
  part name stays next to its highlighted percentage. Check Match opacity and Back
  with the thumb at Icon and **Mixed** still visible. Try Android Back,
  a same-step release and a cancelled drag. Match all parts at 70%, change
  a color, then Undo and verify each original value and the new color. Check that only Confirm saves the result.
- [ ] Check equal button widths and complete labels in Position with one
  and two sliders and in Appearance while editing and entering HEX.
- [ ] Tap Restore defaults in Quick and in Parts. Verify that Quick directly
  restores all visible parts in the draft and Parts directly restores only the
  selected part, swapping in place to `"Defaults restored · Undo"` so a
  reset can be undone. At 320 dp, tap each localized Undo and verify
  the complete action stays reachable. Repeat in Icon mode and check the
  hidden Label after returning to Both. Check that the preset circles, labels and
  check mark keep their positions and label weights. Verify Cancel discards the draft and Confirm
  saves only the intended appearance changes.
- [ ] Full-layout preview returns to the same hue/brightness/alpha and tab,
  including hue at zero brightness. Android Back first closes full preview.
- [ ] Picker dragging does not accidentally scroll the modal.

## Export and recovery

- [ ] PNGs are 1024 square; QuickStar's centered clip matches preview alignment.
- [ ] Controls follow Good Lock order; Buttons follow selection order; Combined
  has one contiguous Controls-then-Buttons filename sequence.
- [ ] First export and immediate export after identifier changes wait for image
  and label readiness. No black tiles, clipped labels or stale appearance.
- [ ] During export, F5 shows **Exporting PNGs**, the active target, a static
  calibrated preview and one **Creating images** counter. Check that the bar
  fills once, stays full during Gallery writes and reaches 100% before Result.
  Verify controls and Android Back stay locked until all files have saved.
- [ ] Capture failure shows F6 (**Export interrupted** / no images saved),
  prevents any Gallery writes or partial Result, cleans temporary captures,
  keeps edits intact, and retries cleanly from a fresh run.
- [ ] Permission denial shows **Gallery access needed** without a partial-save
  warning; a Gallery failure after the first write shows F7 (**Couldn’t save
  images**) warning that some images may already be in Gallery, without
  rolling back earlier media writes or navigating to Result.
- [ ] Result images remain usable until leaving; opening Good Lock works or
  presents the unavailable-app fallback.
- [ ] Repeated imports/exports and cold restart clean only owned cache files;
  gallery exports and unrelated files remain intact.

## Layout and interaction

- [ ] All changed screens and help sheets fit short phones and Fold widths.
- [ ] Watch **Got it**, custom icon **Add** and Position **Confirm** and
  **Cancel** slide the sheet down. Repeat a tap during dismissal and check
  that the intended edit happens once or the draft is discarded as requested.
- [ ] All three locales avoid clipping; keyboard entry leaves actions reachable.
- [ ] Check disabled controls, Android Back, touch handling and safe areas.
- [ ] [Interrupt changed transitions](ui-revamp-workflow.md#refining-the-app)
  with Back and repeated taps. Verify the final state and reduced motion.
  Drag Snap strength through all stops and check that export reaches Result
  after the final Gallery write.
- [ ] Compare preview/export with QuickStar using a high-contrast alignment
  fixture and enough Buttons to expose panel-count-related performance issues.

A crash, data loss, blocked flow, invalid calibration or preview/export mismatch
blocks release. Record native performance observations separately from automated
checks; preserve results with the release record rather than duplicating this
checklist as another current specification.
