import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// The story of Shubh Lifafa: too many mixers, what the couple want, the idea, then the guest's side and the couple's side. The phone screens are the real app, filmed by clips.mjs.
const PLAN = await (await fetch("calm-plan.json")).json(), Q = new URLSearchParams(location.search), HOOK = Q.has("tall") && Q.has("hook"), OFF = HOOK ? 17 / 30 : 0, LENGTH = PLAN.length - OFF, FPS = 30, RENDER = Q.has("render"), TALL = Q.has("tall"), W = +Q.get("w") || (TALL ? 1080 : 1920), H = TALL ? W * 16 / 9 : W * 9 / 16;
const fit = (wide, tall) => TALL ? tall : wide; // ?tall&hook = the reel: opens by unwrapping gifts, joins the film at 7.05 s and runs OFF seconds ahead of it from there. ?tall = the same film for phones, 9:16: same times, words on top, picture below
const C = { beige: "#E8E1D0", ink: "#332107", soft: "#665944", green: "#173D2D", deep: "#0E2A1E", red: "#A3333A", gold: "#E2C27A", pink: "#EFA9B5", khadi: "#F7F1E5" };

/* ── Two clocks: NOW is the film; the scenes below keep the older film's times, and old(NOW) says which one to show ── */
const line = (t, a, b) => { const c = PLAN.clock; let i = 0; while (i < c.length - 2 && t >= c[i + 1][a]) i++; const p = c[i], q = c[i + 1]; return p[b] + (t - p[a]) / (q[a] - p[a]) * (q[b] - p[b]); };
const old = t => line(t, 0, 1), now = u => line(u, 1, 0); let NOW = 0;

/* ── Time ── */
const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, p) => a + (b - a) * p, PI = Math.PI;
const E = { out: x => 1 - (1 - x) ** 4, in: x => x ** 4, io: x => x < .5 ? 8 * x ** 4 : 1 - (2 - 2 * x) ** 4 / 2, expo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), line: x => x, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 };
const k = (t, at, d, e = E.out) => e(clamp((t - at) / d));
const ring = (t, at, f = 26, d = 7) => t < at ? 0 : Math.exp(-(t - at) * d) * Math.cos((t - at) * f); // what is left of a blow
const rnd = (() => { const a = Array.from({ length: 9973 }, (_, i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }); return i => a[(i | 0) % 9973]; })();

/* ── Stage ── */
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); document.body.append(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = true;
const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fit(35, 58.5), W / H, .05, 200); world.add(cam); world.background = new THREE.Color();
world.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture; world.environmentIntensity = .42;
const sun = new THREE.DirectionalLight("#fff6e6", 1.75); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 11; world.add(sun, sun.target);

const art = {}, loader = new THREE.TextureLoader();
const load = async (n, url) => { const x = await loader.loadAsync(url); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; art[n] = x; };
const L = n => `../art/looks/${n}.webp`;
await Promise.all([...[["back", "h-open-back"], ["pocket", "h-pocket"], ["flap", "h-flap"], ["flapin", "h-flap-in"], ["seal", "h-seal"], ["cream", "w-cream"], ["greenE", "w-green"], ["goldE", "w-gold-env"], ["petal", "p-petal"], ["leaf", "w-pad"], ["foil", "w-gold"]].map(([n, f]) => load(n, L(f))),
  ...["600 90px Switzer", "700 90px Switzer", "500 90px Switzer", "400 90px 'Rozha One'", "700 90px Mukta", "600 90px Mukta", "400 90px Mukta"].map(f => document.fonts.load(f, "₹Aशु"))]);
const svg = await Promise.all(["gpay", "phonepe", "paytm", "bhim"].map(n => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = `../art/upi/${n}.svg`; })));

/* ── Making things ── */
const canvasTex = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, ...o });
const paper = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, envMapIntensity: .55, alphaTest: .5, ...o });
const plane = (w, h, m) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); x.castShadow = x.receiveShadow = true; return x; };
const group = (...a) => { const g = new THREE.Group(); g.add(...a.filter(Boolean)); return g; };
const ruler = document.createElement("canvas").getContext("2d");
// A piece of type as a flat sheet. size = height of the letters' line in stage units
function type(s, size, color, font = "700 {}px Switzer", track = -.05) {
  const px = 260, f = font.replace("{}", px); ruler.font = f; ruler.letterSpacing = `${track * px}px`; const w = ruler.measureText(s).width + px * .24, h = px * 1.5;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / px * size, h / px * size), flat(canvasTex(Math.ceil(w), h, g => { g.font = f; g.letterSpacing = `${track * px}px`; g.fillStyle = color; g.textBaseline = "alphabetic"; g.fillText(s, px * .12, px * 1.08); })));
  m.userData.w = (w / px - .24) * size; return m;
}
// Solid letters: many sheets stacked, the sides darker than the face
function block(s, size, face, side, depth, font) {
  const g = new THREE.Group(), n = 22; const f = type(s, size, face, font), b = type(s, size, side, font); [f, b].forEach(x => Object.assign(x.material, { transparent: false, alphaTest: .35, alphaToCoverage: true })); // solid, so a flying letter can not cut a hole in its neighbour
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(f.geometry, i === n - 1 ? f.material : b.material); m.position.z = -depth + depth * i / (n - 1); m.renderOrder = i; g.add(m); } g.userData.w = f.userData.w; return g;
}
const coinFace = canvasTex(512, 512, (g, w) => { g.fillStyle = "#E9C877"; g.fillRect(0, 0, w, w); g.strokeStyle = "#8A6416"; g.lineWidth = 12; g.beginPath(); g.arc(256, 256, 212, 0, 7); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * PI; g.beginPath(); g.moveTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); g.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); g.stroke(); } g.fillStyle = "#6E4D0E"; g.font = "700 330px Switzer"; g.textAlign = "center"; g.fillText("1", 250, 374); });
const goldM = o => new THREE.MeshStandardMaterial({ color: "#F0C868", metalness: .92, roughness: .26, envMapIntensity: 2.1, ...o });
function makeCoin(r = 1) { const g = new THREE.CylinderGeometry(r, r, r * .2, 96, 1); const face = goldM({ map: coinFace, color: "#fff", metalness: .55, roughness: .34, bumpMap: coinFace, bumpScale: 2 }); const m = new THREE.Mesh(g, [goldM({ color: "#C99B3B" }), face, face]); m.rotation.x = PI / 2; m.rotation.y = PI / 2; m.castShadow = true; return group(m); }
const slab = (w, h, d, color, r = .16) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, d / 2 - .001, h / 2)), new THREE.MeshStandardMaterial({ color, roughness: .55 })); m.castShadow = m.receiveShadow = true; return m; };

