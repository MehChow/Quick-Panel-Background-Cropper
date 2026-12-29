# 04: Split the storage facade into domain-scoped modules

**What to build:** Replace the wide multi-domain storage facade with narrow, cohesive domain storage modules over the private persistence implementation, move release announcement ownership out of storage, and preserve the lazy 1.x → 2.x startup reset contract and every persisted key unchanged.

**Blocked by:** [01 Harden the capture transformer seam and CI gate](01-capture-seam-ci.md)

**Status:** ready-for-agent

- [ ] Public storage access is split into cohesive domain modules (startup reset boundary/diagnostics, calibration and last-exported target persistence, editor/interaction preferences, and launch announcement/Play update preferences), while persistence internals remain ESLint-sealed.
- [ ] The active release announcement identifier lives in the release module rather than storage, and Play update preference hooks receive or derive announcement acknowledgement cleanly without hardcoding release metadata inside storage.
- [ ] Unused re-exports (language helpers) and unused hooks (`useHasSeenHelp`, if unreferenced outside its own test) are pruned without breaking `markHelpSeen` or compatibility storage behavior.
- [ ] Lazy MMKV initialization and all ADR 0001 startup reset guarantees remain intact: zero reads or writes against legacy `quick-panel` before Continue consent, idempotent retry on failure, and zero changes to `quick-panel-v2` keys or codecs.
- [ ] The capture transformer isolates every split storage module that touches MMKV against in-memory storage, verified by `npm run screenshots:test`.
- [ ] Existing persistence, startup reset, and compatibility tests pass against the domain interfaces, documentation is updated, and `npm run verify` passes.

[Specification](../spec.md) · [Ticket index](../README.md)
