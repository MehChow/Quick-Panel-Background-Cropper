# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

- **Returning Good Lock enthusiasts:** Samsung Galaxy (S / A / Z series) users who already use Good Lock QuickStar and swap Quick Panel wallpapers often. They want fast re-entry through saved calibrations, accurate alignment, and predictable export order.
- **First-time QuickStar customizers:** Samsung users trying Quick Panel background customization for the first time who are unfamiliar with QuickStar's square-crop behavior and multi-panel setup. They need clear step-by-step guidance, visual examples, and reassuring error recovery.

## Product Purpose

Quick Panel Background Cropper (QPBC) turns a single chosen image locally on-device into an ordered set of `1024×1024` PNG backgrounds for Samsung Good Lock QuickStar, aligned so the exported panels form one continuous background across the user's Quick Panel layout.

Success means a user can calibrate their Quick Panel layout once (or reuse a saved calibration), adjust image placement and optional Button identifiers in one shared live preview, export ordered PNGs reliably without partial results, and apply them smoothly in Good Lock QuickStar.

## Positioning

Unlike generic photo croppers or manual image editors that force users to measure and cut each QuickStar tile by hand, QPBC calibrates directly against the user's own expanded Quick Panel screenshot and uses one shared working-image coordinate system, centered-square QuickStar crop geometry, optional Button identifier compositing, and Good Lock-ordered export naming.

## Operating Context

- **Target devices & OS:** Released Android app (`com.meh_chow.quickpanelbackgroundcropper`) built for Samsung phones running Android 16+ / One UI 8.5+ (mainly Galaxy S, A, and Z series) in portrait orientation.
- **Companion workflow:** Users capture a fully expanded Quick Panel screenshot to calibrate, pick and position one wallpaper locally offline, export PNGs to `Quick Panel Exports` in the device gallery, and open Good Lock (or apply the numbered exports manually when Good Lock is unavailable in their region).
- **Explicitly out of scope:** DeX and external displays, older or other One UI versions, automatic enumeration of system Quick Settings Buttons (restricted by Android), multiple saved layout profiles per target, Galaxy Z Fold/Flip multi-posture layouts, and the deferred My Icons proposal.

## Capabilities and Constraints

