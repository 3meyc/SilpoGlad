<!-- Generated from .cursor/rules/Code-Formatting-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Preserve compact source formatting; avoid spurious blank lines when editing code -->

# Code Formatting

Applies to all source edits (`src/**/*.ts`, `src/**/*.svelte`, styles, configs).

## Match existing style

1. Before writing, read **10–20 lines around the edit** and mirror their blank-line density.
2. Use a **sibling file in the same folder** as the reference when rewriting a whole file.
3. **Minimal diff**: change only lines required for the task. Do not reformat, reflow, or reorder untouched code unless the user asks.

## Forbidden spacing

Do **not** insert a blank line between every statement, import specifier, parameter, property, or call argument.

**Never** write “double-spaced” source where each logical line is followed by an empty line. That pattern is invalid in this repo.

## Line endings

1. Use normal newlines only: LF (`\n`) or CRLF (`\r\n`).
2. **Never** emit doubled CR sequences such as `\r\r\n` (extra `\r` before CRLF). Editors show that as a blank line after every line of code.
3. If a file suddenly has ~2× its expected line count with empty lines between statements, fix line endings / blank density before other edits.

## Allowed blank lines

Use **at most one** consecutive blank line, only where peers in the same file already do:

| Where | Example |
|-------|---------|
| Import groups | After the type-import block, before value imports |
| Top-level declarations | Between `export function` / `export const` / `type` blocks |
| Long function sections | Between setup and return path when sibling functions in the file do the same |

Do **not** add blank lines inside import lists, parameter lists, object literals, or chained call arguments unless the file already uses that pattern.

## Small handler and helper modules

Single-purpose modules under `src/scripts/helpers/` and `src/scripts/utils/` stay **compact**: one blank line between top-level declarations only; no blank lines inside a function body or inside the methods of a handler object.

## Comments

1. **Explain the "why"**: comments carry rationale, business constraints, or a non-obvious trade-off — never a restatement of what the code does.
2. **Self-documenting code first**: descriptive names for variables, functions and components reduce the need for a comment at all.
3. **No redundancy**: do not write `// increment count` above `count++`.
4. **Edge cases and workarounds**: comment non-obvious algorithms, performance optimizations, and browser or API workarounds — these are the cases that earn one.
5. **No dead code**: never leave commented-out code in the tree.
