---
paths:
  - "**/*.svelte"
  - "**/*.svelte.ts"
---
<!-- Generated from .cursor/rules/Svelte-5-Runes-Mode-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Enforces Svelte 5 Runes-only patterns (no legacy $: reactivity) when working on Svelte component files and related Svelte module files. -->

1. **Runes Mode Only**
   Use Svelte 5 runes exclusively. Legacy reactivity (`$:`) is strictly forbidden.

2. **Core Reactivity Primitives**
   - Use `$state(initialValue)` for local reactive state.
   - Use `$derived(expression)` for computed values (must be pure, no side effects).
   - Use `$effect(fn)` for side effects (DOM interaction, logging, subscriptions, etc.).
   - Do NOT mix responsibilities:
     - `$derived` = pure computation only
     - `$effect` = side effects only

3. **Props**
   - Treat props as immutable.
   - Never mutate props directly.
   - If mutation is needed, create a local `$state` copy.

4. **State Management**
   - Prefer local `$state` for component-level state.
   - Use shared modules or context for cross-component state.
   - Avoid stores unless truly necessary for global/shared state.

5. **Template Logic**
   - Keep templates declarative and minimal.
   - Move complex logic, branching, and calculations into `<script>` using `$derived`.

6. **Composability**
   - One component per file.
   - Extract reusable logic into functions or modules instead of bloating components. Business logic belongs in `src/scripts/helpers/` (pure, unit-tested), orchestration in `src/scripts/services/`, shared state in `src/scripts/stores/`.
   - **200 lines is a smell threshold, not a cap.** Crossing it means look for logic that belongs in a helper — not that the component must be split. Do not split a component to hit a line count: prop-drilling and cross-file indirection cost more to read, test, and edit than length does.
   - The enforced budgets are the Fallow `health` gates in `.fallowrc.json` (`maxCyclomatic`, `maxCognitive`, `maxCrap`) plus duplicate detection. Those are machine-checkable — run them instead of guessing from file size.

7. **Effects & Lifecycle**
   - Prefer `$effect` over lifecycle hooks.
   - Use `onMount` ONLY when:
     - You need direct DOM access
     - You depend on browser-only APIs that must not run during SSR
   - Clean up side effects inside `$effect` via return functions.

8. **Type Safety**
   - No `implicit any`.
   - Always define explicit types/interfaces for props and state.
   - Strongly type `$state` and `$derived` where applicable.

9. **Reactivity Rules**
   - All reactive dependencies must be explicitly referenced inside `$derived` or `$effect`.
   - Avoid hidden dependencies or side effects in derived values.
   - Do not mutate objects/arrays in place without reassigning if reactivity must trigger.

10. **Data Flow**
    - Keep data flow predictable and one-directional.
    - Derive everything possible instead of duplicating state.
    - Minimize writable state; prefer computed state via `$derived`.
