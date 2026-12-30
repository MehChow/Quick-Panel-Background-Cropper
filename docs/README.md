# Project documentation

Use these maintained references for current behavior. Release metadata lives in
`app.json`; framework and package versions live in `package.json`.

Both `ui/revamp` ([23 implementation tickets](../.scratch/qpbc-2-0-0/README.md#ticket-sequence))
and `arch/revamp` ([8 architecture cleanup tickets](../.scratch/architecture-cleanup/README.md#ticket-sequence))
are complete and merged to `dev`.
Start with [layout and motion refinement](../design/ui-revamp-progress.md#phase-6--layout-and-motion)
on `uiux/refine` and [select checks by scope](testing.md#choose-checks-for-the-change).
The [first-launch specification](../.scratch/qpbc-2-0-0/spec.md#first-launch-and-updates)
and [ADR-0002](adr/0002-qpbc-2-upgrade-notice.md) describe the accepted
automatic upgrade and shared announcement.

- [Product behavior](product-behavior.md): supported paths and user-visible contracts.
- [Domain glossary](../GLOSSARY.md): canonical product terms.
- [Task map](task-map.md): common changes, implementation owners and regression tests.
- [Architecture](architecture.md): geometry, rendering, gestures, persistence and compatibility.
- [Styling](styling.md): shared QPBC controls, theme tokens and responsive bounds.
- [UI revamp workflow](ui-revamp-workflow.md) and [screen index](../design/ui-revamp-progress.md) cover 89 matching screens per theme, both design systems and the shared Customize 3 flows.
- [Screenshot references](screenshot-reference.md) covers the QPBC Dev capture library, device journeys and offline visual comparisons.
- [Screen inventory](screen-inventory.md) maps legacy capture groups to the 2.0 design.
- [Testing](testing.md): automated checks and test boundaries.
- [Manual acceptance](production-manual-test-checklist.md): current device regression checklist.
- [Cache ownership](cache-optimization.md): cleanup lifetimes and measurement.
- [Build setup](how-to-build.md), [Play upload setup](play-upload-setup.md),
  and [release workflow](dev-release-flow.md): local build and publishing operations.
- [Release announcements](release-announcement-guideline.md): localized startup notices.
- [Privacy policy](index.html): public policy page; retain its URL and deployment role.
- [Deferred My Icons proposal](backlog/my-icons-library.md): future work, not current behavior.

Completed implementation plans, historical release checklists, and superseded
handoffs are available in Git history. They are not current requirements.
Keep durable decisions in the relevant document above instead of accumulating
contradictory chronological notes. Retire completed plans after transferring
their remaining constraints or open work into maintained references.
