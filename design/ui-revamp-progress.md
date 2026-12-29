# QPBC UI Revamp Progress

**Design frozen for 2.0.0 at `aa150e0`.** Use read-only OpenPencil MCP inspection.
See the [implementation plan](../.scratch/qpbc-2-0-0/README.md) and
[screen comparison](../.scratch/qpbc-2-0-0/comparison.md). Earlier polish
notes below describe design history. The frozen labels and Phase 5 decisions
take precedence for implementation.

Open [qpbc-ui-revamp.fig](openpencil/qpbc-ui-revamp.fig) in OpenPencil.
`Dark theme` and `Light theme` each have 89 English screens at
390 × 844 and their own Foundation and Components pages. Keep the Legacy UI
gallery read-only.

| Gallery | Foundation | Components | Screen previews |
| --- | --- | --- | --- |
| Dark theme | [Foundation · Dark](openpencil/foundation-dark.png) | [Components · Dark](openpencil/design-system.png) | [Landing](openpencil/single-preview-landing.png) · [Import screenshot](openpencil/import-dark.png) · [Choose background](openpencil/choose-background-dark.png) · [Customize](openpencil/customize-dark.png) |
| Light theme | [Foundation · Light](openpencil/foundation-light.png) | [Components · Light](openpencil/components-light.png) | [Landing](openpencil/landing-light.png) · [Alignment](openpencil/alignment-light.png) · [Customize](openpencil/caramel-cream.png) · [Mixed opacity](openpencil/appearance-mixed-light.png) |

Each gallery organizes its 89 screens into two outer sections — **Normal Flow**
(77 screens) and **Error UIs** (12 screens) — with the following groups.
**1. Launch and updates**, **2. Choose target** (Normal Flow only),
**3. Calibration** (7 step sub-groups in Normal Flow; steps 1, 4, 6 and 7 in
Error UIs), **4. Customization** (a shared `Shared · Choose background` entry
sub-group holding `P1`, `F1`, and `F2`, followed by 3 target-mode sub-groups:
`Controls only`, `Buttons only`, `Controls + Buttons`), and **5. Export & Result**.
Use the same captions in both themes, including Q1b, R1b, D7b, D7c and E5b.
Restore defaults uses inline Undo, so neither gallery has E3 or E3b.
Legacy capture IDs remain unchanged.

