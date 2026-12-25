import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const LENGTH = 32, FPS = 30, Q = new URLSearchParams(location.search), RENDER = Q.has("render"), W = +Q.get("w") || 1920, H = W * 9 / 16;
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
const sun = new THREE.DirectionalLight("#fff6e6", 1.75); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 6; world.add(sun, sun.target);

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

// The envelope, with a flap that really folds. open: 0 shut, 1 fully open
function makeEnvelope() {
  const w = 5, h = 3.2, u = w / 1500, back = art.back.clone(); back.repeat.set(1, .64); back.offset.set(0, 0); back.needsUpdate = true;
  const body = plane(w, h, new THREE.MeshStandardMaterial({ color: "#12301F", roughness: .8, side: THREE.DoubleSide })), lining = plane(w, h, paper(back)); lining.position.z = .012;
  const pocket = plane(w, 860 * u, paper(art.pocket)); pocket.position.set(0, -50 * u, .1);
  const flapF = plane(w, 540 * u, paper(art.flap)), flapB = plane(w, 540 * u, paper(art.flapin)); flapF.position.y = flapB.position.y = -270 * u; flapB.rotation.x = PI; flapB.position.z = -.012;
  const hinge = group(flapF, flapB); hinge.position.set(0, h / 2, .03);
  const seal = plane(.98, .98, new THREE.MeshStandardMaterial({ map: art.seal, transparent: true, roughness: .35, envMapIntensity: 1.2 })); seal.castShadow = false;
  const slip = plane(3.7, 2.3, paper(canvasTex(1110, 690, (g, w, h) => { g.fillStyle = "#FFFCF6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9A7628"; g.lineWidth = 5; g.strokeRect(26, 26, w - 52, h - 52); g.textAlign = "center"; g.fillStyle = "#2A241C"; g.font = "700 190px Mukta"; g.fillText("₹501", w / 2, 230); g.fillStyle = "#5C5243"; g.font = "400 62px Mukta"; g.fillText("from The Sharma family", w / 2, 330); g.fillStyle = "#7C1F26"; g.font = "400 72px 'Rozha One'"; g.fillText("सदा सुखी रहो", w / 2, 440); }))); slip.position.z = .06; slip.visible = false;
  const g = group(body, lining, slip, pocket, hinge, seal); g.userData = { seal, slip, set(open, wax = 1) { hinge.rotation.x = -open * PI * 1.02; hinge.position.z = mix(.13, .03, clamp(open * 2 - 1)); seal.visible = wax > 0; seal.position.set(0, h / 2 - 530 * u, .16); seal.scale.setScalar(1); seal.rotation.set(0, 0, 0); } }; return g;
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

/* ── Scenes. Each has its own colour, its own set, and hands the eye to the next one while still moving ── */
const scenes = [], CUES = [];
const scene = (a, b, bg, set, act) => { world.add(set); scenes.push({ a, b, bg: new THREE.Color(bg), set, act }); };
const cue = (at, kind, v) => CUES.push([at, kind, v]);
const look = (x, y, z, tx = 0, ty = 0, tz = 0, roll = 0) => { cam.position.set(x, y, z); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tx, ty, tz); };
const wall = (color, z = -1.2) => { const m = plane(80, 50, new THREE.ShadowMaterial({ opacity: .2, color })); m.position.z = z; m.castShadow = false; return m; };

