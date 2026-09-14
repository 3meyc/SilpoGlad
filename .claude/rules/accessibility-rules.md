---
paths:
  - "src/**/*.svelte"
---
<!-- Generated from .cursor/rules/Accessibility-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Semantic HTML, keyboard operability, and no a11y ignore flags in Svelte components -->

# Accessibility

1. **No ignore flags**: `<!-- svelte-ignore a11y... -->` is forbidden unless no native HTML alternative exists. Fix the markup instead of silencing the warning.
2. **Semantic HTML**: `<button>` for actions, `<a>` for navigation. Do not attach click handlers to a `<div>`.
3. **Keyboard operability**: every custom interactive element takes `Tab` focus and responds to `Enter` / `Space`.
4. **Icon-only controls**: a button whose only content is an icon needs an `aria-label` (and usually a `title`). Decorative icons next to a visible caption take `aria-hidden="true"` instead — see `.cursor/rules/Lucide-Svelte-Rules.mdc`.
5. **Focus visibility**: never remove the focus ring without replacing it with an equally visible indicator.
