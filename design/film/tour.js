import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// How Shubh Lifafa works: the couple's side and the guest's side. The phone screens are the real app, filmed by clips.mjs.
const LENGTH = 49.5, FPS = 30, Q = new URLSearchParams(location.search), RENDER = Q.has("render"), W = +Q.get("w") || 1920, H = W * 9 / 16;
const C = { beige: "#E8E1D0", ink: "#332107", soft: "#665944", green: "#173D2D", deep: "#0E2A1E", red: "#A3333A", gold: "#E2C27A", pink: "#EFA9B5", khadi: "#F7F1E5" };

/* ── Time ── */
const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, p) => a + (b - a) * p, PI = Math.PI;
const E = { out: x => 1 - (1 - x) ** 4, in: x => x ** 4, io: x => x < .5 ? 8 * x ** 4 : 1 - (2 - 2 * x) ** 4 / 2, expo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), line: x => x, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 };
const k = (t, at, d, e = E.out) => e(clamp((t - at) / d));
const ring = (t, at, f = 26, d = 7) => t < at ? 0 : Math.exp(-(t - at) * d) * Math.cos((t - at) * f); // what is left of a blow
const rnd = (() => { const a = Array.from({ length: 9973 }, (_, i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }); return i => a[(i | 0) % 9973]; })();

/* ── Stage ── */
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); document.body.append(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = true;
const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 16 / 9, .05, 200); world.add(cam); world.background = new THREE.Color();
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
function say(s, x, y, size, color, a, b, { font, step = .06, align = 0, z = -10 } = {}) {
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
const PAPER = [[0, C.beige], [5.15, C.green], [13.35, C.pink], [19.95, "#E3B95B"], [29.85, "#7C1F26"], [35.75, C.green], [44.9, C.deep]];
const cut = (() => { const s = new THREE.Shape(); s.moveTo(-17, -30); s.lineTo(-17, -6); s.bezierCurveTo(-17, -2.6, -8, -2.4, -4.4, -1.5); s.bezierCurveTo(-1.8, -.9, -.7, -.5, 0, .9); s.bezierCurveTo(.7, -.5, 1.8, -.9, 4.4, -1.5); s.bezierCurveTo(8, -2.4, 17, -2.6, 17, -6); s.lineTo(17, -30); return new THREE.ShapeGeometry(s, 40); })();
const sheet = new THREE.Mesh(cut, new THREE.MeshBasicMaterial()), dark = new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: .16 })), edge = new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ color: C.gold })); sheet.position.z = -3.5; edge.position.z = -3.53; dark.position.z = -3.56; world.add(sheet, dark, edge);
const shade = plane(90, 60, new THREE.ShadowMaterial({ opacity: .13, color: "#20120a" })); shade.position.z = -3.4; shade.castShadow = false; world.add(shade);
const back = new THREE.Color(); const papers = t => { let i = 0; while (i < PAPER.length - 1 && t >= PAPER[i + 1][0]) i++; const p = i ? clamp((t - PAPER[i][0]) / .85) : 1; back.set(p < 1 ? PAPER[i - 1][1] : PAPER[i][1]); const on = p < 1 && i > 0; [sheet, dark, edge].forEach(m => { m.visible = on; }); if (on) { sheet.material.color.set(PAPER[i][1]); const y = mix(-6.5, 13, E.io(p)); sheet.position.y = y; edge.position.y = y + .12; dark.position.y = y + .42; } };
PAPER.slice(1).forEach(([t], i) => cue(t, "sheet", i));

/* ── Words ── */
const chip = (s, x, y, a, b, bg, ink) => { const w = type(s, .36, ink, "600 {}px Switzer", -.03), W = w.userData.w + .42, g = new THREE.Mesh(new THREE.ShapeGeometry(rr(W, .6, .3), 16), new THREE.MeshBasicMaterial({ color: bg, transparent: true, depthTest: false })); w.material.depthTest = false; w.renderOrder = 52; g.renderOrder = 51; w.position.y = .012; const h = group(g, w); h.position.set(x + W / 2, y, -10); cam.add(h); chips.push({ h, a, b }); }, chips = [];
const badges = t => chips.forEach(({ h, a, b }) => { const p = k(t, a, .4, E.back) * (1 - k(t, b - .18, .18, E.in)); h.visible = t >= a && t < b; h.scale.setScalar(Math.max(.001, p)); });
const X = -5.05, SMALL = { font: "500 {}px Switzer", step: .035 };

