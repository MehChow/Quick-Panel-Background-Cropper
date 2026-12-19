# Quick Panel Background Cropper

QPBC prepares backgrounds for Samsung Good Lock QuickStar from one selected
image. This glossary names the concepts used across its customization paths.

## Panel families

**Panel**: A Quick Panel region that receives its own background, belonging to
the Control or Button family.

**Control**: One of Button box, Media player, Brightness or Volume.
_Avoid_: Button when referring to this family.

**Button**: An individual Quick Settings tile identified by a built-in or custom
label and icon.
_Avoid_: Control when referring to this family.

**Button box**: The Control containing the Quick Settings tile area, distinct
from any individual Button.

**Identifier**: The icon and/or label overlay identifying a Button on its
background.
_Avoid_: Label when referring to the entire overlay.

## Calibration

**Calibration**: A saved description of where the chosen panels lie in an
expanded Quick Panel screenshot.

**Outer area**: The screenshot rectangle enclosing the panels being calibrated.

**Default**: The customization path that derives Control geometry from a preset
and one calibrated outer area.

**Advanced target**: The chosen panel families for individual calibration:
Controls only, Buttons only or Controls + Buttons.

**Combined**: The Advanced Controls + Buttons target.
_Avoid_: Combined mode.

**Grid**: The rows and columns dividing an Advanced outer area into alignment
cells.

**Panel span** means width × height in cells. In the
[design examples](design/ui-revamp-progress.md#panel-grid), a 4×1 Control
is four cells wide and one high. The 4×2 Button box is twice as tall.
In the target carousel, its corner radius is 0.45 of one cell’s width.

**Snap strength**: The Low, Balanced or Strong interaction preference for
alignment attraction during panel adjustment.

## Image composition

**Working image**: The prepared imported image whose dimensions define the
shared coordinate space for background adjustment, preview and export.
_Avoid_: Original when referring to the prepared image.

**Preview proxy**: A temporary smaller copy of the working image used for
display, with the working image's logical dimensions.
_Avoid_: Export source.

**Image transform**: The shared pan and zoom placement of the working image
across the selected layout.

**Image intensity**: The visibility of the image background on Buttons.

**Icon color**: The glyph's hue, saturation and brightness, also editable as
HEX. In [Customize 2](design/ui-revamp-progress.md#customize-2), Style controls
the neutral circle and label together. The [appearance exploration](design/ui-revamp-progress.md#appearance-exploration)
calls these three parts Circle (background), Icon (glyph) and Text (label).

In [Customize 3](design/ui-revamp-progress.md#customize-3), **Position** is
the sheet for previewing and confirming identifier placement. **Together** moves
the icon and label as a pair. **Apart** places them at opposite ends of a
wide Button. **Side padding** sets equal space at both edges within safe limits.
The glyph, circle and label scale with one grid cell in either arrangement.

**Basic** groups the circle and label colors and sets overall identifier
intensity. **Custom** edits color and opacity separately for Circle, Icon
and Label. Both modes share the same Appearance draft across Buttons.

**Identifier intensity**: The visibility of the complete identifier overlay,
including its icon and label.

**Appearance draft**: Unconfirmed identifier appearance changes inside the
appearance editor.

**Export**: A square PNG background prepared for one panel and later applied
with QuickStar. In [Customize 3](design/ui-revamp-progress.md#customize-3),
**Export PNGs** is the primary action below the secondary actions
**Change photo** and **Reset fit** in the image editor.
