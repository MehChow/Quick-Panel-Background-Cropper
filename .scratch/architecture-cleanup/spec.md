# QPBC Architecture and Setup Cleanup

Specification · [Ticket index](README.md) · [2.0.0 specification](../qpbc-2-0-0/spec.md) · [Reset decision](../../docs/adr/0001-qpbc-2-reset.md)

## Problem Statement

After completing the 2.0.0 UI revamp and initial documentation/lint cleanup, maintainers and agents still hit recurring architectural friction across the highest-churn areas of the codebase. Changes to calibration must be duplicated across parallel single-family and Combined controllers, 15 target-split store actions, and a bidirectional `store` ↔ `calibration` seam. A single 38-export storage facade absorbs churn from seven unrelated domains. Result-only UI and Good Lock handoff modules remain inside the Customize tree while importing back from Result, a direct import cycle exists between interactive and static previews, dev-only screens sit inside theme foundations and production feature directories, unused native and MCP packages remain in runtime dependencies, and the screenshot capture transformer silently drops hook or patch injections when local state names change.

## Solution

Deepen the high-churn workflow modules and seal every cross-feature, storage, dev-route, and capture seam without changing any user-facing 2.0.0 behavior, saved data format, or release contract. Harden the capture transformer and CI gate first so every refactor runs behind fast automated seam checks, then clean up runtime dependencies and dev routes, seal feature ownership and import cycles, split the storage facade by domain, unify calibration draft state and screen control across all three targets, and extract pure appearance draft transitions behind a thin animation adapter.

## User Stories

1. As a maintainer modifying calibration behavior, I want one target-parameterized calibration draft and controller, so that a fix applies once across Controls only, Buttons only, and Controls + Buttons without drift.
2. As a maintainer editing Result or Customize flows, I want each feature to own its modules across acyclic, lint-enforced seams, so that changes in one workflow cannot accidentally couple to or break another.
3. As a maintainer updating release announcements, preferences, or startup storage, I want domain-scoped storage modules over private persistence internals, so that unrelated features stop colliding on one high-churn facade while preserving the 1.x → 2.x reset contract.
4. As a maintainer shipping Android builds, I want only actively used runtime packages in app dependencies and all dev-only inspectors isolated behind one dev seam, so that native autolinking stays lean and production bundles exclude development screens reliably.
5. As a maintainer refining Button appearance editing, I want pure, unit-testable draft transitions separated from Reanimated and picker bindings, so that undo, opacity matching, and HSV invariants can be verified without mounting heavy UI harnesses.
6. As a maintainer running automated screenshot and journey verification, I want the capture transformer to fail fast when an expected hook or source patch stops matching and run host checks in CI, so that refactors cannot silently break device captures.

## Implementation Decisions

### Non-negotiable product invariants

This cleanup is strictly behavior-preserving. Every ticket must preserve:
- All three independent targets (Controls only, Buttons only, Controls + Buttons), six-step single-family and seven-step Combined sequences, required 1–8 snapping grids, bounds/overlap validation, haptics, and worklet-driven active-panel gesture drafts.
- Single working-image coordinate space shared by preview and export, 1024-square PNGs in Good Lock order, sequential capture/save readiness, capture-failure cleanup, and URI-based cache ownership.
- The 1.x → 2.x startup reset contract in [ADR 0001](../../docs/adr/0001-qpbc-2-reset.md): strictly lazy MMKV instantiation, zero reads or writes against legacy `quick-panel` before explicit Continue consent, and intact `quick-panel-v2` keys and compatibility codecs.
- Synchronized English, Traditional Chinese, and Spanish copy, both Dark and Light system themes, and zero regression to production bundle exclusion of dev routes and capture runtime.

### Capture transformer seam and CI verification

- The opt-in capture transformer remains excluded from production bundles, and every expected AST state seed and source replacement must assert that it matched during transformation instead of silently becoming a no-op.
- Host verification in CI runs on pull requests, tags, and active integration branches (`arch/revamp` and `ui/revamp`), executing both the main verification suite and the host-side screenshot harness tests without requiring private device fixtures.
- Journey runner timing instrumentation separates per-journey elapsed duration into input, snapshot, readiness, and retry phases, matching the priority recommendation in the [device testing retrospective](../qpbc-2-0-0/testing-retro.md).

### Dependencies, dev-route seam, and repository hygiene

- Remove unreferenced runtime dependencies that have no source, config, or peer consumers (`expo-device`, `expo-web-browser`), and move `@open-pencil/mcp` from runtime `dependencies` to `devDependencies` so OpenPencil MCP and local scripts stay fast and pinned while app runtime dependencies stay clean. Keep peer-required packages (`expo-dev-client`, `expo-symbols`, `react-dom`, `react-native-web`, `react-native-screens`, `react-native-nitro-modules`) intact.
- Relocate all five dev-only screens (Component Gallery, Expo UI Probe, Reset Probe, Theme Reference, and Play Update Preview) under the single dev-only module tree so theme foundations contain only tokens/providers and production feature folders contain only production screens.
- Keep all five dev routes blocked from production bundles in Metro config and add an ESLint seam forbidding production features, shared UI, and theme modules from importing the dev module tree.
- Remove the tracked root crash log, move the standalone asset conversion helper into the scripts directory (updating its npm script), and align the stranded screenshot skill with the repository skills layout.

### Feature ownership and acyclic import seams

- Move Result-only presentation and Good Lock handoff modules out of Customize into Result so Result owns its layout, numbered tiles, success panel, unavailable dialog, and Good Lock link service/hook.
- Extract shared preview props and responsive width sizing out of the interactive preview module so interactive and static previews both depend one-way on a shared stage/sizing module, eliminating the circular import.
- Remove the 1-line keyboard visibility pass-through inside Calibration so Customize and Calibration both import directly from the shared UI library.
- Enforce `import/no-cycle` and directional feature seams in ESLint so `customize`, `result`, and `calibration` cannot form cross-feature cycles or reach across sibling internals.

