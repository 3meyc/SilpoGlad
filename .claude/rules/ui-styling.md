---
paths:
  - "src/**/*.svelte"
  - "src/**/*.ts"
  - "src/**/*.svelte.ts"
  - "src/**/*.css"
---
<!-- Generated from .cursor/rules/UI-Styling.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     UI styling — Tailwind conventions, square corners by default, non-selectable button labels, thin scrollbars -->

# UI Styling

## Tailwind conventions

1. **Utility first**: use Tailwind utility classes for styling. Avoid custom CSS unless necessary.
2. **No inline styles**: avoid the `style` attribute; use Tailwind classes.
3. **Component extraction**: extract repeated utility patterns into reusable Svelte components under `src/lib/components/`.
4. **Minimal config**: keep `tailwind.config.js` lean. Brand colors and control sizing live in `theme.extend` — do not scatter hex arbitrary values when a token exists.
5. **No arbitrary values**: avoid `bg-[#2f7d4f]`, `h-[38px]` and similar when a theme token exists (see Brand tokens below).
6. **Semantic grouping**: keep class order readable (`flex items-center gap-2`), and let `prettier-plugin-tailwindcss` sort.

The UI uses **square corners everywhere by default**. Rounded corners are not part of the design language unless a task explicitly calls for them on a named element.

## Brand tokens and control size

Defined in `tailwind.config.js` — prefer these over hex arbitrary values:

| Token                                     | Use                                     |
| ----------------------------------------- | --------------------------------------- |
| `accent` / `accent-soft` / `accent-hover` | Primary chrome, inputs, CTA hover       |
| `font-white`                              | Text on filled accent surfaces          |
| `state-red` / `state-amber` / `state-green` | Status and severity indicators         |
| `h-control` / `size-control`              | 38px shared control height              |

## Square corners

1. **No implicit rounding** — do not add Tailwind `rounded-*` utilities, `border-radius` in CSS, or inline radius styles unless the task explicitly requests rounding on that element.
2. **Tailwind tokens are zero** — `tailwind.config.js` sets every `borderRadius` theme value to `0`, so `rounded-md`, `rounded-lg` and friends produce no visible rounding.
3. **Explicit exceptions only** — when rounding is genuinely required, use an explicit value (`rounded-[4px]`) and say why in the change description. Do not reintroduce blanket `rounded-md` usage.
4. **Scope** — applies to components under `src/lib/` and shared styles in `src/ui.css`.

### Examples

- Panel, button, input, dropdown, modal shell → square corners (no radius classes).
- Scrollbar thumbs → square (no `border-radius` on track or thumb).

## Button label selection

1. **No selectable button text** — labels on `<button>` and `[role="button"]` must not be user-selectable. A drag that starts on a button otherwise selects its caption instead of registering as a click.
2. **Global rule** — enforced once in `src/ui.css` under `@layer base`. Do not restate it with ad-hoc `select-none` on every component.
3. **Do not weaken** — avoid `select-text` / `user-select: text` on buttons unless a specific control genuinely needs selectable content (almost never).

## Scrollbars

1. **Thin only** — scrollable regions use thin scrollbars (6px webkit track; `scrollbar-width: thin`). Do not leave OS-default thick scrollbars with arrow buttons.
2. **Square thumbs** — track and thumb stay square; see Square corners above.
3. **No reserved empty gutter** — do not set `scrollbar-gutter: stable`. Tracks stay transparent so space appears only when content actually overflows.
4. **Scroll one pane** — prefer scrolling a single content pane over nesting several `flex-1 min-h-0 overflow-y-auto` columns that each reserve a gutter when idle. A bounded pane may use an explicit `max-h-*` plus inner `overflow-y-auto` when a local scrollport is required.
