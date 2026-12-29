# QPBC Dev screenshot references

Use this workflow to review app UI changes on the paired Samsung Galaxy S25+. Keep the existing flow images as approved references pending review. This workflow never promotes a baseline or writes to `flow/`.

The [Customize 3 frames](../design/ui-revamp-progress.md#customize-3)
use matching A–G codes under Normal Flow and Error UIs in both themes.
D7b, D7c and E5b are in Buttons only. Restore defaults uses inline Undo
instead of E3 or E3b. Use A1 for the secondary button
contrast and equal gaps between the three image actions.
A3 and A4 keep the star with label lines
and the same identifier sizes at different image intensities. A5 shows
centered icons and the single star from C5. A6 pairs a photo-only
preview with the crossed-out eye from C4. Compare A1 with A7 and
A3 with B1 for stable previews across tabs. Use A7 for row contrast,
B2 and B3 for Arrangement outlines and D1, D2 and D7 for preset outlines.
Compare [Dark B2](../design/openpencil/position-dark.png) with
[Dark C1](../design/openpencil/position-two-sliders-dark.png) for equal footer
buttons with one and two Position sliders. Rows D–E cover the
Appearance sheet and Full preview. Compare [Quick (Dark)](../design/openpencil/appearance-basic-dark.png)
and [Parts (Dark)](../design/openpencil/appearance-custom-dark.png) for matching
48 px pencil fields, outlined dark swatches and checkerboard opacity tracks.
Compare [D6](../design/openpencil/appearance-transparent-dark.png) for 0% hidden-part
feedback, [E5b](../design/openpencil/appearance-multirow-dark.png) for the
96 px tile and 10 px gap above the dots, [D7c](../design/openpencil/appearance-restored-dark.png)
for D2’s preset cards with inline Restore defaults Undo, and
[D7](../design/openpencil/appearance-mixed-dark.png) with
[D7b](../design/openpencil/appearance-matched-dark.png) for the Custom in Parts
header cue and the change from three mixed percentages to one highlighted slider
value with Undo. Check the same 50/50 footer split across all examples. Use existing [capture IDs](../screenshots/inventory.ts)
for the released app. For T1–T4 use the direct target cases below.
Use the [grid proportions](../design/ui-revamp-progress.md#panel-grid) for
illustrations, including the corners on the center and side cards in
Mode selection. Compare the [Dark and Light target examples](../design/ui-revamp-progress.md#panel-grid)
with the sunset on selected panels, including the dimmed Help backdrop.
Use `target-controls-saved`, `target-buttons`, `target-combined` and `mode-help`
for T1–T4. S02 covers fresh targets and `target-loop` (swipe left from
Controls + Buttons to Buttons only). S03 covers the three saved variants
on that same screen. O02 opens Help on saved Controls. Repeat with both
navigation modes. Preserve the dimensions of device screenshots.

For S1–S5 and R8 select `combined-import,combined-import-busy,combined-import-failed,combined-outer,combined-outer-help,combined-leave`.
Repeat with the `controls-` and `buttons-` prefixes for six-step headers.
Check both diagrams and their full captions in S5. The old outer zoom and
scrolled-example IDs are retired. Use `controls-reimport-busy` and
`controls-reimport-error` to compare the retained crop. R8 opens on the
second alignment panel in each flow. Check Stay and Leave calibration.

For S4, S6 and S7, select `controls-outer,controls-controls,controls-controls-some,controls-controls-empty,controls-controls-preview`
and repeat with the `combined-` prefix. Compare the partial selection
(Media player off) before and during Peek. Check all four labels and the
single note with Next disabled at zero. Include `buttons-buttons-keyboard`
to check the shared trigger beside search. The report records draft crop
and enabled IDs. Keep all fixture images and reports local.

For Q1, Q1b and Q2–Q5, select `buttons-outer,buttons-buttons,buttons-buttons-empty,buttons-buttons-error,buttons-buttons-preview,buttons-buttons-search,buttons-buttons-keyboard,buttons-buttons-custom,buttons-buttons-duplicate,buttons-icon-preset,buttons-icon-other`
plus the `combined-` equivalents (`combined-buttons`, `combined-buttons-empty`,
`combined-buttons-preview`, `combined-buttons-keyboard`, `combined-buttons-duplicate`,
`combined-icon-other`). The report records draft crop and ordered
`selectedButtons` (`id`, `label`, `customIconId`). Fresh Button and Combined
journeys exercise empty selection blocking, Wi-Fi/Bluetooth toggles, custom
`SHAZAM` with Generic `Music` (including Back cancellation preserving search
and selections before confirming), Quick Share and Mobile Data for the five-chip
Q1b example, Peek on the confirmed crop, and ordered alignment through export.
Journey input uses uppercase ASCII (`SHAZAM`, `QUICK`, `DATA`) so the physical
keyboard layout and active IME can stay unchanged. Verify the exact search field,
localized results and selected order. The screenshot fixture keeps `Shazam`.

For Q6 and Q7, select `controls-grid,controls-grid-1-1,controls-grid-1-8,controls-grid-8-1,controls-grid-8-8,controls-grid-help`,
`buttons-grid,buttons-grid-1-1,buttons-grid-1-8,buttons-grid-8-1,buttons-grid-8-8,buttons-grid-help`
and `combined-grid,combined-grid-1-1,combined-grid-1-8,combined-grid-8-1,combined-grid-8-8,combined-grid-help`.
Use the [Q6 and Q7 exports](../design/ui-revamp-progress.md#snapping-grid)
to compare the `1 - 8` text, 4 × 8 grid (21 interior dots) over the confirmed crop,
independent limit states (`1 × 1`, `1 × 8`, `8 × 1`, `8 × 8`), five-dot divider
and Help backdrop. Check the four orange column guides and eight blue
row guides on the two Q7 crops.

## Photo editor

Use `controls-`, `buttons-` and `combined-` with `background`, `preparing`,
`preview-busy`, `positioned`, `contrast`, `replacing`, `replacement-failed`,
`placement-help` and `recalibrate`. Compare P1’s tile to F1 and F2.
Check the full-width export action in A2 and the 10 dp gaps around the
secondary pair. On both Button targets, compare `image-32` against
`positioned` at 78% and `identifiers` for unchanged placement and tab bounds.
For A5–A7, B1–B7, C1–C7 and G7, select `image-icon`, `image-none`, `identifiers`,
`identifier-icon`, `identifier-none`, `single-fixed`, `corner-fixed`,
`horizontal`, `position-apart`, `position-apart-min`, `position-apart-max`,
`position-apart-long-default`, `position-apart-long`, `position-both-apart`,
`position-both-together`, `position-both-icon` and `vertical` on both
`buttons-` and `combined-` prefixes alongside `controls-positioned` to verify
synced tab symbols, theme highlight outlines, conditional Position/Appearance
rows, fixed-layout notes, 3 vs. 2 Appearance swatches, shadow-free labels,
Together/Apart arrangement cards, per-Button capped side padding at `0%`/`35%`/`94%`/`100%`
(including long localized 2×1 labels), independent vertical positioning,
Icon-only placement free of invisible labels, and pixel-stable preview/Export
bounds.
The synthetic [contrast grid](../screenshots/runtime/contrast.png) has cyan
columns and red rows at 128 px intervals. Lines must continue through gaps.
A8 uses the same preview proxy for the centered-square example.

Fresh journeys also open A8, close it, cancel a photo replacement,
exercise both F4 actions and replace the wallpaper with the grid. The
runner checks the original transform after dismissal and cancellation
and after Keep current. It resets fit before retrying, verifies the new
source dimensions and runs the existing sequential PNG capture pipeline.
Button journeys switch tabs before the photo checks. The picker outcomes
are scripted and captures stay in the app cache.

### Appearance

Use the `buttons-` or `combined-` prefix. Compare `appearance-mixed` (D7)
with `appearance-pending` (the library’s **Set opacity for all** slider)
and `appearance-matched` (D7b). The runner taps Match opacity, then
uses the measured slider bounds to set 70%. Check that only the first
adjustment changes the focused sample. The two neutral presets stay
unselected for custom colors throughout.

Compare `appearance-restored` (D7c) with `appearance-restored-part` after
tapping Restore defaults. Quick restores all visible parts, Parts restores
only Circle in this fixture. The fixed footer offers Undo immediately.
For `appearance-matched-narrow` and `appearance-restored-narrow` the
capture transformer constrains the sheet to 320 dp. The runner scrolls
the stacked picker, taps Undo, verifies the original 82%, 100%, 95% and
repeats the edit for the screenshot. Leave system display settings unchanged.

## Run a refresh

Use Node 24 (native TypeScript stripping), the project dependencies from `npm ci`, Android platform tools, the global agent-device CLI (tested with 0.21.15) and the installed debuggable QPBC Dev. On Windows the runner uses the npm global installation under `%APPDATA%\npm`. Run from the repository root in PowerShell.

The local inputs are `screenshots/fixtures/quick-panel.jpeg` (1080 × 2340) and `screenshots/fixtures/background.png` (2432 × 1664). Keep the original files. The panel contains network details. Fixtures and outputs are ignored by Git and stay on this machine. Copy them privately when preparing another checkout.

Use the current connection address from Android wireless debugging. Pair once if necessary, then use the connection port, which can change after reconnecting. Keep the phone unlocked, available and free of incoming overlays. Do not change system language, keyboard or display settings. Avoid editing app code while a run is in progress.

```powershell
$env:QPBC_SERIAL = '192.168.50.108:44463'  # replace if Android assigned a new port
adb connect $env:QPBC_SERIAL
npm run screenshots:inventory
npm run screenshots:test
npm run screenshots -- --run first --diagnose
npm run screenshots -- --run second --baseline first --diagnose
npm run screenshots:journeys -- --run navigation
```

Give each run a fresh name made of letters, digits, underscores and hyphens. Run one job at a time. A timestamp is used if omitted. The dedicated Metro server and the scenario dispatcher use IPv4 loopback with ADB reverse on TCP 8173 and 8174. The regular Metro server on 8081 can stay up. The runner verifies the Samsung model, debuggable package and Metro metadata, opens only `com.meh_chow.quickpanelbackgroundcropper.dev` and closes its own session. It removes only reverse mappings it created.

### Select states and languages

```powershell
npm run screenshots -- --run editor --group O12 --baseline first --scheme dark
npm run screenshots -- --run combined --flow combined --scheme dark
npm run screenshots -- --run pair --ids target-controls-saved,target-buttons,target-combined,mode-help --scheme light
npm run screenshots -- --run languages --locale zh --scheme dark
npm run screenshots -- --run spanish-light --locale es --scheme light
npm run screenshots:journeys -- --run combined-paths --flow combined --scheme dark
npm run screenshots:report -- --run second --baseline first --locale en --scheme dark
```

The default locale is English (`en`). The runner switches i18next in memory for Traditional Chinese (`zh`) and Spanish (`es`). Every run records the active device color scheme (`light` or `dark`) in `run.json`, `coverage.json`, `validation.json` and per-frame state evidence, storing Light and Dark baselines separately under `.screenshot-results/<run>/<scheme>/<locale>/`. Passing `--scheme light` or `--scheme dark` asserts that the phone matches the requested scheme before capture (omitting `--scheme` detects the active device scheme and locks it for the run). Use the same locale and color scheme when regenerating a report or validating a baseline; mismatched schemes or locales fail validation. The original panel screenshot and the phone keyboard retain their own language. Flow names are `shared`, `controls`, `buttons` and `combined`. Filters intersect. Journeys support a customization flow, color scheme and locale. Use the inventory JSON for exact IDs.

### Recover a run

```powershell
npm run screenshots -- --run interrupted --limit 12
npm run screenshots -- --run interrupted --resume --diagnose
```

A partial run exits nonzero. Restore the connection and repeat the same selection, name and locale with `--resume`, omitting the limit. Each accepted frame is atomically saved, then recorded in `run.json`. A resume checks the selection, source fingerprint, SHA-256 and Expo banner before reusing a frame. Start a new run if the app, fixture or selection changed. By default one retry remounts the scenario. Use `--retries 0` through `--retries 5` to adjust this.

Inspect the attempts in `run.json`, the optional app tree excerpts in `diagnostics/` and the latest server log in `.screenshot-results/metro.log`. Loss of focus or the companion connection interrupts the capture. After a hard process kill, check for a leftover dedicated server and reverse mappings before resuming. Do not close unrelated processes or change the user's network settings. Never reset app storage to repair a run.

Journey runs have a separate `journeys.json` checkpoint. Resume with the original arguments and `--resume`. The retry starts from Home for each unfinished path. The host records tap labels, expected text, final routes and export order. If ADB reports a dropped connection, reconnect only to the paired device. After a host ADB restart, restore any pre-existing development tunnel, such as `adb -s $env:QPBC_SERIAL reverse tcp:8081 tcp:8081` for the regular server.

## Review and validate

```powershell
npm run screenshots:validate -- --run first
npm run screenshots:validate -- --run second --repeat --journeys navigation
npm run screenshots:validate -- --run editor --partial
```

Open `.screenshot-results/<run>/<scheme>/<locale>/index.html` offline. Search by screen name, ID or inventory code, filter by path or comparison, then open a tile. Use the arrows to move between images. The two named run directories must stay together under the results root so the relative links to previous images work.

- `run.json` contains every requested ID, recorded `colorScheme`, state, transform, export order, checksum, duration and retry. `images/` holds full 1080 × 2340 PNGs. `thumbs/` contains smaller WebP previews.
- `coverage.json` lists `colorScheme`, missing or failed captures, IDs outside the selection, removed scenarios, identical groups and per-image metrics. `diff/` keeps full-resolution heatmaps. An identical frame needs no heatmap. Blue marks a difference of 1–12 in the largest RGB channel. Coral marks a difference above 12. `exact` counts every differing pixel. `changed` counts coral pixels, with inclusive bounding coordinates in `bounds`. `withinOnePixel` counts coral pixels where both colors match a neighbor in the opposite image within the same tolerance. This secondary measure never removes a difference.
- The validator checks the current inventory, every rendered ID and unique token, locale, color scheme, route, store step, requested seeds, image hash, missing files, gallery data and JavaScript syntax. Use `--partial` for subsets and `--scheme light|dark` to select the theme baseline. Use `--repeat` only for two independent runs of the same source, color scheme, locale and selection. It checks separate tokens and exact transform equality and lists differences in `validation.json`. For a UI change, omit `--repeat` and inspect the comparison manually. Validation does not approve visual changes.
- Look at changed and subtle frames. Android spinners, the pulsing export skeleton, text cursor, image decoding and one-pixel layout rounding can vary. Check duplicate groups too. Recalibrate ends at the same import UI, some target-specific screens share the same view, four Controls results can fit without scrolling, and some disabled actions change behavior without changing color. A matching screenshot alone does not prove behavior.

For the [calibration design in both themes](../design/ui-revamp-progress.md#calibration-target),
compare the target above the counter with mode selection at each step.
Check it again on re-entry and after changing targets.
Compare the top-left arrow against S1 across rows S, Q and R. Include
Q1b, error states and dimmed headers behind sheets and dialogs. Check the eye icon and **Peek** label in S6.
Compare the heading, toggle rows and note with their dimmed counterparts
in S7. Check for movement when the preview appears.
In S7, check that the green outline frames only S4’s selected content.
Verify the lower edges of Shazam and Mobile Data. Check for any added labels, panel boxes or dialog chrome.

For [Q1–Q5](../design/ui-revamp-progress.md#button-selection), compare
the search and Peek row, chip order and catalog checks across states. Include
the Q2 keyboard and the dimmed background of the Q5 icon picker. Check
that the music icon selected for Shazam matches its amber chip in Q1b.

In [Step 6](../design/ui-revamp-progress.md#panel-alignment), compare
Button box, Brightness and Mobile Data at 1, 2 and 9 of 9. Count zero, one and
eight confirmed orange rectangles respectively. Compare their labels and
tints with `combined-adjust-brightness` and `combined-adjust-mobile-data`.
Compare the last panel with `combined-review` and the tappable dashed
repair box with `combined-bounds-error`. Use the [profiling protocol](../.scratch/qpbc-2-0-0/calibration-profile.md)
for gesture timing outside the capture window.
Check that snapped outer sides lie on the green boundary. Check the count below the image and the three-stop slider
against legacy `combined-adjust-buttonBox`. Match the green outline to Q6.
Compare [R4](../design/openpencil/alignment-help-dark.png) with R1b behind the sheet.
In [Step 7](../design/ui-revamp-progress.md#layout-review), match R5 and R6 to R2’s confirmed outer-area crop (green guide area only).
Check all nine orange boxes in R5, including Mobile Data without handles.
In [R6](../design/openpencil/review-bounds-dark.png), check that the eight valid boxes match R5 while the dashed Media player box extends past the right edge of the green guide. In [R7](../design/openpencil/review-help-dark.png),
check that both rows of dots are centered in the gaps in Aligned.
The dashed box in Too high should cross the top row of dots.

## Coverage and boundaries

The [source inventory](../screenshots/inventory.ts) expands to 289 scenarios per locale and theme. Both Button targets have 23 Appearance cases plus four focused cycling examples, and all three targets cover F5 capturing/saving progress plus F6–F7 and Gallery permission/pre-write failure dialogs.
The generated `.screenshot-results/inventory.json` connects them to route owners, the active error keys, embedded overlays, dialogs and sheets. The audit includes the development update preview and Play update dialogs. D01, D02 and O08 stay in the historical inventory. The retired import-first and must-calibrate messages are no longer injected.

| Path | States | Coverage |
| --- | ---: | --- |
| Shared | 18 | Home, announcement, update dialog states, update preview, mode carousel, help and target selection |
| Controls only | 58 | Shared picker and export errors (F5 capturing/saving, F6 capture failed, permission denied, pre-write Gallery failure, F7 partial save), Good Lock fallback, Control selection, grid axes and 1–8 limits, four active panel steps, snap strengths, R4/R7 diagrams, validation and export |
| Buttons only | 102 | Search, chips, keyboard, custom icons, grid axes and 1–8 limits, five active Button steps, identifier content modes, Position sheet (A5–A6, B1–B7, C1–C7, G7), 2.0 per-part Appearance sheet (D1–D7c, E1–E2, E4–E7, E5b, G2–G6), editor, F5–F7 export progress and recovery, result sizes |
| Controls + Buttons | 111 | Both selections, grid axes and 1–8 limits, all nine active steps, validation, tutorials, placement, identifier content modes, Position sheet (A5–A7, B2–B7, C1–C7, G7), 2.0 per-part Appearance sheet (D1–D7c, E1–E2, E4–E7, E5b, G2–G6), editor, F5–F7 export progress and permission/failure recovery, scrollable result |

The screenshot runner mounts the actual Expo Router screens in QPBC Dev. A dedicated Metro transformer substitutes the root coordinator, a fixture picker, memory-backed preferences, temporary export storage and external links. Local hook initializers can open individual states. A token tied to the request, an active app report, Android focus, the accessibility tree and PNG checks guard capture identity. The runner masks the live status bar and keyboard suggestion area on the host and uses agent-device without Android screenshot stabilization or a test IME.

The SDK 58 capture launch hides the floating Expo tools button for that process only. The reporter reads the same theme and safe-area providers as the screen so it can observe changes while Help is open.

Each customization flow has a fresh and a saved-calibration journey. Fresh runs dismiss target Help with Android Back and verify the exported target. These use agent-device taps, real navigation and app validation. Precise coordinates replace manual rectangle dragging. Fresh paths with Controls turn off all four, try Next, re-enable all except Volume,
then close Peek with image and backdrop taps and Android Back on separate visits.
They check enabled IDs, crop, guided order and the absence of Volume from export.
Fresh paths go through the actual sequential capture renderer, verify Good Lock order and keep the output in temporary app files. Saved paths return to Customize after recalibration. The fixture picker simulates a failed first attempt, successful retry, cancelled replacement, failed replacement and successful replacement. The runner moves and resizes the actual crop, compares the committed bounds, dismisses S5 with Android Back and checks footer Back, Android Back, Stay, header Back and Leave calibration. The original preset must be active again. Direct error and busy captures demonstrate UI states. They do not test an actual failed update, permission request or media operation.

The system picker, permission UI, external Good Lock and Samsung Store, applied system panel, production version label, native startup splash and `__DEV__`-only inspection routes (`/theme-reference`, `/expo-ui-probe`, `/component-gallery`, `/reset-probe`) are excluded. S04 runs only in development. Production Metro omits all five inspection routes. The development launcher and startup transition cannot represent a released cold start reliably. No system UI is opened for these cases. The user-supplied fixture remains visible in calibration. Test manual device integration separately if needed.

## Placement and maintenance

The fixture mapping in [geometry.ts](../screenshots/runtime/geometry.ts) is expressed in the original screenshot's pixels. It scales to the working image after normal import. The source focal point is (0.487, 0.337) of the wallpaper. Each zoom multiplies the app's fit transform. The resulting placement is clamped by the app and recorded in every applicable capture.

| Path | Zoom | Target inside the customization area |
| --- | ---: | --- |
| Controls only | 1.13 | (0.49, 0.20) |
| Buttons only | 1.46 | (0.50, 0.057) |
| Controls + Buttons | 1.08 | (0.49, 0.25) |

The eye line falls inside the Button box for layouts with Controls and across the upper Buttons in Buttons only. When swapping fixtures, measure the new rectangles, adjust these anchors, then review all three positioned and result screens. Keep a new baseline name.

1. Inspect changed screens, hooks and dialogs. Add a stable scenario ID, inventory code, starting route, localized assertion and any required state to `screenshots/inventory.ts`. Keep existing IDs for unchanged concepts. Update the route and surface map in `runner/inventory.cjs`. The audit detects file names and literal error keys. It cannot infer new states within an existing component.
2. Use real actions for interactive behavior. Add selector handling in `runner/actions.cjs` and destination checks in `runner/identity.cjs`. If a state is otherwise difficult to hold, add only the necessary initializer to the dev transformer. Unapplied seeds must fail the run. Keep storage, external destinations, picker and export substitutions isolated during refactors.
3. Run the inventory, host tests, selective refresh, relevant journeys and `npm run verify`. Run two full passes for a new baseline and inspect the comparison before approval. Retain the previous reviewed library.
4. The Metro flag requires development mode, `APP_VARIANT=dev` and `QPBC_CAPTURE=1`. The transformer additionally checks Android and the dev transform option. The mounted runtime checks the application ID and `__DEV__`. Never import this harness or its fixtures from production code. Recheck bundle exclusion after changing Metro or Expo.

## S25+ verification record

### Ticket 22

The isolated QPBC Dev client (`2.0.0-dev`, `30000052`) was rebuilt without
temporary `[DEBUG-a4f2]` Play update diagnostics and with `ScreenShell`
collapsing bottom padding to `16 dp` while keyboard avoidance is active
(resolving Ticket 21's five-chip keyboard clipping under Gesture navigation).
At regular text size on the Galaxy S25+ (`SM-S9360`, Android 16 / SDK 36):

- **Full 289-scenario suite across both themes:** `289 / 289` Dark (`en`) and
  `289 / 289` Light (`en`) captures passed validation (`578 / 578`, zero
  failures), covering all 89 paired OpenPencil codes, the 1.x → 2.0 reset
  consent dialog (`home-reset-warning`), and unpictured loading/error states.
- **12-combination matrix (Dark/Light × Gesture/Three-Button × `en`/`zh`/`es`):**
  all 72 end-to-end fresh and saved journeys (`3,528` recorded taps) and all
  204 targeted captures passed validation on first attempt, including the
  updated five-chip keyboard layout (`buttons-buttons-keyboard`,
  `combined-buttons-keyboard`) showing the full first `Wi-Fi` catalog row cleanly
  above `Back`/`Next` in both Gesture and Three-Button modes, plus 320 dp narrow
  Appearance undo/restore states.
- **Cross-theme `1024 × 1024` PNG integrity:** raw sequential exports for
  `Controls + Buttons` (`01`–`09`: 4 Controls + 5 Buttons with identifiers)
  captured in both Dark and Light themes decoded at exact `1024 × 1024` with
  bit-for-bit identical SHA-256 (`0` differing pixels, `maxDelta = 0`), opaque
  Controls (`alpha 255`), and alpha-preserving 78%-intensity Buttons (`alpha 198..250`).
- **Live 1.x → 2.x reset, upgrade & deep-link suite:** live cold-start testing
  against real MMKV storage via `/reset-probe` caught and verified a critical
  fix for a `react-native-mmkv` v4.3.2 `WeakRef` `AppState`/`memoryWarning`
  use-after-free deadlock after `deleteMMKV("quick-panel")` (now prevented by
  shadowing `checkContentChanged`/`trim` and disposing the legacy Nitro handle
  before removal). All 7 live scenarios passed: retired `/calibration` redirect
  to `/select-mode`, clean start + single `What's new` (no repeat), 1.x `Exit`
  and Android Back preserving legacy data, 1.x `Continue` clearing only
  `quick-panel` (surviving Home → foreground resume), interrupted reset resuming
  idempotently, 2.x saved layout preservation, and unreadable storage blocking
  safely.
- **Production bundle & signed release AAB (`2.0.0`, `30000052`):** production
  Hermes export + source map excluded all five `__DEV__` inspection routes,
  capture runtime, AniUI/Gorhom, and `[DEBUG-a4f2]`. Local signed AAB
  (`android/app/build/outputs/bundle/release/app-release.aab`, `67.99 MB`,
  SHA-256 `05a1ea236eac8aa5378cc6febdc7f6e719d62caabf131d910c81780b9c3c36a4`)
  passed upload-key SHA1 verification (`C8:20:EE:CB:9B:E4:A5:63:42:B8:59:12:5F:3B:81:80:69:D1:68:9B`),
  Play service-account read-only validation, and en-US Play notes length check
  (`316 / 500` characters including `Build version: 30000052`). External Play
  Internal upload, live Play Internal update retest, manual QuickStar visual
  comparison, and Production promotion remain gated on explicit user approval.
  Original Dark theme, Gesture navigation, and reverse tunnels were restored.

### Ticket 21

The isolated QPBC Dev client (1.7.5-dev, 30000051) was rebuilt with R8
minification. At regular text size, all six fresh and saved journeys passed
on each combination of Dark and Light, Gesture and Three-Button, and English,
Traditional Chinese and Spanish. The 72 journeys covered 3,528 recorded steps.
Fresh runs reached Result with 3, 5 and 8 ordered outputs for Controls only,
Buttons only and Controls + Buttons. Saved runs returned to Customize after
leaving recalibration. The harness used project fixtures and simulated album
writes and external handoffs.

All 132 targeted captures passed validation against the same source and
fixtures. Each of the 12 sets covered the six target states, Help, Button
search with the keyboard open and three Results. Visual review found only
three targets. With five chips and Gesture navigation, English and Spanish
showed part of the first scrollable search row above the pinned footer.
Recheck this case on short screens during release verification.

The runner verifies exact search input and handles Compose labels exposed
as sibling text in the same control. The affected Traditional Chinese paths
passed after rerunning from Home. The original device settings and connections
were restored. A separate production Hermes export excluded the five inspection
routes, capture harness and retired UI. The old `/calibration` link remains a
redirect to `/select-mode`.

### Ticket 20

Galaxy S25+ running QPBC Dev 1.7.5-dev (30000051) at regular text size,
using agent-device 0.21.15. All 93 Result (X1) and Good Lock fallback (X2)
captures passed validation and visual review on first attempt across all 12
combinations of Dark and Light themes, Gesture and Three-Button navigation,
and `en`, `zh`, and `es`: 30 Dark Gesture captures (10 per locale covering
`controls-result`, `controls-result-bottom`, `buttons-result`,
`buttons-result-bottom`, `buttons-result-one`, `combined-result`,
`combined-result-bottom`, `controls-good-lock-opening`,
`controls-good-lock-unavailable`, and `controls-store-opening`) plus 21
captures each in Dark Three-Button, Light Three-Button, and Light Gesture (7
scenarios × 3 locales). Visual review confirmed exact X1–X2 parity in both
Dark and Caramel cream Light themes: accent radial glow and concentric check
emblem above the centered `Exported successfully` title (no subtitle or green
card), frameless `RadiusLarge` (`24 dp`) shadowed tiles with translucent
`Canvas` `01..NN` tabular order pills (`Highlight`) and panel-name-only
labels, centered layout for 1 tile (`buttons-result-one`) and 4 tiles
(`controls-result`), odd-count 5-tile (`buttons-result`) and 9-tile
(`combined-result`) lists peeking under the seamless bottom scroll fade and
scrolling cleanly to `05` / `09` (`combined-result-bottom`) with the fade
eased out, equal-height `56 dp` `Open Good Lock` (inline external-link icon
and busy spinner state) and `Back home` actions clearing both Gesture and
Three-Button bars, and X2 `AppDialog` (`Tone=Neutral`, `Icon / Info`, equal
`Close` / `Galaxy Store` actions, busy `Opening Galaxy Store` spinner with
`Close` disabled, and localized manual Gallery album guidance across all three
locales).

End-to-end Dark Gesture journeys verified `controls-journey-new` (56 taps —
confirming disabled `Volume` exclusion, Good Lock order `01`–`03`, X2
`Close` and `Galaxy Store` preserving Result and `ownedCount`) plus all three
saved recalibration journeys (`controls`, `buttons`, `combined`, 18 taps
each); `buttons-journey-new` and `combined-journey-new` were blocked only at
the Step 3 Button search `fill("Shazam")` step by the device's active IME
state (unchanged per runbook), while `buttons-result` / `buttons-result-bottom`
/ `buttons-result-one` / `combined-result` / `combined-result-bottom` ran the
real sequential capture renderer into `/result` on device. A dedicated live
Combined 9-tile Result check on QPBC Dev verified `Open Good Lock` → X2
`Close` (Result preserved) → `Back home` (returning to `/`, clearing exports,
preserving `lastExportedAdvancedTarget = "combined"`) → `Start customizing`
(preselecting `Controls + Buttons`). Original Dark theme, Samsung Gesture
navigation, and reverse tunnel state were verified and restored afterward.

### Ticket 19

Galaxy S25+ running QPBC Dev 1.7.5-dev (30000051) at regular text size,
using agent-device 0.21.15. All 84 export progress and failure-recovery
captures passed validation and visual review across all 12 combinations of
Dark and Light themes, Gesture and Three-Button navigation, and `en`, `zh`
and `es`: 30 Dark Gesture captures (10 per locale covering `exporting`,
`exporting-saving`, `export-capture-failed`, `export-gallery-failed`,
`export-permission-denied` and `controls-export-gallery-write-failed` across
Controls, Buttons and Combined) plus 18 captures each in Dark Three-Button,
Light Three-Button and Light Gesture. Visual review confirmed crisp F5
**Creating images** vs. **Saving to Gallery** phase headers, real tabular
completed/total counters, proportional progress bars, static calibrated
previews, generous Gesture and Three-Button clearance below the guidance note,
and exact F6/F7/permission-denied/pre-write `AppDialog` (`Tone=Error`) cards
with equal-width `Close` and `Try again` actions over the dimmed editor.

All 6 English Dark Gesture journeys passed on first attempt
(`controls-journey-new` 52 taps, `controls-journey-saved` 18 taps,
`buttons-journey-new` 79 taps, `buttons-journey-saved` 18 taps,
`combined-journey-new` 97 taps, and `combined-journey-saved` 18 taps). Every
fresh journey exercised four real sequential export runs on device: (1) capture
failure after panel #1 -> F6 (`Export interrupted`), zero Gallery writes,
owned temporary capture cleaned (`ownedCount === 0`), unchanged transform and
last-success target, dismissed with `Close`; (2) permission denial ->
`Gallery access needed` without a partial-save warning and `ownedCount === 0`;
(3) `Try again` -> Gallery write failure after the first write -> F7
(`Couldn’t save images` partial-save warning), `ownedCount === 0`, no Result
navigation or last-success update; and (4) `Try again` -> clean sequential
1024 × 1024 PNG capture into Result in Good Lock order with the remembered
target updated. Original Dark theme, Samsung Gesture navigation, and reverse
tunnel state were verified and restored afterward.

### Ticket 18

Galaxy S25+ running QPBC Dev 1.7.5-dev (30000051) at regular text size,
using agent-device 0.21.15. The five Appearance states above passed in all
12 combinations of Dark and Light, Gesture and Three-Button, and English,
Traditional Chinese and Spanish. In every pair the sampled preview pixels
matched between D7 and the pending slider and changed at 70%. The image
transform stayed identical through matching and both reset scopes.

The 73 validated captures comprise those 60, four Combined cross-checks
(Dark Gesture, English and Traditional Chinese), three HEX keyboard checks
(Dark Three-Button) and six 320 dp sheet checks (Dark Gesture). At 320 dp
both Undo actions were tapped in each language. Spanish wrapped the reset
status to two lines and kept **Deshacer** visible.

An English Combined fixture also exercised Android Back from the pending
slider, both Undo actions, Cancel after matching, Android Back after reset,
and Confirm after each operation. Reopening recovered the expected draft
values in memory and the image transform stayed unchanged. The test used
isolated preferences. Dark mode, Samsung gestures and reverse mappings
were verified against the starting state.

### Ticket 17

On Galaxy S25+ with QPBC Dev 1.7.5-dev (30000051), regular text and
agent-device 0.21.15, all 12 combinations of Dark and Light themes, Gesture
and Three-Button navigation, and `en`, `zh`, `es` passed validation and visual
review (192 captures total: 54 Dark Gesture captures across 18 scenarios per
locale covering D1–D6, E1, E2, E4–E6, E5b, G2, G4, G6, cycling, and Buttons vs.
Combined parity; 108 captures across Dark Three-Button, Light Three-Button, and
Light Gesture; plus 30 post-fix Three-Button captures across Dark/Light and
`en`/`zh`/`es`).

Initial on-device inspection caught three platform-specific issues that were
fixed and re-verified on hardware: (1) `reanimated-color-picker`'s `colorKit.HSV`
regex requires integer hue strings (`^\d{1,3}`), so `formatHsvString` was
changed to round HSV channels to integers and pass exact `#RRGGBB` directly when
brightness > 0 while reserving `hsv(h, s%, 0%)` for zero-brightness hue
retention; (2) the `12 × 12` hidden Circle swatch checkerboard contrast in `D6`
was increased for Dark and Light readability; and (3) Three-Button navigation
overlapped the bottom edge of `Cancel`/`Confirm` inside the translucent `Modal`
sheet, resolved by enforcing `Math.max(touch.controlHeight, insets.bottom + spacing.md)`
when the keyboard is closed (while keeping `16 dp` above the IME when open) plus
`statusBarTranslucent` and `navigationBarTranslucent`.

All 6 English Dark Gesture journeys passed on first attempt
(`controls-journey-new` 48 taps, `controls-journey-saved` 18 taps,
`buttons-journey-new` 75 taps, `buttons-journey-saved` 18 taps,
`combined-journey-new` 93 taps, and `combined-journey-saved` 18 taps),
exercising Appearance open → Full preview → Android Back (returns to Appearance
sheet) → Parts → Cancel (discards) → reopen → Light preset → Parts → Icon →
Confirm → immediate sequential Good Lock PNG capture. Original Dark theme,
Samsung Gesture navigation, and reverse tunnel state were restored afterward.

### Ticket 16

On Galaxy S25+ with QPBC Dev 1.7.5-dev (30000051), regular text and
agent-device 0.21.15, all 12 combinations of Dark and Light themes, Gesture
and Three-Button navigation, and `en`, `zh`, `es` passed validation and visual
review (165 captures total: 57 Dark Gesture captures across 19 scenarios per
locale covering B2–B7, C1–C3, C6, G7, `single-fixed`, `corner-fixed`, and
Buttons/Combined parity, plus 36 captures each in Dark Three-Button, Light
Three-Button, and Light Gesture).

Initial on-device inspection of 2×1 long-label tiles caught an Android Fabric
wrapping behavior where multi-word labels (`Mobile Hotspot`, `Take Screenshot`,
`Nearby Devices`, `Protector de la vista`) wrapped onto a clipped second line
before `adjustsFontSizeToFit` ran; updating `ButtonIdentifierOverlay` to
compute programmatic single-line `fontScale` (`minimumFontScale = 0.7`) from
an unconstrained first layout pass resolved all word drops across `en`, `zh`,
and `es`. Validating the provisional `35%` Apart side-padding reset default
(`0.199 × cellSize`) on 2×1 long labels (`Eye Comfort Shield` / `護眼模式` /
`Protector de la vista`, `Mobile Hotspot` / `流動熱點` / `Punto de acceso móvil`,
`Take Screenshot` / `擷取螢幕截圖` / `Captura de pantalla`, `Nearby Devices` /
`附近裝置` / `Dispositivos cercanos`) confirmed balanced concentric pill margins
on short/medium labels and clean per-Button capping without icon overlap or
clipping at both `35%` and `100%` across all three languages; `35%` is recorded
as the validated 2.0.0 default.

All 6 English Dark Gesture journeys passed on first attempt
(`controls-journey-new` 48 taps, `buttons-journey-new` 65 taps,
`combined-journey-new` 83 taps, and all 3 saved recalibration journeys at 18
taps each), exercising Position open → Apart → Cancel (discarded), reopen →
Apart → Android Back (discarded), reopen → Apart → Reset side padding (`35%`)
→ Confirm (`Apart` applied without altering `transform`) → immediate sequential
Good Lock PNG capture. Original Dark theme and Samsung Gesture navigation were
restored afterward.

### Ticket 15

On Galaxy S25+ with QPBC Dev 1.7.5-dev (30000051), regular text and
agent-device 0.21.15, all 12 combinations of Dark and Light themes, Gesture
and Three-Button navigation, and `en`, `zh`, `es` passed validation and visual
review: 57 Dark Gesture captures (19 per locale covering `controls-positioned`,
`A5`–`A7`, `B1`, `C4`, `C5`, `C7`, `horizontal`, `vertical`, and paired Image/Identifiers
views), 117 Dark Three-Button, Light Three-Button, and Light Gesture captures
(13 per combination × 9), plus 60 post-fix regression captures (`Dark Gesture`
and `Light Three-Button` across `en`/`zh`/`es`) confirming the `StyleSheet.absoluteFill`
+ `flex: 1` `ScrollView` fix eliminated an Android Fabric `ScrollView` vertical
offset caught during initial `zh`/`es`/Light review.

Pixel comparisons across Image and Identifiers tabs confirmed 0 differing pixels
on the anchored `Export PNGs` CTA and 0 differing pixels on the preview across
`Icon`, `None`, and `Combined` pairs (and ≤ 0.02% subpixel text anti-aliasing on
`Buttons` `Both`). All 6 English Dark Gesture journeys (`controls-journey-new`
48 taps, `buttons-journey-new` 55 taps, `combined-journey-new` 73 taps, and all
3 saved recalibration journeys at 18 taps each) passed on first attempt,
exercising `Identifiers` → `None` → `Icon` → `Both` → `Image` with unchanged
transforms and sequential Good Lock PNG capture. Original Dark theme, Gesture
navigation, and reverse tunnel state were restored afterward.

### Ticket 14

On Galaxy S25+ with QPBC Dev 1.7.5-dev (30000051), regular text and
agent-device 0.21.15, all 168 [photo editor](#photo-editor) captures passed
validation and visual review without retries. Each of the 12 combinations
of Dark and Light, Gesture and Three-Button navigation and `en`, `zh`, `es`
covered P1 and framing on all three targets, the 32% Button variant,
combined preparation, replacement, recovery, placement Help, Identifiers
and the Button search keyboard. Pixel comparisons confirmed stable P1/F1/F2
tile, preview and Export PNGs positions when switching tabs.

An additional 14 Dark Gesture English captures included all three contrast
previews. Corresponding cyan columns aligned within half a physical pixel
across panel gaps. All six journeys passed in that configuration. Fresh
layouts exercised placement Help, cancelled and failed replacement, both F4
actions, Reset fit and sequential export in Good Lock order. Saved journeys
returned to import for the same target and preserved the calibration on Back.

A live drag from 78% to 32% kept the combined transform unchanged. After
pinching and panning the Controls-only grid, all four temporary PNGs decoded
at 1024 × 1024. Sampled checkerboard interiors matched the working transform
for Button box, Media player, Brightness and Volume. The runner substituted
picker results and kept captures in QPBC Dev cache. Host tests simulated
picker availability, restart and memory errors and exercised 320, 390 and
600 dp layouts. No forced system memory pressure or Gallery writes. The
original Dark theme, Gesture navigation and reverse connections were restored.

### Ticket 13

QPBC Dev 1.7.5-dev (30000051) on the Galaxy S25+ at regular text size with
agent-device 0.21.15. All 216 captures passed validation and visual review
across all 12 combinations of system theme (Dark and Light), navigation mode
(Gesture and Three-Button) and app language (`en`, `zh`, `es`): 90 Dark Gesture
captures covering all three targets (`controls`, `buttons`, `combined`) across
R1, R1b, R2, R3 overlap, R4 alignment help (Control and Button families), Low
and Strong snap strength, pending-gesture disabled Next, R5 layout review, R6
out-of-bounds repair (`Fix Media player` / `Fix Bluetooth`), and R7 review help,
plus 42 captures each in Dark Three-Button, Light Three-Button and Light
Gesture. Visual review caught and verified the fix for equal-width paired cards
inside Compose `ModalBottomSheet` in R4 and R7, confirmed 21 interior `#D5BDF7`
grid dots across both Step 6 alignment and Step 7 review, violet/blue active
boxes with `12 px` corner handles, fixed labeled orange completed boxes, compact
Spanish `Datos móviles` and wrapped `Corregir Reproductor multimedia` buttons,
dashed `#F28B9A` overlap and out-of-bounds overhang cues, and clean Gesture and
Three-Button bar clearance.

All six English Dark Gesture journeys passed on first attempt
(`controls-journey-new` 41 taps, `buttons-journey-new` 45 taps,
`combined-journey-new` 63 taps, plus all three saved recalibration journeys at
18 taps each), exercising R4 alignment help and R7 review help dismissal via
Android Back, ordered panel alignment (including Shazam's two-row span), saving
valid layouts and reopening through P1, abandoning recalibration without
altering prior saves, and Good Lock export order. Original phone theme (Dark),
Gesture navigation and the `tcp:8081` reverse tunnel were restored afterward.

### Ticket 12

QPBC Dev 1.7.5-dev (30000051) on the Galaxy S25+ at regular text size
with agent-device 0.21.15. All 162 captures passed validation and visual
review across all 12 combinations of system theme (Dark and Light),
navigation mode (Gesture and Three-Button) and app language (`en`, `zh`,
`es`): 54 Dark Gesture captures covering all three targets (`controls`,
`buttons`, `combined`) at `4 × 8`, `1 × 1`, `1 × 8`, `8 × 1`, `8 × 8` and
Q7 `How to set the grid`, plus 36 captures each in Dark Three-Button,
Light Three-Button and Light Gesture. Visual review confirmed 21 interior
`#D5BDF7` dots at `4 × 8` (0 at `1 × 1`, 7 at `1 × 8` and `8 × 1`, 49 at
`8 × 8`), only Rows `+` disabled at `4 × 8`, independent min/max disabled
states at all four limits, aligned five-dot center divider, bright green
outer stroke on the confirmed crop in both themes, `1 - 8` copy spacing
across all three locales, four orange column guides and eight blue row
guides in Q7 `AppBottomSheet`, and clean Gesture and Three-Button bar
clearance.

All six English Dark Gesture journeys passed on first attempt
(`controls-journey-new` 37 taps, `buttons-journey-new` 41 taps,
`combined-journey-new` 59 taps, plus all three saved recalibration
journeys at 18 taps each), verifying header Help → Q7 → Back returning
unchanged counts, grid stepping, advancing to alignment and stepping Back
to restore the grid draft, and Good Lock export order. Original phone
theme (Dark), Gesture navigation and development reverse tunnel were
restored afterward.

### Ticket 11

QPBC Dev 1.7.5-dev (30000051) on the Galaxy S25+ at regular text size
with agent-device 0.21.15. All 162 captures passed validation and visual
review across all 12 combinations of system theme (Dark and Light),
navigation mode (Gesture and Three-Button) and app language (`en`, `zh`,
`es`): 54 Dark Gesture captures (`buttons` and `combined` outer, Q1b five-chip
list, empty/error Q3, Peek S7, search, keyboard Q2, custom Add, duplicate Q4,
and Q5 Preset/Generic icon picker) plus 36 captures each in Dark Three-Button,
Light Three-Button and Light Gesture. Every Peek frame preserved the exact S4
working crop and five-chip selection order; Search, Peek, chips, results and
Back/Next stayed reachable above the keyboard without footer overlap; Q5
cleared both Gesture and Three-Button bars cleanly.

All six English Dark Gesture journeys passed on first attempt: `buttons-journey-new`
(35 taps) and `combined-journey-new` (53 taps) verified empty Button blocking,
canonical/localized search, `Shazam` with `Generic` → `Music` (first cancelling
Q5 via Android Back to confirm search and selections remain intact, then
reopening and confirming `Add “Shazam”`), the five-chip Q1b order (`Wi-Fi`,
`Bluetooth`, `Shazam`, `Quick Share`, `Mobile Data`), exact-crop Peek, and
ordered alignment through Good Lock export (`button-1`–`button-5`, plus
`buttonBox`, `mediaPlayer`, `brightness` in Combined). `controls-journey-new`
and all three saved recalibration journeys passed without regression. Original
phone theme (Dark), Gesture navigation and development reverse tunnel were
restored afterward.

### Ticket 10

QPBC Dev 1.7.5-dev (30000051) on the Galaxy S25+ at regular text size
with agent-device 0.21.15. All 132 captures passed validation and visual
review. The 12 combinations of system theme, navigation mode and app
language each cover S4, S6 with all, some and no Controls enabled, and
S7 for both applicable targets plus the Buttons-only keyboard. Two frames
were recaptured after an incoming overlay. All 24 S7 crops matched the
S4 working coordinates, with the partial S6 selection retained behind them.
Peek also stayed open through 12 live theme changes across all languages.
The combined path used gesture navigation and Controls only used three
buttons. Image taps, backdrop taps and Android Back each retained the
two enabled Controls and the crop. The original settings were restored.

Component tests simulated 320, 390 and 600 dp widths. The phone kept its
normal display size. The fresh English Dark gesture journeys exported
three Controls, two Buttons and five combined files in Good Lock order
using the isolated fixture picker and temporary output. All three saved
journeys restored the original layout after leaving recalibration.

### Ticket 09

QPBC Dev 1.7.5-dev (30000051) on the Galaxy S25+ at regular text size,
using agent-device 0.21.15. All 84 captures passed validation and visual
review. Each combination of Light and Dark, gesture and three-button navigation,
and English, Traditional Chinese and Spanish covered S1–S5 and R8 for
Controls + Buttons plus the Buttons-only keyboard. The Spanish crop tutorial
and exit dialog stayed open across live changes from Dark to Light and back.
Open Help from S4 for this check. A separate cold-start probe did not reliably
expose the seeded sheet to the automation tree.

All six English Dark gesture journeys passed. The three fresh fixtures
exported 4, 2 and 6 panels in order. The three saved journeys returned to
Customize with the previous crop intact. These checks used the fixture picker
and temporary output described above. Component tests simulated 320, 390 and
600 dp widths. The phone retained its normal display size.

### Initial reference library

The initial local library was captured on 12–13 December 2026 with QPBC Dev 1.7.5-dev on the paired S25+. The two full English runs used the same fixture and rendering inputs. Outputs below are local to this checkout and have not been promoted.

| Directory under `.screenshot-results/` | Evidence |
| --- | --- |
| `reference/en/` | 243 captures, zero missing. The first 12 entries retained their hashes and render tokens across an interruption. Five Expo refresh banners detected during review were recaptured. |
| `repeat/en/` | 243 independent captures with fresh tokens and equal placement transforms. All four positioned screenshots, all four primary result screenshots and all four keyboard states matched pixel for pixel. |
| `paths/en/` | Eight successful journeys with 83 taps in total. The saved paths reached recalibration. Fresh paths exported 4, 4, 2 and 6 panels respectively. Three Advanced journeys were resumed following an Android radio-button selector correction. |
| `languages/zh/` | 12 Traditional Chinese samples. A controlled stop produced 3 captures and 9 missing entries. Resume preserved those 3 and captured the remaining 9. Full Traditional Chinese coverage remains unverified. |

The English comparison found 190 pixel-identical frames and 21 with only small color shifts. In 32 frames at least one channel changed by more than 12. Of these, 22 showed a spinner or loading skeleton and 10 showed differences in calibration outlines or appearance previews. Across 614,109,600 pixels, 539,058 differed at all and 93,790 exceeded the threshold. The gallery keeps all 53 difference images. Use the metrics as review evidence, never as a blanket tolerance for future changes.

The online device session is unnecessary for regenerating these local reports. From the repository root run the following checks.

```powershell
npm run screenshots:validate -- --run reference --checkpoint
npm run screenshots:validate -- --run repeat --repeat --journeys paths
npm run screenshots:validate -- --run languages --locale zh --partial --checkpoint
```

A local production-mode Android JS export of the dev variant was checked for capture runtime markers and both fixture hashes. No capture assets or runtime markers were present. This check did not install or run the released app. The offline gallery was exercised in a local DOM test, including search, filters, comparison views and navigation. The initial host ADB connection stalled during cleanup. Closing QPBC Dev before disconnecting the local dispatcher allowed subsequent jobs to finish normally.