/* 1. ₹500 becomes ₹501 (0 to 3) */
{ const chars = ["₹", "5", "0", "0"].map(c => block(c, 4.1, C.ink, "#7A5A2A", .7)); let x = 0; const gap = .06, xs = chars.map(c => { const at = x + c.userData.w / 2; x += c.userData.w + gap; return at; }); const mid = (xs[3] + 1.3) / 2; chars.forEach((c, i) => { c.position.set(xs[i] - mid, -.1, 0); });
  const coin = makeCoin(1.32), last = chars[3], home = last.position.x + .16, set = group(...chars, coin, wall("#6b4a18")), hit = 1.25;
  say("₹500 is money.", -5, -2.35, .62, C.soft, .1, hit + .02); say("₹501 is a blessing.", -5, -2.35, .62, C.ink, hit + .05, 2.95);
  cue(0, "hum"); cue(hit, "slam"); cue(hit + .02, "coin"); cue(hit + .4, "coin2"); cue(2.65, "whoosh");
  scene(0, 3, C.beige, set, t => {
    const fall = k(t, hit - .42, .42, x => x * x), b = t < hit ? 0 : Math.abs(Math.sin((t - hit) * 7.2)) * 1.1 * Math.exp(-(t - hit) * 4.2);
    coin.position.set(home, t < hit ? mix(7, .06, fall) : .06 + b, .25); coin.rotation.set(0, t < hit ? (hit - t) * 17 : (1 - k(t, hit, .95, E.out)) * 6 * PI, t < hit ? .5 : .5 * (1 - k(t, hit, .5)));
    const f = t - hit; if (f > 0) { last.position.set(xs[3] - mid + f * 9, -.1 + f * 5 - f * f * 16, f * 5); last.rotation.set(f * 5, f * 3, -f * 9); } else { last.position.set(xs[3] - mid, -.1, 0); last.rotation.set(0, 0, 0); }
    chars.slice(0, 3).forEach((c, i) => { c.rotation.z = f > 0 ? ring(t, hit, 24 - i * 2, 6) * .05 * (i - 3) : 0; c.position.y = -.1 + (f > 0 ? Math.abs(ring(t, hit + (2 - i) * .04, 15, 6)) * .28 : 0); });
    burst(420, f, home, 0, .4, 9);
    const dive = k(t, 2.45, .62, E.in), push = k(t, 0, 1.25, E.out); const sh = ring(t, hit, 60, 9) * .16;
    look(mix(mix(-3.4, .3, push), home, dive) + sh, mix(mix(-1.6, .1, push), .06, dive) + sh * .6, mix(mix(7.6, 11.2, push), .9, dive), mix(mix(-1.2, .1, push), home, dive), mix(-.15, .06, dive), 0, mix(-.12, 0, push) + sh * .1);
  }); }

/* 2. A storm of envelopes. One has no name (3 to 6.5) */
{ const kinds = ["cream", "greenE", "goldE"].map(n => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 1.3, .035), paper(art[n], { alphaTest: 0 }), 34); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }); kinds[0].count = 14;
  const hero = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, .05), paper(art.cream, { alphaTest: 0 })); hero.castShadow = true; const set = group(...kinds, hero);
  const o = { z: 0 }; say("Who", -5, 1.4, 1.75, C.beige, 3.0, 4.95, { step: 0 }); say("gave", -2.2, -.15, 1.75, C.beige, 3.5, 4.95); say("what?", .25, -1.75, 1.75, C.gold, 4.0, 4.95);
  say("No name on it.", 0, -2.45, .8, C.beige, 5.25, 6.45, { align: .5 }); [3, 3.5, 4].forEach(x => cue(x, "dhol")); cue(4.9, "suck"); cue(5.2, "tap"); cue(6.1, "whoosh");
  scene(3, 6.5, C.ink, set, t => {
    const s = t - 3, slow = s < 1.7 ? s : 1.7 + (1 - Math.exp(-(s - 1.7) * 5)) / 5 + (s - 1.7) * .04, dive = k(t, 6.05, .5, E.in); // time itself slows down when the nameless one turns
    kinds.forEach((m, j) => { for (let i = 0; i < m.count; i++) { const n = i * 3 + j, r = a => rnd(n * 7 + a), y = ((r(1) * 22 - slow * (5 + r(2) * 4)) % 22 + 22) % 22 - 11, z = -13 + r(3) * 17; let x = (r(4) - .5) * 19; if (Math.abs(x) < 3.2 && z > -3) x += x < 0 ? -4 : 4; M.compose(P.set(x, y, z), q.setFromEuler(eu.set(r(5) * 6 + slow * (2 + r(6) * 3), r(7) * 6 + slow * 2.4 * (r(8) - .5), r(9) * 6 + slow)), S3.setScalar(1)); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; });
    const a = k(t, 4.75, .55, E.io); hero.visible = t > 4.5; hero.position.set(mix(4, 0, a), mix(9, .35, a), mix(-6, 1.6, a)); hero.rotation.set((1 - a) * 7, (1 - a) * 5, mix(2, -.05, a));
    look(0, .1 + dive * .25, mix(mix(13.5, 9.6, k(t, 3, 1.7, E.line)), 2.0, dive), 0, .1 + dive * .25, 0, mix(-.06, .05, s / 3.5) * (1 - a));
  }); }

