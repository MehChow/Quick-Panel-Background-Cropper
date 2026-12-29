# 07: Deliver Landing and a single launch announcement

**What to build:** Open into the redesigned Landing page and explain updates without competing dialogs.

**Blocked by:** [06 Protect the one-time 1.x data reset](06-reset.md)

**Status:** completed · [GitHub #70](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/70)

### Original acceptance criteria

- Match L1–L6 in both schemes, using the real build label, approved preview assets and localized release content. Start customizing remains reachable on short phones.
- After the reset decision, show What's new once when queued. Suppress Update complete in that case and consume completed-update state. Show L6 only for verified completion without a queued announcement.
- Exercise postpone, disabled start, download with unknown and known progress, installing, automatic restart, failure and retry. A live download blocks dismissal, duplicate starts and editing.
- Relaunch, change the system appearance and repeat with no pending notice. Verify no repeated completion or announcement and no claim that 1.x layouts survive the reset.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