// The envelope. The flap bends like paper while it folds; the inside is plain, so the gold circle is never doubled. open: 0 shut, 1 fully open
function makeEnvelope() {
  const w = 5, h = 3.2, u = w / 1500, L = 540 * u, inside = canvasTex(1000, 640, (g, W, H) => { const c = g.createLinearGradient(0, 0, 0, H * .6); c.addColorStop(0, "#1B4632"); c.addColorStop(1, "#0C2419"); g.fillStyle = c; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(226,194,122,.10)"; g.lineWidth = 1.5; for (let x = -H; x < W; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.moveTo(x + H, 0); g.lineTo(x, H); g.stroke(); } });
  const body = plane(w, h, new THREE.MeshStandardMaterial({ color: "#12301F", roughness: 1, side: THREE.DoubleSide })), lining = plane(w, h, paper(inside)); lining.position.z = .012;
  const pocket = plane(w, 860 * u, paper(art.pocket)); pocket.position.set(0, -50 * u, .1);
  const geo = new THREE.PlaneGeometry(w, L, 1, 28), pos = geo.attributes.position, inner = art.flapin.clone(); inner.repeat.y = -.985; inner.offset.y = .992; inner.needsUpdate = true;
  const flapF = new THREE.Mesh(geo, paper(art.flap, { side: THREE.FrontSide })), flapB = new THREE.Mesh(geo, paper(inner, { side: THREE.BackSide })); [flapF, flapB].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }); flapF.material.shadowSide = THREE.DoubleSide; const hinge = group(flapF, flapB); hinge.position.set(0, h / 2, .03);
  const seal = plane(.98, .98, new THREE.MeshStandardMaterial({ map: art.seal, transparent: true, roughness: .35, envMapIntensity: 1.2 })); seal.castShadow = false;
  const g = group(body, lining, pocket, hinge, seal); g.userData = { seal, set(open, bend = 0) {
    const a = open * PI, n = 28, ys = [0], zs = [0]; for (let i = 1; i <= n; i++) { const th = clamp((a - bend * Math.sin(a) * (i / n) * 1.5) / PI) * PI; ys.push(ys[i - 1] - Math.cos(th) * L / n); zs.push(zs[i - 1] + Math.sin(th) * L / n); }
    for (let i = 0; i <= n; i++) for (let s = 0; s < 2; s++) pos.setXYZ(i * 2 + s, s ? w / 2 : -w / 2, ys[i], zs[i]); pos.needsUpdate = true; geo.computeVertexNormals(); hinge.position.z = mix(.13, .02, E.io(open)); seal.visible = open < .02; seal.position.set(0, h / 2 - 530 * u, .16); seal.scale.setScalar(1); } }; g.userData.set(0); return g;
}

/* ── Petals: one flock, given a new job in each scene ── */
const N = 5200, petalG = new THREE.PlaneGeometry(.11, .29, 1, 3); { const p = petalG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .5 * p.getY(i) ** 2 * 2.4); petalG.computeVertexNormals(); }
const petals = new THREE.InstancedMesh(petalG, new THREE.MeshStandardMaterial({ map: art.petal, alphaTest: .4, side: THREE.DoubleSide, roughness: .7, envMapIntensity: 1.3 }), N); petals.frustumCulled = false; world.add(petals);
{ const c = new THREE.Color(); for (let i = 0; i < N; i++) petals.setColorAt(i, c.set(["#ffffff", "#ffd9df", "#ffb9c6", "#ffe7b0"][i % 4])); }
const M = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), P = new THREE.Vector3(), S3 = new THREE.Vector3();
const flock = (n, f) => { petals.visible = n > 0; petals.count = n; for (let i = 0; i < n; i++) { const [x, y, z, rx, ry, rz, s] = f(i); M.compose(P.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), S3.setScalar(s)); petals.setMatrixAt(i, M); } petals.instanceMatrix.needsUpdate = true; };
const burst = (n, t, x0, y0, z0, power = 7, size = 1.3) => flock(t < 0 || t > 1.7 ? 0 : n, i => { const a = rnd(i) * 2 * PI, b = (rnd(i + 50) - .5) * 2.4, v = power * (.35 + rnd(i + 99)), d = v * (1 - Math.exp(-t * 2.6)) / 2.6; return [x0 + Math.cos(a) * d, y0 + Math.sin(a) * d - 1.5 * t * t, z0 + b * d * .7 + d * .5, a * 3 + t * 9 * rnd(i + 7), t * 7 * rnd(i + 3), a, size * (1 - clamp((t - 1.1) / .6))]; });

/* ── Words. They swing up on their top edge, like a flap ── */
const LINES = [];
// Tall film: [words with their new line breaks, height, size]. Always in the middle
const TALLWORDS = { "Your friend is\ngetting married": [, 3.15, .84], "Here comes\na mixer": [, 3.2, 1.05], "An air fryer": [, 2.8, 1.05], "And another\nair fryer": [, 3.2, 1], "That’s too much\nfor one home": [, 3.1, .74], "What they want\nis a first home": [, 2.9, .8], "So give shagun by UPI instead": ["So give shagun\nby UPI instead", -1.95, .78], "Every gift\nhelps build it": [, 3.3, 1], "Straight to the couple’s account": [, 1.5, .42],
  "Guests scan\na poster at\nthe wedding": ["Guests scan a poster\nat the wedding", 3.2, .6], "If they’d like to. No app, no login": [, 1.92, .36], "Choose any\namount": ["Choose any amount", 3.2, .66], "Add a blessing": [, 3.2, .84], "सदा सुखी रहो": [, 2.1, .9], "And pay\nby UPI": ["And pay by UPI", 3.15, .78], "Straight to the couple": [, 2.25, .44], "Sealed": [, 3.45, 1.15], "with love": [, 2.4, 1], "Every gift lands\nin one list": [, 3.15, .8], "Even\nthe cash": [, 3.1, 1.05] };
function say(s, x, y, size, color, a, b, { font, step = .06, align = 0, z = -10 } = {}) {
  if (TALL && TALLWORDS[s]) { const [words = s, up, big] = TALLWORDS[s]; s = words; x = 0; y = up; size = big; align = .5; }
  s.split("\n").forEach((line, li) => { const ws = line.split(" ").map(w => type(w, size, color, font)); const gap = size * .2, total = ws.reduce((n, w) => n + w.userData.w + gap, -gap); let cx = x - total * align;
    ws.forEach((w, i) => { w.material.depthTest = false; w.material.depthWrite = false; w.renderOrder = 50; const hold = group(w); w.position.y = -size * .62; hold.position.set(cx + w.userData.w / 2, y - li * size * 1.02 + size * .62, z); cx += w.userData.w + gap; cam.add(hold); LINES.push({ hold, w, a: a + (li * 2 + i) * step, b }); }); });
}
const speak = t => LINES.forEach(l => { const on = t >= l.a && t < l.b; l.hold.visible = on; if (!on) return; const p = k(t, l.a, .42, E.expo), o = k(t, l.b - .16, .16, E.in); l.hold.rotation.x = mix(1.5, 0, p) - o * 1.4; l.w.material.opacity = clamp(p * 3) * (1 - o); });

/* ── Real app clips, one picture per frame. Loaded when needed, a few kept ── */
const INFO = await (await fetch("clips/clips.json")).json(), kept = new Map(), missing = new Set(); let base = 0; art.poster = await loader.loadAsync("clips/poster.png"); art.poster.colorSpace = THREE.SRGBColorSpace; art.poster.anisotropy = 8;
const bring = async key => { if (kept.has(key)) return; const [n, f] = key.split("/"); kept.set(key, await createImageBitmap(await (await fetch(`clips/${n}/${f.padStart(3, "0")}.jpg`)).blob())); if (kept.size > 24) { const k0 = kept.keys().next().value; kept.get(k0).close(); kept.delete(k0); } };
// plan: [from this second, first picture, last picture, speed]. Between plans the last picture stays
function play(clip, plan) { const I = INFO[clip], taps = []; for (const [t0, a, b, s = 1] of plan) for (const f in I.taps) if (+f >= a && +f <= b) taps.push([t0 + (f - a) / FPS / s, ...I.taps[f]]); taps.forEach(x => cue(x[0], "tap"));
  return { clip, taps, frame(t) { let f = plan[0][1]; for (const [t0, a, b, s = 1] of plan) if (t >= t0) f = Math.min(b, a + Math.floor((t - t0) * FPS * s + 1e-6)); return f; } }; }

