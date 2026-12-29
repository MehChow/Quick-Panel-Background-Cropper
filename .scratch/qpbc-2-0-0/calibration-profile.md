# Calibration profile · Ticket 23

**Keep the focused change.** Only the active panel needs a move detector,
an animated draft and resize worklets. Rendering completed boxes directly
from committed geometry removed 39 redundant draft synchronizations per
trial. The median wait from commit to the next JS animation callback fell
by 29 ms on 1 × 1 and 23.5 ms on 8 × 8. The benefit was consistent in
both run orders. There is no consistent native frame-rate improvement.

## Setup and replay

Compare `6b0ba1a` with the [panel box change](../../src/features/quick-panel/calibration/advanced/components/AdvancedPanelBox.tsx).
Use the same paired Galaxy S25+, QPBC Dev 2.0.0-dev **30000052** debug client,
development Metro bundle, React Compiler, agent-device 0.21.15, English, Dark,
regular text, 1080 × 2340 at 450 dpi and Balanced snapping. The installed
client predates the version bump in app.json. These timings describe development
builds only.

1. Follow the [device safeguards](../../docs/agent-device.md) and
   [fixture runner](../../docs/screenshot-reference.md). Use the isolated
   in-memory store and local `quick-panel.jpeg` (1080 × 2340). After the fixture
   cache is warm, time a fresh `preparePickedImage` call with `performance.now()`
   each trial. Use its 945 × 2048 result. Exclude asset retrieval, picker UI,
   the background fixture and screen mounting from both timed paths.
2. Mount the two `combined-grid-N-N` scenes with phase seeded to `button-3`.
   Keep the [fixture rectangles](../../screenshots/runtime/geometry.ts) fixed.
   Four Controls and five Buttons include wide Wi-Fi and Bluetooth, double-height
   Shazam and stacked Quick Share and Mobile Data. The grid changes snap guides,
   not the imported rectangles. Wait for the runner's ready report plus 750 ms.
   Confirm Step 6, Align Shazam, six completed boxes, handles and Next.
3. Check app focus before each action. Use 450 ms pans in physical pixels.
   Drag into the bottom-left boundary from (380,1500) by (−130,+105),
   resize the right edge from (525,1500) by (−74,0), then the lower-right
   corner from (452,1628) by (−70,−120). Use agent-device gesture pan for
   these three actions. Allow 350 ms to settle before reading frame stats.
4. In one selected-device input sequence, swipe (320,1440) to (420,1605)
   over 450 ms, wait 220 ms, tap Next at (800,2150), wait 120 ms and tap
   again. Verify two valid transitions through Quick Share to Mobile Data.
   The final frame window includes both taps. In a separate dense pilot,
   two taps with no delay after release produced no advance and one final
   commit. Exclude that different sequence from the comparison.

## Results

Each grid has six trials per implementation. Run baseline then changed
with side counts 1, 8, 8, 1, 1, 8, 8, 1. Restart the client for each block.
Repeat in reverse implementation order with 8, 1, 1, 8. All 24 trials
committed four distinct tokens once each, with the final commit before
both Next handlers. The first handler ran 259–310 ms after the last write
and the two handlers were 150–181 ms apart.

Times below are pooled median / nearest-rank p95 in milliseconds, except
where indicated. Each latency cell covers 24 releases.

| Metric | 1 × 1 before | 1 × 1 after | 8 × 8 before | 8 × 8 after |
| --- | ---: | ---: | ---: | ---: |
| Release to store commit | 2 / 3 | 2 / 5 | 1.5 / 3 | 2 / 7 |
| Commit to JS callback | 79.5 / 102 | 50.5 / 71 | 94 / 108 | 70.5 / 79 |
| JS callback interval | 8.60 / 22.05 | 8.56 / 18.70 | 8.59 / 22.25 | 8.56 / 21.56 |
| JS intervals sampled | 1,557 | 1,662 | 1,522 | 1,587 |
| Estimated missed JS slots per trial, range | 120–143 | 108–125 | 112–152 | 121–132 |
| UI frame time | 9.16 / 15.40 | 9.14 / 15.44 | 9.15 / 18.44 | 9.20 / 18.65 |
| UI timing rows | 774 | 784 | 661 | 657 |
| Android janky / rendered | 149 / 1,146 | 144 / 1,159 | 119 / 1,036 | 129 / 1,026 |
| Android missed vsyncs | 7 | 3 | 4 | 5 |
| Move or resize including snap, µs | 94 / 169 | 98 / 162 | 124 / 257 | 123 / 254 |
| Haptic requests / updates | 30 / 583 | 30 / 579 | 86 / 575 | 88 / 579 |
| Median PSS, start → end, MiB | 620 → 622 | 592 → 593 | 618 → 619 | 594 → 596 |
| Separate screenshot preparation, range | 41–61 | 53–81 | 28–59 | 39–73 |

