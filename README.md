# SilpoGlad

A standalone single-page web application built with Svelte 5 (Runes mode), Vite and TypeScript.
It runs in an ordinary browser tab — no browser extension, no server-side rendering.

## Requirements

| Tool    | Version         |
| ------- | --------------- |
| Node.js | `>=24 <25`      |
| pnpm    | `>=10.34.5 <11` |

## Install

```bash
pnpm install
```

## Develop

```bash
pnpm run dev
```

Vite serves the app on <http://localhost:5173>. The port is not strict — if 5173 is taken, Vite
picks the next free one and prints the URL.

## Build

```bash
pnpm run build
```

The static bundle lands in `dist/`. Preview the production output with `pnpm run preview`.

## Check

```bash
pnpm run check && pnpm run lint && pnpm run test
```

1. `check` — `svelte-check` plus `tsc` on the node tsconfig.
2. `lint` — ESLint with `--fix` (it edits files; re-read the diff).
3. `test` — Vitest in a jsdom environment.

Formatting is Prettier: `pnpm run format` writes, `pnpm run format:check` verifies.

## Layout

| Path                    | Contents                                               |
| ----------------------- | ------------------------------------------------------ |
| `src/main.ts`           | Entry point — mounts the app, imports global CSS       |
| `src/App.svelte`        | Root component                                         |
| `src/ui.css`            | Tailwind layers and global base rules                  |
| `src/lib/components/`   | Reusable UI components                                 |
| `src/scripts/stores/`   | Shared reactive state (rune modules, `*.svelte.ts`)    |
| `src/scripts/services/` | Orchestration and I/O                                  |
| `src/scripts/helpers/`  | Pure, unit-tested logic                                |
| `src/scripts/consts/`   | Constants and configuration values                     |
| `src/scripts/types/`    | Shared TypeScript types                                |
| `scripts/`              | Repository tooling (line counts, agent-config sync, …) |
| `docs/`                 | Agent pack, presentation pack, AI tooling guide        |

Path aliases (`@lib`, `@stores`, `@services`, `@helpers`, `@consts`, `@app-types`, `@scripts`) are
declared in both `vite.config.ts` and `tsconfig.app.json`. Adding one means editing both files.

## Conventions

1. **Svelte 5 runes only.** No legacy `$:` reactivity, no Svelte 4 stores.
2. **Square corners.** Every Tailwind `borderRadius` token is `0`; do not add `rounded-*`.
3. **Named exports.** `default` only where Vite or Svelte requires it.
4. **No `any`.** Narrow from `unknown` instead.

## Documentation

- [docs/presentation/](docs/presentation/README.md) — newcomer guides
- [docs/agent-pack/](docs/agent-pack/INDEX.md) — context pack for AI assistants
- [docs/ai-tooling.md](docs/ai-tooling.md) — Cursor and Claude Code configuration
- [AGENTS.md](AGENTS.md) / [CLAUDE.md](CLAUDE.md) — agent entry points
- [CHANGELOG.md](CHANGELOG.md)