/* 3. Ours (6.5 to 10) */
{ const env = makeEnvelope(), title = type("शुभ लिफ़ाफ़ा", 2.5, C.gold, "400 {}px 'Rozha One'", 0), set = group(env, title, wall("#04100a", -2.4)); title.position.set(0, 2.05, -1.6); env.scale.setScalar(.9);
  say("Shubh Lifafa", 0, -2.55, .8, C.khadi, 7.55, 8.75, { align: .5 }); cue(7.0, "slam"); cue(7.5, "dhol"); cue(8.72, "crack"); cue(9.0, "paper"); cue(9.5, "whoosh");
  scene(6.5, 10, C.green, set, t => {
    const a = k(t, 6.5, .5, x => 1 - (1 - x) ** 2), land = t > 7 ? ring(t, 7, 22, 6) : 0, open = k(t, 8.8, .55, E.io), dive = k(t, 9.25, .78, E.in);
    env.position.set(0, mix(-1.6, -.62, a) - open * .1, mix(-26, 0, a) + land * .35); env.rotation.set(land * .12, (1 - a) * -7, (1 - a) * 1.2 + land * .03); env.userData.set(open);
    const s = env.userData.seal, c = t - 8.72; if (c > 0) { s.visible = c < .5; s.position.x += c * 5; s.position.y += c * 4 - c * c * 9; s.position.z += c * 12; s.rotation.set(c * 7, c * 9, c * 5); }
    const tt = k(t, 6.95, .5, E.expo); title.material.opacity = tt * (1 - open); title.scale.setScalar(mix(1.5, 1, tt));
    burst(260, t - 8.72, 0, -.7, .3, 5, 1);
    look(land * .1, mix(land * .12, .45, dive), mix(10.4, .7, dive), 0, mix(0, .1, dive), 0, 0);
  }); }

