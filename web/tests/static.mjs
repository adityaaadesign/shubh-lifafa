/* Serves the built site the way Cloudflare Pages does: plain files, public/_redirects, public/_headers, 404.html for the rest.
   node tests/static.mjs <folder> <port> */
import { createServer } from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import { join, extname, normalize } from "node:path"; import { gzipSync } from "node:zlib";
const [dir = "out", port = "5190"] = process.argv.slice(2), lines = f => readFileSync(join(dir, f), "utf8").split(/\r?\n/).filter(l => l.trim() && !l.startsWith("#"));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp4": "video/mp4", ".ico": "image/x-icon" };
const moves = lines("_redirects").map(l => l.trim().split(/\s+/)), rules = [];
for (const l of lines("_headers")) if (/^\s/.test(l)) rules.at(-1).set.push(l.trim()); else rules.push({ at: l.trim(), set: [] });
const hit = (at, p) => at.endsWith("*") ? p.startsWith(at.slice(0, -1)) : at === p, file = p => { const f = join(dir, normalize(p)); return f.startsWith(normalize(dir)) && existsSync(f) && statSync(f).isFile() ? f : null; };
const zipped = new Map();
createServer((q, r) => {
  const u = new URL(q.url, "http://x"); let p; try { p = decodeURIComponent(u.pathname); } catch { r.writeHead(400).end(); return; }
  const go = (to, code) => r.writeHead(code, { location: to + u.search }).end(), m = moves.find(x => x[0] === p);
  if (m) return go(m[1], +m[2] || 302);
  if (p.endsWith(".html") && file(p)) return go(p === "/index.html" ? "/" : p.slice(0, -5), 308);
  const f = /^\/_(headers|redirects)$/.test(p) ? null : p === "/" ? file("/index.html") : file(p) ?? file(p + ".html"), use = f ?? file("/404.html");
  const h = { "content-type": TYPES[extname(use)] ?? "application/octet-stream", "cache-control": "public, max-age=0, must-revalidate" }, mine = new Set();
  for (const x of rules) if (hit(x.at, p)) for (const s of x.set) { if (s.startsWith("! ")) { delete h[s.slice(2).toLowerCase()]; continue; } const i = s.indexOf(":"), k = s.slice(0, i).toLowerCase(), v = s.slice(i + 1).trim(); h[k] = mine.has(k) && h[k] ? h[k] + ", " + v : v; mine.add(k); }
  let body = readFileSync(use);
  if (/text|script|json|xml|svg/.test(h["content-type"]) && /gzip/.test(q.headers["accept-encoding"] ?? "")) { if (!zipped.has(use)) zipped.set(use, gzipSync(body)); body = zipped.get(use); h["content-encoding"] = "gzip"; }
  r.writeHead(f ? 200 : 404, h).end(q.method === "HEAD" ? undefined : body);
}).listen(+port, () => console.log(`${dir} on http://localhost:${port}`));
