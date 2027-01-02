# Screen inventory and 2.0 comparison

The first column is the **1.7.5 capture group** used by the [screenshot audit](../screenshots/runner/inventory.cjs). The last column identifies the closest state in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig). For example, legacy A01 is screenshot import, while A1 in the new gallery is the combined image editor. Preserve these separate namespaces when updating the [scenario inventory](../screenshots/inventory.ts).

The legacy gallery contains 243 captures including repeated paths. The 90 frames per theme group many of these cases together. A shared visual does not remove the other targets or the need to test loading, exit, recovery and hardware Back. Keep all captures read-only.

| Legacy ID | Released screen or overlay | 2.0 reference and behavior to check |
| --- | --- | --- |
| S01 | Home | L1 · Start customizing with top-right Settings button |
| S02 | Mode selection | T1–T3 · Fresh cards and the settled state after a looping swipe (target-loop). Check side card taps and reversals interactively. |
| S03 | Advanced target selection | T1–T3 · Saved variants of the same carousel, with direct Continue to P1 |
| S04 | Developer update preview | L3–L6 · Keep test controls outside the public flow |
| S05 | Settings | L7 · Theme (System / Light / Dark), native-script Language list, and App Version |
| D01 | Default screenshot import | Historical only. Shared picker errors still apply to S1–S3 |
| D02 | Default preset rectangle | Historical only. No automatic conversion to Controls only |
| A01 | Screenshot import | S1–S3 · Choose from album, prepare, retry |
| A02 | Outer area | S4 · Re-import, adjust and validate |
| A03 | Control selection | S6 · Four switches, partial and empty states, Next requires one Control |
| A04 | Button selection | Q1, Q1b, Q2–Q4 · Preserve selection order, search, empty and duplicate states |
| A05 | Snapping grid | Q6 · Two independent steppers from 1 to 8 |
| A06 | Button box alignment | R1 · First enabled Control in the example |
| A07 | Brightness alignment | R1b · Previous panel stays fixed |
| A08 | Volume alignment | R1 pattern · Use actual panel and counter |
| A09 | Media player alignment | R1 pattern · Last Control when all enabled |
| A10 | Button alignment | R2–R3 · Default Wi-Fi stays neutral. On Next, conflicts replace the instruction under the title |
| A11 | Review and save | R5–R6 · All selected panels, bounds repair and confirmation |
| C01 | Choose background | P1, F1–F2 · Choose image, prepare photo and preview, or recalibrate the current target |
| C02 | Photo placement | A1–A3, F3–F4 · Change photo, Reset fit, Keep current and Try another |
| C03 | Button image intensity | A3–A4 · 60% initially, stored separately for each Button target |
| C04 | Identifier content | A5–A7, B1, C3–C5, C7 · Both, Icon, None and span rules |
| C05 | Horizontal position | B2–B7, C1–C3, G7 · Together and Apart have separate values |
| C06 | Vertical position | C1–C3, C6, G7 · Preserve the other axis |
| R01 | Export success | X1 · Ordered tiles, final row, Back home |
| R02 | Good Lock launch | X1 · Prevent duplicate opens and preserve Result on return |
| O01 | Release announcement | L2 · Current highlights, applicable 1.x note and one Got it action |
| O02 | Mode help | T4 · mode-help uses the saved Controls backdrop. Got it slides the sheet down over the invoking target |
| O03 | Outer area help | S5 · Compare a correct crop and clipped edges |
| O04 | Grid help | Q7 · Count across and down |
| O05 | Alignment help | R4 · Preserve the active panel |
| O06 | Review help | R7 · Return to unchanged review |
| O07 | Image placement help | A8 · Show a square crop using the current transform |
| O08 | Enlarged tutorial example | Historical only. S5, R4 and R7 show paired inline diagrams |
| O09 | Area preview | S7 · Peek at S4 from either selection family, tap anywhere or Back to dismiss |
| O10 | Custom icon dialog | Q5 · Preset and generic tabs in a sheet. Add closes the sheet before adding the selection once |
| O11 | Leave calibration | R8 · Stay preserves the draft. Leave calibration preserves the prior save |
| O12 | Identifier appearance | D1–D7c, E1–E2, E4–E5b, E7, G1–G6 · Quick and Parts share a draft with Match opacity and inline defaults Undo |
| O13 | Overall preview | E6 · Return to the same sample, tab and draft |
| O14 | Good Lock unavailable | X2 · Close, Galaxy Store or manual Gallery instructions |
| O15 | Play update dialogs | L3–L6 · Offer, progress, failure and completion fallback |
| O16 | Storage recovery | Try again / Exit for unreadable storage or failed cleanup (`StartupResetDialog`, [ADR-0002](adr/0002-qpbc-2-upgrade-notice.md), no frozen frame) |

## Additional states

The [screenshot runbook](screenshot-reference.md) also uses scenario groups without numbered IDs. Include these in the 2.0 review.

| Group | What to exercise |
| --- | --- |
| loading | Import and re-import, working image, preview proxy, replacement, F5 export and handoff |
| error | S3, Q3–Q4, R3, R6, E2, E4, F4, F6–F7 and X2, plus picker restart, access denial and stale work |
| panel | Low, Balanced and Strong snap thresholds for move and resize |
| disabled | Pending panel gesture, duplicate submit, invalid advance and busy actions |
| keyboard | Q2 search and E1–E2 HEX, including dismissal order |

Exercise automatic cleanup, interruption and clean install separately. Use `home-announcement` for L2 and `home-storage-error` for O16. F5 shows one creation count that stays full during saving. F6–F7 distinguish capture failure from potentially partial Gallery writes. D7b and D7c exercise two different Undo operations.

The five inspector routes in `src/app` redirect home when `__DEV__` is false.
[Production Metro](../metro.config.js) excludes their wrappers and `src/dev`.

| QPBC Dev route | Owner under `src/dev` | Coverage |
| --- | --- | --- |
| `/theme-reference` | `theme-reference/ThemeReferenceScreen.tsx` | Foundation tokens and typography |
| `/expo-ui-probe` | `expo-ui-probe/ExpoUiProbeScreen.tsx` | Android Expo UI controls |
| `/component-gallery` | `component-gallery/ComponentGalleryScreen.tsx` | Shared 2.0 primitives |
| `/reset-probe` | `reset-probe/ResetProbeScreen.tsx` | 1.x → 2.x reset diagnostics |
| `/update-dialog-preview` | `play-update-preview/PlayUpdatePreviewScreen.tsx` | S04, captured as `update-preview` |

The active runner audits 290 scenarios and covers en, zh and es in both schemes with six fresh and saved journeys. S5 replaces the four legacy outer zoom captures and the scrolled example state with paired inline diagrams, and R4/R7 replace the three remaining alignment/review zoom captures (`O08`) with paired inline vector diagrams. R8 uses the second alignment panel. D01, D02 and O08 remain historical references only. The only `/calibration` route is a redirect to `/select-mode`. The runner retains shared picker errors and Good Lock fallback under Controls only, and drops the two obsolete Default error injections.
