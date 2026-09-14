---
name: docs-review
description: >-
  Manual semantic review of project docs vs shipped code: incomplete or wrong
  agent-pack, presentation, and README surfaces that verify:agent-pack and
  freshness do not catch. Use when the user invokes /docs-review, asks for a
  docs gap review, freeze doc check, or glossary/README consistency pass.
  CHANGELOG is out of scope.
disable-model-invocation: true
---

<!-- Generated from .cursor/skills/docs-review/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Docs review (semantic gaps)

Manual, on-demand review — same invocation style as `commit-messages`. Complements (does not replace) `node scripts/verify-agent-pack.mjs` and `verify-agent-pack-freshness`.

## Parameters

Parse from `/docs-review` args or the user message. **Default: findings report only.**

| Param | Default | Include when |
|-------|---------|--------------|
| `report` | **on** | Always unless user asks only for another mode. Ranked findings + suggested file touches. |
| `since` | `main` (or repo `defaultBase` from `node scripts/git-branch-context.mjs`) | User passes `since=HEAD`, `since=main`, or names a ref. |
| `fix` | **off** | User passes `fix`, `apply`, or explicitly asks to edit docs. |

Examples: `/docs-review` → report vs default base. `/docs-review since=HEAD`. `/docs-review fix` → report then apply minimal doc edits.

**Never commit** unless the user explicitly asks to commit in the same request.

## In scope

| Surface | Role |
|---------|------|
| `docs/agent-pack/` | Behavior SoT: glossary, ARCHITECTURE_MAP, PROJECT_OVERVIEW, recipes, VERIFICATION_GUIDE, contracts |
| `docs/presentation/` | Newcomer summaries + SoT table in `docs/presentation/README.md` |
| Root `README.md` | “What it does” / known limitations |
| `docs/agent-pack/recipes/README.md` | Recipe index completeness (also covered structurally by verify) |
| Dual-doc links | Presentation pages ↔ agent-pack / glossary anchors (`.cursor/rules/Human-Presentation-Docs.mdc`) |

## Out of scope

1. **`CHANGELOG.md`** — always skip; do not review or rewrite.
2. **`docs/release-notes.*.md`** — skip unless the user explicitly includes release notes.
3. Code, tests, and config files (except as evidence that docs are wrong).
4. Replacing `verify:agent-pack` / freshness / Fallow — optionally run them as preflight; still do the semantic pass.

Temporary / defer-documented product surfaces: if the user (or an open plan) marks a feature **out of scope for documentation**, do not flag missing human/glossary coverage for it; still allow agent-pack architecture rows that name existing code.

## Workflow

1. **Base** — Resolve `since` (default: `node scripts/git-branch-context.mjs` → `defaultBase`, else `main`). Diff: `git diff --name-only <since>...HEAD` plus working tree vs HEAD when reviewing uncommitted work.
2. **Preflight (optional, cheap)** — `node scripts/verify-agent-pack.mjs` and `node scripts/verify-agent-pack-freshness.mjs --since=<since>` (or `HEAD` for uncommitted). Note structural failures separately from semantic findings.
3. **Evidence** — From the diff and/or current tip, list new or changed **product surfaces**: stores, services, views, settings fields, data contracts, glossary-worthy nouns. Skim ARCHITECTURE_MAP / recipes already touched in the diff.
4. **Status markers** — Search in-scope docs for `not shipped`, `Planned`, `(planned)`, `TODO` product claims. For each hit, verify against code (exports, services, recipes). Flag false “not shipped” / missing “shipped” as **blocker**.
5. **Glossary** — New domain nouns, modes, or relations in the tip → must appear in `DOMAIN_GLOSSARY.md` (short bullet + anchors if presentation will link). Flag missing relations (A XOR B, shared cache, lifecycle settings).
6. **Overview / architecture** — `PROJECT_OVERVIEW` views and primary flows; `ARCHITECTURE_MAP` store/service rows and feature tables must not contradict shipped behavior.
7. **READMEs + presentation** — Root `README.md` “What it does” / known limitations; `docs/presentation/README.md` SoT table rows for topics that gained behavior. No long recipe forks into presentation.
8. **Smoke / verification prose** — `VERIFICATION_GUIDE` manual smoke should mention major new user-facing surfaces when the tip added them (unless the user marked that surface doc-OOS).
9. **Output** — Emit the report (below). If `fix` is on, apply the smallest doc edits for **blocker** and clear **should-fix** items; re-run verify:agent-pack when agent-pack files change.
10. **Preflight counter** — `node scripts/commit-messages-preflight-counters.mjs apply --run-docs` (clears `noDocs` skip debt from `/commit-messages -no-docs`).

## Report format

Use numbered lists. No pasted diffs or bulk output (repo Agent-Output-Rules); fenced blocks only for runnable commands. Inline backticks for paths/ids only.

1. **Verdict** — one line: clean / gaps found / structural verify failed.
2. **Base** — ref used + whether working tree included.
3. **Blockers** — wrong or contradictory claims (especially false “not shipped”); missing SoT for a shipped user-facing surface in scope.
4. **Should-fix** — incomplete glossary, README/features lag, SoT table row missing, smoke checklist lag.
5. **Notes** — intentional doc-OOS, agent-only rows for temporary code, verify/freshness warnings already handled.
6. **Suggested touches** — file path + one-line action each (no patches in chat).

When clean: say so in one sentence; still mention preflight if it warned.

## Relationship to other skills

| Skill | Role |
|-------|------|
| `agent-pack-freshness` | Coupling: arch path changed ⇒ some agent-pack file changed; explicit “run fallow”; PR/release `fallow audit --base main` |
| `docs-review` (this) | Semantics: docs say the right thing about shipped behavior; READMEs + presentation included |
| `commit-messages` | Drafts a commit message; runs this skill first (report only) unless `-no-docs`; runs Fallow audit unless `-no-fallow`; skip counters in `preflight-counters.json` |

## Anti-patterns

1. Rewriting CHANGELOG “while you are here”.
2. Expanding documentation for surfaces the user marked temporary / doc-OOS.
3. Treating “any agent-pack file touched” as semantic completeness.
4. Dumping full file contents or unified diffs into chat.
5. Committing or opening a PR unless explicitly requested.
