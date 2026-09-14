# Agent guide (SilpoGlad)

**SilpoGlad** — a standalone Svelte 5 single-page application.

Single entry point for AI assistants working in this repository. **Cursor** loads this file
directly; **Claude Code** loads it through the `@AGENTS.md` import in [CLAUDE.md](CLAUDE.md). Both
IDEs on both Windows and macOS are supported — see [Dual-IDE agent config](#dual-ide-agent-config).

## Start here

1. Read [docs/agent-pack/INDEX.md](docs/agent-pack/INDEX.md) and match a route in
   [docs/agent-pack/task-routes.yaml](docs/agent-pack/task-routes.yaml).
2. Open only the docs listed for that route (do not read the whole pack by default).
3. For recurring work, load one recipe from
   [docs/agent-pack/recipes/](docs/agent-pack/recipes/README.md) (index:
   [TASK_RECIPES.md](docs/agent-pack/TASK_RECIPES.md)).
4. Before finishing, run the checks from
   [docs/agent-pack/VERIFICATION_GUIDE.md](docs/agent-pack/VERIFICATION_GUIDE.md) for the changed
   area.
5. When architecture changes, run the cheap freshness script
   (`node scripts/verify-agent-pack-freshness.mjs`) and `pnpm run verify:agent-pack`. Do **not**
   auto-run `fallow audit` every task — use `/commit-messages` (default audit unless
   `-no-fallow`), an explicit "run fallow", or **`fallow audit --base main`** before PR/release.

## Stack

| Concern         | Choice                                     |
| --------------- | ------------------------------------------ |
| UI framework    | Svelte 5, Runes mode only                  |
| Build / dev     | Vite (dev server on port 5173)             |
| Language        | TypeScript, `strict`                       |
| Styling         | Tailwind CSS v3, square corners by default |
| Icons           | `@lucide/svelte`                           |
| Unit tests      | Vitest (jsdom)                             |
| Package manager | pnpm                                       |
| Runtime         | Node.js 24.x                               |

This is a plain web app: no browser-extension host, no content scripts, no service worker.

## Where configuration lives

| Layer                | Location                                                      | Role                                                                                                           |
| -------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Project context      | `docs/agent-pack/`                                            | Domain, architecture, recipes                                                                                  |
| Task routing         | `docs/agent-pack/task-routes.yaml`                            | Task type → docs + checks                                                                                      |
| Cursor rules         | `.cursor/rules/`                                              | **Source of truth** for both IDEs: TypeScript, Svelte 5, testing, output policy, code formatting, per-OS shell |
| Claude Code entry    | `CLAUDE.md`                                                   | `@AGENTS.md` import + Claude-only notes                                                                        |
| Claude Code rules    | `.claude/rules/*.md`                                          | **Generated** from `.cursor/rules/*.mdc` — do not edit                                                         |
| Claude Code skills   | `.claude/skills/**`                                           | **Generated** from `.cursor/skills/**` — do not edit                                                           |
| Agent config sync    | `pnpm run sync:agent-config` / `pnpm run verify:agent-config` | Regenerate `.claude/` after editing `.cursor/`; `--check` fails on drift                                       |
| Line counts          | `node scripts/count-lines.mjs <paths>`                        | Cross-platform; use instead of `wc -l`                                                                         |
| Git branch context   | `node scripts/git-branch-context.mjs`                         | PR/commit prep. Use `node`, not `npm run` — agent terminals set `npm_config_devdir` and npm 11.2+ warns.       |
| Cursor skills        | `.cursor/skills/`                                             | Build, UI, branch, commit, docs-review workflows                                                               |
| Agent-pack freshness | `.cursor/skills/agent-pack-freshness/SKILL.md`                | Cheap freshness script mid-task; explicit "run fallow"; PR/release `fallow audit --base main`                  |
| Commit messages      | `.cursor/skills/commit-messages/SKILL.md`                     | Conventional Commits draft; docs-review unless `-no-docs`; Fallow audit unless `-no-fallow`                    |

Prefer `node scripts/verify-agent-pack.mjs` and `node scripts/verify-agent-pack-freshness.mjs`
over `npm run` in agent terminals (Cursor or Claude Code) when avoiding npm noise.

## Dual-IDE agent config {#dual-ide-agent-config}

`.cursor/rules/*.mdc` and `.cursor/skills/**` are canonical for **both** IDEs. Claude Code cannot
read them, so `.claude/rules/` and `.claude/skills/` are generated mirrors, committed so a fresh
clone works in either IDE with no setup step.

| Layer          | Cursor reads          | Claude Code reads    |
| -------------- | --------------------- | -------------------- |
| Entry document | `AGENTS.md`           | `CLAUDE.md`          |
| Rules          | `.cursor/rules/*.mdc` | `.claude/rules/*.md` |
| Skills         | `.cursor/skills/**`   | `.claude/skills/**`  |

1. Edit `.cursor/` only; never hand-edit `.claude/` (every file there carries a generated banner).
2. Run `pnpm run sync:agent-config`, then commit `.cursor/` and `.claude/` together.
3. `pnpm run verify:agent-config` fails on drift — run it before PR/release.
4. Rule frontmatter is translated: `alwaysApply: true` → no `paths:`; `globs:` → `paths:`. A
   description-only rule has no Claude equivalent and is skipped with a `WARN` — give it `globs:`
   or make it a skill.
5. Tool names differ: Cursor **Shell** = Claude Code **Bash**. Shell _syntax_ differs by OS, not
   IDE ([`.cursor/rules/Shell-Rules.mdc`](.cursor/rules/Shell-Rules.mdc)).

Full guide and per-branch matrix: [docs/ai-tooling.md](docs/ai-tooling.md). Rule:
[`.cursor/rules/Agent-Config-Dual-IDE.mdc`](.cursor/rules/Agent-Config-Dual-IDE.mdc).

## Architecture in one paragraph

UI lives in `src/lib/components/` and `src/App.svelte`; shared reactive state in
`src/scripts/stores/` as rune modules (`*.svelte.ts`); orchestration in `src/scripts/services/`;
pure, unit-tested logic in `src/scripts/helpers/`; constants and shared types under
`src/scripts/consts/` and `src/scripts/types/`. Path aliases are declared **twice** — in
`vite.config.ts` and `tsconfig.app.json` — and adding one means editing both. Details:
[ARCHITECTURE_MAP.md](docs/agent-pack/ARCHITECTURE_MAP.md).

## Verification

Run the checks from [VERIFICATION_GUIDE.md](docs/agent-pack/VERIFICATION_GUIDE.md) for the changed
area before finishing. Run `pnpm run verify:agent-pack` when agent-pack files change. Domain-term,
enum, or identity changes → update
[DOMAIN_GLOSSARY.md](docs/agent-pack/DOMAIN_GLOSSARY.md).

## Doc freshness (Fallow CLI)

When architecture files change, run `node scripts/verify-agent-pack-freshness.mjs` (cheap coupling
check). Run `fallow audit` via `/commit-messages` (default, `--base HEAD`), an explicit "run
fallow", or **`fallow audit --base main`** before PR/release — see VERIFICATION_GUIDE
§ Agent-pack freshness.

## Language

Use English in assistant chat unless the user requests Ukrainian.

## Human docs

Newcomers start at [docs/presentation/](docs/presentation/README.md). Agents keep using
[docs/agent-pack/](docs/agent-pack/INDEX.md). Presentation **links** to the agent pack — it does
not fork long recipes. Behavior change → update agent-pack first, then refresh the matching
presentation summary. Rule:
[`.cursor/rules/Human-Presentation-Docs.mdc`](.cursor/rules/Human-Presentation-Docs.mdc).

- [docs/presentation/](docs/presentation/README.md) — newcomer pack
- [README.md](README.md) — setup and build
- [docs/ai-tooling.md](docs/ai-tooling.md) — Cursor + Claude Code agent config
- [CHANGELOG.md](CHANGELOG.md) — English changelog
