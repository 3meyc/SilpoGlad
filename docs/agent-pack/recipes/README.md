---
task_types: [new-feature, ui-component, app-state, pure-logic]
triggers: [recipe, change pattern]
depends_on: [task-routes.yaml, INDEX.md]
---

# Task recipes

Atomic patterns. Load **one** recipe. Routing: [task-routes.yaml](../task-routes.yaml).

## Recipe index {#recipe-index}

| Recipe                | File                                                 | Primary `task_types`          |
| --------------------- | ---------------------------------------------------- | ----------------------------- |
| Add UI Component      | [add-ui-component.md](add-ui-component.md)           | `ui-component`, `new-feature` |
| Add Store Or Service  | [add-store-or-service.md](add-store-or-service.md)   | `app-state`, `new-feature`    |
| Add Helper With Tests | [add-helper-with-tests.md](add-helper-with-tests.md) | `pure-logic`                  |

Every `.md` file in this folder must appear in the table above — `node scripts/verify-agent-pack.mjs`
fails on an unlisted recipe.
