# Quick Panel Background Cropper

QPBC is a released Samsung Good Lock QuickStar background cropper. Users calibrate
a Quick Panel layout or reuse a saved calibration, then adjust one image locally.
The app exports ordered PNGs that form a continuous background across the selected
Controls and Buttons. Release metadata lives in `app.json`.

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
- Use consistent padding and responsive layouts aligned with each theme’s Foundation and Components pages
  (and legacy responsive bounds in docs/styling.md until migrated).

## Task references

Current user instructions and project contracts take priority over general skill
guidance. Use the [documentation index](docs/README.md) as needed. Historical
plans, handoffs and `docs/backlog` proposals are outside approved scope.

- Use the [glossary](GLOSSARY.md) for product terms and the [task map](docs/task-map.md)
  to locate implementation owners and tests.
- Check [product behavior](docs/product-behavior.md) for user flows and
  [architecture](docs/architecture.md) for geometry, image composition and persistence.
- For UI revamp design, implementation or review, follow the [OpenPencil MCP workflow](docs/ui-revamp-workflow.md)
  and [locked UX decisions](design/ui-revamp-progress.md). Design on `Dark theme` and
  `Light theme`. Keep the legacy gallery read-only. Verify responsive layouts and all three languages.
- Whenever a screen, overlay, flow, or component is added, renamed, removed, or
  changed in `qpbc-ui-revamp.fig` or app code, update every Markdown file that
  references it in the same task (such as `design/ui-revamp-progress.md`,
  `docs/product-behavior.md`, `docs/task-map.md`, `docs/ui-revamp-workflow.md`,
  `docs/styling.md`, `PRODUCT.md`, and `GLOSSARY.md`) and verify all links resolve.
- For Expo API, dependency, native configuration or version-sensitive changes, consult
  [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) via a documentation tool or HTTP client.
  Do not use a web browser for this project. Subagents may use GPT-6 Luna High or below only.
- For device automation, follow [agent-device](docs/agent-device.md) and preserve privacy,
  session isolation and CLI version safeguards. For captures, use the [screenshot runbook](docs/screenshot-reference.md).

## Verification and release

- Follow [testing guidance](docs/testing.md) and the [manual checklist](docs/production-manual-test-checklist.md).
  Use focused tests for isolated changes and `npm run verify` for shared rendering,
  persistence, localization, broad cleanup or release-sensitive changes. Report any gaps.
- See [package scripts](package.json) for commands. `npm run android` performs a clean native prebuild.
- Follow the [release workflow](docs/dev-release-flow.md) for signed builds and preserve
  explicit Play upload confirmation. Use the [announcement guide](docs/release-announcement-guideline.md)
  for localized release notices.