/* 4. Petals build a QR code (10 to 15) */
{ const m = LifafaQR.matrix("https://shubh-lifafa.vercel.app/guest"), n = m.length, u = 4.5 / n, on = []; m.forEach((r, y) => r.forEach((v, x) => v && on.push([(x - n / 2 + .5) * u, (n / 2 - y - .5) * u])));
  const tiles = new THREE.InstancedMesh(new RoundedBoxGeometry(u * .98, u * .98, u * .6, 2, u * .16), new THREE.MeshStandardMaterial({ color: "#fff", roughness: .5 }), on.length); tiles.castShadow = true; tiles.frustumCulled = false; const pale = new THREE.Color("#EBD9A6"), dark = new THREE.Color("#143727"), tint = new THREE.Color();
  const leaf = plane(6.9, 6.9, paper(art.leaf)); leaf.position.z = -.16; const line = new THREE.Mesh(new THREE.BoxGeometry(5.2, .05, .05), new THREE.MeshBasicMaterial({ color: "#fff" })); const board = group(tiles, leaf, line), set = group(board, wall("#020a06", -1.6)); board.position.x = 2.35;
  const nums = {}; const num = (s, c) => nums[s] ??= (() => { const x = type(s, 2.5, c); x.material.depthTest = false; x.renderOrder = 50; cam.add(x); return x; })(); for (let i = 0; i <= 56; i++) num(String(i), i ? C.khadi : "#E4707A");
  say("The prettiest QR", -5, 1.7, .62, C.khadi, 11.35, 12.75); say("of 72 test scans", -5, -1.35, .5, "#C9D5C4", 11.6, 14.7); say("Now on a lotus leaf", -5, 1.7, .54, C.khadi, 12.95, 14.7);
  cue(10, "petals"); cue(11.25, "tiles"); cue(12.1, "no"); cue(12.75, "slam"); cue(13.0, "count"); cue(14.0, "yes"); cue(14.55, "whoosh");
  scene(10, 15, C.deep, set, t => {
    const arrive = 11.3, dive = k(t, 14.5, .52, E.in), leafIn = k(t, 12.45, .3, E.in), blow = t > 12.75 ? ring(t, 12.75, 28, 7) : 0;
    board.rotation.set(mix(-.95, 0, k(t, 10.4, 1.5, E.io)) + blow * .08, mix(.75, -.16, k(t, 10.2, 1.9, E.io)) + k(t, 12.6, 1.9, E.io) * .16, mix(.5, 0, k(t, 10.2, 1.7, E.io))); board.position.z = blow * -.3;
    flock(t < 11.75 ? N : 0, i => { const [hx, hy] = on[i % on.length], d = rnd(i) * .55, p = k(t, 10.05 + d, .95 - d * .3, E.io), a = rnd(i + 11) * 2 * PI + t * (3.4 - rnd(i + 3)), rr = 1.2 + rnd(i + 5) * 6 * clamp((t - 9.9) * 1.6), jx = (rnd(i + 21) - .5) * u * .8, jy = (rnd(i + 22) - .5) * u * .8, zz = (rnd(i + 8) - .5) * 9 + 2;
      P.set(hx + jx, hy + jy, .1).applyEuler(board.rotation).add(board.position); const s = (1 - k(t, 11.3 + rnd(i + 9) * .2, .2)) * mix(1.25, .62, p); return [mix(Math.cos(a) * rr * 1.25, P.x, p), mix(Math.sin(a) * rr, P.y, p), mix(zz, P.z, p), (1 - p) * a * 2, (1 - p) * a * 3, a * (1 - p) + rnd(i) * 6, s]; });
    on.forEach(([x, y], i) => { const r = Math.hypot(x, y), p = k(t, arrive - .12 + r * .07, .34, E.back), f = k(t, 12.75 + r * .1, .4, E.io); M.compose(P.set(x, y, Math.sin(f * PI) * .9), q.setFromEuler(eu.set(f * PI, 0, 0)), S3.setScalar(Math.max(.001, p))); tiles.setMatrixAt(i, M); tiles.setColorAt(i, tint.copy(pale).lerp(dark, f > .5 ? 1 : 0)); }); tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true;
    leaf.visible = t > 12.45; leaf.scale.setScalar(mix(3.4, 1, leafIn) + blow * .06); leaf.rotation.z = mix(1.3, 0, leafIn); leaf.position.z = mix(-5, -.16, leafIn);
    const sweep = t < 12.75 ? k(t, 11.65, .5, E.io) : k(t, 13.25, .5, E.io); line.visible = sweep > 0 && sweep < 1; line.position.set(0, mix(2.5, -2.5, sweep), .35); line.material.color.set(t < 12.75 ? "#ff8a92" : "#fff");
    const v = t < 13 ? 0 : Math.round(56 * k(t, 13, 1, E.io)); Object.entries(nums).forEach(([s, x]) => { x.visible = t > 11.6 && t < 14.62 && +s === v; if (!x.visible) return; const pop = t < 13 ? 1 + .5 * (1 - k(t, 11.6, .35, E.expo)) + ring(t, 12.1, 40, 9) * .06 : 1 + .16 * ring(t, 14, 18, 7); x.scale.setScalar(pop); x.position.set(-5 + x.userData.w / 2 * pop, .12, -10); });
    look(mix(0, 2.35, dive), 0, mix(10.2, .5, dive), mix(0, 2.35, dive), 0, 0);
  }, ); scenes.at(-1).off = () => Object.values(nums).forEach(x => { x.visible = false; }); }

