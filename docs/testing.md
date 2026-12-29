# Testing

Use the installed package versions in package.json and package-lock.json.
The project uses Jest, jest-expo for SDK 58, React Native Testing Library,
and jest.setup.ts for shared native/environment mocks.

## Routine checks

Run [calibration setup tests](../__tests__/calibration-setup.test.tsx)
and [header tests](../__tests__/calibration-header.test.tsx) for the
target sequences, crop coordinate conversion, stale callbacks, retry,
URI ownership and abandoned recalibration. Follow with the fresh and saved
[device journeys](screenshot-reference.md) to exercise both Back actions and R8.

Run [S6 and S7 tests](../__tests__/advanced-panel-selection.test.tsx) for
the four localized switches, exact crop and both dismissal paths. Check
[disabled geometry](../__tests__/control-selection.test.ts) through
save, reload and re-enabling, including out-of-bounds and overlapping boxes.

Run [Button selection tests](../__tests__/button-panel-selection.test.tsx),
[selection helpers](../__tests__/button-selection.test.ts) and
[Q5 icon picker tests](../__tests__/custom-button-icon-dialog.test.tsx) for
localized and canonical search, stable selection order, blue built-in vs. amber
custom chips with 48 dp hit targets, duplicate handling, empty validation,
Shazam/Music custom icon selection and picker cancellation.

Run [grid control tests](../__tests__/advanced-grid-controls.test.tsx) and
[grid step tests](../__tests__/advanced-grid-step.test.tsx) for side-by-side
Columns/Rows `CompactStepper` limits (`1 × 1`, `1 × 8`, `8 × 1`, `4 × 8`,
`8 × 8`), 48 dp targets, the five-dot center divider, 21 interior dots at
`4 × 8`, outer snap edge coincidence, Q7 `AppBottomSheet` dismissal, draft
restoration from alignment and per-target saved grid isolation.

Run [alignment and review tests](../__tests__/advanced-alignment-review.test.tsx),
[snap strength tests](../__tests__/advanced-snap-sensitivity-control.test.tsx),
[help sheet tests](../__tests__/help-sheet-sizing.test.tsx),
[gesture tests](../__tests__/advanced-panel-gesture.test.ts) and
[commit gate tests](../__tests__/advanced-panel-commit-gate.test.tsx) for
nine-panel Combined and six-step single-family alignment, 21 interior dots on
both alignment and review, R3 named overlap blocking, R6 one-tap named Fix and
dashed-box tap repair preserving the rest of the draft, disabled-Control
exclusion, independent saves, abandoned recalibration and R4/R7 `AppBottomSheet`
diagrams. The [panel box tests](../__tests__/advanced-panel-box-gesture.test.tsx)
check committed geometry, gesture registration and tokens across Back.

Run [saved-layout journeys at three widths](../__tests__/photo-workflow.test.tsx),
[photo workflow](../__tests__/customize-screen.test.tsx),
[replacement lifecycle](../src/features/quick-panel/image-import/__tests__/image-import-lifecycle.test.tsx),
[proxy readiness](../__tests__/customize-preview-image.test.ts) and
[shared export settings](../__tests__/customize-screen-export-surfaces.test.tsx)
for P1, F1–F4 and A1–A4/A8. Verify that the percentage control restores
the original value on cancellation and commits once on release.
Compare the high-contrast grid and retry paths in the [device runbook](screenshot-reference.md).

Run [target tests](../__tests__/select-mode-screen-layout.test.tsx) for the
T1–T4 masks, swipe and chevron wrap, Help dismissal, saved and fresh routes,
legacy links and successful-export preselection. Repeat with the [device
runner](screenshot-reference.md) across all locales and navigation modes.

