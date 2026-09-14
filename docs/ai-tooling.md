# AI tooling (Cursor + Claude Code)

This repository supports two AI IDEs on two operating systems — four working branches:

| Branch         | Entry doc   | Rules                 | Skills              | Shell      |
| -------------- | ----------- | --------------------- | ------------------- | ---------- |
| Windows+Cursor | `AGENTS.md` | `.cursor/rules/*.mdc` | `.cursor/skills/**` | PowerShell |
| Windows+Claude | `CLAUDE.md` | `.claude/rules/*.md`  | `.claude/skills/**` | PowerShell |
| macOS+Cursor   | `AGENTS.md` | `.cursor/rules/*.mdc` | `.cursor/skills/**` | zsh        |
| macOS+Claude   | `CLAUDE.md` | `.claude/rules/*.md`  | `.claude/skills/**` | zsh        |

The two IDEs share **no** config paths. Claude Code reads `CLAUDE.md`, `.claude/rules/`, and
`.claude/skills/`; it never reads `AGENTS.md`, `.cursor/rules/`, or `.cursor/skills/`. Rather
than maintain two packs, the repository keeps one source of truth and generates the other.

## Layout

| Path                            | Role                         | Edit? |
| ------------------------------- | ---------------------------- | ----- |
| `AGENTS.md`                     | Shared agent guide           | Yes   |
| `CLAUDE.md`                     | `@AGENTS.md` + Claude notes  | Yes   |
| `.cursor/rules/*.mdc`           | Rules — **source of truth**  | Yes   |
| `.cursor/skills/**`             | Skills — **source of truth** | Yes   |
| `.claude/rules/*.md`            | Generated mirror             | No    |
| `.claude/skills/**`             | Generated mirror             | No    |
| `scripts/sync-agent-config.mjs` | Generator + drift check      | Yes   |

`CLAUDE.md` pulls the shared guide in with a `@AGENTS.md` import on its first line, then adds
Claude-only notes (tool-name mapping, generated-layer warning). Nothing is duplicated by hand.

Generated files are **committed**, so a fresh clone works in either IDE with no setup step.
Each carries a banner naming its source. `.claude/` is in `.prettierignore` alongside
`.cursor/`.

### Why generated files, not a symlink

`ln -s .cursor/skills .claude/skills` would be less code, but creating a symlink on Windows
requires Administrator privileges or Developer Mode — it would break the Windows+Claude branch.
The generator is pure Node with no shell out, and normalizes line endings when comparing, so it
behaves identically on both OS branches.

## Commands

| Command                        | Use                                                            |
| ------------------------------ | -------------------------------------------------------------- |
| `pnpm run sync:agent-config`   | Regenerate `.claude/` after editing `.cursor/` rules or skills |
| `pnpm run verify:agent-config` | Fail on drift — run before PR/release                          |

Both are `node scripts/sync-agent-config.mjs` under the hood; prefer `node scripts/…` directly
in agent terminals to avoid npm's `npm_config_devdir` warning.

The generator also deletes orphans: a rule or skill removed from `.cursor/` disappears from
`.claude/` on the next sync, and `--check` reports it as `stale`.

## Frontmatter dialect

Write the Cursor dialect in `.cursor/rules/*.mdc`; the generator translates:

| Cursor `.mdc`                 | Claude `.md`    | Effect                             |
| ----------------------------- | --------------- | ---------------------------------- |
| `alwaysApply: true`           | no `paths:` key | Loads every session                |
| `globs: [...]`                | `paths: [...]`  | Loads when a matching file is read |
| `description:` only, no globs | _not generated_ | No Claude equivalent               |

Both list and inline `globs` forms are parsed, and quotes are stripped. A `.mdc` file with no
frontmatter at all is treated as always-applied.

**Description-only rules do not port.** Cursor's agent-requested mode has no Claude Code
counterpart, so the sync prints a `WARN` and skips the file. Fix it by adding `globs:` (which
also improves Cursor auto-attach) or by moving the content into a skill. Prefer `globs:` over
`alwaysApply: true` for anything area-specific — path-scoped rules stay out of Claude's startup
context until a matching file is read, and Claude Code targets under 200 lines of always-loaded
instructions.

Skills need no conversion: `SKILL.md` with `name` + `description` frontmatter is the same format
in both IDEs, and `disable-model-invocation: true` means the same thing — user-invocable only,
which is why `/commit-messages`, `/docs-review`, and `/local-dev` behave identically.

## Writing content that works on all four branches

1. **Tool names differ by IDE.** Cursor's terminal tool is **Shell**, Claude Code's is **Bash**;
   write "Shell/Bash". `Read`, `Grep`, and `Edit` match.
2. **Shell syntax differs by OS, not IDE.** See [`.cursor/rules/Shell-Rules.mdc`](../.cursor/rules/Shell-Rules.mdc):
   PowerShell rejects `2>/dev/null`, Unix `grep`/`sed`/`awk`, and unquoted `@{upstream}`; zsh and
   bash accept them. Prefer `node scripts/count-lines.mjs` and `node scripts/git-branch-context.mjs`
   so one string works everywhere.
3. **Label IDE-only instructions** so the other IDE can skip them (e.g. the Cursor sparkle-button
   section in the `commit-messages` skill).
4. **Shared state stays in one place.** The `commit-messages` preflight counters live at
   `.cursor/skills/commit-messages/preflight-counters.json` (gitignored) and are written by
   `scripts/commit-messages-preflight-counters.mjs` on every branch — the skill in either IDE
   updates the same file. The generator never mirrors it.

## Maintenance

1. Edit `.cursor/rules/` or `.cursor/skills/`.
2. Run `pnpm run sync:agent-config`.
3. Commit `.cursor/` and `.claude/` in the same commit.
4. Before PR/release, run `pnpm run verify:agent-config`.

Rule: [`.cursor/rules/Agent-Config-Dual-IDE.mdc`](../.cursor/rules/Agent-Config-Dual-IDE.mdc)
(glob-scoped to `.cursor/**`, `.claude/**`, `AGENTS.md`, `CLAUDE.md`) restates this for agents in
both IDEs. Check row:
[VERIFICATION_GUIDE.md § Agent config](agent-pack/VERIFICATION_GUIDE.md#agent-config).