/* 5. The ₹2,100 tower comes down (15 to 19) */
{ const arch = h => { const w = .92, s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h - .75); s.bezierCurveTo(-w, h - .3, -.45, h - .28, -.2, h - .16); s.quadraticCurveTo(-.06, h - .08, 0, h); s.quadraticCurveTo(.06, h - .08, .2, h - .16); s.bezierCurveTo(.45, h - .28, w, h - .3, w, h - .75); s.lineTo(w, 0); return new THREE.ExtrudeGeometry(s, { depth: .9, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 20 }); };
  const T = [["₹100", 2.1, C.khadi, C.ink], ["₹500", 2.7, C.khadi, C.ink], ["₹1,000", 3.3, C.khadi, C.ink], ["₹2,100", 7.4, C.red, C.khadi]].map(([s, h, c, ink], i) => { const m = new THREE.Mesh(arch(h), new THREE.MeshStandardMaterial({ color: c, roughness: .6 })); m.castShadow = m.receiveShadow = true; m.position.z = -.45; const l = type(s, i > 1 ? .5 : .6, ink); l.position.set(0, i > 2 ? 2.7 : h - 1.25, .54); const g = group(m, l); g.position.x = -4.05 + i * 2.35; g.userData.h = h; return g; });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.ShadowMaterial({ opacity: .28, color: "#6b1626" })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; const coin = makeCoin(.72), set = group(...T, floor, coin), hit = 17;
  say("₹2,100 felt\nlike pressure.", -5, 2.35, .74, C.ink, 15.95, 17.0); say("So it went.", -5, 1.95, 1.35, C.ink, 17.25, 18.85); [15.25, 15.5, 15.75].forEach((x, i) => cue(x, "stomp", i)); cue(16, "stomp", 5); cue(16.45, "roll"); cue(17, "slam"); cue(17.02, "coin"); cue(17.85, "boom"); cue(18.5, "whoosh");
  scene(15, 19, C.pink, set, t => {
    T.forEach((g, i) => { const at = i < 3 ? 15.0 + i * .25 : 15.6, p = k(t, at, .34, E.back); g.scale.set(1, Math.max(.001, p), 1); g.rotation.set(0, 0, 0); g.position.y = 0; });
    const f = clamp((t - hit) / .85), g = T[3]; g.rotation.x = -(f ** 2.2) * PI / 2 + (t > 17.85 ? Math.abs(ring(t, 17.85, 16, 7)) * .06 : 0); g.rotation.z = -f * .12; g.position.z = -.5 * f; g.position.y = f * .45;
    const roll = k(t, 16.35, .65, x => x * x * .6 + x * .4), rest = k(t, hit, .8, E.out), x = t < hit ? mix(-11, 2.25, roll) : mix(2.25, 1.05, rest); coin.position.set(x, .72 + (t > hit ? Math.abs(Math.sin((t - hit) * 6.5)) * 1.3 * Math.exp(-(t - hit) * 3.6) : 0), 1.55); coin.rotation.set(0, t > hit ? rest * 2 * PI : 0, -(x - 1.05) / .72);
    burst(340, t - hit, 2.9, 1.1, 1, 7, 1.5);
    const up = k(t, 15.55, .45, E.out) * (1 - k(t, 17.0, .8, E.io)), dive = k(t, 18.45, .58, E.in), sh = (ring(t, hit, 55, 9) + ring(t, 17.85, 45, 8)) * .13;
    look(mix(-1.2, 1.05, dive) + sh, mix(2.2 - up * .9, .75, dive) + sh, mix(mix(13.8, 11.6, k(t, 15, 1.2)), 2.1, dive), mix(-.3 + up * .3, 1.05, dive), mix(1.95 + up * 1.15, .75, dive), 0, up * -.05);
  }); }