Compare all 89 matching codes in Dark theme and Light theme. Check the
seven-step Controls + Buttons example and the six consecutive steps in
each single-family target. Verify that the Back arrow stays aligned as Help
appears and disappears. Include error states and dimmed headers.
Check [vertical centering](styling.md#shared-layout) at short and tall heights
in all three languages at regular text size. Verify scrolling when space runs out.
Open S7 with **Peek** in S6. Compare the header, Controls section and footer
before dimming. All three should match S6. Compare all four crop edges with the
selection in S4. Verify that the last row is intact and no screenshot pixels
appear outside the outline. Changing Control selections must leave it intact.
Verify that the same photo, crop and identifier settings produce matching
exported artwork.
In both themes on S1–S7, Q1–Q7 and R1–R8, measure the [title gap](styling.md#shared-layout)
from the bottom of the progress track. Check that the 18 px gap leaves
the footer and calibration overlays aligned. Check all three target names
with and without Help at narrow widths in English, Traditional Chinese and
Spanish. At 320 px, check that “Controles + Botones” and
“Empezar a personalizar” can wrap or use additional width. Verify on device.
Keep the alignment count below the crop when the title wraps.
In [Q1–Q5](../design/ui-revamp-progress.md#button-selection), check the
search row at 320 and 390 px in all three languages. Verify that Peek stays
beside search, chips wrap in selection order and Q2 clears the keyboard.
Compare Q1 and Q3 for selected and unselected row endings.
For [Q6](../design/ui-revamp-progress.md#snapping-grid), check both labels
at 320, 390 and 430 px in all three languages. Verify four 34 px circles inside 48 × 48 dp targets,
independent limits at 1 and 8, and matching preview geometry behind Q7.
Check that `1 - 8` stays together in the English instruction and Help text.
In Q7, check the four column guides and eight row guides against the same
crop. Wi-Fi spans columns 1 and 2. The Button box spans rows 2 and 3.
Match the crop to S7 and check that the 4 × 8 example has seven rows of
three dots inside the outline.
The five divider dots should stay centered between the two steppers at each width.
For [Step 6](../design/ui-revamp-progress.md#panel-alignment), compare R1,
R1b and R2. Check one active box and zero, one and eight labeled orange
rectangles respectively. Verify identical coordinates for the snapped outer
sides, handle centers and green guide. Preserve the interior gaps. Check R3
for five confirmed rectangles, a dashed error and disabled Next. Check that
R4 has only the diagram row between the introduction and Got it. Verify slider stops, label emphasis and thumb alignment at
Low, Balanced and Strong. Verify that Shazam uses the music icon in Q5 and
spans two rows in R2 and [R5](../design/ui-revamp-progress.md#layout-review).
Confirm that R5 retains R2’s crop and shows nine completed panels without
handles or a status card. In R7, check that the six dots stay fixed across both
diagrams. At 390 × 844, the middle box moves up 6 px in Too high and its
top edge crosses the upper three dots.
Check longer names in all three languages.
For [Customize 3](../design/ui-revamp-progress.md#customize-3), compare
A3 and A4 for identical icons, labels and tab symbols at different intensities.
In both themes, check that panel text stays shadow-free in both previews,
behind sheets and in the export tile example.
Match A3 to Both in A7, A5 to Icon in C5 and A6 to None in C4.
Check that A5 has three centered icons, no labels and the same crop as A3.
Check all three mode labels at narrow widths in English, Traditional Chinese and Spanish.
Check the [configuration colors](styling.md#shared-layout) in A7, including
both row outlines. Follow the selected outline from Both to Icon to None.
Compare B2 and B3 for Arrangement and D1 and D2 for Light and Dark. Check
that both D7 presets keep the unselected border.
In A1, check that both secondary actions use `ActionSecondary` and
`ActionSecondaryBorder`. Check for equal 10 px gaps between them and above
Export PNGs in A1–A6, A8, F3–F4 and F6–F7.
Compare A1 and A7 at 9.72 px per panel label. The A3 and B1 previews
should match pixel for pixel. Check that the tab strip and export action
stay put when Position or Appearance is unavailable.
Verify that any small-text findings are
confined to the scaled artwork. In C1,
check that the tall and wide Buttons use equal glyphs and circles. Check
B2–B7 for position restoration and long-label limits. Verify equal button
widths and centered labels in all 11 Position footers, including
C1–C3, C6 and G7. C covers grid-dependent
controls. D–E cover mixed opacity, HEX validation and draft recovery.
In D1–D7, check that Quick and Parts stay centered and that the same
48 px pencil field opens HEX entry from either tab. Compare D2 and D7c for
identical preset geometry and label weight. Check that the dark Icon swatch
stays visible in D3 and D4 and black stays visible in G4. Verify sliders render
the checkerboard transparency track, and switching tabs retains the exact icon
color. In D6, check the dimmed color picker, `"0% · Hidden"` readout and inline
hidden-part hint. In E5b, verify the 2×2 Button fills the 96 px stage with 10 px
above the dots and the tabs and wheel stay fixed. In D7 and D7b, check the **Custom in Parts** swatch
cue on the Circle and label header row, plus Circle 82%, Icon 100% and Label 95%.
Check contrast for the muted names and mixed opacity percentages. Match opacity
and Back must preserve all three. Set 70% in D7b, then Undo and verify the
original values after a second slider adjustment and a color edit. Check
a same-step tap and cancelled drag. Use the [sheet and draft tests](../__tests__/button-label-appearance-dialog.test.tsx)
for pending Back, Undo after reset, incomplete HEX, hidden Label and
cross-target persistence. Test keyboard input and dragging.
Check that the photo, colors and hidden label remain unchanged. Check that the active dot follows the preview arrows. Verify
that Restore defaults directly restores all visible parts in Quick or the selected part in Parts, offers inline Undo in place (D7c) and does not save until Confirm.
At 320–430 px, check the header, wheel and footer
in English, Traditional Chinese and Spanish at regular text size, including
E1–E2 with the keyboard. Both footer buttons must keep equal widths and
show their complete labels.
F separates capture and gallery errors. Run
[export lifecycle tests](../src/features/quick-panel/customize/hooks/__tests__/useSequentialExportLifecycle.test.tsx),
[export wrapper tests](../__tests__/sequential-export.test.tsx),
[export files tests](../__tests__/export-files.test.ts) and
[export progress and recovery tests](../__tests__/export-progress-and-recovery.test.tsx)
for real completed/total counts across capture and Gallery-saving phases,
duplicate-run locking, structural failure classification (capture, permission
denial, pre-write Gallery failure and partial Gallery save without matching
error text), owned temporary file cleanup, Back blocking during F5, identical
inputs across Image and Identifiers tabs, immediate export after edits, and
fresh retries. Use G to test existing settings,
zero brightness and cancellation once the revamp is implemented.

For [grid illustrations](../design/ui-revamp-progress.md#panel-grid),
compare unprojected bounds. Check that the three pill Controls have equal
width, height and radius. Confirm the Button box has twice their height
and equal center spacing along both axes. Verify mixed Button spans against
the same cell size. For Mode selection, divide the 4×2 and 2×2 corner
radii by the cell size after reopening the file. Both should give 0.45.
Inspect the linked instances read-only and switch the device theme with Help open. The photo should appear on four Controls, five Buttons or all
nine panels according to the target. Compare the Help backdrop with T1.

For visual review on the paired S25+, follow the [screenshot runbook](screenshot-reference.md).
Use `npm run screenshots:test` for the host-side checks without a phone.

Run from the repository root:

```sh
npm run verify
```

`verify` runs `test:ci` (Jest in one process), `typecheck`, `lint` and
`git diff --check`, stopping on failure. For focused work, pass relevant test
paths to `npm test -- --runInBand`. The individual type/lint commands are
`npm run typecheck` and `npm run lint`.
Run the full suite after shared rendering, storage, localization, or broad
cleanup changes. Do not install an older jest-expo from historical examples.

[Verify CI](../.github/workflows/verify.yml) runs on pushes and pull requests
with Node 24 on Ubuntu, installs the lockfile with `npm ci`, then runs
`npm run verify`. Hosted CI status is separate from a local passing run. This
workflow covers JavaScript checks; native builds, device acceptance and signed
release/upload validation follow their existing guides.

## Test boundaries

- Focused model, persistence, image-import and export lifecycle tests live in
  `src/features/quick-panel/model/__tests__`, `store/__tests__`,
  `image-import/__tests__` and `customize/hooks/__tests__` respectively (the
  last three paths are relative to `src/features/quick-panel`).
- Root `__tests__` retains screen/controller integration, cross-workflow,
  geometry, cache, export surface, wrapper navigation and locale tests.
- [Shared control tests](../__tests__/ui-components.test.tsx) cover the active library.
  [Outer crop](../__tests__/calibration-image-surface.test.tsx) and [sheet sizing](../__tests__/help-sheet-sizing.test.tsx) exercise S4 and S5 directly.
- Check a production Android export and its source map for the absence of the
  five [development routes](screen-inventory.md#additional-states), their screens
  and the capture runtime. Verify the retired link still reaches selection.
- `__tests__/eslint-boundaries.test.ts` exercises permitted and forbidden
  imports with real ESLint resolution. Keep it aligned with `eslint.config.js`.
- Keep shared setup limited to genuinely shared mocks; mock heavy leaves locally
  when testing a screen/controller contract.
- Preserve compatibility, geometry, image ownership, stale callback, export
  readiness and all-or-nothing capture tests through a visual redesign.
- Update UI structure/style assertions when approved designs replace them.
  Keep the behavior assertions they protect.
- Locale checks should validate the active announcement and all three languages,
  not freeze obsolete release text. Dynamic translation keys need explicit care.

The [task map](task-map.md) points to representative tests for each owner.
Use lifecycle tests for readiness, stale callbacks and cleanup; wrapper tests
also cover successful state updates and Result navigation. Both boundaries
remain necessary when changing export integration.

Jest mocks do not prove native rendering, permissions, gesture feel or output
inside QuickStar. Use [manual acceptance](production-manual-test-checklist.md)
for device checks. Native/config/dependency changes also need an appropriate
Android build; release validation uses the exact signed artifact.
