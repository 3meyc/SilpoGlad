<!-- Generated from .cursor/rules/Shell-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Shell and terminal commands across OS branches. Detect the shell first: PowerShell on Windows rejects Unix-only syntax with C:\\dev\\null errors; zsh/bash on macOS and Linux accept it. -->

# Shell rules (per OS)

**Detect the shell before composing a command.** Windows uses PowerShell; macOS uses zsh;
Linux/CI uses bash. Agent terminals inherit the host shell, so the same command string is
not portable between branches — Unix text tools (`grep`, `sed`, `awk`, `wc`) and `2>/dev/null`
work on macOS/Linux but not Windows PowerShell.

## Portable first (every OS)

Prefer repository scripts over shell built-ins — they call `git` and the filesystem through
`node`, so one command string works on every host:

| Task                                            | Command                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| Line counts (one or more files)                 | `node scripts/count-lines.mjs path/to/file.ts path/to/other.svelte` |
| Branch, upstream, default base (PR/commit prep) | `node scripts/git-branch-context.mjs`                               |
| Search file contents                            | Editor Grep/search tool, or `rg` if installed                       |
| Read file metadata                              | Read tool, or a `node` script under `scripts/`                      |

Always prefer `node scripts/count-lines.mjs <paths>` over `wc -l` / PowerShell
`Measure-Object`, and `node scripts/git-branch-context.mjs` for PR/commit prep (the script uses
argv, so `@` refs are safe everywhere — there is no `pnpm run git:context` wrapper). Don't chain
either with `npm run`: agent terminals inject `npm_config_devdir`, and npm 11.2+ then warns on
every `npm` invocation. Prefer `pnpm` / `node scripts/…` over `npm run`.

## Windows (PowerShell) — do not use

`wc`, `grep`, `sed`, `awk`, `find` (Unix), `2>/dev/null`, `>/dev/null`, `||` Unix fallbacks, or
`/dev/null` paths — PowerShell parses `/dev/null` as `C:\dev\null` and fails, including inside
combined patterns like `wc -l file 2>/dev/null || (Get-Content ...)`. Unquoted git refs with
`@` also fail (`@{upstream}` parses as a hash literal) — quote them: `'@{upstream}'`,
`'HEAD@{1}'`, `'main@{upstream}'`.

## macOS / Linux (zsh, bash)

Unix pipelines, `2>/dev/null`, and unquoted `@` refs all work — but still prefer the portable
scripts above for line counts and branch context so output stays stable across hosts. zsh
differs from bash for one-liners (unquoted globs that match nothing error instead of passing
through literally, arrays/`[[ ]]` index from 1) — keep one-liners POSIX-plain or run them
through `node`.
