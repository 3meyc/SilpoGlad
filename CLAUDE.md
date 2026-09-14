@AGENTS.md

## Claude Code specifics

Everything above is the shared agent guide (`AGENTS.md`), which Cursor loads directly and Claude
Code loads through the import on the first line. The notes below apply to Claude Code only. Setup
and the supported IDE/OS branches: [docs/ai-tooling.md](docs/ai-tooling.md).

### Where your config comes from

`.cursor/rules/*.mdc` and `.cursor/skills/**` are the source of truth for both IDEs, and Claude
Code cannot read either. The paths you actually load are generated mirrors:

| You load             | Generated from        |
| -------------------- | --------------------- |
| `.claude/rules/*.md` | `.cursor/rules/*.mdc` |
| `.claude/skills/**`  | `.cursor/skills/**`   |

So when `AGENTS.md` or a doc points at `.cursor/rules/X.mdc` or `.cursor/skills/Y/SKILL.md`, read
that path as the canonical text — it is the same content you already have. Your skills are
`/agent-pack-freshness`, `/commit-messages`, `/debugging-productivity-companion`, `/docs-review`,
`/local-dev`, `/lucide-svelte-icon-assistant`, `/svelte-5-code-wrighter`, `/tailwind-3-stylist`,
`/vite-integration-specialist`.

**Never edit `.claude/rules/` or `.claude/skills/`.** Edit the `.cursor/` source, then run
`pnpm run sync:agent-config` and commit both trees. `pnpm run verify:agent-config` fails on drift;
run it before PR/release. Rule:
[.cursor/rules/Agent-Config-Dual-IDE.mdc](.cursor/rules/Agent-Config-Dual-IDE.mdc).

### Tool-name mapping

Shared rules and skills were written against Cursor's tool names. When a step says **Shell**, use
**Bash**. `Read`, `Grep`, and `Edit` mean the same thing in both. Instructions labelled Cursor-only
(the Source Control sparkle button, `preToolUse` hooks) do not apply here.

### Shell

`.cursor/rules/Shell-Rules.mdc` is per-OS, not per-IDE: PowerShell constraints apply on Windows
only, and Unix pipelines are fine on macOS/Linux. Check the host before composing a command, and
prefer `node scripts/count-lines.mjs` and `node scripts/git-branch-context.mjs` so one command
string works on every branch.

### Dev server

Start the Vite dev server through the Browser pane with the `dev` configuration in
[.claude/launch.json](.claude/launch.json) (port 5173), not through Bash. The `/dev`, `/build`, and
`/check` commands under `.claude/commands/` wrap the common runs.

### Output

`.claude/rules/agent-output-rules.md` loads every session and is strict: no pasted diffs or file
contents in chat, fenced blocks only for runnable commands, numbered lists by default, English
unless the user asks for Ukrainian. Apply changes through Edit/Write and describe them by path plus
line range instead.
