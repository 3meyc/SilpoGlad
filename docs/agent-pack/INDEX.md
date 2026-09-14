# Agent pack index

Entry point for every implementation, refactor, or bug-fix task in this repository. Read this
file, pick one route, open **only** the documents that route lists.

## Triage order

1. **Name the task type.** Match the request against `task_types` in
   [task-routes.yaml](task-routes.yaml). If nothing matches cleanly, use the `triage` list in
   the same file.
2. **Open the route's `docs` only.** Do not read the whole pack. Three documents is a normal
   task; five is a large one.
3. **Load at most one recipe** from [recipes/README.md](recipes/README.md). Recipes are atomic
   step tables — following two at once means the task was mis-routed.
4. **Run the route's checks** before reporting done. The mapping from route to command lives in
   [VERIFICATION_GUIDE.md](VERIFICATION_GUIDE.md).

## Document map

| Document                                       | Answers                                                   |
| ---------------------------------------------- | --------------------------------------------------------- |
| [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)     | What the product is, who uses it, what ships today        |
| [ARCHITECTURE_MAP.md](ARCHITECTURE_MAP.md)     | Where code lives, which layer owns what, how data flows   |
| [DOMAIN_GLOSSARY.md](DOMAIN_GLOSSARY.md)       | What a domain noun means and how it relates to the others |
| [TASK_RECIPES.md](TASK_RECIPES.md)             | Which recipe covers a recurring change                    |
| [VERIFICATION_GUIDE.md](VERIFICATION_GUIDE.md) | Which checks to run for the area you changed              |
| [task-routes.yaml](task-routes.yaml)           | Machine-readable route table (docs + checks + skills)     |

## When the pack itself must change

Architecture paths (`src/scripts/stores/`, `src/scripts/services/`, `src/scripts/helpers/`,
`src/lib/`, `vite.config.ts`) changed without a matching `docs/agent-pack/` edit is a coupling
failure. Run `node scripts/verify-agent-pack-freshness.mjs --since=HEAD`, then update the
smallest doc set that closes the gap. Rule:
[`.cursor/rules/Agent-Pack-Maintenance.mdc`](../../.cursor/rules/Agent-Pack-Maintenance.mdc).

Structural integrity of the pack (route targets exist, recipes are indexed, anchors resolve) is
checked by `node scripts/verify-agent-pack.mjs`.
