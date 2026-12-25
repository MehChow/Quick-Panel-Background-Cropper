# Project documentation

Use these maintained references for current behavior. Release metadata lives in
`app.json`; framework and package versions live in `package.json`.

For the planned **2.0.0** release, see the [implementation plan and ticket index](../.scratch/qpbc-2-0-0/README.md),
[release specification](../.scratch/qpbc-2-0-0/spec.md) and
[one-time reset decision](adr/0001-qpbc-2-reset.md). The 1.7.5 app still uses
the released storage and navigation contracts.

- [Product behavior](product-behavior.md): supported paths and user-visible contracts.
- [Domain glossary](../GLOSSARY.md): canonical product terms.
- [Task map](task-map.md): common changes, implementation owners and regression tests.
- [Architecture](architecture.md): geometry, rendering, gestures, persistence and compatibility.
- [Styling](styling.md): legacy AniUI baseline (retained for responsive bounds until Phase 5 migration completes).
- [UI revamp workflow](ui-revamp-workflow.md) and [screen index](../design/ui-revamp-progress.md) cover 89 matching screens per theme, both design systems and the shared Customize 3 flows.
- [Screenshot references](screenshot-reference.md) covers the QPBC Dev capture library, device journeys and offline visual comparisons.
- [Screen inventory](screen-inventory.md) maps legacy capture groups to the frozen 2.0 design.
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
