# Quick Panel Background Cropper 2.0.0

2.0.0 specification · [Kickoff and tickets](README.md) · [Visual comparison](comparison.md) · [Frame register](coverage.md)

## Problem Statement

A QuickStar user has to decide between Default and Advanced before choosing which panels to customize. The legacy interface obscures which layout is saved, places image and identifier controls together and gives little information while exporting. Recalibration is expensive. An upgrade that silently empties the user's layouts would remove the work needed to reuse them.

## Solution

Follow the phone's theme, explain the one-time reset before it happens and let the user choose one of three targets directly. Guide setup with a cropped screenshot and a progress counter. A saved layout goes straight to choosing a background. Keep one continuous image while the user adjusts Button identifiers, then show the numbered PNGs in QuickStar order.

## User Stories

1. As a returning user, I want to know what will be erased and be able to exit first, so that I control when I lose local work.
2. As a phone user, I want the interface to follow my device's appearance and language, so that I can read it without changing app settings.
3. As a new user, I want to compare three targets and see setup status, so that I can choose which panels receive the image.
4. As a repeat user, I want independent saved layouts and a recalibration link, so that I can reuse or replace one layout safely.
5. As a user calibrating a layout, I want to check the outer crop, select panels and order my Buttons, so that the guide matches my Quick Panel.
6. As a user aligning panels, I want an adjustable grid, snap feedback and specific fixes, so that I can correct mistakes without starting over.
7. As an editor, I want to move one photo and replace it safely, so that panel gaps line up and a failed import preserves my edits.
8. As a Button user, I want to control photo intensity, identifier content and placement, so that labels fit different tile shapes.
9. As a Button user, I want to preview color and opacity by part, undo changes and confirm or discard them, so that I can experiment safely.
10. As an exporter, I want accurate progress and distinct recovery for capture and Gallery failures, so that I know which files may already exist.
11. As a QuickStar user, I want ordered files and a manual fallback, so that I can apply the images even when Good Lock cannot open.
12. As a user updating through Play, I want the restart and release information explained once, so that I can return to editing without duplicate notices.

## Implementation Decisions

### Scope and authority

The [OpenPencil document](../../design/openpencil/qpbc-ui-revamp.fig) is frozen at `aa150e060532221832c90b17614891ab817c9860`. Use the paired English galleries for visible labels, layout and states, and the matching Foundation and Components for roles and variants. The [comparison](comparison.md) records the checksum and exceptions. Treat captions as QA scenarios. Reuse the routes for landing, selection, calibration, Customize and Result. Sheets, errors, progress and keyboard states belong to their workflow. Retain the existing product name, app identity and Android support scope.

**Agreed wording.** T1–T3 use **Continue** in both states, with **Saved layout** or **Needs setup** supplying context. Use **Which target should I choose?** (T4), **Choose from album** (S1/S3), **How to set the grid** (Q7) and **Leave calibration** (R8). P1 keeps **Choose image**. Translate meaning in English, Traditional Chinese and Spanish. Ignore hidden placeholder layers, illustrative 1.7.5 metadata, photo examples and numeric sample values when binding runtime data.

### First launch and updates

Use the [accepted reset decision](../../docs/adr/0001-qpbc-2-reset.md). Keep all 1.x values out of 2.x. A new versioned QPBC store is the recommended boundary. A small startup check runs before the Zustand singleton, Router entry effects, cache maintenance, help, announcement or update hosts can read or write the legacy store. A component rendered after eager store initialization is too late.

| Starting condition | Observable outcome |
| --- | --- |
| Valid 2.x store already initialized | Open it intact. Never re-run a first-upgrade clear against it. |
| Clean install, no prior QPBC records | Initialize empty 2.x state without showing the warning. |
| Legacy data present, including unrecognized keys or preferences only | Show the localized warning. Block normal navigation, background writes and competing dialogs. Exit, Back or process death before Continue leaves legacy data intact. |
| Continue | Disable duplicate taps, record consent in a restart-safe place outside the old store, clear only the old instance, verify completion and initialize fresh settings before allowing edits. |
| Interrupted or failed access | Resume authorized cleanup idempotently. A read error is not evidence of a fresh install. Keep editing blocked on failure, offer retry or exit. Never erase new data. |