/* 6. One button, wrong app, four logos (19 to 23) */
{ const face = (s, c, size) => { const x = type(s, size, c); x.position.z = .46; return x; }, green = slab(7.2, 2, .9, C.green, .4), red = face("WhatsApp?!", C.khadi, 1.05), pay = face("Pay with UPI", C.khadi, 1.05); red.position.z = -.46; red.rotation.x = PI; const btn = group(green, pay, red);
  const tiles = svg.map((im, i) => { const b = slab(3.45, 1.75, .6, "#FFFCF6", .28), l = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.05), flat(canvasTex(1000, 420, g => { const s = Math.min(880 / im.width, 290 / im.height); g.drawImage(im, 500 - im.width * s / 2, 210 - im.height * s / 2, im.width * s, im.height * s); }))); l.position.z = .31; return group(b, l); });
  const coin = makeCoin(.62), set = group(btn, ...tiles, coin, wall("#6b4a18", -1.5)), hit = 19.5, flip = 19.75, split = 21, gc = new THREE.Color(C.green), rc = new THREE.Color(C.red);
  say("One button.", 0, 2.1, .85, C.ink, 19.0, 20.95, { align: .5 }); say("Wrong app.", 0, -2.65, .85, C.red, 20.0, 20.95, { align: .5 }); say("So the logos came back.", 0, 2.3, .74, C.ink, 21.2, 22.8, { align: .5 }); cue(hit, "coin"); cue(hit, "slam"); cue(19.98, "no"); cue(split, "boom"); [21.35, 21.45, 21.55, 21.65].forEach((x, i) => cue(x, "stomp", i)); cue(22.45, "whoosh");
  scene(19, 23, C.beige, set, t => {
    const press = t > hit ? ring(t, hit, 20, 7) : 0, f = k(t, flip, .5, E.back), gone = t >= split; btn.visible = !gone; btn.position.set(0, 0, -Math.abs(press) * .7); btn.rotation.set(f * PI + press * .22, 0, press * .03); const a = k(t, 19, .35, E.expo); btn.scale.setScalar(mix(.7, 1, a)); green.material.color.copy(gc).lerp(rc, f > .5 ? 1 : 0); pay.visible = f < .5; red.visible = f >= .5;
    const c = t - hit; coin.visible = c < 1; if (c < 0) coin.position.set(2.2 + c * 1.5, .25 - c * 9 - c * c * 8, .85 - c * 6); else coin.position.set(2.2 + c * 7, .25 + c * 9 - c * c * 13, .85 + c * 7); coin.rotation.set(c * 13, c * 6, c * 4);
    tiles.forEach((g, i) => { g.visible = gone; const p = k(t, split + i * .05, .62, E.back), X = (i % 2 ? 1 : -1), Y = (i > 1 ? -1 : 1), out = Math.sin(clamp((t - split) / .5) * PI) * .9; g.position.set(X * mix(.9, 1.95, p) * (1 + out * .4), Y * mix(.4, 1.02, p) * (1 + out * .4) - .35, out * 2.2); g.rotation.set((1 - p) * PI * 2 * Y, (1 - p) * PI * X, 0); });
    burst(300, t - split, 0, -.2, .6, 8, 1.2); const dive = k(t, 22.4, .62, E.in), sh = ring(t, split, 50, 9) * .12 + press * .06, s = k(t, 21, 1.5, E.out);
    look(mix(-1.5, 0, k(t, 19, 1, E.out)) + Math.sin(s * PI) * 1.4 + sh, mix(-1.8, 0, k(t, 19, 1, E.out)) - dive * .35 + sh, mix(10.2, .8, dive), 0, -dive * .35, 0);
  }); }

/* 7. Sealed. The one big moment (23 to 26.5) */
{ const env = makeEnvelope(), word = block("Sealed.", 3.3, C.khadi, "#0E2A1E", .5), shock = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 96), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true })), set = group(env, word, shock, wall("#04100a", -2.6)), hit = 24.5; word.position.set(0, 1.75, -1.9); env.scale.setScalar(.88); env.userData.slip.visible = true;
  cue(23.3, "paper"); cue(23.75, "paper"); cue(24.02, "hush"); cue(hit, "seal"); cue(26.1, "whoosh");
  say("Name, blessing and gift, inside.", 0, -2.75, .52, C.khadi, 24.95, 26.3, { align: .5 });
  scene(23, 26.5, C.green, set, t => {
    const drop = k(t, 23.0, .62, E.io), shut = k(t, 23.6, .45, E.io), s = env.userData.seal, h = k(t, hit - .3, .3, x => x ** 3), blow = t > hit ? ring(t, hit, 26, 6) : 0, off = k(t, 26.0, .55, E.in);
    env.userData.set(1 - shut); env.userData.slip.position.y = mix(3.6, -.35, drop); s.visible = t > hit - .3; const S = mix(7, 1, h) * (1 + blow * .12); s.scale.set(S, S, 1); s.position.z = mix(9, .16, h); s.rotation.z = mix(-2.2, 0, h);
    env.position.set(0, mix(-1.0, -.62, shut) + off * 2.2, blow * -.8 - off * 14); env.rotation.set(-blow * .1, off * 5, blow * .025); word.visible = t > hit; word.scale.setScalar(mix(1.7, 1, k(t, hit, .4, E.expo))); word.position.y = 1.75 + off * 4;
    const w = clamp((t - hit) / .7); shock.visible = w > 0 && w < 1; shock.scale.setScalar(.6 + E.out(w) * 9); shock.position.set(0, -.62, .4); shock.material.opacity = 1 - w;
    burst(1500, t - hit, 0, -.6, .4, 12, 1.5); const calm = k(t, 23.9, .55, E.io) * (t < hit ? 1 : 0), sh = blow * .22;
    look(Math.sin(t * 90) * sh * .3, sh, mix(10.4, 8.7, calm), 0, 0, 0, blow * .02);
  }); }

