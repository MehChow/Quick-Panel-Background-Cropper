# Quick Panel Background Cropper

QPBC is a released Samsung Good Lock QuickStar background cropper. Users calibrate
a Quick Panel layout or reuse a saved calibration, then adjust one image locally.
The app exports ordered PNGs that form a continuous background across the selected
Controls and Buttons. Release metadata lives in `app.json`.

## QPBC 2.0.0 work

- Start with [layout and motion refinement](design/ui-revamp-progress.md#phase-6--layout-and-motion)
  and [choose checks for the change](docs/testing.md#choose-checks-for-the-change).
  Both `ui/revamp` (the [original 23 tickets](.scratch/qpbc-2-0-0/README.md#ticket-sequence))
  and `arch/revamp` (the [8 architecture cleanup tickets](.scratch/architecture-cleanup/README.md#ticket-sequence))
  are complete and merged to `dev`.
  The [2.0.0 specification](.scratch/qpbc-2-0-0/spec.md) takes precedence over 1.x notes.
- Use `uiux/refine` as the base/integration branch for Phase 6 refinement. For
  each ticket, check its GitHub blockers and create a separate `ticket/NN-slug`
  branch from the current integrated `uiux/refine`. Target `uiux/refine` for
  integration. Keep unrelated work intact. Leave production and release
  branches alone.
- Implement and verify the ticket's acceptance criteria. Record the result
  and close the corresponding GitHub issue as completed only after both
  are done. Keep blocked or unverified issues open and tell the user which
  action or manual test is needed. Keep private device details out of GitHub.
- The user's paired Samsung phone is authorized for QPBC development and
  testing. Use the isolated QPBC Dev package, project fixtures and an
  explicitly selected ADB device. Preserve personal data, other apps,
  production installs and existing connections. See [device setup](docs/agent-device.md).
- Test both system themes, regular text size, responsive widths, keyboards
  and all three languages. Dedicated accessibility work and checks such as
  TalkBack and large text are outside this upgrade's scope.

## Non-negotiable behavior

- Preserve all three independent targets: Controls only (default preselection),
  Buttons only and Controls + Buttons (unified naming; requires at least one
  Control and one Button). Retire legacy Default in 2.0. Use six consecutive
  steps for a single family and seven for Controls + Buttons.
- Preserve data on ordinary updates. Only the first 1.x to 2.x upgrade may
  [automatically clear legacy QPBC MMKV](docs/adr/0002-qpbc-2-upgrade-notice.md).
  Explain this in the current What’s new. Never erase 2.x data or Gallery files.
- Keep English, Traditional Chinese and Spanish copy synchronized.
- All Advanced grids are required; retain bounds, overlap validation, snapping,
  haptics and atomic gesture commits before phase advance.
- Preview and export share one working-image coordinate system and transform.
  Exports use the working source, never the smaller preview proxy.
- Preserve 1024-square PNGs, centered square source areas, Good Lock order,
  sequential image/identifier readiness and capture-failure cleanup.
- Preserve URI-based cache ownership and transactional appearance editing.

## Stack and code style

- Keep Expo SDK 58, TypeScript, Zustand and Uniwind (Tailwind v4).
- Use interfaces for props/state. Keep code concise, typed and organized by
  feature, extracting business logic into hooks.
- Use camelCase variables/functions, PascalCase components and lowercase
  hyphenated directories.
- For 2.0, build shared components with Expo UI first in `src/components/ui`,
  keeping specialized gesture and artwork rendering where needed.
- Use consistent padding and responsive layouts aligned with each theme’s Foundation and Components pages
  and the responsive bounds in docs/styling.md.

## Task references

Current user instructions and project contracts take priority over general skill
guidance. Use the [documentation index](docs/README.md) as needed. Historical
plans, handoffs and `docs/backlog` proposals are outside approved scope.

- Use the [glossary](GLOSSARY.md) for product terms and the [task map](docs/task-map.md)
  to locate implementation owners and tests.
- Check [product behavior](docs/product-behavior.md) for user flows and
  [architecture](docs/architecture.md) for geometry, image composition and persistence.
- For UI revamp design, implementation or review, follow the [OpenPencil MCP workflow](docs/ui-revamp-workflow.md)
  and [locked UX decisions](design/ui-revamp-progress.md).
  `design/openpencil/qpbc-ui-revamp.fig` is the living 2.0 UI source of truth
  (keep `Legacy UI · Screenshots & flows` read-only). Inspect both themes and
  their libraries via OpenPencil MCP before changing UI. When a UI change alters
  visual layout, tokens, components, or mockup copy, get explicit user
  confirmation first, then update both `Dark theme` and `Light theme` (and their
  `Foundation` / `Components` pages when applicable) in `qpbc-ui-revamp.fig` so
  app code and design stay aligned.
- Whenever a screen, overlay, flow, or component is added, renamed, removed, or
  changed in `qpbc-ui-revamp.fig` or app code, update every Markdown file that
  references it in the same task (such as `design/ui-revamp-progress.md`,
  `docs/product-behavior.md`, `docs/task-map.md`, `docs/ui-revamp-workflow.md`,
  `docs/styling.md`, `PRODUCT.md`, and `GLOSSARY.md`).
- For Expo API, dependency, native configuration or version-sensitive changes, consult
  [SDK 57](https://docs.expo.dev/versions/v57.0.0/) for the baseline and
  [SDK 58](https://docs.expo.dev/versions/v58.0.0/) for the upgrade via a documentation tool or HTTP client.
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
