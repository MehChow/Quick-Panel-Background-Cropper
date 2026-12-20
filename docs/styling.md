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

These sources govern visual migration; [product behavior](product-behavior.md)
and [architecture](architecture.md) remain the behavioral contracts (noting
that legacy Default mode is being deprecated in favor of Controls only, Buttons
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

For [all Dark theme calibration screens](../design/ui-revamp-progress.md#calibration-spacing),
add 8 px of `SpaceSmall` top padding to `Step copy` on each header instance.
This brings the gap between the progress track and title to 18 px.
Keep the top bar and progress track in place.

Dark S1–S7 use the same 22 px `lucide:arrow-left` in a 48 × 48 px
Back trigger. Keep the arrow in place when Help appears in S4 and S5.

In Dark S6, use **Peek** with a 16 px eye icon, a 6 px gap and 12 px
side padding. Keep the 48 px height and let the width fit the label.
Center the whole Controls section between the header and footer. At 390 × 844,
the available region spans y = 200–748. The 335 px section spans
y = 306.5–641.5 in S6 and behind the S7 scrim.

In [Dark S7](../design/ui-revamp-progress.md#outer-area-preview), center the full
screenshot directly over the scrim. At 390 × 844, match the 233 × 504 px
image and 24 px `RadiusLarge` corners in S4. In S4, S5 and S7 the example
bounds start at (10, 73) within the image and measure 213 × 395 px. Draw
the 2.5 px `Calibration / Outer` stroke outside the rectangle. Scale the
image and bounds together on smaller screens.
Omit the card, text, buttons, handles and masks.

In [Dark Q1–Q5](../design/ui-revamp-progress.md#button-selection), keep search
and Peek on one 48 px row with a 12 px gap. At 390 px wide, allocate 252 px
to search and 78 px to Peek. Let search fill the remaining width as the label
changes. Use 14 px between sections and wrap 48 px chips with 8 px gaps.
Use 56 px catalog rows with a trailing checkmark only on selected rows.

Center the [selected target](../design/ui-revamp-progress.md#calibration-target)
(`Highlight`, 15/20 semibold) 2 px above the step count (`Muted`, 12/16
semibold). Reserve equal space at both ends of the toolbar. Use 48 px
per side without Help and match the measured Help width when present
(74 px in English). The toolbar has a 48 px minimum height. Let it grow
when the name or counter wraps. Keep each panel count together where possible.

On import, place the 144 × 312 px screenshot
at the left margin. Leave 20 px before the 178 px right column. Center the
instruction or loading message (16/22, semibold) without an icon.
At 390 × 844 the row spans y = 314–626, leaving 114 px above and below.
S2 keeps the example at full opacity. Center a 24 px `Highlight` spinner
in the disabled 56 px action in place of its label.
S3 centers the error (`Error`, 16/22 semibold) and retry guidance
(`Secondary`, 15/20) as one block, with 8 px between them. Leave the
background clear. At 320 px wide, scale the full screenshot to 96 × 208 px,
leaving 156 px for text. Allow natural wrapping for larger type.

In [Dark S5](../design/ui-revamp-progress.md#outer-area-tutorial), the title
and instruction each fit one line at 390 px in English. Both pairs of panels span 105 × 78 px. Align the green rectangle with
those bounds and draw its stroke outside. Inset the red dashed rectangle
5 px on every side and center the alert in the resulting 95 × 68 px box.

Use the [panel grid](../design/ui-revamp-progress.md#panel-grid) for all
illustrated layouts, including miniatures. For cell size `s`, a `w × h`
panel measures `w·s × h·s`. Center the eight equal circles at the centers
of the 4×2 cells. Set the radius of each 4×1 Control to half its height.
Reduce the common scale to fit smaller frames. In the Mode selection
carousel, use `0.45·s` for the corner radius of both the 4×2 Button box
and the 2×2 Button, including the side cards and Help backdrop.

For [Customize 3](../design/ui-revamp-progress.md#customize-3), use the
390 × 844 English frames and the matching Components page.
In both tabbed editors, place the 48 px tab strip at y = 480 and Export PNGs
at y = 740. Preserve the preview bounds across tabs. In Identifiers, place
the 48 px selector, Position and Appearance rows at y = 566, 624 and 682.
Adapt to available height and allow the tools to scroll if needed.
Use the shared Secondary action for Change photo and Reset fit, with text only.
Default and Focused use `ActionSecondary`, a 1 px
`ActionSecondaryBorder` and `Ink` labels. See the [theme values](../design/ui-revamp-progress.md#light-theme). Keep the focus ring.
Keep the 166 × 48 actions 10 px apart and
10 px above the 342 × 56 Export PNGs action.

Use `ConfigurationRow` and a 1 px inside `ConfigurationBorder`
for Position and Appearance. Keep the selector and unselected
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

Use `QuickPanelScreenShell` for normal app screens.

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

- Mode cards: dark image frame, `rounded-2xl border border-white/15
  bg-zinc-900/80`, unselected `opacity-55`.
- Image picker card: `rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-8`.
- Calibration empty card: `rounded-2xl border-zinc-800 bg-zinc-900`, responsive
  max width from the existing classes.
- Result success card: emerald-tinted only because it confirms completion:
  `border-emerald-400/30 bg-emerald-800/10`.
- Preview images should use `expo-image`.
- Preview frames should preserve aspect ratio with explicit `aspectRatio`,
  measured width, or the existing geometry helpers.

## Calibration and geometry colors

These colors are functional, not decorative.

- Default outer rectangle: emerald/green line and handles.
- Active Controls: purple. Active Buttons: blue. Completed panels: orange.
- Advanced outer/grid confirmation: green outline.
- Snap/grid dots: low-opacity white.
- Grid tutorial examples: red for columns, blue for rows.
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
