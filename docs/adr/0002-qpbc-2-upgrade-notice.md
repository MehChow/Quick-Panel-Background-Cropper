---
status: accepted
---

# Start 2.x automatically and explain the change in What’s new

This decision supersedes the earlier consent-gated reset design. Exiting kept 1.x
records on the device, but users could never use those layouts in 2.x.
On the first upgrade from 1.x, clear the old QPBC store automatically and
explain the change in the installed release’s **What’s new** dialog.

## Consequences

- Returning users can no longer postpone the reset by exiting. Explain the
  automatic reset in the Play notes before installation. In the app, follow
  the 2.0 highlights with a short note about 1.x for everyone, including
  new users.
- When a later announcement replaces the 2.0 highlights, include the note
  only for direct 1.x upgrades that still need it. Keep the note pending
  across restarts and changes of announcement until acknowledged. Always
  show the current highlights in one dialog, with no replay of old releases.
- **Got it** acknowledges the current announcement and any included upgrade
  note together. New announcements can then appear without repeating the
  note. Suppress **Update complete** when the announcement is queued.
- Keep the old store isolated. Remove it as a unit without importing or
  interpreting individual settings. A new store name alone would leave the
  1.x records on disk. A direct upgrade that skips 2.0.0 still needs cleanup.
- Preserve initialized 2.x data, other stores, photos and Gallery exports.
  Resume interrupted cleanup safely. A storage failure still warrants
  **Try again** and **Exit** before editing can begin.

See [product behavior](../product-behavior.md) and the
[release announcement guideline](../release-announcement-guideline.md)
for copy and acceptance cases. The previous [Play Internal results](../dev-release-flow.md#play-internal-verification)
cover the old consent flow only.
