---
name: lucide-svelte-icon-assistant
description: >-
  Icon accessibility and icon-lookup workflow for @lucide/svelte in this
  Svelte 5 project — the parts not already covered by the always-applying
  Lucide rule. Use when deciding aria-label placement for an icon, or finding
  the right icon name on lucide.dev.
---

<!-- Generated from .cursor/skills/lucide-svelte-icon-assistant/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Lucide Svelte Icon Assistant

Import strategy (individual named imports, no bulk import), sizing via the `size` prop, and
the stroke-width opt-in list are already stated in `.cursor/rules/Lucide-Svelte-Rules.mdc`
(loads on every `.svelte`/`.ts` touch) — not repeated here.

## Accessibility (not stated in the rule)

- **Decorative icons** (next to visible text): mark them `aria-hidden="true"` — the text already
  provides the accessible name.
- **Standalone icons** (no adjacent text): add `aria-label` to the parent interactive element,
  not to the icon itself.
- Never use an icon as the sole indicator of state without a text alternative or `aria-label`.

## Finding an icon

Browse the full set at [lucide.dev/icons](https://lucide.dev/icons); search by keyword, then
import the exact PascalCase name from `@lucide/svelte` (lucide.dev shows kebab-case, e.g.
`circle-check` → `import { CircleCheck } from '@lucide/svelte'`).