- **Three independent targets** (the retired `/calibration` link returns to the carousel)
  - **Controls only** (default preselection): any selected subset of `Button box`, `Media player`, `Brightness`, and `Volume`.
  - **Buttons only:** one or more manually chosen built-in (32 labels) or custom Buttons (with preset or 28 generic icons).
  - **Controls + Buttons** (unified naming): requires at least one Control and one Button sharing one calibrated outer area, grid, coordinate system, and image transform.
  - Each target persists calibration independently. The [first upgrade from 1.x](docs/adr/0002-qpbc-2-upgrade-notice.md) automatically clears old QPBC layouts, custom Buttons and settings. The current **What’s new** explains the change. Later updates preserve 2.x data and all Gallery files stay intact.
  - Number six consecutive calibration steps for either single-family target and seven for Controls + Buttons. The numbered design examples below use Controls + Buttons.
  - The [shared calibration header](design/ui-revamp-progress.md#calibration-target) keeps the chosen target above the step count from screenshot import through review.
    The [Back arrow](design/ui-revamp-progress.md#calibration-navigation) stays visible from import through layout review.
  - Re-import keeps the previous screenshot and crop through cancellation or failure. Footer Back revisits steps. After confirming the outer area, the Back arrow and Android Back offer Stay or Leave calibration. Leaving preserves the target’s saved layout.
  - **Select Controls** is step 3 for Controls only and Controls + Buttons. Keep at least one switch on. Each target remembers its own rectangles, including those switched off.
  - **Peek** on Select Controls opens the [S7 preview](design/ui-revamp-progress.md#outer-area-preview) over the unchanged S6 layout. The preview shows only the green outline and the area inside it. Tap anywhere or press Android Back to keep the current selection. Individual Control positions are determined during alignment.
  - [Select Buttons](design/ui-revamp-progress.md#button-selection) places **Peek** next to search. Chips follow selection order, which determines export order. Drag reordering is unavailable.
  - [Set snapping grid](design/ui-revamp-progress.md#snapping-grid) in both themes shows 4 columns and 8 rows over the same crop as Peek. Help uses numbered examples to count spaces across and down (1 - 8 each). Each count has separate − and + controls above Back and Next.
  - [Step 6](design/ui-revamp-progress.md#panel-alignment) keeps confirmed panels visible in orange while the current panel is adjusted. Outer edges snap directly to the green boundary. The count sits below the crop. A three-stop slider sets snap strength. The example uses four Controls and five standalone Buttons, including Shazam as a custom label.
    Only the active panel accepts drags. Back lets the user adjust an earlier panel.
  - [Step 7](design/ui-revamp-progress.md#layout-review) keeps the alignment crop and shows all nine panels in orange for review.
    Help shows how to check that grid dots are fully visible and centered between orange panel boxes.
- **Layout** across both themes follows [vertical centering](docs/styling.md#shared-layout). Center content in the space between fixed elements and allow scrolling when it no longer fits.
- **Calibration rules:** Required per-target snapping grid (`1–8` columns/rows), guided Control alignment order (`Button box`, `Brightness`, `Volume`, `Media player`), selection-order Buttons, bounds and overlap validation (Next reports overlap with earlier panels below the title without resizing the preview, moving or resizing clears that warning, and Save checks all selected panels), global `Low` / `Balanced` / `Strong` snap strength (no snapping Off mode), haptics, and atomic gesture commits before advancing steps.
- **Image composition & export:** Local-only processing. Imported images above a `2048px` long edge are silently optimized into the **working image**, which defines the shared coordinate system for preview and export. A `1080px` **preview proxy** may accelerate display but is never used for export. Exports produce `1024×1024` PNGs from centered square source areas sequentially while F5 counts completed images under **Creating images**. The bar stays full during Gallery writes. Controls and Back remain locked until the fill finishes and every write succeeds. Capture completes before any Gallery writes begin; distinct error dialogs separate capture failures (F6, zero saved), Gallery permission denial, pre-write Gallery failures, and possible partial Gallery saves after at least one write (F7), retaining edits, cleaning only owned temporary files, and allowing retry. Outputs are ordered as enabled Controls in Good Lock order followed by Buttons in selection order. Preserve URI-based cache ownership.
- **Button identifiers & appearance:** Buttons-only and Controls + Buttons share `Both` / `Icon` / `None` visibility, positioning, glyph color/brightness, identifier intensity, and `Light` / `Dark` neutral background theme. Appearance edits are transactional (`Confirm` persists; `Cancel`, backdrop dismissal, and Android Back discard). Button image intensity defaults to `60%` and persists separately for Buttons-only vs. Controls + Buttons.
- **Localization:** English (`en`), Traditional Chinese (`zh-TW`), and Spanish (`es`) copy must stay synchronized. Language resolves from the device locale with English fallback (no in-app switcher).
- **Dialogs** show the title beside the icon. Long titles wrap within the header, leaving the full width below for details and actions.
- **In-app updates:** The Play in-app update downloading state intentionally omits a dismiss button because Play restarts the app automatically on download completion; copy instructs users to keep the app open. In the UI revamp, when a release announcement (`What's new`) is queued for the newly installed version, `Update complete` is suppressed so users see one launch dialog instead of two sequential confirmations (`Update complete` remains as the warm fallback when no release notes exist).
- **Appearance in 2.0.** The app follows the device's light or dark setting automatically. Identifier presets and exported artwork are independent of the app palette.
- **Target selection in 2.0.** T1–T3 use `Continue` with a `Saved layout` or `Needs setup` cue. Continue opens Choose background for a saved target or Import screenshot otherwise. The looping cards illustrate panel types and slide into focus when you tap a side card, swipe or use an arrow. Only a successful export changes the next preselection. The `Which target should I choose?` Help sheet (T4) summarizes the three targets, recommends Controls only and explains independent layouts.
- **Bottom sheets.** Got it slides help down over the current screen. The icon picker and Position editor use the same slide-down dismissal on buttons, scrim tap and Back, and only accept drag-to-close on their top drag handle and header so scrolling icons or dragging sliders never pulls the sheet down.
- **Terminology:** Follow `GLOSSARY.md` consistently — distinguish `Panel`, `Control`, `Button`, `Button box`, `Identifier`, `Controls + Buttons` (never "Combined mode" or "Buttons + Controls"), `Working image`, and `Preview proxy`.

A saved layout opens **Choose background**. **Choose image** starts local
preparation. The inline recalibration link returns to screenshot import for
the same target. A cancelled or failed replacement preserves the previous
photo, framing and Button settings. **Keep current** resumes editing and
**Try another** opens the picker again. Placement Help shows why QuickStar
needs image coverage beyond a wide panel’s visible center.

The [Customize 3 design](design/ui-revamp-progress.md#customize-3) keeps
the preview and export action fixed across tabs. The Identifiers tab
uses the same symbol as the selected choice under Show on Buttons so
users can see their setting while framing the photo. The theme highlight outlines
the selected choice. The outlined Position and Appearance rows each open
a separate sheet. In both themes, both sheets give Cancel and Confirm equal
width. Two text-only buttons for Change photo
and Reset fit sit directly above the primary Export PNGs button.
Wide Buttons can group the icon
and label or place them at opposite edges with adjustable padding. The
Appearance sheet lets users set the icon color with a wheel, editable HEX
field and brightness slider in **Quick**. The same field stays in place in
**Parts**, where users can inspect outlined color swatches and adjust color
and checkerboard-backed opacity separately for each part
(with hidden-part guidance at 0%). When the visible neutral colors differ from both
presets, Quick shows **Custom in Parts** and leaves both cards unselected.
Different opacities show individual percentages and **Match opacity**.
The slider starts at Icon. Back preserves the individual values until the
first adjustment, then Undo restores those values while keeping color edits. Restore defaults directly resets the current page’s settings in
the draft (all visible parts in Quick, or the selected part in Parts) with
in-place Undo before confirming. The fixed preview fits multi-row Buttons above the dots.
One style applies across Buttons. Icons and labels scale with the
grid cell across wide, tall and square Buttons. Long labels fit on one line.

The [panel illustrations](design/ui-revamp-progress.md#panel-grid) use
square cells. Both galleries’ illustrations use flat, shadow-free panel text.
Brightness, Volume and Media player share a 4×1 pill shape.
The 4×2 Button box shows eight circles in two evenly spaced rows. In the
target carousel, its corners scale with the cells on both center and side cards.
Both themes use the same sea photo to show which panels each target includes.

## Brand Commitments

- **Name:** Quick Panel Background Cropper (QPBC).
- **Voice and tone:** Warm and encouraging — a friendly coaching tone throughout calibration, customization, and export, paired with clear plain-language instructions and reassuring recovery on errors.
- **Design authority.** The [OpenPencil file](design/openpencil/qpbc-ui-revamp.fig) pairs Dark theme with [Caramel cream](design/ui-revamp-progress.md#light-theme). Both contain 89 screens with the three-target carousel and the same Customize 3 editor. Each gallery has its own Foundation and Components pages. Keep Legacy UI read-only.
- **Brand assets:** App icon and monochrome themed icon at `assets/images/appicon.png` and `assets/images/appicon_themed.png`.

## Evidence on Hand

- Product behavior, architecture, and glossary: `docs/product-behavior.md`, `docs/architecture.md`, `GLOSSARY.md`, `docs/task-map.md`.
- UI revamp design file, progress tracker, and workflow: `design/openpencil/qpbc-ui-revamp.fig`, `design/ui-revamp-progress.md`, `docs/ui-revamp-workflow.md`.
- Localized release notes and guidelines: `docs/release-announcement-guideline.md`, `docs/release-notes/`.
- **Do not fabricate:** User testimonials, Play Store ratings or download counts, cloud backup/sync, or automatic detection of the device's Quick Settings Buttons.

## Product Principles

- **Calibrate once, reuse effortlessly:** Let returning users jump straight to picking a wallpaper via saved per-target layouts while guiding first-timers smoothly through initial setup.
- **What you preview is what exports:** Share one working-image coordinate space, transform, and identifier treatment across preview and export so saved PNGs match what the user framed.
- **Coach through precision, forgive mistakes:** Break calibration into manageable steps with visual guidance, snapping, and clear panel-named recovery rather than cryptic rejections.
- **Local, safe, and transactional:** Keep processing on-device, preserve user calibrations and caches safely across updates, and prevent partial exports or accidental unconfirmed appearance edits.
- **Faithful to real One UI QuickStar usage:** Align every output format, ordering, and handoff with Samsung Android 16+ / One UI 8.5+ workflows across `en`, `zh-TW`, and `es`.

## Accessibility & Inclusion

- **Touch targets & legibility:** Minimum `48×48dp` touch targets with adequate spacing, contrast-safe surfaces, and resilient layouts on short portrait phones and Android system `font_scale=1.3` (`sp` text scaling).
- **Motion sensitivity:** Honor Android Reduce Motion / Remove animations (e.g., disable pulsing/waving helper icon cues and decorative motion when reduced motion is enabled).
- **Non-color cues:** Always pair status and calibration error colors (overlap, out-of-bounds) with icons, dashed outlines, and panel-named messages rather than color alone.
- **Language inclusion:** Full parity across English (`en`), Traditional Chinese (`zh-TW`), and Spanish (`es`), designing layouts to absorb Spanish text expansion and Traditional Chinese wrapping.
- **Explicit scope boundary:** TalkBack / screen-reader labeling is intentionally deprioritized for QPBC because the core workflow is visual wallpaper alignment for Quick Panel themes.
