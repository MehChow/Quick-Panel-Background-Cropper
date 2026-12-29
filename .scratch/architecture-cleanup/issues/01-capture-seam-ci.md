# 01: Harden the capture transformer seam and CI gate

**What to build:** Make the opt-in screenshot capture transformer fail fast whenever an expected hook seed or source replacement does not match, instrument per-phase journey timing in the runner, and run both host verification and screenshot harness tests in CI on the active integration branch.

**Blocked by:** None (can start immediately)

**Status:** completed

- [x] The capture transformer throws a clear build-time error if any configured state-seeding entry or literal source replacement fails to match when transforming its target module.
- [x] Host screenshot tests (`npm run screenshots:test`) exercise both matching and intentional mismatch failure cases for the capture transformer seam without requiring a connected phone or private fixtures.
- [x] The journey runner records per-journey elapsed timing broken down across input, snapshot, readiness, and retry phases without altering existing focus, identity, transition, or export assertions.
- [x] The GitHub Actions verification workflow runs `npm run verify` and `npm run screenshots:test` on pull requests, tags, and `arch/revamp` pushes cleanly on a fresh checkout.
- [x] Production bundling continues to exclude the capture transformer and capture runtime completely.
- [x] `npm run verify` and `npm run screenshots:test` pass.

Host verification for [#87](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/87) passed on Node 24 in a separate checkout without private fixtures. All 97 Jest suites (991 tests), 24 screenshot checks, type checking, lint, Markdown links and whitespace checks passed. The production Android source map and Hermes bundle contained no capture code. Hosted Actions and phone journeys were outside this local run.

[Specification](../spec.md) · [Ticket index](../README.md)
