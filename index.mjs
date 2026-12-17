#!/usr/bin/env node
// Content Harness MCP server (stdio) — read-only access to contentharness.dev guides.
// Zero dependencies. Reads only PUBLIC endpoints (llms.txt + /<slug>.md), so there are no secrets and nothing to configure.
// The hosted equivalent is https://contentharness.dev/api/mcp; this is the self-host/stdio build (run with `npx content-harness-mcp`).
import readline from "node:readline";

const BASE = (process.env.CONTENTHARNESS_BASE || "https://contentharness.dev").replace(/\/+$/, "");
const SERVER = { name: "contentharness", version: "1.0.0" };
const PROTOCOL = "2025-06-18";

const TOOLS = [
  { name: "search",
    description: "Search contentharness.dev guides (AI video, content automation, Claude workflows, model picks). Returns the best-matching guides with title, slug, URL and a snippet. Then call get_article with a slug.",
    inputSchema: { type: "object", properties: {
      query: { type: "string", description: "What to look for, e.g. 'faceless cartoon channel' or 'best image model'" },
      limit: { type: "number", description: "Max results, 1-20 (default 5)" } }, required: ["query"] } },
  { name: "get_article",
    description: "Return the full text of one guide as markdown, by its slug (from a search result or a contentharness.dev/guides/<slug> URL).",
    inputSchema: { type: "object", properties: {
      slug: { type: "string", description: "The guide slug, e.g. 'faceless-cartoon-channel-claude-stickman-kit'" } }, required: ["slug"] } },
];

let _index = null;
async function guideIndex() {
  if (_index) return _index;
  const res = await fetch(`${BASE}/llms.txt`);
  if (!res.ok) throw new Error(`fetch llms.txt: ${res.status}`);
  const txt = await res.text();
  const seen = new Set(), out = [];
  for (const line of txt.split("\n")) {
    const m = line.match(/^-\s*\[(.+?)\]\((https?:\/\/[^)]+)\)(?::\s*(.*))?$/);
    if (!m) continue;
    const [, title, url, desc = ""] = m;
    let slug = null;
    if (url.includes("/guides/")) slug = url.split("/guides/")[1].replace(/\/+$/, "");
    else if (url.replace(/\/+$/, "").endsWith("/what-is-a-content-harness")) slug = "what-is-a-content-harness";
    if (!slug || seen.has(slug)) continue;
    seen.add(slug); out.push({ title, slug, url: url.replace(/\/+$/, ""), desc });
  }
  _index = out; return out;
}

async function runSearch(query, limit) {
  const terms = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const n = Math.max(1, Math.min(20, Number(limit) || 5));
  return (await guideIndex()).map((g) => {
    const title = g.title.toLowerCase(), hay = `${g.title} ${g.desc} ${g.slug}`.toLowerCase();
    let score = 0;
    for (const t of terms) score += title.includes(t) ? 3 : hay.includes(t) ? 1 : 0;
    return { g, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n).map((x) => x.g);
}

async function getArticle(slug) {
  slug = String(slug || "").trim().replace(/^\/+|\/+$/g, "");
  if (!slug) return null;
  for (const path of [`/guides/${slug}.md`, `/${slug}.md`]) {
    const res = await fetch(`${BASE}${path}`);
    if (res.ok) return await res.text();
  }
  return null;
}

const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], isError });

async function callTool(name, args = {}) {
  if (name === "search") {
    const r = await runSearch(args.query, args.limit);
    if (!r.length) return text(`No guides matched "${args.query || ""}". Try a broader or single keyword.`);
    const body = r.map((x, i) => `${i + 1}. ${x.title}\n   slug: ${x.slug}\n   ${x.url}\n   ${x.desc}`).join("\n\n");
    return text(`${r.length} result(s) for "${args.query}":\n\n${body}\n\nCall get_article with a slug to read a full guide.`);
  }
  if (name === "get_article") {
    const md = await getArticle(args.slug);
    return md ? text(md) : text(`No guide with slug "${args.slug || ""}". Use search to find the right slug.`, true);
  }
  return text(`Unknown tool: ${name}`, true);
}

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const err = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

async function handle(msg) {
  const { id, method, params } = msg || {};
  if (id === undefined) return null;                                   // notification (e.g. notifications/initialized)
  if (method === "initialize")
    return ok(id, { protocolVersion: params?.protocolVersion || PROTOCOL, capabilities: { tools: {} }, serverInfo: SERVER,
      instructions: "Read-only access to contentharness.dev guides. Call search, then get_article by slug." });
  if (method === "tools/list") return ok(id, { tools: TOOLS });
  if (method === "tools/call") {
    if (!TOOLS.some((t) => t.name === params?.name)) return err(id, -32602, `Unknown tool: ${params?.name}`);
    try { return ok(id, await callTool(params.name, params.arguments || {})); }
    catch (e) { return ok(id, text(`Error: ${e.message}`, true)); }
  }
  if (method === "ping") return ok(id, {});
  return err(id, -32601, `Method not found: ${method}`);
}

const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", async (line) => {
  line = line.trim();
  if (!line) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send(err(null, -32700, "Parse error")); }
  const res = await handle(msg);
  if (res) send(res);
});
