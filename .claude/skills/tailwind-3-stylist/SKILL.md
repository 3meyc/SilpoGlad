---
name: tailwind-3-stylist
description: >-
  Project-specific Tailwind v3 conventions not covered by the always-loaded rule —
  brand token lookup and the page body / scrollbar pattern. Use when styling a
  Svelte component and the token/scrollbar convention in
  `.cursor/rules/UI-Styling.mdc` isn't enough on its own.
---

<!-- Generated from .cursor/skills/tailwind-3-stylist/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Tailwind 3 Stylist

General Tailwind v3 usage (utility-first, no arbitrary values, component extraction) and this
project's brand tokens / square-corners policy are already stated in
`.cursor/rules/UI-Styling.mdc` (loads on every `.svelte`/`.ts`/`.css` touch) — not repeated
here. This skill is only the extra detail that rule leaves out.

**Reminder:** `tailwind.config.js` sets all `borderRadius` tokens to `0` in this repo. Do not
copy `rounded-lg` / `rounded-full` / `rounded-sm` examples from generic Tailwind docs or
training data — they render with no visible rounding here, and reintroducing them is exactly
what `UI-Styling.mdc` § Square corners forbids.

## Page body pattern

Content-sized width and height; let one outer pane own the scroll.

```svelte
<div class="flex min-w-0 flex-col gap-4">
  <!-- section content — no outer p-4; avoid flex-1 min-h-0 overflow-y-auto fill columns -->
</div>
```

See `UI-Styling.mdc` § Scrollbars for the full no-`scrollbar-gutter: stable` / bounded-scrollport
rule this pattern depends on.

## Token lookup

Read `tailwind.config.js` `theme.extend` before introducing a colour or size. If the value you
need is not there, add a named token rather than an arbitrary value — one edit in the config
beats a hex literal repeated across components.
