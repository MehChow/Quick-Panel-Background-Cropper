# Cache Optimization

Current ownership rules; see [architecture](architecture.md) for image preparation.

## Purpose

QPBC processes prepared screenshots, working source images, preview proxies, and
`1024 x 1024` PNG exports locally. Temporary storage is expected, but it must
remain disposable and must not grow indefinitely across completed sessions.

## Graceful cache handling

QPBC follows an ownership-based cleanup policy:

- ImagePicker copies and ImageManipulator results are tracked as app-owned
  cache files. They are deleted when replaced or when their calibration or
  Customize screen finishes using them.
  Re-import keeps the prior screenshot on cancellation or failure.
  A successful replacement releases only owned URIs absent from its successor.
  Leaving during preparation invalidates the request and discards late output.
- The photo handoff tracks the new working source before releasing the old
  selection. Both successful and abandoned imports exclude retained URIs.
  Keep current, a cancelled picker and opening A8 leave the edit intact.
  Proxy readiness belongs to one selection, even if the next pick reuses
  the same path and dimensions.
- Preview proxies remain temporary and are deleted when Customize changes
  source or unmounts.
- In [Customize 3](../design/ui-revamp-progress.md#customize-3), switching
  tabs or previewing Position or Appearance keeps the source in use.
  Both Cancel and Confirm return to the editor with the same photo proxy.
  In Appearance, Quick and Parts reuse that proxy for color, opacity and
  direct Restore defaults adjustments. Fitting a multi-row sample into the
  fixed preview stage also reuses the proxy.
  The Identifiers tab icon and selection outline use the same setting.
  Neither requires a new preview. Switching the app palette also leaves
  the working image and its proxy unchanged. Icons and labels scale with the grid
  and need no new photo proxy. After Change
  photo (F3–F4), retain the current image and preview until replacement succeeds.
  Scaling the illustrated grid or showing a different span does not change
  which source and proxy the editor owns.
- Export captures live in a dedicated `qpbc-exports` cache directory. They stay
  available long enough to render Result, then are deleted after Result
  unmounts. The copies already saved to the media library are unaffected.
- A cold-start maintenance pass removes stale QPBC-owned files left by a crash,
  force-stop, or interrupted export. It does not wipe the whole app cache.
- Expo Image keeps its existing `memory-disk` behavior for responsive preview
  and sequential export. Its bounded Glide disk cache is cleared at cold start
  only when the previous successful clear is at least seven days old.

Cleanup is best-effort. A deletion failure is recorded for diagnostics but
must not block calibration, customization, export, Result navigation, or app
startup.

## Lifecycle rules

QPBC does not clear cache when the app merely enters the background. Image
selection and opening Good Lock both background the app during normal use.

QPBC also does not depend on an "app closed" callback because Android may kill
the process without running JavaScript cleanup. Normal ownership cleanup is
the first line of defense; the next cold start recovers anything it could not
finish.

## Measurement

Always measure the intended package:

- Production: `com.meh_chow.quickpanelbackgroundcropper`
- Development: `com.meh_chow.quickpanelbackgroundcropper.dev`
- Local APK variant: `com.meh_chow.quickpanelbackgroundcropper.apk`

Production is not debuggable, so `run-as` cannot list its private cache files.
Use Android Settings for the production cache total, or use Android's package
storage summary when supported:

```bash
adb shell cmd package get-package-storage-stats \
  com.meh_chow.quickpanelbackgroundcropper
```

Use `run-as` only for a debuggable variant when a directory-level breakdown is
needed.
