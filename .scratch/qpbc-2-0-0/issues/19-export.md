# 19: Report progress and recover from export failures

**What to build:** Show real progress and help users distinguish a failed capture from files already written to Gallery.

**Blocked by:** [14 Choose, replace and position one background](14-photo.md)

**Status:** ready-for-agent

- [ ] Cover F5–F7. Expose real completed/total counts and capture versus media-saving phases through the export lifecycle. Keep controls locked against duplicate runs. Do not infer failure type by matching error text.
- [ ] Mount one capture surface at a time. Use the working image and shared transform, centered square sources, 1024 × 1024 PNGs and current image/identifier readiness. Ignore late callbacks by run and panel.
- [ ] Capture all before any Gallery writes. Inject a capture failure after one success and verify zero Gallery writes. Test permission denial separately from a failure after the first write. Warn of possible partial saves only when appropriate.
- [ ] Retain edits and clean only owned temporary files. Retry once from a fresh run. No partial Result or changed last-success target. Test interruption, immediate export after a change and both tabs with identical inputs.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