No saved configuration survives the boundary. The user must recalibrate. Keep on-device photos and previously exported PNGs. A reset is irreversible once confirmed. Test first launch after a skipped 2.0.0 update, a restored legacy store and later 2.x upgrades. Keep 1.x compatibility code isolated until the old callers are removed. A new MMKV namespace alone would leave old records on disk.

**Draft warning copy for review**

| Locale | Title and message | Actions |
| --- | --- | --- |
| en | **Set up your layouts again?** Continuing will permanently remove all saved layouts, custom Buttons and app settings. You'll need to recalibrate. Your photos and exported PNGs will stay in Gallery. Exit to keep your data for now. | Continue / Exit |
| zh-TW | **要重新設定版面嗎？** 繼續後，所有已儲存的版面、自訂按鈕和應用程式設定都會永久刪除，你需要重新校正。相簿中的相片和已匯出的 PNG 圖片會保留。若想暫時保留資料，請選擇離開。 | 繼續 / 離開 |
| es | **¿Volver a configurar los diseños?** Si continúas, se borrarán para siempre los diseños guardados, los botones personalizados y los ajustes de la aplicación. Tendrás que volver a calibrar. Tus fotos y los PNG exportados seguirán en la Galería. Sal para conservar tus datos por ahora. | Continuar / Salir |

**Play note draft (en-US)**

> Upgrading from 1.x? When you select Continue in 2.0, your saved layouts, custom Buttons and app settings will be erased. You'll need to recalibrate. Your photos and exported PNGs will remain in Gallery. Version 2.0 follows your device theme and adds guided setup and new Button editing tools.

The warning precedes any launch notice. Show What's new once for the active announcement, suppress Update complete when it is queued and consume the pending update correctly. L6 needs positive evidence of a completed update. The first 2.0 launch has its own announcement, so it never relies on preserving old Play flags. Subsequent update offers, known or unknown progress, automatic restart, failure, retry and postponement still work. No dismiss action during an active download. A released 1.x binary cannot acquire revised in-app copy retroactively.

### Design system and platform

Target stable Expo SDK 58 on a rebuilt Android client. Remove AniUI completely by the end of the migration. Keep Uniwind for layout if it passes the SDK upgrade. Use Expo UI as the first choice for standard controls behind typed QPBC interfaces. The [kickoff guide](README.md) defines the checks before a component is adopted. Keep the existing gesture and image rendering pipeline, with shared domain rules for preview and capture. No competing component kit.

Read the system scheme at launch, on resume and during use. Use a deterministic light fallback when the OS reports no preference. No in-app override or stored theme. Keep device locale resolution and English fallback. Change the shell, native controls, splash, navigation, overlays and system bars together. Retain route, keyboard state where supported, drafts, selection, transform and export progress. The same source and settings must produce the same artwork across schemes.

### Navigation and calibration

| Target | Steps in order |
| --- | --- |
| Controls only | 1 Import → 2 Outer area → 3 Controls → 4 Grid → 5 Alignment → 6 Review |
| Buttons only | 1 Import → 2 Outer area → 3 Buttons → 4 Grid → 5 Alignment → 6 Review |
| Controls + Buttons | 1 Import → 2 Outer area → 3 Controls → 4 Buttons → 5 Grid → 6 Alignment → 7 Review |

- Preselect Controls only until a successful 2.x export, then the last successful target. The looping carousel has side previews, dots, previous/next arrows and Help. Each target's Continue checks its own saved layout. Exclude legacy Default from visible and deep-linked workflows. The old `/calibration` link redirects to `/select-mode`.
- Derive counter, progress, previous and next from the active sequence. Keep the target above the count and the panel count below the crop. Footer Back revisits a panel or step. Header and Android Back dismiss the top overlay first, then request exit with R8 where a guarded draft exists. Leaving recalibration preserves the previous saved layout until a valid review is confirmed.
- Keep screenshot coordinates authoritative. Reuse the exact confirmed crop for Peek, grid, alignment and review. Require at least one selected panel per included family. Keep disabled Control rectangles out of validation and export. Select Buttons by stable identity in selection order, including custom labels and icons.
- Require integer columns and rows from 1 to 8 per target. Preserve edge snapping, interior gaps, global Low/Balanced/Strong, haptics and atomic commits. An active gesture blocks advance. Reject stale callbacks. Check preceding panels on Next, then every selected rectangle for bounds and overlap on save. A repair goes to the named panel with the rest of the draft intact.
- On [Select Controls](issues/10-controls.md), keep the minimum-selection note in place when Next is disabled. Tap anywhere or use Android Back to close Peek without changing the switches.
- Guide Controls in Button box, Brightness, Volume, Media player order. Align Buttons after Controls in selection order. The guided and export orders differ.