| Codes | Screens per theme | Coverage |
| --- | ---: | --- |
| L1–L6, T1–T4 | 10 | Landing, release and update dialogs, target carousel and Help |
| S1–S7, Q1–Q7 (incl. `Q1b`), R1–R8 (incl. `R1b`) | 24 | Import, bounds, Controls, Buttons, snapping, alignment and review |
| P1 | 1 | Choose background (C01), including recalibration |
| [A1–G7](#customize-3) | 52 | Customize 3, including placement help, drafts, export and recovery |
| X1–X2 | 2 | Results and Good Lock unavailable |

## Product & UX Decisions Locked

- **Vertical centering** applies across the app in both themes. Center each
  content group in its available height. Keep headers, footers and overlays
  anchored. Follow [shared layout](../docs/styling.md#shared-layout) when
  content needs to scroll. [S6 and S7](#outer-area-preview) show the rule.

- **Target model:** The three targets are **Buttons only**, **Controls only** (default preselection), and **Controls + Buttons** (unified naming across UI, tokens, and docs).
- **Design system.** Both themes share type, spacing and geometry. See the [light palette](#light-theme). The dark palette uses a charcoal-to-plum canvas (`#14141A` → `#251A31`), tonal plum surfaces, warm ivory primary CTA (`#F7F4F0` / `#2E1C45`, dimmed at `45%` opacity with no border when disabled), lavender highlight (`#D5BDF7`), interaction state tokens (`ActionPressed` `#E4DCEC`, `SurfacePressed` `#2C2539`, `ErrorSurfacePressed` `#45212E`, `Focus` → `Highlight` 2px ring offset 2px), and functional calibration geometry colors.
- **Dark calibration colors.** Active Control uses `#A879FF` (vivid saturated violet, clearly distinct from pastel lavender `Highlight` `#D5BDF7` while keeping ≥ 3:1 contrast against `Canvas` — 5.97:1). `Calibration / Overlap` is an alias of `Error` (`#F28B9A`) and always pairs color with a non-color cue: a `2px` dashed outline plus `lucide:alert-circle`.
- **Mode selection carousel (final):** The one-at-a-time looping carousel with side peeks, page dots, and `48×48dp` `lucide:chevron-left` / `lucide:chevron-right` previous/next controls is final (do not convert to a list or grid).
- **App update Downloading dialog (no dismiss button) & post-update handoff:** `App update · Downloading 50% (O15)` intentionally omits any dismiss button because Play in-app update restarts the app automatically when the download finishes (`usePlayUpdate.ts`), so allowing users to continue editing would cause an unexpected mid-edit restart. Copy explicitly instructs users to keep the app open. **Revamp behavior override:** when an update completes and a `Release announcement (O01)` exists for the newly installed version, suppress `App update · Complete (O15)` so users see one launch dialog (`What's new` with version badge) instead of two sequential `"Got it"` gates; show `Update complete` only as a fallback when no release notes are queued.
- **UX upgrade direction (1A / 2A / 3A):**
  - **Entry & Mode.** Center Landing and the looping carousel between the system insets. Use a target-specific `Saved layout` or `Needs setup` cue, the same `Continue` action for both states and a bounded Help sheet with `Recommended` on Controls only.
  - **Calibration:** Compact step progress bar and dynamic step titles, [Back arrow](#calibration-navigation), dual `48×48dp` `− / +` grid steppers (`1–8`), [Button selection](#button-selection) with chips in selection order, [Step 6 panel alignment](#panel-alignment), and native Bottom Sheets for tutorials & icon picker.
  - [Customize 3](#customize-3) governs both galleries, including the Image and Identifiers tabs and the Position and Appearance sheets.
- **Non-negotiable contracts preserved:** Independent per-target calibration, required `1–8` grid, bounds & overlap validation, snapping & haptics, atomic gesture commits, shared working-image coordinate system, `1024×1024` PNGs in Good Lock order, transactional appearance editing, and synchronized `en` / `zh-TW` / `es` copy (see [product-behavior.md](../docs/product-behavior.md)).

---

## Light theme

**Caramel cream** is the selected light palette. Use `QPBC · Caramel cream`
and `Quick Panel targets · Light` on Light theme. Dark theme uses
`QPBC Revamp` and `Quick Panel targets`. The numeric variables in
`QPBC Revamp` serve both themes.

| Role | Dark | Caramel cream |
| --- | --- | --- |
| Canvas gradient | #14141A → #251A31 | #FFFCF5 → #FBEEDC |
| Text | #F6F0FC | #352219 |
| Primary action and label | #F7F4F0 / #2E1C45 | #733A1A / #FFFBF2 |
| Selected surface and highlight | #332B45 / #D5BDF7 | #F9E3C8 / #904A17 |
| Secondary action or configuration row and border | #332C40 / #534861 | #FFFAF0 / #D6B38F |
| Mixed opacity | #FFDAA8 | #A64700 |
| Selected target and outline | #7E5BA8 / #C6A8F4 | #B96729 / #A05119 |

The caramel primary and cream label have 8.7:1 contrast. Keep identifier
samples, HEX values, photos and their crops independent of the app palette.
Use bright calibration geometry on the dark screenshot in both galleries.

## Panel grid

Read spans as **width × height**. Use one square cell size throughout each
mockup. Multiply both dimensions by the same scale. Leave gaps outside the
panel bounds. In Section 10 of the [design system](openpencil/design-system.png),
`Panel grid · Reference sizes` (`780871575:1519`) uses 40 px cells.

| Panel | Span | Reference dimensions |
| --- | --- | --- |
| Brightness, Volume, Media player | 4×1 | 160 × 40 px with semicircular ends |
| Button box | 4×2 | 160 × 80 px with eight equal circles centered in four columns and two rows |
| Individual Buttons | 1×1, 2×1, 3×1, 4×1, 1×2, 1×3, 1×4, 2×2, 2×3 | Use the matching span at the same scale as the Controls |

The 13 components cover the examples in the file. Other spans follow the
same multiplication rule. At a 32 px scale, a 2×3 Button is 64 × 96 px.
Use the flat geometry before applying perspective.

In both themes, T1–T4 use one linked `Quick Panel card` inside each carousel frame.
The frame controls placement, border and dimming. The instance sets the
target mode and scales the front with the master’s constraints. Each theme
has its own master on its Components page.

The full `Quick Panel card` front and the 40 px reference use a corner radius
of **0.45 × cell size** for the 4×2 Button box and the 2×2 Button. Resizing
an instance can leave the reference radius at 18 px. Set the radius to
11.7 px on the center card (26 px cells) and 9.45 px on the side cards
(21 px cells). The saved status studies use 11.475 px for 25.5 px cells.

The three target screens and Help backdrop use the same dimensions in both
galleries. The older carousel studies remain separate.

The [Dark](openpencil/quick-panel-card-dark.png) and
[Light](openpencil/quick-panel-card-light.png) cards use the same continuous
crop of the sunset over the sea from Customize A1.
The sun and horizon sit in the Media player panel. The large example shows
Controls + Buttons. The three linked examples reveal the image on four Controls,
five Buttons or all nine panels. Neutral hides the image. Each master supplies
12 carousel cards, including both side cards and the dimmed T1 backdrop in Help.
The Mini diagrams in the Help rows keep their solid highlights. On device,
T4 retains the card that opened it. The reference illustrates T1.

| Choose target | Dark | Light |
| --- | --- | --- |
| T1 · Controls only | [Dark T1](openpencil/choose-target-controls-dark.png) | [Light T1](openpencil/choose-target-controls-light.png) |
| T2 · Buttons only | [Dark T2](openpencil/choose-target-buttons-dark.png) | [Light T2](openpencil/choose-target-buttons-light.png) |
| T3 · Controls + Buttons | [Dark T3](openpencil/choose-target-combined-dark.png) | [Light T3](openpencil/choose-target-combined-light.png) |
| T4 · Help | [Dark T4](openpencil/choose-target-help-dark.png) | [Light T4](openpencil/choose-target-help-light.png) |

The grid applies to Landing and dialog backdrops, the design system,
target cards, Help, calibration diagrams, saved layouts, the editor and
appearance previews, export progress and the carousel studies. The compact
combined preview abbreviates Bluetooth to BT and uses Play and Output.
C6 keeps the vertical slider above Appearance. Real screenshot calibration
outlines follow the captured panels. Result thumbnails still show square PNGs.

Section 10 on each Components page contains the panel grid. The
[Customize 3](#customize-3) examples size identifiers from the same cells.

## Status Legend

- `[x]` Designed & verified in OpenPencil (`export_image` + accessibility lint)
- `[~]` In progress / partially designed
- `[ ]` Not started

---

## Phase 0 — Foundations and components

Each Foundation page covers color, typography, spacing, interaction states,
feedback and calibration roles. Section 05 in [Dark](openpencil/foundation-dark.png)
and [Light](openpencil/foundation-light.png)
shows the `Appearance / Mixed opacity` swatch alongside D7’s three percentages.
Each Components page includes component
variants, the panel grid and Customize 3 controls. Section 10 shows the linked Position row and
explains when to hide both settings. Each gallery
uses its own component library. The dark screen IDs below locate the same
scenarios as the corresponding captions on Light theme.

<details>
<summary>Earlier dark palette, component and calibration reviews</summary>

- [x] Audit the original dark foundations, Landing, and Mode Selection against Legacy UI
- [x] Unify `Buttons + Controls` → `Controls + Buttons` across the original dark gallery
- [x] Rebind legacy tokens and remove obsolete `Color` / `Type` / `Shape` collections
- [x] Install `impeccable` skill alongside `expo-design-system` / `expo-native-ui`
- [x] Expand `QPBC Revamp` variables (tonal surfaces, borders, status pairs, calibration geometry, extended type & Android `48dp` touch-target tokens)
- [x] Add reusable components (`05`–`09` on the original board: stateful `Action` set, composed `Action / Footer pair`, `Status / Calibration cue` set, `Control / Segmented bar` / `Stepper` / `Toggle row` / `Chip / Selected button` sets, `Control / Slider` & `Search input`, `Feedback / Notice error` & `success`, `Quick Panel card / Mini`, refactored 390px `Surface / Bottom sheet` with `Content` slot, and `Surface / Dialog` 4-tone set with `Content` & `Actions` slots and icon swap) — **re-verified** (0 `no-hardcoded-colors` findings; only accepted decorative mockup false positives on `accessibility` lint)
- [x] Full end-to-end UX & visualization critique (`F1`–`F9` logged below)
- [x] **Phase 0/1 polish (2026-12-14):**
  - **Tokens:** Updated `Calibration / Control` (`#C88BFF` → `#A879FF`), aliased `Calibration / Overlap` (`#FF6B81` → `Error` `#F28B9A`) with 2px dashed outline + `lucide:alert-circle` board rule, added `ActionPressed` (`#E4DCEC`), `SurfacePressed` (`#2C2539`), `ErrorSurfacePressed` (`#45212E`), and `Focus` (`→ Highlight`), bound all 7 previously hardcoded colors (`lint_fix` → 0 remaining), and aligned Foundations/Surfaces swatch radii from `14px` → `16px` (`ActionRadius`).
  - **Components:** Converted `Action`, `Control / Toggle row`, `Control / Segmented bar`, `Control / Stepper`, and `Chip / Selected button` (48dp tall, Bluetooth board example as instance) into stateful `ComponentSet`s; composed `Action / Footer pair` from nested Compact `Action` instances; created `Status / Calibration cue` set, `Quick Panel card / Mini` (`34×62`), and 4-tone `Surface / Dialog` set (`Neutral | Highlight | Error | Success`) with icon swap and `Content`/`Actions` slots; refactored `Surface / Bottom sheet` to full-width `390px` with top `RadiusSheet` corners, `Content` slot, and nested Large Primary `Action`; expanded `Navigation / Quiet toolbar` to `48dp` (`Back` `48×48dp`, `Help` `70×48dp`); removed all superseded standalone components; updated board copy and regenerated `design-system.png` and `single-preview-landing.png`.
  - **Screens:** Rebuilt all 10 Phase 1 screens from live component instances; upgraded `Previous choice` / `Next choice` to `48×48dp` with `lucide:chevron-left` / `lucide:chevron-right`; rebalanced Mode selection vertical rhythm identically across all 3 target screens (verified with `diff_pixels`); upgraded dimmed backgrounds on all 5 dialogs (faithful preview + live `Action`, caption, and build metadata instances) and Help sheet (cloned Controls only carousel); replaced Help sheet row icons with `Quick Panel card / Mini` instances bound to `Quick Panel targets` modes; updated `App update · Downloading 50%` and `App update · Complete` copy.
- [x] **Phase 2–4 design system expansion (2026-12-14):** Added Section **`10  Workflow primitives`** (`50402663:2549`, now on Components · Dark): `Navigation / Calibration header` (`Exit=Close | Back`, `Step`, `Title`, `Subtitle`, `Show help` — solves `F1`/`F5`), `Control / Segmented bar · 2-up` (`Selected=1 | 2`), `Navigation / Alignment panel pill` (`ActiveControl | ActiveButton | Completed | Pending | Overlap`), `Control / Button catalog row` (`Selected=False | True`, 56dp flat hairline list — `F6`), [selection examples](#button-selection) using `Chip / Selected button` (`Default | Pressed`, 48dp), `Export / Numbered tile` (`01`, `02`, … QuickStar preview tile — `F7`), plus 10 catalog swap icons (`Icon / Mobile data`, `Quick Share`, `Music`, `Flashlight`, `Flight mode`, `Hotspot`, `NFC`, `Location`, `Sun`, `Volume`). 0 accessibility errors and 0 hardcoded colors.
- [x] **Phase 1 `$impeccable critique` pass (`P1-F1`–`P1-F13`, 2026-12-14):**
  - **Tokens:** Raised Quick Panel target figure-ground contrast — updated `Quick Panel / Target highlight` (`#664E82` → `#7E5BA8`) and `Quick Panel / Panel background` (`#3A3446` → `#2C2638`), added `Quick Panel / Detail active` (`#EFE7FC`), `Quick Panel / Detail inactive` (`#5E5570`), `Quick Panel / Target stroke` (`#C6A8F4`), and `SubheadSize` (`20`) in `QPBC Revamp`, plus mode-bound `Control / Detail`, `Button / Detail`, `Control / Stroke`, and `Button / Stroke` in `Quick Panel targets`.
  - **Components:** Rebuilt `Navigation / Quiet toolbar` (`1280387785:1702`) with horizontal auto-layout and hug-contents `Help` (`BodySize 15`, `px=8`, `gap=6`, `overflow="visible"`) so Spanish `"Ayuda"` and `font_scale=1.3` never clip; reduced `Action` Compact padding (`px=20` → `px=12`, `py=12`) for `Dialog actions` localization headroom (vertical-stack fallback spec'd for `font_scale >= 1.2` / `360dp`); unified Primary CTA and `Surface / Bottom sheet` title weights to `700`; bound `Quick Panel card / Mini` (`50402663:1611`) to the new mode-bound detail & stroke tokens.
  - **Screens:** Reflowed `Landing · Single preview` and all 3 `Mode selection` screens into responsive `flex="col"` `Screen content` stacks (`y=48..796` / `y=54..796`, clearing `48dp` 3-button Android nav); deleted the 4 leftover hidden `Shared violet aurora` layers on `Landing`; upgraded `Flat carousel` cards (including `O02`'s dimmed backdrop) to 100% tokenized `SurfaceElevated` + mode-bound `Quick Panel targets` detail/stroke styling; rebound Mode selection status chrome & inactive page dots to `Muted`, `Selected target` to `SubheadSize`, and all 10 `Android clock` layers to `CaptionSize`; switched Mode selection CTAs to adaptive `"Choose image"` / `"Start setup"`; added `"Best place to start"` badge on `Controls only` in `O02` Help sheet; warmed Landing (and synced all 5 dimmed Landing dialog backdrops), Help, `O01`, and `O15` copy (with saved-layout reassurance, connectivity/Play Store recovery, `"Try again"` CTA, and higher-contrast `SurfaceActive` + `BorderStrong` progress track + active `lucide:loader-circle` cue on `Downloading 50%`); restored top-right `Android system icons` on all 6 overlay frames; regenerated `design-system.png` and `single-preview-landing.png`. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): 0 real accessibility lint errors (only the 4 documented Landing mockup findings), 0 hardcoded-color/contrast/hidden-layer/real-UI typography warnings.

- [x] **Phase 2 `$impeccable critique` pass (`P2-F1`–`P2-F16`, 2026-12-14):**
  - **Shared components:** Upgraded `Navigation / Calibration header` (`50402663:2595`) with a 7-segment proportional `Progress track` (`1/7`–`7/7`), hug-contents `Help trigger` (`BodySize 15`, `px=8`), centered `Step counter` (`grow=1`, symmetric `pr=48` when `Help` is hidden), and `700` bold titles; bound `Surface / Bottom sheet` (`1765598499:443`) `paddingBottom` to `ControlHeight` (`48dp` 3-button nav clearance); replaced the off-center `eye` pill in `Control / Search input` (`1765598499:393`) with a centered `48×48dp` `Clear trigger` (`lucide:x`) and `BodySize` placeholder; unified `Control / Stepper` (`50402663:624`) `Value` weight to `700` (`ActionSize`) and `Surface / Dialog` (`50402663:843`) titles to `700`; see [Button selection](#button-selection) for current chip behavior.
  - **Screens (`A01`–`A11` & `O03`–`O11`):** Aligned all 22 frames to `Screen content` `y=48..796` (`48dp` bottom nav clearance), monotonic `Step 1 of 7`–`Step 7 of 7` numbering, restored `Android system icons`, and bound `Android clock` to `CaptionSize`; updated `A01` copy to One UI 8.5-accurate coaching (`"Choose screenshot"`, single full-opacity `"Getting your screenshot ready…"`, warm Gallery failure copy with retained capture guidance); rebuilt `O03`, `O04`, and `O05` coaching illustrations as crisp tokenized vector diagrams and tinted `O06` outer stroke green (`#6EE7A8`); upgraded `A03` to flat hairline rows with distinct Control icons (`layout-grid`, `sun`, `volume-2`, `music`) and `"CONTROLS IN OUTER AREA"`; added `O09` (see the current [S7 preview](#outer-area-preview)); docked the `A04 Search & keyboard` footer above the keyboard (see [Q1–Q5](#button-selection)); upgraded `O10` CTA to `"Add “Shazam”"` with live preview chip and `Preset (32)` / `Generic (28)` count/scroll cue; added the [grid range and gap-aligned dots](#snapping-grid) on `A05`; added Step 6 sub-progress (see [current Dark alignment](#panel-alignment)), canvas snapping dots, preserved corner handles + `SNAP STRENGTH` label + completed `Media player` on `A10 Overlap`; matched `A11` to the [selected panels](#layout-review), 1-tap `"Fix Media player"` recovery on `A11 Out of bounds`, and Spanish/1.3×-safe `"Leave"` CTA on `O11`; regenerated `design-system.png`. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): `0` accessibility lint errors, `0` hardcoded-color/unbound-text/hidden-layer/parent-overflow findings across all 22 frames.

</details>

### Design verification

Both saved galleries have 89 caption codes and 654 linked instances each.
In each theme T1–T4 use 12 linked cards in place of 108 individual panels. Each library has 134 components and 16 sets.
Accessibility lint flags 49 small labels within scaled panel artwork per gallery.
It reports no contrast or touch target issues. See [testing](../docs/testing.md)
for narrow-screen localization checks.

**Copy selected for 2.0.0.** Follow the frozen labels in both galleries.
T1–T3 show “Continue”, T4 says “Which target should I choose?”, S1 and S3
say “Choose from album”, and Q7 says “How to set the grid”. R8 uses
“Leave calibration” for the destructive action. P1 retains “Choose image”.
Localize these labels in all three languages.

---

## Phase 1 — Entry & Mode Selection (`01`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Landing · Single preview | `S01` (`01.01`) | `[x]` | Re-verified: responsive `flex="col"` stack clearing 48dp nav, warm subtitle (`"Turn one photo into seamless Good Lock QuickStar panels."`), 4 leftover hidden `Shared violet aurora` layers deleted, `Action` / `Caption / Highlight` / `Metadata / Build` instances |
| Mode selection · Controls only (default / saved) | `S02`/`S03` (`01.01`–`01.02`) | `[x]` | Responsive `flex="col"` stack, hug-contents `Help` toolbar, header note (`"Cards show panels — any layout works."`), high-contrast mode-bound carousel, target title + `Saved layout` cue (per-target details moved to `T4`), `Continue` CTA for the saved layout, tokenized chrome & dots |
| Mode selection · Buttons only | `S02`/`S03` (`01.02`) | `[x]` | Responsive `flex="col"` stack, hug-contents `Help` toolbar, header note (`"Cards show panels — any layout works."`), high-contrast mode-bound carousel, target title + `Needs setup` cue (per-target details moved to `T4`), `Continue` CTA for setup, tokenized chrome & dots |
| Mode selection · Controls + Buttons | `S02`/`S03` (`01.02`) | `[x]` | Responsive `flex="col"` stack, hug-contents `Help` toolbar, header note (`"Cards show panels — any layout works."`), high-contrast mode-bound carousel, target title + `Needs setup` cue (per-target details moved to `T4`), `Continue` CTA for setup, tokenized chrome & dots |
| Mode help bottom sheet | `O02` (`01.02`) | `[x]` | Re-verified: 390px `Surface / Bottom sheet` (scrollable `Content` contract at `font_scale=1.3` / short phones), dimmed backdrop aligned to T1, `"Which target should I choose?"` sheet with a calibration reminder, 1-line scannable rows with `Quick Panel card / Mini` diagrams, `"Recommended"` badge on `Controls only`, separate-layout footer note, restored status bar icons |
| Release announcement dialog | `O01` (`01.01`) | `[x]` | Re-verified: `Surface / Dialog` (`Tone=Highlight`, `v1.7.5` badge, `Icon / Sparkles`, `BodySize` user-benefit changelog slot with scroll contract), suppresses `Update complete` on launch when queued, restored status bar icons |
| App update dialogs (Available, Downloading 50%, Failed, Complete) | `O15` (`01.03`) | `[x]` | Re-verified: `Surface / Dialog` instances (`Highlight`/`Error`/`Success`), `px=12`/`py=12` `Action / Footer pair` with vertical-stack fallback, `SurfaceActive`+`BorderStrong` progress track & `"Download progress"` on Downloading (intentionally no dismiss button), warm recovery + `"Try again"` on Failed, warm fallback copy on Complete, restored status bar icons |

---

## Phase 2 — Calibration Flow (`03`–`05`)

### Calibration navigation

Ticket 09 implements S1–S5, R8 and the shared header in both schemes.
The app uses the existing bundled tutorial example for S1–S3.
The frozen examples illustrate seven steps. Each single-family target
omits the other selection and shows six. Footer Back revisits a panel or
step. The exit guard starts after the outer area. Stay preserves edits,
and leaving recalibration returns to the previously saved layout.

All seven steps in both themes use the `Exit=Back` variant of `Navigation / Calibration header`.
Keep the same top-left arrow from [import](openpencil/import-dark.png) through
layout review, including error states and dimmed headers behind overlays.

### Calibration spacing

All 24 screens per theme in S1–S7, Q1–Q7 (including Q1b) and R1–R8 (including R1b) use
the [same step padding](../docs/styling.md#shared-layout) for an 18 px gap
between the progress track and title, including behind overlays.

### Calibration target

All 24 calibration screens per theme show the selected target above the
step count, from [import](openpencil/import-dark.png) through
[alignment](openpencil/alignment-dark.png) and review. The name stays the
same when choosing individual panels, retrying or recalibrating.
Use the read-only localized name from T1–T3. Both Back and Close variants
of `Navigation / Calibration header` share the `Target` text property.
The gallery follows **Controls + Buttons**. Other paths use **Controls only**
or **Buttons only**.

### Import header

Calibration uses one 738 × 1600 Quick Panel screenshot from import through review.
The example includes a double-height Shazam tile for a custom Button.
S1–S3 center the example vertically between the header and footer.
Keep the expanded screenshot at full brightness on the left, with a soft radial
shadow (`Soft shadow beneath the screenshot`) centered directly below it so it
floats above the canvas like the carousel card in T1–T3, and center the text on
the right.
S1 shows “Expand the Quick Panel, then take a screenshot.”
[Loading (S2)](openpencil/import-loading-dark.png) shows the preparation
message there and replaces the disabled button label with a spinner.
[Import failed (S3)](openpencil/import-error-dark.png) uses the same text
column for the error and Gallery retry prompt. Choose from album is enabled
again.

### Outer area tutorial

[Dark S4](openpencil/confirm-outer-area-dark.png) encloses all nine panels.
[Dark S5 (O03)](openpencil/outer-area-dark.png) uses the title “Get the best crop”
and the instruction “Match the box to the outermost panel edges.”
The green box touches the outermost edges of both panels. Its caption reads “Leave no gaps along
the outer edges.” The dashed red example cuts 5 px into each side.

### Outer area preview

Ticket 10 uses the shared ToggleRow for both Control targets. At zero
selections the note changes to the error color and Next is disabled.
Selecting a Control restores Next without moving the list. Buttons only
skips this step. See the [device cases](../docs/screenshot-reference.md).

Tap **Peek** beside the eye icon in [Dark S6](openpencil/select-controls-dark.png)
to open [Dark S7 (O09)](openpencil/outer-area-preview-dark.png).
Center the section heading and Peek, four toggles and the
“At least one Control is required.” note as one group. At 390 × 844 there are
115.5 px above and below the group.
Keep the entire S6 layout in place behind the S7 scrim.

Center the [confirmed crop](../docs/styling.md#shared-layout) over the dimmed
selection screen. Show only the green outline and the content inside it.
Keep Shazam and Mobile Data fully visible along the bottom edge. Individual Control positions are unknown until alignment.
Tap anywhere or press Android Back to return to S6 with selections intact.

### Button selection

Ticket 11 implements Q1, Q1b and Q2–Q5 using the shared `SearchInput`,
`SegmentedControl`, `InlineNotice`, `ScrollFadeOverlay` and `AppBottomSheet`
primitives across both Button targets (`Buttons only` and `Controls + Buttons`)
with zero AniUI dependencies.

In [Dark Q1](openpencil/select-buttons-dark.png), place **Peek** to the right of
search. Reuse the [outer area preview](#outer-area-preview). In Normal Flow
(`Q1`, `Q1b`, `Q2`, `Q5`), let `Button selection` fill the center area between the
calibration header and footer (`16 px` gaps) and apply flex to `Catalog list`
below so it shows as many rows as fit in the remaining area (7 full rows in `Q1`,
5 full rows plus a peeking 6th row under a soft bottom scroll fade in [Q1b](openpencil/select-buttons-5-dark.png)).
Follow the [row dimensions](../docs/styling.md#shared-layout).

Selection order determines export order. Dragging cannot reorder Buttons.
Use the compact `32 px` `Chip / Selected button` inside an independent `48 dp`
hit target (`8 px` vertical container padding, `24 px` row gap → `56 dp` wrapped
row pitch with an `8 dp` touch buffer so wrapped rows never overlap) for each
selection, with its own icon, label and ×, color-coded by source so users can
distinguish built-in vs. custom Buttons at a glance: cool sky blue
(`Chip / Built-in *`) for built-in Buttons and warm amber (`Chip / Custom *`)
for custom Buttons. Omit counts, number badges, grips and instruction captions.
Only selected catalog rows show a trailing checkmark.

- [Q1b](openpencil/select-buttons-5-dark.png) shows Wi-Fi, Bluetooth, Shazam, Quick Share and Mobile Data in selection order. Q1 and Q4 show the first three. Shazam uses the amber custom chip and music icon. Q1b checks Mobile Data in the catalog.
- [Q2](openpencil/button-search-dark.png) keeps the single-line custom `"Add “Shazam”"` row (no subtext) and the footer above the keyboard.
- [Q3](openpencil/button-empty-dark.png) retains empty guidance and validation.
- [Q4](openpencil/button-duplicate-dark.png) keeps the duplicate warning and suggests another name.
- [Q5](openpencil/button-icon-dark.png) selects Music under Generic for Shazam. It omits the Preview card, replaces `"Scroll for more"` with a `lucide:chevrons-up-down` scroll icon, extends the icon grid viewport so the 4th row peeks slightly beneath a subtle bottom fade gradient (continuously animated with remaining scroll distance so the shadow eases out smoothly instead of snapping off), and keeps the same search and selections dimmed behind the sheet.

### Snapping grid

Ticket 12 implements Q6 and Q7 across all three targets (`Controls only`,
`Buttons only`, `Controls + Buttons`) using shared `CompactStepper` and
`AppBottomSheet` primitives with zero AniUI or `@gorhom/bottom-sheet`
dependencies (retiring `GridHelpButton`).

In each gallery → Normal Flow → Calibration → Step 5, [Q6](openpencil/snapping-grid-dark.png)
puts **Columns** and **Rows** side by side. The instruction shows `1 - 8` once.
Each label sits above a linked `Control / Compact stepper` in Section 07 of
each Components page. Keep the value bold and the − and + targets 48 × 48 dp.
Disable − at 1 and + at 8 independently for each axis.

The two settings share a 68 px row at 390 × 844. Five `Highlight` dots separate
them, fading toward the ends and echoing the grid preview. Only the − and + icons have circular backgrounds. Leave 16 px before
the standard Back and Next buttons. Center the same crop as S7
in the grid stage. The green outline encloses the entire grid.
[Q7](openpencil/grid-help-dark.png) dims the same layout behind Help, including
the 4-column, 8-row example. The sheet says “Choose column and row counts (1–8) so the grid dots land in the gaps around both Controls and Buttons.”
Both examples use the confirmed Quick Panel crop. Four numbered orange lines
show how Wi-Fi spans columns 1 and 2. Eight numbered blue lines show how the
Button box spans rows 2 and 3. The lines pass through the centers of the spaces.

In the Q6 preview, three interior column boundaries cross seven interior row boundaries,
giving 21 evenly spaced dots. Only the Rows + button is disabled.

### Panel alignment

Ticket 13 implements Step 6 alignment (R1, R1b, R2–R4) and Step 7 layout review
(R5–R7) across all three targets (`Controls only`, `Buttons only`, `Controls +
Buttons`) with zero AniUI or `@gorhom/bottom-sheet` dependencies (retiring
`PanelAlignmentTips` and the legacy alignment/review zoom captures).

Step 6 keeps one panel editable at a time. The header reads **Step 6 of 7**.
The title names the current panel. Center its count below the crop.
The example follows the four [S6 Controls](openpencil/select-controls-dark.png)
in guided order, then the five [Q1b Buttons](openpencil/select-buttons-5-dark.png)
in selection order.

| Example | Title | Below the crop |
| --- | --- | --- |
| [R1](openpencil/alignment-first-dark.png) | Align Button box | Panel 1 of 9 |
| [R1b](openpencil/alignment-second-dark.png) | Align Brightness | Panel 2 of 9 |
| [R2](openpencil/alignment-dark.png) | Align Mobile Data | Panel 9 of 9 |

Keep the icon and name inside the active box with four handles. Use violet for
Controls and blue for Buttons. Show the green-bordered [Q6 crop](#snapping-grid)
and all 21 grid dots. Shazam spans the first two columns of rows 7 and 8.
Quick Share sits above Mobile Data in the other two columns.
Back and Next move through the panels. Keep each confirmed rectangle visible
and fixed, with an orange outline, translucent fill and centered name as in
legacy `combined-adjust-brightness` and `combined-adjust-mobile-data`.
R1b shows the confirmed Button box. R2 shows eight confirmed panels.
Only the active rectangle has handles and accepts drags. Back restores
the handles at the last confirmed bounds. Snap its outer sides and handle
centers directly onto the green boundary. Keep gaps at interior lines only.

The [snap strength slider](../docs/styling.md#shared-layout) follows the legacy
three-stop control. Use the theme track, a `Highlight` ring around the thumb,
and Low, Balanced and Strong labels below. The examples show Balanced.

[R3](openpencil/alignment-overlap-dark.png) shows Bluetooth (6 of 9) overlapping
Wi-Fi. Keep all five confirmed rectangles orange behind the dashed
Bluetooth box. Keep Next disabled. [R4 Help](openpencil/alignment-help-dark.png) and [R8 Leave](openpencil/leave-calibration-dark.png) use R1b
behind the scrim. R4 goes directly from the Aligned and Avoid examples to
**Got it**.

### Layout review

[R5](openpencil/review-layout-dark.png) reuses the [R2 crop](openpencil/alignment-dark.png) and grid.
All four Controls and five Buttons have orange labels, outlines and tints.
Mobile Data has no handles. The crop sits between the instructions and Back / Confirm without a status card.
[R6](openpencil/review-bounds-dark.png) reuses the same confirmed outer-area crop (green guide area only), 21 grid dots and eight completed orange panels as R5, with Media player in the dashed error style crossing the right edge of the green guide.
[R7 Help](openpencil/review-help-dark.png) opens **How to check your layout** over
the dimmed R5 screen. In **Aligned**, all six grid dots are fully visible
and centered in the gaps between orange boxes. In **Too high**, the middle
box crosses the top row of dots. The caption explains how to fix it.
Close Help with **Got it**, then use **Back** below the layout to adjust a box.

### Calibration screens


| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Import expanded screenshot + failed/loading states | `A01` (`05.01`) | `[x]` | 3 frames (`50402663:2733` Default, `50402663:2780` Loading, `50402663:2830` Failed): `Step 1 of 7` (`1/7` bar), One UI 8.5-accurate capture guidance, `"Choose from album"`, single full-opacity `"Getting your screenshot ready…"`, warm Gallery recovery, `48dp` nav clearance |
| Confirm outer area + tutorial sheet | `A02`, `O03` (`05.01`) | `[x]` | `50402663:2881` (`Step 2 of 7`, `Calibration / Outer` bounds + `Re-import` / `Next`) & `50402663:2927` (`O03`, `48dp`-cleared `Surface / Bottom sheet` with tokenized Good vs. Avoid vector edge diagrams) |
| Select Controls + area preview | `A03`, `O09` (`05.02`) | `[x]` | `50402663:2978` (`Step 3 of 7`, flat hairline grouped list with distinct `layout-grid`/`sun`/`volume-2`/`music` icons, `"CONTROLS IN OUTER AREA"`, eye icon with `Peek` in both themes) & `50402663:3066` ([S7 outer area preview](#outer-area-preview)) |
| Select Buttons + five selections, search & keyboard states | `A04` (`05.02`–`05.03`) | `[x]` | 5 frames (`50402663:3267` Default 2 built-in and 1 custom, `2045712299:1039` `Q1b` 4 built-in Buttons and Shazam, `50402663:3421` Search & keyboard with single-line `"Add “Shazam”"`, `50402663:3588` Empty error, `50402663:3692` Duplicate feedback with `×` clear): [Search and Peek row, color-coded chips and flexed catalog](#button-selection) |
| Choose Button icon sheet | `O10` (`05.03`) | `[x]` | `50402663:3789`: `48dp`-cleared `Surface / Bottom sheet` with `Preset (32)` / `Generic (28)` tabs, `SHOWING 12 OF 28` + `lucide:chevrons-up-down` scroll icon (no Preview card or `"Scroll for more"` text), 48dp Lucide grid peeking a 4th row under a smoothly animated bottom fade gradient, `"Add “Shazam”"` CTA |
| Set snapping grid (`1–8`) + tutorial sheet | `A05`, `O04` (`05.04`) | `[x]` | `50402663:3856` ([Q6](#snapping-grid), paired compact steppers and gap-aligned dots) & `50402663:3929` (`O04`, [column and row examples](#snapping-grid)) |
| Align Controls (guided order) | `A06`–`A09` (`05.05`) | `[x]` | [R1 Button box and R1b Brightness](#panel-alignment) (`2045712299:3472`, `50402663:4135`) |
| Align Buttons (selection order) | `A10` (`05.06`) | `[x]` | [R2 Mobile Data and R3 Bluetooth overlap](#panel-alignment) (`50402663:4201`, `50402663:4273`) |
| Alignment help sheet | `O05` (`05.07`) | `[x]` | `50402663:4349`: `48dp`-cleared `Surface / Bottom sheet` with [Aligned and Avoid diagrams followed by Got it](openpencil/alignment-help-dark.png) |
| Review layout & validation + tutorial sheet | `A11`, `O06` (`05.08`) | `[x]` | `50402663:4396` (`Step 7 of 7` 100% bar, [all nine panels](#layout-review) in orange on the R2 crop in both themes), `50402663:4457` (Out-of-bounds error on the R5 confirmed outer-area crop naming `Media player` with 1-tap `"Fix Media player"` CTA + tappable dashed red box), `50402663:4512` (`O06` [grid dot spacing](#layout-review) in Dark theme) |
| Leave calibration confirmation | `O11` (`05.04`) | `[x]` | `50402663:4553`: `Surface / Dialog` (`Tone=Error`, bold `700` title, `Stay` Secondary + `Leave calibration` Destructive) shown on exit after the outer step (`F5`) |

---

## Phase 3 — Customize & Identifier Appearance (`03`–`05`)

### Choose background

Ticket 14 implements P1, F1–F4 and A1–A4/A8. Ticket 15 implements A5–A7,
B1, C4, C5 and C7: synchronized `Image` and `Identifiers` tab symbols, the
2.0 **Show on Buttons** selector (`Both` / `Icon` / `None`), conditional
**Position** and **Appearance** rows (with fixed-layout single-cell/corner
notes and `None` photo-only state), stable preview and **Export PNGs** bounds,
and shadow-free non-AniUI static/animated identifier visuals with stale
measurement rejection. Ticket 16 implements B2–B7, C1–C3, C6 and G7: the
transactional 2.0 Position sheet with equal-width `Cancel` and `Confirm`
actions, live Button-only draft preview, axis gating from calibrated spans,
**Together** / **Apart** arrangement cards for `Both` on wide single-row
Buttons, separate Together offset and symmetric Apart side padding (validated
`35%` reset default on long labels across `en`, `zh-TW` and `es` on Galaxy S25+),
safe per-Button capping with programmatic single-line Android fitting,
independent vertical positioning, Icon-only horizontal placement free of an
invisible label, and placement parity across focused, full, live Customize,
and immediate sequential PNG export without altering the working-image
transform. Ticket 17 implements D1–D6, E1, E2, E4–E7 (including E5b) and G1–G6:
the transactional 2.0 per-part Appearance sheet (`ButtonAppearanceSheet`,
`ButtonAppearanceSheetFrame`, `ButtonAppearancePreviewStage`,
`ButtonAppearanceModeTabs`, `ButtonAppearancePresetCards`,
`ButtonAppearancePartSelector`, `ButtonAppearanceColorControls`,
`ButtonAppearanceHexEditor`, `ButtonAppearanceSwatch`,
`CheckerboardOpacitySlider`, `ButtonAppearanceOverallPreviewOverlay`, and
`useButtonAppearanceDraft`) with zero AniUI dependencies (removing the retired
legacy appearance dialog/picker/tab files from the ESLint allowlist). New 2.x
defaults use dark neutral (`#666666`) circle and label, white (`#FFFFFF`) icon,
and `70%` opacity per part without multiplying by any retired group fade,
sharing one transactional draft across Quick, Parts, wheel, brightness slider
(retaining hue at zero brightness), pencil-marked HEX entry with six-digit
validation, checkerboard opacity tracks (`0% · Hidden` with checkerboard swatch,
dimmed controls and inline recovery cue), fixed `96 dp` preview stage for wide
and `2 × 2` multi-row panels (`E5b`), cycling arrows, Full preview (`E6`), and
equal-width `Cancel`/`Confirm` above the keyboard and Android navigation bars.
Ticket 18 adds D7, the library’s pending slider, D7b and D7c in both
themes. The two inline Undo actions belong to the same Appearance draft.
The matched slider restores individual opacities while keeping color edits.
The footer restores the exact pre-reset draft, including picker hue and any
earlier match. See [Appearance editing](../docs/architecture.md#appearance-editing).
Ticket 19 implements F5–F7 (`ExportProgressOverlay`, `ExportFailureDialog`,
`model/export-status.ts`, and real completed/total capture vs. Gallery-saving
progress in `useSequentialExportLifecycle` and `export-files.ts`) with zero
AniUI dependencies: F5 shows `Exporting PNGs`, the active target, a static
calibrated preview, **Creating images** vs. **Saving to Gallery**, tabular
completed/total counts, a proportional progress bar, and locked controls/Back;
F6 (`Export interrupted`), permission denial (`Gallery access needed`),
pre-write Gallery failure, and F7 (`Couldn’t save images` with partial-save
guidance only when at least one Gallery write succeeded) use typed structured
`ExportFailure` kinds (never matching error text) inside shared `AppDialog`
`Tone=Error` cards with equal-width `Close` and `Try again` actions, preserving
all edits and cleaning only owned temporary captures before retrying from a
fresh run.
See the [photo and identifier capture scenarios](../docs/screenshot-reference.md#photo-editor).

In both themes, [P1 (`Image · Choose background (C01)`)](openpencil/choose-background-dark.png)
sits in the shared **`Shared · Choose background`** sub-group at the top of
`4. Customization` alongside `F1` (`Prepare photo`) and `F2` (`Prepare preview`),
serving as the entry step before all three target-mode editors (`Controls only`,
`Buttons only`, and `Controls + Buttons`).

`P1` uses the same centered `Customize` / `Controls + Buttons` header as
`F1`, `F2`, and `A1` (with `Back` on the left and `Help` on the right), anchors
the single primary `Choose image` CTA at the bottom (`y = 740`, `48 dp` nav
clearance), places the `180 × 184` `SurfaceElevated` photo icon tile at the exact
same coordinates as `F1` (`x = 105, y = 246`), and pairs it with only the
`Choose background` title and the inline legacy-style `"Layout calibrated. Wanna
recalibrate?"` underlined link (`Highlight`, `48 dp` touch-safe row).

### Customize 3

Start at **Frame the photo** in either theme after Choose background (P1).
Rows A–G are the authoritative editor designs. Use A8 for placement help,
D–E for Appearance and F5–F7 for export progress and failures.

| Row | Scenarios to review |
| --- | --- |
| A1–A8 · Image | Start after C01. Compare all three targets, image intensity, Both, Icon and None, the combined layout and placement help. Controls only skips Button tools. Export stays available from either tab. |
| B1–B7 · Position | Open Position from B1. In B2–B7 compare Together with Apart, minimum and increased padding, a long label and returning to the saved horizontal position. |
| C1–C7 · Grid | Test both arrangements alongside vertical position, Icon, None, single cells, tall Buttons and corner layouts. |
| D1–D7 · Appearance | Open the sheet from Identifiers. Compare Light and Dark in Quick (including editable HEX and checkerboard opacity tracks), edit Circle, Icon and Label with part color swatches in Parts, then check a 0% hidden circle (D6) and custom/mixed states on return to Quick (D7). D7b shows the shared value after matching and D7c shows inline Undo after Restore defaults. |
| E1–E7 · Draft | Check valid and invalid HEX above the keyboard, unavailable preview, Icon only, multi-row fixed preview bounds (E5b), Full preview and the editor after Confirm. Both galleries omit E3/E3b because Restore defaults directly resets the current page’s draft settings with in-place Undo (D7c). |
| F1–F7 · Recovery | Cover photo and preview preparation, replacement and failure (in [F4](openpencil/replacement-failed-dark.png), F6 and F7, all three error states use shared `Surface / Dialog` `Tone=Error` instances with `Icon / Image off` on F4 and `Icon / Alert` on F6–F7 in an `ErrorSurface` well and equal-width 141 px Compact `Action` buttons — `"Keep current"` / `"Try another"` on F4, `"Close"` / `"Try again"` on F6–F7), export progress, capture failure and a possible partial gallery save. Successful export continues to the existing Result and Good Lock handoff (`X2` uses shared `Surface / Dialog` `Tone=Neutral` with `Icon / Info` and `"Close"` / `"Galaxy Store"`). |
| G1–G7 · Saved settings | Reopen an exact saved icon color. Switch to Parts, lower brightness to zero and cancel. Check Quick with Icon only and a padding reset that preserves vertical position. |

**Stable tabs.** Compare A1 with A7 for Controls + Buttons (both showing the
same committed **Together** placement on Wi-Fi and Bluetooth, with A7’s
Position row reading `Together`) and A3 with B1 for Buttons only. Both tabs
start at y = 480 in the 390 × 844 mockups. Keep the preview scale, crop,
committed identifier placement, tab strip and Export PNGs fixed across tab
switches. Slide the underline and crossfade the tools over 200 ms, or switch
immediately with reduced motion. Controls only (A2) keeps its untabbed editor.

**Tab icons.** Image uses a photo outline. Identifiers repeats the symbol
of the selected Show on Buttons choice on both tabs. A star with two lines
means Both, a star alone means Icon and a crossed-out eye means None.
Keep the mode names beside their symbols in the selector only. A3 and A4
keep the same symbol as the photo dims. Compare A3 (Both), A5 (Icon)
and A6 (None) at 78% intensity. A5 centers the three icons without
labels. A6 shows the crossed-out eye for the photo-only preview.
Compare A7, C5 and C4 for the matching selector states. Keep the same
icons behind Help and recovery overlays.

**Configuration controls.** In A7, Position and Appearance use `ConfigurationRow`
and a 1 px `ConfigurationBorder`. Use the [theme values](#light-theme).
Show on Buttons uses the same border. `Highlight` outlines the selected
option in A7, C5 and C4. Compare B2 with B3 and D1 with D2. D7 has no
selected preset.

**Image actions.** Change photo and Reset fit use Compact Secondary with
`ActionSecondary`, a 1 px `ActionSecondaryBorder` and an Ink label.
Large and Compact share these colors in Default and Focused states.
Focused retains its ring. Pressed and Disabled keep their existing colors.
In A1–A6, A8, F3–F4 and F6–F7, leave 10 px between
Change photo and Reset fit and 10 px below them before Export PNGs.
The compact actions start at y = 682. Export PNGs stays at y = 740
with 48 px of bottom clearance. In both themes, omit the inline
`"Drag to pan · Pinch to zoom"` gesture hint text across all Customize image
screens (`A1`–`A6`, `A8`, `F3`–`F4`, `F6`–`F7`) and vertically center the
remaining `Button image intensity` slider (`y = 571`) or untabbed `A2` preview
(`y = 171`).

**Icon scale.** Use one rendered grid cell as the reference for every panel
in a preview. The glyph frame measures 34% of a cell on each side. Scale
the vector strokes with it. The Button circle diameter is 1.75 times the
glyph size (59.5% of a cell), following the
[identifier layout model](../src/features/quick-panel/model/button-identifier-layout.ts).
Brightness, Volume and Media use the same glyph scale in these illustrations.

A3–A5 use 81 px cells, 27.54 px glyphs and 48.195 px circles.
Changing image intensity leaves the identifiers in place. Check C1 for
equal icon sizes on wide and tall Buttons. In C7, a 158 px square spans
two cells per side, so its icons use a 79 px cell; in both themes, each
multi-row corner tile places the icon at the top-left and the label at the
bottom-right (`alignSelf: "flex-end"` in `button-identifier-content.ts`). Size
the Appearance sample and Full preview from their respective grids.

**Panel labels.** In both themes, keep all panel text shadow-free, including
the live Appearance sample and the Button export tile in each component library.
The order badge keeps its own shadow. Set the font size to 18% of the rendered cell and line
height to 1.2 times the font size. Apply the rule to Button and Media
player labels inside the illustration. A1 and A7 use 9.72 px text in 54 px cells.
A3 and A4 use 14.58 px in 81 px cells. Keep the editor typography unchanged.
Reserve at least 8% of a cell between a Button icon circle and its label.
Only B6’s “Screen rotation” needs single-line fitting, from 12.6 to 10.92 px.

**Position sheet.** Under Show on Buttons, the Position row summarizes the
arrangement or available axes. Open it to preview placement changes live.
Confirm applies the draft. Cancel, Back or dismissal restores the previous
placement. Keep the Appearance draft separate. Omit Position when placement
is fixed (C5, C7). None (C4) hides both rows.

In both themes, [B2](openpencil/position-dark.png) and
[C1](openpencil/position-two-sliders-dark.png) show the same equal-width
Cancel and Confirm buttons as Appearance. Each is 165 × 56 px with a 12 px
gap in the 390 px reference, regardless of the number of sliders.

With Both selected, show Arrangement only for layouts containing
wide, single-row Buttons. Together keeps the existing horizontal position.
Apart replaces that slider with equal left and right padding. Scale it to the
calibrated cell size and cap it per Button to protect the gap and label.
The example 35% reset value represents part of the safe slider range. It is
provisional and does not describe a Samsung measurement. Remember both values
separately. Vertical position remains independent. Icon keeps applicable
position controls. None hides positioning and Appearance without clearing them.

**Appearance.** On the Identifiers tab, the Appearance row previews the active
part colors as circular swatches from left to right — **Circle** (icon
background), **Icon** (glyph), and **Label** (text) in `Both`, or **Circle**
and **Icon** in `Icon`-only mode — right-aligned against the trailing chevron.
Both themes use **Quick** and **Parts**. In Quick, choose Light or Dark, set the icon color
and adjust shared opacity. In Parts, edit the color and opacity of each
visible part. Switching modes preserves the draft. Mixed opacities
remain until the user moves the Quick slider. Keep the exact saved
color when reopening the sheet. New 2.x settings start in Together.
Reopen the last confirmed 2.x position, colors and per-part opacity without
an additional group fade. G1–G7 use saved 2.x settings after the
[one-time reset](../docs/adr/0001-qpbc-2-reset.md).

**Appearance sheet.** The header shows **Appearance**, **All Buttons**
and **Full preview**. The picker sheets reserve a 342 × 96 px stage.
In [E5b](openpencil/appearance-multirow-dark.png), the 96 px square Button
uses the single-row sample’s 11.43 px label size and leaves 10 px above the dots.
The tabs and picker stay fixed across samples.
[D1 · Quick](openpencil/appearance-basic-dark.png) edits the icon with the
wheel, brightness slider and an interactive HEX field (`SurfaceElevated` +
`BorderStrong` + `lucide:pencil`) so users can tap to type a HEX code directly
from Quick. Both tabs use the same 162 × 48 px `Appearance / HEX input`.
The Light and Dark cards affect the circle and label together. D2 and D7c
use the same unselected Light and selected Dark components from
`Appearance · Presets and HEX` on each Components page.
**Opacity for all parts** uses a checkerboard-backed transparency gradient track
controlling the circle, icon and visible label.
[D3 · Parts](openpencil/appearance-custom-dark.png) keeps the same picker
position, shows `12 × 12` live color swatches in the Circle / Icon / Label
selector (and Circle / Icon in E5) and labels the shared field with the
selected part’s color. A 1.5 px `Secondary` outline separates dark swatches
such as `#2E1C45` from both segment backgrounds. The
checkerboard opacity slider reads **Circle opacity**, **Icon opacity** or
**Label opacity** to match the selection. At 0% opacity
([D6](openpencil/appearance-transparent-dark.png)), Circle shows a checkerboard
swatch, `"0% · Hidden"` readout, dimmed color controls (`45%`) and an inline
`"Circle hidden — raise opacity to preview color"` hint.
G2 preserves the saved color on the wheel. G4 retains hue at zero brightness.

**Matching opacity and custom colors.** [Dark D7](openpencil/appearance-mixed-dark.png)
adds a right-aligned **Custom in Parts** cue with live Circle and Label swatches
on the **Circle and label** header row (carried into D7b) to explain why neither
Light nor Dark is selected. Below the picker, **Opacity by part** shows muted
names and `Appearance / Mixed opacity` values for Circle **82%**, Icon **100%** and Label **95%**.
**Match opacity** opens a checkerboard-backed slider at the icon’s value. The
readout stays **Mixed** until the user adjusts the slider. **Back** returns to
the three values unchanged.
[Dark D7b](openpencil/appearance-matched-dark.png), directly below D7, shows
all three at 70% after adjustment. **Undo** brings back the previous individual
values. Only **Confirm** saves. See `Appearance · Opacity` on each Components page
for all three states. Button image intensity remains a separate photo setting.

The sheet splits Cancel and Confirm equally after the 12 px gap,
including during HEX entry.

**Restore defaults** sits above Cancel and Confirm, including during HEX
entry. Tapping it directly restores the current page’s draft settings without
opening a separate review step — **Quick** restores all visible parts and
**Parts** restores the selected part, using [70% opacity](../src/features/quick-panel/model/button-customize-settings.ts)
with the [default dark neutral and white icon](../src/features/quick-panel/model/button-identifier-color.ts)
— and swaps in place to `Appearance / Defaults restored` (`"Defaults restored · ↩ Undo"`,
[Dark D7c](openpencil/appearance-restored-dark.png)) so an accidental tap can be
undone without discarding the rest of the draft. Only **Confirm** saves;
**Cancel** discards the draft. See `Appearance · Color and defaults` on each Components page.

**Save and exit.** Preview arrows change the example only. Full preview
returns to the same draft. Restore defaults updates the current page’s settings
directly within the draft with in-place Undo. Invalid HEX or a missing preview blocks Confirm. Confirm
saves for all Buttons across both Button targets. Cancel, dismissal or Back
from the sheet discards the draft. Close the keyboard or full preview first.

**Review status.** The Position row, two Arrangement components, tab labels,
Show on Buttons variants and `Icon / Image off` (`Dialog icon assets`) sit on
each Components page. Both galleries have 52 Customize 3 frames at 390 × 844.
D7b, D7c and E5b sit in Buttons only. Every Position and
Appearance sheet preserves the invoking editor’s exact preview scale, position
and control rows underneath (`B1`→`B2–B7`, `C1`–`C2`/`G7`, `D1`–`D7c`/`E1`–`E5`/`G6`,
`G1`→`G2–G4`, and `E5b` reuses `C7`’s fixed-corner multi-row editor state
without a Position row). Example identifier colors in both themes (`#7E5BA8`,
`#2E1C45`, `#D5BDF7`, `#FFDAA8`, `#13767F`, `#98F0D3`, `#000000`) and
`Appearance / HEX input` stay unbound from interface theme tokens so changing
app chrome colors never desyncs example samples from their HEX readouts. Check
the Position sheet in B2–B7, C1–C3, C6 and G7. These are static mockups.
Hardware fit, long translations, interaction, migration and preview/export
parity still need implementation tests.

## Phase 4 — Export and results

| Frame | Behavior |
| --- | --- |
| F5 | Show progress while creating PNGs. Keep the app open. In both themes, `Wi-Fi` and `Bluetooth` use consistent `11 px` horizontal insets in the preview (synced to `F6` and `F7` dimmed backdrops). |
| F6 | Capture stopped before any gallery writes. Keep edits and offer retry using shared `Surface / Dialog` (`Tone=Error`, `Icon / Alert`, 50/50 `"Close"` / `"Try again"`). |
| F7 | A gallery write failed. Warn that some files may already be saved using shared `Surface / Dialog` (`Tone=Error`, `Icon / Alert`, 50/50 `"Close"` / `"Try again"`). |
| X1 (R01) | Show the numbered 1024 × 1024 PNGs in QuickStar order and offer Open Good Lock or Back home. Implemented in Ticket 20 (`ResultScreen`, `ExportSuccessPanel`, `ExportNumberedTile`, `result-panel-layout.ts`) with zero AniUI dependencies: in both themes, use a subtle radial glow and concentric check emblem in the theme’s accent color above the centered `Exported successfully` title (no subtitle, no green card), use frameless `RadiusLarge` (`24 px`) shadowed photo tiles with translucent pill order badges (`01`, `02`, …) and panel-name-only labels (no `1024px` sub-label, synced to `Export / Numbered tile` on `Components · Dark`), peek row 3 (`05`, `06`) under a seamless bottom scroll fade (no bottom arrow pill), and size both `Open Good Lock` and `Back home` to `ActionHeight` (`56 px`, `ActionSize` `16 px`). |
| X2 | If Good Lock cannot open, offer Galaxy Store and explain manual application from Gallery using shared `Surface / Dialog` (`Tone=Neutral`, `Icon / Info`, 50/50 `"Close"` / `"Galaxy Store"`, implemented in Ticket 20 `GoodLockUnavailableDialog` + duplicate-tap-guarded `useGoodLockLink`). In both themes, the dimmed backdrop stays synced to the updated `X1`. |

## Phase 5 — Implementation & Device QA (Post-Design)

[2.0.0 spec](../.scratch/qpbc-2-0-0/spec.md) · [Tickets](../.scratch/qpbc-2-0-0/README.md#ticket-sequence) · [Frame register](../.scratch/qpbc-2-0-0/coverage.md)

- [ ] Establish the 1.7.5 baseline, then upgrade the current UI to stable Expo SDK 58 and verify a rebuilt Android client.
- [x] [Ticket 21](../.scratch/qpbc-2-0-0/issues/21-retire.md) removed the remaining AniUI primitives, Gorhom sheets and 1.x Default screens. Both themes use the [shared QPBC library](../docs/styling.md#shared-20-ui-library-srccomponentsui-and-component-gallery). D01, D02 and O08 remain historical gallery IDs.
- [ ] Apply the [consent decision](../docs/adr/0001-qpbc-2-reset.md) before hydration. Include the warning in Play notes. Use a separate real 2.0.0 announcement and omit any reassurance that the old layouts will survive.
- [x] [Ticket 08](../.scratch/qpbc-2-0-0/issues/08-targets.md) implements T1–T4 with one direct carousel, independent saved cues and Help. Default links redirect to selection.
- [ ] Number the six steps in each single-family target consecutively. The seven-step example in both galleries shows Controls + Buttons.
- [ ] Migrate calibration, Customize 3, export and Result with all recovery states. Keep capture failures distinct from possibly partial Gallery saves.
- [ ] Localize the [selected wording](#design-verification) and all dynamic labels and errors in English, Traditional Chinese and Spanish with each change. Update affected documentation and tests.
- [ ] Run `npm run verify`, screenshot checks and manual acceptance on Samsung, including narrow, short and wide screens, regular text size, both themes, Play update and QuickStar. Profile calibration separately after parity.

---

## Critique Findings Tracker (`F1`–`F9`)

| ID | Severity | Finding | Target Phase | Status |
| --- | :---: | --- | --- | :---: |
| `F1` | P1 | Calibration progress bar + dynamic step title | Phase 2 | `[x]` |
| `F2` | P1 | Mode selection target subtitles + `Saved layout · ready` pill | Phase 1 | `[x]` |
| `F3` | P1 | Dual `− / +` grid steppers (`1–8`) + toolbar Help | Phase 2 | `[x]` |
| `F4` | P1 | [Customize 3](#customize-3) keeps the preview fixed across tabs and opens separate Position and Appearance sheets | Phase 3 | [x] |
| `F5` | P1 | [All seven steps in both themes use the Back arrow](#calibration-navigation). Footer Back returns to the previous step. | Phase 2 | `[x]` |
| `F6` | P2 | Flat grouped Button list, chips in selection order, Bottom Sheet icon picker | Phase 2 | `[x]` |
| `F7` | P2 | Numbered `01`, `02`, `03`… QuickStar export tiles | Phase 4 | `[x]` |
| `F8` | P2 | Landing build metadata alignment + prune unused hidden layers | Phase 1 | `[x]` |
| `F9` | P2 | Specific panel-named Review out-of-bounds validation error | Phase 2 | `[x]` |

### Phase 1 `$impeccable critique` Tracker (`P1-F1`–`P1-F13`)

| ID | Severity | Finding | Status |
| --- | :---: | --- | :---: |
| `P1-F1` | P1 | Hug-contents auto-layout `Help` button in `Navigation / Quiet toolbar` (fixes `es` / `font_scale=1.3` clipping) | `[x]` |
| `P1-F2` | P1 | Responsive `flex="col"` auto-layout on `Landing` & `Mode selection` clearing `48dp` bottom nav | `[x]` |
| `P1-F3` | P1 | High-contrast Quick Panel target highlight (`#7E5BA8` + `#C6A8F4` stroke) & dimmed untargeted details (`#5E5570`) in carousel & `Quick Panel card / Mini` | `[x]` |
| `P1-F4` | P1 | Compact `Action` / `Dialog actions` `px=12`/`py=12` padding + vertical-stack fallback spec for `es` / `font_scale=1.3` | `[x]` |
| `P1-F5` | P1 | Glossary-aligned `Mode selection` & `O02` copy (remove `"custom labels"` / `"tiles"` / `"intensity"` drift) | `[x]` |
| `P1-F6` | P1 | Warm diagnostic recovery copy + saved-layout reassurance + `"Try again"` CTA on `App update · Failed (O15)` | `[x]` |
| `P1-F7` | P1 | `"Best place to start"` beginner cue on `Controls only` & scrollable `Content` spec on `O02` Help sheet | `[x]` |
| `P1-F8` | P2 | Adaptive Mode selection CTA (`"Choose image"` for `Saved layout`, `"Start setup"` for `Needs setup`) | `[x]` |
| `P1-F9` | P2 | High-contrast `SurfaceActive` + `BorderStrong` progress track & `"Download progress"` label on `O15 Downloading 50%` | `[x]` |
| `P1-F10` | P2 | Warm Good Lock QuickStar subtitle on `Landing` & user-benefit bullet + scrollable `Content` spec on `O01` | `[x]` |
| `P1-F11` | P2 | Single-modal post-update launch handoff (suppress `O15 Complete` when `O01` is queued) + warm fallback copy | `[x]` |
| `P1-F12` | P2 | Tokenize carousel cards (`SurfaceElevated`), Mode selection chrome (`Muted`), and inactive page dots (`Muted` 60%) | `[x]` |
| `P1-F13` | P3 | Bind unbound `14px` text to `BodySize`, unify `700` weights, delete 4 hidden `Shared violet aurora` layers, restore overlay status icons, name `Selected target` | `[x]` |

### Phase 2 `$impeccable critique` Tracker (`P2-F1`–`P2-F16`)

| ID | Severity | Finding | Status |
| --- | :---: | --- | :---: |
| `P2-F1` | P1 | Proportional 7-segment `Progress track` (`1/7`–`7/7`), monotonic step numbering, and centered `Step counter` in `Navigation / Calibration header` | `[x]` |
| `P2-F2` | P1 | `"Add “Shazam”"` CTA, live preview chip, `Preset (32)` / `Generic (28)` tabs, and count/scroll cue on `O10 Choose Button icon` | `[x]` |
| `P2-F3` | P1 | Tokenized vector Good vs. Avoid diagrams on `O03` and `O05`, [column and row diagrams](#snapping-grid) on Dark `O04` and [Aligned and Too high examples](#layout-review) on Dark `O06` | `[x]` |
| `P2-F4` | P1 | `48dp` 3-button Android nav clearance (`y=796` / `pb=ControlHeight`) across all 22 screens & 5 sheets + hug-contents `BodySize` `Help` trigger | `[x]` |
| `P2-F5` | P1 | Spanish/`font_scale=1.3`-safe `"Leave"` destructive CTA on `O11 Leave confirmation` | `[x]` |
| `P2-F6` | P1 | Direct 1-tap `"Fix Media player"` CTA & tappable canvas jump on `A11 Review layout · Out of bounds` | `[x]` |
| `P2-F7` | P1 | [Step 6](#panel-alignment) keeps confirmed panels visible, aligns outer edges to the crop and shows four handles on the active panel. | `[x]` |
| `P2-F8` | P1 | [Q1–Q5](#button-selection) pair Peek with search. The 48 px clear button stays in the field and Q2 keeps the footer above the keyboard. | `[x]` |
| `P2-F9` | P2 | Distinct Control icons (`layout-grid`, `sun`, `volume-2`, `music`) & flat hairline rows on `A03 Select Controls` | `[x]` |
| `P2-F10` | P2 | [O09](#outer-area-preview) shows only the confirmed crop and its green outline | `[x]` |
| `P2-F11` | P2 | One UI 8.5-accurate `A01` guidance (`"Choose screenshot"`, single full-opacity warm loading, warm Gallery retry) and glossary-aligned `A03`/`A04` copy | `[x]` |
| `P2-F12` | P2 | Visible `1 - 8` grid bounds, bold stepper values (`SubheadSize` in Q6), and [4 × 8 preview](#snapping-grid) on Dark `A05 Set snapping grid` | `[x]` |
| `P2-F13` | P2 | Match the [review rectangles](#layout-review) to the selected Controls and Buttons | `[x]` |
| `P2-F14` | P2 | Selection order determines export order. [Dark chips](#button-selection) show the Button icon, label and ×. | `[x]` |
| `P2-F15` | P2 | Compact-height canvas ergonomics (`A10 Overlap` `156×338`, `A04` 4-row above-the-fold catalog) & scrollable `Content` slot spec on `O03`–`O06`/`O10` | `[x]` |
| `P2-F16` | P3 | Restore `Android system icons` across all 22 frames, bind `Android clock`/`Help`/`Placeholder`/keyboard text tokens, unify `700` titles, normalize `p=18→16` | `[x]` |

The final two tables record historical reviews. The current editor and export designs are in [Customize 3](#customize-3) and X1–X2.

### Phase 3 `$impeccable critique` Tracker (`P3-F1`–`P3-F15`)

| ID | Severity | Finding | Status |
| --- | :---: | --- | :---: |
| `P3-F1` | P1 | Align all 3 slider fills/thumbs accurately (`78%`, `50%`, `100%`), expand `Track wrapper` to `32px` + `24×24` thumb, and add `Control / Slider · Disabled` | `[x]` |
| `P3-F2` | P1 | Align `O12` to `GLOSSARY.md` (`"Identifier appearance"`), add `Identifier / Neutral light` (`#FFFFFF`) & `dark` (`#666666`) tokens, show swatches + glyph-only color labels, and unify `Light · #7E5BA8 · 100%` previews | `[x]` |
| `P3-F3` | P1 | Rename generic `"Reset"` footer button to `"Reset fit"` across both `Image` and `Identifiers` tabs | `[x]` |
| `P3-F4` | P1 | Split `O12` sticky preview into 2 rows (`BUTTON 1 OF 3 · WI-FI` + `48dp` labeled `"Full preview"` above `[ < ]` — wide tile — `[ > ]`) | `[x]` |
| `P3-F5` | P1 | Replace leaked spec strings on `O12 Keyboard` with authentic copy + HEX helper, dock footer `16dp` above IME (`pb=16`), keep `NEUTRAL CIRCLE & LABEL`, render 5-row Android keyboard | `[x]` |
| `P3-F6` | P1 | Restore `48×48dp` `Back` container and upgrade unlabeled `?` to consistent hug-contents `[?] Help` (`48dp` tall) on `C02–C03` & `C04–C06` | `[x]` |
| `P3-F7` | P1 | Align `C01`, `C02–C03`, `C04–C06` to `y=48..796` (`48dp` bottom nav clearance), `O13` card `<= y=732`, and `Identifier appearance` row to auto-height `minH=56` | `[x]` |
| `P3-F8` | P1 | Replace pre-filled sunset photo on `C01` with 7-panel dark-mode saved-layout blueprint (incl. `Data`), stack `✓ Saved layout · Controls + Buttons` above title, warm copy & auto-optimize format note | `[x]` |
| `P3-F9` | P1 | Add `"SHOW ON BUTTONS"` micro-label, preserve dimmed Control chrome in `C04–C06` preview, and document `None` disabled states + grid-span gating in Section 10 | `[x]` |
| `P3-F10` | P2 | Widen `O07` `Crop square box` to `188×188px` with `"1024 × 1024 SQUARE EXPORT"`, working-image wash, and wrappable `minH=48` `"Visible panel slice"` pill | `[x]` |
| `P3-F11` | P2 | Upgrade `O13` header to bold `SubheadSize` title, `"Appearance draft · Not saved yet"` badge, and single-line `"Light · #7E5BA8 · 100% · Tap Confirm"` meta | `[x]` |
| `P3-F12` | P2 | Full-spectrum hue bar in `40px` touch wrapper (`28×28` thumb at `#7E5BA8`), inner `Surface` cards inside `SurfaceElevated` on `O12`, scrollable controls contract | `[x]` |
| `P3-F13` | P2 | Visual `78%` Button image intensity tint on Button tiles, unified `"Media output"`, and `CaptionSize` `Secondary` gesture hint on `C02–C03` | `[x]` |
| `P3-F14` | P2 | Sync dimmed backdrops on `O07`, `O12`, `O12 Keyboard`, and `O13` to live Customize toolbar & preview | `[x]` |
| `P3-F15` | P3 | Restore `Android system icons`, bind `Android clock` to `CaptionSize`, unify `700` bold titles, normalize to `4px` spacing grid, and eliminate empty-frame & default-name warnings | `[x]` |

### Phase 4 `$impeccable critique` Tracker (`P4-F1`–`P4-F10`)

| ID | Severity | Finding | Status |
| --- | :---: | --- | :---: |
| `P4-F1` | P1 | Distinct centered-square sunset crops on `R01` tiles `01`–`04` matching `C02–C03`, `8,8` shadowed `CaptionSize` `Order pill` in `Export / Numbered tile`, and `05 Wi-Fi` Button tile example + scroll viewport spec in Section 10 | `[x]` |
| `P4-F2` | P1 | Sync `05.13` toolbar (`48×48dp` `Back`, `Change photo`, `[?] Help` disabled), 7-panel preview (`78%` dim, `Light` badges, 2×4 dots, `"Media output"`, completed/active capture rings, `"Framing locked while exporting"`), and `"Reset fit"` / `"Exporting…"` footer | `[x]` |
| `P4-F3` | P1 | Align `05.13` progress fill to `132/310px` (`3 of 7`) on `SurfaceActive`+`BorderStrong` track, wrap busy label (`grow={1}`), warm atomic-save copy in `Secondary`, single Reduce-Motion-friendly spinner | `[x]` |
| `P4-F4` | P1 | Replace developer jargon on `02.05` with warm Gallery-access recovery copy confirming safe layout/framing and zero partial saves, plus non-destructive `"Close"` CTA | `[x]` |
| `P4-F5` | P1 | Address regional Good Lock unavailability and manual `Gallery → Quick Panel Exports` fallback on `02.06`, plus warm `"Close"` CTA | `[x]` |
| `P4-F6` | P1 | Sync `02.05` dimmed backdrop to Phase 3 `C02–C03` and `02.06` dimmed backdrop to updated `R01` (subtitle, both cropped rows `01`–`04`, scroll cue, full footer) | `[x]` |
| `P4-F7` | P1 | Align all 4 Phase 4 frames to `y=48..796` (`h=748`, `48dp` 3-button Android nav clearance) with bounded scrollable `R01` grid viewport contract | `[x]` |
| `P4-F8` | P2 | Clarify `R01` subtitle (`01 → 07`), upgrade scroll cue pill with `lucide:chevron-down` + canonical `"Mobile Data"`, and use `lucide:external-link` on `Open Good Lock` | `[x]` |
| `P4-F9` | P2 | Normalize all gaps/paddings across Phase 4 & `Export / Numbered tile` to `4px` grid and populate both empty frames (`0` strict core lint warnings) | `[x]` |
| `P4-F10` | P3 | Restore `Android system icons` (`x=324, y=17`), bind `Android clock` to `CaptionSize`, and unify `R01` `Result title` to `700` bold | `[x]` |
