---
name: debugging-productivity-companion
description: >-
  Diagnose and fix runtime errors, build failures, and performance issues in this
  Svelte 5 + Vite single-page app. Provides optimization tips for Tailwind,
  Svelte components, and app architecture. Use when encountering errors, slow
  builds, bundle bloat, or when requesting reusable scaffolding and workflow
  improvements.
---

<!-- Generated from .cursor/skills/debugging-productivity-companion/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Debugging & Productivity Companion

## Error resolution

### Svelte 5 runes

| Symptom                | Likely cause                              | Fix                                                                                  |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `$state is not defined` | Wrong file extension                     | Runes work in `.svelte` and `.svelte.ts` files only — rename the module               |
| `Cannot mutate a prop` | Direct prop mutation                      | Copy the prop into a local `$state()` before mutating                                 |
| `$derived` not updating | Dependency is not reactive               | Verify the source is `$state()` or `$derived()`; plain variables never trigger updates |
| `$effect` infinite loop | Effect writes to its own dependency      | Move the write into an event handler, or guard it with a condition                    |
| State lost after reassign | Whole `$state` object replaced          | Mutate fields on the proxied object, or reassign and re-export consistently            |

### Vite / build

| Symptom                        | Likely cause                          | Fix                                                        |
| ------------------------------ | ------------------------------------- | ---------------------------------------------------------- |
| `process is not defined`       | `process.env` in client code          | Switch to `import.meta.env.VITE_*`                          |
| HMR not reflecting changes     | Stale module cache                    | Restart the dev server; clear `node_modules/.vite`          |
| Alias resolves in dev, not in `check` | Alias only in `vite.config.ts` | Mirror it in `tsconfig.app.json` `paths`                    |
| Large bundle warning           | Unintended dependency inclusion       | Tree-shake or lazy-load the heavy module with dynamic `import()` |

### Tests

| Symptom                          | Likely cause                        | Fix                                                         |
| -------------------------------- | ----------------------------------- | ----------------------------------------------------------- |
| `document is not defined`        | Test needs a DOM                    | `vite.config.ts` sets `test.environment: "jsdom"` — confirm it still does |
| Component test sees stale state  | Rune module state shared across tests | Reset the store in `beforeEach` via its exported reset function |

## Optimization advice

### Tailwind

- **Purge coverage**: the `content` globs in `tailwind.config.js` must cover every template file, `index.html` included.
- **Avoid `@apply` chains**: prefer utility classes in markup; extract a Svelte component rather than a CSS abstraction.
- **Group semantically**: `flex items-center gap-2` reads better than scattered positioning utilities.

### Svelte components

- **Minimize `$effect`**: prefer `$derived()` for computed values; reserve `$effect` for DOM side effects and subscriptions.
- **Avoid deep reactivity**: keep `$state` objects shallow; restructure nested state into flat shapes.
- **Component size**: 200 lines is a smell threshold, not a cap — past it, look for business logic that belongs in `src/scripts/helpers/`, and only extract child components when they have a real boundary. The enforced budgets are the Fallow `health` gates in `.fallowrc.json`.
- **Keyed each blocks**: always use `{#each items as item (item.id)}` to avoid unnecessary DOM churn.

### App performance

- **Lazy-load heavy views**: use dynamic `import()` for anything not needed at first paint.
- **Debounce observers and inputs**: wrap `MutationObserver` / `ResizeObserver` callbacks and search inputs with a debounce (150–300 ms); the shared window is `FILTER_DEBOUNCE_MS` in `src/scripts/consts/app.ts`.
- **Move heavy computation off the main thread**: a Web Worker beats blocking the render loop once work exceeds a frame.

## Scaffolding

### Rune store module (`src/scripts/stores/*.svelte.ts`)

```typescript
const state = $state<{ items: string[] }>({ items: [] });

export const itemsStore = state;

export function addItem(item: string): void {
  state.items = [...state.items, item];
}

export function reset(): void {
  state.items = [];
}
```

### Debounced observer

```typescript
export function observeResize(target: Element, onResize: () => void): () => void {
  let timer: number | undefined;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(onResize, 200);
  });
  observer.observe(target);
  return () => observer.disconnect();
}
```

## Workflow tips

- **Fast iteration**: keep the Vite dev server running; it hot-swaps component edits without losing app state.
- **Source maps**: enable `build.sourcemap: true` in `vite.config.ts` while chasing a production-only stack trace, and turn it back off.
- **Narrow the check**: `pnpm run check` runs `svelte-check` plus the node tsconfig — read the first error, not the last.
- **Lighthouse**: audit periodically for accessibility and performance baselines.
