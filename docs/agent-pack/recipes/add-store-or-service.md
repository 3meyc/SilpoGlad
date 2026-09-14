---
id: add-store-or-service
task_types: [app-state, new-feature]
triggers: [shared state, rune store, service, orchestration]
depends_on: [ARCHITECTURE_MAP.md, DOMAIN_GLOSSARY.md]
anchor_files:
  - src/scripts/stores/counter-store.svelte.ts
  - src/scripts/types/counter.ts
  - src/scripts/consts/app.ts
---

# Add Store Or Service

Choose the layer first: **state that components read** is a store; **a multi-step flow with I/O
or sequencing** is a service. A service holds no state of its own.

## Steps — store {#add-store}

| Step | Action                                                                                                                                                            |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Declare the shape in `src/scripts/types/<name>.ts` and export it as an interface or type alias.                                                                   |
| 2    | Create `src/scripts/stores/<name>-store.svelte.ts`. The `.svelte.ts` extension is required — runes do not compile in a plain `.ts` file.                          |
| 3    | Hold state in one module-level `const state = $state<Shape>(...)` and export it read-side under a descriptive name.                                               |
| 4    | Export a named mutator per operation, each with an explicit return type. Components must not assign to the state object directly.                                 |
| 5    | Export a `reset()` so tests can restore a clean slate in `beforeEach`.                                                                                            |
| 6    | Put magic numbers in `src/scripts/consts/`, not inline at the call site.                                                                                          |
| 7    | Record the new noun in [DOMAIN_GLOSSARY.md](../DOMAIN_GLOSSARY.md), and add a row to [ARCHITECTURE_MAP.md](../ARCHITECTURE_MAP.md) if it is a new layer boundary. |

## Steps — service {#add-service}

| Step | Action                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Create `src/scripts/services/<name>.service.ts` with named exports and explicit return types.                                      |
| 2    | Keep the service stateless: read from stores, call helpers, write back through store mutators.                                     |
| 3    | Handle every failure path. An empty catch block is forbidden — rethrow with context, or surface the failure through a store field. |
| 4    | Make the failure visible in the UI, not only in the console.                                                                       |

## Verification

[VERIFICATION_GUIDE.md § Full check set](../VERIFICATION_GUIDE.md#full-check-set). Architecture
paths changed, so also run
[§ Agent-pack freshness](../VERIFICATION_GUIDE.md#agent-pack-freshness).

## Anti-patterns

1. A store that imports a service which imports it back.
2. Business logic inside a `.svelte` file because it was only a few lines.
3. `$effect` used to derive a value — that is what `$derived` is for.
