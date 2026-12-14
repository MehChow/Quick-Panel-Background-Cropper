# QPBC UI Revamp Progress

Tracking the full UI & UX revamp for Quick Panel Background Cropper in [qpbc-ui-revamp.fig](openpencil/qpbc-ui-revamp.fig) (`Page 1`), with `Legacy UI · Screenshots & flows` kept as a read-only behavior reference.

## Product & UX Decisions Locked

- **Target model:** Deprecating legacy **Default** mode in favor of the 3 explicit targets only: **Buttons only**, **Controls only** (default preselection), and **Controls + Buttons** (unified naming across UI, tokens, and docs).
- **Design system:** Consolidated onto **`QPBC Revamp`** and **`Quick Panel targets`** variable collections (legacy `Color` / `Type` / `Shape` collections removed). **Dark mode only** (no light mode or second theme variable mode). Dark charcoal-to-plum canvas (`#14141A` → `#251A31`), tonal plum surfaces, warm ivory primary CTA (`#F7F4F0` / `#2E1C45`), lavender highlight (`#D5BDF7`), interaction state tokens (`ActionPressed` `#E4DCEC`, `SurfacePressed` `#2C2539`, `ErrorSurfacePressed` `#45212E`, `Focus` → `Highlight` 2px ring offset 2px), and functional calibration geometry colors.
- **Calibration color semantics:** Active Control uses `#A879FF` (vivid saturated violet, clearly distinct from pastel lavender `Highlight` `#D5BDF7` while keeping ≥ 3:1 contrast against `Canvas` — 5.97:1). `Calibration / Overlap` is an alias of `Error` (`#F28B9A`) and always pairs color with a non-color cue: a `2px` dashed outline plus `lucide:alert-circle`.
- **Mode selection carousel (final):** The one-at-a-time looping carousel with side peeks, page dots, and `48×48dp` `lucide:chevron-left` / `lucide:chevron-right` previous/next controls is final (do not convert to a list or grid).
- **App update Downloading dialog (no dismiss button):** `App update · Downloading 50% (O15)` intentionally omits any dismiss button because Play in-app update restarts the app automatically when the download finishes (`usePlayUpdate.ts`), so allowing users to continue editing would cause an unexpected mid-edit restart. Copy explicitly instructs users to keep the app open.
- **UX upgrade direction (1A / 2A / 3A):**
  - **Entry & Mode:** Polish `Landing` + `Mode selection` (looping flat scale/opacity carousel, target subtitles, quiet Option A `Saved layout` / `Needs setup` cue, unified `Controls + Buttons` label, native Help bottom sheet).
  - **Calibration:** Full UX upgrade — compact step progress bar + dynamic step titles, `×` Close (exit flow) vs. footer `Back` (previous step), dual `48×48dp` `− / +` grid steppers (`1–8`), flat grouped Button catalog list with numbered selected chips, tappable panel progress strip during alignment, and native Bottom Sheets for tutorials & icon picker.
  - **Customize & Appearance:** 2-tab docked control tray (`Image` | `Identifiers`) with labeled segments, top-toolbar `Change photo`, native Bottom Sheet for `Label appearance` (`O12`) with labeled `Light / Dark` toggle and keyboard-safe preview, plus numbered (`01`, `02`, …) QuickStar export tiles.
- **Non-negotiable contracts preserved:** Independent per-target calibration, required `1–8` grid, bounds & overlap validation, snapping & haptics, atomic gesture commits, shared working-image coordinate system, `1024×1024` PNGs in Good Lock order, transactional appearance editing, and synchronized `en` / `zh-TW` / `es` copy (see [product-behavior.md](../docs/product-behavior.md)).

---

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

### Accepted Lint False Positives (`accessibility` preset on `Page 1`)

