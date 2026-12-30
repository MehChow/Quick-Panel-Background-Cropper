---
status: superseded by ADR-0002
---

# Start QPBC 2 with empty local settings after explicit consent

Superseded by [automatic cleanup and a shared launch announcement](0002-qpbc-2-upgrade-notice.md).
The original decision below describes the earlier implementation.

For the first upgrade from 1.x to 2.x, discard the old QPBC layouts and settings instead of translating four saved paths and a shared identifier opacity into the new three-target model. This is a one-time exception to the data-preservation rule. It costs returning users their calibrations, custom Buttons and preferences.

## Consequences

- Warn in Play release notes. Before reading old values into the app or writing preferences, show returning users **Continue** and **Exit** in their device language. Exit and Android Back keep the data and leave the app. Offer the choice again next time.
- Only Continue authorizes clearing the old app-owned `quick-panel` MMKV instance, including old acknowledgements and Play update flags. Never clear other stores, the cache root, original images or Gallery exports.
- Start fresh installs without a warning. Keep new data isolated from the old reset target and make interruption safe. No later launch, retry, backup restore or 2.x upgrade may erase a 2.x layout.
- Keep the [release announcement](../release-announcement-guideline.md) separate. After the decision, show What's new once when queued. An update-complete dialog is only a fallback for a verified completed update without an announcement.

See the [2.x persistence contract](../architecture.md#persistence-contract) and [Play Internal verification](../dev-release-flow.md#play-internal-verification) for implementation and upgrade evidence.
