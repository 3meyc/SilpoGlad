---
paths:
  - "src/**/*.svelte"
  - "src/**/*.ts"
---
<!-- Generated from .cursor/rules/Lucide-Svelte-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Guidelines for correct @lucide/svelte icon usage in Svelte (prefer individual imports, use size prop for sizing, keep markup minimal, and avoid inline SVG duplication). -->

1. **Individual Imports**: Always import icons individually to support tree-shaking.
   ```typescript
   import { Search } from '@lucide/svelte';
   ```
2. **No Bulk Imports**: Never import the entire icon set (`import * as Icons ...`).
3. **Sizing**: Icon size must be controlled via the `size` prop, not CSS overrides.
4. **Stroke Weight**: Default Lucide stroke is `2`. Do **not** apply `strokeWidth={1.5}` (or SVG `stroke-width="1.5"`) globally. Use `1.5` only for **explicitly selected** icons where a thinner stroke improves sharpness at display size (typically native `24×24`), and keep the opt-in list in this rule so the exceptions stay visible.
   - **Opt-in in this repo:** none yet.
5. **SVG Duplication**: Do not use inline SVGs for standard icons; always use `@lucide/svelte` components.
6. **Markup Efficiency**: Do not wrap icons in unnecessary `<div>` or `<span>` elements.

Button-label non-selectability is a separate concern already stated in `.cursor/rules/UI-Styling.mdc` § Button label selection (same glob, loads alongside this rule) — not restated here.
