# Current product behavior

QPBC creates Samsung Good Lock QuickStar panel backgrounds locally from one
selected image. It targets Samsung phones on Android 16 / One UI 8.5, using
the Galaxy S25+ layout as its base preset. DeX, external displays, automatic
enumeration of device Quick Settings, and multiple saved layout profiles are
outside the current feature set.

The app supports English, Traditional Chinese, and Spanish. On first launch,
both language and theme default to **System** (following the device locale with
English fallback and device Light/Dark appearance). Users can open **Settings**
(`L7`) from the top-right gear button on Home (`L1`) to choose **System**,
**Light**, or **Dark** theme and **System**, **English**, **繁體中文**, or
**Español** language; selections apply immediately, animate theme transitions,
and persist in `quick-panel-v2` MMKV. User-facing changes must stay synchronized
across all three locales.

## Workflow

The [2.0.0 specification](../.scratch/qpbc-2-0-0/spec.md)
retires Default and adds a [one-time automatic upgrade](adr/0002-qpbc-2-upgrade-notice.md).
The 2.0 interface defaults to device appearance and supports persisted in-app
theme overrides in **Settings** (`L7`), independently of identifier colors.

On Android, **Got it** slides help sheets down. **Add** in the custom icon
picker and **Confirm** or **Cancel** in Position use the same transition.
The first tap determines the outcome. Back during dismissal leaves it intact.

On cold start or direct route entry, `StartupResetGate` checks the versioned 2.x storage
boundary before any store hydration, cache maintenance, launch announcement, Play update check,
or route side effect runs. Clean installs start at **Controls only**.
On the first upgrade with any 1.x records, including old preferences alone,
QPBC automatically clears only its old store. Saved layouts, custom Buttons
and settings start fresh. Photos, Gallery exports, other stores and initialized
2.x data stay intact. Interrupted cleanup resumes automatically. A storage
failure blocks editing and offers **Try again** and **Exit** (O16).

Once `StartupResetGate` reaches ready state, the app opens on the redesigned 2.0
Landing screen (`L1`, top-right Settings gear button, vertically centered hero copy,
continuous four-panel preview artwork using the bundled sunset photo, and
anchored **Start customizing** CTA) and mounts `UpdateDialogCoordinator`.
Tapping the Settings icon opens **Settings** (`L7`), which provides three
detached **Theme** cards (`System`, `Light`, `Dark`), a grouped native-script
**Language** list (`System`, `English`, `繁體中文`, `Español`), and an **About**
row displaying the app version and build number (`2.0.0 (30000054)`):

