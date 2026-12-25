# 06: Protect the one-time 1.x data reset

**What to build:** Let a returning user decide whether to erase QPBC layouts and settings before entering 2.x.

**Blocked by:** [05 Build the shared controls and responsive layout](05-components.md)

**Status:** ready-for-agent

- [ ] Before any store hydration, cache bookkeeping, announcements, Play checks or route side effects, distinguish existing 2.x, legacy-only, empty and unreadable storage. Test cold starts and direct routes. Do not infer a fresh install from a parse failure.
- [ ] Present a localized Continue/Exit warning for legacy records, including preference-only and retired keys. Exit, Android Back and interruption before Continue leave every legacy value unchanged and reoffer the warning on return.
- [ ] Only Continue permanently clears the legacy quick-panel MMKV instance. Verify all keys, including layout, appearance, snap, help, update and cache timestamps, are gone. Preserve other stores, photos and Gallery exports.
- [ ] Make double taps, failed clears, interrupted startup and restored records safe with a durable version boundary. Retry or exit on failure. Never clear a new store. Fresh installations skip the warning and start at Controls only.
- [ ] Demonstrate 1.x to 2.0, skipped 2.0, relaunch and 2.x to 2.x using isolated fixtures. Newly saved layouts and acknowledgements survive. Keep warning and release announcement actions independent.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
