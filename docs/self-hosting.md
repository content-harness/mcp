# Self-hosting

The hosted server at `https://contentharness.dev/api/mcp` needs nothing — add the URL to any MCP client. If you'd rather run it yourself, the stdio build below serves the same `search` and `get_article` tools and reads only public pages (no account, no keys).

## stdio (npx)
```bash
npx content-harness-mcp
```
Add it to a client as a command-type MCP server:
```json
{
  "mcpServers": {
    "contentharness": {
      "command": "npx",
      "args": ["-y", "content-harness-mcp"]
    }
  }
}
```

## From source
```bash
git clone https://github.com/content-harness/mcp.git
cd mcp
node index.mjs
```

## Options
- `CONTENTHARNESS_BASE` — base URL to read from (default `https://contentharness.dev`).

## Docker
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY index.mjs ./
ENTRYPOINT ["node", "index.mjs"]
```
```bash
docker build -t content-harness-mcp .
docker run -i content-harness-mcp
```
