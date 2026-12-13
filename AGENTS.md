# Project instructions

## Task routing

Use the sections and linked sources relevant to the task; once a routed source
answers the question, there is no need to read unrelated sections or documents.
Apply all project instructions that are relevant to the work.

For UI revamp design, implementation and review, use OpenPencil MCP with
[qpbc-ui-revamp.fig](design/openpencil/qpbc-ui-revamp.fig) and track status and
locked UX decisions in [ui-revamp-progress.md](design/ui-revamp-progress.md).
Use `Page 1` for the new visual direction and keep `Legacy UI · Screenshots & flows`
as a read-only reference for existing behavior.

1. Start with `00 · Start here` on the legacy page for terminology, navigation
   and shared rules. Use `00.4 · Screen finder` to locate dialogs and overlays.
2. Inspect the relevant sections in `01 · Entry & mode selection` or the three
   active target paths `03`–`05` (`02 · Default` is legacy-only and deprecated in
   the revamp). Search layers by section number or scenario ID. For example,
   `05.08` contains `combined-review` (A11). Read the behavior notes alongside
   the captures to trace entry, actions, validation, recovery and exits.
3. For shared screens, use `06 · Compare paths` to check each affected path.
   Resolve gaps using the [product behavior](docs/product-behavior.md) and
   [architecture](docs/architecture.md) contracts and the cited source files.
4. Check the proposed flow against the relevant transitions in
   `07 · Review checklist`. During implementation, verify responsive layout
   and all three app languages even though the gallery is English-only.

Before designing any screen, inspect `QPBC revamp · Design system` and the
landing screen on `Page 1` with OpenPencil MCP. The
[board preview](design/openpencil/design-system.png) and
[landing preview](design/openpencil/single-preview-landing.png) are static
references. Read the actual typography, colors, spacing and relevant component
properties. Create new designs in the same file, reuse existing variables and
components, and extend the design system for reusable additions. After editing,
inspect the resulting properties and export the screen for a visual comparison
with the landing and design system. Correct unintended differences before
reporting alignment, and identify intentional departures or unverified checks.

Read the exact [Expo SDK 57 documentation](https://docs.expo.dev/versions/v57.0.0/)
before writing code. Do not use a web browser for this Expo project; read docs
through a documentation tool or HTTP client. Subagents may use GPT-6 Luna High
or below only.

## Current sources of truth

QPBC is a released Samsung Good Lock QuickStar background cropper. Release
metadata is authoritative in app.json. Preserve core QuickStar workflows,
validation, persistence and export contracts during the UI revamp while
deprecating legacy Default mode.

- [UI revamp progress](design/ui-revamp-progress.md): locked UX decisions, phase status and critique tracker.
- [Documentation index](docs/README.md)
- [Domain glossary](GLOSSARY.md): read when naming or discussing product concepts.
- [Task map](docs/task-map.md): read when locating an implementation owner and its tests.
- [Product behavior](docs/product-behavior.md): customization paths and user-facing contracts (revamp targets Controls only, Buttons only and Controls + Buttons; Default is deprecated).
- [Architecture](docs/architecture.md): geometry, image composition and persistence compatibility.
- [Current styling](docs/styling.md): legacy baseline superseded by `QPBC revamp · Design system` on `Page 1` of `qpbc-ui-revamp.fig`.
- [Testing](docs/testing.md) and [manual acceptance](docs/production-manual-test-checklist.md).
- [Release workflow](docs/dev-release-flow.md) and [announcements](docs/release-announcement-guideline.md).

Historical plans and handoffs in Git history are not current instructions.
Deferred ideas under docs/backlog are not approved implementation scope.
Additional screenshots are under flow/default, flow/advanced/controls-only,
flow/advanced/buttons-only, flow/advanced/combined and flow/bottom-sheet-tutorial.

## Non-negotiable behavior

- Preserve all three independent targets: Controls only (default preselection),
  Buttons only and Controls + Buttons (unified naming; requires at least one
  Control and one Button). Legacy Default mode is deprecated in the UI revamp;
  keep storage parsers and migrate returning users safely.
- Preserve local data across updates. Keep storage keys and compatibility
  parsers; warn the user before any newly necessary reset.
- Keep English, Traditional Chinese and Spanish copy synchronized.
- All Advanced grids are required; retain bounds, overlap validation, snapping,
  haptics and atomic gesture commits before phase advance.
- Preview and export share one working-image coordinate system and transform.
  Exports use the working source, never the smaller preview proxy.
- Preserve 1024-square PNGs, centered square source areas, Good Lock order,
  sequential image/identifier readiness and capture-failure cleanup.
- Preserve URI-based cache ownership and transactional appearance editing.

## Stack and code style

- Expo 57, TypeScript, Zustand, Uniwind (Tailwind v4), currently AniUI.
- Use interfaces for props/state; avoid any.
- Keep code concise, typed and organized by feature. Extract business logic
  into hooks and keep component files under 150 lines when making changes.
- Use camelCase variables/functions, PascalCase components and lowercase
  hyphenated directories.
- React Compiler handles memoization. Do not add useMemo, useCallback or
  React.memo outside src/components/ani-ui.
- Use expo-image for raster images. Reuse current AniUI primitives for routine
  maintenance; the explicitly requested UI-library revamp may replace them.
- Use consistent padding and responsive layouts aligned with `QPBC revamp · Design system`
  (and legacy responsive bounds in docs/styling.md until migrated).

## Commands

- npm run verify: full Jest suite, typecheck, lint and diff whitespace check; also used by CI.
- npm test -- --runInBand: focused tests with additional test paths.
- npm run typecheck
- npm run lint
- npm run android: clean native prebuild and development installation.
- npm run build-apk: local APK variant.
- npm run build-release: interactive signed Play build/upload workflow;
  follow the release guide and preserve its upload confirmation.

## Agent-device

Use agent-device only for app/device automation tasks. For a normal app-driving task, start immediately. Do not probe first with `--help`, `--version`, `devices`, `appstate`, `snapshot`, or `screenshot`; open the requested app in the foreground and continue from its initial interactive snapshot. For TV, Fire TV, or Vega OS tasks, read `agent-device help tv`. For exploratory QA, read `agent-device help dogfood`. For logs, network, audio, traces, or runtime failures, read `agent-device help debugging`. For React Native component trees, props/state/hooks, slow renders, or rerenders, read `agent-device help react-devtools`. For React Native JavaScript heap growth, heap snapshots, allocation hotspots, or retained-object leaks, read `agent-device help cdp`. For React Native apps, overlays, Metro/Fast Refresh blockers, and routing to React DevTools or debugging evidence, read `agent-device help react-native`.

Use MCP tools or the CLI in the integrated terminal. If `agent-device` is not on PATH but the user installed it globally in another shell, resolve the command the same way the user would from a normal terminal session and run that absolute path instead. This may require inspecting shell startup behavior or package-manager/global bin locations; do not assume the agent process `PATH` is the user's `PATH`. Do not silently fall back to `npx -y agent-device@latest`; ask or use an exact version. MCP exposes structured tools backed by the agent-device client; it does not expose generic shell execution. Prefer `open -> snapshot -i -> act -> re-snapshot -> verify -> close` where the target supports capture and selectors; otherwise follow target-specific help. Use current refs such as `@e3` for exploration and selectors for durable replay. Keep mutating commands against one session serial. Capture screenshots, logs, network, audio, perf, traces, recordings, and `.ad` replay scripts only when they add evidence.
