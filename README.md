<p align="center">
  <img src="assets/banner.png" width="100%" alt="Content Harness — agent content and phone automation">
</p>

# Content Harness MCP 🔌

Give any MCP agent read access to [contentharness.dev](https://contentharness.dev) — a knowledge base on building a "content harness" with Claude, AI video and automation. Agents can **search** the guides and pull any one back **in full as markdown**.

## Setup

- **Server URL:** `https://contentharness.dev/api/mcp` (Streamable HTTP)
- **Auth:** none — it's free, read-only and public. No key, no sign-in.
- **Requirements:** nothing to install for the hosted URL; or self-host with `npx` (see below).

[![Add to Claude](https://img.shields.io/badge/Add_to-Claude-D97757?logo=anthropic&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=contentharness&connectorUrl=https%3A%2F%2Fcontentharness.dev%2Fapi%2Fmcp)
[![Add to Cursor](https://img.shields.io/badge/Add_to-Cursor-000000?logo=cursor&logoColor=white)](cursor://anysphere.cursor-deeplink/mcp/install?name=contentharness&config=eyJ1cmwiOiJodHRwczovL2NvbnRlbnRoYXJuZXNzLmRldi9hcGkvbWNwIn0=)
[![Add to VS Code](https://img.shields.io/badge/Add_to-VS_Code-007ACC?logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=contentharness&config=%7B%22url%22%3A%22https%3A//contentharness.dev/api/mcp%22%7D)

### Claude
Settings → Connectors → **Add custom connector** → paste `https://contentharness.dev/api/mcp` (no sign-in needed), or use the badge above.

### Cursor
Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per project):
```json
{
  "mcpServers": {
    "contentharness": {
      "url": "https://contentharness.dev/api/mcp"
    }
  }
}
```

### Claude Code
```bash
claude mcp add --transport http contentharness https://contentharness.dev/api/mcp
```

### VS Code
```bash
code --add-mcp '{"name":"contentharness","url":"https://contentharness.dev/api/mcp"}'
```

### Other clients (Windsurf, Cline, Codex, Gemini CLI, Zed, …)
Add a **remote / Streamable HTTP** MCP server with the URL `https://contentharness.dev/api/mcp`. No authentication.

## Tools

- **`search(query, limit?)`** — search the guides (AI video, content automation, Claude workflows, model picks). Returns the best matches with title, slug, URL and a snippet.
- **`get_article(slug)`** — return the full text of one guide as markdown, by slug.

Prefer files? Every guide is also markdown at `/<path>.md`, the whole knowledge base is at [`/llms-full.txt`](https://contentharness.dev/llms-full.txt), and the content map is [`/llms.txt`](https://contentharness.dev/llms.txt).

## Roadmap

Today the server is read-only (search + read). We're building the tools that let an agent actually *run* a content operation. Coming soon:

- **Content breakdown** — hand an agent a reel or video URL and get the hook, the script beat-by-beat, the shot list, the on-screen text and the sound, structured for remixing.
- **Model picks as a tool** — "best image model for product shots under $X" answered from the live [model leaderboard](https://contentharness.dev/models), with specs and sources.
- **Phone automation** — drive real iPhones and Androids to post, warm and operate accounts.
- **Rent a phone** — reserve a cloud device for an agent run, straight from the client.

> These are planned, not yet available. The live tools are **`search`** and **`get_article`** above. Want early access or to request one? Open an issue or reach us at [contentharness.dev](https://contentharness.dev).

## Self-hosting

Run the same tools locally over stdio — no account, it reads only public pages:
```bash
npx content-harness-mcp
```
Point it at a different base with `CONTENTHARNESS_BASE`. More options (Docker, Vercel) in [`docs/self-hosting.md`](docs/self-hosting.md).

## FAQ

**Do I need an API key?** No. The server is read-only and public.

**What data does it touch?** Only published guide content from contentharness.dev. No user data, no writes.

## Development

```bash
node --test            # run tests
node index.mjs         # start the stdio server
```

Report security issues per [SECURITY.md](SECURITY.md).

## License

MIT
