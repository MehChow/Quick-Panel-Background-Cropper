---
name: no-prose
description: "Audit unstructured agent-facing Markdown, move mechanically enforceable rules into ESLint/types/tests, delete dead or duplicated prose, and keep only concise survivors."
disable-model-invocation: true
---

Audit agent-facing prose in the requested scope (default: named files or directory — audit one area at a time, not the whole repo blindly).

## 1. Inventory and classify

Record file line counts and byte sizes before edits. Classify every claim into:
- **Duplicates code/design:** Restates types, scripts, existing lints/tests, or visual details already held in `design/openpencil/qpbc-ui-revamp.fig`.
- **Mechanically enforceable:** Can be enforced by ESLint, TypeScript, a script, or a Jest test.
- **Irreducible judgment/policy:** Genuine workflow, safety, privacy, or domain invariant that automation cannot catch.

## 2. Enforce first, then delete prose

1. Delete claims that duplicate existing code, tests, lints, or OpenPencil design frames.
2. Convert mechanically enforceable claims into lints (with error messages naming the replacement), types, scripts, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely — never keep both.
3. Never delete operational, runtime, privacy, or release guardrails until real enforcing code exists and passes `npm run verify`.
4. Keep always-on root files (`AGENTS.md`) to concise survivors; keep task-specific details in on-demand skills or focused docs.

## 3. Report measurable savings

Run `npm run verify` (including `npm run check:links`) and report exact Markdown lines and bytes deleted per file.
