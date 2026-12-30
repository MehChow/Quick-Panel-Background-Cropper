# 08: Run final regression verification, bundle audit and documentation sync

**What to build:** Confirm end-to-end behavioral parity, production bundle cleanliness, and synchronized documentation across all architecture cleanup tickets on `arch/revamp`, including targeted checks on the paired Samsung device.

**Blocked by:** [02 Clean runtime dependencies, root hygiene and the dev-route seam](02-setup-dev-seam.md), [03 Consolidate Result ownership, break the preview cycle and enforce feature seams](03-result-ownership-seams.md), [04 Split the storage facade into domain-scoped modules](04-split-storage-facade.md), [06 Unify the Advanced calibration screen controller and phase sequence](06-calibration-controller.md), [07 Deepen appearance draft transitions and clean up Customize hooks](07-appearance-draft-module.md)

**Status:** completed

- [x] Full host verification (`npm run verify`) and screenshot harness tests (`npm run screenshots:test`) pass on the integrated `arch/revamp` branch with zero warnings or boundary exceptions.
- [x] A production Android export and source-map audit confirms zero dev routes, zero dev-only screens, and zero capture runtime code ship in production, and that the retired `/calibration` link still redirects to target selection.
- [x] Targeted device verification on the paired Samsung phone covers both Dark and Light themes, `en`/`zh-TW`/`es`, and affected calibration, Customize appearance, and Result flows (fresh and saved paths), recording build, device, coverage, and any omissions per testing guidance.
- [x] All referencing Markdown files (`docs/architecture.md`, `docs/task-map.md`, `docs/testing.md`, `docs/styling.md`, `docs/ui-revamp-workflow.md`) reflect the finalized module structure and pass `npm run check:links`.
- [x] No 1.x → 2.x reset regression or 2.x data loss occurs on startup or reload.

## Verification

For [#94](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/94):

- **Host verification:** `npm run verify` passed 1,211 tests across 96 suites (after resolving an `act(...)` unmount ordering warning in `__tests__/help-sheet-sizing.test.tsx`), with 0 Jest warnings, 0 TypeScript errors, 0 ESLint errors or warnings (including `__tests__/eslint-boundaries.test.ts`), 169 Markdown files passing `npm run check:links`, and `git diff --check` clean. `npm run screenshots:test` passed all 25 host checks and `npm run screenshots:inventory` audited 289 scenarios and 6 journeys.
- **Production Android bundle & source-map audit:** A clean `NODE_ENV=production npx expo export --platform android --source-maps --clear` build (`entry-*.hbc`, 4.87 MB, 2,561 source-map entries) confirmed zero occurrences of all five dev routes (`component-gallery`, `expo-ui-probe`, `reset-probe`, `theme-reference`, `update-dialog-preview`), `src/dev/`, `screenshots/runtime`, `screenshots/transformer`, `QPBC_CAPTURE`, `ani-ui`, `@gorhom/bottom-sheet`, `expo-device`, `expo-web-browser`, and `@open-pencil` in both the Hermes bundle and source map. All seven production routes under `src/app/` are bundled, and `src/app/calibration.tsx` still redirects to `/select-mode`.
- **Startup reset & storage guarantees (ADR 0001):** Audited all `react-native-mmkv` and `hydrateFromStorage()` call sites under `src/` (strictly lazy instantiation inside `store/persistence/storage-instance.ts`, hydration gated exclusively behind `StartupResetGate` ready state, legacy `quick-panel` touched only inside `startup-reset-boundary.ts`, all `quick-panel-v2` keys and codecs intact) and verified 82/82 tests across `startup-reset-boundary.test.ts`, `startup-reset-gate.test.tsx`, `storage.test.ts`, and `baseline-1-7-5-regression.test.ts`.
- **Targeted device verification (Samsung Galaxy S25+, QPBC Dev `2.0.0-dev` / `versionCode=30000054`, existing user data and system theme preserved):**
  - **93 targeted captures** validated with `npm run screenshots:validate -- --partial` (`0 differences for review`, 0 identical groups, visual inspection across Dark/Light and all three locales):
    - Dark `en` (`30 verified`): launch, announcement, reset warning (`O16`), Play update preview (`S04`), target selection, Controls/Buttons/Combined calibration (outer crop, selections, grid, alignment, review, bounds error), Customize preview & Position, Appearance (`mixed`, `matched`, `restored`, `parts-circle`, `invalid`, `overall`, `icon-only`), Result, and Good Lock unavailable dialog.
    - Dark `zh` (`11 verified`) and Dark `es` (`11 verified`): launch, reset warning, saved target selection, Combined calibration/review, Customize/Appearance (`matched`, `restored`), Result, and Good Lock unavailable dialog.
    - Light `en` (`19 verified`), Light `zh` (`11 verified`), and Light `es` (`11 verified`): mirrored Caramel cream light-theme coverage across all three locales.
  - **All 6 fresh & saved interactive journeys** passed end-to-end with timing instrumentation recorded:
    - Dark `en`: `combined-journey-new` (101 steps, 8 exports), `combined-journey-saved` (18 steps).
    - Light `zh`: `buttons-journey-new` (83 steps, 5 exports), `buttons-journey-saved` (18 steps).
    - Light `es`: `controls-journey-new` (56 steps, 3 exports), `controls-journey-saved` (18 steps).
  - **Omissions / manual-only scope:** Real Google Play in-app update download/install, real system Gallery photo picker and media-library writes, external Good Lock / Galaxy Store launches, applied QuickStar visual inspection, production-signed cold-start splash, and interactive inspection of the four non-captured dev inspectors (`/theme-reference`, `/expo-ui-probe`, `/component-gallery`, `/reset-probe`) remain outside isolated fixture runs per `docs/production-manual-test-checklist.md`.
- **Documentation sync:** Audited all referencing Markdown files (`docs/architecture.md`, `docs/task-map.md`, `docs/testing.md`, `docs/styling.md`, `docs/ui-revamp-workflow.md`), added `PercentageSlider` and `useKeyboardVisible` to the shared UI inventory in `docs/architecture.md`, and confirmed zero stale paths or broken links via `npm run check:links`.

[Specification](../spec.md) · [Ticket index](../README.md)