All 7 remaining findings are inside non-interactive decorative Quick Panel illustrations (0 errors on any real screen control or design system component):
- `Landing · Single preview / Customized Quick Panel`: `Control action background` (`912032460:1320`, `912032460:1341`, `34.5×34.5px`, `touch-target-size`) and `Media label` / `Media output` (`912032460:1360`, `912032460:1361`, `11.5px`, `min-text-size`).
- `QPBC revamp · Design system / Quick Panel card`: `Secondary control button` (`912032460:2443`, `912032460:2450`, `33×33px`, `touch-target-size`) and `Playback button` (`912032460:2573`, `33×33px`, `touch-target-size`).

---

## Phase 1 — Entry & Mode Selection (`01`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Landing · Single preview | `S01` (`01.01`) | `[x]` | Re-verified: `Action`, `Caption / Highlight`, and `Metadata / Build` instances; 0 hardcoded colors (`F8`) |
| Mode selection · Controls only (default / saved) | `S02`/`S03` (`01.01`–`01.02`) | `[x]` | Re-verified: 48dp toolbar & chevron controls, `Status / Calibration cue` + `Action` instances, rebalanced rhythm (`F2`) |
| Mode selection · Buttons only | `S02`/`S03` (`01.02`) | `[x]` | Re-verified: 48dp toolbar & chevron controls, `Status / Calibration cue` + `Action` instances, pixel-locked rhythm (`F2`) |
| Mode selection · Controls + Buttons | `S02`/`S03` (`01.02`) | `[x]` | Re-verified: 48dp toolbar & chevron controls, `Status / Calibration cue` + `Action` instances, pixel-locked rhythm (`F2`) |
| Mode help bottom sheet | `O02` (`01.02`) | `[x]` | Re-verified: 390px `Surface / Bottom sheet` instance, real dimmed Controls only carousel, mode-bound `Quick Panel card / Mini` row diagrams |
| Release announcement dialog | `O01` (`01.01`) | `[x]` | Re-verified: `Surface / Dialog` (`Tone=Highlight`, `v1.7.5` badge, `Icon / Sparkles`, changelog slot, `Action` CTA) + faithful dimmed Landing |
| App update dialogs (Available, Downloading 50%, Failed, Complete) | `O15` (`01.03`) | `[x]` | Re-verified: `Surface / Dialog` instances (`Highlight`/`Error`/`Success`), `Action / Footer pair` on Available/Failed, Downloading has updated copy & intentionally no dismiss button, Complete uses full app name |

---

## Phase 2 — Calibration Flow (`03`–`05`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Import expanded screenshot + failed/loading states | `A01` (`05.01`) | `[ ]` | Step progress header + `✓ / ✗` expanded screenshot visual |
| Confirm outer area + tutorial sheet | `A02`, `O03` (`05.01`) | `[ ]` | Green outer bounds + `Re-import` / `Next` footer |
| Select Controls + area preview | `A03`, `O09` (`05.02`) | `[ ]` | Flat grouped toggle rows (`Control / Toggle row`), eye preview overlay |
| Select Buttons + search & keyboard state | `A04` (`05.02`–`05.03`) | `[ ]` | Grouped hairline list, numbered selected chips (`F6`), duplicate/empty states |
| Choose Button icon sheet | `O10` (`05.03`) | `[ ]` | Native bottom sheet with `Preset` / `Generic` tabs (`48dp` cells) |
| Set snapping grid (`1–8`) + tutorial sheet | `A05`, `O04` (`05.04`) | `[ ]` | Dual `− / +` steppers for Columns & Rows (`F3`), Help in `Quiet toolbar` |
| Align Controls (guided order + tappable strip) | `A06`–`A09` (`05.05`) | `[ ]` | Progress header (`F1`), `×` Close vs. `Back` (`F5`), Snap strength control |
| Align Buttons (selection order) | `A10` (`05.06`) | `[ ]` | Active blue / completed orange boxes, overlap error state |
| Alignment help sheet | `O05` (`05.07`) | `[ ]` | Native sheet explaining snapping & overlap |
| Review layout & validation + tutorial sheet | `A11`, `O06` (`05.08`) | `[ ]` | All boxes summary + specific panel-named error notice (`F9`) |
| Leave calibration confirmation | `O11` (`05.04`) | `[ ]` | Triggered by top-left `×` Close or Android Back after outer step |

