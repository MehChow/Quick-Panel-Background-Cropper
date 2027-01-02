# QPBC UI revamp workflow

All 2.0 UI designs live in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig).
Use OpenPencil MCP as the living visual source of truth instead of relying on
prose descriptions (keep `Legacy UI · Screenshots & flows` read-only). Track
active refinement in [Phase 6](../design/ui-revamp-progress.md#phase-6--layout-and-motion).

## Stateless OpenPencil lookup

Run `npm ci` with development dependencies to install the locked
`@open-pencil/mcp` 0.18.0 tools. In T3 Code, use the project’s OpenPencil
entry with the desktop app running and the QPBC document open. Launch the
local stdio bridge through Node to use the locked version. Keep app-side inspection examples in
[`src/dev`](../src/dev) and follow the [inspector checks](testing.md#test-boundaries).

1. Call `list_documents` (or `open_document` on `design/openpencil/qpbc-ui-revamp.fig`).
2. Call `get_page_tree(depth: 2)` on the target page (or `find_nodes` by screen/component name), then `get_node` or `export_image` for exact tokens, spacing, and visual comparison.

| Page | Structure & use |
| --- | --- |
| `Dark theme` / `Light theme` | 90 mirrored 390 × 844 English screens under `Normal Flow` (`1. Launch and updates`, `2. Choose target`, `3. Calibration` Steps 1–7, `4. Customization` Shared + Modes 1–3, `5. Export & Result`) and `Error UIs` (`1`, `3`, `4`, `5` error groups). Each screen pairs a caption node (e.g., `T1 · Caption`) with its frame. |
| `Foundation · Dark` / `Foundation · Light` | Palette, typography, surfaces/semantic roles, layout/sizing, usage. |
| `Components · Dark` / `Components · Light` | Reusable controls grouped by domain (`Actions and feedback`, `Navigation and help`, `Quick Panel card and target examples`, `Dialogs and icon assets`, `Workflow controls`, `Sheets and extended scale`, `Calibration, customize and export primitives`, `Arrangement`, `Identifier mode`, `Appearance · *`). |
| `Legacy UI · Screenshots & flows` | Read-only 1.x reference: `00` rules/finder, `01` entry/mode, `03`–`05` active targets (`02 · Default` retired), `06` compare paths, `07` transitions. |

## Refining the app

For T1–T3, compare the resting cards with both galleries. Compare a side card
tap, swipe and arrow press for [carousel motion](../design/ui-revamp-progress.md#mode-selection-motion).
Tap the outgoing card to check reversal and try a short drag on a side card.
The `target-loop` capture shows the settled state only.

For [progress motion](../design/ui-revamp-progress.md#progress-bars), reverse
a calibration step mid-transition and switch panels within Alignment. Compare
F5 during capture and saving. The count and fill should never reset on success.

For [panel alignment](../design/ui-revamp-progress.md#panel-alignment),
compare `combined-wifi-default` with R2 and the three `*-overlap` captures
with R3. Compare `combined-adjust-bluetooth` and `combined-overlap` for a
stationary preview, count and slider. A partial adjustment restores the
instruction below the title until Next.

For `Surface / Bottom sheet`, compare T4 **Got it** with swipe dismissal.
Check Q5 **Add** and both Position actions with a draft. The sheet and its
footer leave together while the underlying screen stays fixed.

For `Surface / Dialog`, check all four tones in each Components library.
Compare L2 for the trailing version badge and X2 for a title that wraps
beside the icon. See [dialog header sizing](styling.md).

1. Reproduce the issue on the affected path. Inspect the matching screen in both `Dark theme` and `Light theme` plus `Components` via OpenPencil MCP, and locate the code owner and focused tests in [task-map.md](task-map.md).
2. For layout, compare the same content and input state before and after across Dark/Light, `en`/`zh-TW`/`es`, narrow (`320 dp`) and wide widths, keeping pinned actions reachable when text wraps or the keyboard opens (see [styling.md](styling.md#shared-layout)).
3. For motion/transitions, verify what starts it, what moves, and what stays fixed. Exercise the real action, reverse it or press Back mid-transition, repeat rapidly, and test reduced motion. State changes, drafts, and capture readiness must stay valid if interrupted.
4. [Verify the affected states](testing.md#choose-checks-for-the-change) using `.agents/skills/verify-qpbc/SKILL.md` (host tests + targeted device captures or journeys), and record results or gaps in [Phase 6](../design/ui-revamp-progress.md#phase-6--layout-and-motion) or the linked issue.

## Syncing UI changes to OpenPencil

1. Inspect `qpbc-ui-revamp.fig` read-only while exploring or implementing code changes; never edit the `.fig` file speculatively.
2. When a UI change modifies visual layout, tokens, components, overlays, or English mockup copy, **confirm the change with the user first**.
3. After user confirmation, update the matching frames (and `Foundation` / `Components` pages when tokens or shared controls change) across **both** `Dark theme` and `Light theme` via OpenPencil MCP (following `.agents/skills/open-pencil/SKILL.md`), save (`save_document`), and refresh the open tab (`close_document` → `open_document`) before exporting or inspecting PNGs so stale desktop renderer caches cannot misdraw `INSTANCE` child icons. Keep `Legacy UI · Screenshots & flows` read-only.

## Verification

- Always inspect both `Dark theme` and `Light theme` in OpenPencil MCP before changing shared or screen UI; keep photos, crops, and identifier settings theme-independent.
- For preview and handoff comparisons, capture `combined-positioned`, `combined-horizontal`, `combined-result` and `controls-good-lock-unavailable` with the [fixture runner](screenshot-reference.md#select-states-and-languages). The last two exercise Result with external actions isolated.
- OpenPencil mockups are English at 390 × 844; implementation must still verify responsive widths and synchronized English, Traditional Chinese, and Spanish copy.
- When screens, overlays, flows, or components change in app code or `qpbc-ui-revamp.fig`, update any affected maintained docs (`docs/`, `design/ui-revamp-progress.md`, `PRODUCT.md`, `GLOSSARY.md`) and run `npm run verify`.
