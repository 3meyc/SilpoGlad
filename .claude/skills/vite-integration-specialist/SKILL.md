---
name: vite-integration-specialist
description: >-
  Troubleshoots Vite build/HMR problems and bundle-size tuning for this
  Svelte 5 (Runes mode) single-page app. Use when the dev server won't
  hot-reload, a production build behaves differently than dev, or a bundle is
  unexpectedly large.
---

<!-- Generated from .cursor/skills/vite-integration-specialist/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Vite Integration Specialist

The project's actual `vite.config.ts` (dev port, path aliases, plugins, Vitest environment) is
the source of truth for setup — read it directly rather than a hand-written example here, which
would drift the moment a plugin or alias changes. This skill covers troubleshooting, not
scaffolding.

## HMR and dev server troubleshooting

| Issue                              | Cause                             | Resolution                                                  |
| ---------------------------------- | --------------------------------- | ----------------------------------------------------------- |
| HMR not updating                   | Stale module graph                | Restart the dev server; delete `node_modules/.vite`          |
| Full page reload instead of hot swap | Module has top-level side effects | Move side effects into `$effect()` or `onMount`            |
| Styles flash on reload             | CSS import order race             | Import global CSS in `src/main.ts` before mounting the app   |
| Import resolves in dev, fails in build | Alias missing from `tsconfig.app.json` | Path aliases live in **both** `vite.config.ts` and `tsconfig.app.json` |
| Port already in use                | Another dev server running        | `server.strictPort` is off, so Vite picks the next free port — read the printed URL |

### Clearing caches

```bash
rm -rf node_modules/.vite
```

```bash
rm -rf dist node_modules/.vite && pnpm run build
```

## Code splitting

Use dynamic `import()` for routes and non-critical panels so the first paint stays small:

```typescript
const loadChart = async (): Promise<typeof import("./chart")> => import("./chart");
```

## Environment variables

All client-accessible env vars must use the `VITE_` prefix and are read via
`import.meta.env.VITE_*`. Never access `process.env` in client code — it does not exist in the
browser.

## Bundle size (guideline, not an enforced gate)

| Asset                    | Target   |
| ------------------------ | -------- |
| Initial JS (gzipped)     | < 150 KB |
| Initial CSS (gzipped)    | < 20 KB  |

No CI budget enforces these; treat them as a sanity check when a change pulls in a noticeably
large dependency, not a blocking gate.

## Quick reference

| Task                    | Command                     |
| ----------------------- | --------------------------- |
| Start dev server        | `pnpm run dev`              |
| Production build        | `pnpm run build`            |
| Preview production build | `pnpm run preview`         |
| Type check              | `pnpm run check`            |
| Clean cache             | `rm -rf node_modules/.vite` |
