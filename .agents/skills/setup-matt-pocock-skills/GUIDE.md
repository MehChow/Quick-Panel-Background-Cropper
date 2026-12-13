# Engineering skill configuration

Inspect the repository's existing tracker and documentation conventions. Confirm unresolved choices and show proposed changes before modifying shared configuration. Keep existing instruction files and unrelated content intact. Update the relevant Agent skills section in place. If neither AGENTS.md nor CLAUDE.md exists, confirm the preferred destination.

Record the chosen workflow in docs/agents/issue-tracker.md, using [GitHub](issue-tracker-github.md), [GitLab](issue-tracker-gitlab.md), [local Markdown](issue-tracker-local.md) or the user's tracker conventions. Keep external PR triage off unless requested.

Use [domain.md](domain.md) for docs/agents/domain.md and [triage-labels.md](triage-labels.md) for docs/agents/triage-labels.md when triage is installed. Preserve the existing glossary layout. Creating remote labels requires explicit authorization.

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary of the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout: "single-context" or "multi-context"]. See `docs/agents/domain.md`.
```

Include the `### Triage labels` sub-block, and write `docs/agents/triage-labels.md`, only when `triage` is installed. When it isn't, both are omitted.

Report configured files and remaining setup needs.
