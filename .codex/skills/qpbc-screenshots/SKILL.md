---
name: qpbc-screenshots
description: Refresh, compare, or extend QPBC Android screenshot references for particular screens, dialogs, locales or complete journeys on the paired Galaxy S25+ using QPBC Dev.
---

# QPBC screenshot references

Run from the repository root. Read [the runbook](../../../docs/screenshot-reference.md) for setup, interrupted runs, fixture geometry and adding scenarios.

1. Run `npm run screenshots:inventory`. Compare the relevant current screen, its hooks and local states with the entries in `screenshots/inventory.ts`. Add missing meaningful variants before claiming coverage.
2. Use the paired S25+ wireless ADB serial supplied for this session. Set `$env:QPBC_SERIAL` for subsequent commands. Use only QPBC Dev. Never pair a different device, change personal settings, reset storage, or open an external picker, store or Good Lock for these captures.
3. Give each run a new name. Use `npm run screenshots -- --run review --baseline reference` when that comparison set exists. Omit the baseline for an initial library. Filter with `--flow combined`, `--group O12`, or `--ids default-outer,default-positioned`. Use English by default and `--locale zh` for Traditional Chinese. Run one locale at a time. Run `npm run screenshots:journeys -- --run paths` for actual navigation checks.
4. Checkpoint recovery uses the same selection, name and locale with `--resume`. Check the running process before resuming. If the wrong screen, lock screen or another app is in front, stop automation until the intended device is available. Diagnose failures from the recorded attempts and a fresh app-only snapshot. Never weaken a screen assertion to get a green run.
5. Run `npm run screenshots:validate -- --run review` with the chosen run name and locale. Add `--partial` for a subset. For a second full run on unchanged source use `--repeat` with a baseline comparison and `--journeys paths` to check all eight journeys.
6. Inspect `.screenshot-results/<run>/<locale>/coverage.json`, changed images, duplicate groups and stable examples with local image tools. Check for partial loading, clipping, wrong tabs, keyboard overlap and overlays. Link the offline `index.html` and summarize captured, changed, missing and unverified cases. Distinguish simulated outcomes from device integration.

Leave `flow/` and approved references intact unless separately authorized. The fixtures and screenshots can include personal network details. Keep them local unless the user explicitly requests sharing.
