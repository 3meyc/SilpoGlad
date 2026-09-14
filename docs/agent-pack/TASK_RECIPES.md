---
triggers: [recipe index, recurring change]
depends_on: [recipes/README.md, task-routes.yaml]
---

# Task recipes

Recipes are atomic step tables for recurring changes. Load **one**. If two seem to apply, the task
was mis-routed — go back to [task-routes.yaml](task-routes.yaml).

Full index with `task_types` mapping: [recipes/README.md](recipes/README.md).

| Recipe                                                    | Use when                                                    |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| [Add UI component](recipes/add-ui-component.md)           | A new reusable component under `src/lib/components/`        |
| [Add store or service](recipes/add-store-or-service.md)   | New shared state, or a flow that coordinates several pieces |
| [Add helper with tests](recipes/add-helper-with-tests.md) | A pure function that deserves unit tests                    |
