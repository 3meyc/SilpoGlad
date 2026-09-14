# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Base single-page application: Svelte 5 (Runes mode), Vite, TypeScript strict, Tailwind CSS v3,
  Vitest, ESLint and Prettier.
- Layered source structure under `src/lib/` and `src/scripts/` with path aliases wired in both
  `vite.config.ts` and `tsconfig.app.json`.
- Agent configuration: `.cursor/rules/` and `.cursor/skills/` as the source of truth, mirrored to
  `.claude/` by `scripts/sync-agent-config.mjs`.
- Agent pack under `docs/agent-pack/` with task routing, recipes and a verification guide, plus a
  newcomer presentation pack.