/* ── The cast ── */
const couple = makePhone("#C9A86A"), guest = makePhone("#3a3a3c"), env = makeEnvelope(), title = type("शुभ लिफ़ाफ़ा", 2.15, "#9A5B12", "400 {}px 'Rozha One'", 0); world.add(env, title); title.material.color.set("#fff");

// 1. The envelope arrives, opens, and a phone comes out of it (0 to 5.3)
say("Wedding shagun, sent by phone", 0, -2.72, .56, C.ink, 1.75, 3.75, { align: .5 }); cue(.05, "fall"); cue(.78, "land"); cue(1.0, "strum"); cue(3.45, "flapopen"); cue(4.35, "slideout");
// 2. The couple makes it (5.3 to 10.8)
chip("The couple", X, 1.95, 5.75, 15.75, C.gold, C.ink); say("Make your\nenvelope", X, .85, 1.05, C.khadi, 5.8, 10.75); say("Names, date and UPI ID", X, -1.22, .4, "#C9D5C4", 6.5, 9.05, SMALL); say("And a goal, if you like", X, -1.22, .4, "#C9D5C4", 9.15, 10.75, SMALL);
const setup = play("setup", [[5.9, 0, 153, 1.03]]); cue(6.95, "typing", .75); cue(8.95, "typing2", .7); cue(10.35, "typing", .4);
// 3. The poster (10.8 to 16)
say("Pick your\nposter", X, .85, 1.05, C.khadi, 11.0, 13.35); say("Put it up at\nthe wedding", X, .85, .95, C.ink, 13.95, 15.75); const maker = play("poster", [[11.1, 0, 71]]); [11.4, 12.05, 12.7].forEach((x, i) => cue(x + .04, "page", i)); cue(13.3, "lift"); cue(14.22, "stand"); cue(14.4, "flowers");
// 4. The guest scans it (16 to 20)
chip("The guest", X, 1.95, 16.25, 19.9, C.ink, C.beige); say("Scan the\nposter", X, .85, 1.05, C.ink, 16.3, 18.05); say("No app,\nno login", X, .85, 1.05, C.ink, 18.15, 19.9); cue(16.05, "pickup"); cue(17.45, "beep");
const give = play("guest", [[17.75, 0, 11], [18.45, 12, 56], [20.95, 57, 80], [23.05, 81, 133], [25.2, 134, 154], [26.95, 155, 181], [28.6, 182, 235], [30.95, 236, 331], [34.15, 332, 385]]); cue(18.62, "unfold"); cue(19.1, "slideout2");
// 5. Amount, name, blessing (20 to 27)
chip("The guest", .55, 1.95, 20.5, 29.75, C.ink, C.beige); say("Choose your\nshagun", .55, .98, .82, C.ink, 20.5, 23.05); say("Add your name", .55, .98, .7, C.ink, 23.25, 26.95); say("and a blessing", .55, .26, .7, C.ink, 25.15, 26.95); say("सदा सुखी रहो", .55, -1.05, .95, "#7C1F26", 25.4, 26.95, { font: "400 {}px 'Rozha One'", step: .09 }); cue(21.55, "coin"); cue(23.8, "typing", 1.0); cue(25.4, "chime");
// 6. Pay (27 to 30)
say("Pay by UPI", .55, .75, .95, C.ink, 27.15, 29.75); say("It goes straight\nto the couple", .55, -.35, .46, "#5a3c10", 27.6, 29.75, SMALL); cue(27.0, "slideup"); cue(28.95, "paid");
// 7. Seal (30 to 35.7). The one big moment
const STAMP = 32.62; say("Sealed", -5.15, .35, .98, C.khadi, STAMP + .02, 35.7); say("with love", 1.95, .35, .8, C.gold, STAMP + .3, 35.7); cue(31.0, "tuck"); cue(31.55, "flapshut"); cue(STAMP, "stamp"); cue(STAMP + .3, "petals");
// 8. The couple's list (35.8 to 45)
chip("The couple", X, 1.95, 36.45, 44.85, C.gold, C.ink); say("Every gift\nin one list", X, .85, 1.05, C.khadi, 36.5, 38.55); say("Add the\ncash ones too", X, .85, .9, C.khadi, 38.7, 41.15); say("Family\ncan help", X, .85, 1.05, C.khadi, 41.6, 43.15); say("Save it\nas Excel", X, .85, 1.05, C.khadi, 43.3, 44.85);
const list = play("list", [[36.2, 0, 14], [38.75, 15, 86], [41.25, 87, 107], [41.95, 108, 129], [43.0, 130, 161]]); cue(35.85, "fly"); cue(36.95, "drop"); cue(40.1, "till"); cue(41.95, "page", 1); cue(43.45, "write");
const row = (() => { const t = canvasTex(1130, 216, () => {}); fetch("clips/list/000.jpg").then(r => r.blob()).then(createImageBitmap).then(b => { const g = t.image.getContext("2d"); g.fillStyle = "#FFFCF6"; g.fillRect(0, 0, 1130, 216); g.globalCompositeOperation = "multiply"; g.drawImage(b, 8, 862, 770, 142, 0, 4, 1130, 208); g.globalCompositeOperation = "source-over"; t.needsUpdate = true; window.ROW = true; }); const s = slab(377 * U + .1, 70 * U + .1, .1, "#FFFCF6", .05), f = new THREE.Mesh(new THREE.PlaneGeometry(377 * U, 70 * U), flat(t)); f.position.z = .055; const g = group(s, f); world.add(g); return g; })();
// 9. Rangoli (45 to 49.5)
say("A little from everyone,", 0, .7, .54, C.khadi, 45.75, 60, { align: .5, step: .07 }); say("all for you two", 0, .08, .54, C.khadi, 46.2, 60, { align: .5, step: .07 }); say("Shubh Lifafa", 0, -.82, .5, C.gold, 47.0, 60, { align: .5 }); say("Designed by Aditya Bhosale", 0, -1.36, .36, "#C9D5C4", 47.35, 60, { ...SMALL, align: .5 }); cue(44.95, "rangoli"); cue(46.95, "end");

