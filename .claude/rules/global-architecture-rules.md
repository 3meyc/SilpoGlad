---
paths:
  - "src/**/*.ts"
  - "src/**/*.svelte"
---
<!-- Generated from .cursor/rules/Global-Architecture-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Source layout, layering, typing, state ownership, error handling and constants -->

# Global Architecture

1. **TypeScript only**: no `.js` source files. Config files that strictly require JS are the only exception.
2. **Strict mode**: `strict` stays enabled in `tsconfig.app.json`.
3. **Exports**: named exports only. `default` only where Vite or Svelte requires it (a `.svelte` component file, `svelte.config.js`, `vite.config.ts`).
4. **Path aliases**: `@app-types`, `@scripts`, `@consts`, `@stores`, `@helpers`, `@services`, `@lib` — defined in `vite.config.ts` and mirrored in `tsconfig.app.json`. Use them instead of deep relative paths. Adding an alias means editing both files.
5. **Layering**: UI in `src/lib/` and `src/App.svelte`; state in `src/scripts/stores/`; orchestration in `src/scripts/services/`; pure logic in `src/scripts/helpers/`; consts, types and utils under `src/scripts/`. The app entry point is `src/main.ts`.
6. **Component logic**: no business logic inside Svelte components — extract it to a service, store, or helper.
7. **No `any`**: forbidden. Use `unknown` and narrow it.
8. **Explicit returns**: every function in `src/scripts/helpers/`, `src/scripts/services/`, and `src/scripts/utils/` declares its return type.
9. **Naming**: PascalCase for Svelte component identifiers, camelCase for variables and functions, UPPER_SNAKE_CASE for constants, kebab-case for files and folders.
10. **UI folders**: reusable UI lives in feature folders under `src/lib/components/`. Do not leave loose domain logic at the root of `src/lib/`.

Styling conventions — square corners, non-selectable button labels, brand tokens — live in `.cursor/rules/UI-Styling.mdc`, which loads on the same files.

# State

1. Global state lives in `src/scripts/stores/*.svelte.ts` as Svelte 5 rune modules (`const x = $state(...)` plus named mutators). These are **not** Svelte 4 writable stores.
2. Component-level state stays local. For shared local state, prefer `setContext` / `getContext` over prop drilling.
3. Rune semantics — when to reach for `$state`, `$derived`, or `$effect` — are in `.cursor/rules/Svelte-5-Runes-Mode-Rules.mdc`.

# Error handling

1. **No silent failures**: empty catch blocks are forbidden. Handle, rethrow, or log with context.
2. **Custom errors**: use custom `Error` subclasses for specific business-logic failures.
3. **User feedback**: a failed action must be visible in the UI, not only in the console.

# Constants and configuration

1. No magic values. Timeouts, thresholds, sizes and config strings belong in `src/scripts/consts/`, not inline at the call site.
