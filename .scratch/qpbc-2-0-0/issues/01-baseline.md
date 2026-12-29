# 01: Establish the 1.7.5 regression baseline

**What to build:** Give testers a known working build and reproducible examples of what 2.0 must preserve.

**Blocked by:** None (can start immediately)

**Status:** completed

- [x] Create ticket/01-baseline from the current ui/revamp integration branch. Confirm the frozen design at aa150e0 is unchanged. Record the source commit, design checksum, SDK, app version, build code, package and test results. Keep unrelated changes intact.
- [x] Run npm run verify and screenshot host checks. Record all failures or skips. Use the isolated QPBC Dev workflow for representative legacy journeys on the same Samsung device used later.
- [x] Keep fixtures for three independent targets, fresh and reused calibration, long and custom labels, a high-contrast alignment photo and failures. Record a dense calibration run, with device, build type and panel count, for later profiling.
- [x] Keep 1.x preservation tests as baseline coverage. Record the 2.0 consent exception, six/seven steps, frozen labels and three-target checklist alongside the evidence. Keep legacy fixtures for upgrade tests.

[1.7.5 baseline evidence](../baseline/1.7.5-baseline.md) · [Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
