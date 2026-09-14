---
triggers: [what is this, product scope, overview]
depends_on: [ARCHITECTURE_MAP.md]
---

# Project overview

**SilpoGlad** is a standalone single-page web application. It runs in an ordinary browser tab —
there is no browser-extension host, no injected content script, and no dependency on a third-party
page being open.

## Status

Base scaffold. The shipped surface is the application shell plus one demo panel; every feature
below the shell is still to be built. Treat this document as the place that records what actually
ships, and update it in the same change that ships a feature.

## Stack

| Concern         | Choice                                                   |
| --------------- | -------------------------------------------------------- |
| UI framework    | Svelte 5, Runes mode only                                |
| Build / dev     | Vite                                                     |
| Language        | TypeScript, `strict`                                     |
| Styling         | Tailwind CSS v3, square corners by default               |
| Icons           | `@lucide/svelte`                                         |
| Unit tests      | Vitest (jsdom environment)                               |
| Package manager | pnpm                                                     |
| Runtime         | Node.js 24.x for tooling; evergreen browsers for the app |

## What ships today

1. **Application shell** — a header plus a content region (`src/lib/components/app-shell/`).
2. **Demo panel** — a counter wired through a rune store, a pure formatting helper, and a
   reusable action button. It exists to demonstrate the layering, and is the first thing a real
   feature should replace.

## Non-goals

1. No server-side rendering. The app is a static bundle plus whatever HTTP APIs it later calls.
2. No global state framework beyond Svelte 5 runes.
3. No UI component library. Components are written in-repo under `src/lib/components/`.
