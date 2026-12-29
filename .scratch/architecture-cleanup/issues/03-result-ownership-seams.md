# 03: Consolidate Result ownership, break the preview cycle and enforce feature seams

**What to build:** Give the Result feature full ownership of its presentation and Good Lock handoff modules, eliminate the circular dependency between interactive and static previews, remove the shallow keyboard-visibility pass-through in Calibration, and enforce acyclic directional feature seams in ESLint.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md)

**Status:** ready-for-agent

- [ ] All Result-only modules (success panel, numbered tile, Good Lock unavailable dialog, Good Lock link hook, and Good Lock link service) live under the Result feature tree with zero remaining imports from Customize into Result.
- [ ] Interactive and static Customize previews share one extracted props/sizing module with zero circular imports between them, preserving identical responsive layout and gesture/static rendering behavior.
- [ ] The 1-line keyboard-visibility pass-through inside Calibration is deleted, and all callers import the hook directly from the shared UI library.
- [ ] ESLint enables cycle detection (`import/no-cycle`) and enforces directional seams preventing `customize` → `result`, `customize` → `calibration`, and `result` → `customize` UI/hook leakage, verified by boundary tests.
- [ ] Capture transformer module substitutions and screenshot inventory/checks are updated for the relocated Good Lock link modules and pass `npm run screenshots:test`.
- [ ] Referencing documentation (architecture, task map) is updated in the same change, and `npm run verify` passes.

[Specification](../spec.md) · [Ticket index](../README.md)
