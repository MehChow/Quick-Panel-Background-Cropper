# 08: Run final regression verification, bundle audit and documentation sync

**What to build:** Confirm end-to-end behavioral parity, production bundle cleanliness, and synchronized documentation across all architecture cleanup tickets on `arch/revamp`, including targeted checks on the paired Samsung device.

**Blocked by:** [02 Clean runtime dependencies, root hygiene and the dev-route seam](02-setup-dev-seam.md), [03 Consolidate Result ownership, break the preview cycle and enforce feature seams](03-result-ownership-seams.md), [04 Split the storage facade into domain-scoped modules](04-split-storage-facade.md), [06 Unify the Advanced calibration screen controller and phase sequence](06-calibration-controller.md), [07 Deepen appearance draft transitions and clean up Customize hooks](07-appearance-draft-module.md)

**Status:** ready-for-agent

- [ ] Full host verification (`npm run verify`) and screenshot harness tests (`npm run screenshots:test`) pass on the integrated `arch/revamp` branch with zero warnings or boundary exceptions.
- [ ] A production Android export and source-map audit confirms zero dev routes, zero dev-only screens, and zero capture runtime code ship in production, and that the retired `/calibration` link still redirects to target selection.
- [ ] Targeted device verification on the paired Samsung phone covers both Dark and Light themes, `en`/`zh-TW`/`es`, and affected calibration, Customize appearance, and Result flows (fresh and saved paths), recording build, device, coverage, and any omissions per testing guidance.
- [ ] All referencing Markdown files (`docs/architecture.md`, `docs/task-map.md`, `docs/testing.md`, `docs/styling.md`, `docs/ui-revamp-workflow.md`) reflect the finalized module structure and pass `npm run check:links`.
- [ ] No 1.x → 2.x reset regression or 2.x data loss occurs on startup or reload.

[Specification](../spec.md) · [Ticket index](../README.md)
