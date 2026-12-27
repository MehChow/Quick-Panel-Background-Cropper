# 15: Switch identifier content without moving the image

**What to build:** Select Both, Icon or None while the preview, export action and image placement stay stable.

**Blocked by:** [14 Choose, replace and position one background](14-photo.md)

**Status:** ready-for-agent

Start with the [Ticket 14 photo scenarios](../../../docs/screenshot-reference.md#photo-editor) for the Image and Identifiers tab bounds.

- [ ] Match A5–A7, B1, C4, C5 and C7. Sync the tab symbol and selected outline. Keep the same preview bounds regardless of which configuration rows are available.
- [ ] Remove AniUI from both static and animated identifier visuals. Match measured label metrics, fixed artwork sizing and shadow-free labels in preview and capture. Keep app typography scaling separate from artwork.
- [ ] Check horizontal, vertical, 1 × 1 and multi-row layouts. None hides both rows without clearing prior settings. Fixed layouts omit Position. Icon hides labels and preserves hidden label values.
- [ ] Verify content is shared between the two Button targets, photo intensity is independent and Controls-only has no identifier editing. Export from either tab after a rapid content change and reject stale measurements.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
