# QPBC Dev screenshot references

Use this runbook and the [screenshot skill](../.agents/skills/qpbc-screenshots/SKILL.md)
to capture and validate QPBC Dev screens and journeys on the
paired Samsung Galaxy S25+. For visual truth (tokens, layouts, copy, overlays),
inspect [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig) via
OpenPencil MCP ([lookup guide](ui-revamp-workflow.md)). For scenario IDs, read
[screenshots/inventory.ts](../screenshots/inventory.ts) or
`.agents/skills/verify-qpbc/features.md`. This workflow never writes to `flow/`.

## Run a refresh

[Choose checks by scope](testing.md#choose-checks-for-the-change) first. Start
with [selected states](#select-states-and-languages) and `--partial` validation
while iterating; reserve full runs for new baselines.

Run `npm run screenshots:test` with Node 24 and `npm ci` alone. Device runs
also require Android platform tools, global `agent-device`
CLI (tested with 0.21.15), installed debuggable QPBC Dev, and private local
fixtures `screenshots/fixtures/quick-panel.jpeg` (1080 × 2340) and
`screenshots/fixtures/background.png` (2432 × 1664) (ignored by Git; keep local).

```powershell
$env:QPBC_SERIAL = '<IP>:<PORT>'  # from Android Wireless debugging
adb connect $env:QPBC_SERIAL
npm run device:doctor
npm run screenshots:inventory
npm run screenshots:test
npm run screenshots -- --run first --diagnose
npm run screenshots -- --run second --baseline first --diagnose
npm run screenshots:journeys -- --run navigation
```

Run one job at a time with an unlocked phone and no incoming overlays. Do not
change system language, keyboard, or display settings or edit app code mid-run.
The runner uses dedicated loopback ports `8173` (capture Metro) and `8174`
(dispatcher) via ADB reverse, leaves port `8081` untouched, verifies the
Samsung model and `com.meh_chow.quickpanelbackgroundcropper.dev`, and removes
only reverse mappings it created.

### Select states and languages

```powershell
npm run screenshots -- --run editor --group O12 --baseline first --scheme dark
npm run screenshots -- --run combined --flow combined --scheme dark
npm run screenshots -- --run pair --ids target-controls-saved,target-buttons,target-combined,mode-help --scheme light
npm run screenshots -- --run languages --locale zh --scheme dark
npm run screenshots -- --run spanish-light --locale es --scheme light
npm run screenshots:journeys -- --run combined-paths --flow combined --scheme dark
npm run screenshots:report -- --run second --baseline first --locale en --scheme dark
```

- Locales: `en` (default), `zh`, `es` (switched in memory). Flows: `shared`, `controls`, `buttons`, `combined`. Filters intersect.
- Passing `--scheme light|dark` asserts the device scheme before capture (omitting it locks the detected scheme). Outputs live under `.screenshot-results/<run>/<scheme>/<locale>/`. Use matching scheme and locale when validating or comparing baselines.

### Recover a run

```powershell
npm run screenshots -- --run interrupted --limit 12
npm run screenshots -- --run interrupted --resume --diagnose
```

Accepted frames are atomically recorded in `run.json` (and journeys in
`journeys.json`). Reconnect only to the paired device, verify `npm run device:doctor`,
and repeat the same command with `--resume` (omitting `--limit`). Start a new
run if app code, fixtures, or selection changed. Use `--retries 0`..`5` to tune
scenario remounts. Inspect `run.json`, `diagnostics/`, and
`.screenshot-results/metro.log` on failure. Never reset app storage or kill
unrelated processes.

Each [journey](../screenshots/runner/journeys.cjs) records `timing` in
`journeys.json` on success or failure. `elapsedMs` covers the whole journey,
including assertions and runner overhead, excluding pauses between resumes.
The last attempt records input and its focus guards in `inputMs`, device
snapshots in `snapshotMs`, and bridge waits and initial settling delays in
`readinessMs`. `retryMs` includes extra polling delays and the full cost of
discarded attempts. Each snapshot stays in `snapshotMs` during repeat polls.

## Review and validate

```powershell
npm run screenshots:validate -- --run first
npm run screenshots:validate -- --run second --repeat --journeys navigation
npm run screenshots:validate -- --run editor --partial
```

- Open `.screenshot-results/<run>/<scheme>/<locale>/index.html` offline to inspect `images/` (1080 × 2340 PNGs) and `diff/` heatmaps (blue: 1–12 RGB diff; coral: >12). Keep compared run folders together under `.screenshot-results/`.
- `screenshots:validate` checks inventory alignment, unique capture tokens, locale, color scheme, route, store step, seeds, SHA-256 hashes, missing files, and gallery syntax. Use `--partial` for subsets; use `--repeat` only for identical-source repeatability checks. Validation does not approve intentional visual changes.
- Dynamic elements (spinners, export skeleton, cursor, 1 px rounding) can vary; a matching screenshot alone does not prove behavior.

## Coverage and boundaries

[screenshots/inventory.ts](../screenshots/inventory.ts) expands to **290 scenarios**
per locale and theme (`18` Shared, `58` Controls only, `102` Buttons only, `112`
Controls + Buttons). `combined-wifi-default` uses the generated Wi-Fi box before
validation. Each `*-overlap` scenario checks for a neutral start, then taps Next
to reveal R3. Compare `combined-adjust-bluetooth` with `combined-overlap` to
check the preview stays fixed as the instruction changes to a conflict.
The [Metro transformer](../screenshots/transformer.cjs)
requires `NODE_ENV=development`, `APP_VARIANT=dev` and `QPBC_CAPTURE=1`.
It mounts real Expo Router screens in Android QPBC Dev while isolating the
picker, storage, export destination and external links. The inventory checks
Result’s panel, tile, dialog, hook and link service. The transformer substitutes
`result/services/good-lock-link.ts` and `shared/export-files.ts` so fixture runs
keep Good Lock, Galaxy Store and Gallery writes isolated. Missing `useState`
seeds, appearance width overrides, preview holds or MMKV replacements stop
the capture build. Check the named module against the transformer and rerun
`npm run screenshots:test` before capturing again.

- Each customization target has fresh and saved journeys using real `agent-device` taps, navigation, validation, and sequential PNG rendering into temporary app files.
- `--ids update-preview` captures S04 at `/update-dialog-preview`. The
  [inventory audit](../screenshots/runner/inventory.cjs) checks all five
  inspectors under `src/dev` and records repository-relative screen owners.
- Inspect `/theme-reference`, `/expo-ui-probe`, `/component-gallery` and
  `/reset-probe` interactively in QPBC Dev. Other [manual checks](production-manual-test-checklist.md)
  include the system picker and permissions, external Good Lock and Galaxy Store,
  applied QuickStar panel, production version label and native cold-start splash.

## Placement and maintenance

Fixture coordinates in [screenshots/runtime/geometry.ts](../screenshots/runtime/geometry.ts)
map wallpaper focal point `(0.487, 0.337)` with per-target zoom (`controls`: `1.13`
at `(0.49, 0.20)`, `buttons`: `1.46` at `(0.50, 0.057)`, `combined`: `1.08` at
`(0.49, 0.25)`).

1. When adding/changing screens or states, update `screenshots/inventory.ts`, `runner/inventory.cjs`, and `.agents/skills/verify-qpbc/features.md`.
2. Add interactive selectors in `runner/actions.cjs` and destination checks in `runner/identity.cjs`; keep dev harness imports completely excluded from production bundles.
3. Run `npm run screenshots:inventory`, `npm run screenshots:test`, selective device captures/journeys, and `npm run verify`. Historical Ticket 09–22 device verification logs remain in Git history.