The six trial medians for post-commit JS wait ranged from 74.5–92.5 ms
before and 44–55.5 ms after on 1 × 1, and 86–100 ms before and 63–74.5 ms
after on 8 × 8. In contrast, the dense grid jank share rose from 11.5% to
12.6% overall but went from 44/343 to 41/343 in the reverse-order block.
The longest release-to-commit time rose from 5 to 15 ms. The small sample,
injected input cadence, instrumentation, dev scheduling and process restarts
limit interpretation of tails and absolute memory. No release-build claim.

## Hotspot audit

- The canvas measured twice while mounting and zero times during input.
  The combined screen hook ran eight times during four gestures and twice
  during Next. Zustand notified once per commit and once per Next, with
  four draft changes and no per-update writes. Keep the shallow selector,
  commit gate and layout handler.
- The canvas rendered four times on commit and twice on Next. Completed
  box bodies ran 24 + 15 times in both versions. Previously all 39 also
  copied geometry into inactive shared drafts. Now there are zero such
  copies. These are React and effect counts, not GPU draw calls.
  Keep the token on the mounted box so reactivation cannot reuse an older
  gesture ID. The invalid review box retains its repair press target.
- The dense grid adds candidate comparisons, but p95 stayed below 0.26 ms.
  Every haptic request corresponded to a changed nonempty snap key. Physical
  vibration was not measured. Keep snap thresholds, gaps and haptic rules.
  Do not change bounds, overlap validation or the worklet-to-store handoff.

## Measurement boundaries

Temporary capture-only Metro probes recorded counters locally. No probe,
device log, fixture, screenshot or timing dependency ships with the app.

- Difference package-scoped Android `gfxinfo framestats` counters around
  each input window. Count janky frames and missed vsyncs separately.
  Calculate UI pipeline time from FrameCompleted minus IntendedVsync
  for newly observed flag-zero rows, deduplicated by timeline ID. The rolling
  buffer covers only part of the frames. Totals use cumulative counter deltas.
- Sample JS animation callback intervals with `performance.now()` from
  gesture begin through 200 ms after each commit and Next handler. Estimate
  dropped JS frame opportunities per interval as
  `max(0, round(interval_ms / 8.333) - 1)` at the observed 120 Hz. Scheduling,
  callback jitter and the reporter affect this estimate. Neither this count
  nor Android jank directly counts missing physical presentations.
- Subtract the UI worklet's release timestamp before scheduling the commit
  from the JS timestamp immediately after the matching store write. Both
  use device wall time at millisecond resolution. Separately measure from
  that write to the first later JS animation callback. This measures when
  JS can run again. Actual presentation time can differ.
- Count hook and component body executions, completed-box draft effects,
  canvas layout events, Zustand notifications, changed snap keys and haptic
  requests. Time the move or resize result function on the UI runtime,
  including constraints and snapping. Take package `meminfo` total PSS
  after settling and after the final action. GC, image caching and process
  warmup affect PSS. These samples cannot establish a leak.

## Regression checks

The [gesture tests](../../__tests__/advanced-panel-box-gesture.test.tsx)
cover inactive geometry at two scales, zero inactive pan registrations
and token continuity across reactivation. The inactive registration check
failed on the original component. The [gate](../../__tests__/advanced-panel-commit-gate.test.tsx)
and [review](../../__tests__/advanced-alignment-review.test.tsx) suites
cover stale callbacks, validation, repair and saving. `npm run verify`
passed 977 tests in 96 suites, type checking, lint and whitespace checks.
`npm run screenshots:test` passed 20 checks.

After removing the probes, 24 device captures validated across both themes
and all three languages. R2, R5 and R6 were covered in every combination.
English also covered R3 and both single-family targets. Against local
Ticket 22 English and Ticket 13 localized references, 22 were identical or
within 4 levels per channel. Both Controls-only Brightness captures differed
inside the crop with matching guide and panel extents. A fresh Dark English
comparison using the original component isolated the larger differences
to caption glyphs in Brightness and R6. The static Button box label filled
its existing pill instead of appearing shrunken. The other two comparisons
were identical or within 4 levels. No reference was promoted.

These are fixture checks at the phone's normal width. Responsive widths and
keyboard handling are covered by the host suite. No Gallery picker, production
install, QuickStar integration or signed release timing was exercised.
