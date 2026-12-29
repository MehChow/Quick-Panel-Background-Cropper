# Task map

Start with the implementation owner for a change, then check its contracts and
representative tests. Feature paths below are relative to
`src/features/quick-panel`; test links resolve from this document.

Use the [screen index](../design/ui-revamp-progress.md) for Dark theme and
Light theme. Each has 89 screens and its own Foundation and Components pages.
See [calibration navigation](../design/ui-revamp-progress.md#calibration-navigation)
for the Back header in all seven illustrated steps. Single-family targets
use six steps. See the [2.0 frame register](../.scratch/qpbc-2-0-0/coverage.md)
for the implementing ticket and both OpenPencil nodes for each scenario.
Both variants in each component library use the [Target property](../design/ui-revamp-progress.md#calibration-target)
of `Navigation / Calibration header`. Match the selected card in T1–T3.
See [shared layout](styling.md#shared-layout) for the screenshot, centered text,
S2 button spinner and S3 retry prompt.
S4 opens [Get the best crop](../design/ui-revamp-progress.md#outer-area-tutorial)
on S5 in both themes. The examples live in the bottom sheet content slot.
**Peek** in S6 opens the [S7 outer area preview](../design/ui-revamp-progress.md#outer-area-preview)
cropped to the [bounds confirmed in S4](styling.md#shared-layout).
Use S6 as the reference for vertical centering and the full S7 backdrop.

[Q1–Q5](../design/ui-revamp-progress.md#button-selection) use the
`Control / Search input`, `Chip / Selected button` and `Control / Button catalog row`
examples in each component library. Q2 searches for Shazam. Q5 selects Music for
the custom chip in Q1b alongside four built-in Buttons.
[Q6 and Q7](../design/ui-revamp-progress.md#snapping-grid) use
the circular − and + controls from `Control / Compact stepper` in Section 07
of each Components page and the standard `Action / Footer pair` from Section 06.
The grid fills the S7 crop. The header and Help sheet both show the range from 1 to 8.
Q7’s content slot shows two copies of the same crop with numbered guides.
Columns uses `Limit=None` at 4 and Rows uses `Limit=Maximum` at 8.

For [Step 6](../design/ui-revamp-progress.md#panel-alignment), compare R1, R1b
and R2 for confirmed boxes over the Q6 crop. R2 ends on Mobile Data, panel 9 of 9. Check outer edges against
[createSnapAxis](../src/features/quick-panel/calibration/advanced/advanced-snap-axis.ts)
and confirmed labels against
[AdvancedPanelBox](../src/features/quick-panel/calibration/advanced/components/AdvancedPanelBox.tsx).
The [panel gesture tests](../__tests__/advanced-panel-box-gesture.test.tsx) cover
static geometry, inactive detectors and token continuity on reactivation.
Use the [device profile](../.scratch/qpbc-2-0-0/calibration-profile.md) for timing comparisons.
Compare the slider with
[AdvancedSnapSensitivityControl](../src/features/quick-panel/calibration/advanced/components/AdvancedSnapSensitivityControl.tsx).
R3 covers overlap. R4 and R8 use the
second panel behind their overlays.
Compare [R5](../design/ui-revamp-progress.md#layout-review) with R2 for
the same crop and the change from active to confirmed Mobile Data.
[Dark R7](../design/openpencil/review-help-dark.png) shows the grid dot spacing examples for
[PanelReviewHelpSheet](../src/features/quick-panel/shared/PanelReviewHelpSheet.tsx).

In [Customize 3](../design/ui-revamp-progress.md#customize-3) on either gallery,
A covers image editing, B–C cover the Position sheet and grid rules, D–E cover
the Appearance sheet, F covers recovery and G covers saved settings.
Find the three image actions in A1–A6 and behind overlays in A8, F3–F4 and F6–F7.
Each theme’s Action set owns the [secondary button colors](styling.md#shared-layout).
See A3 (Both), A5 (Icon) and A6 (None) for the Identifiers tab icon and A7, C5 and C4 for its
matching Show on Buttons choices. Find the selector, Position row and
Arrangement components on the matching Components page. Section 10
uses a Position instance. The Appearance row and preset cards share the
[configuration colors](styling.md#shared-layout). On each Components page,
`Appearance · Presets and HEX` contains the Light and Dark card states,
the shared picker field and a part selector example.
Find the shared wheel, Restore defaults and Defaults restored (Undo) actions in
`Appearance · Color and defaults` on each Components page. Compare D1 (Quick, with
editable HEX and checkerboard opacity track) and D3–D6 (Parts, with part color
swatches and D6’s 0% hidden-part cue) for the wheel and slider layout,
and G2–G4 for saved hue and brightness. Find E5b (96 px square preview), D7c
(Defaults restored with inline Undo) and D7b (matched opacity) on the draft row
below D5–D7. The `Appearance / Opacity by part` component in
`Appearance · Opacity` on each Components page uses `Muted` for D7’s labels
and `Appearance / Mixed opacity` for the percentages, and uses checkerboard
tracks on the pending and matched sliders. Find the swatch in
[Foundation · Dark, section 05](../design/openpencil/foundation-dark.png). Compare
the paired footer actions in B2, C1, D1 and E1 against the [equal width rule](styling.md#shared-layout).
Compare A3–A5, A7 and C1 with the [icon and label sizing rules](../src/features/quick-panel/model/button-identifier-layout.ts).
For shadow-free panel labels, check the text layers in Customize 3
and the Button export example in each component library.
Find the [panel components](../design/ui-revamp-progress.md#panel-grid)
in Section 10 of each Components page. Inspect the frozen `Quick Panel card` and Mini on the matching
Components page. Each master supplies 12 T1–T4 carousel cards.
Both masters use the sea photo from Customize A1. Inspect `Control / Photo cover`
and `Button / Photo cover` in `Quick Panel targets` for Dark or
`Quick Panel targets · Light` for Light.

| Common task | Implementation owner | Contracts and representative tests |
| --- | --- | --- |
| Change panel geometry, presets or ordering | `model/panel-geometry.ts`, `model/preset.ts`, `model/panel-ids.ts` | [Geometry and composition](architecture.md); [panel transform](../__tests__/panel-image-transform.test.ts), [Combined preset](../__tests__/combined-preset.test.ts), [export names](../__tests__/combined-export-names.test.ts) |
| Change identifier layout, color or setting defaults | `model/button-identifier-*`, `model/button-customize-settings.ts` | [Identifiers](product-behavior.md); [color](../src/features/quick-panel/model/__tests__/button-identifier-color.test.ts), [layout](../__tests__/button-identifier-layout.test.ts), [overlay](../__tests__/button-identifier-overlay.test.tsx) |
| Change saved data or compatibility parsing | Public `store/storage.ts`; codecs/keys in `store/persistence` | [Persistence](architecture.md); [storage](../src/features/quick-panel/store/__tests__/storage.test.ts) |
| Protect 1.x to 2.x startup reset and versioned storage boundary | `startup/StartupResetGate.tsx`, `startup/StartupResetDialog.tsx`, `startup/useStartupResetGate.ts`, `store/persistence/startup-reset-boundary.ts`, `store/storage.ts`, dev probe `src/dev/reset-probe/*` | [Reset ADR](adr/0001-qpbc-2-reset.md), [Persistence](architecture.md); [reset boundary](../src/features/quick-panel/store/__tests__/startup-reset-boundary.test.ts), [startup gate](../__tests__/startup-reset-gate.test.tsx) |
| Change direct target selection, artwork or Help | `select-mode/SelectModeScreen.tsx`, `useTargetSelection.ts`, `TargetCarousel.tsx`, `QuickPanelCard.tsx`, `ModeHelpSheet.tsx` | [Target tests](../__tests__/select-mode-screen-layout.test.tsx), [T1–T4](../design/ui-revamp-progress.md#panel-grid), [captures](screenshot-reference.md) |
| Change workflow state or target transitions | `store/quick-panel-store.ts`, `store/quick-panel-transitions.ts`, calibration controllers | [Three targets](product-behavior.md); [transitions](../__tests__/quick-panel-transitions.test.ts), [Combined controller](../__tests__/combined-calibration-controller.test.ts) |
| Change S1–S5, R8 or step numbering | `calibration/advanced/CalibrationFlow.tsx`, `advanced-steps.ts`, `hooks/useCalibrationSetup.ts`, `components/CalibrationHeader.tsx`, `ScreenshotGuide.tsx`, `OuterCropCanvas.tsx`, `OuterCropHelpSheet.tsx`, `AdvancedCalibrationLeaveDialog.tsx` | [Crop coordinates](../__tests__/calibration-image-surface.test.tsx), [Setup and replacement tests](../__tests__/calibration-setup.test.tsx), [geometry](architecture.md#geometry-and-gestures), [device captures](screenshot-reference.md) |
| Change S6 Control selection or S7 Peek | `AdvancedPanelSelection.tsx`, `src/components/ui/ToggleRow.tsx`, `CalibrationAreaPreview*.tsx`, `calibration-area-geometry.ts` | [Switches and dismissal](../__tests__/advanced-panel-selection.test.tsx), [saved geometry and export](../__tests__/control-selection.test.ts), [crop rendering](../__tests__/calibration-area-preview-card.test.tsx) |
| Change Q1–Q5 Button selection or custom icon picker | `ButtonPanelSelection.tsx`, `ButtonCatalogList.tsx`, `SelectedButtonChips.tsx`, `SelectedButtonChip.tsx`, `CustomButtonAddRow.tsx`, `CustomButtonIconDialog.tsx`, `ButtonIconChoiceGrid.tsx`, `button-selection.ts`, `hooks/useKeyboardVisible.ts`, `src/components/ui/{SearchInput,SegmentedControl,InlineNotice,ScrollFadeOverlay}.tsx` | [Selection, search, duplicates and Shazam/Music](../__tests__/button-panel-selection.test.tsx), [duplicate/order helpers](../__tests__/button-selection.test.ts), [Q5 icon picker](../__tests__/custom-button-icon-dialog.test.tsx), [catalog labels](../__tests__/button-labels.test.ts) |
| Change Q6–Q7 snapping grid or tutorial sheet | `AdvancedGridControls.tsx`, `AdvancedSnapGridOverlay.tsx`, `AdvancedGridSheet.tsx`, `GridExampleCard.tsx`, `advanced-grid.ts`, `src/components/ui/CompactStepper.tsx` | [Steppers, limits and divider](../__tests__/advanced-grid-controls.test.tsx), [21 dots, bounds, Q7, draft restore and per-target isolation](../__tests__/advanced-grid-step.test.tsx), [snap axis](../__tests__/advanced-snap-axis.test.ts) |
| Change R1–R7 alignment, review validation, snap slider or R4/R7 help | `AdvancedPanelCanvas.tsx`, `AdvancedPanelBox.tsx`, `AdvancedPanelResizeHandle.tsx`, `AdvancedSnapSensitivityControl.tsx`, `panel-validation.ts`, `model/control-icons.ts`, `shared/PanelAlignmentHelpSheet.tsx`, `shared/PanelReviewHelpSheet.tsx` | [Geometry and gestures](architecture.md); [alignment, R3/R6 repair and save](../__tests__/advanced-alignment-review.test.tsx), [snap strength](../__tests__/advanced-snap-sensitivity-control.test.tsx), [R4/R7 sheets](../__tests__/help-sheet-sizing.test.tsx) |
| Change Advanced calibration interaction | `calibration/advanced` constraints, gesture hooks and commit gate; `store/advanced-calibration-state.ts` | [Geometry and gestures](architecture.md); [gesture](../__tests__/advanced-panel-gesture.test.ts), [commit gate](../__tests__/advanced-panel-commit-gate.test.tsx), [atomic store](../__tests__/advanced-panel-atomic-store.test.ts) |
| Change picking or image preparation | `image-import/pick-image-from-library.ts`, `image-import/prepare-picked-image.ts`, `image-import/useImageImport.ts` | [Import and ownership](architecture.md); [preparation](../src/features/quick-panel/image-import/__tests__/prepare-picked-image.test.ts), [lifecycle](../src/features/quick-panel/image-import/__tests__/image-import-lifecycle.test.tsx), [picker ownership](../src/features/quick-panel/image-import/__tests__/image-picker-cache-ownership.test.ts) |
| Change P1, F1–F4 or A1–A4/A8 | `customize/CustomizeScreen.tsx`, `ImagePickerCard`, `PhotoReplacement`, `CustomizeActions`, `CustomizeImagePlacementHelpSheet`, `ButtonAdjustmentTabs`, `ButtonCustomizeControls`, `src/components/ui/PercentageSlider.tsx` | [Photo entry and recovery](../__tests__/customize-screen.test.tsx), [controls](../__tests__/button-customize-controls.test.tsx), [proxy](../__tests__/customize-preview-image.test.ts), [ownership](cache-optimization.md) |
| Change A5–A7, B1–B7, C1–C7, G7 identifier content, Position sheet or shadow-free visuals | `model/button-identifier-placement.ts`, `model/button-identifier-layout.ts`, `customize/components/{ButtonAdjustmentTabs,IdentifierModeSymbol,IdentifierContentSelector,IdentifierConfigRow,IdentifiersTabContent,ButtonPositionSheet,ButtonPositionArrangementSelector,ButtonPositionControls,ButtonPositionPreview,ButtonIdentifierOverlay,ButtonIdentifierPositionedContent,ButtonIdentifierVisuals,AnimatedButtonIdentifierVisuals,button-identifier-content}.ts*` | [Identifiers controls](../__tests__/button-customize-controls.test.tsx), [Position sheet](../__tests__/button-position-sheet.test.tsx), [static overlay & stale rejection](../__tests__/button-identifier-overlay.test.tsx), [animated visuals](../__tests__/animated-button-identifier-visuals.test.tsx), [shared/independent persistence](../__tests__/customize-screen-export-surfaces.test.tsx), [rapid export](../__tests__/sequential-export.test.tsx) |
| Change Customize preview or 2.0 per-part Appearance sheet (D1–D7c, E1–E2, E4–E7, E5b, G1–G6) | `model/button-identifier-color.ts`, `customize/hooks/useButtonAppearanceDraft.ts`, `customize/components/{ButtonAppearanceSheet,ButtonAppearanceSheetFrame,ButtonAppearanceSheetActions,ButtonAppearanceEditor,AppearanceOpacityActions,OpacityTrack,ButtonAppearancePreviewStage,FocusedButtonAppearancePreview,ButtonAppearanceModeTabs,ButtonAppearancePresetCards,ButtonAppearancePartSelector,ButtonAppearanceColorControls,ButtonAppearanceHexEditor,ButtonAppearanceSwatch,CheckerboardOpacitySlider,ButtonAppearanceOverallPreviewOverlay}.tsx` | [Appearance editing](architecture.md#appearance-editing); [preview lifecycle](../__tests__/customize-preview-section-lifecycle.test.tsx), [appearance sheet & draft](../__tests__/button-label-appearance-dialog.test.tsx), [picker lifecycle](../__tests__/button-appearance-picker-lifecycle.test.tsx), [preview stage](../__tests__/button-appearance-inspector-controls.test.tsx), [focused preview](../__tests__/focused-button-appearance-preview.test.tsx) |
| Change export readiness, progress (F5), failure recovery (F6–F7), capture or integration | `model/export-status.ts`, internal `customize/hooks/useSequentialExportLifecycle.ts`, public wrapper `customize/hooks/useSequentialExport.ts`, `customize/components/{ExportProgressOverlay,ExportFailureDialog,ExportSurfaceHost,ExportSurface}.tsx`, and `customize/services/export-files.ts` | [Export](architecture.md); [lifecycle](../src/features/quick-panel/customize/hooks/__tests__/useSequentialExportLifecycle.test.tsx), [wrapper](../__tests__/sequential-export.test.tsx), [progress & recovery](../__tests__/export-progress-and-recovery.test.tsx), [surface readiness](../__tests__/export-surface-readiness.test.ts), [files](../__tests__/export-files.test.ts) |
| Change Result screen (X1), numbered tiles or Good Lock fallback (X2) | `result/ResultScreen.tsx`, `result/result-panel-layout.ts`, `customize/components/{ExportSuccessPanel,ExportNumberedTile,GoodLockUnavailableDialog}.tsx`, `customize/useGoodLockLink.ts`, `customize/services/good-lock-link.ts` | [Result & handoff](product-behavior.md), [Result ownership](architecture.md); [Result screen & X1–X2](../__tests__/result-screen-layout.test.tsx), [Result grid layout](../__tests__/result-panel-layout.test.ts), [export names](../__tests__/combined-export-names.test.ts) |
| Change cache lifetimes or cleanup | `cache`; importing, Customize and Result owners | [Cache ownership](cache-optimization.md); [cache files](../__tests__/cache-files.test.ts), [owned image](../__tests__/owned-image-cache.test.tsx), [Customize ownership](../__tests__/customize-cache-ownership.test.ts) |
| Change Landing, launch notices or Play updates | `home/LandingScreen.tsx`, `home/components/*`, `home/play-update/*`, `release/*`, `shared/BuildVersion.tsx` | [Product behavior](product-behavior.md), [announcements](release-announcement-guideline.md); [landing & launch](../__tests__/landing-and-launch.test.tsx), [play update](../__tests__/play-update.test.tsx), [coordinator](../__tests__/play-update-success.test.tsx), [announcement](../__tests__/release-announcement.test.tsx) |
| Change copy or release notices | Repo `i18next/languages.ts`, `i18next/locales`; `release` | [Language contract](product-behavior.md), [announcements](release-announcement-guideline.md); [locales](../__tests__/locales.test.ts), [language resolution](../__tests__/language-resolution.test.ts), [announcement](../__tests__/release-announcement.test.tsx) |
| Change theme foundations, system appearance or native Host styling | Repo `src/theme/*`, `global.css`, `app.json`, `shared/AppGradientBackground.tsx`, dev probe `src/dev/expo-ui-probe/*` | [Styling and design authority](styling.md), [UI revamp progress](../design/ui-revamp-progress.md), [Expo UI probe findings](../.scratch/qpbc-2-0-0/expo-ui-probe-findings.md); [theme tokens](../__tests__/theme-tokens.test.ts), [theme shell](../__tests__/theme-shell.test.tsx), [Expo UI probe](../__tests__/expo-ui-probe.test.tsx), [ESLint boundaries](../__tests__/eslint-boundaries.test.ts) |
| Change screen styling or UI primitives | Shared 2.0 UI library `src/components/ui/*`, dev gallery `src/dev/component-gallery/*`, feature screens and `ScreenShell` | [Styling and design authority](styling.md), [UI revamp workflow](ui-revamp-workflow.md), [UI revamp progress](../design/ui-revamp-progress.md), [manual acceptance](production-manual-test-checklist.md); [shared 2.0 UI tests](../__tests__/ui-components.test.tsx), [ESLint boundaries](../__tests__/eslint-boundaries.test.ts) plus relevant screen tests |
| Change boundaries or verification tooling | Repo `eslint.config.js`, `package.json`, `.github/workflows/verify.yml`, `screenshots/*` | [Architecture boundaries](architecture.md), [testing](testing.md), [screenshot reference](screenshot-reference.md); [resolved-import cases](../__tests__/eslint-boundaries.test.ts), `npm run screenshots:test`, `npm run verify` |

Use [testing](testing.md) for full verification and native acceptance boundaries;
these examples are entry points, not the complete regression suite.
