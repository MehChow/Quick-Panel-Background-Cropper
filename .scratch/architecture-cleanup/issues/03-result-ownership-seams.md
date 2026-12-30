# 03: Consolidate Result ownership, break the preview cycle and enforce feature seams

**What to build:** Give the Result feature full ownership of its presentation and Good Lock handoff modules, eliminate the circular dependency between interactive and static previews, remove the shallow keyboard-visibility pass-through in Calibration, and enforce acyclic directional feature seams in ESLint.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md)

**Status:** completed

- [x] All Result-only modules (success panel, numbered tile, Good Lock unavailable dialog, Good Lock link hook, and Good Lock link service) live under the Result feature tree with zero remaining imports from Customize into Result.
- [x] Interactive and static Customize previews share one extracted props/sizing module with zero circular imports between them, preserving identical responsive layout and gesture/static rendering behavior.
- [x] The 1-line keyboard-visibility pass-through inside Calibration is deleted, and all callers import the hook directly from the shared UI library.
- [x] ESLint enables cycle detection (`import/no-cycle`) and enforces directional seams preventing `customize` → `result`, `customize` → `calibration`, and `result` → `customize` UI/hook leakage, verified by boundary tests.
- [x] Capture transformer module substitutions and screenshot inventory/checks are updated for the relocated Good Lock link modules and pass `npm run screenshots:test`.
- [x] Referencing documentation (architecture, task map) is updated in the same change, and `npm run verify` passes.

## Verification

For [#89](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/89), `npm run verify` passed 1,092 tests across 97 suites, including 416 ESLint cases and preview sizing at 320, 390 and 600 dp. All 25 screenshot checks passed. The inventory retained 289 scenarios and six journeys.

A clean Android export retained the real Result handoff and shared export service. The Hermes bundle and source map excluded all five dev routes, the inspectors and the capture runtime.

QPBC Dev validated six Dark states in each of English, Traditional Chinese and Spanish. The English frames matched the pre-change baseline pixel for pixel. These covered Button selection and Appearance with the keyboard open, interactive and static previews, Result and the Good Lock fallback. Light theme was covered on the host. Gallery writes and external handoffs were simulated.

[Specification](../spec.md) · [Ticket index](../README.md)