### Customize and export

- Keep the 2048-edge working image, orientation and transparency handling, proxy readiness and URI ownership. Preview and export share one placement transform. Cancelled, failed or stale replacements retain the prior photo and edits. Reset fit changes placement only. [F4](issues/14-photo.md) offers Keep current to dismiss the error and Try another to open the picker.
- Controls only has image actions. Button targets add Image and Identifiers tabs with stable preview bounds and Export PNGs on both. Photo intensity starts at 78% and persists separately per Button target. Both, Icon and None, Position and Appearance are shared across them.
- Position is transactional. Wide single-row Buttons can use Together or Apart with Both. Retain Together position separately from safe symmetric Apart padding. Vertical position is independent. Icon keeps eligible axes, None hides both settings. Single cells center the icon and multi-row blocks use fixed corners. Treat the example 35% padding reset as provisional until measured with long labels on device.
- Quick and Parts share a draft. Start with Both, Together, centered axes, dark neutral circle and label, white icon and 70% opacity per part. Match opacity initially writes nothing. Its first change updates visible parts and enables Undo. Restore defaults applies immediately to the visible Quick parts or selected Parts item with inline Undo. Preserve hidden values. Never multiply by a second legacy opacity.
- Keep precise color, hue at zero brightness, HEX validation, focused sample and Full preview state. Invalid HEX or a missing preview blocks Confirm. Back closes keyboard or Full preview before cancelling the sheet. Dismissal discards edits. Only Confirm saves Position or Appearance. Use G1–G7 for returning **2.x** users.
- Capture one surface at a time from the working source, waiting for image and matching identifier measurements. Center a square of side `max(width, height)` on each rectangle, output 1024 × 1024 PNGs, and number continuously. Export enabled Button box, Media player, Brightness, Volume, then Buttons in selection order.
- Complete captures before writing to Gallery. Distinguish capture failure, denied access and a possibly partial save. Keep edits, clean only owned temporary files and allow retry. Successful writes alone open Result and remember the target. Preserve Result ownership, manual Good Lock application, Galaxy Store fallback and Back home.

## Testing Decisions

Test what the user can do, what survives reopening, and what pixels/files come out. Avoid coupling tests to the chosen native widget tree. Start with the [owner and test map](../../docs/task-map.md) and [testing guide](../../docs/testing.md).

| Boundary | Examples of existing evidence | Required new evidence |
| --- | --- | --- |
| Launch, persistence, routing | Storage, transitions, Play update, release announcement | No writes before consent, process interruption, exactly one reset, 2.x preservation, one launch notice, direct targets and safe Back |
| Calibration | Combined controller, gesture, snap axis, commit gate and atomic store | Six/seven steps, crop round trip, skip disabled, simultaneous release/Next, stale token and named repair |
| Image and editor | Import lifecycle, cache ownership, identifier layout, appearance dialog and picker | Replacements, span matrix, zero brightness, mixed opacity and Undo, cancellation, theme change mid-draft, saved 2.x state |
| Export | Surface readiness, sequential lifecycle, wrapper, export files and transform | First and repeated captures, late events, denied access, failure after one write, exact order and decoded pixel comparison across themes |
| Visual interaction | Locales, screen layout, help and screenshot journeys | All [paired states](coverage.md), live theme changes, long text, keyboard and Back, short and wide phones at regular text size |

Each UI ticket includes all three locales, both schemes, responsive behavior and affected documentation. Use focused tests per change and `npm run verify` for shared work. Rebuild for native changes. Run the [manual checks](../../docs/production-manual-test-checklist.md) with the 2.0 exceptions above. Use the [device capture runbook](../../docs/screenshot-reference.md) and complete a real Play upgrade and QuickStar comparison before release.

## Out of Scope

Editing the frozen artwork, carrying forward 1.x values, a theme or language switcher, more saved profiles, new target families, My Icons, automatic QuickStar application and speculative calibration rewrites. Publishing the 23 work items does not authorize production builds or Play uploads.

## Further Notes

A calibration profiling ticket follows correctness work. It is outside release scope unless a reproducible regression appears. Expo UI parity, Inter weights and CJK fallback, safe Apart padding and device performance remain implementation checks. The current test run is a 1.7.5 baseline only.
