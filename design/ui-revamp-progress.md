# QPBC UI Revamp Progress

**Current focus · [Phase 6](#phase-6--layout-and-motion)** — refine layout,
animations, and transitions on `uiux/refine`. Both `ui/revamp` (all 23
implementation tickets) and `arch/revamp` (all 8 architecture cleanup tickets)
are complete and merged to `dev`; production promotion remains a separate
decision.

**Living 2.0 UI source of truth.** Use
[qpbc-ui-revamp.fig](openpencil/qpbc-ui-revamp.fig) via OpenPencil MCP
([stateless lookup and sync guide](../docs/ui-revamp-workflow.md)). Both
`Dark theme` and `Light theme` hold mirrored 390 × 844 English screens plus
matching `Foundation` and `Components` pages. Always get explicit user
confirmation on UI changes before updating `.fig` (keep `Legacy UI · Screenshots
& flows` read-only). Historical Phase 0–4 design logs and closed critique
trackers live in Git history.

## Product & UX Decisions Locked

- **Vertical centering:** Center each content group in available height with
  anchored headers/footers and scroll fallback on overflow
  ([shared layout](../docs/styling.md#shared-layout)).
- **Targets:** `Controls only` (default preselection), `Buttons only`, and
  `Controls + Buttons` (unified naming; legacy Default retired). Single-family
  targets use 6 steps; Combined uses 7.
- **Mode selection carousel:** One-at-a-time looping carousel with side peeks,
  page dots, and `48 × 48 dp` chevrons is final (do not convert to list/grid).
- **Play update dialogs:** `Downloading` intentionally omits a dismiss button
  because Play restarts the app on completion. When an update finishes and a
  `Release announcement` exists for the new version, suppress `Update complete`
  so users see one launch dialog (`What's new`) instead of two sequential gates.
- **Appearance Restore defaults:** Directly restores visible parts in Quick (or
  the selected part in Parts) with inline `Undo` in place (no E3/E3b review
  step) and saves only on `Confirm`.
- **Non-negotiable contracts:** Independent per-target calibration, required
  `1–8` grid, bounds/overlap validation, snapping & haptics, atomic gesture
  commits, shared working-image transform, `1024 × 1024` PNGs in Good Lock
  order, transactional appearance editing, and synchronized `en`/`zh-TW`/`es`
  copy ([product-behavior.md](../docs/product-behavior.md)).

## Phase 5 — Implementation & Device QA (Post-Design)

[2.0.0 spec](../.scratch/qpbc-2-0-0/spec.md) · [Tickets](../.scratch/qpbc-2-0-0/README.md#ticket-sequence) · [Frame register](../.scratch/qpbc-2-0-0/coverage.md)

- [x] **01–05** — 1.7.5 baseline, Expo SDK 58 runtime, theme tokens, and [shared 2.0 UI library](../docs/styling.md#shared-20-ui-library-srccomponentsui-and-component-gallery).
- [x] **06–08** — [1.x→2.x reset consent](../docs/adr/0001-qpbc-2-reset.md), single launch announcement, direct target selection, and legacy Default redirect.
- [x] **09–13** — Calibration setup, outer crop, Control/Button selection, `1–8` grid, alignment, overlap/bounds repair, and review.
- [x] **14–20** — Customize tabs, Position & per-part Appearance sheets, sequential export, failure recovery, and Result screen.
- [x] **21–22** — Retired AniUI, Gorhom, and Default; verified [device journeys](../docs/screenshot-reference.md) and [Play Internal builds](../docs/dev-release-flow.md#play-internal-verification).
- [x] **23** — Active-panel gesture drafts and [calibration profile](../.scratch/qpbc-2-0-0/calibration-profile.md) (after Internal build `30000054`).
- [x] **24–31 (`arch/revamp`)** — Hardened capture seam and CI, dev-route isolation, feature boundaries, domain-scoped storage, unified calibration draft/controller, and pure appearance-draft transitions ([plan](../.scratch/architecture-cleanup/README.md#ticket-sequence)); both `ui/revamp` and `arch/revamp` merged to `dev`.

## Phase 6 — Layout and motion

Use the [refinement workflow](../docs/ui-revamp-workflow.md#refining-the-app)
and `.agents/skills/verify-qpbc/SKILL.md` for each reported issue:

- **Layout:** Reproduce at the failing width, language, and input state; verify wrapping, alignment, scrolling, safe areas, and reachable actions against `qpbc-ui-revamp.fig`.
- **Motion:** Identify the trigger and resting states; test entry, exit, interruption, Android Back, and reduced motion on device while preserving gesture commits, drafts, and export readiness.

Record affected frames, reproduction steps, fix, checks, and remaining gaps with each finding. Keep [release acceptance](../docs/production-manual-test-checklist.md) tied to the exact candidate.

### Button selection spacing, chip tray, empty state, and keyboard

Selected chips previously stacked 8 dp `rowGap` onto a 48 dp touch wrapper
around each 32 dp pill, creating 24 dp vertical gaps and clipping row 3 cleanly
at an exact 2-row cap with no overflow cue. Step 4 also showed the red
empty-selection error on first arrival alongside the neutral guidance card, and
adding a custom Button reopened the soft keyboard when Q5 dismissed because
search kept native focus.

`SelectedButtonChip` now wraps the 32 dp pill tightly with non-overlapping
4 dp `hitSlop` (`40 dp` vertical reach), and `SelectedButtonChips` frames
selected chips in a recessed `colors.surface` tray with `8 dp` horizontal and
vertical gaps. Up to two rows (`92 dp`) hug cleanly without extra chrome;
exceeding two rows while the keyboard is closed caps the viewport at `106 dp`
(2.5 rows so row 3 visibly peeks into a bottom `ScrollFadeOverlay`, with a top
fade when scrolled), shows a compact localized `Selected {{count}}` header and
scroll cue, and auto-scrolls to the newest chip on add. First landing with zero
Buttons shows only the neutral guidance card while **Next** stays disabled;
after selecting and clearing all Buttons (or clearing pre-selected Buttons),
the inline error replaces the guidance in the top slot above the catalog and
hides while searching, resetting if leaving Step 4 with zero Buttons. Tapping
**Add “…”** blurs search and dismisses the keyboard before opening Q5 so the
keyboard stays closed on both confirm and cancel. Updated `Q1`, `Q1b`, `Q2`,
`Q3`, `Q4`, and `Q5` across both Dark and Light themes in `qpbc-ui-revamp.fig`
and inspected the exported frames.

On QPBC Dev in Dark, validated and inspected Step 4 states across `en`,
`zh-TW`, and `es` (including the 2-row compact tray in `zh-TW` and the 3-row
overflowing tray with `Selected 5`, scroll cue, and peeking row in `en`). Fresh
and saved Buttons journeys passed in English, verifying initial empty guidance,
select-then-clear error replacement, chip selection and overflow tray, and
keyboard dismissal across Q5 cancel and confirm. Host tests and `npm run verify`
cover both themes, all three languages, narrow/wide viewports, tray spacing and
overflow cues, deferred error transitions, and keyboard dismissal. Light theme,
alternate widths, and the other navigation mode remain unverified on device.

### Progress bars

Calibration previously jumped between steps. F5 restarted its counter during
Gallery writes. Both bars now ease out over 250 ms from the current fill.
Next and footer Back move the calibration bar only when the step changes.
F5 counts created images once and holds the full count while saving. Result
waits for both the final fill and successful writes. Reduced motion updates
immediately. The resting frames in both OpenPencil themes are unchanged.

On QPBC Dev in Dark, recorded Grid → Alignment → Grid and a nine-image
export. The fill moved in both directions during calibration and reached
100% once before Result. Inspected and validated nine Grid and F5 captures
across all targets and languages. Fresh and saved journeys passed for Controls
in Spanish, Buttons in Traditional Chinese and Controls + Buttons in English.
Host tests cover both themes, 320/390/600 dp
widths, rapid reversals, reduced motion, both completion orders, retries and
unmount. Light, reduced motion, alternate widths and the other navigation
mode remain unverified on device. Gallery writes were simulated.

### Bottom sheet dismissal

Pressing **Got it** in T4 used to remove the sheet immediately. Android now
slides the sheet and footer down together before calling the selected action.
This also covers S5, Q7, R4, R7 and A8 help, Q5 **Add**, and Position
**Confirm** and **Cancel**. The resting frames in both themes are unchanged.

Compared before and after recordings of T4 in Dark, Traditional Chinese.
Checked repeated taps, reopening, swipe, backdrop and Android Back on QPBC Dev.
Fresh and saved Buttons journeys passed in English, including icon selection
and Position draft checks on the fresh path. Validated and inspected Spanish
`mode-help`, `buttons-icon-preset` and `buttons-position-both-apart` in Dark.
Host tests cover competing actions during dismissal, reopening, failed native
requests, both themes, all three languages and 320/390/600 dp widths.
Light, reduced motion, alternate widths and the other navigation mode still
need device checks.

### Mode selection motion

Swiping T1–T3 used to move the row at most 64 dp, replace the center card
and slide the row back. The three cards now follow the drag, scaling and
brightening toward the center. A short drag returns to the same choice.
Arrows and side card taps use the same easing. The title, status and dot update together on
settle. Both themes retain their OpenPencil resting frames and T4 mini cards.

Compared QPBC Dev recordings before and after in Dark. Checked short drags,
looping, rapid arrows, reversals and Android Back. Validated and inspected
`target-controls-saved`, `target-loop` and `mode-help` in all three languages.
Host tests cover interruption, Continue during a slide, reduced motion,
both themes and 320/390/600 dp widths. Light, reduced motion, other widths
and the alternate navigation mode still need device checks.

### Tap to select a mode

In T1–T3, tap either side card to bring it to the center. Each tap follows
the card under the finger at touch-down. Tapping the outgoing card reverses
the slide. Tapping the current destination leaves it alone. Only Continue
advances. Swiping can start on any card. T4 and both galleries are unchanged.

Checked side taps, looping and center taps on QPBC Dev in Dark in all three
languages. In English, reviewed a recording of rapid taps and reversals,
tested a swipe and a short drag from a side card, and checked Android Back
mid-slide from the landing flow. Host tests cover both themes, 320/390/600 dp,
reduced motion and Continue mid-slide. Light, reduced motion, other widths
and the alternate navigation mode remain unverified on the phone.

### Shared dialog headers

L2 and X2 previously placed the title below a 44 dp icon box. All four
`Surface / Dialog` tones now center a 20 dp icon beside the title without
a separate background or border.
Checked 10 instances per theme in OpenPencil, including the L2 badge and
wrapped X2 title. QPBC Dev Dark captures covered announcement, progress,
success, storage recovery and Good Lock fallback in all three languages,
plus the English update offer and error. Light and alternate viewport
sizes remain unverified on device.

### First launch after 1.x

[ADR-0002](../docs/adr/0002-qpbc-2-upgrade-notice.md) supersedes the original
reset choice. A clean 2.0 install and a direct upgrade now share one L2 dialog
with three highlights, the 1.x note and **Got it**. O16 is storage recovery
only. Both L2 frames were updated and checked in Dark and Light. Host tests
cover storage interruption, relaunch, replacement highlights and localized
dismissal. QPBC Dev captures of `home-announcement` and `home-storage-error`
passed in Dark for all three languages. Light device captures and a real Play
upgrade remain separate checks.

## OpenPencil section index

Use these anchors to jump directly to the authoritative frames in `qpbc-ui-revamp.fig` (both `Dark theme` and `Light theme`):

### Light theme
Palette `QPBC · Caramel cream` (`Foundation · Light` + `Components · Light`); keep photos, crops, and identifier settings palette-independent.

### Panel grid
`Components · Dark` / `Components · Light` → `Quick Panel card and target examples` (`40 px` reference cells; `Quick Panel card` master drives `T1`–`T4`).

### Calibration navigation
`Normal Flow / 3. Calibration` — all steps use `Navigation / Calibration header` with Back arrow and optional Help; footer Back returns to the previous step.

### Calibration target
`Normal Flow / 2. Choose target` (`T1`–`T4`) and the `Target` property of `Navigation / Calibration header` across Steps 1–7.

### Outer area tutorial
`Normal Flow / 3. Calibration / Step 2 · Confirm outer area` (`S4`–`S5`, "Get the best crop" sheet).

### Outer area preview
`Normal Flow / 3. Calibration / Step 3 · Select Controls` (`S6`–`S7`, Peek modal cropped to confirmed outer bounds).

### Button selection
`Normal Flow / 3. Calibration / Step 4 · Select Buttons` (`Q1`–`Q5`, including `Q1b` custom chip and `Q5` icon picker) & `Error UIs / 3. Calibration · Errors`.

### Snapping grid
`Normal Flow / 3. Calibration / Step 5 · Set snapping grid` (`Q6`–`Q7`, `1–8` steppers and grid guide sheet).

### Panel alignment
`Normal Flow / 3. Calibration / Step 6 · Align panels` (`R1`, `R1b`, `R2`, `R4`, `R8`) & `Error UIs / 3. Calibration · Errors` (`R3` overlap).

### Layout review
`Normal Flow / 3. Calibration / Step 7 · Review layout` (`R5`, `R7`) & `Error UIs / 3. Calibration · Errors` (`R6` bounds repair).

### Customize 3
`Normal Flow / 4. Customization` (`Shared · Choose background` `P1`/`F1`/`F2`, `Mode 1–3` `A1`–`G7`), `Error UIs / 4. Customization · Errors`, and `5. Export & Result` (`F5`–`F7`, `X1`–`X2`).
