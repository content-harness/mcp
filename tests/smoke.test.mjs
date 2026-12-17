import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

// Offline smoke test: initialize + tools/list over stdio (no network).
function rpc(requests) {
  return new Promise((resolve, reject) => {
    const bin = fileURLToPath(new URL("../index.mjs", import.meta.url));
    const p = spawn(process.execPath, [bin]);
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.on("error", reject);
    p.on("close", () => resolve(out.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l))));
    for (const r of requests) p.stdin.write(JSON.stringify(r) + "\n");
    p.stdin.end();
  });
}

test("initialize and list tools", async () => {
  const res = await rpc([
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {} } },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
  ]);
  const init = res.find((r) => r.id === 1);
  const list = res.find((r) => r.id === 2);
  assert.equal(init.result.serverInfo.name, "contentharness");
  assert.deepEqual(list.result.tools.map((t) => t.name), ["search", "get_article"]);
});
