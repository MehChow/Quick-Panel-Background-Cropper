# Testing

Use the installed package versions in package.json and package-lock.json.
The project uses Jest, jest-expo for SDK 58, React Native Testing Library,
and jest.setup.ts for shared native/environment mocks.

## Choose checks for the change

Start with the reported failure and the [owner’s tests](task-map.md).
Use the smallest check that reproduces it while iterating. Before handoff,
cover the affected states in Dark and Light, English, Traditional Chinese
and Spanish, at regular text size on short, normal and wide layouts.
Include both navigation modes, Back, keyboard and cancellation. Record
which checks ran on the host and which ran on the phone.

| Change | Evidence to collect |
| --- | --- |
| Spacing, wrapping or clipping on one screen | Run focused Jest tests. Compare [selected screenshot IDs](screenshot-reference.md#select-states-and-languages) with the same inputs before and after. Validate subsets with `--partial` and visually inspect them. |
| Animation, transition or interaction | Exercise the [real transition](ui-revamp-workflow.md#refining-the-app) on device. When routing, saved state or handoff changes, run fresh and saved journeys for each affected `--flow`. |
| Shared rendering, persistence, localization, broad cleanup or release-sensitive change | Run `npm run verify` and cover affected consumers and paths. Run `npm run screenshots:test` for screenshot coverage and harness changes. Rebuild for native changes. |
| Release candidate or explicit full regression | Follow the [acceptance checklist](production-manual-test-checklist.md) and ticket scope. Keep full frame coverage, all target journeys and real Play, Gallery and QuickStar checks separate from fixture results. |

Combine rows when a change crosses boundaries. Explicit ticket checks still apply. A full set of six journeys in all 12 combinations took [about 102 minutes](../.scratch/qpbc-2-0-0/testing-retro.md) on one phone. Keep that run for changes that need all paths. Use a [checkpoint](screenshot-reference.md#recover-a-run) after interruption only when inputs and device configuration still match.

## Routine checks

Run [sheet dismissal tests](../__tests__/bottom-sheet-dismissal.test.tsx)
for competing taps, native dismissal and reopening. On device, compare
**Got it** with a swipe down. The Buttons journey also exercises **Add**
with a search query and **Cancel** and **Confirm** with a Position draft.

Run [calibration setup tests](../__tests__/calibration-setup.test.tsx)
and [header tests](../__tests__/calibration-header.test.tsx) for the
target sequences, crop coordinate conversion, stale callbacks, retry,
URI ownership and abandoned recalibration. Follow with the fresh and saved
[device journeys](screenshot-reference.md) to exercise both Back actions and R8.

Run [S6 and S7 tests](../__tests__/advanced-panel-selection.test.tsx) for
the four localized switches, exact crop and both dismissal paths. Check
[disabled geometry](../__tests__/control-selection.test.ts) through
save, reload and re-enabling, including out-of-bounds and overlapping boxes.

Run [Button selection tests](../__tests__/button-panel-selection.test.tsx),
[selection helpers](../__tests__/button-selection.test.ts) and
[Q5 icon picker tests](../__tests__/custom-button-icon-dialog.test.tsx) for
localized and canonical search, stable selection order, blue built-in vs. amber
custom chips with 48 dp hit targets, duplicate handling, empty validation,
Shazam/Music custom icon selection and picker cancellation.

Run [grid control tests](../__tests__/advanced-grid-controls.test.tsx) and
[grid step tests](../__tests__/advanced-grid-step.test.tsx) for side-by-side
Columns/Rows `CompactStepper` limits (`1 × 1`, `1 × 8`, `8 × 1`, `4 × 8`,
`8 × 8`), 48 dp targets, the five-dot center divider, 21 interior dots at
`4 × 8`, outer snap edge coincidence, Q7 `AppBottomSheet` dismissal, draft
restoration from alignment and per-target saved grid isolation.

Run [alignment and review tests](../__tests__/advanced-alignment-review.test.tsx),
[snap strength tests](../__tests__/advanced-snap-sensitivity-control.test.tsx),
[help sheet tests](../__tests__/help-sheet-sizing.test.tsx),
[gesture tests](../__tests__/advanced-panel-gesture.test.ts) and
[commit gate tests](../__tests__/advanced-panel-commit-gate.test.tsx) for
nine-panel Combined and six-step single-family alignment, 21 interior dots on
both alignment and review, a neutral default Wi-Fi box, R3 on Next only,
fixed header space when the instruction changes to a warning, clearing and
rechecking a still-overlapping adjustment, R6 one-tap named Fix and
dashed-box tap repair preserving the rest of the draft, disabled-Control
exclusion, independent saves, abandoned recalibration and R4/R7 `AppBottomSheet`
diagrams. The [panel box tests](../__tests__/advanced-panel-box-gesture.test.tsx)
check committed geometry, gesture registration and tokens across Back.

Run [saved-layout journeys at three widths](../__tests__/photo-workflow.test.tsx),
[photo workflow](../__tests__/customize-screen.test.tsx),
[replacement lifecycle](../src/features/quick-panel/image-import/__tests__/image-import-lifecycle.test.tsx),
[proxy readiness](../__tests__/customize-preview-image.test.ts) and
[shared export settings](../__tests__/customize-screen-export-surfaces.test.tsx)
for P1, F1–F4 and A1–A4/A8. Verify that the percentage slider claims
touches immediately, locks parent scrolling while scrubbing, keeps and
commits the last dragged value on interruption, and commits once on release.
Compare the high-contrast grid and retry paths in the [device runbook](screenshot-reference.md).

Run [header tests](../__tests__/calibration-header.test.tsx) for progress
reversals and [F5 tests](../__tests__/export-progress-and-recovery.test.tsx)
for the final fill. Check both completion orders in the
[export lifecycle tests](../src/features/quick-panel/customize/hooks/__tests__/useSequentialExportLifecycle.test.tsx).
Compare `combined-exporting` with `combined-exporting-saving` on device.
Both show **Creating images** and the second shows a full bar.

Run [target tests](../__tests__/select-mode-screen-layout.test.tsx) for the
T1–T4 masks, looping by card tap, swipe and chevron, interrupted slides, reduced motion,
Continue during a slide, Help dismissal, saved and fresh routes,
legacy links and successful-export preselection. Repeat with the [device
runner](screenshot-reference.md) across all locales and navigation modes.

For visual verification against the 2.0 design, inspect the affected
frames in `Dark theme` and `Light theme` via OpenPencil MCP
([lookup and sync guide](ui-revamp-workflow.md)) and compare targeted captures from the
paired S25+ using `.agents/skills/verify-qpbc/SKILL.md` and
[screenshot-reference.md](screenshot-reference.md). Check Dark and Light
themes, `en`/`zh-TW`/`es`, narrow/normal/wide widths (`320`–`430 dp`), regular
text size, both navigation modes, keyboard input, and Android Back. Use
`npm run screenshots:test` for host-side capture checks without a phone.

Run from the repository root:

```sh
npm run verify
npm run screenshots:test
```

`verify` runs `test:ci` (Jest in one process), `typecheck`, `lint`,
`check:links` and `git diff --check`, stopping on failure. For focused work, pass relevant test
paths to `npm test -- --runInBand`. The individual type/lint commands are
`npm run typecheck` and `npm run lint`.
Run the full suite after shared rendering, storage, localization, or broad
cleanup changes. Do not install an older jest-expo from historical examples.

[Verify CI](../.github/workflows/verify.yml) runs on pull requests, tags and
all branch pushes, including `dev` and `uiux/refine`. It uses Node 24 on
Ubuntu, installs with `npm ci` and runs both commands above. The
[screenshot host tests](../screenshots/checks.cjs) transform the current app
modules, exercise deliberate mismatches and check journey timing without
private fixtures or a phone. Record hosted CI status separately from local
results. Native builds, device acceptance and signed release checks follow
their existing guides.

## Test boundaries

- Focused model, persistence, image-import and export lifecycle tests live in
  `src/features/quick-panel/model/__tests__`, `store/__tests__`,
  `image-import/__tests__` and `customize/hooks/__tests__` respectively (the
  last three paths are relative to `src/features/quick-panel`).
- Root `__tests__` retains screen/controller integration, cross-workflow,
  geometry, cache, export surface, wrapper navigation and locale tests.
- [Shared control tests](../__tests__/ui-components.test.tsx) cover the active library.
  [Outer crop](../__tests__/calibration-image-surface.test.tsx) and [sheet sizing](../__tests__/help-sheet-sizing.test.tsx) exercise S4 and S5 directly.
- Run `npm test -- --runInBand theme-shell expo-ui-probe ui-components startup-reset-gate landing-and-launch eslint-boundaries`
  for the five [development routes](screen-inventory.md#additional-states), their
  redirects to `/` and the import rules protecting features, shared UI and theme.
  Run `npm run screenshots:inventory` and `npm run screenshots:test` to check
  the inspector owners, S04 capture and production Metro exclusions.
- From a clean `npm ci` checkout, run `npx expo export --platform android --source-maps`.
  Check the production bundle and map for all five route files, `src/dev`,
  `screenshots/runtime` and the capture transformer. All must be absent.
  Confirm production routes are present and the retired link still reaches selection.
- `__tests__/eslint-boundaries.test.ts` exercises permitted and forbidden
  imports with real ESLint resolution, including the Customize, Calibration,
  Result, one-way `calibration -> store -> model`, and pure
  `customize/appearance-draft.ts` boundaries. It also checks a TS/TSX cycle and
  a one-way consumer.
- `__tests__/appearance-draft.test.ts` exercises pure appearance-draft state
  transitions and undo invariants in Node without mounting a UI renderer.
- [Preview sizing tests](../__tests__/quick-panel-preview-read-only.test.tsx)
  exercise interactive and static modes at 320, 390 and 600 dp. Pair them with
  [Result and Good Lock tests](../__tests__/result-screen-layout.test.tsx) and
  `npm run screenshots:test` when changing handoff ownership.
- Keep shared setup limited to genuinely shared mocks; mock heavy leaves locally
  when testing a screen/controller contract.
- Preserve compatibility, geometry, image ownership, stale callback, export
  readiness and all-or-nothing capture tests through a visual redesign.
- Update UI structure/style assertions when approved designs replace them.
  Keep the behavior assertions they protect.
- Locale checks should validate the active announcement and all three languages,
  not freeze obsolete release text. Dynamic translation keys need explicit care.

The [task map](task-map.md) points to representative tests for each owner.
Use lifecycle tests for readiness, stale callbacks and cleanup; wrapper tests
also cover successful state updates and Result navigation. Both boundaries
remain necessary when changing export integration.

Jest mocks do not prove native rendering, permissions, gesture feel or output
inside QuickStar. Use [manual acceptance](production-manual-test-checklist.md)
for device checks. Native/config/dependency changes also need an appropriate
Android build; release validation uses the exact signed artifact.
