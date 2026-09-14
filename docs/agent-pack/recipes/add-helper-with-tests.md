---
id: add-helper-with-tests
task_types: [pure-logic]
triggers: [helper, pure function, formatting, unit test]
depends_on: [ARCHITECTURE_MAP.md]
anchor_files:
  - src/scripts/helpers/format-number.ts
  - src/scripts/helpers/format-number.test.ts
  - vite.config.ts
---

# Add Helper With Tests

## Steps {#add-helper-with-tests}

| Step | Action                                                                                                                           |
| ---- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Create `src/scripts/helpers/<kebab-name>.ts`. One concern per file; named exports only.                                          |
| 2    | Give every exported function an explicit return type. No `any` — narrow from `unknown` when the input is genuinely untyped.      |
| 3    | Keep it pure: no DOM access, no network, no store imports, no reading the clock unless the time is an argument.                  |
| 4    | Pull constants (locales, debounce windows, limits) from `src/scripts/consts/`, and take anything caller-specific as a parameter. |
| 5    | Add `src/scripts/helpers/<kebab-name>.test.ts` beside it. Import `describe` / `it` / `expect` from `vitest`.                     |
| 6    | Cover the boundary cases that motivated the helper, not just the happy path.                                                     |
| 7    | Import it through the `@helpers` alias.                                                                                          |

## Verification

[VERIFICATION_GUIDE.md § Unit tests](../VERIFICATION_GUIDE.md#unit-tests).

## Anti-patterns

1. A helper that reaches into a store — that is a service.
2. Tests written against `node:test` / `node:assert` (`.cursor/rules/Vitest-Testing-Rules.mdc`).
3. Asserting on a locale-formatted string with a hard-coded separator; match a pattern instead.
