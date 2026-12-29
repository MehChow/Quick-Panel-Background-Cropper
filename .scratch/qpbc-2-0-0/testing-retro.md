# Device testing retrospective

The largest cost on tickets [21](issues/21-retire.md) and [22](issues/22-release.md)
was replaying all three targets from Home on a single phone. Each target had
a fresh and saved path. Two themes, two navigation modes and three languages
multiplied those six paths into 72 journeys and 3,528 recorded steps per ticket.

| Approximate elapsed time | 21 · cleanup | 22 · release candidate |
| --- | ---: | ---: |
| 72 journeys | 102 min | 102 min |
| Targeted captures | 132 in 10 min | 204 in 20 min |
| Full English captures across both themes | — | 578 in 29 min |
| Total for these runs | 112 min | 151 min |

The [device records](../../docs/screenshot-reference.md#ticket-22) and local
checkpoints cover the final matrices. Journey times span the write of
`journey-source.json` to the last save of `journeys.json`, including a pause
and retry in ticket 21. Capture times use `run.json` start and finish.
These sums exclude earlier probes, builds, report review and separate live
tests. Ticket 21's session lasted 136 minutes, with host work overlapping
device runs. Its final Jest run took 36 seconds and screenshot host checks
took 3.8 seconds. Ticket 22 timings come from run artifacts and logs.
The full chat transcript was unavailable.

## Improvements in priority order

1. **Scope routine work to the changed states.** Ticket 21 explicitly required
   all 72 journeys. Ticket 22 changed the shared keyboard layout and startup
   storage handling on a new build. Both warranted broad coverage. For a
   layout fix, use [selected IDs and partial validation](../../docs/testing.md#choose-checks-for-the-change).
   For a changed handoff, add the affected flows. A single six-journey
   combination took about 8½ minutes on ticket 22.
2. **Exercise risky interactions early.** Visual review on ticket 21 exposed keyboard
   clipping. The [Internal builds](../../docs/dev-release-flow.md#play-internal-verification)
   exposed crashes during slider movement and the transition to Result.
   Drag the real slider and complete an export through navigation when those
   paths change. Watch interruptions as well as the final frame. Keep real
   storage, Gallery and QuickStar checks in release acceptance.
3. **Make long runs easier to resume.** Ticket 21 hit keyboard composition
   and a Traditional Chinese control-label mismatch. Those harness fixes
   already have tests. Run the affected locale first and use the existing
   [resume support](../../docs/screenshot-reference.md#recover-a-run).
   For recurring matrices, automate the schedule with separate run names
   per navigation mode, verified settings and restoration on exit. Keep a
   single device job active. Record build and navigation mode alongside the
   source fingerprint before reusing results.
4. **Measure the runner before changing waits.** Add elapsed time per
   journey and separate input, snapshot, readiness and retry time in
   [the runner](../../screenshots/runner/journeys.cjs). Trial waiting for
   the expected state with a bounded timeout where fixed delays dominate.
   Compare duration, failure rate and assertions on the same build and inputs.
   Preserve focus, identity, transition completion and export checks.
5. **Run cheap checks earlier.** [CI](../../.github/workflows/verify.yml)
   runs `npm run verify` on pull requests but skips direct `ui/revamp`
   pushes. Consider including `npm run screenshots:test` in CI after
   confirming it passes on a clean checkout without private fixtures.
   Keep the full host suite for shared and release-sensitive changes.

## Example · Search row above the keyboard

If the first catalog row clips under five selected chips, reproduce it with
`buttons-buttons-keyboard` and `combined-buttons-keyboard`. Across all 12
combinations on ticket 22, these 24 frames took **104 seconds** of capture
time summed from individual frame durations. Allow extra time for startup,
device changes, validation and visual review.

Check the first row and both footer actions at the failing height. Type,
dismiss the keyboard and reopen it on device. If the fix touches the shared
shell, also check other keyboard users such as HEX entry and run full host
verification. Ticket 23 used a similar approach for a different change.
Its [24 focused captures](calibration-profile.md#regression-checks) took
about 96 seconds across both themes and three languages, excluding setup
and profiling.
