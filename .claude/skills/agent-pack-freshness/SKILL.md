---
name: agent-pack-freshness
description: >-
  Agent-pack doc coupling via the local freshness script, plus Fallow CLI audit
  when the user asks to run fallow / agent-pack freshness, or before PR/release.
  Do not run fallow audit on every task finish; commit-messages runs audit
  unless -no-fallow. Use for architecture-path doc checks, explicit “run fallow”,
  or fallow audit --base main before PR/release.
---

<!-- Generated from .cursor/skills/agent-pack-freshness/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Agent-pack freshness (Fallow CLI)

## When to use

| Trigger | What to run |
|---------|-------------|
| Architecture paths changed (see `.cursor/rules/Agent-Pack-Maintenance.mdc`) and finishing a coding task | **Cheap only:** `node scripts/verify-agent-pack-freshness.mjs --since=HEAD` (and `node scripts/verify-agent-pack.mjs` if agent-pack files changed). Do **not** auto-run `fallow audit`. |
| User asks explicitly: “run fallow”, `/fallow`, `/agent-pack-freshness`, or “agent-pack freshness” with audit | Full workflow below (local script + `fallow audit`) |
| `/commit-messages` (default) | Handled by commit-messages skill: `fallow audit --base HEAD` unless `-no-fallow` — do not duplicate here |
| Before PR / release | `fallow audit --base main` (or repo default base) — required gate |

Do **not** run `fallow audit` as a default end-of-task step on every implementation turn. That burns tokens; defer to commit-messages, an explicit “run fallow”, or PR/release.

Also useful locally:

```bash
node scripts/verify-agent-pack-freshness.mjs --since=HEAD
node scripts/verify-agent-pack-freshness.mjs --since=main --strict
```

`--since=HEAD` includes **staged, unstaged, and untracked** (non-ignored) paths so new architecture files count before `git add`.

## Parameters (explicit run)

Parse from `/agent-pack-freshness`, `/fallow`, or the user message.

| Param | Default | Include when |
|-------|---------|--------------|
| `audit` | **on** for explicit “run fallow” / full freshness | User asks to run fallow or full agent-pack freshness. Off when the request is clearly “freshness script only” / doc-coupling only. |
| `base` | `HEAD` for working-tree / commit prep; **`main` for PR/release** | User passes `base=main`, `base=HEAD`, names a ref, or says PR / release / before merge. |
| `docs` | **on** when `audit` is on | Run local freshness + `verify:agent-pack` around the audit. Skip only if user asks for audit-only. |

Examples: “run fallow” → `fallow audit --base HEAD` + short summary. “run fallow for PR” / `base=main` → `fallow audit --base main`. “freshness script only” → local script, no audit.

## Fallow CLI commands

Prefer the Fallow CLI. Do **not** rely on Fallow MCP for audit (MCP JSON is token-heavy). Prefer CLI stdout summarized into a short chat report.

### Audit (explicit, commit-messages, or PR/release)

| Command | When |
|---------|------|
| `fallow audit --base HEAD` | Explicit mid-work / commit prep (also default in `/commit-messages`) |
| `fallow audit --base main` | **Required** before PR / release (swap `main` for repo default base if different) |

`--base` / `--changed-since` accept any git ref (e.g. `HEAD`, `main`, `HEAD~5`). Use `--root` only when analyzing a sibling repo from another cwd.

`fallow audit` already covers what separate `fallow dead-code`, `fallow health`, and `fallow dupes` runs would report for changed files. Do not run those three as the default audit path.

### Optional

| Command | When |
|---------|------|
| `fallow list` | Confirm plugins / entry points / boundaries discovery if layering is unclear |
| `fallow list --boundaries` | After adding/moving files under zoned dirs or editing `.fallowrc.json` `boundaries` — confirm each zone has files and new paths classify correctly ([ARCHITECTURE_MAP.md#fallow-boundaries](../../docs/agent-pack/ARCHITECTURE_MAP.md#fallow-boundaries)) |
| `fallow dead-code` / `fallow health` / `fallow dupes` | Narrow debugging of one signal after `audit` fails |

Before creating a file in a zoned directory, optionally call Fallow MCP `guard` on the target path to see zone + allow list. Prefer the CLI for freshness and CI; MCP is advisory only. When using MCP, set `root` to this repo if the server cwd is elsewhere.

## Workflow

### A. Mid-task / finish (architecture paths, default)

1. **Local** — `node scripts/verify-agent-pack-freshness.mjs --since=HEAD`
2. **Local** — `node scripts/verify-agent-pack.mjs` when agent-pack or referenced anchors changed
3. **Update docs** if the freshness script or maintenance rule requires it (minimum: one recipe, ARCHITECTURE_MAP row, DOMAIN_GLOSSARY term, or `task_types` entry)
4. **Skip** `fallow audit` unless the user asked to run fallow

### B. Explicit “run fallow” / full freshness / PR-release

1. **Local** — `node scripts/verify-agent-pack-freshness.mjs --since=<base or HEAD>` (unless audit-only)
2. **Fallow** — `fallow audit --base HEAD` or, for PR/release, **`fallow audit --base main`**
3. **Preflight counter** — `node scripts/commit-messages-preflight-counters.mjs apply --run-fallow` (clears `noFallow` skip debt from `/commit-messages -no-fallow`)
4. **Local** — `node scripts/verify-agent-pack.mjs` when docs may need updates
5. **Update docs** — minimum: one recipe, ARCHITECTURE_MAP row, DOMAIN_GLOSSARY term, or `task_types` entry when coupling failed
6. **Boundaries** — if layer folders or `.fallowrc.json` `boundaries` changed: `fallow list --boundaries`, then refresh ARCHITECTURE_MAP § Fallow boundaries and the presentation summary

### Chat report after audit

Numbered list only — no full JSON:

1. **Verdict** — pass / warn / fail + base ref
2. **Counts** — one line
3. **Top findings** — up to 5 path + one-line actions (or “none”)

## Does not

- Replace `pnpm run check`, lint, test, or build
- Auto-edit agent-pack files
- Require Fallow MCP in any IDE (Cursor or Claude Code)
- Replace `/commit-messages` Fallow preflight (use `-no-fallow` there to skip)

## Requires

`fallow` on PATH when running audit. Install via the documented fallow-rs CLI installer if missing.
