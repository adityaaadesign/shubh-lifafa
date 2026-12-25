/* A real QR code for any short text, drawn in the Lotus pond style. No library.
   Byte mode, error level M, versions 1 to 10 (up to 213 characters). Exposes window.LifafaQR. */
(() => {
  const TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346], ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >>> 7) * 0x11d); r ^= ((b >>> i) & 1) * a; } return r; };

  function remainder(data, degree) {
    const g = new Array(degree).fill(0); g[degree - 1] = 1; let root = 1;
    for (let i = 0; i < degree; i++) { for (let j = 0; j < degree; j++) { g[j] = mul(g[j], root); if (j + 1 < degree) g[j] ^= g[j + 1]; } root = mul(root, 2); }
    const r = new Array(degree).fill(0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); g.forEach((c, i) => { r[i] ^= mul(c, f); }); }
    return r;
  }

  function codewords(bytes, v) {
    const cap = TOTAL[v] - ECC[v] * BLOCKS[v], bits = [], put = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push((n >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 9 ? 8 : 16); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let p = 0xec; data.length < cap; p ^= 0xec ^ 0x11) data.push(p);
    const n = BLOCKS[v], short = n - TOTAL[v] % n, len = Math.floor(TOTAL[v] / n) - ECC[v], blocks = [], ecc = []; let k = 0;
    for (let i = 0; i < n; i++) { const d = data.slice(k, k += len + (i < short ? 0 : 1)); blocks.push(d); ecc.push(remainder(d, ECC[v])); }
    const out = []; for (let i = 0; i <= len; i++) blocks.forEach(b => { if (i < b.length) out.push(b[i]); }); for (let i = 0; i < ECC[v]; i++) ecc.forEach(e => out.push(e[i]));
    return out;
  }

  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

  function matrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    const v = TOTAL.findIndex((t, i) => (t - ECC[i] * BLOCKS[i]) * 8 >= 4 + (i < 9 ? 8 : 16) + bytes.length * 8);
    if (v < 0) throw new Error("Too long for a QR code");
    const N = 21 + v * 4, m = Array.from({ length: N }, () => new Array(N).fill(0)), fixed = m.map(r => r.slice());
    const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < N && y < N) { m[y][x] = on ? 1 : 0; fixed[y][x] = 1; } };
    for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [N - 4, 3], [3, N - 4]].forEach(([cx, cy]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); } });
    const a = ALIGN[v], last = a.length - 1;
    a.forEach((cx, i) => a.forEach((cy, j) => { if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const format = mask => {
      let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // level M is 00
      const b = (mask << 10 | r) ^ 0x5412, bit = i => (b >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i)); set(8, N - 8, 1);
    };
    format(0);
    if (v >= 6) { let r = v + 1; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v + 1) << 12 | r; for (let i = 0; i < 18; i++) { const x = N - 11 + i % 3, y = Math.floor(i / 3); set(x, y, (b >>> i) & 1); set(y, x, (b >>> i) & 1); } }
    const words = codewords(bytes, v); let i = 0;
    for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - k : k; if (!fixed[y][x] && i < words.length * 8) { m[y][x] = (words[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    const flip = k => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fixed[y][x] && MASK[k](x, y) === 0) m[y][x] ^= 1; };
    const cost = () => {
      let s = 0, dark = 0; const lines = [...m, ...m[0].map((_, x) => m.map(r => r[x]))].map(r => r.join(""));
      lines.forEach(l => { (l.match(/0{5,}|1{5,}/g) || []).forEach(r => { s += r.length - 2; }); for (let k = 0; k + 11 <= N; k++) { const p = l.substr(k, 11); if (p === "10111010000" || p === "00001011101") s += 40; } });
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { dark += m[y][x]; if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) s += 3; }
      return s + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
    };
    let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { flip(k); format(k); const c = cost(); if (c < low) { low = c; best = k; } flip(k); }
    flip(best); format(best); return m;
  }

  // Same drops and flower eyes as the Lotus pond poster code.
  function svg(text, label) {
    const m = matrix(text), N = m.length, Q = 3, eye = (x, y) => (y < 7 && (x < 7 || x >= N - 7)) || (y >= N - 7 && x < 7), has = (x, y) => !!(m[y] && m[y][x]) && !eye(x, y);
    const box = (x, y, w, h, [a, b, c, d]) => `M${x + a} ${y}H${x + w - b}a${b} ${b} 0 0 1 ${b} ${b}V${y + h - c}a${c} ${c} 0 0 1 ${-c} ${c}H${x + d}a${d} ${d} 0 0 1 ${-d} ${-d}V${y + a}a${a} ${a} 0 0 1 ${a} ${-a}Z`;
    const dot = (x, y, r) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    let marks = "", rings = "", cores = "";
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (has(x, y)) { const u = has(x, y - 1), r = has(x + 1, y), d = has(x, y + 1), l = has(x - 1, y), c = (p, q) => p || q ? 0 : 0.5; marks += box(x, y, 1, 1, [c(u, l), c(u, r), c(d, r), c(d, l)]); }
    [[0, 0], [N - 7, 0], [0, N - 7]].forEach(([x, y]) => { rings += box(x, y, 7, 7, [2.4, 2.4, 2.4, 2.4]) + box(x + 1, y + 1, 5, 5, [1.6, 1.6, 1.6, 1.6]); cores += dot(x + 3.5, y + 3.5, 1.12); for (let i = 0; i < 8; i++) cores += dot(x + 3.5 + Math.cos(i * Math.PI / 4) * 1.12, y + 3.5 + Math.sin(i * Math.PI / 4) * 1.12, 0.44); });
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", `${-Q} ${-Q} ${N + 2 * Q} ${N + 2 * Q}`); s.setAttribute("role", "img"); s.setAttribute("aria-label", label);
    s.innerHTML = `<path fill="#12301F" d="${marks}"/><path fill="#12301F" fill-rule="evenodd" d="${rings}"/><path fill="#7A1B3C" d="${cores}"/>`; return s;
  }
  window.LifafaQR = { matrix, svg };
})();