/* 8. One list (26.5 to 29.5) */
{ const rows = [["The Sharma family", "₹501", "UPI"], ["Gupta Uncle & Aunty", "₹11,000", "CASH"], ["Jo", "₹101", "UPI"], ["No name on it", "₹500", "CASH"], ["Rekha Mausi", "₹21,000", "CASH"]].map(([n, a, h], i) => { const b = slab(6.4, .92, .34, i ? "#FFFCF6" : C.gold, .13), l = new THREE.Mesh(new THREE.PlaneGeometry(6.2, .8), flat(canvasTex(1860, 240, g => { g.fillStyle = "#2A241C"; g.font = "600 92px Mukta"; g.fillText(n, 50, 152); g.textAlign = "right"; g.font = "700 96px Mukta"; g.fillText(a, 1810, 154); g.strokeStyle = C.red; g.lineWidth = 5; g.beginPath(); g.moveTo(1376, 10); g.lineTo(1376, 230); g.moveTo(1390, 10); g.lineTo(1390, 230); g.stroke(); const u = h === "UPI"; g.fillStyle = u ? C.green : C.red; g.beginPath(); g.roundRect(1085, 76, 220, 88, 44); g.fill(); g.fillStyle = C.khadi; g.textAlign = "center"; g.font = "700 54px Mukta"; g.fillText(h, 1195, 139); }))); l.position.z = .18; return group(b, l); });
  const set = group(...rows, wall("#6b4a18", -1)); const F = Array.from({ length: 13 }, (_, i) => "₹" + Math.round(151708 + 501 * E.io(i / 12)).toLocaleString("en-IN")).map(s => { const x = type(s, 1.02, C.ink); x.material.depthTest = false; x.renderOrder = 50; cam.add(x); return x; });
  say("Cash and UPI.", -5, 1.55, .66, C.soft, 26.65, 29.35); say("One list.", -5, .5, 1.12, C.ink, 27.5, 29.35); [26.75, 26.95, 27.15, 27.35].forEach((x, i) => cue(x, "stomp", i)); cue(28, "slam"); cue(28.05, "count"); cue(28.6, "yes"); cue(29.1, "whoosh");
  scene(26.5, 29.5, C.beige, set, t => {
    const land = 28, add = k(t, land - .06, .3, E.back); rows.forEach((g, i) => { const at = i ? 26.55 + (4 - i) * .2 : land - .35, p = i ? k(t, at, .34, E.back) : k(t, at, .35, x => x ** 2.4), y = 2.0 - i * 1.02 + (i ? (1 - add) * .5 : 0); const j = i && t > land ? ring(t, land + i * .03, 22, 7) * .09 : 0; g.scale.setScalar(.93); g.position.set(2.62 + (1 - p) * (i ? 9 : 0), y - j + (i ? 0 : (1 - p) * 3), (1 - p) * (i ? 3 : 8)); g.rotation.set(i ? 0 : (1 - p) * -3, (1 - p) * -1.3, 0); g.visible = t > at; });
    const v = Math.round(12 * k(t, 28.05, .55, E.line)); F.forEach((x, i) => { x.visible = t > 27.6 && t < 29.35 && i === v; x.position.set(-5 + x.userData.w / 2, -1.35, -10); x.scale.setScalar(1 + .1 * ring(t, 28.6, 20, 8)); });
    burst(160, t - land, 2.6, 2, .4, 5, 1.1); const sh = ring(t, land, 50, 10) * .09, off = k(t, 29.05, .48, E.in); look(mix(3.2, 0, k(t, 26.5, 1.5, E.out)) + sh, mix(1.6, 0, k(t, 26.5, 1.5, E.out)) + sh, mix(10.4, 2.2, off), mix(1, 0, k(t, 26.5, 1.5, E.out)) + off * 2.4, 0, 0, mix(.09, 0, k(t, 26.5, 1.5, E.out)));
  }); scenes.at(-1).off = () => F.forEach(x => { x.visible = false; }); }

