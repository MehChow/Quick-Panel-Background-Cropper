# QPBC UI Revamp Progress

**Current focus · [Phase 6](#phase-6--layout-and-motion)** — refine layout,
animations, and transitions on `uiux/refine`. Both `ui/revamp` (all 23
implementation tickets) and `arch/revamp` (all 8 architecture cleanup tickets)
are complete and merged to `dev`; production promotion remains a separate
decision.

**Living 2.0 UI source of truth.** Use
[qpbc-ui-revamp.fig](openpencil/qpbc-ui-revamp.fig) via OpenPencil MCP
([stateless lookup and sync guide](../docs/ui-revamp-workflow.md)). Both
`Dark theme` and `Light theme` hold mirrored 390 × 844 English screens plus
matching `Foundation` and `Components` pages. Always get explicit user
confirmation on UI changes before updating `.fig` (keep `Legacy UI · Screenshots
& flows` read-only). Historical Phase 0–4 design logs and closed critique
trackers live in Git history.

## Product & UX Decisions Locked

- **Vertical centering:** Center each content group in available height with
  anchored headers/footers and scroll fallback on overflow
  ([shared layout](../docs/styling.md#shared-layout)).
- **Targets:** `Controls only` (default preselection), `Buttons only`, and
  `Controls + Buttons` (unified naming; legacy Default retired). Single-family
  targets use 6 steps; Combined uses 7.
- **Mode selection carousel:** One-at-a-time looping carousel with side peeks,
  page dots, and `48 × 48 dp` chevrons is final (do not convert to list/grid).
- **Play update dialogs:** `Downloading` intentionally omits a dismiss button
  because Play restarts the app on completion. When an update finishes and a
  `Release announcement` exists for the new version, suppress `Update complete`
  so users see one launch dialog (`What's new`) instead of two sequential gates.
- **Appearance Restore defaults:** Directly restores visible parts in Quick (or
  the selected part in Parts) with inline `Undo` in place (no E3/E3b review
  step) and saves only on `Confirm`.
- **Non-negotiable contracts:** Independent per-target calibration, required
  `1–8` grid, bounds/overlap validation, snapping & haptics, atomic gesture
  commits, shared working-image transform, `1024 × 1024` PNGs in Good Lock
  order, transactional appearance editing, and synchronized `en`/`zh-TW`/`es`
  copy ([product-behavior.md](../docs/product-behavior.md)).

## Phase 5 — Implementation & Device QA (Post-Design)

[2.0.0 spec](../.scratch/qpbc-2-0-0/spec.md) · [Tickets](../.scratch/qpbc-2-0-0/README.md#ticket-sequence) · [Frame register](../.scratch/qpbc-2-0-0/coverage.md)

- [x] **01–05** — 1.7.5 baseline, Expo SDK 58 runtime, theme tokens, and [shared 2.0 UI library](../docs/styling.md#shared-20-ui-library-srccomponentsui-and-component-gallery).
- [x] **06–08** — [1.x→2.x reset consent](../docs/adr/0001-qpbc-2-reset.md), single launch announcement, direct target selection, and legacy Default redirect.
- [x] **09–13** — Calibration setup, outer crop, Control/Button selection, `1–8` grid, alignment, overlap/bounds repair, and review.
- [x] **14–20** — Customize tabs, Position & per-part Appearance sheets, sequential export, failure recovery, and Result screen.
- [x] **21–22** — Retired AniUI, Gorhom, and Default; verified [device journeys](../docs/screenshot-reference.md) and [Play Internal builds](../docs/dev-release-flow.md#play-internal-verification).
- [x] **23** — Active-panel gesture drafts and [calibration profile](../.scratch/qpbc-2-0-0/calibration-profile.md) (after Internal build `30000054`).
- [x] **24–31 (`arch/revamp`)** — Hardened capture seam and CI, dev-route isolation, feature boundaries, domain-scoped storage, unified calibration draft/controller, and pure appearance-draft transitions ([plan](../.scratch/architecture-cleanup/README.md#ticket-sequence)); both `ui/revamp` and `arch/revamp` merged to `dev`.

## Phase 6 — Layout and motion

Use the [refinement workflow](../docs/ui-revamp-workflow.md#refining-the-app)
and `.agents/skills/verify-qpbc/SKILL.md` for each reported issue:

- **Layout:** Reproduce at the failing width, language, and input state; verify wrapping, alignment, scrolling, safe areas, and reachable actions against `qpbc-ui-revamp.fig`.
- **Motion:** Identify the trigger and resting states; test entry, exit, interruption, Android Back, and reduced motion on device while preserving gesture commits, drafts, and export readiness.

Record affected frames, reproduction steps, fix, checks, and remaining gaps with each finding. Keep [release acceptance](../docs/production-manual-test-checklist.md) tied to the exact candidate.

### What’s new (L2) gradient version label and sectioned 2.0.0 release notes

Replaced the bordered `Version pill` in `Surface / Dialog` (`DialogCardContent`
via `DialogVersionBadge`) with a frameless `16 dp` bold version label rendered
with a theme-specific diagonal SVG linear gradient (`#F7F0AC → #ACF7F0 → #F0ACF7`
in Dark and Spiced Sunset `#C96414 → #C93B6B → #6D3FA8` in Light, `versionBadgeGradient`
tokens in `src/theme/tokens.ts`).

Reorganized the 2.0.0 release notes (`ReleaseAnnouncementDialog` +
`parseReleaseAnnouncementSections` + `en`/`zh-TW`/`es` locales +
`docs/release-notes/play-en-US.txt`) into four scannable sections: **New**,
**Removed**, **Enhancements** (ultra-short plain single-line bullets), and a
recessed **1.x upgrade notes** card (`surfaceElevated` + `border`, plain
sentence without bullets, keeping ADR-0002 separation for future 2.x releases).
Updated `Surface / Dialog` across all 4 `Tone` variants in `Components · Dark`
and `Components · Light` plus both Dark and Light `L2` frames in
`qpbc-ui-revamp.fig`, saved, refreshed, and visually verified the exported PNGs.

Host checks (`npm run verify` — 99 suites / 1,285 tests, typecheck, lint,
markdown links, and `git diff --check` — plus `npm run screenshots:test` 26/26)
cover Dark/Light `versionBadgeGradient` tokens, frameless SVG gradient badge
layout, sectioned release-note parsing, recessed `1.x upgrade notes` isolation,
`en`/`zh-TW`/`es` parity, Play Store 500-character limit, and `320`/`390`/`430`/`600 dp`
widths. On-device `home-announcement` captures across Dark/Light and
`en`/`zh-TW`/`es` remain pending (`QPBC_SERIAL` was unset in this session).

### Settings screen and animated theme switching

Added a full **Settings** screen (`/settings`, `L7`) reachable from a quiet
top-right Settings gear button on Home (`L1`), and moved the app version display
off the Home footer into Settings' **About** row (`Version` · `2.0.0 (30000054)`,
always visible including development builds).

Theme (`System`, `Light`, `Dark`) and language (`System`, `English`, `繁體中文`,
`Español`) start on `System` on first launch (matching phone settings without
touching MMKV prior to `StartupResetGate` readiness) and persist immediately in
`quick-panel-v2` MMKV (`quick-panel.theme-preference` and
`quick-panel.language-preference`) via `AppPreferencesProvider` and
`preferences-storage.ts`. While `System` is selected, both settings track
runtime/resume OS changes without dynamic helper subtitles so layout stays
completely stationary across switches; explicit selections persist across
launches and apply live without restarting.

Theme transitions animate on the UI thread via Reanimated `themeProgress`
(`280 ms` cubic-bezier ease-out, snapping immediately under reduced motion):
`AppGradientBackground` crossfades the Dark and Light gradient layers
continuously (preserving continuity across rapid interruptions), while
`SettingsScreen`, `ThemeOptionCard`, and `LanguageOptionRow` interpolate surface,
border, divider, and typography colors alongside `180 ms` selection state
transitions and selection haptics. Integrated `L1` (top-right Settings gear,
footer build version removed) and `L7 · Settings` across both `Dark theme` and
`Light theme` in `qpbc-ui-revamp.fig`, saved, refreshed, and visually verified
the exported section PNGs.

### Appearance stacked HEX bottom sheet

Previously, tapping the HEX field in `ButtonAppearanceSheet` (`E1`, `E2`)
replaced the editor body inline while leaving the outer Appearance sheet's
`Restore defaults`, `Cancel`, and `Confirm` footer in place. Pressing
`Confirm` after typing a HEX color closed and committed the entire Appearance
sheet (and `Cancel` discarded the whole Appearance draft) instead of applying
or discarding only the HEX entry.

Moved HEX entry (`ButtonAppearanceHexEditor`) into a dedicated stacked
Reanimated bottom sheet (`overlayContent`) sitting above the dimmed,
visibly mounted (pointer- and accessibility-inert) Appearance sheet inside
`ButtonAppearanceSheetFrame`'s single `Modal`, moving `KeyboardAvoidingView`
exclusively onto the HEX overlay so the underlying Appearance sheet stays
stationary when the keyboard opens. `appearance-draft.ts` keeps
`updateAppearanceHexText` transactional (`getAppearanceHexPreviewColor` drives
the live swatch, keeping the last valid swatch when invalid) and applies the
normalized `#RRGGBB` color (preserving zero-brightness hue/saturation) only on
`confirmAppearanceHexEditor`; `Cancel`, backdrop tap, and Android Back (after
dismissing the keyboard) close only the HEX sheet and discard unconfirmed
edits, while `Confirm` or keyboard Done applies the color to the Appearance
draft, syncs the color wheel/brightness slider/preview, and returns to
Appearance without closing it. Removed the redundant inline checkmark icon and
omitted `Restore defaults` from the HEX sheet. Updated `E1 · Valid HEX`,
`E2 · Incomplete HEX`, and their captions across both `Dark theme` and
`Light theme` in `qpbc-ui-revamp.fig`, saved, refreshed, and visually verified
all four exported PNGs.

Host checks (`npm run verify` — 98 suites / 1,276 tests, typecheck, lint,
markdown links, and `git diff --check` — plus `npm run screenshots:test` 26/26)
cover transactional draft transitions, live swatch preview, invalid blocking,
`Cancel`/backdrop/Back/keyboard-submit isolation, Dark/Light tokens, and
`320`/`390`/`600 dp` widths. On-device captures (`buttons-appearance-keyboard`,
`buttons-appearance-invalid`) and interactive keyboard/transition checks on
QPBC Dev (Dark/Light, `en`/`zh-TW`/`es`, reduced motion, and both navigation
modes) remain pending because the paired phone was on `NotificationShade`.

### Image intensity vertical centering

On the Customize `Image` tab (`A1`, `A3`–`A6`, and dimmed behind `A8`, `F3`,
`F4`, `F6`, `F7`), centering `PercentageSlider` (`68 dp` layout box, `56 dp`
visual height with `12 dp` empty bottom touch padding below the thumb) inside the
`114 dp` / `104 dp` tool slot left `23 dp` above the label vs `47 dp` below the
thumb once `ScreenShell`'s `12 dp` footer top padding was included.

Added `paddingTop: 24` (`12 dp` slider bottom touch padding + `12 dp` footer
top padding) to the `Image` tab panel in `ButtonCustomizeControls`, centering
the visible `56 dp` label + slider cleanly across both standard (`35 / 35 dp`)
and short (`30 / 30 dp`) slots without changing total slot height or preview
stability. Updated `A1`, `A3`–`A6`, `A8`, `F3`, `F4`, `F6`, and `F7` across
both `Dark theme` and `Light theme` in `qpbc-ui-revamp.fig` (`y = 579` → `591`,
and synced the dimmed Customize background on `A8`/`F3`/`F4`/`F6`/`F7`),
reopened the document to flush OpenPencil's renderer cache, and documented the
save → close → reopen refresh rule in `.agents/skills/open-pencil/SKILL.md` and
`docs/ui-revamp-workflow.md`.

Host checks (`npm run verify` — 98 suites / 1,271 tests, typecheck, lint,
markdown links, and `git diff --check` — plus `npm run screenshots:test` 26/26)
cover standard/short/wide slot bounds and optical padding. On QPBC Dev in Dark
(Galaxy S25+), captured, validated (`0` differences), and visually inspected 9
`en`/`zh`/`es` states (`combined-positioned`, `buttons-positioned`,
`buttons-identifiers`). Light theme, alternate widths, reduced motion, and the
other navigation mode remain unverified on device.

### Identifiers Studio Dock (compact fixed-height config area)

The previous Identifiers config area (`B1`, `A7`, `C4`, `C5`, `C7`, `E7`, `G1`, `G5`)
stacked a standalone bordered segmented bar above two heavy-stroked `ConfigurationRow`
tiles inside a `ScrollView`, reading like disconnected wireframe boxes.

Replaced the Identifiers config area with a fixed-height, non-scrollable Studio Dock
(`150 dp` content height inside the locked `162 / 172 dp` tool slot; `ScrollView`
removed):
- Quiet `12 dp` `colors.muted` **Show on Buttons** label above three detached `48 dp`
  horizontal mode cards (`Both`, `Icon`, `None`, `8 dp` gaps, `16 dp` radius; active
  card uses `colors.surfaceActive` + subtle highlight accent stroke, inactive cards
  use `colors.surface` + `colors.border`).
- Connected `70 dp` dual-readout dock (`colors.surfaceElevated`, `colors.border`,
  `18 dp` radius) split by a `40 dp` centered hairline (`colors.border`) into equal
  **Position** and **Appearance** slots with value-first typography (`12 dp` muted
  label + icon above `15 dp` semibold summary or `19 dp` live swatches and centered
  muted chevrons). Fixed-position layouts (`C5` single-cell, `C7` corner) reuse the
  exact `70 dp` slot height with a full-width `48 dp` `colors.surfaceElevated`
  **Appearance** bar above a single-line centered note; `None` (`C4`) centers the
  photo-only note in the same `70 dp` slot.

Updated `Show on Buttons`, `Position tile`, and `Position example` in
`Components · Dark` and `Components · Light` plus `B1`, `A7`, `C4`, `C5`, `C7`,
`E7`, `G1`, and `G5` across both `Dark theme` and `Light theme` in
`qpbc-ui-revamp.fig`, inspected the exported frames, and verified host checks.

### Show on Buttons flush connected bar

In `IdentifierContentSelector` (`Show on Buttons`), the previous padded
container with a stroked inner rectangle around the active option (`Both`,
`Icon`, `None`) created nested-box clutter above the `Position` and
`Appearance` tiles.

Replaced the selector with a flush connected `16 dp` rounded bar (`colors.surface`
background, `1 dp` `colors.configurationBorder` stroke, `overflow: "hidden"`,
`48 dp` height). The active segment fills edge-to-edge with `colors.surfaceActive`
and `colors.highlight` icon/label styling, separated from neighbors by `1 dp`
vertical dividers (`colors.borderStrong` touching the active segment,
`colors.border` between inactive segments) with no inner rectangle. Updated the
`Show on Buttons` component sets in `Components · Dark` and `Components · Light`
in `qpbc-ui-revamp.fig` in place so all linked Customize screens across `Dark theme`
and `Light theme` stay synchronized, and inspected `B1`, `C4`, and `C5` exports.

Host checks (`npm run verify` — 98 suites / 1,271 tests, typecheck, lint,
markdown links, and `git diff --check` — plus `npm run screenshots:test` 26/26)
cover Dark/Light tokens, flush active/divider styling, and narrow/standard/wide
widths. On QPBC Dev in Dark (Galaxy S25+), captured, validated (`0` differences),
and visually inspected 12 `en`/`zh`/`es` states (`buttons-identifiers`,
`buttons-identifier-icon`, `buttons-identifier-none`, `buttons-single-fixed`).
Light theme, alternate widths, reduced motion, and the other navigation mode
remain unverified on device.

### Panel alignment overlap feedback

In Controls + Buttons, confirm four Controls and reach Wi-Fi (panel 5 of 9).
Its default box can extend over Button box. Previously R3 appeared on entry
and Next was disabled. Keep the normal R2 styling until Next rejects the
placement. A committed move or resize clears R3 even when the boxes still
overlap. Next checks the new position. Bounds and review checks stay active.

In [Dark R3](openpencil/alignment-overlap-dark.png) and
[Light R3](openpencil/alignment-overlap-light.png), the conflict replaces the
instruction below the title. Both use R2’s 406 px preview and 148 px footer.
Earlier versions added a footer card that shrank the preview to 340 px.
The slider stays visible and the review repair card remains in R6.

The alignment tests cover default placement, a stale commit, a stationary
tap, an incomplete correction and a valid correction. Host checks passed
in both themes at 320, 390 and 600 dp. On Samsung QPBC Dev in Dark, all
15 captures passed partial validation across English, Traditional Chinese
and Spanish. `combined-wifi-default` had no warning. The green frame bounds
matched exactly in `combined-adjust-bluetooth` and `combined-overlap`, as did
the counter and slider pixels. Light still needs a device check.

### Customize compact Identifier tiles and CJK optical alignment

On Customize (`A7`, `B1`, `C4`, `C5`, `C7`, `E7`, `G1`, `G5`), stacking full-width
`Position` and `Appearance` rows inside `IdentifiersTabContent` totaled `~206 dp`
within the fixed `202 dp` tool slot, causing a ~`4 dp` micro-scroll while leaving
~`76 dp` of unused padding around the intensity slider on the height-locked `Image`
tab. In Traditional Chinese on Android, CJK square ideographs beside Lucide icons
also sat `3–4.5 px` below the icon midpoint due to system CJK fallback glyph metrics.

`IdentifiersTabContent` now pairs `Position` and `Appearance` side-by-side in one
two-line `IdentifierConfigTile` row (`166 × 68 dp` at `390 dp`, icon + title on top,
live summary or swatches + chevron below, adapting horizontal padding and title size
below `360 dp`), switches fixed-placement layouts (`C5` single-cell, `C7` corner) to
a full-width `Appearance` row above a single-line centered note (with tightened
Spanish single-cell copy `"Los iconos quedan centrados en cada celda."`), and guards
scrolling (`scrollEnabled={viewportHeight > 0 && contentHeight > viewportHeight + 1}`)
so standard heights never micro-scroll. `ButtonCustomizeControls` shrinks its
height-locked standard tool slot from `144 / 202 dp` to `114 / 172 dp`, reclaiming
`30 dp` of vertical preview room across both `Image` and `Identifiers` with zero
tab-switch jump. `inline-icon-label-alignment.ts` applies a `-1.25 dp` Android CJK
optical `translateY` to inline icon+label text across `ButtonAdjustmentTabs`,
`IdentifierContentSelector`, `IdentifierConfigTile`, `IdentifierConfigRow`, and
`IdentifiersTabContent`. Updated `Position tile` in `Components · Dark` / `Components · Light`
and `A1`, `A3`–`A7`, `B1`, `C4`, `C5`, `C7`, `E7`, `G1`, and `G5` across both
`Dark theme` and `Light theme` in `qpbc-ui-revamp.fig` and inspected the exported frames.

Host checks (`npm run verify` and `npm run screenshots:test`) cover Dark/Light tokens,
`320`/`390`/`600 dp` widths, short/standard slot locking, overflow-only scrolling,
`C5`/`C7` ordering, and Android CJK optical alignment. On QPBC Dev in Dark (Galaxy S25+),
captured, validated (`0` differences), and inspected 12 `en`/`es`/`zh` states plus
before/after `zh` pixel measurements (`0.0 px` delta on `位置`/`外觀`/`圖示`,
`+0.5 px` on `一同移動`, unchanged `en`). Light theme, alternate widths, reduced
motion, and the other navigation mode remain unverified on device.

### Interactive bottom sheet header drag and slider ownership

Jetpack Compose `ModalBottomSheet` previously applied `sheetGesturesEnabled`
across the full sheet surface on Q5 (`CustomButtonIconDialog`) and Position
(`ButtonPositionSheet`). Pulling down at the top of the Q5 icon list dragged
the sheet closed, and slight vertical thumb drift while scrubbing horizontal
`PercentageSlider` controls in Position let the sheet or parent scroll view
steal the touch and revert the value back to `original.current`.

`AppBottomSheet` now supports `dragDismissZone="header"` via
`HeaderDraggableBottomSheet` (a Reanimated + `GestureHandlerRootView` React
Native `Modal` sheet) for Q5 and Position while the six read-only Help sheets
stay on Compose `ModalBottomSheet` and Appearance remains unchanged. Only the
top drag handle and title/subtitle header start a drag-to-close gesture; tabs,
the Q5 icon grid, Position preview/controls, and footer buttons never drag the
sheet. Dismissal requires dragging past 35% of the sheet height (minimum
`120 dp`) or a downward flick above `1000 dp/s` with at least `40 dp` travel,
clamps upward drags at `0`, fades the scrim with drag progress, slides closed
before firing footer/scrim/Back callbacks, and snaps under reduced motion.
`PercentageSlider` now uses an immediate-claim RNGH `Pan` gesture
(`minDistance(0)`, `shouldCancelWhenOutside(false)`), acquires
`BottomSheetScrollLockContext` to lock parent sheet scrolling while scrubbing,
and keeps + commits the last dragged value on genuine interruption. Resting
frames in both OpenPencil themes are unchanged.

Host tests (`npm run verify`) cover drag thresholds, upward clamping, header
drag vs. short/cancelled drags, action/scrim/reopen dismissal guards, reduced
motion, scroll-lock acquisition/release, interrupted slider commits, Dark/Light
themes, and `320`/`390`/`600 dp` viewports across Q5, Position, and Customize.
Also refined `ButtonAppearanceSheetFrame` (`Modal animationType="none"` +
Reanimated slide-up starting on the frame after modal layout, matching
slide-out on Cancel/Confirm/backdrop/Back, and `NativeOverlayContext.Provider`),
replaced `OpacityTrack`'s ~86-rect SVG path loop with a 2-rect SVG `<Pattern>`,
and gave `FocusedButtonAppearancePreview` an immediate initial width estimate so
the focused preview mounts on render 1 without popping in late.

### Customize preview GPU memory, sheet entrance timing, and tab-switch layout stability

Two remaining Customize smoothness regressions were diagnosed empirically on the
Galaxy S25+ via `dumpsys gfxinfo framestats` and 24 FPS screen recordings:

1. **Position and Appearance bottom sheets stalling before popping open:**
   `PreviewPanelImage` previously laid out each `<Image>` at full working-image
   dimensions in `dp` (e.g. `1152 × 2048 dp` → `3240 × 5760 px` at `450 dpi`),
   causing Skia Vulkan to allocate a `71.72 MB` offscreen `TextureRenderTarget`
   per panel slice (`14` entries = `1004.06 MB` total across Customize +
   Position). Mounting 5 slices in `ButtonPositionPreview` stalled RenderThread
   `IssueDrawCommands` for `108 ms + 97 ms` (p99 `200 ms`), while
   `HeaderDraggableBottomSheet` and `ButtonAppearanceSheetFrame` started their
   `240 ms` slide-up from a smaller fallback offset before first layout so the
   sheet peeked frozen at the bottom and teleported once the stall cleared.
   Unmounting `QuickPanelPreview` behind `ButtonAppearanceSheet` also caused an
   `85 ms` main-window frame and a visible black flash at the top of the screen.
   `PreviewPanelImage` now caps its native layout box to `360 dp` long edge via
   `getPreviewImageLayoutBox` and divides the CSS `scale` by the same factor so
   preview coordinates stay mathematically identical to working-image coordinates
   while cutting `TextureRenderTarget` memory ~31.9× (`1004.06 MB` → `31.50 MB`).
   Both `HeaderDraggableBottomSheet` and `ButtonAppearanceSheetFrame` now keep
   the sheet hidden offscreen until `onLayout` reports its exact measured height,
   then commit `translateY = measured` and start the `240 ms` slide-up cleanly on
   the next animation frame (snapping immediately under reduced motion).
   `CustomizePreviewSection` keeps `QuickPanelPreview` mounted behind
   `ButtonAppearanceSheet` to avoid the blank flash and teardown/remount churn.
   On Galaxy S25+, Position open p99 dropped from `200 ms` to `36–44 ms` (p50
   `8 ms` → `5 ms`, GPU p50 `4 ms` → `1 ms`) and Appearance open p99 dropped from
   `109 ms` to `40 ms` (p50 `8 ms` → `6 ms`, GPU p50 `3 ms` → `2 ms`), with both
   sheets gliding smoothly at 120 Hz.
2. **Identifiers → Image tab switch briefly enlarging and flickering the preview:**
   On Android when `PairedActionFooter` uses Jetpack Compose (`NativeSurfaceHost`
   with `matchContents={{ vertical: true }}`, such as Traditional Chinese
   `更換相片` / `重設構圖`), the host previously had no `minHeight`. Switching
   from Identifiers to Image shrank `ButtonCustomizeControls`'s `toolHeight` by
   `58 dp` synchronously while `PairedActionFooter` reported `0 dp` until async
   Compose measurement finished ~116 ms later, spiking `previewSlotHeight` by
   `+48 dp` (`359.8 dp` → `407.8 dp` → `359.8 dp`) and enlarging `QuickPanelPreview`
   before snapping back. `PairedActionFooter.android.tsx` and
   `ActionButton.android.tsx` now reserve `minHeight` (`48 dp` compact / `56 dp`
   large) synchronously on `NativeSurfaceHost`, keeping `previewSlotHeight`
   pixel-locked across tab switches.

On QPBC Dev in Dark (Galaxy S25+), validated and inspected `buttons-icon-preset`,
`buttons-position-both-apart`, and `buttons-appearance-dark` (`0` differences),
and passed fresh (`86` taps) and saved (`18` taps) English Buttons journeys
exercising Q5 custom icon selection, Position draft/Back/Confirm, and Appearance
Full preview/Parts/Cancel/Confirm. Light theme, alternate widths, reduced motion,
and the other navigation mode remain unverified on device.

### Button selection spacing, chip tray, empty state, and keyboard

Selected chips previously stacked 8 dp `rowGap` onto a 48 dp touch wrapper
around each 32 dp pill, creating 24 dp vertical gaps and clipping row 3 cleanly
at an exact 2-row cap with no overflow cue. Step 4 also showed the red
empty-selection error on first arrival alongside the neutral guidance card, and
adding a custom Button reopened the soft keyboard when Q5 dismissed because
search kept native focus.

`SelectedButtonChip` now wraps the 32 dp pill tightly with non-overlapping
4 dp `hitSlop` (`40 dp` vertical reach), and `SelectedButtonChips` frames
selected chips in a recessed `colors.surface` tray with `8 dp` horizontal and
vertical gaps. Up to two rows (`92 dp`) hug cleanly without extra chrome;
exceeding two rows while the keyboard is closed caps the viewport at `106 dp`
(2.5 rows so row 3 visibly peeks into a bottom `ScrollFadeOverlay`, with a top
fade when scrolled), shows a compact localized `Selected {{count}}` header and
scroll cue, and auto-scrolls to the newest chip on add. First landing with zero
Buttons shows only the neutral guidance card while **Next** stays disabled;
after selecting and clearing all Buttons (or clearing pre-selected Buttons),
the inline error replaces the guidance in the top slot above the catalog and
hides while searching, resetting if leaving Step 4 with zero Buttons. Tapping
**Add “…”** blurs search and dismisses the keyboard before opening Q5 so the
keyboard stays closed on both confirm and cancel. Updated `Q1`, `Q1b`, `Q2`,
`Q3`, `Q4`, and `Q5` across both Dark and Light themes in `qpbc-ui-revamp.fig`
and inspected the exported frames.

On QPBC Dev in Dark, validated and inspected Step 4 states across `en`,
`zh-TW`, and `es` (including the 2-row compact tray in `zh-TW` and the 3-row
overflowing tray with `Selected 5`, scroll cue, and peeking row in `en`). Fresh
and saved Buttons journeys passed in English, verifying initial empty guidance,
select-then-clear error replacement, chip selection and overflow tray, and
keyboard dismissal across Q5 cancel and confirm. Host tests and `npm run verify`
cover both themes, all three languages, narrow/wide viewports, tray spacing and
overflow cues, deferred error transitions, and keyboard dismissal. Light theme,
alternate widths, and the other navigation mode remain unverified on device.

### Progress bars

Calibration previously jumped between steps. F5 restarted its counter during
Gallery writes. Both bars now ease out over 250 ms from the current fill.
Next and footer Back move the calibration bar only when the step changes.
F5 counts created images once and holds the full count while saving. Result
waits for both the final fill and successful writes. Reduced motion updates
immediately. The resting frames in both OpenPencil themes are unchanged.

On QPBC Dev in Dark, recorded Grid → Alignment → Grid and a nine-image
export. The fill moved in both directions during calibration and reached
100% once before Result. Inspected and validated nine Grid and F5 captures
across all targets and languages. Fresh and saved journeys passed for Controls
in Spanish, Buttons in Traditional Chinese and Controls + Buttons in English.
Host tests cover both themes, 320/390/600 dp
widths, rapid reversals, reduced motion, both completion orders, retries and
unmount. Light, reduced motion, alternate widths and the other navigation
mode remain unverified on device. Gallery writes were simulated.

### Bottom sheet dismissal

Pressing **Got it** in T4 used to remove the sheet immediately. Android now
slides the sheet and footer down together before calling the selected action.
This also covers S5, Q7, R4, R7 and A8 help, Q5 **Add**, and Position
**Confirm** and **Cancel**. The resting frames in both themes are unchanged.

Compared before and after recordings of T4 in Dark, Traditional Chinese.
Checked repeated taps, reopening, swipe, backdrop and Android Back on QPBC Dev.
Fresh and saved Buttons journeys passed in English, including icon selection
and Position draft checks on the fresh path. Validated and inspected Spanish
`mode-help`, `buttons-icon-preset` and `buttons-position-both-apart` in Dark.
Host tests cover competing actions during dismissal, reopening, failed native
requests, both themes, all three languages and 320/390/600 dp widths.
Light, reduced motion, alternate widths and the other navigation mode still
need device checks.

### Mode selection motion

Swiping T1–T3 used to move the row at most 64 dp, replace the center card
and slide the row back. The three cards now follow the drag, scaling and
brightening toward the center. A short drag returns to the same choice.
Arrows and side card taps use the same easing. The title, status and dot update together on
settle. Both themes retain their OpenPencil resting frames and T4 mini cards.

Compared QPBC Dev recordings before and after in Dark. Checked short drags,
looping, rapid arrows, reversals and Android Back. Validated and inspected
`target-controls-saved`, `target-loop` and `mode-help` in all three languages.
Host tests cover interruption, Continue during a slide, reduced motion,
both themes and 320/390/600 dp widths. Light, reduced motion, other widths
and the alternate navigation mode still need device checks.

### Tap to select a mode

In T1–T3, tap either side card to bring it to the center. Each tap follows
the card under the finger at touch-down. Tapping the outgoing card reverses
the slide. Tapping the current destination leaves it alone. Only Continue
advances. Swiping can start on any card. T4 and both galleries are unchanged.

Checked side taps, looping and center taps on QPBC Dev in Dark in all three
languages. In English, reviewed a recording of rapid taps and reversals,
tested a swipe and a short drag from a side card, and checked Android Back
mid-slide from the landing flow. Host tests cover both themes, 320/390/600 dp,
reduced motion and Continue mid-slide. Light, reduced motion, other widths
and the alternate navigation mode remain unverified on the phone.

### Shared dialog headers

L2 and X2 previously placed the title below a 44 dp icon box. All four
`Surface / Dialog` tones now center a 20 dp icon beside the title without
a separate background or border.
Checked 10 instances per theme in OpenPencil, including the L2 badge and
wrapped X2 title. QPBC Dev Dark captures covered announcement, progress,
success, storage recovery and Good Lock fallback in all three languages,
plus the English update offer and error. Light and alternate viewport
sizes remain unverified on device.

### First launch after 1.x

[ADR-0002](../docs/adr/0002-qpbc-2-upgrade-notice.md) supersedes the original
reset choice. A clean 2.0 install and a direct upgrade now share one L2 dialog
with three highlights, the 1.x note and **Got it**. O16 is storage recovery
only. Both L2 frames were updated and checked in Dark and Light. Host tests
cover storage interruption, relaunch, replacement highlights and localized
dismissal. QPBC Dev captures of `home-announcement` and `home-storage-error`
passed in Dark for all three languages. Light device captures and a real Play
upgrade remain separate checks.

## OpenPencil section index

Use these anchors to jump directly to the authoritative frames in `qpbc-ui-revamp.fig` (both `Dark theme` and `Light theme`):

### Light theme
Palette `QPBC · Caramel cream` (`Foundation · Light` + `Components · Light`); keep photos, crops, and identifier settings palette-independent.

### Panel grid
`Components · Dark` / `Components · Light` → `Quick Panel card and target examples` (`40 px` reference cells; `Quick Panel card` master drives `T1`–`T4`).

### Calibration navigation
`Normal Flow / 3. Calibration` — all steps use `Navigation / Calibration header` with Back arrow and optional Help; footer Back returns to the previous step.

### Calibration target
`Normal Flow / 2. Choose target` (`T1`–`T4`) and the `Target` property of `Navigation / Calibration header` across Steps 1–7.

### Outer area tutorial
`Normal Flow / 3. Calibration / Step 2 · Confirm outer area` (`S4`–`S5`, "Get the best crop" sheet).

### Outer area preview
`Normal Flow / 3. Calibration / Step 3 · Select Controls` (`S6`–`S7`, Peek modal cropped to confirmed outer bounds).

### Button selection
`Normal Flow / 3. Calibration / Step 4 · Select Buttons` (`Q1`–`Q5`, including `Q1b` custom chip and `Q5` icon picker) & `Error UIs / 3. Calibration · Errors`.

### Snapping grid
`Normal Flow / 3. Calibration / Step 5 · Set snapping grid` (`Q6`–`Q7`, `1–8` steppers and grid guide sheet).

### Panel alignment
`Normal Flow / 3. Calibration / Step 6 · Align panels` (`R1`, `R1b`, `R2`, `R4`, `R8`) & `Error UIs / 3. Calibration · Errors` (`R3` overlap).

### Layout review
`Normal Flow / 3. Calibration / Step 7 · Review layout` (`R5`, `R7`) & `Error UIs / 3. Calibration · Errors` (`R6` bounds repair).

### Customize 3
`Normal Flow / 4. Customization` (`Shared · Choose background` `P1`/`F1`/`F2`, `Mode 1–3` `A1`–`G7`), `Error UIs / 4. Customization · Errors`, and `5. Export & Result` (`F5`–`F7`, `X1`–`X2`).