- If a release announcement (`L2`, **What's new**) is queued, it is shown once
  with the title between the icon and installed version badge. It suppresses **Update complete** (`L6`) and
  consumes any verified completed-update flag so users never pass through two
  sequential launch gates.
- The 2.0 announcement includes a short note about 1.x for everyone. Later
  releases include it with the current highlights only for direct 1.x
  upgrades awaiting acknowledgement. **Got it**, Android Back or tapping
  outside acknowledges the dialog. Closing the app without dismissal keeps
  it pending without repeating cleanup.
- **Update complete** (`L6`) is shown only for a verified Play update completion
  when no announcement is queued, and dismissing it via CTA, outside tap, or
  Android Back consumes the flag.
- Relaunching with no queued notice shows neither `L2` nor `L6`.
- When an in-app Play update is offered (`L3`), **Not now** postpones that
  version while **Update** disables actions until Play responds. Active
  downloads (`L4`, unknown or known percentage progress) and installation are
  strictly non-dismissible, block duplicate starts and editing, and restart
  automatically when ready; failures (`L5`) allow **Try again** or **Not now**.

**Start customizing** opens one looping carousel. The middle card starts on
**Controls only** until the first successful 2.x export. After that the last
successful target opens first. Browsing, dismissing Help, cancelling setup
or abandoning an export leaves that preference unchanged. Tap a side card, swipe or use the
chevrons to move between Buttons only, Controls only and Controls + Buttons.
The cards follow a horizontal drag. The incoming card grows and brightens
as it approaches the center. Short, slow drags and cancelled swipes glide
back. Card taps and chevrons use the same slide. A tap selects the card
under the finger when the touch starts, even during a slide. Tapping the
outgoing card reverses the slide. Tapping the current destination does
nothing. Only **Continue** advances. The title, layout status and selected dot
change together when the card settles. Reduced motion skips the slide.
Help shows the three choices and returns to the same card.

**Continue** uses the incoming target if a slide is finishing and reads only
that target’s calibration. **Saved layout** goes to
Choose background (P1) with recalibration available. **Needs setup** goes
to Import screenshot (S1). Old `/calibration` links redirect to `/select-mode`, even when a historical
rectangle exists. Only a saved calibration for the chosen target enables reuse.

| Target | Calibration sequence |
| --- | --- |
| Controls only | Import → Outer area → Controls → Grid → Alignment → Review |
| Buttons only | Import → Outer area → Buttons → Grid → Alignment → Review |
| Controls + Buttons | Import → Outer area → Controls → Buttons → Grid → Alignment → Review |

Controls are Button box, Media player, Brightness, and Volume. Guided calibration
order is Button box, Brightness, Volume, Media player. Disabled Controls retain
geometry but do not participate in validation or export. Combined requires at
least one Control and one Button. Each of the three targets stores calibration
independently.

The [shared calibration header](../design/ui-revamp-progress.md#calibration-target)
shows the selected target above the step count throughout calibration.
The bar starts at the current step and moves in either direction when the
number changes. Moving between panels within Alignment leaves it in place.
The target stays the same while selecting Controls or Buttons, aligning
individual panels, reviewing the layout and recalibrating.
The [Back arrow](../design/ui-revamp-progress.md#calibration-navigation)
stays at the top left from import through layout review.

**Re-import** keeps the existing screenshot and outer area until a new
screenshot is ready. Cancelling or failing leaves both editable. Drag inside
the green box to move it, or drag an edge or corner to resize it. **Next**
waits for the gesture to finish and requires a valid box inside the screenshot.
The same bounds carry through selection, grid, alignment and review.

Footer **Back** returns to the previous panel or step. Header and Android
Back close an open overlay first. On import or the outer area they exit
directly. On later steps they open **Leave calibration?** (R8). **Stay**
keeps the draft. **Leave calibration** returns to target selection for a
fresh layout, or to Choose background with the original layout when recalibrating.
Neither path changes the last successful export.

In S6, tap anywhere on a labeled row to change its switch. All four start
on for a fresh layout. Recalibration starts from that target’s saved choices.
With all four off, the note turns red and Next is disabled. Enabling one
restores Next. Controls only proceeds to Grid and Controls + Buttons proceeds
to Select Buttons. Buttons only skips S6.

**Peek** opens the [outer area preview](../design/ui-revamp-progress.md#outer-area-preview).
The centered Controls section stays in place behind the dimming layer,
including the heading, Peek button, switches and explanatory note.
The preview shows only the green rectangle drawn in S4 and the screenshot
content inside it.
Individual Control positions are still unknown. Tapping anywhere or pressing
Android Back dismisses the preview and preserves the current selections.

On import, the screenshot stays at full brightness on the left. While loading, the
status message replaces the instruction on the right and a spinner replaces
the disabled **Choose from album** label in S2. If import fails, the right column explains
the error and suggests another screenshot from Gallery. **Choose from album**
becomes available again.

The [S5 tutorial](../design/ui-revamp-progress.md#outer-area-tutorial)
shows how to fit the crop box to the outermost panel edges without
leaving gaps or clipping panels.

Advanced grids are required, with independent per-target row/column counts
between 1 and 8. Grid counts are edited in the dedicated grid step.
The [Q6 design](../design/ui-revamp-progress.md#snapping-grid) exposes
both counts together. The grid covers the same crop as Peek.
In the 4 × 8 example only Rows + is disabled.
Help opens Q7 over the same grid. It uses small Buttons to count spaces
across and down (1 - 8 each). The two examples show how Wi-Fi spans two
columns and the Button box spans two rows.

In [Step 6](../design/ui-revamp-progress.md#panel-alignment), Back and
Next move through the selected panels one at a time. Show the active box on
the confirmed crop and the panel count below it. Keep earlier panels visible
as fixed, labeled orange rectangles. Only the active panel can move or resize.
Back makes the previous panel editable at its last committed position.
The outermost snap positions coincide with the green boundary. Leave gaps
only around interior grid lines. Use the three-stop snap strength slider.

Panel move and resize support snapping and haptics, constrained to the outer area. Global
Low / Balanced / Strong snap strength affects interaction only. There is no
snapping Off mode.

Active Controls are purple, active Buttons blue, and completed boxes orange.
Default and adjusted boxes keep their normal outline even when they overlap.
On all three targets, **Next** checks earlier panels and stays on the current
panel if there is a conflict. Replace the instruction under the title with
the named conflict (R3), show the dashed outline and alert pill, and disable
Next. Keep the preview, counter and slider fixed. A committed move or resize clears that warning
even if the boxes still overlap. Next checks the new placement again. Bounds
errors remain immediate. Review (Step 7, R5–R7) displays all selected panels in orange
alongside the interior grid dots and checks every enabled/selected panel for
bounds and overlap (ignoring disabled Controls). Any invalid panel renders in the
dashed error style with a named notice and a one-tap **Fix \<panel\>** action
(and tappable red box) that returns directly to that panel while keeping the rest
of the draft intact. Pending gestures must commit before Next.

## Buttons and identifiers

The catalog currently contains 32 built-in labels. Custom labels can choose
from preset Button icons or 28 generic icons. The canonical catalog and stable
icon IDs are defined in `src/features/quick-panel/model/button-labels.ts`.
Selection order determines calibration and export order; at least one Button
is required for either Button-containing target.

In [Q1–Q5](../design/ui-revamp-progress.md#button-selection) (including
`Q1b`), **Peek** stays pinned beside search (including when the keyboard is
open) and opens the confirmed outer area preview. Search filters the full
32-item catalog across both localized and canonical English names. Select a
catalog row to add its Button; selected rows show a checkmark and highlight.
Tap a selected row or its chip’s × to remove it. Selected chips stay in
selection order inside a recessed scrollable tray (`8 dp` horizontal and
vertical chip gaps, non-overlapping `40 dp` vertical touch reach via `hitSlop`,
distinct blue built-in vs. amber custom cues) and cannot be dragged. Up to two
rows hug cleanly with no extra chrome; once chips exceed two rows while the
keyboard is closed, the tray caps at 2.5 rows (`106 dp`) so the next row peeks
into a bottom scroll fade (with a top fade when scrolled), adds a compact
`Selected {{count}}` header with a vertical scroll cue, and auto-scrolls to the
newest chip whenever a Button is added. On first landing with zero Buttons
selected, empty guidance appears above the catalog while **Next** remains
disabled. After clearing selected Buttons back to zero (or returning with saved
Buttons and clearing them), the inline error notice replaces that guidance in
place above the catalog and hides while a search query is entered; leaving Step
4 with zero Buttons resets to the initial guidance. Searching an already-selected
canonical, localized, or custom label shows duplicate feedback without offering
a duplicate custom row; non-built-in queries offer a single-line `"Add “…”"` row
that blurs search, dismisses the keyboard, and opens the Q5 icon sheet
(`Preset (32)` / `Generic (28)`, peeking 4-column grid with bottom scroll fade,
and `"Add “…”"` primary CTA). Confirming or dismissing Q5 via scrim, swipe, or
Android Back keeps the keyboard closed; dismissing preserves the search query
and existing selections. In the gallery,
Q1b shows Wi-Fi, Bluetooth, custom Shazam (Music icon), Quick Share and Mobile
Data. Together with the four S6 Controls, they give nine panels for alignment
and [review](../design/ui-revamp-progress.md#layout-review). R5 keeps the R2
crop and shows all nine panels in orange once Mobile Data is confirmed.
R7 Help shows how to check that grid dots are fully visible and centered
between orange panel boxes. It illustrates how to correct a box that sits too high.
**Got it** returns to review. Use **Back** below the layout to revisit alignment.

Buttons-only and Combined share identifier settings: Both / Icon / None,
horizontal and vertical position, and independent per-part Circle, Icon, and
Label colors and opacities (`#666666` dark neutral circle and label, `#FFFFFF`
icon, and `70%` opacity per part by default, without multiplying by any retired
group fade). This setting is independent of the
[app theme](../design/ui-revamp-progress.md#light-theme).
None removes identifiers and disables
their appearance and position controls. Icon hides Label controls while
preserving saved hidden label color and opacity, and preserves safe dynamic
horizontal positioning without the text. Exact grid spans determine applicable
layouts and position controls; see the shared identifier-layout model.

In the 2.0 Appearance sheet (`D1`–`D7c`, `E1`, `E2`, `E4`–`E7`, `E5b`, `G1`–`G6`),
Quick and Parts share one transactional draft across the fixed `96 dp` sample
stage, cycling arrows, color wheel, brightness slider (preserving hue at zero
brightness), pencil-marked HEX trigger (which opens a stacked transactional HEX
bottom sheet over the dimmed Appearance sheet with six-digit validation and
scoped `Cancel` / `Confirm` actions), checkerboard opacity tracks, Restore
defaults, and Full preview (`E6`). Setting a part to `0%` renders it hidden
with a checkerboard swatch, `0% · Hidden` readout, dimmed color controls, and
an inline recovery cue while keeping the other parts unaffected. Confirming the
HEX sheet (or pressing keyboard Done when valid) applies the color to the
edited part and returns to Appearance without closing it; cancelling the HEX
sheet via `Cancel`, backdrop tap, or Android Back discards the typed HEX edit
and returns to Appearance. Outer Appearance Confirm saves across both Button
targets; Cancel, backdrop dismissal, and Android Back discard (with Back
closing Full preview, the keyboard, the stacked HEX sheet, or a pending Match
opacity slider before cancelling the Appearance sheet).

Button image intensity defaults to 60%. Combined persists its intensity
separately from Buttons-only, while the identifier settings remain shared.

## Image import, preview and export

P1 names the active target under Customize. **Choose image** opens the
photo picker. The recalibration link opens Step 1 for that same target.
**Preparing photo** covers selection and working decode. **Preparing preview**
holds the editor until the proxy or working-image fallback is ready.
An initial error keeps the picker available with a localized explanation.

**Change photo** keeps the current layout visible behind F3. Cancellation
returns directly. F4 offers **Keep current** and **Try another**. Back or
outside dismissal also keeps the exact prior framing. **Reset fit** affects
only placement. Help shows the visible slice of a square export and explains
how zooming creates room to pan. Neither opening nor closing it changes the edit.

The Image tab starts at 60% on a new Button target and saves the final
slider value on release. Controls only has no tabs or intensity control.
The Identifiers tab uses a fixed-height, non-scrollable Studio Dock below the
tabs: a quiet **Show on Buttons** label above three detached horizontal mode
cards (`Both`, `Icon`, `None`) with synchronized tab symbols, followed by a
connected `70 dp` dual-readout **Position** and **Appearance** dock (`SurfaceElevated`
with a centered hairline divider and value-first hierarchy) when Position is
adjustable (or a full-width `48 dp` **Appearance** bar above a single-line
centered fixed-layout single-cell or corner note when Position is fixed), and
`None` photo-only feedback centered in the same fixed slot while keeping preview
bounds, image placement, and **Export PNGs** fixed across tabs and states. Static and animated
identifier artwork renders shadow-free without OS font-scale
distortion. **Position** opens the transactional 2.0 Position sheet
(`B2`–`B7`, `C1`–`C3`, `C6`, `G7`) with equal-width `Cancel` and `Confirm`
actions, live Button previewing over a separate placement draft, axis gating
from calibrated Button spans, **Together** and **Apart** arrangement cards
for `Both` on wide single-row Buttons, separate retention of Together offset
and symmetric Apart side padding (validated `35%` reset default with safe
per-Button capping and Android single-line fitting across English, Traditional
Chinese and Spanish), independent vertical positioning, and Icon-only
horizontal placement free of an invisible label; Confirm applies across both
Button targets without altering the working-image transform, while Cancel,
Android Back, and backdrop dismissal discard edits. **Appearance** opens the
transactional 2.0 per-part Appearance sheet (`D1`–`D7c`, `E1`, `E2`, `E4`–`E7`,
`E5b`, `G1`–`G6`) with live per-part swatches on the Identifiers row (three
swatches in `Both`, two in `Icon`, checkerboard at `0%`), sharing one draft
across Quick presets, Parts, the wheel, brightness, pencil-marked HEX entry,
checkerboard opacity sliders, cycling arrows, and Full preview (`E6`).
In D7, Quick identifies custom neutrals independently of mixed opacity.
Match opacity starts at Icon with a **Mixed** readout. The first changed
percentage applies to all visible parts (D7b). Its Undo keeps later color
edits. Restore defaults swaps immediately to **Defaults restored · Undo**
(D7c) for the current scope. Undo returns to the pre-reset draft, including
any earlier match action. Neither operation changes Position, image
intensity or framing.

The [Customize 3 mockups](../design/ui-revamp-progress.md#customize-3) in both themes
keep the preview, tabs and export action in place when switching between
Image and Identifiers. The Identifiers tab repeats the symbol of the
selected option under Show on Buttons. Tap that tab to see the three
labeled choices. The theme highlight follows the selection. The shaded rows
below it open the available settings.
The image editor places two text-only secondary actions, Change photo and
Reset fit, directly above the primary Export PNGs button.
Identifiers opens Position and Appearance as separate sheets. Position
previews changes until Confirm. Cancel, Back or dismissal discards them.
In both themes, both sheets give Cancel and Confirm equal width.
With Both selected, Position offers Together or Apart on wide Buttons. Apart replaces horizontal
position with symmetric side padding. Vertical position remains independent.
Icons and labels scale with the grid cell and stay the same size when
image intensity changes. Long labels can shrink to fit on one line.
Fixed layouts omit Position. None hides both rows. Controls only skips the tabs.

In the revamp’s Appearance row on Identifiers, circular swatches preview the
active colors from left to right — Circle (icon background), Icon (glyph), and
Label (text) in Both, or Circle and Icon right-aligned in Icon-only mode.
In Appearance, both tabs keep fixed preview bounds (including multi-row
Buttons in E5b). Both tabs use the same wheel, brightness slider, pencil-marked
HEX field and checkerboard-backed opacity track. Switching tabs keeps the
field in place and updates its label to identify the color being edited.
**Quick** offers Light and Dark neutrals, icon color (tapping the HEX field
opens the stacked HEX bottom sheet above Appearance) and shared opacity. When Parts sets custom circle or
label colors, Quick shows a **Custom in Parts** swatch cue beside Circle and
label so both unselected presets are explained.
In **Parts**, users edit Circle, Icon and Label independently from a swatch-badged
selector. Dark colors have a stronger outline on either segment background.
Each part has its own opacity slider. At 0% opacity, color controls dim
with an inline hidden-part hint.
When values differ, Quick shows a percentage in the theme’s mixed opacity color beside each
visible part’s name. Match opacity opens the shared slider without changing
the preview. Back exits matching.
Adjusting the slider sets one value for all shown parts. Undo restores the
previous opacities without changing colors or the background photo.
Full preview opens from the header. Restore defaults directly restores the
current page’s settings within the draft — all visible parts in Quick, or the
selected part in Parts — without an intermediate review screen, and offers an
inline **Undo** (`Defaults restored · Undo`) in place so accidental resets can
be reversed without cancelling the rest of the draft.
Both footer actions have equal width in the Appearance sheet and in the stacked
HEX bottom sheet (which omits Restore defaults and scopes `Cancel` / `Confirm`
solely to the HEX entry). Switching modes keeps the draft. Only Confirm on
Appearance saves across Buttons.

All calibration and background selection use the same import pipeline. Images
at or below a 2048-pixel long edge remain unchanged; larger inputs are decoded
at bounded size and saved as a working source, JPEG at 90% or PNG to preserve
transparency. Orientation and actual output dimensions determine geometry.
The optimization is silent. Cancel/failure retains the prior selection.

Customize pans and zooms one image across the selected layout. A temporary
1080-long-edge preview proxy may improve responsiveness; it never becomes the
export source. Both renderers use the same working-source coordinates and
transform. Export does not promise the untouched original file's resolution.

Each export is a 1024 x 1024 PNG. Non-square panels use a centered square
source area, which QuickStar clips to the panel shape. Controls export in
Good Lock order: Button box, Media player, Brightness, Volume. Buttons follow
selection order. Combined exports enabled Controls first, then Buttons, with
one contiguous family-aware filename sequence.

Capture is sequential, mounting one off-screen surface at a time while F5
(`ExportProgressOverlay`) locks controls, blocks Android Back, shows the static
calibrated preview, and counts images as they are created. After the last
capture, **Creating images** stays at the full count while Gallery saves
the PNGs. Result opens once the fill reaches 100% and every write succeeds.
Both bars update immediately with reduced motion. Failures are classified structurally
without matching error text and shown in `ExportFailureDialog` over the dimmed
editor with equal-width **Close** and **Try again** actions while keeping all
edits intact, cleaning only run-owned temporary captures, and leaving Result
and the last-exported target unchanged:

- **Capture failure (F6 — Export interrupted):** zero images were saved to
  Gallery; all edits remain safe.
- **Permission denied (Gallery access needed):** explains that Gallery access
  is required and confirms no images were saved.
- **Pre-write Gallery failure:** confirms no images were saved to Gallery
  without a false partial-save warning.
- **Gallery failure after at least one write (F7 — Couldn’t save images):**
  warns that some images may already be in the user’s gallery and suggests
  checking before trying again, since media writes are sequential and not
  rolled back.

Successful writes alone open Result and update the remembered target. Result
(`X1`) renders the theme accent radial glow and concentric check emblem above a
centered **Exported successfully** title (no subtitle or green card), a
frameless two-column grid of `RadiusLarge` (`24 dp`) shadowed tiles with
continuous zero-padded order badges (`01`, `02`, …) and panel-name-only labels
(centered for a single tile and vertically centered when all rows fit; peeking
under a seamless bottom scroll fade when scrollable), and equal-height `56 dp`
**Open Good Lock** (with inline external-link icon) and **Back home** footer
actions. External launches guard against duplicate taps while in flight and
preserve the Result screen while external apps open. If Good Lock cannot open,
the shared `Tone=Neutral` dialog (`X2`) offers **Close**, **Galaxy Store**, and
localized manual Gallery guidance referencing the active album (`Gallery → Quick
Panel Exports`, `相簿 → Quick Panel 匯出`, or `Galería → Exportaciones del Panel
rápido`). **Back home** releases only Result-owned temporary captures on unmount
while Gallery copies and the last-success target preselection survive.

## UI revamp boundary

The [OpenPencil panel grid](../design/ui-revamp-progress.md#panel-grid)
uses a 4×2 Button box and three 4×1 Controls for default illustrations.
Both galleries show panel labels without text shadows.
The Mode selection cards scale the corners with each cell so the eight
circles stay clear of the edges. In both themes, T1–T4 show the sunset on the panels
included in each target. Users calibrate against their actual screenshot.
In each gallery’s `2. Choose target` (T1–T3), the header subtitle clarifies that the
cards show panel types rather than fixed layouts (`"Cards show panels — any layout works."`)
while moving per-target panel descriptions into the `Which target should I choose?` Help sheet (T4)
to keep the main carousel concise and avoid duplicate copy.

In 2.0, **Continue** opens setup or Choose background for the selected target.
Use six consecutive steps for Controls only and Buttons only, and seven for
Controls + Buttons. Preserve validation, accessibility, localization, image
composition and export contracts. Legacy UI captures remain in
[qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig)
(`Legacy UI · Screenshots & flows`); current styling is documented separately.
The deferred My Icons proposal adds features and is not part of a
feature-preserving revamp.
