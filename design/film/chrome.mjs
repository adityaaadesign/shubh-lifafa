// Drives the installed Chrome directly (no packages needed). Used by shots.mjs and render.mjs.
import { spawn } from "node:child_process";
import { mkdtempSync, existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const EXE = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function openChrome(args = []) {
  const dir = mkdtempSync(join(tmpdir(), "film-"));
  const p = spawn(EXE, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--hide-scrollbars", "--no-first-run", "--force-color-profile=srgb", ...args, "about:blank"], { stdio: "ignore" });
  const f = join(dir, "DevToolsActivePort"); for (let i = 0; i < 100 && !existsSync(f); i++) await sleep(100);
  await sleep(100); const port = readFileSync(f, "utf8").split("\n")[0];
  const page = async () => {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
    let id = 0; const wait = new Map();
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const w = wait.get(d.id); wait.delete(d.id); d.error ? w[1](new Error(d.error.message)) : w[0](d.result); } else if (d.method === "Runtime.exceptionThrown") console.error("page error:", d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); };
    const send = (method, params = {}) => new Promise((a, b) => { wait.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
    await send("Page.enable"); await send("Runtime.enable");
    const run = async e => { const r = await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    const size = (width, height, scale = 1, mobile = false) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile });
    const go = async url => { await send("Page.navigate", { url }); for (let i = 0; i < 100; i++) { await sleep(100); if (await run("document.readyState") === "complete" && await run("location.href") !== "about:blank") break; } await run("document.fonts.ready.then(()=>1)"); };
    const shot = async (o = {}) => Buffer.from((await send("Page.captureScreenshot", { format: "png", ...o })).data, "base64");
    return { send, run, size, go, shot };
  };
  const close = async () => { p.kill(); await sleep(400); try { rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome may still hold a file; it is only a temp folder */ } };
  return { page, close };
}
