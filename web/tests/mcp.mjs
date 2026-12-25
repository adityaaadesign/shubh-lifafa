/* A tiny client for the Playwright MCP server: starts it, calls its tools, hands back what they say. */
import { spawn } from "node:child_process";
export async function mcp(extra = []) {
  const p = spawn("npx -y @playwright/mcp@latest --browser chrome --headless --isolated --output-dir D:/Code/shagun/web/shots/mcp " + extra.join(" "), { shell: true, env: { ...process.env, npm_config_cache: "D:/Apps/npm-cache" }, stdio: ["pipe", "pipe", "pipe"] });
  let id = 0, buf = "", err = ""; const wait = new Map(); p.stderr.on("data", d => { err += d; });
  p.stdout.on("data", d => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { const m = JSON.parse(l); if (m.id !== undefined && wait.has(m.id)) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } } catch { /* not a message */ } } });
  const send = (method, params) => new Promise((a, b) => { const n = ++id; const t = setTimeout(() => { wait.delete(n); b(new Error(method + " took too long " + err.slice(-300))); }, 175000); wait.set(n, [v => { clearTimeout(t); a(v); }, e => { clearTimeout(t); b(e); }]); p.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: n, method, params }) + "\n"); });
  await send("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "edge-cases", version: "1" } }); p.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const call = async (name, args = {}) => { const r = await send("tools/call", { name, arguments: args }), t = (r.content || []).map(c => c.text || "").join("\n"); if (r.isError) throw new Error(t.slice(0, 600)); return t; };
  return { call, tools: async () => (await send("tools/list", {})).tools, close: async () => { try { await call("browser_close"); } catch { /* already gone */ } p.stdin.end(); } };
}
