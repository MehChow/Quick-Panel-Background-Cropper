# Architecture and compatibility

## Code map

- `src/app` contains Expo Router entry points and shared providers. The production
  [Metro block list](../metro.config.js) excludes all five inspector routes and
  the entire `src/dev` tree. `/calibration` remains a redirect only.
- [`src/dev`](../src/dev) owns the [five inspectors](screen-inventory.md#additional-states).
  Only their route wrappers in `src/app` expose them to navigation. Each wrapper
  redirects to `/` when `__DEV__` is false. Theme Reference reads foundation tokens,
  Component Gallery exercises shared UI, Reset Probe uses isolated reset fixtures
  and Play Update Preview reuses the production dialogs.
- The [capture transformer](../screenshots/transformer.cjs) runs only in the
  [opt-in Android development session](screenshot-reference.md#coverage-and-boundaries).
  Missing hook seeds or source patches fail the capture build. Production
  uses the normal Metro transformer and has no imports from `screenshots/runtime`.
- `src/theme`: typed 2.0 foundation tokens (Dark charcoal/plum and Light Caramel cream),
  system-appearance provider (`ThemeProvider`, `useSystemColorScheme`), `NativeSurfaceHost`
  wrapper for `@expo/ui`.
- `src/dev/expo-ui-probe`: development-only (`__DEV__`-guarded via `/expo-ui-probe`)
  Android interaction fixture probing universal `@expo/ui` controls, Jetpack Compose
  escape hatches (`ModalBottomSheet`, `BasicAlertDialog`, `Button`, `Switch`, `Slider`),
  and React Native gesture/capture boundaries outside `NativeSurfaceHost`.
- `src/components/ui`: shared 2.0 UI primitives and responsive layout shell
  (`AppText`, `CompactStepper`, `IconAction`, `ActionButton`, `PairedActionFooter`,
  `QuietToolbar`, `ToggleRow`, `SearchInput`, `SegmentedControl`,
  `PercentageSlider`, `InlineNotice`, `ScrollFadeOverlay`, `ScreenShell`,
  `AppDialog`, `AppBottomSheet`, `useKeyboardVisible`) wrapping
  verified Android Compose controls and React Native fallbacks behind typed QPBC
  interfaces, paired with the development-only `/component-gallery`
  (`src/dev/component-gallery`). Both `AppDialog` hosts use `DialogCardContent`
  for the shared icon, title and badge row, body, scrollable content and actions.
  On Android, Help `AppBottomSheet` presentations (`dragDismissZone="sheet"`,
  the default) own their Compose ref and accept one closing action, waiting for
  `hide()` before invoking the selected callback and letting Compose report
  gesture, backdrop and Back dismissals. Interactive sheets
  (`dragDismissZone="header"`, used by Q5 icon picker and Position) render
  through `HeaderDraggableBottomSheet` in a React Native `Modal` +
  `GestureHandlerRootView` so only the top drag handle and title/subtitle header
  drag to dismiss (with firm distance/velocity thresholds, clamped upward drag,
  measured-height entrance timing, animated slide-out before action callbacks,
  and reduced-motion snapping). Android Compose `ActionButton` and
  `PairedActionFooter` hosts reserve their expected `minHeight` synchronously so
  async Compose `matchContents` measurement does not collapse footer rows on
  first layout. `BottomSheetContent` also provides `BottomSheetScrollLockContext` so
  `PercentageSlider` claims touches immediately on touch-down, locks parent
  scrolling while scrubbing, and keeps + commits the last dragged value on
  interruption. Removing any sheet invalidates pending callbacks.
- `src/features/quick-panel/model`: panel definitions, geometry, shared calibration
  geometry and preset builders (`calibration-geometry.ts`, `calibration-presets.ts`),
  icons, identifier metrics, color normalization and customization setting types/defaults.
- `select-mode` owns the T1–T3 carousel and T4 Help. `useTargetCarousel`
  tracks the moving position and destination on the UI thread. Each moving
  card handles its own taps. The hook uses the card's position in the loop
  to animate to it through the same path as swipes and arrows. Only a
  completed slide updates the displayed target. In `useTargetSelection`,
  Continue calls `selectAdvancedTarget` once with the destination and uses
  the resulting step to route to setup or Customize. Only a nonempty successful
  export writes the active target to versioned storage.
- `calibration/advanced` owns setup across all three targets (`AdvancedCalibrationScreen`,
  `useAdvancedCalibrationScreen`, `CalibrationFlow`, `advanced-steps.ts`). The
  retired `/calibration` route redirects to selection. Direct entries into setup
  and Customize require an active target, and Customize requires its layout.
- `startup`: automatic 1.x → 2.x cleanup and storage recovery (`StartupResetGate`, `StartupResetDialog`,
  `useStartupResetGate`) running before Zustand hydration, cache maintenance, launch
  announcements, Play update checks, or route side effects.
- `store`: Zustand transitions, unified target-parameterized calibration draft
  (`store/calibration-draft.ts` with one `ActiveCalibrationDraft` union and
  target-scoped `setScreenshot`, `setOuterRect`, `confirmOuterRect`,
  `setEnabledControls`, `setButtons`, `setPanel`, `acceptCalibration` actions),
  lazy `hydrateFromStorage()` hydration, and workflow defaults. Four domain-scoped storage modules form the public persistence
  surface: `store/startup-storage.ts` (startup reset boundary and dev diagnostics),
  `store/calibration-storage.ts` (saved calibrations and last-exported target preselection),
  `store/preferences-storage.ts` (Button customize settings, Combined intensity, snap
  sensitivity, seen-help and disk-cache timestamp) and `store/launch-storage.ts`
  (announcement acknowledgement and Play update preferences). Private `store/persistence`
  owns lazy MMKV setup, the versioned 2.x boundary (`startup-reset-boundary.ts`), keys and
  compatibility codecs.
- `image-import`: picker access, working-image preparation and import lifecycle.
- `shared`: screen structure, contextual help and `export-files.ts`. Customize
  captures and saves files. Both Customize and Result use the same URI cleanup.
- `customize`: shared composition, appearance editing and sequential export.
- `result`: `ResultScreen`, `result-panel-layout.ts`, `ExportSuccessPanel`,
  `ExportNumberedTile` and `GoodLockUnavailableDialog`. The local `useGoodLockLink`
  hook coordinates the dialog and calls `services/good-lock-link.ts`.
- `cache`: URI ownership, cleanup and cold-start recovery.
- `home`: redesigned 2.0 Landing screen (`LandingScreen`, `LandingExampleCard`,
  `LandingQuickPanelArtwork`) and Play in-app update + single-launch-notice
  coordinator (`UpdateDialogCoordinator`, `PlayUpdateHost`, `PlayUpdateDialog`,
  `PlayUpdateProgressBlock`, `PlayUpdateSuccessDialog`,
  `usePlayUpdate`) built on `@/components/ui` with zero AniUI dependencies.
- `release`: active announcement identifier and startup descriptor
  (`ReleaseAnnouncementContent`), `@/components/ui` dialog (`ReleaseAnnouncementDialog`),
  and acknowledgement host (`ReleaseAnnouncementHost`).
- Repository-root `i18next/languages.ts` and `i18next/locales`: supported
  languages and copy.

Paths above are relative to `src/features/quick-panel` unless stated otherwise.
Keep domain logic separable from screen styling during the UI revamp.
Use the [task map](task-map.md) to locate owners/tests and the
[glossary](../GLOSSARY.md) for product terminology.

ESLint resolves relative paths and aliases. `import/no-cycle` rejects runtime
cycles. Customize cannot import Result or Calibration, and Result cannot
import Customize. Button selection and Appearance both use `useKeyboardVisible`
from `@/components/ui`. Features, shared UI primitives and
theme modules cannot import or re-export `src/dev` modules.
The model stays independent of feature controllers/state and app/UI modules;
`store` stays independent of Calibration and other feature workflows (one-way
`calibration -> store -> model` seam);
`src/theme` stays independent of Quick Panel features, UI libraries and app routes;
`src/components/ui` stays independent of Quick Panel workflows, storage, Zustand,
Expo Router and app routes. Lint rejects imports and re-exports of the retired
UI kit and Gorhom bottom sheets across the app, harness and tests. No legacy
callers are exempt. Consumers use the domain storage modules (`store/startup-storage.ts`,
`store/calibration-storage.ts`, `store/preferences-storage.ts`,
`store/launch-storage.ts`) rather than persistence internals, and storage
modules stay independent of release metadata and feature workflows. The export lifecycle
receives state/navigation integration through callbacks in its wrapper,
`customize/appearance-draft.ts` stays free of React, Reanimated, picker and i18n
runtime imports, and production modules under `src/` must mutate Zustand state
through `useQuickPanelStore` actions rather than direct `.setState` calls.
These boundaries are checked by `__tests__/eslint-boundaries.test.ts`. See
[styling](styling.md#shared-20-ui-library-srccomponentsui-and-component-gallery)
for how features request new shared 2.0 component variants.

## Geometry and gestures

`calibration/advanced/advanced-steps.ts` supplies one unified step and phase
sequence per target (six steps for Controls only and Buttons only, seven for
Controls + Buttons) plus deterministic next/previous phase and panel-visibility
helpers. `AdvancedCalibrationScreen` and the target-parameterized
`useAdvancedCalibrationScreen` controller drive `CalibrationFlow` across all
three targets, deriving header and footer state from the same phases. Import
ends when the picker installs a prepared screenshot. Alignment expands to one
navigation stop per enabled panel and retains one step number. The unified
controller owns grid clamping (1–8), `leavingDraft`/`leavingPhase` exit
stability across all three targets, setup lifecycle (`useCalibrationSetup`) for
import, crop commits and route exit, active/review validation and the panel
commit gate (`useAdvancedPanelCommitGate`). Abandoning a saved layout rebuilds
its previous preset in memory. The save path still runs only on review confirmation.

`OuterCropCanvas` fits the full working screenshot to its measured stage and
draws its `2 dp` green crop stroke outside the crop bounds (`inset: -2`, with
`14 dp` corner dots centered on the stroke centerline at `-8 dp`) so the inner
edge of the green frame matches the exact stored `outerRect` without hiding
screenshot pixels under the border. A pan captures its starting rectangle once,
converts total translation by the display scale and updates the draft on the UI
thread. Finalization commits one matching token, including on cancellation. The
store validates finite, positive bounds against the screenshot before advancing
and again on save.

S6 changes only the draft's enabled Control IDs. `setPanel` rejects panel
updates for disabled Controls across both Controls-only and Combined drafts.
Saving retains all four rectangles alongside the enabled list. Validation uses
the enabled IDs and each preset filters its visual and Good Lock orders independently.

S7 shares `CalibrationAreaPreview` with Button selection. The transparent
modal owns taps and Android Back. The clip has no border or padding.
Scale the working screenshot and translate its origin by the negative
scaled S4 offset. Draw the green stroke outside the clip. The modal
never writes crop or selection state.

Q1–Q5 (`ButtonPanelSelection`, `ButtonCatalogList`, `SelectedButtonChips`,
`SelectedButtonChip`, `CustomButtonAddRow`, `CustomButtonIconDialog`,
`ButtonIconChoiceGrid`) keep Search and Peek pinned above the keyboard, render
compact 32 dp pills inside non-overlapping 48 dp hit targets (blue built-in vs.
amber custom tokens), match duplicates across canonical and localized labels
case-insensitively (`button-selection.ts`), and host the 4-column icon grid
inside `AppBottomSheet` (`scrollable={false}`) with `Preset (32)` /
`Generic (28)` tabs and an `Add “...”` CTA so dismissing preserves search and
selections.

Q6–Q7 (`AdvancedGridControls`, `CompactStepper`, `AdvancedSnapGridOverlay`,
`AdvancedGridSheet`, `GridExampleCard`) render Columns and Rows side by side
with independent integer 1–8 clamping (`clampGridValue`), `34 px` circular
controls inside `48 dp` hit targets, and the five-dot divider over the exact
confirmed crop (`RadiusSmall` clip with outside `2 px` green stroke).
`getSnapGridPoints` renders interior intersections only (`21` dots at `4 × 8`,
`0` at `1 × 1`, `7` at `1 × 8` and `8 × 1`, `49` at `8 × 8`) while
`createSnapAxis` models `N` equal-sized cells separated by `N − 1` proportional
interior gutters (`gridGapRatio = 0.095` of cell pitch, with no outer gutters)
so outer snap edges remain coincident with the confirmed crop and every interior
dot sits centered between adjacent panels.
Header **Help** opens Q7 inside `AppBottomSheet` with two cropped tutorial cards
(4 centered orange column guides, 8 centered blue row guides) without changing
grid counts on dismissal. Returning from alignment restores the draft, and each
target persists its grid counts independently.

R1–R7 (`AdvancedPanelCanvas`, `AdvancedPanelBox`, `AdvancedPanelResizeHandle`,
`AdvancedSnapSensitivityControl`, `panel-validation.ts`, `model/control-icons.ts`,
`PanelAlignmentHelpSheet`, `PanelReviewHelpSheet`) complete Step 6 alignment and
Step 7 layout review on the confirmed outer crop with all interior grid dots
visible across both steps, zero AniUI dependencies, and zero `@gorhom/bottom-sheet`
dependencies (retiring `PanelAlignmentTips`). Only the cropped screenshot and grid
dots sit inside the rounded clip mask; the bright green guide (drawn outside
the clip at `inset: -2`, matching S4, S7 and Q6) and panel boxes render
above it so corner handles (`12 px` dots with `#14141A` borders) and R6
out-of-bounds panels are never clipped. `useAdvancedCalibrationScreen` uses
`getActivePanelIssue` to guard Next for all three targets. Bounds errors appear
immediately. Only a failed Next or explicit review repair reveals an overlap.
The controller clears the warning on Back or a committed geometry change,
including moves that still overlap. Stale and unchanged gestures leave it intact.
`CalibrationFlow` routes alignment errors to the fixed instruction space in
`CalibrationHeader`. Review keeps the footer notice and repair actions.
`getReviewLayoutIssue` checks every enabled/selected panel (excluding disabled
Controls) on Step 7 and drives both the named `Fix {{panel}}` CTA and tappable
dashed red box via `focusPanel`, returning directly to the offending panel while
preserving the rest of the draft intact. R4 and R7 render paired comparison cards
with explicit width sizing inside `AppBottomSheet`.

`AdvancedPanelBox` keeps the gesture token while a panel stays mounted.
Only its active child owns a worklet draft, move detector and resize handles.
Completed panels and review read committed rectangles directly, using the same
scale and offsets as the active draft. Whenever a panel box edge aligns with
both sides of an outer crop corner (within `1.5 dp` in display coordinates),
that matching box corner visually rounds to `RadiusSmall` (`10 dp`, clamped to
half the displayed box size) to nest concentrically inside the green outer
frame without altering stored `PanelRect` geometry or out-of-bounds sharp
corners. An invalid review panel retains its Fix press target.

Persist panel rectangles in full screenshot coordinates, even when Advanced
editing displays a viewport cropped to the outer rectangle. Convert between
local display and stored coordinates at the canvas boundary. Borders and
decorative insets must not change the stored coordinate surface.

The mockup grid in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig) describes
illustrations, including the scaled corners in Mode selection. Each theme’s
carousel shares one card design and one fixed photo crop across targets.
`QuickPanelCard` uses the 304 × 550 example coordinate space and clips the
same sunset at each active rectangle. The carousel scales each mask and its
photo together from a 21 dp side cell to a 26 dp center cell at design width.
Mini diagrams use solid fills. Real
preview and export geometry comes from calibrated rectangles, including
any differences in aspect ratio or spacing.

The S25+ geometry supplies suggested bounds and initial Control rectangles.
Only a calibrated target can open Customize. `getTargetState` selects one
saved branch or sends that target through setup. No mode flag is required.
Disabled Controls retain their rectangles; validation and export consider only
enabled panels. Preserve the small inside-edge tolerance in panel constraints.

Advanced move/resize uses a Reanimated draft rectangle on the UI thread. Do
not send each movement through React or Zustand. Commit the final valid
rectangle on completion/cancellation using panel-scoped atomic store actions.
The panel/token commit gate rejects stale callbacks and guards phase advance.

Use the same worklet-compatible snap helpers for move and resize. Internal
grid candidates are directional: bottom/right edges use the before side and
top/left edges the after side. Snap capture/release thresholds are normalized
in screen points. Low / Balanced / Strong multipliers are 0.5 / 1 / 1.5.
Single-row/column grids remain valid; do not coerce their counts to two.

## Image composition and export readiness

`image-import/prepare-picked-image.ts` produces the authoritative working image for every
import path. Keep the 2048-edge bounded decode, orientation handling, native
reference release, transparency handling and thin-strip decode guard. Import
controllers reject duplicate/stale completion and retain old data on cancel or
failure. Never restore the retired 6144-edge/20MP rejection.

Interactive and static previews share `QuickPanelPreviewProps` and
`useQuickPanelPreviewLayout` in `customize/components/useQuickPanelPreviewLayout.ts`.
Both render `QuickPanelPreviewStage`. Only the interactive path initializes gestures.

Preview and export share panel rectangles, working-source dimensions,
`{ x, y, scale }`, panel intensity, identifier content/appearance and normalized
positions. A preview proxy changes the URI only, not logical dimensions.
The photo workflow reuses `useImageImport` directly inside `useCustomizeScreen`
for both P1 and F3. A pending operation holds the edit in place. Only a current,
successful selection installs the next source and fit. Import error keys select
F4 when a source exists. Dismissal clears just that key via `clearImportError`.
A8 draws a static example using `getExportSquareRect`, the current transform and
the existing proxy URI.

Wait for proxy preparation before showing large-image previews; preparation
failure can fall back to the working image. Never create per-panel transforms
or an export-only crop model.

For each panel, the square export source has side `max(width, height)` and is
centered on that panel. Panel-local rendering subtracts the panel origin from
the shared transform. Identifier metrics use the shared calibrated grid-cell
reference and fit within visible Button bounds. Horizontal content measurements
must match the current content mode before the overlay/capture becomes ready.

In Customize, Export PNGs
uses the same export flow from either tab. Change photo and Reset fit
are separate editing actions that share the [secondary button style](styling.md#shared-layout).
`ButtonAdjustmentTabs`, `IdentifierModeSymbol`, `IdentifierContentSelector`,
`IdentifierConfigRow`, `IdentifierConfigTile`, `IdentifiersTabContent`, `ButtonPositionSheet`,
`ButtonPositionArrangementSelector`, `ButtonPositionControls`, and
`ButtonPositionPreview` implement the 2.0 tabbed Customize controls and
transactional Position sheet with zero AniUI or `@gorhom/bottom-sheet`
dependencies (retiring `ButtonAdjustmentSlider`).
The Identifiers tab icon and the Show on Buttons horizontal mode cards reflect the same
content mode as the preview, while the fixed-height non-scrollable `StyleSheet.absoluteFill`
tool slot preserves identical preview and Export PNGs bounds across tabs,
content modes (`Both`, `Icon`, `None`), and fixed (`1 × 1` single-cell or
multi-row corner) vs. adjustable layouts. Both static (`ButtonIdentifierVisuals`)
and animated (`AnimatedButtonIdentifierVisuals`) identifier visuals render
shadow-free `Inter` semi-bold labels directly on React Native `Text` /
`Animated.Text` with `allowFontScaling={false}` and `maxFontSizeMultiplier={1}`,
independent of AniUI and OS font scaling. `model/button-identifier-placement.ts`
defines `ButtonIdentifierArrangement` (`"together" | "apart"`), the validated
`35%` Apart side-padding default, and `normalizeButtonIdentifierArrangement`
without pulling `i18n` into persistence; `model/button-identifier-layout.ts`
provides `getEffectiveButtonIdentifierArrangement` and `getApartSidePadding`
(`0.08·s` minimum to `0.42·s` target maximum, capped per Button by
`(bounds.width - iconBackgroundSize - gap - labelWidth) / 2`).
`ButtonIdentifierOverlay` keys horizontal measurement nodes by `measurementKey`
(including `effectiveArrangement`), computes single-line `fontScale` down to
`minimumFontScale` (`0.7`) on Android from unconstrained Apart label layout so
long multi-word labels never wrap or drop words, guards `onLayout` against
stale keys and non-positive widths, and drives live Customize, Position draft,
focused/full Appearance, and sequential export surfaces through one placement
model. `ButtonPositionSheet` owns a local placement draft (`arrangement`,
Together offset, Apart side padding, Vertical position) previewed on a
Button-only `StaticQuickPanelPreview` without altering `transform`; Confirm
commits atomically via `setButtonIdentifierPlacement`, while Cancel, scrim
dismissal, and Android Back discard. The tab, selector, rows, and Position
sheet stay outside the capture surface. Both app themes use the same image
transform and identifier colors. The UI palette stays outside exported PNGs.

`model/export-status.ts` defines the typed export lifecycle contract
(`ExportPhase`: `"capturing" | "saving"`, `ExportProgress`: `{ phase, completed, total }`,
`ExportFailureKind`: `"capture" | "permissionDenied" | "galleryWrite" | "galleryPartialWrite"`,
`ExportFailure`, and `ExportStageError` with structural `isExportStageError` detection so
recovery never infers failure type by matching error text).
`customize/hooks/useSequentialExport.ts` connects Zustand (`exportProgress`,
`exportFailure`, `setExportProgress`, `cancelExport`, `clearExportFailure`) and
routing to the internal `useSequentialExportLifecycle.ts` hook. The lifecycle owns
readiness, scheduling, capture, real completed/total progress reporting across both
capturing and Gallery-saving phases (`saveCapturedExports` reports per-file `onSaved`
progress and throws typed `ExportStageError` values distinguishing permission denial,
pre-write failure with `savedCount === 0`, and partial-save failure with `savedCount > 0`),
duplicate-run locking, and cleanup; it reports start/progress/success/failure/cancel
through callbacks. The wrapper owns the successful store update and Result navigation.
The lifecycle and `ExportSurfaceHost` mount one surface at a time, snapshot the active
`preset` and `buttonIdentifierContentMode` onto each run and `ExportSurfaceToken`, and
key `ExportSurface` by run, panel, and content mode.
Wait for image load and any required identifier measurement; use run/panel/mode
tokens to reject stale callbacks. Capture every panel before media saving so any
capture failure produces zero Gallery writes. On failure or unmount interruption,
clean only run-owned captures, keep all user edits and last-success target intact,
and do not navigate to a partial Result. `ExportProgressOverlay` (F5) renders the
non-interactive preview and **Creating images** counter while locking controls
and blocking Android Back. Saving progress stays internal. F5 keeps the full
capture count while the final `ProgressFill` animation and Gallery writes run
concurrently. The lifecycle waits for both before reporting success. Each run
has its own fill callback, so an interrupted run cannot complete a retry.
Failure handling does not wait for animation.
`ExportFailureDialog` (F6–F7 and permission/pre-write variants) renders the matching
shared `AppDialog` (`tone="error"`) with equal-width `Close` and `Try again` actions.
Media writes themselves are sequential and are not a rollback transaction.

Keep interactive image motion transform-only. Static focused/overall appearance
previews do not need per-panel image animation subscriptions. Keep image and
identifier component boundaries separate so appearance changes can reuse image
rendering. Repeated image surfaces currently use memory-disk caching.

## Appearance editing

`model/button-identifier-color.ts` defines the 2.0 per-part appearance contract
(`ButtonIdentifierAppearance` with independent `circle`, `icon`, and `label`
`{ color, opacity }` values, defaulting to `#666666` / `#FFFFFF` / `#666666` at
`70%` each without any retired group fade), exact HSV↔HEX helpers (preserving
hue and saturation at zero brightness and formatting integer HSV strings for
`reanimated-color-picker`), neutral preset matching, Icon-mode hidden label
preservation, and Quick/Part default restoration. `store/persistence/customize-settings-codec.ts`
serializes `buttonIdentifierAppearance` directly and normalizes any legacy
partial inputs without multiplying by a second group opacity.

Both static (`ButtonIdentifierVisuals`, used by live Customize, Position
preview, and `ExportSurface`) and animated (`AnimatedButtonIdentifierVisuals`,
driven by six Reanimated `SharedValue`s inside `FocusedButtonAppearancePreview`
and `ButtonAppearanceOverallPreviewOverlay`) render independent circle
background, icon glyph, and shadow-free label layers so setting Circle to `0%`
hides only the circle while keeping the icon glyph visible at its own opacity.

`ButtonAppearanceSheet`, `ButtonAppearanceSheetFrame`,
`ButtonAppearancePreviewStage`, `ButtonAppearanceModeTabs`,
`ButtonAppearanceSheetActions`, `ButtonAppearanceEditor`,
`AppearanceOpacityActions`, `OpacityTrack`,
`ButtonAppearancePresetCards`, `ButtonAppearancePartSelector`,
`ButtonAppearanceColorControls`, `ButtonAppearanceHexEditor`,
`ButtonAppearanceSwatch`, `CheckerboardOpacitySlider`,
`ButtonAppearanceOverallPreviewOverlay`, pure `customize/appearance-draft.ts`,
and the thin `useButtonAppearanceDraft` adapter
implement D1–D7c, E1, E2, E4–E7 (including fixed `96 dp` multi-row preview in
E5b), and G1–G6 with zero AniUI dependencies. `appearance-draft.ts` owns all
transactional draft transitions (Quick vs. Parts tabs, Icon-mode hidden label
preservation, zero-brightness HSV retention, transactional HEX entry with
live preview swatch via `getAppearanceHexPreviewColor` and commit-on-confirm
via `confirmAppearanceHexEditor`, Match opacity pending/undo snapshots, and
Restore defaults undo snapshots) without React, Reanimated, picker, or i18n
runtime imports, while `useButtonAppearanceDraft` synchronizes that state with
Reanimated `SharedValue`s, `pickerRef`, localized HEX error text, and capture
transformer state seeding. One native `Modal` owns the draft: `Full preview`
(`E6`) hides the underlying sheet body (`display: "none"`, non-interactive,
hidden from accessibility) while keeping the picker mounted, whereas
`ButtonAppearanceHexEditor` (`E1`–`E2`) renders as a stacked Reanimated
bottom sheet (`overlayContent`) with its own dimmed scrim,
`KeyboardAvoidingView`, and equal-width `Cancel` / `Confirm` footer on top of
the visibly mounted, pointer- and accessibility-inert Appearance sheet so the
underlying sheet never jumps when the keyboard opens and picker HSV,
zero-brightness hue, active tab, and selected part survive round trips and live
OS theme changes. Android Back dismisses Full preview, the keyboard, the
stacked HEX sheet, or a pending Match opacity slider before cancelling the
Appearance sheet. Picker and checkerboard opacity drags update Reanimated
`SharedValue`s directly, lock outer scrolling until completion/cancellation,
and never write persistently per frame; only Confirm on Appearance persists
across both Button targets while Cancel and dismissal discard.

The draft owns both Undo actions. Opening Match opacity sets a pending flag
and reads Icon without changing the shared preview values. Releasing on the
original step or cancelling a drag preserves mixed values. The first changed
step records individual percentages. Further shared adjustments and color
edits keep that snapshot. Undo merges those percentages into the current
visible parts. A Parts opacity edit ends matching.

Restore defaults snapshots the draft, per-part HSV, HEX field and matching
state. Undo restores them together. Editing again or changing tab or selected
part retires this reset action. Confirm passes only the appearance to storage.
Neither history crosses the sheet boundary.

## Persistence contract

Only the [first 1.x upgrade](adr/0002-qpbc-2-upgrade-notice.md) can reset old data.
Use settings created by 2.x to test returning users.

QPBC 2.x stores active app data in a dedicated versioned MMKV instance (`quick-panel-v2`)
guarded by a structured `quick-panel.v2.schema` boundary record (`schemaVersion: 2`,
`state: "reset-authorized" | "ready"`, `legacyResetOrigin`). MMKV handles and Zustand
hydration are strictly lazy so no legacy `"quick-panel"` reads or writes occur before
`StartupResetGate` inspects storage:

- Valid initialized `quick-panel-v2` (`state: "ready"`) opens intact and never clears 2.x data,
  even if legacy `"quick-panel"` records are later restored alongside it.
- Clean installs initialize `quick-panel-v2` with the clean-install origin and start at Controls only.
- Any old `quick-panel` record, including preferences or unknown keys, triggers
  automatic cleanup. First write and verify the existing `reset-authorized`
  progress marker with origin `legacy-reset`. Clear and verify only the old
  store, then mark 2.x ready. Resume interrupted cleanup on startup.
- Failed cleanup or unreadable storage blocks editing. `StartupResetDialog`
  offers **Try again** and **Exit** only on failure.
- Everyone sees the 1.x note with the 2.0 highlights. For later releases,
  `hasPendingUpgradeNote()` checks for the legacy-reset origin and absence of
  any 2.x announcement acknowledgement. The first acknowledgement covers
  both the current highlights and the note in one write. Replacing the
  announcement ID neither drops a pending note nor repeats a dismissed one.

The startup gate owns the 1.x instance. Keep these keys and codecs stable in `quick-panel-v2`.

| Key suffix (prefix `quick-panel.`) | Purpose |
| --- | --- |
| `calibrations` | Independent advancedControls, advancedButtons and advancedCombined layouts. The codec preserves a historical default rectangle on sibling writes |
| `button-customize-settings` | Shared identifier appearance/position/content plus Buttons-only image intensity |
| `combined-button-image-intensity` | Independent Combined image intensity |
| `snap-sensitivity` | Global interaction preference, not calibration geometry |
| `last-exported-mode`, `last-exported-advanced-target` | Successful-export preselection. Only the stored advanced marker enables target reuse on launch |
| `seen-help` | Help acknowledgement |
| `acknowledged-release-announcement` | Stable announcement acknowledgement |
| `last-image-disk-cache-clear-at` | Last successful periodic disk-cache clear |

Preserve these compatibility behaviors:

- Retired calibration keys (`calibration-rect`, `calibrations-v2`,
  `calibrations-v3`) remain ignored. Their coordinate surface was inaccurate;
  do not resurrect them or trigger another reset of current calibration.
- Missing enabled-Control lists default to all Controls. Invalid Combined
  data does not discard valid sibling calibration branches.
- Legacy `showButtonIdentifiers` migrates to Both/None without clearing other
  settings. Retired optional-grid fields are ignored and omitted on save.
- Saved custom icons remain valid, including `shield`, now accepted through
  the built-in icon set. Do not narrow validation to only the current generic list.
- Snap strength stays separate from persisted geometry. Imported screenshots,
  working images and preview proxies are temporary, not saved layouts.

The historical calibration reset is not permission for future resets. Preserve
local data across updates; warn the user before any newly required reset.
Keep compatibility tests even when they mention old releases.

## Ownership and verification

See [cache ownership](cache-optimization.md) for lifecycle rules. Never delete
unowned files or the whole cache root. Keep legacy export-file recognition for
upgrade cleanup. Result owns successful captures until unmount; gallery copies
are independent.

See [testing](testing.md) and [manual acceptance](production-manual-test-checklist.md).
Automated structure does not prove native gesture smoothness or QuickStar output.
Do not turn past device anecdotes into current performance claims; compare
the same device, build, image and panel count when measuring a future change.
