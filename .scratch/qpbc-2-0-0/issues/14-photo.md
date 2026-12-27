# 14: Choose, replace and position one background

**What to build:** Choose a photo from a saved layout, pan and zoom it continuously and recover from a failed replacement.

**Blocked by:** [08 Choose a target directly and reuse its layout](08-targets.md)

**Status:** completed

See the [device scenarios](../../../docs/screenshot-reference.md#photo-editor) for saved layouts, controlled replacements and the high-contrast export.

- [x] Use saved fixtures for all targets. Cover P1, F1–F4 and A1–A4/A8. Recalibrate returns to the same target's import path. Controls only skips Button tools. Keep Change photo and Reset fit above Export PNGs.
- [x] Retain the bounded working decode, orientation, transparency, thin-strip safeguards, proxy readiness and fallback. Handle picker unavailable, restart required, cancellation, stale completion and low-memory failure without losing the previous valid edit.
- [x] Use one controlled transform for pan, zoom, placement Help and every panel. Reset fit does not change identifiers. Keep 78% initial Button image intensity separate per target and independent of artwork opacity.
- [x] On F4 Keep current restores the exact prior state and Try another reopens the picker. Release only owned URIs when replaced, abandoned or unmounted. Verify high-contrast image alignment and a Controls-only export with the existing pipeline.

[S25+ verification](../../../docs/screenshot-reference.md#ticket-14) covered 182 captures and six journeys. `npm run verify` passed 98 suites and 1,062 tests. `npm run screenshots:test` passed all 14 checks.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