/* 9. A rangoli of petals, and the name (29.5 to 32) */
{ const rings = [[3.45, 54, 2.5], [3.95, 62, 2.9], [4.55, 70, 3.4], [5.3, 80, 4], [6.2, 92, 4.6], [7.2, 104, 5]], spots = rings.flatMap(([r, n, s], j) => Array.from({ length: n }, (_, i) => [r, i / n * 2 * PI + (j % 2) * PI / n, s, j])), set = group();
  say("Shubh Lifafa", 0, .1, 1.02, C.khadi, 30.1, 40, { align: .5, step: .1 }); say("Designed by Aditya Bhosale", 0, -.72, .37, C.gold, 30.45, 40, { align: .5, font: "500 {}px Switzer", step: .05 }); cue(29.5, "petals"); cue(30.05, "end");
  scene(29.5, 99, C.green, set, t => {
    flock(spots.length, i => { const [r, a, s, j] = spots[i], p = k(t, 29.45 + j * .05 + rnd(i) * .12, .95, E.expo), turn = (1 - p) * (j % 2 ? 2.6 : -2.6) - .0, R = mix(16 + rnd(i) * 6, r, p), z = (1 - p) * (rnd(i + 4) * 9 - 2); return [Math.cos(a + turn) * R, Math.sin(a + turn) * R, z - .5, (1 - p) * 9 * rnd(i + 2), (1 - p) * 8 * rnd(i + 5), a + turn - PI / 2 + (j % 3 - 1) * .32, s * .62]; });
    look(0, 0, mix(12.4, 10.2, k(t, 29.5, 1.3, E.expo)), 0, 0, 0, (1 - k(t, 29.5, 1.4, E.expo)) * .5);
  }); }

/* ── Drawing one frame. With blur > 1 it takes that many pictures while the shutter is open and adds them up, like a real camera ── */
const rt = o => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, ...o }), shot = rt({ samples: 4 }), sum = rt({ depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), V = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const addM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, n: { value: 1 } }, vertexShader: V, fragmentShader: "uniform sampler2D a; uniform float n; varying vec2 v; void main(){ gl_FragColor = vec4(min(texture2D(a, v).rgb, vec3(4.)) * n, 1.); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
const outM = new THREE.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: V, fragmentShader: "uniform sampler2D a; varying vec2 v; void main(){ vec3 c = clamp(texture2D(a, v).rgb, 0., 1.); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }", depthTest: false, toneMapped: false });
function pose(t) {
  petals.visible = false; let now; for (const s of scenes) { const on = t >= s.a && t < s.b; s.set.visible = on; if (on) now = s; else s.off?.(); }
  world.background.copy(now.bg); now.act(t); speak(t); cam.updateMatrixWorld(); sun.position.set(cam.position.x * .2 - 4, 8, 11); sun.target.position.set(0, .5, 0);
}
function draw(t, blur = 1) {
  t = Math.min(Math.max(t, 0), LENGTH - .001); R.setRenderTarget(sum); R.setClearColor(0, 1); R.clear();
  for (let i = 0; i < blur; i++) { pose(t + i / blur * .55 / FPS); R.setRenderTarget(shot); R.render(world, cam); quad.material = addM; addM.uniforms.a.value = shot.texture; addM.uniforms.n.value = 1 / blur; R.setRenderTarget(sum); R.autoClear = false; R.render(quad, flatCam); R.autoClear = true; }
  quad.material = outM; outM.uniforms.a.value = sum.texture; R.setRenderTarget(null); R.render(quad, flatCam);
}
CUES.sort((a, b) => a[0] - b[0]);
Object.assign(window, { draw, LENGTH, FPS, CUES, picture: (t, blur, q = .94) => { draw(t, blur); return R.domElement.toDataURL("image/jpeg", q).slice(23); } });
if (!RENDER) { let now = +Q.get("t") || 0, last = 0, going = !Q.has("t"); addEventListener("keydown", e => { if (e.key === " ") going = !going; if (e.key === "ArrowRight") now += .05; if (e.key === "ArrowLeft") now -= .05; }); requestAnimationFrame(function loop(ms) { if (going) now = (now + Math.min(.1, (ms - last) / 1000)) % LENGTH; last = ms; draw(now); requestAnimationFrame(loop); }); }
window.READY = true;
