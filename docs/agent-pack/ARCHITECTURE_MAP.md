---
triggers: [where does this live, layering, folder structure, aliases]
depends_on: [PROJECT_OVERVIEW.md]
anchor_files:
  - src/main.ts
  - src/App.svelte
  - src/ui.css
  - src/lib/components/
  - src/scripts/stores/
  - src/scripts/services/
  - src/scripts/helpers/
  - src/scripts/consts/
  - src/scripts/types/
  - vite.config.ts
---

# Architecture map

## Layers {#layers}

| Layer         | Path                                                              | Owns                                                  | May import                        |
| ------------- | ----------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------- |
| Shell         | `src/main.ts`                                                     | Mounting the app, importing global CSS                | Anything                          |
| UI            | `src/lib/`, `src/App.svelte`                                      | Markup, styling, local component state                | stores, services, helpers, consts |
| State         | `src/scripts/stores/`                                             | Shared reactive state as rune modules (`*.svelte.ts`) | services, helpers, consts         |
| Orchestration | `src/scripts/services/`                                           | Multi-step flows, I/O, coordination between stores    | stores, helpers, consts           |
| Pure logic    | `src/scripts/helpers/`                                            | Deterministic functions, unit-tested, no side effects | helpers, consts, types            |
| Config        | `src/scripts/consts/`, `src/scripts/types/`, `src/scripts/utils/` | Constants, shared types, tiny utilities               | consts, types                     |

The machine-checkable form of this table is the `boundaries` block in
[`.fallowrc.json`](../../.fallowrc.json). When you add or move a layer folder, update both, then
run `fallow list --boundaries`.

## Path aliases {#path-aliases}

Declared **twice** — in `vite.config.ts` (`resolve.alias`) for the bundler and in
`tsconfig.app.json` (`compilerOptions.paths`) for the type checker. Adding one means editing both;
an alias present in only one place resolves at dev time and fails `pnpm run check`.

| Alias        | Target                 |
| ------------ | ---------------------- |
| `@lib`       | `src/lib`              |
| `@scripts`   | `src/scripts`          |
| `@stores`    | `src/scripts/stores`   |
| `@services`  | `src/scripts/services` |
| `@helpers`   | `src/scripts/helpers`  |
| `@consts`    | `src/scripts/consts`   |
| `@app-types` | `src/scripts/types`    |

## Data flow {#data-flow}

1. A component calls an exported mutator from a store module, or a service function.
2. The store mutates its `$state` object; every `$derived` that reads it recomputes.
3. Components re-render from `$derived` values. Components never write to a store's state object
   directly — only through the mutators the store exports.

Stores are plain modules, not Svelte 4 writable stores. A store file exports the state object plus
named functions that change it; see `src/scripts/stores/counter-store.svelte.ts` for the shape.

## Styling {#styling}

Global CSS lives in `src/ui.css`: Tailwind layer directives, the base background/foreground, and
the non-selectable button-label rule. Everything else is Tailwind utilities in component markup.
Design tokens (accent colours, `h-control`) are defined in `tailwind.config.js` `theme.extend`.

## Build outputs {#build-outputs}

`pnpm run build` emits a static bundle to `dist/` — `index.html` plus hashed JS and CSS assets.
Nothing else is generated into the tracked tree; declaration output from `tsc` is redirected to
`node_modules/.tmp/` by both tsconfigs.