/* ── The wedding: a poster on a gold stand, under marigold strings ── */
const board = (() => { const w = 3.05, h = w * art.poster.image.height / art.poster.image.width, p = plane(w, h, new THREE.MeshBasicMaterial({ map: art.poster })); p.position.z = .055; const b = slab(w + .12, h + .12, .1, "#C9A86A", .04); b.material.metalness = .7; b.material.roughness = .35; const g = group(b, p); g.userData = { w, h }; world.add(g); return g; })();
const legs = group(...[-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 6.6, 16), goldM()); m.rotation.z = s * .12; m.position.set(s * 1.05, -.7, -.22); m.castShadow = true; return m; }), (() => { const m = slab(3.4, .1, .3, "#C9A86A", .04); m.position.set(0, -2.3, .05); return m; })()); world.add(legs);
const BALLS = [], garland = new THREE.InstancedMesh((() => { const g = new THREE.IcosahedronGeometry(.17, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .13 * Math.sin(x * 62) * Math.sin(y * 62 + 1) * Math.sin(z * 62 + 2) * 2; p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; })(), new THREE.MeshStandardMaterial({ roughness: .85 }), 420);
{ for (let s = 0; s < 5; s++) for (let i = 0; i < 24; i++) { const u = i / 23, x = -8.6 + s * 3.45 + u * 3.45; BALLS.push([x, 3.65 - Math.sin(u * PI) * .95, -1.2, s * .05 + u * .1, 0]); } for (let s = 0; s < 6; s++) for (let i = 0; i < (s > 0 && s < 3 ? 4 : 13); i++) BALLS.push([-8.6 + s * 3.45, 3.55 - i * .25, -1.1, .15 + i * .025, 1]); const c = new THREE.Color(); BALLS.forEach((b, i) => garland.setColorAt(i, c.set(b[4] ? (i % 4 === 3 ? "#7C1F26" : "#F2A01E") : ["#F2A01E", "#F6B93B", "#EE8412"][i % 3]))); garland.count = BALLS.length; garland.castShadow = true; garland.frustumCulled = false; world.add(garland); }
const chars = ["₹", "5", "0"].map(c => block(c, 1.75, C.ink, "#7A5A2A", .3)), coin = makeCoin(.6); world.add(...chars, coin); let cx = 1.15; chars.forEach(c => { c.userData.x = cx + c.userData.w / 2; cx += c.userData.w + .04; });
const finder = (c, t) => { const im = art.poster.image, lock = t > 17.3, z = mix(.92, .62, k(t, 16.6, .75, E.io)), w = im.width * z, h = w * 1704 / 786, sx = Math.sin(t * 3) * 10 * (1 - k(t, 16.6, .7)), cy = im.height * mix(.52, .64, k(t, 16.6, .75, E.io)); c.fillStyle = "#e79fae"; c.fillRect(0, 0, 786, 1704); const s = 786 / w; c.drawImage(im, 393 - (im.width / 2 + sx) * s, 800 - cy * s, im.width * s, im.height * s); c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(0, 0, 786, 120); c.fillRect(0, 1390, 786, 314); c.strokeStyle = "#fff"; c.lineWidth = 9; c.beginPath(); c.arc(393, 1545, 66, 0, 7); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(393, 1545, 52, 0, 7); c.fill();
  const r = lock ? 212 : 250, q = 62; c.strokeStyle = "#FFD54A"; c.lineWidth = 11; c.lineCap = "round"; c.lineJoin = "round"; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { c.beginPath(); c.moveTo(393 + a * r, 800 + b * (r - q)); c.lineTo(393 + a * r, 800 + b * r); c.lineTo(393 + a * (r - q), 800 + b * r); c.stroke(); }); if (lock) { c.fillStyle = "#FFD54A"; c.beginPath(); c.roundRect(133, 1085, 520, 92, 46); c.fill(); c.fillStyle = "#1c1c1c"; c.font = "600 38px Switzer"; c.textAlign = "center"; c.fillText("shubh-lifafa.vercel.app", 393, 1144); } };

