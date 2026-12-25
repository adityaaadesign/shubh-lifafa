/* Heroes made of real wedding materials, drawn live: marigold, silk, petals, lamp, mirror.
   Plain WebGL2, no library. Each draws only while something moves. Without WebGL the page keeps its words and the gold flower. */
(() => {
  const ART = new URL("../art/looks/", document.currentScript.src).href, STILL = matchMedia("(prefers-reduced-motion: reduce)");
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ART + src; });

  /* ---- small WebGL kit ---- */
  const FULL = `#version 300 es
    void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;
  const HEAD = `#version 300 es
    precision highp float; out vec4 o;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }`;
  function prog(g, vs, fs) {
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const at = {}; const u = n => at[n] ??= g.getUniformLocation(p, n); return { p, u };
  }
  function tex(g, src, { mip = false, repeat = false } = {}) {
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); const w = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (mip) g.generateMipmap(g.TEXTURE_2D); return t;
  }
  const paper = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

  /* Many small painted pieces, drawn in one go. 8 numbers each: x y size turn | tile shade squash lift */
  function sprites(g, atlas) {
    const P = prog(g, `#version 300 es
      layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 res; out vec2 uv; out float shade;
      void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1), c = (q - .5) * vec2(1., b.z); float s = sin(a.w), k = cos(a.w); c = mat2(k, s, -s, k) * c * a.z * (1. + b.w); uv = (vec2(mod(b.x, 4.), floor(b.x / 4.)) + q) / 4.; shade = b.y; vec2 p = (a.xy + c) / res * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0, 1); }`,
      HEAD.replace("out vec4 o;", "out vec4 o; in vec2 uv; in float shade; uniform sampler2D art;") + `void main() { vec4 c = texture(art, uv); o = vec4(c.rgb * shade, c.a); }`);
    const T = tex(g, atlas, { mip: true }), buf = g.createBuffer(), vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf);
    for (const i of [0, 1]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1); }
    return (data, n, w, h) => { g.useProgram(P.p); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, data, g.DYNAMIC_DRAW); g.bindTexture(g.TEXTURE_2D, T); g.uniform2f(P.u("res"), w, h); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); };
  }

  /* ---- painted flowers, made once ---- */
  const tile = (x, i, draw, S = 256) => { x.save(); x.translate((i % 4 + .5) * S, ((i / 4 | 0) + .5) * S); draw(x); x.restore(); };
  function ruffle(x, r, w, c0, c1, c2) { // one frilled marigold petal, pointing up
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w * .5, -r * .3, -w * .75, -r * .7, -w * .55, -r * .9); const n = 5; for (let i = 1; i <= n; i++) { const u = i / n, px = mix(-w * .55, w * .55, u); x.quadraticCurveTo(px - w * .11, -r * (1.04 + .07 * rnd()), px, -r * (.92 + .05 * Math.sin(u * Math.PI))); } x.bezierCurveTo(w * .75, -r * .7, w * .5, -r * .3, 0, 0);
    const f = x.createLinearGradient(0, 0, 0, -r); f.addColorStop(0, c0); f.addColorStop(.55, c1); f.addColorStop(1, c2); x.fillStyle = f; x.shadowColor = "rgba(70,18,0,.55)"; x.shadowBlur = 7; x.shadowOffsetY = 2; x.fill(); x.shadowColor = "transparent"; x.strokeStyle = "rgba(255,226,150,.22)"; x.lineWidth = 1.2; x.stroke();
  }
  const HUES = { orange: ["#8e2a04", "#e2660b", "#ffa02e"], deep: ["#7a1d04", "#cf4a07", "#f5821c"], yellow: ["#a85a04", "#efa311", "#ffd75a"], rose: ["#3d0510", "#8a1326", "#c8314a"], white: ["#b9b58f", "#ece6cf", "#fffdf2"] };
  function marigold(x, hue) { const c = HUES[hue]; for (const [r, n, w] of [[116, 17, 46], [100, 16, 42], [82, 14, 38], [64, 12, 32], [46, 10, 26], [29, 8, 20], [15, 5, 14]]) { const off = rnd() * 6; for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU + off + (rnd() - .5) * .22); const k = .92 + rnd() * .14; ruffle(x, r * k, w * k, ...c); x.restore(); } } const l = x.createRadialGradient(-34, -44, 8, 0, 0, 122); l.addColorStop(0, "rgba(255,240,190,.30)"); l.addColorStop(.5, "rgba(255,200,90,0)"); l.addColorStop(1, "rgba(60,8,0,.42)"); x.globalCompositeOperation = "source-atop"; }
  function shadeBall(x, a = 1) { const l = x.createRadialGradient(-36, -46, 6, 0, 0, 124); l.addColorStop(0, `rgba(255,244,205,${.34 * a})`); l.addColorStop(.5, "rgba(255,200,90,0)"); l.addColorStop(1, `rgba(50,6,0,${.5 * a})`); x.fillStyle = l; x.fillRect(-128, -128, 256, 256); }
  function leaf(x, a = "#1d4a26", b = "#5f8f3d") { x.beginPath(); x.moveTo(0, -122); x.bezierCurveTo(46, -70, 44, 50, 0, 122); x.bezierCurveTo(-44, 50, -46, -70, 0, -122); const f = x.createLinearGradient(-40, 0, 40, 0); f.addColorStop(0, b); f.addColorStop(.48, a); f.addColorStop(.52, "#86a955"); f.addColorStop(1, a); x.fillStyle = f; x.fill(); x.strokeStyle = "rgba(220,230,150,.35)"; x.lineWidth = 2; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 22 + 14); x.quadraticCurveTo(18, i * 22, 32, i * 22 - 16); x.moveTo(0, i * 22 + 14); x.quadraticCurveTo(-18, i * 22, -32, i * 22 - 16); x.stroke(); } }
  function petal(x, c, long = 1) { x.beginPath(); x.moveTo(0, 104); x.bezierCurveTo(-88 / long, 40, -84 / long, -70, -14, -104); x.quadraticCurveTo(0, -92, 14, -104); x.bezierCurveTo(84 / long, -70, 88 / long, 40, 0, 104); const f = x.createLinearGradient(-30, 104, 30, -104); f.addColorStop(0, c[0]); f.addColorStop(.4, c[1]); f.addColorStop(1, c[2]); x.shadowColor = "rgba(5,18,12,.6)"; x.shadowBlur = 18; x.shadowOffsetX = 5; x.shadowOffsetY = 9; x.fillStyle = f; x.fill(); x.shadowColor = "transparent"; x.save(); x.clip(); x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 5; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(0, 104); x.quadraticCurveTo(i * 22 / long, 0, i * 16 / long, -104); x.stroke(); } x.restore(); }

  const MAKE = {
    /* 1. Marigold door: garlands hang in the shape of an arch. Brush them and they swing */
    marigold(h, g) {
      const [art, x] = paper(1024); ["orange", "deep", "yellow", "orange", "yellow", "deep"].forEach((c, i) => tile(x, i, x => { marigold(x, c); shadeBall(x); })); tile(x, 6, x => { marigold(x, "rose"); shadeBall(x, .8); }); tile(x, 7, x => leaf(x)); tile(x, 8, x => leaf(x, "#275a2a", "#789f45")); 
      const draw = sprites(g, art); let S = [], D, W, H, n = 0;
      return {
        size(w, hh) {
          W = w; H = hh; S = []; seed = 5; const ph = w < 760, f = ph ? 31 : clamp(w / 34, 36, 54), top = ph ? 74 : 78, words = h.querySelector(".in").getBoundingClientRect(), text = h.querySelector("h1").getBoundingClientRect();
          const gap = f * (ph ? .98 : 1.02), count = Math.ceil(w / gap) + 1, open = ph ? 1.02 : clamp((text.width / 2 + 130) / (w / 2), .5, .86), yTop = text.top - words.top + (h.querySelector(".in").offsetTop) - (ph ? 58 : 84);
          for (const back of [1, 0]) for (let i = 0; i < count; i++) {
            const px = (i + (back ? .5 : 0)) * gap - (count * gap - w) / 2, u = Math.abs(px / (w / 2) - 1), o = back ? open * .94 : open, a = u / o; let end = a < 1 ? yTop + (H * (ph ? .86 : 1.02) - yTop) * (1 - (1 - a ** (ph ? 7 : 5)) ** .5) : H * 1.1; end += (rnd() - .5) * f * .5; const seg = f * .66, m = Math.max(2, Math.round((end - top - (back ? f * .3 : 0)) / seg)), s = { back, f: f * (back ? .92 : 1), seg, m, x: new Float32Array(m), y: new Float32Array(m), ox: new Float32Array(m), oy: new Float32Array(m), ax: px, k: [], r: [], end: a < 1 };
            for (let j = 0; j < m; j++) { s.x[j] = s.ox[j] = px; s.y[j] = s.oy[j] = top + (i % 2) * seg * .5 + j * seg; const yel = (j + (i % 2 ? 0 : 3)) % 6 > 3; s.k.push(yel ? (rnd() < .5 ? 2 : 4) : [0, 1, 3, 5][rnd() * 4 | 0]); s.r.push(rnd() * TAU); } S.push(s);
          }
          n = S.reduce((t, s) => t + s.m + 3, 0) + count * 3; D = new Float32Array(n * 8);
        },
        begin() { S.forEach(s => { const dir = s.ax < W / 2 ? 1 : -1, near = 1 - Math.abs(s.ax / W - .5) * 1.4; for (let j = 1; j < s.m; j++) { s.x[j] += dir * near * j * s.seg * .5; s.ox[j] = s.x[j] + dir * near * 5; } }); }, // the curtain has just been parted
        step(dt, p) {
          let go = 0; const R = W < 760 ? 58 : 84;
          for (const s of S) {
            for (let j = 1; j < s.m; j++) {
              let vx = (s.x[j] - s.ox[j]) * .978, vy = (s.y[j] - s.oy[j]) * .978; if (p.on) { const dx = s.x[j] - p.x, dy = s.y[j] - p.y, d = Math.hypot(dx, dy); if (d < R) { const k = (1 - d / R) * (s.back ? .6 : 1); vx += clamp(p.vx * .16, -9, 9) * k + dx / (d + 1) * k * 1.5; vy += clamp(p.vy * .05, -3, 3) * k; } }
              s.ox[j] = s.x[j]; s.oy[j] = s.y[j]; s.x[j] += vx; s.y[j] += vy + .62; go += Math.abs(vx);
            }
            for (let it = 0; it < 7; it++) for (let j = 1; j < s.m; j++) { const dx = s.x[j] - s.x[j - 1], dy = s.y[j] - s.y[j - 1], d = Math.hypot(dx, dy) || 1, e = (d - s.seg) / d, a = j === 1 ? 0 : .5; s.x[j - 1] += dx * e * a; s.y[j - 1] += dy * e * a; s.x[j] -= dx * e * (1 - a); s.y[j] -= dy * e * (1 - a); }
          } return go > n * .012;
        },
        draw() {
          let i = 0; const put = (x, y, s, r, t, sh, q = 1) => { D.set([x, y, s, r, t, sh, q, 0], i); i += 8; };
          for (const back of [1, 0]) { for (const s of S) if (s.back === back) { const sh = back ? .5 : 1; for (let j = 0; j < s.m; j++) { const a = j ? Math.atan2(s.x[j - 1] - s.x[j], s.y[j] - s.y[j - 1]) : 0; put(s.x[j], s.y[j], s.f * 1.12, s.r[j] + a, s.k[j], sh * (.93 + .1 * Math.sin(s.r[j]))); } if (s.end && s.m > 1) { const e = s.m - 1, a = Math.atan2(s.x[e - 1] - s.x[e], s.y[e] - s.y[e - 1]); put(s.x[e] - Math.sin(a) * s.f * .9, s.y[e] + Math.cos(a) * s.f * .9, s.f * 1.15, a, 7 + back, sh * .95); put(s.x[e] - Math.sin(a) * s.f * .3, s.y[e] + Math.cos(a) * s.f * .3, s.f * 1.02, s.r[0], 6, sh); } } }
          const f = S[0]?.f || 40; for (let k = 0, m = Math.ceil(W / (f * .55)); k <= m && i < D.length - 8; k++) put(k * f * .55, S[0].y[0] + f * .2, f * 1.5, (k % 2 ? .16 : -.16), 7 + k % 2, 1); // mango leaves along the top
          g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); draw(D.subarray(0, i), i / 8, W, H);
        },
      };
    },

    /* 2. Silk: the green ground becomes a woven sari with a gold flower. Pull it */
    async silk(h, g) {
      const flower = tex(g, await load("n-gold.webp"), { mip: true, repeat: true });
      const P = prog(g, `#version 300 es
        layout(location=0) in vec3 a; layout(location=1) in vec3 nn; layout(location=2) in vec2 c; uniform vec2 res; out vec3 N; out vec3 V; out vec2 uv; void main() { N = nn; uv = c; V = a; vec2 p = a.xy / res * 2. - 1.; float w = 1. - a.z / 1800.; gl_Position = vec4(p.x, -p.y, -a.z / 900. * w, w); }`,
        HEAD.replace("out vec4 o;", "out vec4 o; in vec3 N; in vec3 V; in vec2 uv; uniform sampler2D art; uniform vec2 res; uniform vec3 med; uniform float dpr, hem; uniform vec4 calm;") + `
        float zari(vec2 p, float s) { vec4 t = texture(art, p / s + .5); vec2 e = abs(p / s); return t.a * step(max(e.x, e.y), .5); }
        void main() {
          vec3 n = normalize(N), L = normalize(vec3(-.5, -.62, .72)), E = vec3(0, 0, 1), H = normalize(L + E);
          vec2 p = uv; float d = length(p - med.xy) / med.z;
          float big = zari(p - med.xy, med.z * 2.); float cell = med.z * .3; vec2 row = p / cell; row.x += .5 * mod(floor(row.y), 2.); vec2 q = (fract(row) - .5) * cell; float buti = zari(q, cell * .34) * smoothstep(1.02, 1.12, d); vec2 cd = max(abs(p - calm.xy) - calm.zw, 0.); buti *= smoothstep(10., 70., length(cd)) * smoothstep(64., 100., p.y);
          float y = res.y - p.y, bw = hem; float band = step(y, bw); float edge = smoothstep(1.5, 0., abs(y - bw)) + smoothstep(1.5, 0., abs(y - bw * .86)) + smoothstep(2., 0., abs(y - bw * .12)); vec2 bq = vec2((fract(p.x / (bw * .74)) - .5) * bw * .74, y - bw * .49); float border = max(edge, band * zari(bq, bw * .68));
          float gold = clamp(max(max(big, buti * .85), border), 0., 1.);
          float w1 = sin(uv.x * 2.4) * sin(uv.y * 2.4), grain = noise(uv * vec2(.05, 1.6)) * .6 + noise(uv * vec2(1.6, .04)) * .4;
          vec3 T = normalize(vec3(1, 0, -n.x / max(n.z, .2))), B = normalize(vec3(0, 1, -n.y / max(n.z, .2)));
          float th = dot(T, H), bh = dot(B, H), sheen = pow(sqrt(max(0., 1. - th * th)), 34.), sheen2 = pow(sqrt(max(0., 1. - bh * bh)), 26.), diff = max(dot(n, L), 0.), graze = pow(1. - n.z, 1.6);
          float ao = smoothstep(-34., 26., V.z) * .55 + .45;
          vec3 silk = mix(vec3(.030, .150, .118), vec3(.070, .305, .245), diff * ao) + vec3(.13, .36, .27) * sheen * .55 * ao * (.75 + .5 * grain) + vec3(.42, .36, .14) * graze * .35 * diff; silk *= .95 + .06 * w1;
          vec3 zr = mix(vec3(.30, .19, .055), vec3(.80, .60, .26), diff * ao) + vec3(1., .86, .52) * (sheen * .45 + sheen2 * .5) * ao * (.55 + .8 * grain); zr *= .86 + .2 * sin(uv.y * 3.1 + uv.x * .6);
          vec3 c = mix(silk, zr, gold * .92); float quiet = 1.; o = vec4(c * quiet, 1.);
        }`);
      const pos = g.createBuffer(), idx = g.createBuffer(), vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, pos); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 32, o); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, idx);
      let W, H, nx, ny, d, v, base, D, count, cx, cy, grab = null, M, calm;
      return {
        size(w, hh) {
          W = w; H = hh; const ph = w < 900 || w < hh; cx = ph ? 11 : 15; const ov = 90; nx = Math.ceil((w + ov * 2) / cx) + 1; ny = Math.ceil((hh + ov) / cx) + 1; cy = cx; const n = nx * ny; d = new Float32Array(n * 3); v = new Float32Array(n * 3); base = new Float32Array(n * 3); D = new Float32Array(n * 8); const b = h.getBoundingClientRect(), h1 = h.querySelector("h1").getBoundingClientRect(), bt = h.querySelector(".btn").getBoundingClientRect(), bb = bt.bottom - b.top, ww = Math.max(h1.width, 300); calm = [ph ? w / 2 : bt.left - b.left + ww / 2, (h1.top - b.top + bb) / 2, ph ? w / 2 : ww / 2, (bb - h1.top + b.top) / 2]; M = ph ? [w * .5, 0, Math.min(w * .47, (hh - bb - 58 - 34) / 2)] : [w * .735, hh * .47, Math.min(w * .24, hh * .4)]; if (ph) M[1] = bb + 16 + M[2];
          const lam = ph ? 118 : 205; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, x = i * cx - ov, y = j * cy - 4, u = x / lam, t = y / hh; const s = u * TAU + Math.sin(u * 1.7) * 1.3 + t * 1.1 * Math.sin(u * .8 + 1); const z = (Math.sin(s) + .38 * Math.sin(s * 2.1 + 1.3 + t * 2) + .22 * Math.sin(u * 2.3 - t * 3.2)) * (ph ? 11 : 20) * (.55 + .6 * t); base[k] = x + Math.cos(s) * 5; base[k + 1] = y; base[k + 2] = z; }
          const I = new Uint32Array((nx - 1) * (ny - 1) * 6); let q = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; I.set([a, a + 1, a + nx, a + 1, a + nx + 1, a + nx], q); q += 6; } count = q; g.bindVertexArray(vao); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW); this.ov = ov;
        },
        begin() { for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3, t = j / ny; d[k] = -90 * t * t; d[k + 2] = 70 * t * Math.sin(i * .21 + t * 3); } },
        step(dt, p) {
          if (p.on && !grab) grab = { x: p.x, y: p.y }; if (!p.on) grab = null; if (grab) { grab.x += (p.x - grab.x) * (p.down ? .012 : .14); grab.y += (p.y - grab.y) * (p.down ? .012 : .14); }
          const R = p.down ? 190 : 130, r2 = R * R, px = grab ? p.x - grab.x : 0, py = grab ? p.y - grab.y : 0, len = Math.hypot(px, py), lim = len > 150 ? 150 / len : 1; let go = 0;
          for (let it = 0; it < 2; it++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
            const k = (j * nx + i) * 3, l = i ? k - 3 : k, r = i < nx - 1 ? k + 3 : k, u = k - nx * 3, b = j < ny - 1 ? k + nx * 3 : k;
            let f = 0; if (grab) { const dx = base[k] + d[k] - p.x, dy = base[k + 1] + d[k + 1] - p.y, q = (dx * dx + dy * dy) / r2; if (q < 1) f = (1 - q) * (1 - q); }
            for (let c = 0; c < 3; c++) { const a = k + c, lap = d[l + c] + d[r + c] + (d[u + c] + d[b + c]) * 1.15 - 4.3 * d[a]; let acc = lap * .2 - d[a] * .0035; if (f) acc += c === 0 ? (px * lim - d[a]) * f * .13 : c === 1 ? (py * lim - d[a]) * f * .13 : (34 * Math.min(1, len / 40) - d[a]) * f * .1; v[a] = (v[a] + acc) * .93; }
          }
          for (let a = nx * 3; a < d.length; a++) { d[a] += v[a]; go += Math.abs(v[a]); } return !!grab && len > 1 || go / d.length > .006;
        },
        draw() {
          const Z = (i, j, c) => { i = clamp(i, 0, nx - 1); j = clamp(j, 0, ny - 1); const k = (j * nx + i) * 3 + c; return base[k] + d[k]; };
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, o = k * 8, ax = Z(i + 1, j, 0) - Z(i - 1, j, 0) || 1, ay = Z(i + 1, j, 1) - Z(i - 1, j, 1), az = Z(i + 1, j, 2) - Z(i - 1, j, 2), bx = Z(i, j + 1, 0) - Z(i, j - 1, 0), by = Z(i, j + 1, 1) - Z(i, j - 1, 1) || 1, bz = Z(i, j + 1, 2) - Z(i, j - 1, 2); let X = ay * bz - az * by, Y = az * bx - ax * bz, N = ax * by - ay * bx; const m = Math.hypot(X, Y, N) || 1; D[o] = Z(i, j, 0); D[o + 1] = Z(i, j, 1); D[o + 2] = Z(i, j, 2); D[o + 3] = X / m; D[o + 4] = Y / m; D[o + 5] = N / m; D[o + 6] = i * cx - this.ov; D[o + 7] = j * cy - 4; }
          g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.clearColor(.05, .2, .16, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(P.p); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, pos); g.bufferData(g.ARRAY_BUFFER, D, g.DYNAMIC_DRAW); g.bindTexture(g.TEXTURE_2D, flower); g.uniform2f(P.u("res"), W, H); g.uniform3f(P.u("med"), ...M); g.uniform4f(P.u("calm"), ...calm); g.uniform1f(P.u("hem"), W < 760 ? 58 : 84); g.drawElements(g.TRIANGLES, count, g.UNSIGNED_INT, 0);
        },
      };
    },

    /* 3. Petals: a flower rangoli made of thousands of petals. Sweep it and it settles back */
    petals(h, g) {
      const [art, x] = paper(1024); [["#a8360a", "#ee7a12", "#ffb347"], ["#b86a06", "#f4b01c", "#ffe07a"], ["#4d0714", "#a31a30", "#dc4a5e"], ["#a9a37c", "#efe9d2", "#fffef6"], ["#8a2a06", "#d95a0a", "#f98d2a"], ["#a55c06", "#e79a12", "#ffcb4d"], ["#3f0510", "#861428", "#c23a50"]].forEach((c, i) => tile(x, i, x => petal(x, c, i === 3 ? 1.35 : 1))); tile(x, 7, x => { x.shadowColor = "rgba(5,18,12,.6)"; x.shadowBlur = 16; x.shadowOffsetY = 8; leaf(x, "#2a6a35", "#7fb055"); });
      const draw = sprites(g, art); let W, H, N, a, D, cx, cy, R, T = 0;
      const pick = (r, t) => { // which flower goes where, from the middle out
        const lobe = (n, off = 0) => Math.abs(Math.cos(t * n / 2 + off));
        if (r < .075) return 2; if (r < .125) return 3; if (r < .33) { const e = .17 + .155 * lobe(8) ** .7; return r < e - .035 ? 0 : r < e ? 3 : 7; } if (r < .365) return 1;
        if (r < .60) { const e = .40 + .19 * lobe(16) ** .8; return r < e - .05 ? (r < e - .11 ? 2 : 0) : r < e ? 1 : 3; } if (r < .635) return 7; if (r < .665) return 1;
        const e = .70 + .27 * lobe(16, Math.PI / 2) ** .62; return r < e - .075 ? (r < e - .17 ? 1 : 0) : r < e - .035 ? 3 : r < e ? 2 : -1;
      };
      return {
        size(w, hh) {
          W = w; H = hh; seed = 3; const ph = w < 900; const bb = h.querySelector(".btn").getBoundingClientRect().bottom - h.getBoundingClientRect().top; R = ph ? Math.min(w * .56, 420) : Math.min(hh * .52, w * .31); cx = ph ? w * .5 : w * .725; cy = ph ? bb + 26 + R : hh * .53; const s = ph ? 14 : 19, gap = s * .47, want = Math.min(9500, Math.round(R * R * Math.PI / (gap * gap))), L = []; for (let i = 0; i < want; i++) { const r = Math.sqrt((i + .5) / want), t = i * 2.399963, k = pick(r, t); if (k < 0) continue; L.push([r, t, k]); } L.sort((p, q) => q[0] - p[0]);
          N = L.length; a = { hx: new Float32Array(N), hy: new Float32Array(N), x: new Float32Array(N), y: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), r: new Float32Array(N), hr: new Float32Array(N), s: new Float32Array(N), k: new Uint8Array(N), w: new Float32Array(N), sh: new Float32Array(N) }; D = new Float32Array(N * 8);
          L.forEach(([r, t, k], i) => { const j = gap * .35; a.hx[i] = a.x[i] = cx + Math.cos(t) * r * R + (rnd() - .5) * j; a.hy[i] = a.y[i] = cy + Math.sin(t) * r * R + (rnd() - .5) * j; a.hr[i] = a.r[i] = t + Math.PI / 2 + (rnd() - .5) * 1.3; a.s[i] = s * (.86 + rnd() * .36); a.k[i] = k < 3 && rnd() < .4 ? k + 4 - (k === 2 ? 0 : 0) : k; a.sh[i] = .84 + rnd() * .24; }); T = 9;
        },
        begin() { T = 0; const from = [W * 1.05, H * 1.1]; for (let i = 0; i < N; i++) { const q = Math.hypot(a.hx[i] - cx, a.hy[i] - cy) / R; a.x[i] = from[0] + rnd() * 160; a.y[i] = from[1] + rnd() * 200; a.w[i] = -(q * .75 + rnd() * .35); a.r[i] = rnd() * TAU; } }, // thrown in by the handful, the middle first
        step(dt, p) {
          T += dt; let go = 0; const Rr = W < 900 ? 46 : 78, sp = Math.hypot(p.vx, p.vy);
          for (let i = 0; i < N; i++) {
            if (a.w[i] < 0) { a.w[i] = Math.min(0, a.w[i] + dt); go++; continue; } if (p.on && sp > .4) { const dx = a.x[i] - p.x, dy = a.y[i] - p.y, q = dx * dx + dy * dy; if (q < Rr * Rr) { const d = Math.sqrt(q) + 1, k = 1 - d / Rr, z = Math.min(sp, 34) * k; a.vx[i] += p.vx * .24 * k + dx / d * z * .3 + (rnd() - .5) * z * .3; a.vy[i] += p.vy * .24 * k + dy / d * z * .3 + (rnd() - .5) * z * .3; a.w[i] = .5 + rnd() * .9; } }
            if (a.w[i] > 0) { a.w[i] = Math.max(0, a.w[i] - dt); a.vx[i] *= .87; a.vy[i] *= .87; a.r[i] += (a.vx[i] - a.vy[i]) * .035; go++; }
            else { const dx = a.hx[i] - a.x[i], dy = a.hy[i] - a.y[i]; if (Math.abs(dx) + Math.abs(dy) + Math.abs(a.vx[i]) + Math.abs(a.vy[i]) < .15) { a.x[i] = a.hx[i]; a.y[i] = a.hy[i]; a.vx[i] = a.vy[i] = 0; continue; } a.vx[i] = (a.vx[i] + dx * .011) * .84; a.vy[i] = (a.vy[i] + dy * .011) * .84; a.r[i] += (a.hr[i] - a.r[i]) * .06; go++; }
            a.x[i] += a.vx[i]; a.y[i] += a.vy[i];
          } return go > 0;
        },
        draw() { for (let i = 0, o = 0; i < N; i++, o += 8) { const v = Math.min(.9, (Math.abs(a.vx[i]) + Math.abs(a.vy[i])) * .035); D[o] = a.x[i]; D[o + 1] = a.y[i]; D[o + 2] = a.s[i] * 1.35; D[o + 3] = a.r[i]; D[o + 4] = a.k[i]; D[o + 5] = a.sh[i]; D[o + 6] = 1 - v * .4; D[o + 7] = v; } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); draw(D, N, W, H); },
      };
    },

    /* 4. Lamp: the headline is carved in the wall. You hold the lamp */
    async lamp(h, g) {
      const img = await load("n-gold.webp"); const P = prog(g, FULL, HEAD + `
        uniform sampler2D relief; uniform vec2 res; uniform vec3 lamp; uniform float dpr, flick, deep;
        vec4 R(vec2 p) { return texture(relief, p / res); } float ht(vec2 p) { return R(p).r * deep; }
        void main() {
          vec2 p = vec2(gl_FragCoord.x, res.y * dpr - gl_FragCoord.y) / dpr; vec4 r = R(p); float h0 = r.r * deep;
          float e = 1.1; vec2 gr = vec2(ht(p + vec2(e, 0)) - ht(p - vec2(e, 0)), ht(p + vec2(0, e)) - ht(p - vec2(0, e))) / (2. * e);
          float grit = noise(p * .9) * .5 + noise(p * .23) * .5; vec2 ng = vec2(noise(p * .7) - noise(p * .7 + vec2(.9, 0)), noise(p * .7) - noise(p * .7 + vec2(0, .9))) * .22; float text = r.g, leafy = r.b;
          vec3 n = normalize(vec3(-gr * 1.25 + ng * (1. - text * .75), 1.)); vec3 to = vec3(lamp.xy - p, lamp.z - h0); float dist = length(to); vec3 L = to / dist;
          vec2 dir = normalize(to.xy + 1e-4); float run = min(length(to.xy), 150.), occ = 0., st = run / 22.; float j = hash(gl_FragCoord.xy) * st; for (int i = 1; i <= 22; i++) { float t = float(i) * st - j; float ray = h0 + (lamp.z - h0) * t / max(length(to.xy), 1.); occ = max(occ, (ht(p + dir * t) - ray) / (1.2 + t * .05)); } float lit = 1. - clamp(occ, 0., 1.) * .9;
          float S = min(res.x, res.y), fall = flick / (1. + pow(dist / (S * .46), 2.) * 1.5); float diff = max(dot(n, L), 0.); vec3 H = normalize(L + vec3(0, 0, 1)); float sp = pow(max(dot(n, H), 0.), 26.), sp2 = pow(max(dot(n, H), 0.), 90.);
          vec3 wall = mix(vec3(.070, .270, .215), vec3(.100, .350, .285), grit); vec3 gold = mix(vec3(.58, .40, .15), vec3(.86, .66, .32), .5 + .5 * grit); float worn = smoothstep(.10, .5, leafy) * (.55 + .5 * noise(p * .06)); vec3 alb = mix(wall, gold * .8, worn * .85); alb = mix(alb, vec3(.97, .83, .55), text);
          vec3 warm = vec3(1.0, .74, .44); vec3 c = alb * (vec3(.50, .56, .54) * (.72 - .5 * n.y) + text * vec3(.36, .34, .30)) + mix(alb, vec3(dot(alb, vec3(.35, .55, .1))) * vec3(1.05, .95, .62), .42 * (1. - text)) * warm * diff * lit * fall * 2.5 + warm * (sp * .35 + sp2 * .8) * lit * fall * (text * .9 + worn * .8 + .06);
          vec2 f = p - lamp.xy; float glow = exp(-length(f) / (S * .11)); c += vec3(1., .62, .24) * glow * .42 * flick;
          vec2 q = f / 19.; q.y += .55; q.x += sin(q.y * 1.4 + flick * 9.) * .12 * max(0., -q.y); float body = length(vec2(q.x * (1.15 + max(0., -q.y) * .55), q.y > 0. ? q.y * 1.15 : q.y * .46)); float fl = smoothstep(1.02, .42, body), core = smoothstep(.95, .12, length(vec2(q.x * 1.5, (q.y + .10) * (q.y > -.1 ? 1.2 : .48)))); c += vec3(1., .42, .08) * smoothstep(1.9, .7, body) * .30; c = mix(c, mix(vec3(1., .60, .16), vec3(1., .97, .82), core), fl); c = mix(c, vec3(.35, .45, .85), fl * smoothstep(.55, .95, q.y) * .5);
          o = vec4(pow(clamp(c, 0., 1.), vec3(.94)), 1.);
        }`);
      const T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
      let W, H, L = null, home, t = 0, fl = 1;
      const line = (s, d, o, n, k, r) => { let q = s[o] * (r + 1); for (let i = 1; i <= r; i++) q += s[o + Math.min(n - 1, i) * k]; for (let i = 0; i < n; i++) { d[o + i * k] = q / (2 * r + 1); q += s[o + Math.min(n - 1, i + r + 1) * k] - s[o + Math.max(0, i - r) * k]; } };
      const blur = (a, w, h, r) => { const b = new Float32Array(a.length); for (let k = 0; k < 2; k++) { for (let y = 0; y < h; y++) line(a, b, y * w, w, 1, r); for (let x = 0; x < w; x++) line(b, a, x, h, w, r); } return a; };
      return {
        size(w, hh) {
          W = w; H = hh; const k = Math.min(1.5, 1500 / Math.max(w, hh)), cw = Math.round(w * k), ch = Math.round(hh * k), box = h.getBoundingClientRect(), h1 = h.querySelector("h1"), css = getComputedStyle(h1); const x = Object.assign(document.createElement("canvas"), { width: cw, height: ch }).getContext("2d", { willReadFrequently: true }); x.scale(k, k); x.fillStyle = "#fff"; x.font = `400 ${css.fontSize} ${css.fontFamily}`; x.letterSpacing = css.letterSpacing;
          h1.querySelectorAll("span").forEach(s => { const r = s.getBoundingClientRect(), m = x.measureText(s.textContent); x.fillText(s.textContent, r.left - box.left, r.top - box.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); });
          const grab = () => { const d = x.getImageData(0, 0, cw, ch).data, a = new Float32Array(cw * ch); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return a; }; const sharp = grab(), soft = blur(sharp.slice(), cw, ch, Math.max(1, Math.round(1.6 * k))), box2 = h.querySelector(".tell").getBoundingClientRect(); const hr = h1.getBoundingClientRect(), br = h.querySelector(".btn").getBoundingClientRect(), zx = Math.min(hr.left, box2.left) - box.left, zw = Math.max(hr.width, box2.width), zt = hr.top - box.top, zh = br.bottom - hr.top; x.beginPath(); x.ellipse(w / 2, zt + zh / 2, zw * .56 + 14, zh * .56, 0, 0, TAU); x.fill(); const wide = blur(grab(), cw, ch, Math.round(26 * k));
          x.clearRect(0, 0, w, hh); const R = w < 760 ? w * 1.5 : Math.max(w * .62, hh * 1.25); x.drawImage(img, w / 2 - R / 2, hh * .5 - R / 2, R, R); const fs = grab(), fb = blur(fs.slice(), cw, ch, Math.max(1, Math.round(1.8 * k))); const O = new Float32Array(cw * ch * 4); for (let i = 0; i < cw * ch; i++) { const clear = 1 - clamp(wide[i] * 1.25); O[i * 4] = Math.max(soft[i], 0) + fb[i] * .34 * clear; O[i * 4 + 1] = sharp[i]; O[i * 4 + 2] = fs[i] * clear; O[i * 4 + 3] = 1; }
          g.bindTexture(g.TEXTURE_2D, T); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, cw, ch, 0, g.RGBA, g.FLOAT, O); const r = h1.getBoundingClientRect(); home = w < 760 ? [w * .80, r.top - box.top - 58] : [Math.min(w * .84, r.right - box.left + 110), r.top - box.top + r.height * .34]; L ??= [...home]; h.classList.add("carved");
        },
        begin() { L = [W * .1, H * .9]; }, // the lamp is carried in
        step(dt, p) { t += dt; const go = p.on ? [p.x, p.y - (p.touch ? 46 : 0)] : home; const e = 1 - Math.exp(-dt * (p.on ? 9 : 2.4)); L[0] += (go[0] - L[0]) * e; L[1] += (go[1] - L[1]) * e; fl = 1 + (Math.sin(t * 9.1) * .5 + Math.sin(t * 14.7 + 1) * .3 + Math.sin(t * 23) * .2) * .055; return true; },
        draw() { g.disable(g.BLEND); g.useProgram(P.p); g.bindTexture(g.TEXTURE_2D, T); g.uniform2f(P.u("res"), W, H); g.uniform1f(P.u("dpr"), g.canvas.width / W); g.uniform3f(P.u("lamp"), L[0], L[1], W < 760 ? 62 : 84); g.uniform1f(P.u("flick"), fl); g.uniform1f(P.u("deep"), W < 760 ? 9 : 15); g.drawArrays(g.TRIANGLES, 0, 3); },
      };
    },

    /* 5. Mirror work: hundreds of stitched mirrors turn to face you */
    mirror(h, g) {
      const P = prog(g, FULL, HEAD + `
        uniform vec2 res, mid, me; uniform float dpr, unit, hole, t; const float TAU = 6.2831853;
        vec3 thread(vec3 c, float along, float across) { float s = sin(along) * .5 + .5; return c * (.55 + .6 * s) * (.75 + .4 * across); }
        vec3 room(vec2 d) { vec3 c = mix(vec3(.10, .27, .23), vec3(.62, .70, .62), smoothstep(-.9, 1.1, -d.y + d.x * .25)); vec2 q = d * 3.1 + 7.; vec2 i = floor(q), f = fract(q) - .5; float s = hash(i); f -= (vec2(hash(i + 3.), hash(i + 9.)) - .5) * .5; float b = smoothstep(.27, .20, length(f)) * step(.35, s); c = mix(c, s > .8 ? vec3(.95, .42, .30) : vec3(1., .80, .42), b * .85); return c + vec3(1., .93, .76) * exp(-dot(d, d) * 5.) * 1.25; }
        void main() {
          vec2 p = vec2(gl_FragCoord.x, res.y * dpr - gl_FragCoord.y) / dpr, v = p - mid; float r = length(v), a = atan(v.y, v.x), px = 1. / dpr;
          float wv = .92 + .08 * sin(p.x * 2.2) * sin(p.y * 2.2); vec3 c = mix(vec3(.050, .195, .155), vec3(.085, .290, .232), exp(-dot(v, v) / (res.y * res.y * .5))) * wv; c *= .94 + .12 * noise(p * .5);
          float k = floor((r - hole) / unit); if (r > hole) {
            float kind = mod(k, 3.), rk = hole + (k + .5) * unit, n = floor(TAU * rk / (unit * (kind == 1. ? .60 : 1.04))); n = max(n, 6.); float w = TAU / n, off = mod(k, 2.) * w * .5, id = floor((a + off) / w + .5), ac = id * w - off; vec2 cc = vec2(cos(ac), sin(ac)) * rk, q = v - cc; float qr = length(q), qa = atan(q.y, q.x) - ac; float M = unit * (kind == 1. ? .19 : kind == 0. ? .335 : .27);
            float ring = abs(r - (hole + k * unit)); vec3 gold = vec3(.83, .63, .29), red = vec3(.60, .13, .17);
            float ch = abs(ring - 2.2 - 1.6 * sin(a * rk * .55)); c = mix(c, thread(gold, a * rk * 1.1, 1.), smoothstep(1.7, .5, ch));
            float lobes = kind == 2. ? 5. : 4., pr = M * (1.34 + .30 * abs(cos(qa * lobes))); vec3 pc = kind == 0. ? red : kind == 1. ? vec3(.93, .87, .74) : gold; c *= 1. - .45 * smoothstep(pr + 7., pr - 1., length(q - vec2(1.5, 3.))); float pm = smoothstep(pr + px, pr - px, qr); c = mix(c, thread(pc, qa * lobes * 14., smoothstep(M, pr, qr)), pm);
            float stitch = smoothstep(M * 1.17 + px, M * 1.17 - px, qr); c = mix(c, thread(gold * 1.12, qa * floor(M * 2.6), 1. - abs(qr / M - 1.07) * 6.), stitch);
            if (qr < M) { vec2 jit = (vec2(hash(vec2(k, id)), hash(vec2(id, k + 7.))) - .5) * .55; vec2 aim = (me - mid - cc) / (unit * 5.2); aim /= 1. + length(aim) * .55; vec2 d = aim + jit + q / M * .42; vec3 m = room(d); m *= .80 + .22 * noise(q * .35 + id * 9.); m *= smoothstep(M, M * .86, qr) * .45 + .55; float glint = exp(-dot(aim + jit, aim + jit) * 7.); m += vec3(1., .9, .66) * glint * .45; c = m; }
            vec2 between = vec2(cos(ac + w * .5), sin(ac + w * .5)) * (hole + (k + 1.) * unit); float bead = length(v - between); c = mix(c, vec3(.96, .90, .76) * (.7 + .5 * smoothstep(3.6, 0., length(v - between + 1.))), smoothstep(3.6, 2.6, bead));
          }
          c = mix(c, vec3(.055, .205, .165) * wv, smoothstep(92., 74., p.y)); c = mix(c, thread(vec3(.83, .63, .29), p.x * 1.1, 1.), smoothstep(2.4, 1., abs(p.y - 84. - 1.6 * sin(p.x * .5)))); vec2 m = v - (me - mid); c += vec3(1., .82, .5) * exp(-length(m) / 210.) * .10; c *= 1. - .35 * smoothstep(.55, 1.15, length((p - res * .5) / res)); o = vec4(c, 1.);
        }`);
      let W, H, me = null, home, hole, unit, mid, t = 0;
      return {
        size(w, hh) { W = w; H = hh; const ph = w < 760, b = h.getBoundingClientRect(), top = h.querySelector("h1").getBoundingClientRect().top - b.top, low = h.querySelector(".btn").getBoundingClientRect().bottom - b.top; mid = [w / 2, (top + low) / 2]; const lines = [...h.querySelectorAll("h1 span")].map(s => s.getBoundingClientRect()); hole = Math.max((low - top) / 2 + (ph ? 16 : 40), ...lines.map(l => Math.hypot(l.width / 2, Math.max(Math.abs(l.top - b.top - mid[1]), Math.abs(l.bottom - b.top - mid[1]))) + (ph ? 4 : 26))); unit = ph ? 46 : 74; home = [w * .5, hh * .5]; me ??= [...home]; },
        begin() { me = [-W * .5, -H * .3]; }, // the room's light sweeps across once
        step(dt, p) { t += dt; const go = p.on ? [p.x, p.y] : home, e = 1 - Math.exp(-dt * (p.on ? 7 : 1.7)), dx = (go[0] - me[0]) * e, dy = (go[1] - me[1]) * e; me[0] += dx; me[1] += dy; return Math.abs(dx) + Math.abs(dy) > .04; },
        draw() { g.disable(g.BLEND); g.useProgram(P.p); g.uniform2f(P.u("res"), W, H); g.uniform2f(P.u("mid"), ...mid); g.uniform2f(P.u("me"), ...me); g.uniform1f(P.u("dpr"), g.canvas.width / W); g.uniform1f(P.u("unit"), unit); g.uniform1f(P.u("hole"), hole); g.drawArrays(g.TRIANGLES, 0, 3); },
      };
    },
  };

  async function start(h) {
    if (h.dataset.awake) return; h.dataset.awake = 1; const c = h.querySelector("canvas"), g = c.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" }); if (!g) return; await document.fonts.ready;
    let it; try { it = await MAKE[h.dataset.h](h, g); } catch (e) { console.warn("hero", h.dataset.h, e.message); return; }
    const p = { x: 0, y: 0, vx: 0, vy: 0, on: false, down: false, touch: false }; let last = 0, raf = 0, seen = true, still = false, w = 0, hh = 0, slow = 0, stuck = 0, frames = 0, cap = h.dataset.h === "lamp" || h.dataset.h === "mirror" ? 1.5 : 2;
    const fit = () => { w = h.clientWidth; hh = h.clientHeight; if (!w) return; const d = Math.min(cap, devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(hh * d); g.viewport(0, 0, c.width, c.height); };
    const wake = () => { if (!raf && !still && seen && !document.hidden && !h.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    let rest = 0; const tick = now => {
      raf = 0; if (h.hidden) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; if (last && now - last > 30) slow++; if (last && now - last > 75 && ++stuck > 6) { still = true; cap = 1; fit(); it.size(w, hh); it.draw(); return; } // too weak for this: show the finished picture and stop
      last = now; if (++frames === 50) { if (slow > 25 && cap > 1) { cap = 1; fit(); } frames = slow = 0; } // a slow phone gets fewer pixels, not fewer frames
      rest += dt; let go = false; while (rest > 1 / 120) { go = it.step(1 / 60, p); rest -= 1 / 60; p.vx *= .6; p.vy *= .6; } it.draw(); if (go || p.on) raf = requestAnimationFrame(tick);
    };
    const move = e => { const b = h.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (p.on) { p.vx = mix(p.vx, x - p.x, .6); p.vy = mix(p.vy, y - p.y, .6); } p.x = x; p.y = y; p.on = true; p.touch = e.pointerType !== "mouse"; wake(); }, out = () => { p.on = p.down = false; wake(); };
    h.addEventListener("pointermove", move, { passive: true }); h.addEventListener("pointerdown", e => { p.on = false; move(e); p.down = true; }, { passive: true }); h.addEventListener("pointerup", e => { p.down = false; if (e.pointerType !== "mouse") out(); }); h.addEventListener("pointercancel", out); h.addEventListener("pointerleave", out);
    fit(); it.size(w, hh); if (!STILL.matches) it.begin(); it.draw(); h.classList.add("live"); wake(); if (STILL.matches && h.dataset.h !== "lamp") { cancelAnimationFrame(raf); raf = 0; }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(h); document.addEventListener("visibilitychange", wake); let was = [w, hh]; new ResizeObserver(() => { const n = [h.clientWidth, h.clientHeight]; if (!n[0] || n[0] === was[0] && Math.abs(n[1] - was[1]) < 90) return; was = n; fit(); it.size(w, hh); it.draw(); wake(); }).observe(h);
    h.stats = () => ({ cap, w: c.width, h: c.height });
  }
  window.LifafaHero = { start }; document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".hero[data-h]:not([hidden])").forEach(h => window.pick || start(h)));
})();