const CUES = [], cue = (at, kind, v) => CUES.push([at, kind, v]);
const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };
const U = 6.2 / 876, SW = 393 * U, SH = 852 * U;
function makePhone(color) {
  const c = document.createElement("canvas"); c.width = 786; c.height = 1704; const g2 = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; let drawn = "";
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(SW + 24 * U, SH + 24 * U, 62 * U), { depth: .2, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 5, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color, metalness: .75, roughness: .3, envMapIntensity: 1.5 })); body.position.z = -.24; body.castShadow = true;
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(rr(SW + 22 * U, SH + 22 * U, 61 * U), 24), new THREE.MeshBasicMaterial({ color: "#0b0b0b" })); rim.position.z = .002;
  const sg = new THREE.ShapeGeometry(rr(SW, SH, 50 * U), 24), p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SW + .5, p.getY(i) / SH + .5); const screen = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: tex })); screen.position.z = .008;
  const dot = new THREE.Mesh(new THREE.CircleGeometry(.24, 40), new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: .5, depthWrite: false })), halo = new THREE.Mesh(new THREE.RingGeometry(.235, .265, 48), new THREE.MeshBasicMaterial({ color: "#9A7628", transparent: true, depthWrite: false })); const finger = group(dot, halo); finger.position.z = .05;
  const g = group(body, rim, screen, finger); g.userData = {
    paint(key, draw) { if (key === drawn) return; if (draw(g2) === false) return; g2.fillStyle = "#000"; g2.beginPath(); g2.roundRect(297, 20, 192, 54, 27); g2.fill(); tex.needsUpdate = true; drawn = key; },
    show(clip) { const key = clip.clip + "/" + clip.frame(base); this.paint(key, c2 => { const b = kept.get(key); if (!b) { missing.add(key); return false; } c2.drawImage(b, 0, 0, 786, 1704); }); },
    touch(t, taps) { finger.visible = false; for (const [at, x, y] of taps) { const a = k(t, at - .34, .3), z = k(t, at + .12, .22); if (a <= 0 || z >= 1) continue; finger.visible = true; finger.position.set((x - 196.5) * U + (1 - a) * .5, (426 - y) * U - (1 - a) * .8, .05); const down = 1 - .28 * Math.max(0, 1 - Math.abs(t - at) / .12); finger.scale.setScalar(down * (1 + z * .8)); dot.material.opacity = .5 * a * (1 - z); halo.material.opacity = a * (1 - z); } } };
  world.add(g); return g;
}
// Moves along marks: [second, [values], ease]. Each move starts moving-in time and lands exactly on its mark
const along = (t, m) => { let i = 0; while (i < m.length - 1 && t >= m[i + 1][0]) i++; const a = m[i], b = m[i + 1]; if (!b) return a[1]; const d = b[3] ?? .8, p = clamp((t - (b[0] - d)) / d), e = (b[2] || E.io)(p); return a[1].map((v, n) => mix(v, b[1][n], e)); };
const pose7 = (g, v) => { g.position.set(v[0], v[1], v[2]); g.rotation.set(v[3], v[4], v[5]); g.scale.setScalar(v[6]); };

/* ── Coloured paper: each new part slides up behind the phone, cut like a mehrab ── */
const PAPER = [[0, C.pink], [9.5, C.green], [12.2, C.beige], [14.8, "#E3B95B"], [17.75, C.pink], [24.55, "#E3B95B"], [31.55, "#7C1F26"], [37.7, C.green], [45.3, C.deep]];
const cut = (() => { const s = new THREE.Shape(); s.moveTo(-17, -30); s.lineTo(-17, -6); s.bezierCurveTo(-17, -2.6, -8, -2.4, -4.4, -1.5); s.bezierCurveTo(-1.8, -.9, -.7, -.5, 0, .9); s.bezierCurveTo(.7, -.5, 1.8, -.9, 4.4, -1.5); s.bezierCurveTo(8, -2.4, 17, -2.6, 17, -6); s.lineTo(17, -30); return new THREE.ShapeGeometry(s, 40); })();
const sheet = new THREE.Mesh(cut, new THREE.MeshBasicMaterial()), dark = new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: .16 })), edge = new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ color: C.gold })); sheet.position.z = -3.5; edge.position.z = -3.53; dark.position.z = -3.56; world.add(sheet, dark, edge);
const shade = plane(90, 60, new THREE.ShadowMaterial({ opacity: .13, color: "#20120a" })); shade.position.z = -3.4; shade.castShadow = false; world.add(shade);
const back = new THREE.Color(); const papers = t => { let i = 0; while (i < PAPER.length - 1 && t >= PAPER[i + 1][0]) i++; const p = i ? clamp((t - PAPER[i][0]) / .85) : 1; back.set(p < 1 ? PAPER[i - 1][1] : PAPER[i][1]); const on = p < 1 && i > 0; [sheet, dark, edge].forEach(m => { m.visible = on; }); if (on) { sheet.material.color.set(PAPER[i][1]); const y = mix(fit(-6.5, -10.4), 13, E.io(p)); sheet.position.y = y; edge.position.y = y + .12; dark.position.y = y + .42; } };
PAPER.slice(1).forEach(([t], i) => cue(t, "sheet", i));

/* ── Words ── */
const chip = (s, x, y, a, b, bg, ink) => { const w = type(s, .36, ink, "600 {}px Switzer", -.03), W = w.userData.w + .42, g = new THREE.Mesh(new THREE.ShapeGeometry(rr(W, .6, .3), 16), new THREE.MeshBasicMaterial({ color: bg, transparent: true, depthTest: false })); w.material.depthTest = false; w.renderOrder = 52; g.renderOrder = 51; w.position.y = .012; const h = group(g, w); h.position.set(fit(x + W / 2, 0), fit(y, 4.05), -10); cam.add(h); chips.push({ h, a, b }); }, chips = [];
const badges = t => chips.forEach(({ h, a, b }) => { const p = k(t, a, .4, E.back) * (1 - k(t, b - .18, .18, E.in)); h.visible = t >= a && t < b; h.scale.setScalar(Math.max(.001, p)); });
const X = -5.05, SMALL = { font: "500 {}px Switzer", step: .035 };

/* ── The cast ── */
const couple = makePhone("#C9A86A"), guest = makePhone("#3a3a3c"), env = makeEnvelope(), title = type("शुभ लिफ़ाफ़ा", 2.15, "#9A5B12", "400 {}px 'Rozha One'", 0); world.add(env, title); title.material.color.set("#fff");

/* ═════════ THE STORY: too many gifts, what the couple really want, the idea, the guest, the couple ═════════ */
const T = { home: 9.5, brand: 12.2, build: 14.8, poster: 17.75, amount: 24.55, seal: 31.55, couple: 37.7, end: 45.3 }, STAMP = 34.27;

