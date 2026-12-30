# QPBC Architecture and Setup Cleanup Plan

[Specification](spec.md) · [2.0.0 plan](../qpbc-2-0-0/README.md) · [Reset decision](../../docs/adr/0001-qpbc-2-reset.md) · [Testing guide](../../docs/testing.md#choose-checks-for-the-change)

**All 8 tickets are complete on `arch/revamp` and merged to `dev`.** Continue with [layout and motion refinement](../../design/ui-revamp-progress.md#phase-6--layout-and-motion) on `uiux/refine`.

This plan decomposed the six architectural and setup improvements into eight independently verifiable tickets targeting `arch/revamp` (branched from `dev` after merging `ui/revamp`). Safety nets (capture seam assertions, CI coverage, and dependency/dev-route hygiene) landed first so structural refactors ran behind automated checks.

## Ticket sequence

| Area | Deliverable | GitHub | Ticket branch | Blocked by |
| --- | --- | --- | --- | --- |
| Tooling | [01 Harden the capture transformer seam and CI gate](issues/01-capture-seam-ci.md) | [#87](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/87) | `ticket/24-capture-seam-ci` | — |
| Setup | [02 Clean runtime dependencies, root hygiene and the dev-route seam](issues/02-setup-dev-seam.md) | [#88](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/88) | `ticket/25-setup-dev-seam` | — |
| Seams | [03 Consolidate Result ownership, break the preview cycle and enforce feature seams](issues/03-result-ownership-seams.md) | [#89](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/89) | `ticket/26-result-ownership-seams` | 01 (#87) |
| Persistence | [04 Split the storage facade into domain-scoped modules](issues/04-split-storage-facade.md) | [#90](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/90) | `ticket/27-split-storage-facade` | 01 (#87) |
| Calibration | [05 Unify calibration draft state and target-scoped store actions](issues/05-calibration-store-draft.md) | [#91](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/91) | `ticket/28-calibration-store-draft` | 04 (#90) |
| Calibration | [06 Unify the Advanced calibration screen controller and phase sequence](issues/06-calibration-controller.md) | [#92](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/92) | `ticket/29-calibration-controller` | 01 (#87), 05 (#91) |
| Customize | [07 Deepen appearance draft transitions and clean up Customize hooks](issues/07-appearance-draft-module.md) | [#93](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/93) | `ticket/30-appearance-draft-module` | 01 (#87), 03 (#89) |
| Verification | [08 Run final regression verification, bundle audit and documentation sync](issues/08-verify-and-sync.md) | [#94](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/94) | `ticket/31-verify-and-sync` | 02 (#88), 03 (#89), 04 (#90), 06 (#92), 07 (#93) |

## Parallel execution waves

1. **Wave 1 (safety nets & setup):** `01` (#87) and `02` (#88) have no blockers and can proceed in parallel.
2. **Wave 2 (seam & storage splits):** `03` (#89) and `04` (#90) unblock once `01` lands.
3. **Wave 3 (core deepening):** `05` (#91) unblocks after `04`; `07` (#93) unblocks after `01` and `03`.
4. **Wave 4 (controller collapse):** `06` (#92) unblocks after `01` and `05`.
5. **Wave 5 (final sign-off):** `08` (#94) runs after all code tickets land on `arch/revamp`.

## Shared acceptance checks

- Preserve all 2.0.0 user-facing behavior, visual parity, `en`/`zh-TW`/`es` copy, and Dark/Light theme handling.
- Preserve [ADR 0001](../../docs/adr/0001-qpbc-2-reset.md) lazy MMKV startup guarantees and existing `quick-panel-v2` keys and codecs.
- Run `npm run verify` and `npm run screenshots:test` on every ticket that touches shared seams, storage, calibration, or capture tooling.
- Update referencing Markdown documents in the same ticket and keep `npm run check:links` green.
