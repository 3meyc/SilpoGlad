---
paths:
  - ".cursor/rules/**"
  - ".cursor/skills/**"
  - ".claude/**"
  - "AGENTS.md"
  - "CLAUDE.md"
  - "scripts/sync-agent-config.mjs"
---
<!-- Generated from .cursor/rules/Agent-Config-Dual-IDE.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Cursor and Claude Code read different config paths; .cursor/ is the source of truth and .claude/ is generated — re-run the sync after editing rules or skills -->

# Dual-IDE agent config (Cursor + Claude Code)

Two IDEs read this repository, and they do **not** share config paths.

| Layer          | Cursor reads          | Claude Code reads    |
| -------------- | --------------------- | -------------------- |
| Entry document | `AGENTS.md`           | `CLAUDE.md`          |
| Rules          | `.cursor/rules/*.mdc` | `.claude/rules/*.md` |
| Skills         | `.cursor/skills/**`   | `.claude/skills/**`  |

Claude Code never reads `AGENTS.md`, `.cursor/rules/`, or `.cursor/skills/`. `CLAUDE.md`
imports `AGENTS.md` with `@AGENTS.md`, and `.claude/` is generated.

## Source of truth

1. **Edit `.cursor/` only.** `.cursor/rules/*.mdc` and `.cursor/skills/**` are canonical for
   both IDEs.
2. **Never hand-edit `.claude/rules/` or `.claude/skills/`.** Every file there carries a
   generated banner and is overwritten.
3. After any rule or skill edit, run `pnpm run sync:agent-config`, then commit `.cursor/` and
   `.claude/` together.
4. `pnpm run verify:agent-config` fails on drift. Run it before PR/release.

## Frontmatter dialect

The generator converts rule frontmatter; write the Cursor dialect and let it translate:

| Cursor `.mdc`                 | Claude `.md`    | Effect                             |
| ----------------------------- | --------------- | ---------------------------------- |
| `alwaysApply: true`           | no `paths:` key | Loads every session                |
| `globs: [...]`                | `paths: [...]`  | Loads when a matching file is read  |
| `description:` only, no globs | *not generated* | No Claude equivalent — see below   |

A description-only rule (Cursor's agent-requested mode) has no Claude Code counterpart. Give
it `globs:` so it maps to `paths:`, or move the content into a skill — the sync prints a
`WARN` and skips it otherwise. Prefer `globs:` over `alwaysApply: true` for anything
area-specific: path-scoped rules stay out of the startup context until they are needed.

## Writing portable rules and skills

1. **Tool names differ.** Cursor's shell tool is **Shell**; Claude Code's is **Bash**. Write
   "Shell/Bash" when a step must run as a terminal command. `Read` and `Grep` match in both.
2. **No IDE-only instructions** in shared content. Anything Cursor-specific (sparkle button,
   `preToolUse` hooks) must be labelled as such so the other IDE can skip it.
3. **Shell syntax is per-OS**, not per-IDE — see `.cursor/rules/Shell-Rules.mdc`.
4. Slash-invoked skills (`/commit-messages`, `/docs-review`, `/local-dev`) work in both:
   `disable-model-invocation: true` has identical meaning in Cursor and Claude Code.

Full setup and per-OS install steps: `docs/ai-tooling.md`.
