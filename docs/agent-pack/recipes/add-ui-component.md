---
id: add-ui-component
task_types: [ui-component, new-feature]
triggers: [new component, reusable UI, button, panel]
depends_on: [ARCHITECTURE_MAP.md]
anchor_files:
  - src/lib/components/action-button/action-button.svelte
  - src/lib/components/app-shell/app-shell.svelte
  - src/ui.css
  - tailwind.config.js
---

# Add UI Component

## Steps {#add-ui-component}

| Step | Action                                                                                                                                                      |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Create `src/lib/components/<kebab-name>/<kebab-name>.svelte`. One component per file; the folder name matches the file name.                                |
| 2    | Declare props through a `Props` interface and `const { ... }: Props = $props()`. Give every prop an explicit type; never mutate a prop.                     |
| 3    | Pass slot content as a `Snippet` prop and render it with `{@render children()}`. Do not use the Svelte 4 slot element.                                      |
| 4    | Style with Tailwind utilities only. Reach for a token from `tailwind.config.js` (`accent`, `h-control`) before writing an arbitrary value. No `rounded-*`.  |
| 5    | Use semantic elements: `<button>` for actions, `<a>` for navigation. An icon-only control needs `aria-label`; a decorative icon takes `aria-hidden="true"`. |
| 6    | Keep business logic out. Anything beyond formatting for display belongs in a helper or a service.                                                           |
| 7    | Import it through the `@lib` alias, not a relative path.                                                                                                    |

## Verification

[VERIFICATION_GUIDE.md § UI change](../VERIFICATION_GUIDE.md#ui-change).

## Anti-patterns

1. A `div` with a click handler instead of a `button`.
2. Copying a `rounded-lg` example from generic Tailwind docs — radius tokens are `0` here.
3. Splitting a component only to get under a line count; extract logic, not markup.
