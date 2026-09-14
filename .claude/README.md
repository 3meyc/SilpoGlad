<!-- Generated from .cursor/ + scripts/sync-agent-config.mjs by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Claude Code layer (generated)

Claude Code reads `CLAUDE.md`, `.claude/rules/`, and `.claude/skills/`. It does **not**
read `AGENTS.md`, `.cursor/rules/`, or `.cursor/skills/`. This folder is the mirror that
closes that gap.

| Path                 | Source of truth                       |
| -------------------- | ------------------------------------- |
| `.claude/rules/*.md` | `.cursor/rules/*.mdc`                 |
| `.claude/skills/**`  | `.cursor/skills/**`                   |

Do not edit files here. Edit the `.cursor/` source, then run:

```
pnpm run sync:agent-config
```

`pnpm run verify:agent-config` fails when this folder is out of date.

Full setup and the four supported IDE/OS branches: [../docs/ai-tooling.md](../docs/ai-tooling.md).