/* ── Every second of the film ── */
const COUPLE = [[0, [0, -.95, 0, 0, 0, 0, .44]], [5.3, [2.6, -.35, 1.2, 0, -.5, .06, 1], E.io, .95], [6.15, [2.25, -1.05, 4.5, .02, -.17, .02, 1], E.out, .8], [8.6, [2.25, -.75, 4.6, .02, -.1, .01, 1], E.line, 2.4], [9.7, [2.25, -.95, 4.3, 0, -.2, .02, 1]], [11.25, [2.3, -.45, 3.3, 0, .16, -.02, 1]], [13.2, [2.3, -.4, 3.4, 0, .04, -.01, 1], E.line, 1.9], [14.0, [3.6, -9.5, 1, .5, .3, .2, 1], E.in, .7], [35.6, [9.5, -.4, 1.4, 0, -1.3, 0, 1], E.line, .1], [36.65, [2.3, -.75, 4.0, 0, -.16, .015, 1], E.out, .9], [38.5, [2.3, -.55, 4.1, 0, -.1, .01, 1], E.line, 1.7], [39.3, [2.25, .95, 4.4, .02, -.16, 0, 1]], [40.9, [2.25, -.2, 3.9, 0, -.06, 0, 1]], [42.3, [2.25, -.95, 4.5, 0, -.18, .02, 1]], [43.7, [2.25, -1.2, 4.6, 0, -.1, .01, 1]], [45.4, [2.45, -9.6, 2, .4, -.2, .2, 1], E.in, .75]];
const GUEST = [[0, [4.6, -10, 2.5, -.4, -.3, -.3, 1]], [16.75, [2.3, -.5, 3.7, -.05, -.14, -.035, 1], E.out, .85], [17.45, [2.3, -.35, 4.0, 0, -.1, -.01, 1]], [18.5, [2.3, -.1, 2.7, 0, -.2, .02, 1]], [19.9, [2.3, -.05, 2.9, 0, -.08, .01, 1], E.line, 1.3], [20.75, [-2.3, -.15, 4.2, 0, .2, -.02, 1]], [23.0, [-2.3, -.05, 4.35, 0, .12, -.01, 1], E.line, 2.1], [23.85, [-2.3, -.75, 4.7, .02, .17, -.015, 1]], [26.6, [-2.3, -.5, 4.7, 0, .1, -.01, 1], E.line, 2.7], [27.7, [-2.3, 1.05, 4.5, -.04, .2, -.02, 1]], [29.8, [-2.3, .95, 4.4, 0, .12, -.01, 1], E.line, 2.0], [30.7, [0, -.7, 3.4, 0, 0, 0, 1]], [32.4, [0, -1.3, 4.6, 0, 0, 0, 1], E.line, 1.6], [33.7, [0, .25, 3.1, 0, 0, 0, 1]], [35.6, [0, .35, 3.3, 0, 0, 0, 1], E.line, 1.8], [36.5, [-9.8, .4, 1, 0, 1.2, .1, 1], E.in, .75]];
const onto = new THREE.Vector3();
function scenes(t) {
  world.background.copy(back); look(0, 0, 12); shade.position.z = mix(-.7, -3.4, k(t, 4.9, .4, E.io)); const shake = (ring(t, .8, 50, 10) * .05 + ring(t, 14.22, 50, 10) * .06 + ring(t, STAMP, 48, 8) * .13); cam.position.x += shake; cam.position.y += shake * .7;
  // envelope, first act and the small one that carries the gift
  const fly = clamp((t - 35.85) / 1.1), small = fly > 0 && fly < 1; env.visible = t < 5.6 || small; title.visible = t > .7 && t < 4.7;
  if (t < 5.6) { const f = k(t, 0, .8, x => x * x), l = ring(t, .8, 20, 6), open = k(t, 3.45, 1.0, x => .5 - Math.cos(x * PI) / 2), off = k(t, 4.95, .55, E.in); env.scale.setScalar(1.12); env.position.set(0, mix(7.5, -.72, f) + Math.abs(l) * .22 * (t > .8 ? 1 : 0) - off * 6 - open * .35, .1); env.rotation.set((1 - f) * 1.5 + l * .1, (1 - f) * -2.4, (1 - f) * -.7 + l * .03); env.userData.set(open, 1); const s = env.userData.seal, c = t - 3.36; if (c > 0) { s.visible = c < .6; s.position.x += c * 3; s.position.y += c * 3 - c * c * 13; s.position.z += c * 5; s.rotation.set(c * 5, c * 6, c * 4); } else s.rotation.set(0, 0, 0);
    const p = k(t, .85, .6, E.expo), o = k(t, 3.45, .4, E.in); title.position.set(0, 2.2 + o * .8, -1.2); title.scale.setScalar(mix(1.35, 1, p)); title.material.opacity = p * (1 - o); }
  if (small) { const p = E.io(fly), hop = Math.sin(fly * PI); env.userData.set(0); env.userData.seal.rotation.set(0, 0, 0); env.position.set(mix(0, 2.0, p) - hop * .5, mix(1.1, .1, p) + hop * .55, mix(4.3, 5.0, p) + hop * 1.1); env.scale.setScalar(mix(.1, .5, k(t, 35.85, .35, E.back)) * (1 - k(t, 36.72, .22, E.in) * .9)); env.rotation.set(-.12 * hop, mix(.5, -.35, p), mix(.22, -.16, p)); }
  // the couple's phone
  couple.visible = (t > 4.2 && t < 14.1) || (t > 35.6 && t < 45.5); if (couple.visible) {
    let v = along(t, COUPLE); if (t < 5.3) { const up = k(t, 4.3, .7, E.io); v = v.slice(); if (t < 4.95) { v[1] = mix(-1.82, 1.15, up); v[0] = 0; v[2] = .165; v[4] = v[5] = 0; v[6] = mix(.34, .44, up); } else { const z = E.io(clamp((t - 4.95) / .5)); v = [mix(0, 2.6, z), mix(1.15, -.35, z), mix(.165, 1.2, z), 0, mix(0, -.5, z), mix(0, .06, z), mix(.44, 1, z)]; } } pose7(couple, v); couple.scale.z = t < 4.8 ? .02 : mix(.02, couple.scale.x, k(t, 4.8, .3)); const c = t < 11 ? setup : t < 20 ? maker : list; couple.userData.show(c); couple.userData.touch(t, c.taps); }
  // the poster leaves the couple's screen and becomes real
  const up = k(t, 13.3, .92, E.io), gone = k(t, 19.75, .55, E.in); board.visible = t > 13.3 && t < 20.4; legs.visible = t > 13.9 && t < 20.4; garland.visible = t > 13.6 && t < 20.5;
  if (board.visible) { const s0 = 312 * U / board.userData.w, l = ring(t, 14.22, 24, 7); board.scale.setScalar(mix(s0, 1.18, up)); board.position.set(mix(2.45, 2.55, up), mix(.52, .35, up) + Math.sin(up * PI) * .9 - l * .05 - gone * 9, mix(2.5, -.2, up) + Math.sin(up * PI) * 1.6); board.rotation.set(-Math.sin(up * PI) * .5 - .05 * up, Math.sin(up * PI) * .9 - .1 * up, l * .02); const g = k(t, 13.75, .47, E.in); legs.position.set(2.55, mix(-7, -.2, g) - gone * 9, -.35); legs.rotation.y = -.1; }
  if (garland.visible) { const out = k(t, 19.7, .5, E.in); BALLS.forEach(([x, y, z, d], i) => { const p = k(t, 13.75 + d + (x + 8.6) * .02, .6, E.back), sw = Math.sin((t - 14) * 5 + x) * .16 * Math.exp(-Math.max(0, t - 14.2) * 1.6) * (3.7 - y); M.compose(P.set(x + sw, y + (1 - p) * 4 + out * 5, z), q.setFromEuler(eu.set(i, i * 2, 0)), S3.setScalar(1)); garland.setMatrixAt(i, M); }); garland.instanceMatrix.needsUpdate = true; }
  // the guest's phone
  guest.visible = t > 15.8 && t < 36.6; if (guest.visible) { const v = along(t, GUEST).slice(), h = ring(t, STAMP, 24, 6); v[2] -= h * .5; v[3] += h * .07; pose7(guest, v); if (base < 17.75) guest.userData.paint("cam" + Math.floor(base * FPS), c => { finder(c, base); }); else guest.userData.show(give); guest.userData.touch(t, [[17.68, 196, 566], ...give.taps]); }
  // ₹501: three solid letters and the coin
  const amt = t > 21.0 && t < 23.6, out = k(t, 22.95, .45, E.in); chars.forEach((c, i) => { c.visible = amt; if (!amt) return; const p = k(t, 21.05 + i * .08, .42, E.back); c.position.set(c.userData.x, -1.75 - (1 - p) * 4 - out * 5 - Math.abs(ring(t, 21.6, 18, 7)) * (t > 21.6 ? .1 : 0), .3); c.rotation.set((1 - p) * -1.2 + out, -.16, 0); });
  coin.visible = amt; if (amt) { const f = k(t, 21.2, .4, x => x * x), b = t > 21.6 ? Math.abs(Math.sin((t - 21.6) * 8)) * .6 * Math.exp(-(t - 21.6) * 4.5) : 0; coin.position.set(cx + .62, mix(4.6, -1.16, f) + b - out * 5, .3); coin.rotation.set(0, t < 21.6 ? (21.6 - t) * 14 - .16 : (1 - k(t, 21.6, .9)) * 4 * PI - .16, 0); }
  // the gift's own row steps out of the list
  row.visible = t > 36.85 && t < 38.75; if (row.visible) { const p = k(t, 36.9, .45, E.back), b = k(t, 38.3, .4, E.io), z = p * (1 - b); row.position.set(0, (426 - 466.5) * U, mix(.03, .75, z)).applyEuler(couple.rotation).multiplyScalar(couple.scale.x).add(couple.position); row.rotation.copy(couple.rotation); row.scale.setScalar(1 + z * .16); }
  // petals
  if (t < 3) burst(170, t - .8, 0, -.6, .4, 6, 1.1); else if (t < 16) burst(220, t - 14.22, 2.5, .3, .4, 7, 1.2); else if (t < 24) burst(120, t - 21.6, cx + .6, -.9, .5, 5, 1); else if (t < 28) burst(120, t - 25.35, -3.1, -.5, 4.9, 4.5, .8); else if (t < 35) burst(1500, t - STAMP - .3, 0, .95, 4.7, 9, 1.25); else if (t < 44.8) burst(130, t - 36.95, 2.3, 0, 4.6, 3.5, .8);
  else { const rings = RANGOLI; flock(rings.length, i => { const [r, a, s, j] = rings[i], p = k(t, 45.0 + j * .07 + rnd(i) * .15, 1.15, E.expo), turn = (1 - p) * (j % 2 ? 2.6 : -2.6), rad = mix(16 + rnd(i) * 6, r, p); return [Math.cos(a + turn) * rad, Math.sin(a + turn) * rad, (1 - p) * (rnd(i + 4) * 9 - 2) - .5, (1 - p) * 9 * rnd(i + 2), (1 - p) * 8 * rnd(i + 5), a + turn - PI / 2 + (j % 3 - 1) * .32, s * .66]; }); }
}
const RANGOLI = [[3.55, 56, 2.4], [4.05, 62, 2.8], [4.65, 70, 3.3], [5.4, 80, 3.9], [6.3, 92, 4.5], [7.3, 104, 5]].flatMap(([r, n, s], j) => Array.from({ length: n }, (_, i) => [r, i / n * 2 * PI + (j % 2) * PI / n, s, j]));
const look = (x, y, z) => { cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(x, y, 0); };

