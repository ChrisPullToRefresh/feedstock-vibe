---
name: create-branch-and-pr
description: >-
  Create a feature branch from the current work and open a GitHub pull request
  for it. Carries any uncommitted working-tree changes onto the new branch,
  commits them, pushes, and opens the PR with `gh`. ONLY use this skill when the
  user explicitly invokes it by name as /create-branch-and-pr. Do NOT trigger it
  from natural-language requests to branch, commit, push, or open a pull request
  — handle those directly instead.
---

# Create branch and PR

Takes the work that exists right now — usually uncommitted edits sitting on `main` —
and turns it into a feature branch with an open pull request.

**Invoke only on explicit request.** This skill runs when the user types
`/create-branch-and-pr`, and not otherwise. A conversational "can you open a PR for
this?" is not an invocation — do that work directly rather than loading this skill.

Arguments, all optional: a branch name, a PR title, and/or the flag `--draft`.
Infer anything not supplied. `/create-branch-and-pr fix-accent-color` uses that
branch name; a bare `/create-branch-and-pr` infers everything.

## 1. Survey before touching anything

Run these together:

```bash
git status --short
git branch --show-current
git log --oneline -5
gh auth status
```

Decide from the output:

- **Nothing to commit and no unpushed commits** — stop and say so. There is no PR to open.
- **Already on a non-default branch** — do not create a second branch. Reuse the
  current one: skip to step 4 and note to the user that you did.
- **`gh auth status` fails** — stop. Tell the user to run `gh auth login`; do not
  attempt the push.

## 2. Name the branch

Use the user's name if they gave one. Otherwise infer from the actual diff
(`git diff --stat` and skim `git diff`), not from the conversation topic.

Format: `<type>/<short-kebab-summary>` where type is `feat`, `fix`, `chore`,
`refactor`, or `docs`. Keep the summary under ~5 words. Examples:
`feat/producer-crud`, `fix/inbound-movement-validation`, `chore/accent-color`.

Verify it is free before using it: `git rev-parse --verify <name>` should fail.
If it exists, append `-2`, `-3`, and so on.

## 3. Branch and carry the changes over

`git switch -c <name>` keeps uncommitted changes with you — no stashing needed.

```bash
git switch -c <branch-name>
```

Then stage and commit. Stage deliberately rather than reaching for `git add -A`:
read `git status --short` and add the paths that belong to this change.

**Project gotcha:** `next dev` rewrites the agent instruction block in `AGENTS.md`.
If `AGENTS.md` shows as modified and you did not edit it, that is the dev server.
Include it in the commit — per the note in the file itself, committing it is what
keeps the tree clean; leaving it out just means it reappears on the next diff.

Commit message: a concise imperative subject line, a body only when the change
needs explaining, and this trailer:

```
Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
```

## 4. Confirm before it goes public

Push and PR creation are outward-facing and awkward to undo. Before pushing, show
the user the branch name, the PR title, and a one-line summary of the PR body, and
get a yes. Invoking this skill authorizes the overall push-and-open-PR flow, so
this is a single confirmation of the details — not a series of prompts, and not a
re-litigation of whether to open a PR at all.

Skip the confirmation only if the user already gave both branch name and title in
the invocation, or told you to go ahead without asking.

## 5. Push and open the PR

```bash
git push -u origin <branch-name>
gh pr create --base main --title "<title>" --body "$(cat <<'EOF'
## Summary
<1-3 bullets on what changed and why>

## Testing
<what you actually ran, or "Not tested" — never claim a check you did not run>

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

Add `--draft` if the user asked for a draft.

Base the PR body on the full set of commits going into the PR
(`git log main..HEAD`), not only the most recent one.

## 6. Report

Give the user the PR URL that `gh pr create` printed, plus the branch name. If
anything was left out — files you deliberately did not stage, a check you skipped —
say so plainly here rather than letting it pass silently.

## Failure modes

- **Push rejected, branch exists on remote** — someone else pushed the same name.
  Rename the local branch and push again; do not force-push.
- **`gh pr create` reports a PR already open for the branch** — surface the
  existing PR's URL instead of trying to create a duplicate.
- **No `origin` remote** — stop and tell the user. Do not invent one.
