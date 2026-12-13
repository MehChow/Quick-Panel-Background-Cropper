# QPBC screenshot scope and coverage

Use only QPBC Dev on the paired S25+ and the wireless serial supplied for this session. Keep fixtures, network details and results local unless sharing is explicitly authorized. Protect `flow/` and approved references. Do not pair a different device, alter personal settings, reset storage or open an external picker, store or Good Lock.

Use [the runbook](../../../docs/screenshot-reference.md) for setup, selection, recovery, journeys and validation. Work from the repository root. Compare `npm run screenshots:inventory` and `screenshots/inventory.ts` to the relevant screen states. Account for meaningful missing variants before claiming coverage.

Use a fresh run name, one locale at a time and an applicable baseline. English is the default and `zh` covers Traditional Chinese. Identify untested languages explicitly. Check the running process before resuming the same selection, name and locale. Stop if another app, the lock screen or the wrong screen is in front. Diagnose recorded attempts with an app-only snapshot and preserve assertions.

Validate the selected coverage and relevant journeys. Inspect coverage.json, changed frames, duplicate groups and stable examples for partial loading, clipping, wrong tabs, keyboard overlap or overlays. Link the offline index.html and summarize captures, differences, gaps and unverified cases. Distinguish simulated outcomes from device integration.
