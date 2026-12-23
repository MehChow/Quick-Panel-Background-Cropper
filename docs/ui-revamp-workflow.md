# QPBC UI revamp workflow

For design, implementation and review, use OpenPencil MCP with
[qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig). Track phase status,
locked UX decisions and critique findings in [UI revamp progress](../design/ui-revamp-progress.md).

## Design authority

Use `Dark theme` and `Light theme` for the full screen galleries.
[The screen index](../design/ui-revamp-progress.md) links both themes and
their board exports. Use the matching Foundation page for tokens and
Components page for reusable controls. Retain the responsive bounds in
[styling](styling.md) until implementation.

[Customize 3](../design/ui-revamp-progress.md#customize-3) supplies screens A–G
in each theme (organized on `Dark theme` under Normal Flow / Error UIs with a
shared `Shared · Choose background` entry sub-group for `P1`, `F1`, and `F2`
ahead of the three target-mode sub-groups, and as rows A–G on `Light theme`).
Start at [Dark P1](../design/ui-revamp-progress.md#choose-background) for Choose
background (matching `A1`/`F1`'s centered mode header, `F1`'s photo icon tile,
and the inline legacy-style recalibrate link) and use X1–X2 for the result and
Good Lock fallback (in Dark theme, `F5`–`F7` keep consistent `11 px` `Wi-Fi` and
`Bluetooth` insets, while `X1` and `X2`'s dimmed backdrop use a radial violet
glow, concentric lavender-plum check emblem above a centered title without a
subtitle or green card, frameless `RadiusLarge` (`24 px`) shadowed tiles with
pill order badges and panel-name-only labels, a peeking 3rd row beneath a
seamless bottom scroll fade instead of the arrow pill, and equal-height `56 px`
footer CTAs). The editor
components are at the bottom of each Components page.
Compare A3, A5 and A6 at 78% intensity with the symbols in A7, C5 and C4.
Check the secondary button colors in A1 and the horizontal and vertical
action gaps in A1 and F4 against the [Customize 3 styles](styling.md#shared-layout).
In Dark [F4](../design/openpencil/replacement-failed-dark.png), verify the
centered `Surface / Dialog` (`Tone=Error`) layout (`342 px` wide, `ErrorSurface`
icon well with `lucide:image-off`, `"Couldn’t replace photo"` copy, and 50/50
`"Keep current"` / `"Try another"` actions).
Check the Position and Appearance fills and borders in A7. Compare the
selected and unselected outlines in A7, C5 and C4, B2 and B3, and D1 and D2.
Check Quick in Dark D1 (with editable HEX and checkerboard opacity track) and
Parts in D3–D6 (with live color swatches in the part selector and hidden-part
feedback at 0% in D6). Verify the selected tab underline
and the corresponding opacity label.
Check Full preview in the header, fixed preview bounds for multi-row Buttons in
E5b, and Restore defaults above the actions, including in E1–E2. Check equal
footer widths and the 12 px gap in the editor and keyboard states.
In Dark Appearance, Restore defaults directly restores the current page’s
draft settings (all parts in Quick; the selected part in Parts) without an
intermediate review screen (Dark omits E3 and E3b) and swaps in place to
`Appearance / Defaults restored` with **Undo** (Dark D7c).
Compare the full-width part selectors with swatches in D3–D6 and E5.
D7 shows both presets unselected with the **Custom in Parts** swatch cue on the
header row. Compare its gray part names and
cream-orange percentages with the Appearance example in section 05 of
[Foundation · Dark](../design/openpencil/foundation-dark.png).
Match opacity and the slider values in D3–D5
retain the lavender highlight.
Check Match opacity, the checkerboard pending slider and Undo in `Appearance · Opacity`
on Components · Dark. D7b below D7 shows all three parts at 70%, beside D7c
(Defaults restored with Undo) and E5b (2×2 multi-row preview). Check the frames behind sheets as well.
Compare A1 with A7 and A3 with B1 for fixed preview bounds and tab alignment.
Check the 50/50 Cancel and Confirm split across Dark Position sheets
B2–B7, C1–C3, C6 and G7. Compare the Position example in Section 10
with the row in B1. C4 hides both settings.
Check C1 for mixed spans and B6 for single-line label fitting.
Inspect the text effects in Dark A3, the Appearance preview in D1 and the
Button export tile in Components · Dark. Panel labels have no shadow.

Inspect the live Foundation, Components and Landing frames through
OpenPencil MCP before editing a screen. Read the actual typography,
colors, spacing and component properties. Compare the two palettes using
[the theme table](../design/ui-revamp-progress.md#light-theme).
Keep photos, crops, color samples and identifier settings identical
between matching examples.

Check the [18 px title gap](../design/ui-revamp-progress.md#calibration-spacing)
throughout Dark theme rows S, Q and R, including dimmed screens behind
overlays. Check R3 with the overlap notice.

Compare [Dark Q1–Q5](../design/ui-revamp-progress.md#button-selection) (including
`Q1b` with four blue built-in chips and an amber Shazam chip) with the built-in/custom chip and
catalog examples in Components · Dark. Check Peek beside search, the keyboard
and single-line custom Add action in Q2, the empty list in Q3, duplicate
feedback in Q4, and the peeking icon grid with animated bottom scroll fade and
scroll icon in Q5. Compare [Dark Q6 and Q7](../design/ui-revamp-progress.md#snapping-grid)
before dimming. Check `1 - 8` in the header and Help text.
The preview behind Help must match Q6 and use the S7 crop. In the sheet,
verify that the guides pass through the centers of the spaces on both crops.
Count four columns across and eight rows down.
Align the middle divider dot with the − and + icons.
Compare the circular steppers with Section 07 of Components · Dark and
verify 4 columns, 8 rows and 21 interior dots at evenly spaced intersections.

Check the [selected target](../design/ui-revamp-progress.md#calibration-target)
against T3 from S1 through R8. In Dark theme `2. Choose target` (T1–T4), verify
that T1–T3 keep only the 1-line header note (`"Cards show panels — any layout works."`),
target name and status cue (`Soft shadow beneath the carousel` aligned under the
center card), and that T4 (`Compare targets`) holds the 1-line per-target
summaries, separate-layout note, `48 dp` bottom clearance and aligned T1 backdrop.
Compare the [Back arrow](../design/ui-revamp-progress.md#calibration-navigation)
in Dark S1–S7, Q1–Q7 (including Q1b) and R1–R8 with and without Help.
In [Dark Step 6](../design/ui-revamp-progress.md#panel-alignment), compare R1,
R1b and R2 at 1, 2 and 9 of 9. Check the count below the crop. Compare
the orange labels and fills with legacy `combined-adjust-brightness` and
`combined-adjust-mobile-data`. Verify that both sides of the Controls and
the right and bottom edges of Mobile Data coincide with the green guide. Check
the handle centers in the Help diagram too. Compare the slider with legacy `combined-adjust-buttonBox`,
`combined-snap-low` and `combined-snap-strong`. Check Bluetooth overlap
at 6 of 9 in R3. Compare R4 and R8 with R1b before dimming. Check that
R4 places Got it directly below the examples. In [Dark review](../design/ui-revamp-progress.md#layout-review),
compare R5 with R2. Keep the crop, dots and all nine panel bounds identical.
Check that Shazam spans two rows and Mobile Data uses the completed orange
style without handles. R5 has no green status card.
Compare R6 with R5: keep the same confirmed outer-area crop (green guide area
only), 21 grid dots and eight completed orange panels, with the dashed Media
player box extending past the right edge of the green guide.
Match R7’s backdrop to R5 before dimming. Keep R4’s card spacing.
Check that both diagrams use the same six grid dots. In Aligned, the dots
sit midway between boxes. In Too high, the dashed middle box crosses the top row.

On import, center the text on the right. The screenshot on the left — and its
floating `Soft shadow beneath the screenshot` in Dark theme — should match
across S1–S3. Verify that
the only spinner in S2 replaces the button label. In S3 the error and
retry prompt replace the instruction in the same column. Compare S1 and
S3 for identical header, screenshot, shadow and button positions.

In [S5](../design/ui-revamp-progress.md#outer-area-tutorial), check both
examples under “Get the best crop” against the same panel bounds. The green box touches all four outer edges.
The dashed red box clips each edge slightly.

Check [vertical centering](styling.md#shared-layout) across both themes.
Measure the gaps around each content group at different heights. Compare
the entire Dark S6 layout with the background of S7 before dimming,
including **Peek** and the note below the toggles.
Compare [Dark S7](../design/ui-revamp-progress.md#outer-area-preview) with S4.
Check that the preview shows only the content inside S4’s selection and
its green outline. Keep both bottom panels intact and omit resize handles
and Control annotations.

Create designs in the same file. Reuse existing variables and components and
extend the design system for reusable additions.

Use [Panel grid · Reference sizes](../design/ui-revamp-progress.md#panel-grid)
in Section 10 of each Components page for illustrated Controls and Buttons. Scale the layout together.
Compare the center and side cards with the front of `Quick Panel card`.
After saving, check that the 4×2 and 2×2 instances retained their scaled
corner radii. Check flat geometry before projection and keep calibration
overlays aligned to the original capture.

## Existing behavior

Keep `Legacy UI · Screenshots & flows` read-only. Locate the relevant sections
by number or scenario ID and read the behavior notes alongside the captures.

| Question | Legacy section |
| --- | --- |
| Terminology, navigation and shared rules | `00 · Start here` |
| Dialogs and overlays | `00.4 · Screen finder` |
| Entry and mode selection | `01 · Entry & mode selection` |
| Active target paths | `03`–`05`. `02 · Default` is legacy-only. |
| Shared screens across affected paths | `06 · Compare paths` |
| Transitions to verify | `07 · Review checklist` |

Preserve entry, actions, validation, recovery and exits for each affected path.
Resolve gaps against [product behavior](product-behavior.md), [architecture](architecture.md)
and the cited source files.

## Verification

After editing a design, inspect the resulting properties and export the screen
for visual comparison with the landing screen and design system. Correct unintended
differences before reporting alignment. Identify intentional departures and
unverified checks.

Verify the same scenario and component links in both themes.
Use English at 390 × 844 for OpenPencil screen mockups. Check that each
frame aligns with its numbered caption and the other screens in its row.
During implementation, verify responsive layouts and English, Traditional Chinese
and Spanish even though the gallery is English-only.

Whenever a screen, overlay, flow, or component is added, renamed, removed, or
modified in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig) or app
code, update every Markdown file that references it before finishing (including
[UI revamp progress](../design/ui-revamp-progress.md) and affected files under
`docs/`, `PRODUCT.md`, or `GLOSSARY.md`) and confirm all references resolve.
