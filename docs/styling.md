# Current UI styling baseline

This describes the existing UI, not a constraint against the approved UI revamp.
Replace this baseline when the new design system is implemented; preserve the
behavior in [product behavior](product-behavior.md) and [architecture](architecture.md).

This app should feel like a focused Samsung Quick Panel workbench: dark,
phone-first, preview-heavy, and calm until the user is adjusting calibration
geometry. Use this file when adding or restyling app components.

This guide is based on the current screens in `src/features/quick-panel`, the
AniUI primitives in `src/components/ani-ui`, and the legacy captures on
`Legacy UI · Screenshots & flows` in
[qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig).

## Approved design authority and handoff

The sections below document the legacy implementation baseline. Approved UI
revamp work uses the Foundation and Components pages for each theme in
[qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig) (via OpenPencil
MCP) and the locked UX decisions and phase tracker in
[ui-revamp-progress.md](../design/ui-revamp-progress.md).

The [Caramel cream palette](../design/ui-revamp-progress.md#light-theme)
pairs a warm `#FFFCF5` to `#FBEEDC` canvas with `#352219` text, `#733A1A`
primary actions and `#F9E3C8` selected rows. Its colors apply to the app UI.
The photo and identifier settings still determine the exported artwork.

## 2.0 Foundation tokens and system appearance (`src/theme`)

- `src/theme/tokens.ts` and `global.css` map both frozen Foundation boards
  (`QPBC Revamp` Dark charcoal/plum `#14141A` → `#251A31` and `QPBC · Caramel cream`
  Light `#FFFCF5` → `#FBEEDC`) into one typed semantic contract covering colors,
  states, spacing, radii, touch metrics (`48 dp` target, `8 dp` gap, `48`/`56` actions,
  `430`/`460`/`520` max widths), typography (`Inter` weights `400`/`500`/`600`/`700`
  linked natively via `expo-font` with automatic system CJK fallback), target
  illustration tokens, calibration UI vs bright screenshot-overlay tokens, and
  scheme-invariant artwork constants (`#FFFFFF`, `#666666`).
- `actionSecondary` / `actionSecondaryBorder` remain separate semantic keys from
  `configurationRow` / `configurationBorder`. Light's extra `Quick Panel / Track`
  (`#8F4214`) and `Quick Panel / IdleStroke` (`#EBDDCB`) roles resolve explicitly in
  Dark to `CanvasEnd` (`#251A31`) and `Border` (`#342C44`) to match the frozen
  Dark `Quick Panel card` master and `Quick Panel targets` modes.
- `ThemeProvider` follows the device system appearance at cold launch, runtime
  updates, and foreground resume with a deterministic `"light"` fallback when
  unset (`null`, `undefined`, or `"unspecified"`), synchronizing the vertical
  `AppGradientBackground`, root `expo-system-ui` background, `expo-splash-screen`
  light/dark backgrounds, `expo-status-bar`, `expo-navigation-bar`, and Expo UI
  `NativeSurfaceHost` surfaces without storing any theme override or switcher.
- Development builds include `/theme-reference` (`src/app/theme-reference.tsx`)
  to inspect all foundation tokens, Inter weights, measured Traditional Chinese
  fallback, `@expo/ui` Host surfaces, and real Android navigation insets in
  either system scheme, and `/expo-ui-probe` (`src/app/expo-ui-probe.tsx`,
  `src/dev/expo-ui-probe/*`) to validate universal `@expo/ui`, Jetpack Compose
  escape hatches, sheets/dialogs, and React Native gesture/capture boundaries
  on Android across both themes, `320`/`390` logical widths, Gesture and
  three-button navigation, and all three locales. See
  [Ticket 04 findings](../.scratch/qpbc-2-0-0/expo-ui-probe-findings.md) for
  the proven adoption choices (Jetpack Compose `Button`, `Switch`,
  `ModalBottomSheet`, and `BasicAlertDialog` behind typed QPBC interfaces;
  universal `TextInput` inside a centered `weight(1)` row and `List.ForEach`
  for native lists; React Native fallbacks for custom sliders, Lucide-heavy
  icon/catalog grids with scroll fades, Appearance `D1`–`E7` IME-pinned sheet,
  and all gesture/export capture surfaces).

## Shared 2.0 UI library (`src/components/ui`) and component gallery

- `src/components/ui` implements the minimum proven shared 2.0 primitives and
  layout shell behind typed QPBC interfaces with zero workflow, store, storage,
  router, or AniUI dependencies:
  - `AppText`: typed Inter typography roles (`hero`–`micro`), semantic tones,
    and optional `tabularNums`.
  - `CompactStepper`: `48 dp` tall integer stepper (`1–8` limits) with `34 px`
    `SurfaceActive` (`SurfacePressed` on press) circular `−` / `+` controls
    inside independent `48 × 48 dp` hit targets, `0.4` opacity at min/max
    limits, `Highlight` vector strokes, and bold tabular `20/26` value readout.
  - `IconAction`: `48 × 48 dp` minimum touch target (`8 dp` minimum gap),
    optional hug-contents label (e.g. `Help`), Lucide icon, and
    `default`/`pressed`/`focused`/`disabled`/`busy`/`selected`/`error` states.
  - `ToggleRow` gives the entire labeled row one switch action. Its
    passive Android Compose switch uses Highlight and OnAction when on,
    SurfaceActive and BorderStrong when off. Scale the track to about
    44 × 26 dp. Keep the Lucide icon at 18 dp, the label at 15/21 medium
    and the minimum row height at 56 dp. Allow wrapped labels.
  - `SearchInput`: `48 dp` tall (`ActionRadius: 16`), inset `Canvas` fill,
    `1 px` `Border` or `2 px` `Focus` ring, leading `18 px` search glyph,
    vertically centered `15/20` Inter `TextInput`, and `48 × 48 dp` clear
    trigger (`lucide:x`) visible while non-empty.
  - `SegmentedControl`: `48 dp` container (`SurfaceElevated`, `1 px` `Border`,
    `ActionRadius: 16`, `4 dp` inset) with equal-width `RadiusSmall` (`10 dp`)
    tabs (`SurfaceActive` + `BorderStrong` + `Highlight` label when selected).
  - `InlineNotice`: full-width rounded notice card for `error` (`ErrorSurface`,
    `1 px` `Error` stroke, `18 px` `circle-alert`, `13/18` `Ink`) and `info`
    (`Surface`, `1 px` `Border`, `13/18` `Secondary`) feedback states.
  - `ScrollFadeOverlay` & `useScrollFade`: non-interactive bottom gradient
    interpolating opacity from `clamp(remainingScroll / 32, 0, 1)` (or `150 ms`
    cross-fade under Reduce Motion) for bounded lists and icon grids.
  - `ActionButton`: `primary`, `secondary`, and `destructive` variants at
    `56 dp` (`large`) and `48 dp` (`compact`) with `16 dp` radius and edge or
    inline (`trailingIconPlacement="inline"`) trailing icons; uses Jetpack
    Compose `Button`/`OutlinedButton` inside `NativeSurfaceHost` on Android for
    standard screen actions and delegates custom slots/states (`trailingIcon`,
    `busy` spinner, focus ring, `selected`, `error`, `destructive`, or actions
    hosted inside native overlays) to the matching React Native implementation.
  - `PairedActionFooter`: equal `50/50` split with `12 dp` gap; uses Jetpack
    Compose `Row` + `weight(1)` for short single-line pairs and flex-stretched
    React Native pairs whenever labels wrap on narrow widths or long translations
    so both buttons always grow to identical height.
  - `QuietToolbar`: `48 dp` minimum height with `48 × 48 dp` Back action,
    optional centered title/subtitle, and hug-contents `Help` trigger.
  - `ScreenShell`: anchored header and footer (`48 dp` minimum bottom clearance
    plus safe-area inset for Gesture and Three-Button navigation), `24 dp`
    horizontal inset, `430`/`460`/`520` max-width caps, vertically centered
    middle content with bounded scroll overflow, keyboard avoidance, and Android
    Back ownership.
  - `AppDialog`: 4-tone (`neutral`, `highlight`, `error`, `success`) `342 dp`
    max-width card (`28 dp` radius, `24 dp` padding, `44 × 44` icon well,
    optional tabular version badge, bounded scrollable body slot, optional
    actions) hosted in Jetpack Compose `BasicAlertDialog` on Android, supporting
    dismissible, strictly non-dismissible (`dismissible={false}`), and
    Back-only exit (`dismissOnBackPress` + `dismissOnClickOutside={false}` +
    `onBackPress`, used by `StartupResetDialog`) modes.
  - `AppBottomSheet`: `28 dp` top-radius scrollable sheet hosted in Jetpack
    Compose `ModalBottomSheet` on Android with custom `40 × 4` `BorderStrong`
    drag handle, bounded scrollable content (or `scrollable={false}` when an
    inner viewport such as Q5's `204 px` icon grid owns scrolling), anchored
    footer CTA, and automatic Gesture / Three-Button navigation and IME insets.
- Development builds include `/component-gallery` (`src/app/component-gallery.tsx`,
  `src/dev/component-gallery/*`, `__DEV__`-guarded) to exercise every shared
  control, state (`default`, `pressed`, `focused`, `disabled`, `busy`,
  `selected`, `error`), `320`/`390`/`Wide`/`Short` viewport preset, keyboard
  input, Android Back ownership, and `en` / `zh-TW` / `es` copy across Dark and
  Light themes.
- **Requesting a new 2.0 component variant:**
  1. Keep one-off feature artwork or single-screen layouts inside the owning
     feature directory; do not add single-use controls to `src/components/ui`.
  2. Confirm whether an existing `src/components/ui` prop, tone, or `src/theme`
     token already covers the need and inspect the frozen OpenPencil
     `Components · Dark` and `Components · Light` pages read-only for the exact
     metrics and states.
  3. When two or more workflows need a new variant (or a frozen shared
     OpenPencil component is entering its first real screen), add a typed prop
     or primitive under `src/components/ui` with zero feature/store/router/AniUI
     imports, following Ticket 04's Android adoption choices behind the same
     public interface.
  4. Demonstrate the new variant in `/component-gallery` across Dark and Light
     themes, `en`/`zh-TW`/`es`, narrow (`320 dp`) and short layouts, and verify
     with `__tests__/ui-components.test.tsx`, `__tests__/eslint-boundaries.test.ts`,
     and `npm run verify`.

These sources govern visual migration; [product behavior](product-behavior.md)
and [architecture](architecture.md) remain the behavioral contracts (noting
that legacy Default mode has been retired in favor of Controls only, Buttons
only, and Controls + Buttons). Repository PNGs are static references; inspect
live variables, components, and exports via OpenPencil MCP and verify on device.

## Core direction

- Keep the UI phone-first. The S25+ captures on `Legacy UI · Screenshots & flows`
  are the legacy layout baseline.
- Keep the background dark aubergine/black. The user-selected image and Quick
  Panel preview should carry the visual energy, not the chrome.
- Use white text, zinc supporting text, and low-opacity borders for structure.
- Use color only for meaning: white/black actions, green confirmation, amber
  help/selection/examples, red errors, emerald success, orange advanced panel
  boxes, green calibration rectangles, red/blue grid examples.
- Favor dense, stable workflow screens over decorative layouts. Most screens
  should be a centered phone column with a persistent footer action area.

## Shared layout

Across the app, center each content group vertically in the space available
to it. Measure after safe areas, the keyboard, fixed headers and footers.
Split spare height equally above and below the group, keeping its internal
spacing intact. Recalculate when text wraps or the viewport changes. When
content no longer fits, start it at the top and allow scrolling so the first
and last items stay reachable. Opening an overlay keeps the underlying
layout and scroll position unchanged.

For [all calibration screens](../design/ui-revamp-progress.md#calibration-spacing),
add 8 px of `SpaceSmall` top padding to `Step copy` on each header instance.
This brings the gap between the progress track and title to 18 px.
Keep the top bar and progress track in place.

All seven calibration steps use a 22 px `lucide:arrow-left` in a
48 × 48 px Back trigger. Keep the arrow in place with or without Help.
The shared `QuietToolbar` reserves the measured trailing width on both sides
of a centered title. Below 370 dp the calibration Help trigger keeps its
localized action name and shows the icon alone. `CalibrationHeader` uses
a 4 dp progress track and one number for all alignment panels. Use the bright
outer overlay in both schemes. Keep S5 diagrams inside two equal-width cards
with a 12 dp gap, and bound their height inside the sheet scroll area.

In S6, use **Peek** with a 16 px eye icon, a 6 px gap and 12 px
side padding. Keep the 48 px height and let the width fit the label.
Use the compact label on `IconAction`. Place the four switches in a shared
16 dp radius SurfaceElevated group with 1 dp dividers. Keep 12 dp above
and below the group. The 13/18 minimum-selection note changes from Muted
to Error in place when the last Control is turned off.
Center the whole Controls section between the header and footer. At 390 × 844,
the available region spans y = 200–748. The 317 px section spans
y = 315.5–632.5 in S6 and behind the S7 scrim.

In [S7](../design/ui-revamp-progress.md#outer-area-preview), center the
confirmed crop over the scrim. S4 and S5 show a 233 × 504 px screenshot
with a 213 × 395 px selection at (10, 73). Clip S7 and Q6 to that selection
with `RadiusSmall` corners. Preserve its aspect ratio and draw the green
`Calibration / Outer` stroke outside the crop. At 390 × 844, S7 fits the
crop and its 2.5 px stroke into 504 px of height. Use the theme scrim at 74% opacity. Omit handles and labels.

In [Q1–Q5](../design/ui-revamp-progress.md#button-selection), keep search
and Peek on one 48 px row with a 12 px gap. At 390 px wide, allocate 252 px
to search and 78 px to Peek. Let search fill the remaining width as the label
changes. In Normal Flow (`Q1`, `Q1b`, `Q2`, `Q5`), let the `Button selection`
area fill the center region between header and footer (`16 px` `SpaceMedium`
outer and inner gaps), wrap compact `32 px` tall `Chip / Selected button` pills
(`8 px` horizontal padding, `5 px` inner gap, `MicroSize` `12 px` label,
`13 px` `×`, independent `48 dp` hit target) with `8 px` horizontal gaps,
`8 px` vertical container padding, and `24 px` vertical row gaps (`56 dp`
wrapped row pitch so wrapped rows keep an `8 dp` buffer between hit areas), and
color-code chips by source: cool sky blue (`Chip / Built-in surface` `#18293D`,
`border` `#3A6496`, `accent` `#7CC0FF`, `pressed` `#213752`) for built-in
Buttons and warm amber (`Chip / Custom surface` `#302518`, `border` `#755730`,
`accent` `#F0C37A`, `pressed` `#3F301F`) for custom Buttons. Apply flex (`grow: 1`,
`overflow: hidden`) to the `Catalog list` below so it fills the remaining height
with as many `56 px` rows as fit (7 full rows in `Q1`, 5 full rows plus a
peeking 6th row under a soft `28 px` bottom scroll fade in `Q1b` at 390 × 844),
with a trailing checkmark
only on selected rows. At 390 px, `Q1b` shows Wi-Fi, Bluetooth and the amber
Shazam chip on the first row, then Quick Share and Mobile Data on the second. In `Q2` and behind `Q5`, render `"Add “{{label}}”"` as a
single-line `56 px` row with no subtext. In `Q5` (`Choose Button icon` sheet),
omit the Preview card, replace `"Scroll for more"` with a `16 px`
`lucide:chevrons-up-down` icon beside the count, size `Icon grid viewport` to
`204 px` (`overflow: hidden`) so 3 full rows and a peeking 4th row appear, and
overlay a non-interactive (`pointerEvents="none"`) `38 px` bottom fade gradient
matching `Surface` (`#1B1822` `0% → 62% → 100%`). Drive the bottom fade's
opacity smoothly from remaining scroll distance (`clamp(remainingScroll / 32, 0, 1)`
via UI-thread scroll interpolation, or a `150 ms` cross-fade under Reduce Motion)
so the shadow eases out gradually at the end of the list instead of disappearing
abruptly. Error screens (`Q3`, `Q4`) keep their existing `14 px` vertical
spacing while sharing the compact built-in/custom chip component.

In [Q6 and Q7](../design/ui-revamp-progress.md#snapping-grid), give Columns
and Rows equal widths. Use `1 - 8` with spaces around the hyphen in the
instruction and Help text. In the 12 px gap, center five decorative `Highlight` dots
vertically on the − and + icons. Space the centers 8 px apart. From the middle
outward, use diameters of 4, 3 and 2 px at 64%, 36% and 18% opacity.
Place each 18 px label line 2 px above its stepper. Use a bold 20 px value and
34 px `SurfaceActive` circles inside 48 × 48 dp targets. Keep the row background
clear and leave 16 px before the standard Back and Next pair.
Center the same crop as S7. At 390 × 844, allow 438 px of height including
the 2 px green stroke. Scale the dot positions with the crop.
In the 4 × 8 example, place dot centers at each interior quarter of the
green rectangle’s width and each interior eighth of its height.

In [Step 6](../design/ui-revamp-progress.md#panel-alignment), keep the
step count in the toolbar. Center the panel count (13/18 semibold, Secondary)
12 px below the image. At 390 × 844, the 213:395 crop is 406 px tall, or
340 px with the overlap notice. Center the 2 px green stroke on the crop
boundary. Use that same line for the snapped outer edge and handle centers.
Keep the 21 interior Q6 dots and the 3 px inset on either side of each
interior line in these examples. Draw each confirmed panel with a 2 px
`Calibration / Completed` stroke, 15% tint and centered orange name label.
Draw the active box above them with its icon, name and four handles.
For longer labels such as Spanish “Datos móviles”, reduce horizontal padding
to 3 px per side in the alignment and review captions when needed. Keep the
full name visible without moving the panel edges.

In [R5](../design/ui-revamp-progress.md#layout-review), center the R2 crop
between the instructions and footer. At 390 × 844, the 406 px crop has 71 px
above and below it. Use the completed style for all nine panels.

R7 uses R4’s comparison cards with 141 × 106 px diagrams.
Center the 6 px dots in the 12 px gaps between orange box outlines.
In Too high, shift only the middle box up 6 px and use a dashed red outline.
The 202 px row sits 20 px above Got it. Keep 48 px below the button.
At 390 × 844 the sheet is 456 px tall.

In R4, the 220 px diagram row fills the sheet content slot. Leave 20 px before
Got it and 48 px below it. The sheet is 474 px tall at 390 × 844.

Use the legacy three-stop layout with the theme’s `Control / Slider` surface.
At 342 × 90, inset the 6 px track 16 px per side. Use `Highlight` for the fill
and 2 px thumb ring, `BorderStrong` for the remaining track, and 8 px dots
for stops beyond the thumb. Set Low, Balanced and Strong below the track
in 12/16 type. Emphasize the selected label in bold `Ink`. Keep the middle
label and Balanced thumb centered as the track width changes.

Center the [selected target](../design/ui-revamp-progress.md#calibration-target)
(`Highlight`, 15/20 semibold) 2 px above the step count (`Muted`, 12/16
semibold). Reserve equal space at both ends of the toolbar. Use 48 px
per side without Help and match the measured Help width when present
(74 px in English). The toolbar has a 48 px minimum height. Let it grow
when the name or counter wraps. Keep each panel count together where possible.

On import, place the 144 × 312 px screenshot
at the left margin. Leave 20 px before the 178 px right column. Center the
instruction or loading message (16/22, semibold) without an icon.
At 390 × 844 the row spans y = 314–626, leaving 114 px above and below, with
a 176 × 34 px soft radial shadow (`Soft shadow beneath the screenshot`)
centered beneath the screenshot at (8, 626) in S1–S3 so it floats above
the canvas like the carousel card in T1–T3.
S2 keeps the example at full opacity. Center a 24 px dark-grey (`Canvas` at
72% opacity) spinner in the disabled 56 px action in place of its label.
S3 centers the error (`Error`, 16/22 semibold) and retry guidance
(`Secondary`, 15/20) as one block, with 8 px between them. Leave the
background clear. At 320 px wide, scale the full screenshot to 96 × 208 px,
leaving 156 px for text. Allow natural wrapping for larger type.

In [S5](../design/ui-revamp-progress.md#outer-area-tutorial), the title
and instruction each fit one line at 390 px in English. Both pairs of panels span 105 × 78 px. Align the green rectangle with
those bounds and draw its stroke outside. Inset the red dashed rectangle
5 px on every side and center the alert in the resulting 95 × 68 px box.

Use the [panel grid](../design/ui-revamp-progress.md#panel-grid) for all
illustrated layouts, including miniatures. For cell size `s`, a `w × h`
panel measures `w·s × h·s`. Center the eight equal circles at the centers
of the 4×2 cells. Set the radius of each 4×1 Control to half its height.
Reduce the common scale to fit smaller frames. In the Mode selection
carousel, use `0.45·s` for the corner radius of both the 4×2 Button box
and the 2×2 Button, including the side cards and Help backdrop. In both themes on T1–T3, keep the screen lightweight: use the 1-line `Explanatory line`
under `"Choose your target"` for the flexible-layout reminder, show only the
target name and calibration status cue (`8 px` `SpaceSmall` gap) below the
carousel, keep the carousel shadow aligned beneath the center card, and move
per-target breakdowns into the `Which target should I choose?` Help sheet (T4,
with 1-line row summaries, a `"Recommended"` badge, a quiet separate-layout
note, `48 dp` bottom clearance, and a dimmed backdrop aligned to T1).

Each theme’s [Quick Panel card](../design/ui-revamp-progress.md#panel-grid)
supplies all three cards on each target screen and the Help backdrop.
Light uses cream details, caramel outlines and the Light `Control / Track` color.
Scale its front uniformly for 26 px center cells and 21 px side cells.
Keep the 140 × 248 and 104 × 208 outer frames. The master uses the
sea photo from Customize A1 at 94% opacity. Align the sun and horizon
inside Media player and let the water continue into the lower Buttons. Keep the crop fixed
when switching targets. Dim inactive details and use the panel background
to cover inactive areas. The 34 × 62 Mini keeps its solid fill for legibility.

For [P1 (Choose background)](../design/ui-revamp-progress.md#choose-background),
use the same centered `Customize` + active target header (`y = 44..92`) and
anchored `56 px` primary footer CTA (`y = 740..796`, `48 dp` nav clearance) as
`A1`. Align the `180 × 184` `SurfaceElevated` (`32 px` radius) photo icon tile
to `F1`'s exact position (`x = 105, y = 246`), followed by the centered `Choose
background` title (`y = 466`) and the `48 dp` touch-safe inline `"Layout
calibrated. Wanna recalibrate?"` link row (underlined `Highlight`, `y = 504`).

Use the prominent `QuietToolbar` title for Customize and caption for the
target. P1, F1 and F2 reserve the same footer and copy space so the photo
tile stays put. F3 dims the still-mounted editor. F4 uses `AppDialog`
with the image-off icon and equal compact actions. A8 uses `AppBottomSheet`
with a 188 dp square and a 48 dp center slice.

The shared `PercentageSlider` follows the [slider probe](../.scratch/qpbc-2-0-0/expo-ui-probe-findings.md).
Use the editor’s 6 dp BorderStrong track, Highlight fill, 24 dp round Action
thumb, 48 dp hit area (`onResponderTerminationRequest` kept false so parent
sheet scrolls do not interrupt drags), and optional trailing `48 × 48 dp`
`lucide:rotate-ccw` per-axis reset button. Preview live changes and commit on
release (or inside a transactional sheet draft). `AppBottomSheet` supports an
optional `maxContentHeight` override so tall live-preview sheets such as
`ButtonPositionSheet` fit comfortably on normal heights while still scrolling
on short phones. The 200 ms underline and tool fades respect system reduced motion.
Host the crossfading Image and Identifiers tool layers inside a fixed-height
`StyleSheet.absoluteFill` slot (`144 dp` Image / `202 dp` Identifiers on normal
heights, `104`/`162 dp` on short screens `< 720 dp`) with a `flex: 1`
`ScrollView` inside Identifiers so switching tabs or toggling `Both`/`Icon`/`None`
never shifts preview bounds or `Export PNGs`. Below `360 dp` logical width,
give the longer `Identifiers` tab extra width and stack the `22 × 18` mode
symbols above the three `Show on Buttons` labels. Render identifier artwork
labels in shadow-free `Inter` `600` directly on React Native `Text` /
`Animated.Text` with `allowFontScaling={false}` and `maxFontSizeMultiplier={1}`.

For [Customize 3](../design/ui-revamp-progress.md#customize-3), use the
390 × 844 English frames and the matching Components page.
In both themes, render panel text without shadows at every scale, including
in Appearance samples and export tiles.
In both tabbed editors, place the 48 px tab strip at y = 480 and Export PNGs
at y = 740. Preserve the preview bounds across tabs. In both themes, omit the
`"Drag to pan · Pinch to zoom"` gesture hint on all Image screens (`A1`–`A6`,
`A8`, `F3`–`F4`, `F6`–`F7`), centering `Button image intensity` at `y = 571`
between the tab strip (`y = 528`) and compact actions (`y = 682`), and
centering the untabbed `A2` preview at `y = 171`. In Identifiers, place
the 48 px selector, Position and Appearance rows at y = 566, 624 and 682.
Adapt to available height and allow the tools to scroll if needed.
Use the shared Secondary action for Change photo and Reset fit, with text only.
Default and Focused use `ActionSecondary`, a 1 px
`ActionSecondaryBorder` and `Ink` labels. See the [theme values](../design/ui-revamp-progress.md#light-theme). Keep the focus ring.
Keep the 166 × 48 actions 10 px apart and
10 px above the 342 × 56 Export PNGs action.

Use `ConfigurationRow` and a 1 px inside `ConfigurationBorder`
for Position and Appearance. Keep Appearance color swatches right-aligned
against the trailing chevron regardless of whether three (`Both`: Circle, Icon,
Label) or two (`Icon`: Circle, Icon — e.g. `C3`, `C5`, `C6`, `E5`, `G6`)
swatches are visible. Keep the selector and unselected
cards on `SurfaceElevated`. Use `ConfigurationBorder` around Show on Buttons
and on unselected Arrangement and Light or Dark cards. Keep the 1.4 px
Arrangement outline and 1 px outlines elsewhere. Selected options use
`SurfaceActive` with a `Highlight` outline. Leave both presets
unselected in D7. Keep the configuration tokens separate from action colors.

Center each tab’s icon and label with a 6 px gap. Reserve a 22 × 18 px
icon slot so the Identifiers label stays still across modes. Repeat the
mode symbols beside the 13 px labels in Show on Buttons. At narrow widths,
give the longer tab more room and stack symbols above all three choices
if needed. Keep each tab a single touch target. Announce the selected
mode with Identifiers and treat its icon as decorative.

Size panel glyphs at `0.34·s` and scale their strokes proportionally.
Button circles have diameter `0.595·s`. Use the same cell size across
all spans within each preview. Set illustrated Button and Media player
labels to `0.18·s` with 1.2× line height. Fit long labels on one line
without changing icon size. Keep the surrounding editor on its type scale.

Keep both Arrangement cards the same size. Swap the horizontal slider for padding
in place. Fit the calibrated preview as one unit. Let settings scroll on
short screens while keeping the preview and footer accessible. In the
Appearance sheet, keep Cancel and Confirm above the keyboard.

In the 390 × 844 Appearance reference, start the picker sheet at y = 72
with Full preview in the header. Center each sample in a clipped 342 × 96 px
stage at (24, 158). E5b uses a 96 px square with an 11.43 px label. The dots
start at y = 264, 10 px below the stage. Keep the tabs at y = 278 and the
156 px wheel at y = 432. Use the same Light and Dark components throughout
Quick. Inside each card, place the circle at x = 20, semibold label at x = 52
and selected check frame at x = 122. Reserve the check space in both states.
If either label has less than 8 px clearance, compact both cards together.
Use an 8 px leading inset, 6 px circle-to-label gap and 4 px trailing inset
for the 32 px check frame. Stack the cards if larger type still needs space.

Both tabs use `Appearance / HEX input` at (204, 460), 162 × 48 px with
`SurfaceElevated`, `BorderStrong`, an unbound example color sample (independent
of interface theme tokens), the value and `lucide:pencil`.
Label it Icon color in Quick and name the selected part’s color in Parts.
Keep the separate full-width keyboard editor in E1–E2.
Center Quick and Parts in equal-width tabs. Show 12 × 12 px live part swatches
before Circle, Icon and Label. Give dark fills such as `#2E1C45` and black
a 1.5 px inside `Secondary` stroke. At 0% in D6, show the checkerboard,
dim the color picker to 45% opacity, display `"0% · Hidden"` in
`Muted` and place `"Circle hidden — raise opacity to preview color"` with
`lucide:eye-off` in the gap above the picker (y = 409). On D7 and D7b, place
live Circle and Label swatches beside `"Custom in Parts"` right-aligned on the
Circle and label header row (y = 338). Place the opacity label 23 px
below the picker and render all opacity tracks at 8 px height (`rounded = 4`)
with a theme-specific checkerboard pattern beneath a transparent-to-`Highlight` gradient.
In Quick, use Opacity for all parts. In Parts, name the
selected part. For different values, use the 80 px
Opacity by part group in D7 with a 48 px Match opacity target. Use `Muted`
for the names and `Appearance / Mixed opacity` (`#FFDAA8` in Dark, `#A64700` in Light)
only for the three semibold percentages. See the swatch and example in
[Foundation · Dark, section 05](../design/openpencil/foundation-dark.png).
Keep `Highlight` on Match opacity, Undo and the shared value in D7b.
Give the pending slider a secondary **Mixed** readout and a 48 dp Back
target beside its track. Undo replaces Back on adjustment. Keep the reset
status flexible so the 48 dp Undo action always has room for its full label.
Wrap each name and percentage together and let Match opacity move to its
own row on narrow screens or with larger type. Keep the preview and footer fixed
through the change to D7b. Announce the separate values before matching.
Stack the picker columns when less than 342 px is available. Allow longer
translated header actions to move to their own row.
Let the controls scroll.
Keep Restore defaults above the footer, including during HEX entry; after a tap,
swap it in place to `Appearance / Defaults restored` (`"Defaults restored · ↩ Undo"`,
48 px tall, D7c) without shifting the footer. Allow
it to wrap to two lines in Spanish at narrow widths or larger text sizes.
Keep the part name in the
opacity slider’s accessible label and announce the preview number and color.

In Position and Appearance, split the footer equally after the 12 px gap. With
24 px side margins at 390 px, each button is 165 × 56 px. For longer labels,
reduce horizontal padding or wrap the text and grow both buttons to the same
height. Keep both labels centered.

Use `ScreenShell` for migrated screens. The following rules apply to legacy `QuickPanelScreenShell` callers.

- Outer screen: `SafeAreaView` with `style={{ flex: 1 }}`.
- Horizontal padding: `px-5`.
- Header top padding: `pt-8`.
- Main column: `phoneColumnClassName`.
- Footer column: `phoneFooterClassName`.
- Default max widths:
  - normal: `max-w-[430px]`
  - `min-[480px]`: `max-w-[460px]`
  - `min-[600px]`: `max-w-[520px]`
- Footer separator: `border-t border-white/10`.
- Keep primary actions in the footer for calibration, mode selection,
  customize-with-image, and result screens.
- Use scrolling only when content can overflow on short phones. Do not add a
  scroll view just for wide screens.

Only use local `useWindowDimensions` or measured layout state for real fitting
problems: calibration canvases, image previews, export result grids, help-sheet
media, and landing example height.

## Backgrounds and surfaces

App background:

- Use `AppGradientBackground`: `#261E1E` to `#341F3A`.
- Avoid new decorative gradients, blobs, or image overlays behind app chrome.

Dark surfaces:

- Standard panel/card: `rounded-2xl border border-zinc-800 bg-zinc-900`.
- Glass panel: `rounded-2xl border border-white/10 bg-zinc-900/80` or
  `bg-zinc-900/90`.
- Preview frames: `rounded-2xl` to `rounded-[28px]`, black or near-black fill.
- Footer/screen dividers: `border-white/10`.
- Avoid heavy shadows. Depth should come from dark fill, subtle borders, and
  opacity.

Bottom sheets:

- Background: `#18181b`.
- Border: `#27272a`.
- Radius: `32`.
- Handle: `#52525b`, `48 x 6`.
- Backdrop opacity: `0.6`.
- Content padding: `px-5`, `pt-8` or the shared insets helper.
- Sheet titles: white `text-lg font-semibold`.
- Sheet body: `text-sm leading-6 text-zinc-300`.

## Radius scale

- Buttons, inputs, alerts, inline labels: `rounded-md`.
- Small chips and footer control panels: `rounded-xl`.
- Product cards, previews, helper buttons, success panels: `rounded-2xl`.
- Bottom sheets and large tutorial cards: `rounded-3xl` or `borderRadius: 32`.
- Full circular controls and resize handles: `rounded-full`.

Keep nested radii concentric. If a child sits inside a padded rounded parent,
its radius should be smaller than the parent.

## Typography

Use `Text` from `src/components/ani-ui/text.tsx` unless a React Native primitive
is required.

- App title / landing title: `text-2xl` to `text-4xl`, `font-semibold` or
  `font-extrabold`, white.
- Subpage title: `text-2xl font-semibold leading-7 text-white`.
- Card title: `text-lg font-semibold text-white`.
- Body copy: `text-sm leading-5` or `leading-6`.
- Secondary copy: `text-zinc-400`.
- Sheet body copy: `text-zinc-300`.
- Labels and helper headings: `font-semibold`.
- Grid/control metadata: `text-xs` or `text-[10px]`, uppercase when it improves
  scanning.

Do not make routine screen headings larger than the screenshot baseline. The
main object is usually the phone preview or calibration canvas, not the title.

## Buttons and actions

Start with `Button` from `src/components/ani-ui/button.tsx`.

Main actions:

- Primary start/import/back/re-import: `bg-white`, text `font-semibold
  text-black` or `text-zinc-900`.
- Secondary dark action: `bg-black`, text `font-semibold text-white`.
- Confirm/next/export: `bg-green-200/90`, text `font-semibold text-green-900`.
- Destructive/error actions should use the existing AniUI destructive variant
  unless the screen already has a stronger local pattern.
- Disabled/loading: rely on `Button` opacity and loading state first.

Sizing:

- Default button minimum hit area is `min-h-12 min-w-12`.
- Full-width footer button: `w-full`.
- Two-up footer buttons: parent `flex-row gap-3 py-4`, each button `flex-1`.
- When equal-width labels need stable layout, use `px-0` on the button and
  `w-full` on text.

Avoid one-off colors for actions. If a new action color is needed, it should
represent a new semantic state used in more than one place.

## Icons and helper actions

- Use `@react-native-vector-icons/lucide` for header/action icons.
- Header icon hit area: `h-11 w-11`.
- Default header action: `rounded-full bg-white`, black icon.
- Helper action: amber-accent dark surface:
  - `rounded-2xl border border-[#f3c992]/35 bg-[#2c2328]`
  - icon `#f5d6aa`
  - pressed: `scale-95 border-[#f3c992]/55 bg-[#34282f]`
- First-time helper attention uses soft amber pulse rings. Respect reduced
  motion through the existing hook.

## Cards and previews

Use cards for actual content containers, not for whole page sections.

- T1–T3 use `ScreenShell` with a full-width carousel, 24 dp header and footer
  insets, `SurfaceElevated` frames and 54% side opacity. Scale the 390 × 260
  stage uniformly on small phones. Keep both `IconAction` chevrons at 48 dp
  and the dots at 7 dp (9 selected). T4 uses `AppBottomSheet`.
- Image picker card: `rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-8`.
- Calibration empty card: `rounded-2xl border-zinc-800 bg-zinc-900`, responsive
  max width from the existing classes.
- Result screen (X1–X2): migrated to `ScreenShell`, `ActionButton` (`56 dp`
  primary with inline `external-link` + `56 dp` secondary), `ScrollFadeOverlay`,
  and `AppDialog` (`Tone=Neutral`), replacing the legacy emerald card with a
  frameless `RadiusLarge` (`24 dp`) shadowed tile grid, translucent `Canvas`
  `01..NN` order pills (`Highlight`), panel-name-only `13/18` labels, accent
  radial glow, and concentric check emblem.
- Preview images should use `expo-image`.
- Preview frames should preserve aspect ratio with explicit `aspectRatio`,
  measured width, or the existing geometry helpers.

## Calibration and geometry colors

These colors are functional, not decorative.

- Default outer rectangle: emerald/green line and handles.
- Active Controls: purple. Active Buttons: blue. Completed panels: orange.
- Advanced outer/grid confirmation: green outline.
- Snap/grid dots: low-opacity white.
- In Q7, use two equal cards with the same Quick Panel crop. Center four
  orange vertical guides and eight blue horizontal guides on the grid spaces
  in their respective cards. Number columns across the top and rows down the left.
- Supported panel overlays should stay translucent so the screenshot/image is
  still readable.

Do not reuse calibration colors for generic app decoration. They teach the user
what can be moved, resized, or confirmed.

## Notices and errors

- Success/notice inline message: `rounded-md bg-green-500/15 p-3 text-sm
  text-green-100`.
- Error inline message: `rounded-md bg-red-500/15 p-3 text-sm text-red-100`.
- Completion/success panels may use emerald if the whole screen is a success
  state.
- Keep messages close to the action area or the preview they describe.

## Responsive rules

- Preserve the normal phone layout first.
- Use shared class constants for structural width limits.
- Keep bottom actions outside scroll content when the workflow depends on a
  stable action area.
- For Fold/tablet widths, prefer a centered phone-like column. Add a new wide
  layout only when the current centered layout wastes the task-critical content.
- For short screens, shrink media/previews with measured available height
  before shrinking text or hiding actions.

## Reuse checklist

Before adding a component or style:

1. Can an existing screen shell, AniUI component, help sheet, header, button, or
   card pattern do it?
2. Is the color semantic and already present here?
3. Is the radius from the scale above?
4. Does it fit inside the centered phone column and footer pattern?
5. Does it keep a 44-ish point touch target for controls?
6. Does it use `expo-image` for raster images?
7. Does it avoid `useMemo`, `useCallback`, and `React.memo` outside AniUI?

If the same class string appears in two real places, extract a small shared
component or constant. If it appears once, keep it local.

## Token guidance

Current reusable theme values live in `global.css` and AniUI variants. Prefer
semantic classes such as `bg-primary`, `bg-secondary`, `text-muted-foreground`,
and `border-border` inside base components. Feature screens may use the
established product colors above when they are part of the current flow language.

If a repeated raw color becomes app-wide, promote it to `global.css` and verify
that Uniwind generates the intended utility classes before replacing call sites.

Skipped: a full token migration. Add it only when repeated raw colors start
causing real drift.