### Domain-scoped storage modules

- Keep `store/persistence` private behind ESLint, and split the public storage seam into cohesive domain modules:
  - Startup reset boundary and dev storage diagnostics (preserving lazy initialization and ADR 0001 invariants).
  - Calibration layout persistence and last-exported target preselection.
  - Editor and interaction preferences (Button customize settings, Combined image intensity, snap sensitivity, seen-help, disk-cache timestamp).
  - Launch announcements and Play in-app update preferences.
- Move the active release announcement identifier into the release module so announcement bumps do not churn storage files, and decouple Play update preference hooks from hardcoded announcement identifiers.
- Prune unused language re-exports and the unused `useHasSeenHelp` hook after confirming no production callers rely on them.
- Update the capture transformer's MMKV memory-isolation guard so every split storage module that touches MMKV is explicitly isolated and verified by host tests.

### Unified Advanced calibration module

- Replace the three mutually exclusive calibration draft fields and 15 target-split store actions with a single target-parameterized active calibration draft union and unified store action interface:

```ts
export type ActiveCalibrationDraft =
  | { target: "controls"; screenshot: PickedImage | null; outerRect: PanelRect | null; enabledControls: ControlPanelId[]; controlPanels: ControlPanelRects | null }
  | { target: "buttons"; screenshot: PickedImage | null; outerRect: PanelRect | null; buttons: ButtonCalibrationItem[] }
  | { target: "combined"; screenshot: PickedImage | null; outerRect: PanelRect | null; enabledControls: ControlPanelId[]; controlPanels: ControlPanelRects | null; buttons: ButtonCalibrationItem[] };
```

- Consolidate draft creation, outer-crop rescaling, panel validation, and calibration serialization into one cohesive calibration-session module, removing duplicated rectangle-scaling helpers and dead Combined validation exports.
- Eliminate the bidirectional `store` ↔ `calibration` seam by placing shared geometry/preset conversion behind one clean directional seam enforced in ESLint.
- Collapse the parallel single-family and Combined screen hooks, step tables, and screen wrappers into one target-parameterized calibration controller feeding the shared calibration flow shell. Keep the capture transformer's state seeding aligned with the unified controller.

### Pure appearance draft transitions and Customize hook cleanup

- Extract the pure transactional appearance draft state machine (Quick vs Parts tabs, Icon-mode hidden label preservation, HSV zero-brightness hue/saturation retention, Match opacity pending/undo snapshot, Restore defaults snapshot/undo, and HEX normalization/validation) into a pure module with zero React or Reanimated dependencies.
- Keep `useButtonAppearanceDraft` as a thin adapter synchronizing the pure draft state with Reanimated shared values and the imperative color picker reference.
- Fold the shallow single-caller `useCustomizeActions` hook into `useCustomizeScreen` and replace direct `useQuickPanelStore.setState` mutation with an explicit `clearImportError` store action.

## Testing Decisions

- **Test across public seams, not internals**: Replace redundant tests on deleted shallow helpers with tests exercising the deepened module interfaces (unified calibration draft/controller, domain storage modules, pure appearance draft transitions, and acyclic ESLint boundary rules). Preserve all existing regression tests for compatibility codecs, ADR 0001 startup reset, geometry/snapping, commit gating, export readiness, URI ownership, and locale coverage.
- **Modules to test**:
  - Capture transformer fail-fast seam assertions and runner timing instrumentation via the existing Node test suite (`npm run screenshots:test`).
  - ESLint boundary and cycle enforcement via `__tests__/eslint-boundaries.test.ts`.
  - Domain storage modules and lazy MMKV isolation via existing `store/__tests__` suites using the in-memory MMKV adapter in `jest.setup.ts`.
  - Unified calibration draft/store transitions and unified screen controller across all three targets via existing calibration controller, gesture, commit-gate, and alignment/review integration tests.
  - Pure appearance draft transitions via direct unit tests (zero UI harness needed) plus existing appearance sheet and picker lifecycle tests.
  - Production bundle export check confirming all five dev routes and capture runtime remain absent.
- **Device verification**: Follow [choose checks for the change](../../docs/testing.md#choose-checks-for-the-change). Run focused host checks per ticket, full `npm run verify` + `npm run screenshots:test` on shared seam/storage/calibration changes, and targeted device checks (Dark/Light, `en`/`zh-TW`/`es`) on the paired Samsung device once integration completes.

## Out of Scope

- Visual redesigns, token changes, copy changes, or edits to `design/openpencil/qpbc-ui-revamp.fig`.
- Changes to persisted `quick-panel-v2` MMKV keys, codec schemas, or the 1.x → 2.x reset policy.
- Rewriting the gesture worklet pipeline, `expo-image` rendering, or the 1024-square `react-native-view-shot` export pipeline.
- Mass relocation of the 90 root integration test files in `__tests__/` (the split between co-located unit tests and root integration tests is already documented and working).
- Release signing, version bumps, or Play Store uploads.

## Further Notes

- Every ticket creates a separate `ticket/<NN>-<slug>` branch from the current integrated `arch/revamp` and targets `arch/revamp`, keeping unrelated work intact.
- Whenever a module, screen, or seam changes, update all referencing Markdown docs (`docs/architecture.md`, `docs/task-map.md`, `docs/testing.md`, `docs/styling.md`, `docs/ui-revamp-workflow.md`) in the same ticket and verify with `npm run check:links`.
