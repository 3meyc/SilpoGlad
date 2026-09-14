---
triggers: [what should I run, checks, verification]
depends_on: [task-routes.yaml]
---

# Verification guide

Run the section that matches what you changed, not the whole page. The route you picked in
[task-routes.yaml](task-routes.yaml) names its sections under `verification_sections`.

## Full check set {#full-check-set}

The default gate before finishing a feature-sized change:

```bash
pnpm run check && pnpm run lint && pnpm run test && pnpm run build
```

1. `pnpm run check` — `svelte-check` against `tsconfig.app.json`, then `tsc` against
   `tsconfig.node.json`. Catches type errors, unused Svelte props, and missing path aliases.
2. `pnpm run lint` — ESLint with `--fix`. Re-read the diff after it runs; it edits files.
3. `pnpm run test` — Vitest, jsdom environment.
4. `pnpm run build` — production Vite build. A change that type-checks can still fail here
   (dynamic import boundaries, asset resolution).

## UI change {#ui-change}

For styling, layout, icon or copy changes with no new state:

```bash
pnpm run check && pnpm run lint
```

Then look at the result rather than trusting the check set:

1. Start the dev server (`pnpm run dev`, or the `dev` launch config) and load the changed view.
2. Confirm square corners survived — no stray `rounded-*` (`.cursor/rules/UI-Styling.mdc`).
3. Tab through new interactive elements: focus is visible and `Enter` / `Space` activate them.
4. Check the layout at a narrow viewport; nothing may scroll horizontally.

## Unit tests {#unit-tests}

For a pure helper or a store mutator:

```bash
pnpm run test
```

A new helper lands with its `*.test.ts` sibling in the same change. Tests import from `vitest` —
never from `node:test` or `node:assert` (`.cursor/rules/Vitest-Testing-Rules.mdc`).

## Build and tooling {#build-and-tooling}

For Vite, TypeScript, ESLint, Prettier or dependency changes:

```bash
rm -rf node_modules/.vite && pnpm run build
```

1. Clear the Vite cache first — a stale cache hides a broken config.
2. Run the full check set afterwards; tooling changes reach every layer.
3. If you touched a path alias, confirm it exists in **both** `vite.config.ts` and
   `tsconfig.app.json`.

## Agent config {#agent-config}

After editing anything under `.cursor/rules/` or `.cursor/skills/`:

```bash
pnpm run sync:agent-config && pnpm run verify:agent-config
```

Commit `.cursor/` and `.claude/` together. Never hand-edit `.claude/` — the sync overwrites it.

## Agent-pack freshness {#agent-pack-freshness}

After editing `docs/agent-pack/`, or after an architecture-path change:

```bash
node scripts/verify-agent-pack.mjs
```

```bash
node scripts/verify-agent-pack-freshness.mjs --since=HEAD
```

The first checks structure (route targets exist, recipes are indexed, anchors and links resolve).
The second checks coupling (architecture changed ⇒ some agent-pack doc changed). The heavier
`fallow audit` is **not** an every-task step — see
[`.cursor/skills/agent-pack-freshness/SKILL.md`](../../.cursor/skills/agent-pack-freshness/SKILL.md)
for when it runs.

## Before a pull request {#before-pr}

1. Full check set, green.
2. `pnpm run verify:agent-config` when agent config changed.
3. `node scripts/verify-agent-pack.mjs` when agent-pack docs changed.
4. `fallow audit --base main` — the release-gate audit.
5. `pnpm run format:check` if you want formatting differences reported separately from the lint pass.