---

## Phase 3 — Customize & Identifier Appearance (`03`–`05`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Choose background / saved layout preview | `C01` (`05.09`) | `[ ]` | Layout preview + clear `Recalibrate` action |
| Customize · Image tab (pan/zoom, intensity) | `C02`–`C03` (`05.09`–`05.10`) | `[ ]` | Hero preview, 2-tab docked tray (`F4`), top-toolbar `Change photo` |
| Placement limits help sheet | `O07` (`05.09`) | `[ ]` | Native sheet explaining square crop movement limits |
| Customize · Identifiers tab (`Both` / `Icon` / `None`, pos.) | `C04`–`C06` (`05.10`) | `[ ]` | Labeled segmented control, position sliders, `Edit appearance →` row |
| Label appearance bottom sheet (Light/Dark, HEX, keyboard, focus) | `O12` (`05.11`–`05.12`) | `[ ]` | Native sheet (`F4`), labeled `Light / Dark`, keyboard-safe sticky preview, transactional Cancel/Confirm |
| Full layout preview overlay | `O13` (`05.11`) | `[ ]` | Inspect full draft across layout without committing |

---

## Phase 4 — Export & Results (`03`–`05`)

| Screen / Overlay | Legacy Ref | Status | Notes |
| --- | --- | :---: | --- |
| Exporting progress state | `05.13` | `[ ]` | Non-blocking busy state on primary CTA / canvas |
| Export result grid | `R01` (`05.13`) | `[ ]` | Numbered `01`, `02`, `03`… QuickStar tiles (`F7`), `Open Good Lock` + `Back home` |
| Export error & Good Lock unavailable dialog | `02.05`, `02.06` | `[ ]` | Clear recovery messaging & manual QuickStar fallback |

---

## Phase 5 — Implementation & Device QA (Post-Design)

- [ ] Update [product-behavior.md](../docs/product-behavior.md), [AGENTS.md](../AGENTS.md), and storage migration plan for Default mode deprecation
- [ ] Implement new `QPBC Revamp` theme tokens & reusable UI primitives in Expo 57 / Uniwind
- [ ] Migrate Entry, Calibration, Customize, and Export screens
- [ ] Synchronize English (`en`), Traditional Chinese (`zh-TW`), and Spanish (`es`) copy — **note (Phase 0/1 polish):** the updated English dialog strings (`App update · Complete`: `"Quick Panel Background Cropper has been updated."`, `App update · Downloading 50%`: `"Keep the app open. It restarts automatically when the download finishes."`) and any other English-only design copy must be synchronized across `en`, `zh-TW`, and `es` during implementation.
- [ ] Run `npm run verify` and manual acceptance on device (S25+, short-phone, `font_scale=1.3`, dark mode)

---

## Critique Findings Tracker (`F1`–`F9`)

| ID | Severity | Finding | Target Phase | Status |
| --- | :---: | --- | --- | :---: |
| `F1` | P1 | Calibration progress bar + dynamic step title | Phase 2 | `[ ]` |
| `F2` | P1 | Mode selection target subtitles + `Saved layout · ready` pill | Phase 1 | `[x]` |
| `F3` | P1 | Dual `− / +` grid steppers (`1–8`) + toolbar Help | Phase 2 | `[ ]` |
| `F4` | P1 | Customize 2-tab docked tray + native `Label appearance` bottom sheet | Phase 3 | `[ ]` |
| `F5` | P1 | Top-left `×` Close (exit flow) vs. footer `Back` (previous step) | Phase 2 | `[ ]` |
| `F6` | P2 | Flat grouped Button list, numbered chips, Bottom Sheet icon picker | Phase 2 | `[ ]` |
| `F7` | P2 | Numbered `01`, `02`, `03`… QuickStar export tiles | Phase 4 | `[ ]` |
| `F8` | P2 | Landing build metadata alignment + prune unused hidden layers | Phase 1 | `[x]` |
| `F9` | P2 | Specific panel-named Review out-of-bounds validation error | Phase 2 | `[ ]` |
