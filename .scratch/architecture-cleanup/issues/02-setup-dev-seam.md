# 02: Clean runtime dependencies, root hygiene and the dev-route seam

**What to build:** Remove unused runtime dependencies, consolidate all five dev-only inspector screens behind one dev-only module seam enforced by ESLint, and clean up stray root files and skill placement without affecting production routes or builds.

**Blocked by:** None (can start immediately)

**Status:** completed

- [x] Unreferenced runtime dependencies with no source, config, or peer consumers (`expo-device`, `expo-web-browser`) are removed from the runtime manifest, and `@open-pencil/mcp` is moved from `dependencies` to `devDependencies` so OpenPencil MCP continues working without bundling it as a runtime app dependency.
- [x] All five dev-only screens (Component Gallery, Expo UI Probe, Reset Probe, Theme Reference, and Play Update Preview) live inside the single dev-only module tree, leaving theme foundations and production feature trees free of dev screens.
- [x] ESLint forbids production features, shared UI primitives, and theme modules from importing the dev module tree, with passing positive and negative boundary tests.
- [x] Metro production blocklist continues to exclude all five development routes and their imports, and every dev route still renders normally in development builds and redirects safely when `__DEV__` is false.
- [x] The tracked root crash log is removed (and ignored if regenerated locally), the standalone WebP conversion script is relocated into the scripts directory with its npm script updated, and the screenshot skill placement is aligned cleanly with repository conventions.
- [x] Referencing documentation (architecture, task map, styling, testing) is updated in the same change, and `npm run verify` passes.

## Verification

For [#88](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/88), `npm run verify` passed with 1,037 tests in 97 suites, including resolved import boundaries and the five production redirects. All 24 screenshot checks passed. The inventory retained 289 scenarios and six journeys.

A fresh Node 24 checkout passed `npm ci`, OpenPencil MCP initialization, a WebP conversion smoke test and the Android Dev build. The development export contained all five routes and screens. The production Hermes bundle and source map excluded the inspectors and capture runtime.

All five deep links rendered in QPBC Dev. The Dark S04 capture passed partial validation in English, Traditional Chinese and Spanish. Light theme and additional widths were checked on the host. Reset fixtures were left untouched.

[Specification](../spec.md) · [Ticket index](../README.md)
