# Silpo MCP — TypeScript SDK usage

Reference for connecting to the Silpo MCP server programmatically, for future
development. This is **not** part of the shipped SPA today — SilpoGlad is a
static client-side bundle (see
[PROJECT_OVERVIEW.md](../agent-pack/PROJECT_OVERVIEW.md)) with no server of
its own, so any code that uses this SDK belongs in a future Node-side
service (a backend, a serverless function, or a standalone agent script) —
not in `src/` directly, unless/until the project grows a server layer.

## What this is

- **Server**: Silpo MCP, docs at https://ai-factory.silpo.ua/docs/mcp
- **Endpoint**: `https://mcp.silpo.ua/mcp`
- **Transport**: Streamable HTTP (MCP's `StreamableHTTPClientTransport`)

## Interactive use (Claude Code CLI)

For ad-hoc use from an interactive Claude Code session, the server is
already registered locally:

```bash
claude mcp add --transport http silpo https://mcp.silpo.ua/mcp
```

This makes Silpo's tools available inside Claude Code sessions run from
this project directory (`claude mcp list` / `/mcp` to inspect or
re-authenticate). It does not expose anything to the app's own code — for
that, use the SDK below.

## Programmatic use (TypeScript SDK)

Install the MCP SDK:

```bash
npm install @modelcontextprotocol/sdk
# or: pnpm add @modelcontextprotocol/sdk
```

Connect and list available tools:

```ts
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const transport = new StreamableHTTPClientTransport(new URL("https://mcp.silpo.ua/mcp"), {
  authProvider: mySilpoAuthProvider,
});

const client = new Client({ name: "hackathon-agent", version: "0.1.0" }, { capabilities: {} });

await client.connect(transport);
const { tools } = await client.listTools();
```

### Notes

- **`authProvider`** — Silpo MCP requires authentication; `mySilpoAuthProvider`
  must implement the SDK's `OAuthClientProvider` interface (or an equivalent
  auth provider Silpo documents). See the Silpo MCP docs above for the
  specific auth flow/credentials they expect — none of that is encoded here.
- **Where this runs** — the streamable-HTTP client is designed for Node/server
  environments. Do not call it directly from browser code in this SPA
  (credential handling and CORS make that the wrong place); route it through
  a backend or a local script instead.
- **Tool discovery** — `client.listTools()` is the entry point; each returned
  tool has a `name`, `description`, and `inputSchema` that drive how an agent
  or service calls it via `client.callTool({ name, arguments })`.
- **Dependency** — `@modelcontextprotocol/sdk` is not yet a project
  dependency (see [package.json](../../package.json)); add it when the first
  piece of code that uses this SDK actually lands.
