# QPBC UI Revamp Progress

Tracking the full UI & UX revamp for Quick Panel Background Cropper in [qpbc-ui-revamp.fig](openpencil/qpbc-ui-revamp.fig) (`Page 1` and [Customize 3](#customize-3)), with `Legacy UI · Screenshots & flows` kept as a read-only behavior reference.

## Product & UX Decisions Locked

- **Target model:** Deprecating legacy **Default** mode in favor of the 3 explicit targets only: **Buttons only**, **Controls only** (default preselection), and **Controls + Buttons** (unified naming across UI, tokens, and docs).
- **Design system:** Consolidated onto **`QPBC Revamp`** and **`Quick Panel targets`** variable collections (legacy `Color` / `Type` / `Shape` collections removed). **Dark mode only** (no light mode or second theme variable mode). Dark charcoal-to-plum canvas (`#14141A` → `#251A31`), tonal plum surfaces, warm ivory primary CTA (`#F7F4F0` / `#2E1C45`), lavender highlight (`#D5BDF7`), interaction state tokens (`ActionPressed` `#E4DCEC`, `SurfacePressed` `#2C2539`, `ErrorSurfacePressed` `#45212E`, `Focus` → `Highlight` 2px ring offset 2px), and functional calibration geometry colors.
- **Calibration color semantics:** Active Control uses `#A879FF` (vivid saturated violet, clearly distinct from pastel lavender `Highlight` `#D5BDF7` while keeping ≥ 3:1 contrast against `Canvas` — 5.97:1). `Calibration / Overlap` is an alias of `Error` (`#F28B9A`) and always pairs color with a non-color cue: a `2px` dashed outline plus `lucide:alert-circle`.
- **Mode selection carousel (final):** The one-at-a-time looping carousel with side peeks, page dots, and `48×48dp` `lucide:chevron-left` / `lucide:chevron-right` previous/next controls is final (do not convert to a list or grid).
- **App update Downloading dialog (no dismiss button) & post-update handoff:** `App update · Downloading 50% (O15)` intentionally omits any dismiss button because Play in-app update restarts the app automatically when the download finishes (`usePlayUpdate.ts`), so allowing users to continue editing would cause an unexpected mid-edit restart. Copy explicitly instructs users to keep the app open. **Revamp behavior override:** when an update completes and a `Release announcement (O01)` exists for the newly installed version, suppress `App update · Complete (O15)` so users see one launch dialog (`What's new` with version badge) instead of two sequential `"Got it"` gates; show `Update complete` only as a fallback when no release notes are queued.
- **UX upgrade direction (1A / 2A / 3A):**
  - **Entry & Mode:** Polish `Landing` + `Mode selection` (responsive vertical auto-layout clearing `48dp` 3-button nav, looping flat scale/opacity carousel with high-contrast target highlight `#7E5BA8` + `#C6A8F4` stroke + dimmed `#5E5570` untargeted details, glossary-aligned target subtitles, quiet Option A `Saved layout` / `Needs setup` cue, **adaptive primary CTA** `"Choose image"` when calibrated vs. `"Start setup"` when uncalibrated, hug-contents `Help` toolbar action, and native Help bottom sheet with `"Best place to start"` badge on `Controls only` and bounded scroll slot).
  - **Calibration:** Full UX upgrade — compact step progress bar + dynamic step titles, `×` Close (exit flow) vs. footer `Back` (previous step), dual `48×48dp` `− / +` grid steppers (`1–8`), flat grouped Button catalog list with numbered selected chips, tappable panel progress strip during alignment, and native Bottom Sheets for tutorials & icon picker.
  - **Customize & Appearance:** Review the new [Customize 3](#customize-3) page for the tabbed editor, adjustable placement and Appearance sheet. [Customize 2](#customize-2) remains on Page 1 for comparison.
- **Non-negotiable contracts preserved:** Independent per-target calibration, required `1–8` grid, bounds & overlap validation, snapping & haptics, atomic gesture commits, shared working-image coordinate system, `1024×1024` PNGs in Good Lock order, transactional appearance editing, and synchronized `en` / `zh-TW` / `es` copy (see [product-behavior.md](../docs/product-behavior.md)).

---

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

The flat Mode selection cards use Section 10 panel instances inside frames.
The full `Quick Panel card` front and the 40 px reference use a corner radius
of **0.45 × cell size** for the 4×2 Button box and the 2×2 Button. Resizing
an instance can leave the reference radius at 18 px. Set the radius to
11.7 px on the center card (26 px cells) and 9.45 px on the side cards
(21 px cells). The saved status studies use 11.475 px for 25.5 px cells.

Verified after reopening the file with OpenPencil’s reader. All 21 boxes
and 21 square Buttons retain the scaled corners across the three targets,
the Help backdrop and the status studies. Landing keeps its own artwork.

The grid applies to Landing and dialog backdrops, the design system,
target cards, Help, calibration diagrams, saved layouts, the editor and
appearance previews, export progress and the carousel studies. The compact
combined preview abbreviates Bluetooth to BT and uses Play and Output.
C6 keeps the vertical slider above Appearance. Real screenshot calibration
outlines follow the captured panels. Result thumbnails still show square PNGs.

OpenPencil checks covered 70 flat Button boxes, 210 matching pill Controls
and 61 calibrated layout illustrations. See [Customize 3](#customize-3) for
the accessibility findings after scaling labels. The [Landing preview](openpencil/single-preview-landing.png)
and board PNG were refreshed. The legacy gallery is read-only.

## Status Legend

- `[x]` Designed & verified in OpenPencil (`export_image` + accessibility lint)
- `[~]` In progress / partially designed
- `[ ]` Not started

---

## Phase 0 — Foundations & Design System (`Page 1`)

- [x] Audit `Page 1` foundations, Landing, and Mode Selection against Legacy UI
- [x] Unify `Buttons + Controls` → `Controls + Buttons` across `Page 1`
- [x] Rebind legacy tokens and remove obsolete `Color` / `Type` / `Shape` collections
- [x] Install `impeccable` skill alongside `expo-design-system` / `expo-native-ui`
- [x] Expand `QPBC Revamp` variables (tonal surfaces, borders, status pairs, calibration geometry, extended type & Android `48dp` touch-target tokens)
- [x] Add reusable components (`05`–`09` on `QPBC revamp · Design system`: stateful `Action` set, composed `Action / Footer pair`, `Status / Calibration cue` set, `Control / Segmented bar` / `Stepper` / `Toggle row` / `Chip / Selected button` sets, `Control / Slider` & `Search input`, `Feedback / Notice error` & `success`, `Quick Panel card / Mini`, refactored 390px `Surface / Bottom sheet` with `Content` slot, and `Surface / Dialog` 4-tone set with `Content` & `Actions` slots and icon swap) — **re-verified** (0 `no-hardcoded-colors` findings; only accepted decorative mockup false positives on `accessibility` lint)
- [x] Full end-to-end UX & visualization critique (`F1`–`F9` logged below)
- [x] **Phase 0/1 polish (2026-12-14):**
  - **Tokens:** Updated `Calibration / Control` (`#C88BFF` → `#A879FF`), aliased `Calibration / Overlap` (`#FF6B81` → `Error` `#F28B9A`) with 2px dashed outline + `lucide:alert-circle` board rule, added `ActionPressed` (`#E4DCEC`), `SurfacePressed` (`#2C2539`), `ErrorSurfacePressed` (`#45212E`), and `Focus` (`→ Highlight`), bound all 7 previously hardcoded colors (`lint_fix` → 0 remaining), and aligned Foundations/Surfaces swatch radii from `14px` → `16px` (`ActionRadius`).
  - **Components:** Converted `Action`, `Control / Toggle row`, `Control / Segmented bar`, `Control / Stepper`, and `Chip / Selected button` (48dp tall, Bluetooth board example as instance) into stateful `ComponentSet`s; composed `Action / Footer pair` from nested Compact `Action` instances; created `Status / Calibration cue` set, `Quick Panel card / Mini` (`34×62`), and 4-tone `Surface / Dialog` set (`Neutral | Highlight | Error | Success`) with icon swap and `Content`/`Actions` slots; refactored `Surface / Bottom sheet` to full-width `390px` with top `RadiusSheet` corners, `Content` slot, and nested Large Primary `Action`; expanded `Navigation / Quiet toolbar` to `48dp` (`Back` `48×48dp`, `Help` `70×48dp`); removed all superseded standalone components; updated board copy and regenerated `design-system.png` and `single-preview-landing.png`.
  - **Screens:** Rebuilt all 10 Phase 1 screens from live component instances; upgraded `Previous choice` / `Next choice` to `48×48dp` with `lucide:chevron-left` / `lucide:chevron-right`; rebalanced Mode selection vertical rhythm identically across all 3 target screens (verified with `diff_pixels`); upgraded dimmed backgrounds on all 5 dialogs (faithful preview + live `Action`, caption, and build metadata instances) and Help sheet (cloned Controls only carousel); replaced Help sheet row icons with `Quick Panel card / Mini` instances bound to `Quick Panel targets` modes; updated `App update · Downloading 50%` and `App update · Complete` copy.
- [x] **Phase 2–4 design system expansion (2026-12-14):** Added Section **`10 Phase 2–4 workflow primitives`** (`50402663:2549`, board widened to `4920×1740`, regenerated `design-system.png`): `Navigation / Calibration header` (`Exit=Close | Back`, `Step`, `Title`, `Subtitle`, `Show help` — solves `F1`/`F5`), `Control / Segmented bar · 2-up` (`Selected=1 | 2`), `Navigation / Alignment panel pill` (`ActiveControl | ActiveButton | Completed | Pending | Overlap`), `Control / Button catalog row` (`Selected=False | True`, 56dp flat hairline list — `F6`), `Chip / Numbered button` (`Default | Pressed`, 48dp numbered export-order chip — `F6`), `Export / Numbered tile` (`01`, `02`, … QuickStar preview tile — `F7`), plus 10 catalog swap icons (`Icon / Mobile data`, `Quick Share`, `Music`, `Flashlight`, `Flight mode`, `Hotspot`, `NFC`, `Location`, `Sun`, `Volume`). 0 accessibility errors and 0 hardcoded colors.
- [x] **Phase 1 `$impeccable critique` pass (`P1-F1`–`P1-F13`, 2026-12-14):**
  - **Tokens:** Raised Quick Panel target figure-ground contrast — updated `Quick Panel / Target highlight` (`#664E82` → `#7E5BA8`) and `Quick Panel / Panel background` (`#3A3446` → `#2C2638`), added `Quick Panel / Detail active` (`#EFE7FC`), `Quick Panel / Detail inactive` (`#5E5570`), `Quick Panel / Target stroke` (`#C6A8F4`), and `SubheadSize` (`20`) in `QPBC Revamp`, plus mode-bound `Control / Detail`, `Button / Detail`, `Control / Stroke`, and `Button / Stroke` in `Quick Panel targets`.
  - **Components:** Rebuilt `Navigation / Quiet toolbar` (`1280387785:1702`) with horizontal auto-layout and hug-contents `Help` (`BodySize 15`, `px=8`, `gap=6`, `overflow="visible"`) so Spanish `"Ayuda"` and `font_scale=1.3` never clip; reduced `Action` Compact padding (`px=20` → `px=12`, `py=12`) for `Dialog actions` localization headroom (vertical-stack fallback spec'd for `font_scale >= 1.2` / `360dp`); unified Primary CTA and `Surface / Bottom sheet` title weights to `700`; bound `Quick Panel card / Mini` (`50402663:1611`) to the new mode-bound detail & stroke tokens.
  - **Screens:** Reflowed `Landing · Single preview` and all 3 `Mode selection` screens into responsive `flex="col"` `Screen content` stacks (`y=48..796` / `y=54..796`, clearing `48dp` 3-button Android nav); deleted the 4 leftover hidden `Shared violet aurora` layers on `Landing`; upgraded `Flat carousel` cards (including `O02`'s dimmed backdrop) to 100% tokenized `SurfaceElevated` + mode-bound `Quick Panel targets` detail/stroke styling; rebound Mode selection status chrome & inactive page dots to `Muted`, `Selected target` to `SubheadSize`, and all 10 `Android clock` layers to `CaptionSize`; switched Mode selection CTAs to adaptive `"Choose image"` / `"Start setup"`; added `"Best place to start"` badge on `Controls only` in `O02` Help sheet; warmed Landing (and synced all 5 dimmed Landing dialog backdrops), Help, `O01`, and `O15` copy (with saved-layout reassurance, connectivity/Play Store recovery, `"Try again"` CTA, and higher-contrast `SurfaceActive` + `BorderStrong` progress track + active `lucide:loader-circle` cue on `Downloading 50%`); restored top-right `Android system icons` on all 6 overlay frames; regenerated `design-system.png` and `single-preview-landing.png`. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): 0 real accessibility lint errors (only the 4 documented Landing mockup findings), 0 hardcoded-color/contrast/hidden-layer/real-UI typography warnings.

- [x] **Phase 2 `$impeccable critique` pass (`P2-F1`–`P2-F16`, 2026-12-14):**
  - **Shared components:** Upgraded `Navigation / Calibration header` (`50402663:2595`) with a 7-segment proportional `Progress track` (`1/7`–`7/7`), hug-contents `Help trigger` (`BodySize 15`, `px=8`), centered `Step counter` (`grow=1`, symmetric `pr=48` when `Help` is hidden), and `700` bold titles; bound `Surface / Bottom sheet` (`1765598499:443`) `paddingBottom` to `ControlHeight` (`48dp` 3-button nav clearance); replaced the off-center `eye` pill in `Control / Search input` (`1765598499:393`) with a centered `48×48dp` `Clear trigger` (`lucide:x`) and `BodySize` placeholder; unified `Control / Stepper` (`50402663:624`) `Value` weight to `700` (`ActionSize`) and `Surface / Dialog` (`50402663:843`) titles to `700`; added `lucide:grip-vertical` drag handles to `Chip / Numbered button` (`50402663:2683`).
  - **Screens (`A01`–`A11` & `O03`–`O11`):** Aligned all 22 frames to `Screen content` `y=48..796` (`48dp` bottom nav clearance), monotonic `Step 1 of 7`–`Step 7 of 7` numbering, restored `Android system icons`, and bound `Android clock` to `CaptionSize`; updated `A01` copy to One UI 8.5-accurate coaching (`"Choose screenshot"`, single full-opacity `"Getting your screenshot ready…"`, warm Gallery failure copy with retained capture guidance); rebuilt `O03`, `O04`, and `O05` coaching illustrations as crisp tokenized vector diagrams and tinted `O06` outer stroke green (`#6EE7A8`); upgraded `A03` to flat hairline rows with distinct Control icons (`layout-grid`, `sun`, `volume-2`, `music`) and `"CONTROLS IN OUTER AREA"`; labeled all 4 Controls & dimmed outside the green outer area in `O09` (`"Control areas in outer box"`); moved labeled `Preview` onto the section bar across `A04` (`Default`/`Empty`/`Duplicate`), docked `A04 Search & keyboard` footer flush above IME with `SELECTED · 2`, added `"Drag chips to reorder · tap × to remove"`, and aligned `A04` copy to `GLOSSARY.md`; upgraded `O10` CTA to `"Add “Aurora”"` with live preview chip and `Preset (32)` / `Generic (28)` count/scroll cue; added `"GRID SIZE · 1–8 COLUMNS & ROWS"` and gap-aligned dots on `A05`; added Step 6 sub-progress (`2 of 7`/`6 of 7`), unified tappable strip with peek, canvas snapping dots, preserved corner handles + `SNAP STRENGTH` label + completed `Media player` on `A10 Overlap`; added 3rd Button box (`Mobile Data`) on `A11`, 1-tap `"Fix Media player"` recovery on `A11 Out of bounds`, and Spanish/1.3×-safe `"Leave"` CTA on `O11`; regenerated `design-system.png`. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): `0` accessibility lint errors, `0` hardcoded-color/unbound-text/hidden-layer/parent-overflow findings across all 22 frames.
- [x] **Phase 3 `$impeccable critique` pass (`P3-F1`–`P3-F15`, 2026-12-15):**
  - **Tokens & shared components:** Added `Identifier / Neutral light` (`#FFFFFF`) and `Identifier / Neutral dark` (`#666666`) to `QPBC Revamp`; upgraded `Control / Slider` (`1765598499:363`) to accurate `78%` fill (`260/334px`), `32px` track wrapper, `24×24` thumb, and `4px`-grid spacing; added `Customize identifier states row` (`1650863448:145`) in Section 10 of `QPBC revamp · Design system` with `Control / Slider · Disabled`, disabled `Identifier appearance` row (`None` mode `45%` opacity), neutral token swatches, and `Icon`/grid-span gating contract; regenerated `design-system.png`.
  - **Screens (`C01`–`C06`, `O07`, `O12`, `O13`):** Replaced pre-filled wallpaper on `C01` with a crisp 7-panel dark-mode saved-layout blueprint (4 Controls + 3 Buttons including `Data`), stacked `✓ Saved layout · Controls + Buttons` above `"Choose background"`, and warmed subtitle + auto-optimize (`2048px`) format copy; fixed clipped `w=24` `Back` toolbar to full `48×48dp` and upgraded unlabeled `?` to consistent `[?] Help` on `C02–C03` & `C04–C06`; aligned all 3 sliders (`78%`, `50%`, `100%`) to exact fill/thumb positions; renamed generic `"Reset"` → `"Reset fit"` across both tabs; reflected `78%` Button image intensity visually on Button tiles, unified `"Media output"`, and lifted gesture hint to `CaptionSize` `Secondary`; added `"SHOW ON BUTTONS"` micro-label, preserved dimmed Control overlays, upgraded `Identifier appearance` row to auto-height `minH=56` with live neutral/glyph swatch (`Light · #7E5BA8 · 100%`) on `C04–C06`; widened `O07` `Crop square box` to `188×188px` with `"1024 × 1024 SQUARE EXPORT"` + working-image wash + Spanish/`1.3x`-safe `"Visible panel slice"`; renamed `O12` heading `"Label appearance"` → `"Identifier appearance"` (`GLOSSARY.md`), split sticky preview into 2 rows (`BUTTON 1 OF 3 · WI-FI` + `48dp` `"Full preview"` above `[ < ]` — tile — `[ > ]`), added `#FFFFFF`/`#666666` neutral swatches under `"NEUTRAL CIRCLE & LABEL"`, labeled `"ICON GLYPH COLOR"` & `"GLYPH BRIGHTNESS (ICON ONLY)"`, upgraded full-spectrum hue bar in `40px` touch wrapper with inner `Surface` cards; removed leaked spec strings and `48dp` IME void (`pb=16`) on `O12 Keyboard` with authentic 5-row Android keyboard; upgraded `O13` to bold `SubheadSize` title + `"Appearance draft · Not saved yet"` badge + single-line draft meta; aligned all frames to `y=48..796` (`48dp` nav clearance), synced dimmed backdrops, restored `Android system icons`, bound `Android clock` to `CaptionSize`, and normalized to `4px` spacing grid. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): `0` accessibility errors, `0` strict core warnings (`no-hardcoded-colors`, `color-contrast`, `touch-target-size`, `min-text-size`, `no-hidden-layers`, `no-empty-frames`, `consistent-spacing`, `no-default-names`), `0` unintended overlaps.
- [x] **Phase 4 `$impeccable critique` pass (`P4-F1`–`P4-F10`, 2026-12-15):**
  - **Shared components:** Upgraded `Export / Numbered tile` (`50402663:2704`) with `x=8, y=8` `Order pill`, `CaptionSize` (`13px`) bold tabular numeral, subtle dark elevation shadow (`0 2 6 #0A0810B0`), `4px`-grid metadata gap, and distinct upper-cloud crop (`01 Button box`); added companion `Export tile · Button example` (`05 Wi-Fi · Button · 1024px`, `78%` intensity dim + `Light` identifier overlay) and bounded 2-up scroll viewport spec (`font_scale=1.3` / short phones) to Section 10 `Export tile row` (`50402663:2703`); regenerated `design-system.png`.
  - **Screens (`05.13`, `R01`, `02.05`, `02.06`):** Synced `05.13` to Phase 3 `C02–C03` (disabled `48×48dp` `Back` + `Change photo` + `[?] Help`, `78%` dim + `Light` Button badges, 2×4 `Tile Button box` dots, `"Media output"`, completed `Success` borders on `01 Button box`/`02 Media player`, active `Highlight` ring on `03 Brightness`, `"Framing locked while exporting"`, accurate `132/310px` = `42.6%` fill on high-contrast `SurfaceActive` + `BorderStrong` track, wrapping `grow={1}` busy label, single Reduce-Motion-friendly spinner, warm atomic-save copy, disabled `"Reset fit"` + busy `"Exporting…"`); upgraded `R01` with bold `700` `"Exported successfully"`, explicit `(01 → 07)` apply-order subtitle, distinct centered-square crops on `01`–`04` matching `C02–C03`, tonal `[v] 05 Wi-Fi · 06 Bluetooth · 07 Mobile Data` scroll cue pill, and `Open Good Lock` with `lucide:external-link`; warmed `02.05` (`"Allow Gallery access… no partial exports saved"` + `"Close"` / `"Try again"`) and `02.06` (explicit regional unavailability + manual `Gallery → Quick Panel Exports` fallback + `"Close"` / `"Galaxy Store"`) with 100% faithful dimmed backdrops; aligned all 4 frames to `y=48..796` (`48dp` nav clearance), restored `Android system icons`, bound `Android clock` to `CaptionSize`, and normalized to `4px` spacing grid. Re-verified (`$impeccable critique` Run 2 → **38/40 Excellent**): `0` accessibility errors, `0` strict core warnings, `0` unintended overlaps.

### Accepted Lint False Positives (`accessibility` preset on `Page 1`)

All 7 remaining findings are inside non-interactive decorative Quick Panel illustrations (0 errors on any real screen control or design system component):
- `Landing · Single preview / Customized Quick Panel`: `Control action background` (`912032460:1320`, `912032460:1341`, `34.5×34.5px`, `touch-target-size`) and `Media label` / `Media output` (`912032460:1360`, `912032460:1361`, `11.5px`, `min-text-size`).
- `QPBC revamp · Design system / Quick Panel card`: `Secondary control button` (`912032460:2443`, `912032460:2450`, `33×33px`, `touch-target-size`) and `Playback button` (`912032460:2573`, `33×33px`, `touch-target-size`).

---

## Phase 1 — Entry & Mode Selection (`01`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Landing · Single preview | `S01` (`01.01`) | `[x]` | Re-verified: responsive `flex="col"` stack clearing 48dp nav, warm subtitle (`"Turn one photo into seamless Good Lock QuickStar panels."`), 4 leftover hidden `Shared violet aurora` layers deleted, `Action` / `Caption / Highlight` / `Metadata / Build` instances |
| Mode selection · Controls only (default / saved) | `S02`/`S03` (`01.01`–`01.02`) | `[x]` | Re-verified: responsive `flex="col"` stack, hug-contents `Help` toolbar, high-contrast mode-bound carousel, `BodySize` glossary subtitle, `Saved layout` cue, adaptive `"Choose image"` CTA, tokenized chrome & dots |
| Mode selection · Buttons only | `S02`/`S03` (`01.02`) | `[x]` | Re-verified: responsive `flex="col"` stack, hug-contents `Help` toolbar, high-contrast mode-bound carousel, `BodySize` glossary subtitle, `Needs setup` cue, adaptive `"Start setup"` CTA, tokenized chrome & dots |
| Mode selection · Controls + Buttons | `S02`/`S03` (`01.02`) | `[x]` | Re-verified: responsive `flex="col"` stack, hug-contents `Help` toolbar, high-contrast mode-bound carousel, `BodySize` glossary subtitle, `Needs setup` cue, adaptive `"Start setup"` CTA, tokenized chrome & dots |
| Mode help bottom sheet | `O02` (`01.02`) | `[x]` | Re-verified: 390px `Surface / Bottom sheet` (scrollable `Content` contract at `font_scale=1.3` / short phones), high-contrast mode-bound `Quick Panel card / Mini` diagrams, `"Best place to start"` badge on `Controls only`, glossary-aligned copy, restored status bar icons |
| Release announcement dialog | `O01` (`01.01`) | `[x]` | Re-verified: `Surface / Dialog` (`Tone=Highlight`, `v1.7.5` badge, `Icon / Sparkles`, `BodySize` user-benefit changelog slot with scroll contract), suppresses `Update complete` on launch when queued, restored status bar icons |
| App update dialogs (Available, Downloading 50%, Failed, Complete) | `O15` (`01.03`) | `[x]` | Re-verified: `Surface / Dialog` instances (`Highlight`/`Error`/`Success`), `px=12`/`py=12` `Action / Footer pair` with vertical-stack fallback, `SurfaceActive`+`BorderStrong` progress track & `"Download progress"` on Downloading (intentionally no dismiss button), warm recovery + `"Try again"` on Failed, warm fallback copy on Complete, restored status bar icons |

---

## Phase 2 — Calibration Flow (`03`–`05`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Import expanded screenshot + failed/loading states | `A01` (`05.01`) | `[x]` | 3 frames (`50402663:2733` Default, `50402663:2780` Loading, `50402663:2830` Failed): `Step 1 of 7` (`1/7` bar), One UI 8.5-accurate capture guidance, `"Choose screenshot"`, single full-opacity `"Getting your screenshot ready…"`, warm Gallery recovery, `48dp` nav clearance |
| Confirm outer area + tutorial sheet | `A02`, `O03` (`05.01`) | `[x]` | `50402663:2881` (`Step 2 of 7`, `Calibration / Outer` bounds + `Re-import` / `Next`) & `50402663:2927` (`O03`, `48dp`-cleared `Surface / Bottom sheet` with tokenized Good vs. Avoid vector edge diagrams) |
| Select Controls + area preview | `A03`, `O09` (`05.02`) | `[x]` | `50402663:2978` (`Step 3 of 7`, flat hairline grouped list with distinct `layout-grid`/`sun`/`volume-2`/`music` icons, `"CONTROLS IN OUTER AREA"`, labeled `Preview`) & `50402663:3066` (`O09`, `"Control areas in outer box"`, dimmed outer mask + labeled purple Control regions) |
| Select Buttons + search & keyboard state | `A04` (`05.02`–`05.03`) | `[x]` | 4 frames (`50402663:3267` Default, `50402663:3421` IME-docked Search & keyboard with `SELECTED · 2`, `50402663:3588` Empty error, `50402663:3692` Duplicate feedback with `×` clear): labeled `Preview` on section bar, drag-to-reorder `Chip / Numbered button` (`lucide:grip-vertical`), glossary-aligned copy |
| Choose Button icon sheet | `O10` (`05.03`) | `[x]` | `50402663:3789`: `48dp`-cleared `Surface / Bottom sheet` with live `[sparkles] Aurora` chip preview, `Preset (32)` / `Generic (28)` tabs, `SHOWING 12 OF 28 · Scroll for more`, 48dp Lucide grid, `"Add “Aurora”"` CTA |
| Set snapping grid (`1–8`) + tutorial sheet | `A05`, `O04` (`05.04`) | `[x]` | `50402663:3856` (`Step 5 of 7`, gap-aligned lavender dots, `"GRID SIZE · 1–8 COLUMNS & ROWS"`, dual `Control / Stepper` with bold values) & `50402663:3929` (`O04`, tokenized lavender-dot Good vs. Avoid diagrams) |
| Align Controls (guided order + tappable strip) | `A06`–`A09` (`05.05`) | `[x]` | `50402663:4135`: `Step 6 of 7 · 2 of 7`, `×` Close vs. footer `Back`, unified tappable strip with right-edge peek, subtle `#D5BDF7` canvas snapping dots, active `#A879FF` / completed `#F59E56` boxes, `Low / Balanced / Strong` snap strength |
| Align Buttons (selection order) | `A10` (`05.06`) | `[x]` | `50402663:4201` (`Step 6 of 7 · 6 of 7`, unified strip showing `Media` → `Wi-Fi` → `Bluetooth` → `Mob…`, canvas grid dots) & `50402663:4273` (Overlap error: `2px` dashed outline + `lucide:alert-circle` + preserved 4 corner resize handles + `SNAP STRENGTH` label + completed `Media player`) |
| Alignment help sheet | `O05` (`05.07`) | `[x]` | `50402663:4349`: `48dp`-cleared `Surface / Bottom sheet` with unmistakable tokenized Aligned vs. Overlap vector diagrams and snapping & overlap rules |
| Review layout & validation + tutorial sheet | `A11`, `O06` (`05.08`) | `[x]` | `50402663:4396` (`Step 7 of 7` 100% bar, all 7 panels drawn matching `"4 Controls · 3 Buttons"` banner), `50402663:4457` (Out-of-bounds error naming `Media player` with 1-tap `"Fix Media player"` CTA + tappable red box), `50402663:4512` (`O06` green-bordered review tutorial sheet) |
| Leave calibration confirmation | `O11` (`05.04`) | `[x]` | `50402663:4553`: `Surface / Dialog` (`Tone=Error`, bold `700` title, `Stay` Secondary + `Leave` Destructive for `es`/`1.3x` headroom) triggered by `×` Close or System Back after outer step (`F5`) |

---

## Phase 3 — Customize & Identifier Appearance (`03`–`05`)

### Customize 3

Open **Customize 3 · Layout & appearance** in the [OpenPencil file](openpencil/qpbc-ui-revamp.fig).
This feature proposal has its own page (`1650863448:7022`). The older Page 1
guides use the same letters. The table below applies only to the new page.

| Row | Scenarios to review |
| --- | --- |
| A1–A7 · Image | Start after C01. Compare all three targets, image intensity, hidden identifiers, the combined layout and placement help. Controls only skips Button tools. Export stays available from either tab. |
| B1–B7 · Position | Open Position from B1. In B2–B7 compare Together with Apart, minimum and increased padding, a long label and returning to the saved horizontal position. |
| C1–C7 · Grid | Test both arrangements alongside vertical position, Icon, None, single cells, tall Buttons and corner layouts. |
| D1–D7 · Appearance | Open the sheet from Identifiers. Compare Basic Light and Dark, Custom Circle, Icon and Label, a transparent circle and mixed opacity on return to Basic. |
| E1–E7 · Draft | Check valid and invalid HEX above the keyboard, reset options, unavailable preview, Icon only, Full preview and the editor after Confirm. |
| F1–F7 · Recovery | Cover photo and preview preparation, replacement and failure, export progress, capture failure and a possible partial gallery save. Successful export continues to the existing Result and Good Lock handoff. |
| G1–G7 · Saved settings | Reopen an existing color outside the preset palette. Switch to Custom, lower brightness to zero and cancel. Check Basic with Icon only and a padding reset that preserves vertical position. |

**Stable tabs.** Compare A1 with A6 for Controls + Buttons and A3 with B1
for Buttons only. Both tabs start at y = 480 in the 390 × 844 mockups.
Keep the preview scale, crop, tab strip and Export PNGs fixed. Slide the
underline and crossfade the tools over 200 ms, or switch immediately with
reduced motion. Controls only (A2) keeps its untabbed editor.

**Image actions.** Change photo and Reset fit use the text-only Compact
Secondary action. The approved fill is `ActionSecondary` (`#332C40`) with a
1 px `ActionSecondaryBorder` (`#534861`) and the original Ink label.
Large and Compact share these colors in Default and Focused states.
Focused retains its ring. Pressed and Disabled keep their existing colors.
In A1–A5, A7, F3–F4 and F6–F7, leave 10 px between
Change photo and Reset fit and 10 px below them before Export PNGs.
The compact actions start at y = 682. Export PNGs stays at y = 740
with 48 px of bottom clearance.

**Icon scale.** Use one rendered grid cell as the reference for every panel
in a preview. The glyph frame measures 34% of a cell on each side. Scale
the vector strokes with it. The Button circle diameter is 1.75 times the
glyph size (59.5% of a cell), following the
[identifier layout model](../src/features/quick-panel/model/button-identifier-layout.ts).
Brightness, Volume and Media use the same glyph scale in these illustrations.

A3 and A4 both use 81 px cells, 27.54 px glyphs and 48.195 px circles.
Changing image intensity leaves the identifiers in place. Check C1 for
equal icon sizes on wide and tall Buttons. In C7, a 158 px square spans
two cells per side, so its icons use a 79 px cell. Size the Appearance
sample and Full preview from their respective grids.

**Panel labels.** Set the font size to 18% of the rendered cell and line
height to 1.2 times the font size. Apply the rule to Button and Media
player labels inside the illustration. A1 and A6 use 9.72 px text in 54 px cells.
A3 and A4 use 14.58 px in 81 px cells. Keep the editor typography unchanged.
Reserve at least 8% of a cell between a Button icon circle and its label.
Only B6’s “Screen rotation” needs single-line fitting, from 12.6 to 10.92 px.

**Position sheet.** Under Show on Buttons, the Position row summarizes the
arrangement or available axes. Open it to preview placement changes live.
Confirm applies the draft. Cancel, Back or dismissal restores the previous
placement. Keep the Appearance draft separate. Omit Position when placement
is fixed (C5, C7). None (C4) hides both rows.

With Both selected, show Arrangement only for layouts containing
wide, single-row Buttons. Together keeps the existing horizontal position.
Apart replaces that slider with equal left and right padding. Scale it to the
calibrated cell size and cap it per Button to protect the gap and label.
The example 35% reset value represents part of the safe slider range. It is
provisional and does not describe a Samsung measurement. Remember both values
separately. Vertical position remains independent. Icon keeps applicable
position controls. None hides positioning and Appearance without clearing them.

**Appearance.** Basic offers a shared Light or Dark neutral, icon swatches
and identifier intensity. Custom offers a wheel, brightness, HEX and opacity
for each visible part. Switching modes preserves the draft. Mixed opacities
remain until the user moves the Basic slider. A saved color outside the
palette remains selectable. Start returning users in Together with their
existing position, colors and intensity. Apply existing intensity to each
part once, without an additional fade in Custom.

**Save and exit.** Preview arrows change the example only. Full preview
returns to the same draft. Reset affects the selected part or all parts
within the draft. Invalid HEX or a missing preview blocks Confirm. Confirm
saves for all Buttons across both Button targets. Cancel, dismissal or Back
from the sheet discards the draft. Close the keyboard or full preview first.

**Review status.** The Position row and two Arrangement components sit below G.
All 49 English frames were exported and checked at 390 × 844 with aligned
captions and no top-level overlaps. All 44 tabbed editors share the same tab
and export coordinates. Check the Position sheet in B2–B7, C1–C3, C6 and G7.
These are static mockups. Hardware fit, long translations, interaction,
migration and preview/export parity still need implementation tests.

### Customize 2

On [Page 1](openpencil/qpbc-ui-revamp.fig), start at **Frame the photo**
(`x=40, y=8606`), below Export. Four guides connect 22 frames. The letters
identify design rows. Existing screenshot IDs stay unchanged.

| Row | Scenarios | Behavior |
| --- | --- | --- |
| A1–A4 · Editor | C02–C03 | After Choose background (C01), pan or pinch directly on the panel slices. Change photo, Reset fit, Help (O07) and Export PNGs remain accessible. A2 omits Button tools. A3 shows Buttons only. A4 disables Appearance when identifiers are hidden. |
| B1–B6 · Adjustments | C03–C06 | Intensity changes Button backgrounds only. Identifiers shows the position sliders supported by the layout. B3 shows both axes, B4 uses icons alone, B5 disables both sliders and B6 omits them for single cells. Done and Back return with completed adjustments intact. |
| C1–C6 · Appearance | O12–O13 | Icon color provides hue, saturation, brightness and HEX. Style sets Light or Dark and identifier intensity. Cycle through Buttons or open Full preview and return to the same draft. Invalid HEX or a missing preview prevents confirmation. Confirm saves for all Buttons. Cancel and Back discard the draft after closing any full preview. |
| D1–D6 · Progress and recovery | 05.09, 05.13, 02.05 | Prepare the photo and preview, retain the previous selection if replacement fails, then capture in order and continue to Result (R01). D6 applies only before gallery writes. Later save errors can leave files in the gallery. |

OpenPencil MCP visual review covered all 22 frames. The accessibility preset
returned no findings for the frames and guides. All screens use English at 390 × 844.
These are static designs. Verify device gestures, large fonts,
short screens and all localized states during implementation.

### Appearance exploration

On Page 1, **One editor, two modes** starts below D at `x=40, y=13006`.
E and F show eight states of one proposed editor. Compare them with C1–C6.
This exploration leaves the released workflow and storage unchanged.

| Frames | What to try |
| --- | --- |
| E1 · Simple | Start with Light or Dark for circle and text, choose an icon color and set overall opacity. |
| E2–E4 · Custom | Tap Circle, Icon or Text in the selector or preview. Only that part’s color and opacity change. Arrows change the preview example. Appearance still applies to all Buttons. |
| E5 · Reset | The overflow menu resets one part or all parts in the current draft. |
| F1–F2 · Color | The rainbow + opens hue, saturation, brightness and HEX in place of the swatches. Return to swatches without saving. Keep Confirm above the keyboard and follow C3 for invalid input. |
| F3 · Transparent circle | At 0% circle opacity, the icon and text stay visible. |

The proposed first visit opens Simple. Switching tabs previews each mode
without erasing the other. Confirm remembers the active mode and its settings.
Cancel discards unconfirmed edits. Full preview returns to the same part and
draft. The eight static frames and both guides passed OpenPencil’s accessibility
preset. Gestures, persistence and independent export rendering remain untested.

### Earlier Phase 3 screens

Keep Choose background and placement help. The following tray, sheet and
preview entries document the first iteration. Use rows A–D above for the
revised editor and export progress.

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Choose background / saved layout preview | `C01` (`05.09`) | `[x]` | Re-verified (`50402663:4725`): stacked `✓ Saved layout · Controls + Buttons`, 7-panel dark-mode saved-layout blueprint (4 Controls + 3 Buttons incl. `Data`), auto-optimize format note, `Recalibrate layout` Secondary CTA + `Choose image →` Primary CTA, `48dp` nav clearance |
| Customize · Image tab (pan/zoom, intensity) | `C02`–`C03` (`05.09`–`05.10`) | `[x]` | Re-verified (`50402663:4771`): hero working-image preview with `78%` Button intensity tint & `"Media output"`, full `48×48dp` `Back` + `Change photo` + labeled `[?] Help`, 2-tab docked tray (`Image` \| `Identifiers` — `F4`), accurate `78%` `BUTTON IMAGE INTENSITY` slider, scoped `Reset fit` / `Export PNGs`, `48dp` nav clearance |
| Placement limits help sheet | `O07` (`05.09`) | `[x]` | Re-verified (`50402663:4853`): 390px `Surface / Bottom sheet` (`48dp` nav clearance), `"1024 × 1024 SQUARE EXPORT"` `188×188px` working-image wash diagram with Spanish/`1.3x`-safe `"Visible panel slice"` pill, faithful dimmed backdrop |
| Customize · Identifiers tab (`Both` / `Icon` / `None`, pos.) | `C04`–`C06` (`05.10`) | `[x]` | Re-verified (`50402663:4903`): preserved dimmed Control chrome + highlighted Buttons, labeled `"SHOW ON BUTTONS"` (`Both` / `Icon` / `None`), accurate `50%` `HORIZONTAL POSITION` slider, auto-height `minH=56` `Identifier appearance` row with live neutral/glyph swatch (`Light · #7E5BA8 · 100%`), scoped `Reset fit` / `Export PNGs`, `None` disabled contract in Section 10 |
| Identifier appearance bottom sheet (Light/Dark, HEX, keyboard, focus) | `O12` (`05.11`–`05.12`) | `[x]` | Re-verified: `50402663:4999` (Default: `"Identifier appearance"` `F4`, 2-row sticky card `BUTTON 1 OF 3 · WI-FI` + `48dp` `"Full preview"`, swatch-labeled `Light (#FFFFFF)` / `Dark (#666666)` `"NEUTRAL CIRCLE & LABEL"`, `"ICON GLYPH COLOR"` full-spectrum `40px` hue bar + `Brightness` / `Intensity` + accurate `100%` `"GLYPH BRIGHTNESS (ICON ONLY)"`, HEX field, transactional `Cancel` / `Confirm`) & `50402663:5028` (`GLYPH HEX COLOR` `Focus` ring + helper copy, sticky tile + `"Full preview"`, footer docked `16dp` above 5-row Android keyboard) |
| Full layout preview overlay | `O13` (`05.11`) | `[x]` | Re-verified (`50402663:5133`): bold `SubheadSize` title, `"Appearance draft · Not saved yet"` highlight badge + single-line `"Light · #7E5BA8 · 100% · Tap Confirm"`, matching full-layout Quick Panel preview, `48dp` `×` Close and `Return to editor`, `48dp` nav clearance |

---

## Phase 4 — Export & Results (`03`–`05`)

Use D5–D6 in [Customize 2](#customize-2) for capture and retry. Keep the original Result, gallery error and Good Lock handoff.

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Exporting progress state | `05.13` | `[x]` | Re-verified (`50402663:5337`): synced Phase 3 `C02–C03` disabled toolbar (`Back`, `Change photo`, `[?] Help`) & hero 7-panel preview (`78%` dim, `Light` badges, 2×4 dots, `"Media output"`, completed `Success` & active `Highlight` capture rings, `"Framing locked while exporting"`), accurate `3 of 7` (`132/310px`) progress bar on `SurfaceActive`+`BorderStrong`, warm atomic-save copy, Reduce-Motion-friendly single spinner, disabled `"Reset fit"` + `"Exporting…"`, `48dp` nav clearance |
| Export result grid | `R01` (`05.13`) | `[x]` | Re-verified (`50402663:5409`): bold `700` `"Exported successfully"`, `(01 → 07)` apply-order subtitle, `Feedback / Notice success` summary, 2-up distinct centered-square cropped `01`–`04` `Export / Numbered tile` grid in QuickStar order (`F7`), tonal `[v] 05 Wi-Fi · 06 Bluetooth · 07 Mobile Data` scroll cue, `Open Good Lock` (`lucide:external-link`) + `Back home`, `48dp` nav clearance |
| Export error & Good Lock unavailable dialog | `02.05`, `02.06` | `[x]` | Re-verified: `50402663:5472` (`Export · Error dialog`, `Tone=Error`, Gallery access & no-partial-exports recovery preserving layout/framing, `"Close"` / `"Try again"`, faithful `C02–C03` dimmed backdrop) & `50402663:5531` (`Good Lock unavailable`, `Tone=Neutral`, regional unavailability + `Galaxy Store` + manual `Gallery → Quick Panel Exports` fallback, `"Close"` / `"Galaxy Store"`, faithful `R01` dimmed backdrop) |

---

## Phase 5 — Implementation & Device QA (Post-Design)

- [ ] Update [product-behavior.md](../docs/product-behavior.md), [AGENTS.md](../AGENTS.md), and storage migration plan for Default mode deprecation
- [ ] Implement new `QPBC Revamp` theme tokens & reusable UI primitives in Expo 57 / Uniwind
- [ ] Migrate Entry, Calibration, Customize, and Export screens
- [ ] Synchronize English (`en`), Traditional Chinese (`zh-TW`), and Spanish (`es`) copy — **notes for Phase 5 localization:**
  - **Phase 0/1 polish & Phase 1 critique (`P1-F1`–`P1-F13`):**
    - `Landing`: `"Turn one photo into seamless Good Lock QuickStar panels."`
    - `Mode selection`: subtitles (`"Button box, Brightness, Volume & Media player"`, `"Quick Settings Buttons with icons and labels"`, `"One continuous image for Controls and Buttons"`), adaptive primary CTA (`"Choose image"` when `Saved layout`, `"Start setup"` when `Needs setup`).
    - `Mode selection · Help sheet (O02)`: body (`"Pick what you want to theme. Each target saves its own layout."`), beginner badge (`"Best place to start"`), row descriptions (`"Theme the main panels — Button box, Brightness, Volume, and Media player."`, `"Theme individual Quick Settings Buttons with built-in or custom icons and labels."`, `"Align one continuous image across both Controls and Buttons in one shared setup."`).
    - `Landing · Release announcement (O01)`: `"Large photos now optimize automatically (up to 2048px) so editing stays fast and smooth."` (single launch dialog suppressing `Update complete` when queued).
    - `App update (O15)`: Available (`"A newer version is ready on Google Play. Your saved layouts stay safe — the app will restart when the download finishes."`), Downloading (`"Keep the app open. It restarts automatically when the download finishes."`, `"Download progress"` / `"Installing…"` at 100%, honoring Reduce Motion), Failed (`"We couldn't finish the update right now — your saved layouts are safe. Check your connection and try again, or update later in Google Play."`, CTA `"Try again"`), Complete fallback (`"You're all set — Quick Panel Background Cropper is up to date."`).
  - **Phase 2 Calibration copy (`P2-F1`–`P2-F16`):** monotonic step counter (`"Step {{current}} of {{total}}"` / `"Step {{current}} of {{total}} · {{panelIndex}} of {{panelTotal}}"` during alignment), dynamic titles (`"Import screenshot"`, `"Confirm outer area"`, `"Select Controls"`, `"Select Buttons"`, `"Set snapping grid"`, `"Align {{panel}}"`, `"Review layout"`), `"Expanded"` / `"Collapsed"` badges, `"Open your full Quick Panel, take a screenshot, then import PNG, JPG, or WEBP."`, `"Choose screenshot"`, `"Getting your screenshot ready…"`, `"We couldn’t open that screenshot. Try another PNG, JPG, or WEBP from Gallery."`, `"CONTROLS IN OUTER AREA"`, `"Control areas in outer box"`, `"Selected · {{count}} (export order)"`, `"Drag chips to reorder · tap × to remove"`, `"Tap Buttons below to add them, or search to create a custom Button."`, duplicate Button feedback (`"“{{label}}” is already in your list. Each Button can only be added once."` + `"Tap “{{label}}” above or its chip to remove it, or type a new name for a custom Button."`), `"Preset (32)"` / `"Generic (28)"`, `"Showing {{visible}} of {{total}}"` / `"Scroll for more"`, `"Add “{{label}}”"`, `"GRID SIZE · 1–8 COLUMNS & ROWS"`, panel-named overlap (`"{{panel}} overlaps {{other}}. Move it clear of completed boxes."`) and out-of-bounds (`"{{panel}} extends outside the outer area. Tap Fix {{panel}} or the red box to realign it."` + `"Fix {{panel}}"` CTA), `"Stay"` / `"Leave"` (under `"Leave calibration?"`), and updated tutorial sheet copy (`O03`, `O04`, `O05`, `O06`).
  - **Phase 3 Customize copy:** Use [Customize 2](#customize-2) for current labels and adjustment states. Keep the original C01 and O07 copy.
  - **Phase 4 Export copy (`P4-F1`–`P4-F10`):** `"Framing locked while exporting"`, `"Capturing {{panel}}…"` (`"{{current}} of {{total}}"`), `"Preparing 1024×1024 PNGs in QuickStar order — saving to Gallery once all {{total}} are ready."`, `"Reset fit"` (disabled), `"Exporting…"`, `"Exported successfully"`, `"Apply each PNG in QuickStar in numbered order (01 → {{total}})."`, `"Saved {{count}} PNGs to Quick Panel Exports."`, `"Control · 1024px"` / `"Button · 1024px"`, scroll cue (`"{{nextItems}}"`), `"Open Good Lock"`, `"Back home"`, `"Couldn’t save exports"` (`"Allow Gallery access to save your PNGs to Quick Panel Exports. Your layout and framing stay safe, with no partial exports saved."`, `"Close"` / `"Try again"`), and `"Good Lock can’t be opened"` (`"Good Lock may not be installed or available in your region. Install it in Galaxy Store, or apply your numbered PNGs manually from Gallery → Quick Panel Exports."`, `"Close"` / `"Galaxy Store"`).
- [ ] Run `npm run verify` and manual acceptance on device (S25+, short-phone, `font_scale=1.3`, dark mode)

---

## Critique Findings Tracker (`F1`–`F9`)

| ID | Severity | Finding | Target Phase | Status |
| --- | :---: | --- | --- | :---: |
| `F1` | P1 | Calibration progress bar + dynamic step title | Phase 2 | `[x]` |
| `F2` | P1 | Mode selection target subtitles + `Saved layout · ready` pill | Phase 1 | `[x]` |
| `F3` | P1 | Dual `− / +` grid steppers (`1–8`) + toolbar Help | Phase 2 | `[x]` |
| `F4` | P1 | [Customize 2](#customize-2) replaces the docked tray and appearance sheet with focused views | Phase 3 | [x] |
| `F5` | P1 | Top-left `×` Close (exit flow) vs. footer `Back` (previous step) | Phase 2 | `[x]` |
| `F6` | P2 | Flat grouped Button list, numbered chips, Bottom Sheet icon picker | Phase 2 | `[x]` |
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
| `P2-F2` | P1 | `"Add “Aurora”"` CTA, live preview chip, `Preset (32)` / `Generic (28)` tabs, and count/scroll cue on `O10 Choose Button icon` | `[x]` |
| `P2-F3` | P1 | Tokenized vector Good vs. Avoid diagrams on `O03`, `O04`, `O05` and green outer thumbnail stroke on `O06` | `[x]` |
| `P2-F4` | P1 | `48dp` 3-button Android nav clearance (`y=796` / `pb=ControlHeight`) across all 22 screens & 5 sheets + hug-contents `BodySize` `Help` trigger | `[x]` |
| `P2-F5` | P1 | Spanish/`font_scale=1.3`-safe `"Leave"` destructive CTA on `O11 Leave confirmation` | `[x]` |
| `P2-F6` | P1 | Direct 1-tap `"Fix Media player"` CTA & tappable canvas jump on `A11 Review layout · Out of bounds` | `[x]` |
| `P2-F7` | P1 | Step 6 sub-step count (`2 of 7`/`6 of 7`), unified tappable strip with peek, canvas grid dots, and preserved handles/`SNAP STRENGTH`/`Media player` on `A10 Overlap` | `[x]` |
| `P2-F8` | P1 | Labeled `Preview` on `A04` section bar, centered `48×48dp` `×` clear button in `Control / Search input`, IME-docked `A04 Search` footer + `SELECTED · 2` | `[x]` |
| `P2-F9` | P2 | Distinct Control icons (`layout-grid`, `sun`, `volume-2`, `music`) & flat hairline rows on `A03 Select Controls` | `[x]` |
| `P2-F10` | P2 | Labeled Control regions, dimmed outer-area mask, and responsive modal height on `O09 Control area preview` | `[x]` |
| `P2-F11` | P2 | One UI 8.5-accurate `A01` guidance (`"Choose screenshot"`, single full-opacity warm loading, warm Gallery retry) and glossary-aligned `A03`/`A04` copy | `[x]` |
| `P2-F12` | P2 | Inline `1–8` grid bounds caption, bold `ActionSize` stepper values, and gap-aligned preview dots on `A05 Set snapping grid` | `[x]` |
| `P2-F13` | P2 | Add 3rd Button box (`Mobile Data`) on both `A11` Review screens to match `"4 Controls · 3 Buttons"` banner | `[x]` |
| `P2-F14` | P2 | Add `lucide:grip-vertical` drag handles on `Chip / Numbered button` + `"Drag chips to reorder · tap × to remove"` caption | `[x]` |
| `P2-F15` | P2 | Compact-height canvas ergonomics (`A10 Overlap` `156×338`, `A04` 4-row above-the-fold catalog) & scrollable `Content` slot spec on `O03`–`O06`/`O10` | `[x]` |
| `P2-F16` | P3 | Restore `Android system icons` across all 22 frames, bind `Android clock`/`Help`/`Placeholder`/keyboard text tokens, unify `700` titles, normalize `p=18→16` | `[x]` |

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