/* Gifts. Every one is made here, stands on y = 0 and has a red or gold bow */
const plastic = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .38, envMapIntensity: 1.1, ...o }), steel = new THREE.MeshStandardMaterial({ color: "#EEF0F0", metalness: .55, roughness: .24, envMapIntensity: 1.7 });
const lathe = (pts, m, n = 56) => { const x = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n), m); x.castShadow = x.receiveShadow = true; return x; };
const put = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const tube = (pts, r, m) => { const x = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 10), m); x.castShadow = true; return x; };
const bow = (color, s = 1) => { const m = new THREE.MeshStandardMaterial({ color, roughness: .45, side: THREE.DoubleSide }), loop = d => { const g = new THREE.TorusGeometry(.17, .055, 12, 32); g.scale(1.25, .8, 1.5); const x = new THREE.Mesh(g, m); x.castShadow = true; return put(x, d * .2, .03, 0, 0, d * -.35, d * .3); }, tail = d => put(slab(.1, .34, .03, color, .01), d * .1, -.2, -.01, 0, 0, d * .38); const g = group(loop(-1), loop(1), tail(-1), tail(1), put(new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 16), m), 0, .02, .06)); g.scale.setScalar(s); return g; };
const GIFT = {
  mixer(color) { const dark = plastic("#24211f"), g = group(put(slab(1.3, .72, 1.05, color, .2), 0, .4, 0), put(slab(1.36, .12, 1.1, "#24211f", .05), 0, .06, 0), put(lathe([[0, .1], [.17, .1], [.2, .04], [.2, 0]], steel), .3, .4, .52, PI / 2), put(lathe([[.36, 0], [.4, .05], [.4, .12], [.3, .14]], dark), 0, .74, 0),
      put(lathe([[.3, 0], [.33, .03], [.44, .82], [.46, .86], [.44, .86], [.4, .84]], steel), 0, .88, 0), put(lathe([[.47, 0], [.47, .07], [.36, .13], [.15, .15], [.13, .24], [0, .25]], dark), 0, 1.74, 0), tube([[.4, 1.62, 0], [.74, 1.6, 0], [.76, 1.3, 0], [.7, 1.05, 0], [.36, 1.02, 0]], .055, dark), put(bow(C.gold, .85), -.24, .46, .56)); g.userData.h = 1.98; return g; },
  fryer(color) { const dark = plastic("#1d1c1b", { roughness: .25 }), b = lathe([[0, 0], [.62, 0], [.7, .06], [.76, .5], [.74, 1.05], [.62, 1.42], [.42, 1.54], [0, 1.57]], plastic(color)), face = slab(.98, .66, .26, color, .12), g = group(b, put(face, 0, .42, .62), put(slab(.2, .15, .42, "#1d1c1b", .06), 0, .5, .92), put(slab(.5, .13, .13, "#1d1c1b", .06), 0, .5, 1.12), put(slab(.62, .3, .1, "#1d1c1b", .05), 0, 1.04, .7, -.12), put(lathe([[0, .06], [.09, .06], [.1, 0]], steel), 0, 1.045, .74, PI / 2 - .12), put(bow(C.red, .85), 0, 1.6, .28, -.5)); g.children[2].material = g.children[3].material = dark; g.userData.h = 1.56; return g; },
  plates(rim) { const cream = plastic("#FBF6EA", { roughness: .22 }), gold = goldM({ color: rim }), g = new THREE.Group(); for (let i = 0; i < 6; i++) { g.add(put(lathe([[0, .02], [.4, .02], [.5, .05], [.78, .12], [.79, .135], [.5, .075], [0, .05]], cream), 0, i * .085, 0), put(new THREE.Mesh(new THREE.TorusGeometry(.785, .012, 8, 72), gold), 0, i * .085 + .13, 0, PI / 2)); } for (let i = 0; i < 3; i++) g.add(put(lathe([[0, 0], [.2, 0], [.36, .12], [.42, .28], [.4, .28], [.33, .13], [0, .04]], cream), 0, .6 + i * .11, 0), put(new THREE.Mesh(new THREE.TorusGeometry(.41, .011, 8, 60), gold), 0, .88 + i * .11, 0, PI / 2)); g.add(put(bow(C.red, .9), 0, .72, .5)); g.userData.h = 1.12; return g; },
  box(color, ribbon) { const g = group(put(slab(1.35, 1.0, 1.15, color, .05), 0, .5, 0), put(slab(1.43, .24, 1.23, color, .05), 0, 1.0, 0), put(slab(.2, 1.14, 1.25, ribbon, .01), 0, .565, 0), put(slab(1.45, 1.14, .2, ribbon, .01), 0, .565, 0), put(bow(ribbon, 1.1), 0, 1.25, .1)); g.userData.h = 1.13; return g; } };
// [kind, colours, lands at, column, turn]. A column is a stack; its height adds up by itself
const COLS = [[.75, 0], [2.55, 0], [4.3, 0], [5.75, -.1], [1.65, 1.75], [3.4, 1.8], [4.75, 1.5]], PILE = [["mixer", ["#C8323B"], 1, -.3], ["fryer", ["#2F3A40"], 0, .35], ["fryer", ["#E9E2D2"], 2, -.3], // these three are named by Laura, the rest pour in at once
  ["mixer", ["#F4F0E6"], 0, .3], ["fryer", ["#7E9C86"], 3, -.4], ["box", ["#1F5A41", "#E2C27A"], 5, .3], ["plates", ["#D9A93F"], 4, 0], ["box", ["#D9738A", "#F7F1E5"], 3, .2], ["fryer", ["#B9483F"], 6, -.35], ["box", ["#E3A83B", "#7C1F26"], 4, -.25], ["box", ["#7C1F26", "#E2C27A"], 3, -.15], ["box", ["#2D6B86", "#F7F1E5"], 2, .25]].map(([a, b, c, d], i) => [a, b, HOOK && { 1: 3.07, 2: 4.6, 0: 5.95, 4: 6.92 }[i] || PLAN.gifts[i], c, d]);
const pile = new THREE.Group(), tall = COLS.map(() => 0), FLOOR = fit(-2.95, -3.75); world.add(pile);
const gifts = PILE.map(([kind, col, at, c, turn], i) => { const g = GIFT[kind](...col); g.userData.at = at; g.userData.home = [COLS[c][0] + (rnd(i + 11) - .5) * .12, tall[c], COLS[c][1]]; g.userData.turn = turn; tall[c] += g.userData.h; pile.add(g); return g; });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshStandardMaterial({ color: "#DE8496", roughness: 1, envMapIntensity: .6 })); floor.rotation.x = -PI / 2; floor.position.set(0, FLOOR, 3.7); floor.receiveShadow = true; world.add(floor);

/* The reel's opening: four wrapped boxes, one after another. [which gift is inside, opens at, box, ribbon, comes from: 1 right, -1 left] */
const UNWRAP = HOOK ? [[1, 2.15, "#A3333A", "#E2C27A", 0], [2, 3.55, "#1F5A41", "#E2C27A", 1], [0, 5.0, "#2D6B86", "#F7F1E5", -1], [4, 6.2, "#E3A83B", "#7C1F26", 1]].map(([i, open, c, bowC, side]) => {
  const base = group(put(slab(1.35, 1, 1.15, c, .05), 0, .5, 0), put(slab(.2, 1.0, 1.17, bowC, .01), 0, .5, 0), put(slab(1.37, 1.0, .2, bowC, .01), 0, .5, 0), put(slab(1.2, .02, 1.0, "#2b120f", .005), 0, 1.0, 0)), lid = group(slab(1.45, .26, 1.25, c, .05), slab(.2, .27, 1.27, bowC, .01), slab(1.47, .27, .2, bowC, .01), put(bow(bowC, 1.35), 0, .27, .1)), box = group(base, lid); box.scale.setScalar(1.8); world.add(box); return { g: gifts[i], open, side, box, lid, here: side ? open - .42 : -9 }; }) : [];
function unwrap() {
  const t = NOW; UNWRAP.forEach(({ g, open, side, box, lid, here }, i) => {
    const next = UNWRAP[i + 1], out = next ? next.here - .11 : open + .5, push = next ? -next.side : -1, q = t - open; box.visible = t > here - .3 && t < out + .5; if (box.visible) { // slides in, knocks the last one off the table
      const come = Math.max(0, here - t) * 25, go = Math.max(0, t - out), land = ring(t, here, 30, 9), nerves = clamp((t - open + .3) / .3) * (q < 0 ? 1 : 0); let hop = 0, tip = 0; if (!i) [.5, .9, 1.28, 1.62].forEach((h, n) => { const p = (t - h) / .3; if (p > 0 && p < 1) { hop += Math.sin(p * PI) * (.22 + n * .09); tip += Math.sin(p * PI * 2) * (n % 2 ? -.09 : .09); } });
      const puff = q > 0 ? ring(t, open, 26, 8) * .1 : -nerves * .06; box.position.set(side * come + push * go * 24 - side * Math.abs(land) * .1, FLOOR + hop + go * 5 - go * go * 12, 4.2); box.rotation.set(0, .32 - go * push * 3, tip + side * land * .05 + Math.sin(t * 75) * .025 * nerves - push * go * 5); box.scale.set(1.8 * (1 - puff * .5), 1.8 * (1 + puff), 1.8 * (1 - puff * .5));
      const f = Math.max(0, q), d = i % 2 ? -1 : 1; lid.visible = q < .9; lid.position.set(d * f * 4, 1.02 + f * 7.5 - f * f * 5, f * .5); lid.rotation.set(-f * 5, f * 2, -d * f * 4); }
    const { at, home, turn } = g.userData; if (t < at) { g.visible = q > 0; const big = 2.25 / g.userData.h, p = k(t, open, .4, E.back), f = k(t, at - .34, .34, E.io), up = Math.sin(f * PI) * 1.1; // jumps out, shows itself, then takes its place on the table
      const y0 = mix(FLOOR + .4, -1.65, p) + Math.sin((t - open) * 9) * .04; g.position.set(mix(0, pile.position.x + home[0], f) - pile.position.x, mix(y0, FLOOR + home[1], f) + up - FLOOR, mix(mix(4.2, 4.6, p), home[2], f)); g.rotation.set(0, mix((1 - p) * -5 - .3 + (t - open) * .5, turn, f), 0); g.scale.setScalar(mix(mix(.7, big, clamp(p)), 1, f)); } });
}

