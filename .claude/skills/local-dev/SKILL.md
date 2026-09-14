---
name: local-dev
description: >-
  Create and publish a local git feature branch from a remote base (default
  origin/main), with Conventional Commits-style naming and ISSD-style task ids.
  Use when the user invokes /local-dev, asks to start a task branch, or mentions
  branching for PROJ-NNNN (e.g. ISSD-123).
disable-model-invocation: true
---

<!-- Generated from .cursor/skills/local-dev/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Local Dev Branch
Create a local branch from a synced remote base, then publish it with `git push -u origin <branch>`. Does **not** open PRs, commit, bump versions in files, or change git config.

Default **base** is `develop`. Default **title** is the project shorthand `SG` (do **not** include the package version).
## Parameters
Parse from `/local-dev` args or the user message.
| Param | Required | Default | Notes |
|-------|----------|---------|--------|
| `taskId` | **yes** | — | `PROJ-NNNN` (e.g. `ISSD-123`). See validation. |
| `base` | no | `develop` | Branch name on `origin` (e.g. `develop`, `main`). |
| `prefix` | no | `feat` | Conventional Commits type; see allowlist. |
| `title` | no | `{APP}` | `{APP}` = this repo’s shorthand (see below). Slugified for the branch segment. |
| `force` | no | off | Only when `origin/<branch>` already exists. |
| `remote` | no | `origin` | Remote name for fetch/push. |

**Branch template:** `{prefix}/{slugified-title}-{taskId}`

**This repo example:** `feat/SG-ISSD-123`

### Project identity (default title `{APP}`)

Resolve from `package.json` `name`:

| `package.json` `name` | Default title |
| --------------------- | ------------- |
| `silpoglad`           | `SG`          |

Unknown `name` → use `package.json` `name` as the `{APP}` slug (kebab-case as written).

## Validation (before any git command)
1. **taskId** — regex `^[A-Z][A-Z0-9]*-\d+$` (uppercase project key + hyphen + digits). Reject with a short reason if invalid.
2. **prefix** — must be one of: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
3. **Title normalization** (before slugify) — avoid doubling prefix / taskId when the user pastes a full branch-like string:
   1. If `title` starts with an allowlisted prefix followed by `/` (e.g. `feat/…`), strip that `{prefix}/` segment.
   2. If `title` ends with `-{taskId}` (exact task id), strip that suffix.
   3. Replace any remaining `/` with `-`.
4. **title slug** — trim; spaces → `-`; remove characters invalid in git ref segments (`~`, `^`, `:`, `?`, `*`, `[`, `\`, `..`, leading/trailing `.`); collapse repeated `-`.
5. **Full branch name** — length ≤ **255** characters after assembly.
6. **Default title** — map `package.json` `name` → `{APP}` (table above). Default title is **`{APP}` only** — do **not** read or bump `package.json` `version` for the title. Example: `SG` → branch `feat/SG-ISSD-123`.
## Working tree (uncommitted changes)

**Keep** uncommitted changes (staged, unstaged, and untracked) on the new branch. Do **not** stash, commit, or discard them as part of this workflow.

- Note in the plan whether `git status --porcelain` is non-empty and that those changes will move with `git checkout -b`.
- `git checkout -b <branch> <remote>/<base>` preserves the working tree when Git can apply it on top of the base tip.
- If checkout **fails** because changes conflict with `<remote>/<base>` → **fail** with the Git error; suggest the user resolve conflicts, commit, or manually stash — do not auto-stash.
## Confirmation (required)
Do **not** run branch-creation or push commands until the user confirms.
1. Present a **plan**: `remote`, base ref (`origin/<base>`), full new branch name, whether uncommitted changes will be kept (from `git status --porcelain`), and the exact git commands in order.
2. Call **AskQuestion** with:
   - **Proceed** (list first — default)
   - **Cancel**
   If AskQuestion is unavailable, ask the same two options in chat.
3. On **Cancel** or no confirmation: stop; do not create or push.
4. Do not claim Enter/Esc TTY behavior; chat/AskQuestion is the confirmation channel.
## Workflow (after confirmation)
Run **git-only** commands from the repository root.
1. `git fetch <remote>`
2. Verify `<remote>/<base>` exists (e.g. `git rev-parse --verify refs/remotes/<remote>/<base>`). If missing → **fail** with a clear message (do not substitute another base).
3. **Collision checks**
   - Local branch exists → **fail**.
   - `refs/remotes/<remote>/<branch>` exists → **fail** unless `force` is set; if `force`, use `git push --force-with-lease -u <remote> <branch>` only after explicit user intent via `force` param (never default force).
4. `git checkout -b <branch> <remote>/<base>` (uncommitted changes stay on the new branch when checkout succeeds)
5. `git push -u <remote> <branch>` (or force-with-lease when `force` and remote existed)
6. **Verify**: `git status`, `git branch -vv` (upstream set to `<remote>/<branch>`); confirm uncommitted files are still present if they were before checkout.
7. **Report**: branch name, upstream, summary of any uncommitted changes still in the tree. Suggest [commit-messages](../commit-messages/SKILL.md) footers e.g. `ref: #ISSD-123` for later commits.
## Safety
- Never `git push --force` / `--force-with-lease` unless `force` is set **and** remote branch already exists.
- Never change `git config`.
- Never stash, commit, amend, or run `version:patch` / `version:minor` / `version:major` as part of this workflow.
## Triggers
- `/local-dev ISSD-123`
- `/local-dev ISSD-123 base=develop prefix=fix title=my-slug`
- User: “create branch for ISSD-123”, “start local dev branch”
## Examples
See [examples.md](examples.md).
