# Quick Panel Background Cropper

QPBC prepares backgrounds for Samsung Good Lock QuickStar from one selected
image. This glossary names the concepts used across its customization paths.

## Panel families

**Panel**: A Quick Panel region that receives its own background, belonging to
the Control or Button family. During alignment the active panel can be
moved or resized. Next checks its placement against earlier panels. Completed panels show their last confirmed rectangles.

**Control**: One of Button box, Media player, Brightness or Volume.
Turning a Control off in S6 keeps its rectangle for later use. Only enabled
Controls take part in alignment, validation and export.
_Avoid_: Button when referring to this family.

**Button**: An individual Quick Settings tile identified by a built-in or custom
label and icon.
_Avoid_: Control when referring to this family.

**Selected Button chip**: A [selected Button](design/ui-revamp-progress.md#button-selection)
shown with its icon, label and ×. Chips appear in selection order. Q1b shows four built-in Buttons
and one custom Button, Shazam, outside the Button box.

**Button box**: The Control containing the Quick Settings tile area, distinct
from any individual Button.

**Identifier**: The icon and/or label overlay identifying a Button on its
background.
_Avoid_: Label when referring to the entire overlay.

## Calibration

**What’s new** is the release announcement dialog. Its header shows the title between the sparkles icon and the installed version badge.

**1.x upgrade note**: A short explanation in [What’s new](docs/adr/0002-qpbc-2-upgrade-notice.md) that 1.x layouts, custom Buttons and settings do not carry over. Everyone sees it with the 2.0 highlights. Later announcements include it only for users who upgraded from 1.x and have yet to acknowledge it.

**Calibration**: A saved description of where the chosen panels lie in an
expanded Quick Panel screenshot.

**Outer area**: The screenshot rectangle enclosing the panels being calibrated.
Confirm outer area (S4) records its bounds in full working screenshot coordinates.
Re-import replaces the screenshot only on success.
In S6, **Peek** shows the [outer area preview](design/ui-revamp-progress.md#outer-area-preview)
over the dimmed Select Controls screen. The preview contains only the
selected area and its green outline. [Step 6](design/ui-revamp-progress.md#panel-alignment)
uses the same crop for panel alignment and [R5](design/ui-revamp-progress.md#layout-review)
retains it for review. The green boundary marks the outermost snap positions. For a close fit, see
[Get the best crop](design/ui-revamp-progress.md#outer-area-tutorial).

**Default**: The legacy 1.x path that derives Control geometry from a preset
and one calibrated outer area. It is retired in 2.0. The historical rectangle
never counts as a saved layout. Old `/calibration` links open the target carousel.

**Target**: The panel families chosen for calibration and export. The three
targets are Controls only, Buttons only and Controls + Buttons. In 1.x the
same choice is called **Advanced target**. In 2.0, choose it directly in the
[carousel](design/ui-revamp-progress.md#panel-grid) by tapping a side card,
swiping or using the arrows.

**Saved layout**: A confirmed calibration for one target. **Needs setup**
means the target has no saved layout. Continue opens Choose background
for a saved layout or Import screenshot for a new one.

The [shared calibration header](design/ui-revamp-progress.md#calibration-target)
repeats the selected target name beside the Back arrow. In 2.0, each
single-family target has six steps and Controls + Buttons has seven.
The bar tracks the step number, including when navigating back.

**Combined**: The Controls + Buttons target.
_Avoid_: Combined mode.

**Grid**: The rows and columns dividing an Advanced outer area into alignment
cells. [Q6](design/ui-revamp-progress.md#snapping-grid) labels the two
counts **Columns** and **Rows** and shows their range as `1 - 8`.
Q7 counts columns across and rows down using a small Button as a guide.
The 4 × 8 example divides the same crop as Peek
into 32 cells with 21 interior intersections.

**Panel span** means width × height in cells. In the
[design examples](design/ui-revamp-progress.md#panel-grid), a 4×1 Control
is four cells wide and one high. The 4×2 Button box is twice as tall.
In the target carousel, its corner radius is 0.45 of one cell’s width.
In both themes, the card shows the sunset across the whole Button box when Controls
are included.

**Snap strength**: The Low, Balanced or Strong interaction preference for
alignment attraction during panel adjustment. The [Step 6 slider](design/ui-revamp-progress.md#panel-alignment)
shows the current setting with a ring thumb and bold label.

## Image composition

**Working image**: The prepared imported image whose dimensions define the
shared coordinate space for background adjustment, preview and export.
_Avoid_: Original when referring to the prepared image.

**Preview proxy**: A temporary smaller copy of the working image used for
display, with the working image's logical dimensions.
_Avoid_: Export source.

**Image transform**: The shared pan and zoom placement of the working image
across the selected layout.

**Button image intensity** controls photo visibility on Buttons. It starts at
60% independently for Buttons only and Controls + Buttons. Identifier
opacity and Control backgrounds are unaffected.

**Reset fit** restores the starting pan and zoom without changing identifiers
or intensity. **Keep current** dismisses a failed replacement with the previous
edit intact. **Try another** opens the photo picker again.

**Icon color**: The glyph's hue, saturation and brightness, also editable as
HEX. Quick and Parts share one appearance draft.

In [Customize 3](design/ui-revamp-progress.md#customize-3), **Show on Buttons**
offers **Both** (icon and label), **Icon** (icon only) and **None** (photo
only) as three detached horizontal mode cards. The active card uses the active
surface fill, a subtle highlight accent border, and theme highlight typography
and symbol. The Identifiers tab repeats its symbol. Below the mode cards, a
connected dual-readout **Position** and **Appearance** dock (or full-width
**Appearance** bar on fixed layouts) opens separate sheets.
Use **Position** to preview identifier placement. The sheet pairs
**Cancel** and **Confirm** in equal-width buttons. **Together** moves
the icon and label as a pair. **Apart** places them at opposite ends of a
wide Button. **Side padding** sets equal space at both edges within safe limits.
The glyph, circle and label scale with one grid cell in either arrangement.

**App theme** refers to the interface colors selected automatically from the
device's light or dark appearance in 2.0. The
[Caramel cream palette](design/ui-revamp-progress.md#light-theme) keeps these
separate from the Light and Dark identifier colors in Appearance.
The two identifier presets use shadow-free labels in both galleries.

The Appearance sheet has two tabs. **Quick** groups the circle and
label colors and adjusts opacity for all visible parts. **Parts** lets users
edit color and opacity separately for Circle, Icon and Label. Both modes share the same Appearance draft across Buttons.

In both themes, the **Color wheel** sets hue and saturation. **Brightness**
controls the value of that color. The wheel edits the icon in Quick and
the selected part in Parts. Both tabs use the same **HEX field**, identified
by a color sample, six-digit value and pencil icon; tapping it opens a stacked
transactional HEX bottom sheet over the dimmed Appearance sheet with scoped
**Cancel** and **Confirm** actions.

**Restore defaults** directly restores the original colors and opacity in the
draft for the current page — all visible parts in Quick, or the selected part
in Parts — and offers in-place **Undo** (`Defaults restored · Undo`). Only
**Confirm** saves the draft.

**Opacity** controls how visible an identifier part is. The Appearance
sheet uses **Opacity for all parts** in Quick and names the selected part in
Parts. **Opacity by part** pairs muted part names with highlighted percentages
(`#FFDAA8` in Dark and `#A64700` in Light). **Match opacity** opens a
shared slider at Icon’s value. **Mixed** remains until a real adjustment.
**Undo** beside that slider restores only the previous individual opacities.
**Custom in Parts** describes Circle and Label colors outside either preset
(Circle alone in Icon mode).

**Identifier intensity** is the released name for the shared opacity of
the complete identifier overlay. **Image intensity** adjusts the photo.

**Appearance draft**: Unconfirmed identifier appearance changes inside the
appearance editor.

**Export**: A square PNG background prepared for one panel and later applied
with QuickStar. In [Customize 3](design/ui-revamp-progress.md#customize-3),
**Export PNGs** is the primary action below the secondary actions
**Change photo** and **Reset fit** in the image editor. Export reports real
completed/total counts for **Creating images** (F5), holding the full count
while Gallery saves the files. It distinguishes capture failure (F6), Gallery permission denial,
pre-write Gallery failure, and possible partial Gallery saves (F7).
