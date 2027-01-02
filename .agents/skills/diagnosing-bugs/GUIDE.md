# Diagnosing defects

Protect credentials and personal data. Keep credentials in environment variables and redact sensitive commands, logs, headers and captured artifacts before sharing. Obtain permission before adding production instrumentation.

Identify the exact symptom and affected path. Prefer a reproducible test, fixture, trace or measurement that distinguishes the failure from success. For intermittent failures, compare reproduction rates under similar conditions. For performance issues, measure a representative baseline.

Use the strongest available evidence to distinguish plausible causes. If reproduction is unavailable, continue useful source analysis, label hypotheses and explain what evidence is missing. Use [the manual reproduction template](scripts/hitl-loop.template.sh) only when human interaction is essential.

For a requested repair, add a regression test at a boundary that exercises the real failure when feasible. Verify the original scenario after the fix, compare performance under the same conditions where relevant, and remove temporary instrumentation you introduced. Report the cause, evidence, changes and remaining gaps.
