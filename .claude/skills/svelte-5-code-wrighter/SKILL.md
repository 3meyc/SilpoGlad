---
name: svelte-5-code-wrighter
description: Guides in Svelte 5's Runes mode for reactive, declarative UI components. Use when writing, reviewing, or debugging Svelte components, or when unsure about $state, $derived, $effect, snippets, or any Svelte 5 syntax.
---

<!-- Generated from .cursor/skills/svelte-5-code-wrighter/SKILL.md by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`. -->

# Svelte 5 Code Writer

## MCP Tools

You have access to the `user-svelte` MCP server. Use `CallMcpTool` with `server: "user-svelte"` for all operations below.

### list-sections

Lists all Svelte 5 and SvelteKit documentation sections with titles, use_cases, and paths.

```json
{ "server": "user-svelte", "toolName": "list-sections", "arguments": {} }
```

Analyze the `use_cases` field in results to find sections relevant to the task.

### get-documentation

Retrieves full documentation for one or more sections. Accepts a string or array of strings.

```json
{ "server": "user-svelte", "toolName": "get-documentation", "arguments": { "section": ["$state", "$derived", "$effect"] } }
```

Token-intensive — prefer using your own knowledge first, falling back to this for unfamiliar or ambiguous APIs.

### svelte-autofixer

Analyzes Svelte code and returns issues and suggestions. **Required parameters:** `code` (string), `desired_svelte_version` (5).

```json
{
  "server": "user-svelte",
  "toolName": "svelte-autofixer",
  "arguments": {
    "code": "<script>let count = $state(0);</script><button onclick={() => count++}>{count}</button>",
    "desired_svelte_version": 5,
    "filename": "Counter.svelte"
  }
}
```

Optional: `async` (boolean) for async components, `filename` (component name + `.svelte` extension only, not a path).

## Workflow

1. **Uncertain about syntax?** Call `list-sections`, then `get-documentation` for the relevant topics.
2. **Writing or editing a component?** Write the code, then run `svelte-autofixer` to validate it.
3. **Autofixer reports issues?** Fix them and run `svelte-autofixer` again — repeat until clean.
4. **Always validate** — run `svelte-autofixer` before finalizing any Svelte component.