/* ── Drawing one frame. With blur > 1 it takes that many pictures while the shutter is open and adds them up, like a real camera ── */
const rt = o => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, ...o }), shot = rt({ samples: 4 }), sum = rt({ depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), V = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const addM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, n: { value: 1 } }, vertexShader: V, fragmentShader: "uniform sampler2D a; uniform float n; varying vec2 v; void main(){ gl_FragColor = vec4(min(texture2D(a, v).rgb, vec3(4.)) * n, 1.); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
const outM = new THREE.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: V, fragmentShader: "uniform sampler2D a; varying vec2 v; void main(){ vec3 c = clamp(texture2D(a, v).rgb, 0., 1.); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }", depthTest: false, toneMapped: false });
function pose(t) { petals.visible = false; papers(t); scenes(t); speak(t); badges(t); cam.updateMatrixWorld(); sun.position.set(-4, 8, 12); sun.target.position.set(0, 0, 0); }
function draw(t, blur = 1) {
  t = Math.min(Math.max(t, 0), LENGTH - .001); base = t; R.setRenderTarget(sum); R.setClearColor(0, 1); R.clear();
  for (let i = 0; i < blur; i++) { pose(t + i / blur * .55 / FPS); R.setRenderTarget(shot); R.render(world, cam); quad.material = addM; addM.uniforms.a.value = shot.texture; addM.uniforms.n.value = 1 / blur; R.setRenderTarget(sum); R.autoClear = false; R.render(quad, flatCam); R.autoClear = true; }
  quad.material = outM; outM.uniforms.a.value = sum.texture; R.setRenderTarget(null); R.render(quad, flatCam);
}
CUES.sort((a, b) => a[0] - b[0]);
Object.assign(window, { draw, LENGTH, FPS, CUES, picture: async (t, blur, q = .94) => { for (let i = 0; i < 4; i++) { missing.clear(); base = t; pose(t); if (!missing.size) break; await Promise.all([...missing].map(bring)); } draw(t, blur); return R.domElement.toDataURL("image/jpeg", q).slice(23); } });
if (!RENDER) { let now = +Q.get("t") || 0, last = 0, going = !Q.has("t"); addEventListener("keydown", e => { if (e.key === " ") going = !going; if (e.key === "ArrowRight") now += .05; if (e.key === "ArrowLeft") now -= .05; }); requestAnimationFrame(function loop(ms) { if (going) now = (now + Math.min(.1, (ms - last) / 1000)) % LENGTH; last = ms; missing.clear(); draw(now); missing.forEach(bring); requestAnimationFrame(loop); }); }
// Send every picture to the graphics card before the first frame, so no word can be missing when it is first needed
world.traverse(o => [o.material].flat().forEach(m => { if (m?.map) R.initTexture(m.map); })); { const seen = []; world.traverse(o => { seen.push([o, o.visible]); o.visible = true; }); R.setRenderTarget(shot); R.render(world, cam); R.setRenderTarget(null); seen.forEach(([o, v]) => { o.visible = v; }); } R.getContext().finish();
window.READY = true;
