# 22: Verify the 2.0.0 release candidate

**What to build:** Show that clean installs, upgrades, reuse and QuickStar output work on the exact candidate.

**Blocked by:** [21 Remove AniUI and obsolete entry paths](21-retire.md)

**Status:** completed · [GitHub #85](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/85) · [Device record](../../../docs/screenshot-reference.md#ticket-22) · [Play Internal results and remaining release checks](../../../docs/dev-release-flow.md#play-internal-verification)

### Original acceptance criteria

- Record both themes for all 89 paired codes, plus consent and unpictured errors. Test all three languages, 320/390/430 widths, short and Fold layouts, regular text size, Back, keyboard and both navigation modes. Record skipped checks as open.
- Verify clean start, 1.x Exit and Continue, interrupted reset and 2.x preservation. Exercise each target through setup, save, reuse, recalibration, edit, failure, retry and Result on Samsung. Compare ordered PNG dimensions, seams and identifier pixels with QuickStar and across themes.
- Run full verification and screenshot checks. Prepare 2.0.0 in the release workflow with a higher version code, actual localized announcement and an en-US Play note under 500 characters explicitly describing the reset. Remove temporary Play diagnostics.
- Obtain explicit approval before each required external publication. On the approved Play test track, repeat the deferred real update with download, restart, warning, one announcement and no repeated notices. Record builds, timestamps, artifact hash, device and outcomes. Test the completion-only fallback separately.
- Block production for unconsented or repeated erasure, stale output, partial success, failed upgrades or unresolved critical flows. Keep production upload a separate explicit decision. A rollback build cannot restore erased 1.x records.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
