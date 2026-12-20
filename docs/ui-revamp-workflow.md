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

[Customize 3](../design/ui-revamp-progress.md#customize-3) supplies rows A–G
in each theme. Start at P1 for Choose background and use X1–X2 for the
result and Good Lock fallback. The editor components are at the bottom
of each Components page.
Compare A3, A5 and A6 at 78% intensity with the symbols in A7, C5 and C4.
Check the secondary button colors in A1 and the horizontal and vertical
action gaps in A1 and F4 against the [Customize 3 styles](styling.md#shared-layout).
Check the Position and Appearance fills and borders in A7. Compare the
selected and unselected outlines in A7, C5 and C4, B2 and B3, and D1 and D2.
D7 shows both presets unselected. Check the frames behind sheets as well.
Compare A1 with A7 and A3 with B1 for fixed preview bounds and tab alignment.
Open B2–B7 for the Position sheet. Compare the Position example in Section 10
with the row in B1. C4 hides both settings.
Check C1 for mixed spans and B6 for single-line label fitting.

Inspect the live Foundation, Components and Landing frames through
OpenPencil MCP before editing a screen. Read the actual typography,
colors, spacing and component properties. Compare the two palettes using
[the theme table](../design/ui-revamp-progress.md#light-theme).
Keep photos, crops, color samples and identifier settings identical
between matching examples.

Check the [18 px title gap](../design/ui-revamp-progress.md#calibration-spacing)
throughout Dark theme rows S, Q and R, including dimmed screens behind
overlays. Check R3 with the overlap notice.

Compare [Dark Q1–Q5](../design/ui-revamp-progress.md#button-selection) with
the chip and catalog examples in Components · Dark. Check Peek beside search,
the keyboard and custom Add action in Q2, the empty list in Q3, duplicate
feedback in Q4 and the selection behind Q5. Keep the stepper controls in Q6–Q7.

Check the [selected target](../design/ui-revamp-progress.md#calibration-target)
against T3 from S1 through R8. Compare the [Back arrow](../design/ui-revamp-progress.md#calibration-navigation)
in Dark S1–S7 with and without Help. Check Close in Q and R.
Verify the panel count under the target on R1–R3 and check the headers
behind sheets and dialogs.

On import, center the text on the right. The screenshot on the left should match
across S1–S3. Verify that
the only spinner in S2 replaces the button label. In S3 the error and
retry prompt replace the instruction in the same column. Compare S1 and
S3 for identical header, screenshot and button positions.

In [S5](../design/ui-revamp-progress.md#outer-area-tutorial), check both
examples under “Get the best crop” against the same panel bounds. The green box touches all four outer edges.
The dashed red box clips each edge slightly.

Check [vertical centering](styling.md#shared-layout) across both themes.
Measure the gaps around each content group at different heights. Compare
the entire Dark S6 layout with the background of S7 before dimming,
including **Peek** and the note below the toggles.
Compare [Dark S7](../design/ui-revamp-progress.md#outer-area-preview) with S4.
Match the screenshot size and corner radius. Check that the bottom stroke
clears both panels in the last row. Check that the preview
contains just those two layers, with no resize handles or Control annotations.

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
