# 21: Remove AniUI and obsolete entry paths

**What to build:** Run the complete 2.0 workflow without relying on legacy UI or a hidden fourth target.

**Blocked by:** [07 Deliver Landing and a single launch announcement](07-launch.md), [13 Align, validate and save all three layouts](13-align.md), [16 Preview and confirm Button placement](16-position.md), [18 Match opacity and undo draft resets](18-undo.md), [20 Inspect ordered PNGs and open Good Lock](20-result.md)

**Status:** completed · [GitHub #84](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/84) · [Device record](../../../docs/screenshot-reference.md#ticket-21)

### Original acceptance criteria

- Show zero AniUI runtime, test, mock, scaffold and config dependencies, including the animated and captured label paths. Remove unused styles and packages only after checking consumers. Remove the Gorhom provider and dependency once replaced, or document a demonstrated remaining need.
- Retire legacy Default routes, selectors, unused preset-only branches and dead copy. Keep shared geometry, 1.x reset detection, 2.x persistence and behavior checks. Do not discard unreviewed coverage.
- Update lint boundaries, mocks and maintained documents. Verify six fresh/saved screenshot journeys across three targets, both device schemes and all three languages. Keep frozen galleries and their historical IDs untouched. Check links.
- Run npm run verify and screenshot host checks, rebuild a minified Android test client and run all three paths. Confirm no hidden legacy entry or development-only gallery ships.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
