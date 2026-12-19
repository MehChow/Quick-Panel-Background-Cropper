# QPBC UI revamp workflow

For design, implementation and review, use OpenPencil MCP with
[qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig). Track phase status,
locked UX decisions and critique findings in [UI revamp progress](../design/ui-revamp-progress.md).

## Design authority

Use `Page 1` for new designs. Its `QPBC revamp · Design system` supersedes
[legacy styling](styling.md). Keep the legacy responsive bounds until migrated.

The [Customize 3 proposal](../design/ui-revamp-progress.md#customize-3)
is a requested exception. Open `Customize 3 · Layout & appearance` in the
same file for its seven scenario rows and Position and Arrangement components.
Check the secondary button colors in A1 and the horizontal and vertical
action gaps in A1 and F4 against the [Customize 3 styles](styling.md#shared-layout).
Compare A1 with A6 and A3 with B1 for fixed preview bounds and tab alignment.
Open B2–B7 for the Position sheet.
Check C1 for mixed spans and B6 for single-line label fitting.
Keep [Customize 2](../design/ui-revamp-progress.md#customize-2) and the earlier
[appearance exploration](../design/ui-revamp-progress.md#appearance-exploration)
on Page 1 for comparison.

Before designing any screen, inspect the design system and landing screen in
OpenPencil MCP. Read their actual typography, colors, spacing and relevant
component properties. The [board preview](../design/openpencil/design-system.png)
and [landing preview](../design/openpencil/single-preview-landing.png) are static references.

Create designs in the same file. Reuse existing variables and components and
extend the design system for reusable additions.

Use [Panel grid · Reference sizes](../design/ui-revamp-progress.md#panel-grid)
in Section 10 for illustrated Controls and Buttons. Scale the layout together.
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

Use English at 390 × 844 for OpenPencil screen mockups. Check that each
frame aligns with its numbered caption and the other screens in its row.
During implementation, verify responsive layouts and English, Traditional Chinese
and Spanish even though the gallery is English-only.

Whenever a screen, overlay, flow, or component is added, renamed, removed, or
modified in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig) or app
code, update every Markdown file that references it before finishing (including
[UI revamp progress](../design/ui-revamp-progress.md) and affected files under
`docs/`, `PRODUCT.md`, or `GLOSSARY.md`) and confirm all references resolve.
