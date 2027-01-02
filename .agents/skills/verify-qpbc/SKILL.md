---
name: verify-qpbc
description: "Empirically verify QPBC changes on host and the paired Samsung QPBC Dev device using doctor checks, OpenPencil design lookup, targeted screenshot/journey runs, and agent-device."
---

# Verify QPBC

Prove behavior against the real app and artifacts — never treat "it compiles" or mocked Jest passes as proof of native rendering, gestures, transitions, or QuickStar output.

## 1. Doctor (read-only preflight)

Before driving the phone or running captures, check device readiness:

```powershell
npm run device:doctor
```

- Verifies `QPBC_SERIAL`, `adb get-state === device`, device model, `com.meh_chow.quickpanelbackgroundcropper.dev`, ADB reverse mappings (`8081`, `8173`), free port `8173`, and local fixtures.
- Re-run doctor after any interrupted capture or unexpected UI wedge. Never run system-wide ADB resets, never touch personal data or production installs, and never print serials/LAN IPs into commits or issues.

## 2. Inspect and sync UI design truth (OpenPencil MCP)

All 2.0 UI designs live in `design/openpencil/qpbc-ui-revamp.fig` (keep `Legacy UI · Screenshots & flows` read-only):

1. `list_documents` (or `open_document` on `design/openpencil/qpbc-ui-revamp.fig`).
2. `get_page_tree(depth: 2)` on `Dark theme`, `Light theme`, `Foundation · Dark/Light`, or `Components · Dark/Light` (or `find_nodes`) to locate the exact screen or component, then `get_node` / `export_image` for properties and visuals.
3. For intentional UI changes, get explicit user confirmation first, then sync the updated frames/components in both `Dark theme` and `Light theme` per [docs/ui-revamp-workflow.md](../../../docs/ui-revamp-workflow.md#syncing-ui-changes-to-openpencil).

See [features.md](features.md) for the page/section map per feature.

## 3. Drive and capture evidence

Choose the smallest empirical check that proves the change (see [docs/testing.md](../../../docs/testing.md#choose-checks-for-the-change)):

- **Host logic / unit / lint / links:** focused `npm test -- --runInBand <test>` while iterating; `npm run verify` before handoff on shared, persistence, localization, or broad changes.
- **Visual / layout states (targeted subset):**
  ```powershell
  npm run screenshots -- --run <name> --ids <id1,id2> --scheme dark --locale en
  npm run screenshots:validate -- --run <name> --partial
  ```
  Inspect `.screenshot-results/<name>/<scheme>/<locale>/index.html` or the captured PNGs directly. Repeat across Dark/Light and `en`/`zh`/`es` when copy or theme styling changes.
- **Transitions, Back, keyboard, or routing:**
  ```powershell
  npm run screenshots:journeys -- --run <name> --flow <controls|buttons|combined> --scheme dark
  ```
  Or drive interactively with `agent-device` on `com.meh_chow.quickpanelbackgroundcropper.dev` (`open -> snapshot -i -> act -> re-snapshot -> verify -> close`; see [docs/agent-device.md](../../../docs/agent-device.md)).

## 4. Report empirical proof

State explicitly:
- Commands run on host vs. on device.
- Actual artifacts inspected (test output, `validation.json`, screenshot IDs, journey report, or `agent-device` snapshot).
- Any unverified surfaces (e.g., real Play Store, real Gallery/QuickStar integration) left for manual acceptance.

## 5. Maintain this skill

When screens, routes, or `screenshots/inventory.ts` scenarios change:
1. Run `npm run screenshots:inventory` and `npm run screenshots:test`.
2. Update [features.md](features.md) so every feature row matches current routes, OpenPencil sections, and scenario IDs.
3. Run `npm run check:links`.
