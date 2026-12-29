# 01: Harden the capture transformer seam and CI gate

**What to build:** Make the opt-in screenshot capture transformer fail fast whenever an expected hook seed or source replacement does not match, instrument per-phase journey timing in the runner, and run both host verification and screenshot harness tests in CI on the active integration branch.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The capture transformer throws a clear build-time error if any configured state-seeding entry or literal source replacement fails to match when transforming its target module.
- [ ] Host screenshot tests (`npm run screenshots:test`) exercise both matching and intentional mismatch failure cases for the capture transformer seam without requiring a connected phone or private fixtures.
- [ ] The journey runner records per-journey elapsed timing broken down across input, snapshot, readiness, and retry phases without altering existing focus, identity, transition, or export assertions.
- [ ] The GitHub Actions verification workflow runs `npm run verify` and `npm run screenshots:test` on pull requests, tags, and `arch/revamp` pushes cleanly on a fresh checkout.
- [ ] Production bundling continues to exclude the capture transformer and capture runtime completely.
- [ ] `npm run verify` and `npm run screenshots:test` pass.

[Specification](../spec.md) · [Ticket index](../README.md)
