<!-- Generated from .cursor/rules/Vitest-Testing-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Enforce Vitest for all test work -->

# Vitest Testing Standard

1. All newly created test files must use Vitest.
2. Any modified existing tests must be migrated to Vitest in the same change when practical.
3. Do not use Node test runner APIs such as node:test or node:assert in tests.
4. Prefer importing test functions and assertions from vitest.
5. Use the project test script for verification so tests run through the Vitest setup.