/* The goal: a small paper house. The pale one is the plan; the painted one fills it from the ground up */
R.localClippingEnabled = true; const level = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
function makeHouse(ghost) {
  const M_ = (color, o = {}) => new THREE.MeshStandardMaterial({ color: ghost || color, roughness: .8, ...(ghost ? {} : { clippingPlanes: [level], clipShadows: true, side: THREE.DoubleSide }), ...o }), b = (w, h, d, c, x, y, z, r = .03) => { const m = slab(w, h, d, "#fff", r); m.material = M_(c); return put(m, x, y, z); };
  const tri = (w, h, d, c, y) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), M_(c)); m.castShadow = m.receiveShadow = true; return put(m, 0, y, -d / 2); };
  const g = group(b(3.5, .16, 2.9, "#C9A86A", 0, .08, 0), b(2.8, 1.75, 2.2, "#F7EBD2", 0, 1.0, 0), tri(2.8, 1.25, 2.18, "#F7EBD2", 1.86)); const a = Math.atan2(1.42, 1.62), len = Math.hypot(1.42, 1.62) + .16;
  for (const s of [-1, 1]) { const r = slab(len, .14, 2.75, "#fff", .03); r.material = M_("#A3333A"); g.add(put(r, s * .81, 2.5, 0, 0, 0, -s * a)); g.add(b(.62, .66, .06, "#C9A86A", s * .87, 1.2, 1.11), b(.48, .52, .08, "#2C6A78", s * .87, 1.2, 1.115), b(.045, .52, .1, "#F7EBD2", s * .87, 1.2, 1.12, .01), b(.48, .045, .1, "#F7EBD2", s * .87, 1.2, 1.12, .01)); }
  g.add(b(.76, 1.22, .06, "#C9A86A", 0, .77, 1.11), b(.6, 1.1, .1, "#1F5A41", 0, .72, 1.115), b(.9, .1, .4, "#E8DCC0", 0, .2, 1.3)); { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .1, 40), M_("#C9A86A")), w2 = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .12, 40), M_("#2C6A78")); g.add(put(w, 0, 2.3, 1.09, PI / 2), put(w2, 0, 2.3, 1.1, PI / 2)); }
  for (let i = 0; i < 9; i++) { const u = i / 8, m = new THREE.Mesh(new THREE.SphereGeometry(.062, 12, 10), M_(i % 2 ? "#F2A01E" : "#EE7F12")); g.add(put(m, -.42 + u * .84, 1.47 - Math.sin(u * PI) * .13, 1.2)); }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.13, .1, .22, 20), M_("#B5532E")), l = new THREE.Mesh(new THREE.IcosahedronGeometry(.23, 2), M_("#2F7A4F")); g.add(put(p, s * .68, .27, 1.33), put(l, s * .68, .52, 1.33)); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = !ghost; m.receiveShadow = true; } }); return g; }
const plan = makeHouse("#fff"), built = makeHouse(), house = group(plan, built); plan.scale.setScalar(.985); world.add(house); const TOP = 3.35;
const setHouse = (x, y, z, s, yaw, fill, tint) => { house.visible = true; house.position.set(x, y, z); house.scale.setScalar(s); house.rotation.set(.1, yaw, 0); level.constant = y + fill * TOP * s; built.visible = fill > .01; plan.visible = fill < 1; if (tint) plan.traverse(m => { if (m.isMesh) m.material.color.set(tint); }); };
// Small envelopes that carry gifts to the house
const post = Array.from({ length: 9 }, (_, i) => { const im = (i % 3 === 1 ? art.goldE : art.greenE).image, w = 1.5, m = plane(w, w * im.height / im.width, paper(i % 3 === 1 ? art.goldE : art.greenE, { side: THREE.DoubleSide })); m.castShadow = true; world.add(m); return m; });
const FLY = post.map((_, i) => ({ at: T.build + .3 + i * .17, d: .9, from: [i % 2 ? 9.5 : -9, 1.5 + rnd(i + 3) * 4, 3 + rnd(i) * 2] }));

/* Words, on the film's own clock: what Laura says, as she says it */
const say2 = (s, a, b, o = {}) => say(s, o.x ?? X, o.y ?? .85, o.size ?? .95, o.color ?? C.ink, a, b, o);
if (HOOK) [["Let’s open the\nwedding gifts", 3.1, .84, -1, 2.1], ["Air fryer", 2.7, 1.4, 2.17, 3.4], ["Another\nair fryer", 3.25, 1.15, 3.57, 4.85], ["A mixer", 2.7, 1.4, 5.02, 6.05], ["Yet another\nair fryer", 3.25, 1.05, 6.22, 7.9]].forEach(([s, y, size, a, b]) => say(s, 0, y, size, C.ink, a, b, { align: .5, step: .04 }));
else { say2("Your friend is\ngetting married", .5, 2.6, { size: .84 }); say2("Here comes\na mixer", 2.65, 4.15); say2("An air fryer", 4.2, 5.5, { y: .35 }); say2("And another\nair fryer", 5.55, 7.45); }
say2("That’s too much\nfor one home", 8.05, 10.6, { size: .72, y: 1.15 });
say2("What they want\nis a first home", 11.45, 13.95, { color: C.khadi, size: .72, y: .6 });
say("So give shagun by UPI instead", 0, -2.72, .56, C.ink, 15.25, 18.15, { align: .5 });
say2("Every gift\nhelps build it", 18.75, 21.85, { size: .84 }); say("Straight to the couple’s account", X, -.95, .37, "#5a3c10", 19.7, 21.85, SMALL);
chip("The guest", X, 1.95, 23.3, 28.6, C.ink, C.beige); say2("Guests scan\na poster at\nthe wedding", 23.35, 28.6, { size: .84, y: .95 }); say("If they’d like to. No app, no login", X, -1.6, .34, "#5b2a35", 25.8, 28.6, SMALL);
chip("The guest", .55, 1.95, 29.2, 36.2, C.ink, C.beige); say("Choose any\namount", .55, .95, .8, C.ink, 29.35, 31.8); say("Add a blessing", .55, .75, .66, C.ink, 31.85, 33.5); say("सदा सुखी रहो", .55, -.45, .95, "#7C1F26", 32.35, 33.5, { font: "400 {}px 'Rozha One'", step: .07 }); say("And pay\nby UPI", .55, .95, .8, C.ink, 33.65, 36.25); say("Straight to the couple", .55, -.75, .42, "#5a3c10", 34.4, 36.25, SMALL);
say("Sealed", -5.15, .35, .98, C.khadi, 39.35, 41.65); say("with love", 1.95, .35, .8, C.gold, 40.1, 41.65);
chip("The couple", X, 1.95, 42.45, 47.8, C.gold, C.ink); say2("Every gift lands\nin one list", 42.95, 45.6, { color: C.khadi, size: .8 }); say2("Even\nthe cash", 45.75, 47.85, { color: C.khadi, size: 1.05 });
say("A little from everyone,", 0, -.42, .44, C.khadi, 48.75, 99, { align: .5, step: .07 }); say("all for you two", 0, -.92, .44, C.khadi, 50.25, 99, { align: .5, step: .07 }); say("Shubh Lifafa", 0, -1.6, .42, C.gold, 51.4, 99, { align: .5 }); say("Designed by Aditya Bhosale", 0, -2.02, .26, "#C9D5C4", 51.8, 99, { ...SMALL, align: .5 });

const give = play("guest", [[22.35, 0, 11], [23.05, 12, 56], [25.55, 57, 80], [27.4, 81, 133, 2.6], [28.1, 134, 154], [29.0, 155, 181], [30.4, 182, 235], [32.6, 236, 331], [35.8, 332, 385]]), list = play("list", [[41.7, 0, 14], [43.5, 15, 86, 1.7]]);

/* The wedding */
const board = (() => { const w = 3.05, h = w * art.poster.image.height / art.poster.image.width, p = plane(w, h, new THREE.MeshBasicMaterial({ map: art.poster })); p.position.z = .055; const b = slab(w + .12, h + .12, .1, "#C9A86A", .04); b.material.metalness = .7; b.material.roughness = .35; return group(b, p); })();
const legs = group(...[-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 6.6, 16), goldM()); m.rotation.z = s * .12; m.position.set(s * 1.05, -.7, -.22); m.castShadow = true; return m; }), put(slab(3.4, .1, .3, "#C9A86A", .04), 0, -2.3, .05)); const stand = group(board, legs); world.add(stand); board.scale.setScalar(fit(1.18, 1.4));
const BALLS = [], garland = new THREE.InstancedMesh((() => { const g = new THREE.IcosahedronGeometry(.17, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .13 * Math.sin(x * 62) * Math.sin(y * 62 + 1) * Math.sin(z * 62 + 2) * 2; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({ roughness: .85 }), 420);
{ for (let s = 0; s < 5; s++) for (let i = 0; i < 24; i++) { const u = i / 23, x = -8.6 + s * 3.45 + u * 3.45; BALLS.push([x, fit(3.65, 7.05) - Math.sin(u * PI) * .95, -1.2, s * .05 + u * .1, 0]); } for (let s = 0; s < 6; s++) for (let i = 0; i < (s > 0 && s < fit(3, 5) ? 4 : 13); i++) BALLS.push([-8.6 + s * 3.45, fit(3.55, 6.95) - i * .25, -1.1, .15 + i * .025, 1]); const c = new THREE.Color(); BALLS.forEach((b, i) => garland.setColorAt(i, c.set(b[4] ? (i % 4 === 3 ? "#7C1F26" : "#F2A01E") : ["#F2A01E", "#F6B93B", "#EE8412"][i % 3]))); garland.count = BALLS.length; garland.castShadow = true; garland.frustumCulled = false; world.add(garland); }
const strings = (t, a, b) => { garland.visible = t > a && t < b + .7; if (!garland.visible) return; const out = k(t, b, .5, E.in); BALLS.forEach(([x, y, z, d], i) => { const p = k(t, a + d + (x + 8.6) * .02, .6, E.back), sw = Math.sin((t - a) * 5 + x) * .16 * Math.exp(-Math.max(0, t - a - .4) * 1.6) * (fit(3.7, 7.1) - y); M.compose(P.set(x + sw, y + (1 - p) * 4 + out * 5, z), q.setFromEuler(eu.set(i, i * 2, 0)), S3.setScalar(1)); garland.setMatrixAt(i, M); }); garland.instanceMatrix.needsUpdate = true; };
const chars = ["₹", "5", "0"].map(c => block(c, 1.75, C.ink, "#7A5A2A", .3)), coin = makeCoin(.6); world.add(...chars, coin); let cx = 1.15; chars.forEach(c => { c.userData.x = cx + c.userData.w / 2; cx += c.userData.w + .04; });
const beside = x => fit(x, (x - (1.15 + cx + 1.22) / 2) * .78);
const finder = (c, t) => { const im = art.poster.image, lock = t > 17.3, z = mix(.92, .62, k(t, 16.6, .75, E.io)), w = im.width * z, h = w * 1704 / 786, sx = Math.sin(t * 3) * 10 * (1 - k(t, 16.6, .7)), cy = im.height * mix(.52, .64, k(t, 16.6, .75, E.io)); c.fillStyle = "#e79fae"; c.fillRect(0, 0, 786, 1704); const s = 786 / w; c.drawImage(im, 393 - (im.width / 2 + sx) * s, 800 - cy * s, im.width * s, im.height * s); c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(0, 0, 786, 120); c.fillRect(0, 1390, 786, 314); c.strokeStyle = "#fff"; c.lineWidth = 9; c.beginPath(); c.arc(393, 1545, 66, 0, 7); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(393, 1545, 52, 0, 7); c.fill();
  const r = lock ? 212 : 250, q = 62; c.strokeStyle = "#FFD54A"; c.lineWidth = 11; c.lineCap = "round"; c.lineJoin = "round"; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { c.beginPath(); c.moveTo(393 + a * r, 800 + b * (r - q)); c.lineTo(393 + a * r, 800 + b * r); c.lineTo(393 + a * (r - q), 800 + b * r); c.stroke(); }); if (lock) { c.fillStyle = "#FFD54A"; c.beginPath(); c.roundRect(133, 1085, 520, 92, 46); c.fill(); c.fillStyle = "#1c1c1c"; c.font = "600 38px Switzer"; c.textAlign = "center"; c.fillText("shubh-lifafa.vercel.app", 393, 1144); } };
const row = (() => { const t = canvasTex(1130, 216, () => {}); fetch("clips/list/000.jpg").then(r => r.blob()).then(createImageBitmap).then(b => { const g = t.image.getContext("2d"); g.fillStyle = "#FFFCF6"; g.fillRect(0, 0, 1130, 216); g.globalCompositeOperation = "multiply"; g.drawImage(b, 8, 862, 770, 142, 0, 4, 1130, 208); g.globalCompositeOperation = "source-over"; t.needsUpdate = true; window.ROW = true; }); const s = slab(377 * U + .1, 70 * U + .1, .1, "#FFFCF6", .05), f = new THREE.Mesh(new THREE.PlaneGeometry(377 * U, 70 * U), flat(t)); f.position.z = .055; const g = group(s, f); world.add(g); return g; })();

const COUPLE = [[0, [9.5, -.4, 1.4, 0, -1.3, 0, 1]], [T.couple + 1.0, [2.3, -.4, 3.4, 0, .06, -.01, 1], E.out, .9], [42.2, [2.3, -.6, 4.0, 0, -.16, .015, 1], E.io, .6], [43.4, [2.3, -.55, 4.1, 0, -.1, .01, 1], E.line, 1.1], [44.1, [2.25, .8, 4.3, .02, -.16, 0, 1], E.io, .7], [45.1, [2.25, .4, 4.1, 0, -.1, 0, 1], E.line, .9], [45.85, [2.45, -9.6, 2, .4, -.2, .2, 1], E.in, .7]];
const GUEST = [[0, [4.6, -10, 2.5, -.4, -.3, -.3, 1]], [21.35, [2.3, -.5, 3.7, -.05, -.14, -.035, 1], E.out, .85], [22.05, [2.3, -.35, 4.0, 0, -.1, -.01, 1]], [23.1, [2.3, -.1, 2.7, 0, -.2, .02, 1]], [24.5, [2.3, -.05, 2.9, 0, -.08, .01, 1], E.line, 1.3], [25.35, [-2.3, -.15, 4.2, 0, .2, -.02, 1]], [27.3, [-2.3, -.05, 4.35, 0, .12, -.01, 1], E.line, 1.8], [28.0, [-2.3, -.6, 4.5, .02, .16, -.015, 1], E.io, .7], [28.95, [-2.3, -.5, 4.5, 0, .12, -.01, 1], E.line, .9], [29.7, [-2.3, 1.05, 4.5, -.04, .2, -.02, 1], E.io, .7], [31.5, [-2.3, .95, 4.4, 0, .12, -.01, 1], E.line, 1.7], [32.4, [0, -.7, 3.4, 0, 0, 0, 1]], [34.05, [0, -1.3, 4.6, 0, 0, 0, 1], E.line, 1.6], [35.35, [0, .25, 3.1, 0, 0, 0, 1]], [38.2, [-9.8, .4, 1, 0, 1.2, .1, 1], E.in, .6]];
const LAND = T.poster + .75;
// Tall film: the phone stands in the middle, all of it in the picture, under the words
if (TALL) for (const [at, v] of [...COUPLE, ...GUEST]) { if (Math.abs(v[0]) < 3) v[0] = 0; if (v[1] > -9) v[1] = -1.85 + (at > 32 && at < 34.5 ? .1 : 0) + v[1] * .08; v[2] -= .5; v[6] = .92; }
function scenes(t) {
  world.background.copy(back); look(0, 0, 12); shade.position.z = -3.4; const hits = gifts.reduce((n, g) => n + ring(NOW, g.userData.at, 44, 11) * (g.userData.at < 7 ? .035 : .05), 0), shake = hits + ring(t, T.brand + 1.0, 50, 10) * .05 + ring(t, LAND, 50, 10) * .06 + ring(t, STAMP, 48, 8) * .13 + UNWRAP.reduce((n, u) => n + ring(NOW, u.open, 44, 9) * .09 + ring(NOW, u.here, 40, 11) * .05, 0); cam.position.x += shake * .5; cam.position.y += shake;
  // 1. The gift table fills up, leans, and falls away
  const falling = Math.max(0, t - (T.home - .15)); pile.visible = floor.visible = t < T.home + 1; if (pile.visible) { const lean = k(NOW, 8.1, 2.3, x => x * x); pile.position.set(fit(0, -3.25), FLOOR, 0); floor.position.y = FLOOR - falling * falling * 16; gifts.forEach((g, i) => { const { at, home, turn } = g.userData, f = clamp((NOW - (at - .45)) / .45), l = Math.exp(-Math.max(0, NOW - at) * 9) * Math.cos(Math.max(0, NOW - at) * 24) * (f >= 1 ? 1 : 0); g.visible = f > 0;
      const near = hits * home[1] * .25, sway = Math.sin(NOW * 5.2 + home[0]) * .012 * home[1] * lean; g.position.set(home[0] + near * .3 + sway * 3 + falling * falling * (home[0] - 3) * 1.5, home[1] + (1 - f * f) * fit(8.5, 13) - falling * falling * 16 + near * .15, home[2]); g.rotation.set((1 - f) * (rnd(i) - .5) * 2.4 + falling * (rnd(i + 5) - .5) * 5, turn, (1 - f) * (rnd(i + 9) - .5) * 2.6 - sway + falling * (rnd(i + 2) - .5) * 5); g.scale.set(1 + l * .05, 1 - l * .09, 1 + l * .05); }); }
  unwrap();
  // 2. The house: first only a plan, then gifts fill it, at the end it is whole
  house.visible = false; const sx = fit(2.7, 0), hy = fit(-2.05, -3.7), hs = fit(1.25, 1.32), far = fit(1, 1.7);
  if (t > T.home + .2 && t < T.brand + .9) { const p = k(t, T.home + .55, .8, E.back), o = k(t, T.brand + .15, .55, E.in); setHouse(sx + fit(.35, 0), hy - ((1 - p) * 5 + o * 6) * far, .6, hs, -.5 + (t - T.home) * .07, 0, "#3F6A55"); }
  else if (t >= T.build - .1 && t < T.poster + .9) { const p = k(t, T.build + .1, .7, E.back), o = k(t, T.poster + .1, .55, E.in), fill = FLY.reduce((n, f) => n + k(t, f.at + f.d - .05, .3, E.back) / FLY.length, 0) * .62, bump = FLY.reduce((n, f) => n + ring(t, f.at + f.d, 26, 9), 0); setHouse(sx, hy - ((1 - p) * 5 + o * 7) * far, .6, hs * (1 + bump * .02), -.5 + (t - T.build) * .08, fill, "#F3DBA0"); }
  else if (t >= T.end) { const p = k(t, T.end + .35, .9, E.back); setHouse(0, .2 - (1 - p) * 5 * far, 1.2, .56, -.42 + (t - T.end) * .06, k(t, T.end + .55, 1.2, E.io) * 1.05, "#1E4634"); }
  post.forEach((m, i) => { const { at, d, from } = FLY[i], f = clamp((t - at) / d), p = E.io(f); m.visible = f > 0 && f < 1; if (!m.visible) return; m.position.set(mix(from[0], sx, p), mix(from[1], fit(.4, -1.3), p) + Math.sin(f * PI) * 1.2, mix(from[2], 1.0, p)); m.rotation.set((1 - p) * -.6, (1 - p) * (i % 2 ? -1 : 1) * 1.1, Math.sin(f * 5 + i) * .3); m.scale.setScalar(1 - k(t, at + d - .25, .25, E.in) * .85); });
  // 3. The envelope
  const b = t - T.brand, fly = clamp((t - 41.75) / 1), small = fly > 0 && fly < 1; env.visible = (b > .15 && t < T.build + .7) || small; title.visible = b > .9 && t < T.build + .2;
  if (b > 0 && t < T.build + .8) { const f = k(b, .2, .8, x => x * x), l = ring(b, 1.0, 20, 6), off = k(t, T.build, .6, E.in), p = k(b, 1.05, .6, E.expo), o = k(t, T.build - .3, .3, E.in); shade.position.z = mix(-3.4, -.7, k(b, .75, .2)) - off * 2.7; env.scale.setScalar(1.12); env.position.set(0, mix(fit(7.5, 10), fit(-.72, .5), f) + Math.abs(l) * .22 * (b > 1 ? 1 : 0) - off * fit(7, 11), .1); env.rotation.set((1 - f) * 1.5 + l * .1, (1 - f) * -2.4, (1 - f) * -.7 + l * .03); env.userData.set(0); const calm = clamp((b - 1.6) / .5) * (1 - off); env.position.y += Math.sin(NOW * 1.7) * .035 * calm; env.rotation.y += Math.sin(NOW * 1.1) * .05 * calm; title.position.set(0, fit(2.2, 3.35) + o * .8, -.6); title.scale.setScalar(mix(1.35, 1, p) * fit(1, .68)); title.material.opacity = p * (1 - o); }
  if (small) { const p = E.io(fly), hop = Math.sin(fly * PI); env.userData.set(0); env.position.set(mix(-8, fit(2.0, 0), p), mix(3.4, fit(.1, -1.4), p) + hop * .5, mix(3, 5.0, p) + hop * .5); env.scale.setScalar(.42 * (1 - k(t, 42.55, .2, E.in) * .9)); env.rotation.set(-.12 * hop, mix(.7, -.35, p), mix(.35, -.16, p)); }
  // 4. The poster at the wedding
  const gone = k(t, T.amount - .2, .55, E.in); stand.visible = t > T.poster + .2 && t < T.amount + .5; if (stand.visible) { const f = k(t, LAND - .5, .5, x => x * x), l = ring(t, LAND, 24, 7); stand.position.set(fit(2.55, 0), ((1 - f) - gone) * fit(9, 14), 0); board.position.set(0, fit(.35, -1.75) - l * .05, -.2); board.rotation.set(-.05, -.1, l * .02); legs.position.set(0, fit(-.2, -2.9), -.35); legs.rotation.y = -.1; stand.rotation.z = (1 - f) * .12; }
  t < 14 ? strings(t, HOOK ? -1.6 : -.35, T.home) : strings(t, T.poster + .3, T.amount - .25);
  // 5. The two phones
  couple.visible = t > T.couple && t < 45.95; if (couple.visible) { pose7(couple, along(t, COUPLE)); const c = list; couple.userData.show(c); couple.userData.touch(t, c.taps); }
  guest.visible = t > 20.4 && t < 38.3; if (guest.visible) { const v = along(t, GUEST).slice(), h = ring(t, STAMP, 24, 6); v[2] -= h * .5; v[3] += h * .07; pose7(guest, v); if (base < 22.35) guest.userData.paint("cam" + Math.floor(base * FPS), c => { finder(c, base - 4.6); }); else guest.userData.show(give); guest.userData.touch(t, [[22.28, 196, 566], ...give.taps]); }
  const amt = t > 25.6 && t < 28, out = k(t, 27.3, .45, E.in); chars.forEach((c, i) => { c.visible = amt; if (!amt) return; const p = k(t, 25.65 + i * .08, .42, E.back); c.scale.setScalar(fit(1, .78)); c.position.set(beside(c.userData.x), fit(-1.75, 2.35) - (1 - p) * 4 - out * fit(5, 12) - Math.abs(ring(t, 26.2, 18, 7)) * (t > 26.2 ? .1 : 0), .3); c.rotation.set((1 - p) * -1.2 + out, -.16, 0); });
  coin.visible = amt; if (amt) { const f = k(t, 25.8, .4, x => x * x), h = t > 26.2 ? Math.abs(Math.sin((t - 26.2) * 8)) * .6 * Math.exp(-(t - 26.2) * 4.5) : 0; coin.scale.setScalar(fit(1, .78)); coin.position.set(beside(cx + .62), mix(fit(4.6, 9), fit(-1.16, 2.81), f) + h - out * fit(5, 12), .3); coin.rotation.set(0, t < 26.2 ? (26.2 - t) * 14 - .16 : (1 - k(t, 26.2, .9)) * 4 * PI - .16, 0); }
  row.visible = t > 42.6 && t < 43.6; if (row.visible) { const p = k(t, 42.65, .4, E.back), o = k(t, 43.2, .35, E.io), z = p * (1 - o); row.position.set(0, (426 - 466.5) * U, mix(.03, .75, z)).applyEuler(couple.rotation).multiplyScalar(couple.scale.x).add(couple.position); row.rotation.copy(couple.rotation); row.scale.setScalar(1 + z * .16); }
  // 6. Petals
  const since = u => NOW - now(u);
  const pop = UNWRAP.findLast(u => NOW >= u.open); if (pop && t < 12) burst(130, NOW - pop.open, 0, -1.5, 4.2, 6, .85); else if (t < 12) flock(0); else if (t < T.build + .4) burst(170, since(T.brand + 1.0), 0, fit(-.6, .6), .4, 6, 1.1); else if (t < T.poster) burst(160, since(FLY[8].at + .9), sx, fit(.2, -1.5), 2.2, 5, .9); else if (t < 24) burst(220, since(LAND), fit(2.5, 0), fit(.3, -1.5), .4, 7, 1.2); else if (t < 28) burst(120, since(26.2), beside(cx + .6), fit(-.9, 2.8), .5, 5, 1); else if (t < 30) burst(100, since(28.25), fit(-3.1, -.6), fit(-.5, -2), fit(4.7, 4.3), 4.5, .8); else if (t < 37.6) burst(1500, since(STAMP + .3), 0, fit(.95, 0), fit(4.7, 4.3), 9, 1.25); else if (t < T.end) burst(130, since(42.7), fit(2.3, 0), fit(0, -1.8), fit(4.6, 4.1), 3.5, .8);
  else flock(RANGOLI.length, i => { const [r, a, s, j] = RANGOLI[i], p = k(t, T.end + .1 + j * .07 + rnd(i) * .15, 1.15, E.expo), turn = (1 - p) * (j % 2 ? 2.6 : -2.6), rad = mix(16 + rnd(i) * 6, r, p); return [Math.cos(a + turn) * rad, Math.sin(a + turn) * rad, (1 - p) * (rnd(i + 4) * 9 - 2) - .5, (1 - p) * 9 * rnd(i + 2), (1 - p) * 8 * rnd(i + 5), a + turn - PI / 2 + (j % 3 - 1) * .32, s * .66]; });
}
const RANGOLI = [[3.55, 56, 2.4], [4.05, 62, 2.8], [4.65, 70, 3.3], [5.4, 80, 3.9], [6.3, 92, 4.5], [7.3, 104, 5], ...fit([], [[8.4, 116, 5.4]])].flatMap(([r, n, s], j) => Array.from({ length: n }, (_, i) => [r, i / n * 2 * PI + (j % 2) * PI / n, s, j]));
const look = (x, y, z) => { cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(x, y, 0); };

/* ── Drawing one frame. With blur > 1 it takes that many pictures while the shutter is open and adds them up, like a real camera ── */
const rt = o => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, ...o }), shot = rt({ samples: 4 }), sum = rt({ depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), V = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const addM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, n: { value: 1 } }, vertexShader: V, fragmentShader: "uniform sampler2D a; uniform float n; varying vec2 v; void main(){ gl_FragColor = vec4(min(texture2D(a, v).rgb, vec3(4.)) * n, 1.); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
const outM = new THREE.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: V, fragmentShader: "uniform sampler2D a; varying vec2 v; void main(){ vec3 c = clamp(texture2D(a, v).rgb, 0., 1.); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }", depthTest: false, toneMapped: false });
function pose(t) { NOW = t; const u = old(t); petals.visible = false; papers(u); scenes(u); speak(t); badges(t); cam.updateMatrixWorld(); sun.position.set(-4, 8, 12); sun.target.position.set(0, 0, 0); }
function draw(t, blur = 1) {
  t = Math.min(Math.max(t, 0), LENGTH - .001) + OFF; base = old(t); R.setRenderTarget(sum); R.setClearColor(0, 1); R.clear();
  for (let i = 0; i < blur; i++) { pose(t + i / blur * .55 / FPS); R.setRenderTarget(shot); R.render(world, cam); quad.material = addM; addM.uniforms.a.value = shot.texture; addM.uniforms.n.value = 1 / blur; R.setRenderTarget(sum); R.autoClear = false; R.render(quad, flatCam); R.autoClear = true; }
  quad.material = outM; outM.uniforms.a.value = sum.texture; R.setRenderTarget(null); R.render(quad, flatCam);
}
CUES.sort((a, b) => a[0] - b[0]);
Object.assign(window, { draw, LENGTH, FPS, CUES, picture: async (t, blur, q = .94) => { for (let i = 0; i < 4; i++) { missing.clear(); base = old(t + OFF); pose(t + OFF); if (!missing.size) break; await Promise.all([...missing].map(bring)); } draw(t, blur); return R.domElement.toDataURL("image/jpeg", q).slice(23); } });
if (!RENDER) { let at = +Q.get("t") || 0, last = 0, going = !Q.has("t"); addEventListener("keydown", e => { if (e.key === " ") going = !going; if (e.key === "ArrowRight") at += .05; if (e.key === "ArrowLeft") at -= .05; }); requestAnimationFrame(function loop(ms) { if (going) at = (at + Math.min(.1, (ms - last) / 1000)) % LENGTH; last = ms; missing.clear(); draw(at); missing.forEach(bring); requestAnimationFrame(loop); }); }
// Send every picture to the graphics card before the first frame, so no word can be missing when it is first needed
world.traverse(o => [o.material].flat().forEach(m => { if (m?.map) R.initTexture(m.map); })); { const seen = []; world.traverse(o => { seen.push([o, o.visible]); o.visible = true; }); R.setRenderTarget(shot); R.render(world, cam); R.setRenderTarget(null); seen.forEach(([o, v]) => { o.visible = v; }); } R.getContext().finish();
// ... and once more: now and then the card dropped the lettering of one label the first time
await new Promise(r => setTimeout(r, 300)); world.traverse(o => [o.material].flat().forEach(m => { if (m?.map?.isCanvasTexture) { m.map.needsUpdate = true; R.initTexture(m.map); } })); R.getContext().finish();
window.READY = true;
