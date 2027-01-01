# The carousel's photo studio. blender -b --factory-startup -P studio.py -- <scene> <percent> <samples> <out.png>
# Scenes: cover table night seal posters list end; xmixers xhome xscan xgoal are the nearly square ones for X, with room for words above (below in xhome). Everything is modelled here; only the painted art and the phone screens are pictures.
import bpy, sys, math, random
import numpy as np
from mathutils import Vector, Matrix, noise
A = sys.argv[sys.argv.index("--") + 1:]; SCENE, PCT, SPP, OUT = A[0], int(A[1]), int(A[2]), A[3]; DIM = SCENE in ("night", "xscan", "xgoal", "phcover", "phsteps", "phpay")
TEX = "D:/Apps/render/tex/"; CLIPS = "D:/Code/shagun/design/film/clips/"; IMG = "D:/Code/shagun/design/case-study/img/"
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; random.seed(7); pi = math.pi
def rgb(h): return tuple(((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16) / 255 / 12.92 for i in (1, 3, 5)) + (1,)
# ---------- materials
def mat(name, col="#ffffff", **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = rgb(col)
    for a, v in k.items(): b.inputs[a.replace("_", " ")].default_value = v
    return m
def nodes(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
def bump(m, scale=300, strength=.12, dist=.01, detail=6, stretch=None):
    n, l, b = nodes(m); t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail
    c = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); l.new(c.outputs["Object"], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
    if stretch: mp.inputs["Scale"].default_value = stretch
    u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = strength; u.inputs["Distance"].default_value = dist; l.new(t.outputs[0], u.inputs["Height"]); l.new(u.outputs[0], b.inputs["Normal"]); return m
def tex(m, path, alpha=False, foil=False, emit=0):
    n, l, b = nodes(m); t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path, check_existing=True); t.extension = "EXTEND"; l.new(t.outputs[0], b.inputs["Base Color"])
    if alpha: l.new(t.outputs[1], b.inputs["Alpha"])
    if emit: l.new(t.outputs[0], b.inputs["Emission"]); b.inputs["Emission Strength"].default_value = emit
    if foil:   # gold parts of the painting become real foil
        s = n.new("ShaderNodeSeparateColor"); l.new(t.outputs[0], s.inputs[0])
        def M(op, a, c, clamp=False):
            q = n.new("ShaderNodeMath"); q.operation = op; q.use_clamp = clamp
            for i, v in enumerate((a, c)):
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: l.new(v, q.inputs[i])
            return q.outputs[0]
        r, g, bl = s.outputs[0], s.outputs[1], s.outputs[2]
        f = M("MULTIPLY", M("MULTIPLY", M("SUBTRACT", M("SUBTRACT", g, bl), .05), 7, True), M("MULTIPLY", M("SUBTRACT", r, g), 9, True))
        l.new(f, b.inputs["Metallic"]); l.new(M("SUBTRACT", .62, M("MULTIPLY", f, .34)), b.inputs["Roughness"])
        u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = .5; u.inputs["Distance"].default_value = .012; l.new(f, u.inputs["Height"])
        t2 = n.new("ShaderNodeTexNoise"); t2.inputs["Scale"].default_value = 260; c = n.new("ShaderNodeTexCoord"); l.new(c.outputs["Object"], t2.inputs[0]); u2 = n.new("ShaderNodeBump"); u2.inputs["Strength"].default_value = .1; u2.inputs["Distance"].default_value = .01
        l.new(t2.outputs[0], u2.inputs["Height"]); l.new(u2.outputs[0], u.inputs["Normal"]); l.new(u.outputs[0], b.inputs["Normal"])
        x = n.new("ShaderNodeMixRGB"); x.inputs[0].default_value = 0; x.blend_type = "MULTIPLY"; l.new(f, x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); x.inputs[2].default_value = (1.5, 1.25, .9, 1); l.new(x.outputs[0], b.inputs["Base Color"])
    return m
STEEL = bump(mat("steel", "#d9d9d6", Metallic=1, Roughness=.2), 40, .05, .02, 3, (1, 1, 30)); BLACK = mat("black", "#141311", Roughness=.32); BRASS = bump(mat("brass", "#d9a441", Metallic=1, Roughness=.22), 9, .06, .02, 8)
GREEN = bump(mat("greenpaper", "#173D2D", Roughness=.62), 240, .12); WHITE = mat("enamel", "#efe8da", Roughness=.28, Clearcoat=.6); SATIN = mat("satin", "#8d1722", Roughness=.33, Sheen=.6, Anisotropic=.6); CREAM = bump(mat("card", "#f6efe0", Roughness=.7), 220, .1); WOOD = bump(mat("wood", "#6b4322", Roughness=.45), 8, .25, .03, 8, (1, 1, .08))
# ---------- shapes
def add(name, v, f, m=None, uv=None, smooth=True, parent=None):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None:
        u = d.uv_layers.new(); [setattr(u.data[i], "uv", uv[lp.vertex_index]) for i, lp in enumerate(d.loops)]
    if smooth: d.polygons.foreach_set("use_smooth", [True] * len(d.polygons))
    o = bpy.data.objects.new(name, d); C.objects.link(o); o.parent = parent
    if m: d.materials.append(m)
    d.update(); return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), s=1, parent=None):
    o = bpy.data.objects.new("group", None); C.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (s,) * 3; o.parent = parent; return o
def loft(name, rings, m, cap=True, parent=None):
    n = len(rings[0]); v = [p for r in rings for p in r]; f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]
    if cap: f += [tuple(range(n))[::-1], tuple(range((len(rings) - 1) * n, len(rings) * n))]
    o = add(name, v, f, m, parent=parent); o.data.use_auto_smooth = True; o.data.auto_smooth_angle = .7; return o
def sup(w, d, z, e=4, n=96, x=0, y=0):   # rounded square ring
    r = []
    for i in range(n): a = i / n * 2 * pi; c, s = math.cos(a), math.sin(a); r.append((x + w * math.copysign(abs(c) ** (2 / e), c), y + d * math.copysign(abs(s) ** (2 / e), s), z))
    return r
def lathe(name, prof, m, n=96, parent=None): return loft(name, [[(r * math.cos(i / n * 2 * pi), r * math.sin(i / n * 2 * pi), z) for i in range(n)] for r, z in prof], m, parent=parent)
def tube(name, pts, r, m, parent=None, cyc=False, res=8):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; s = c.splines.new("NURBS"); s.points.add(len(pts) - 1); s.use_endpoint_u = not cyc; s.use_cyclic_u = cyc; s.order_u = 4; s.resolution_u = 14
    for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; o = bpy.data.objects.new(name, c); C.objects.link(o); c.materials.append(m); o.parent = parent; return o
def grid(name, nx, ny, fn, m, parent=None):
    v, uv = [], []
    for j in range(ny + 1):
        for i in range(nx + 1): u, w = i / nx, j / ny; v.append(fn(u, w)); uv.append((u, w))
    k = nx + 1; return add(name, v, [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(ny) for i in range(nx)], m, uv, parent=parent)
def box(name, w, d, h, m, bev=.03, parent=None, loc=(0, 0, 0)):
    o = add(name, [(x * w / 2, y * d / 2, z * h / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, smooth=False, parent=parent); o.location = loc
    b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 4; return o
# ---------- things
def seal(parent, size, loc=(0, 0, 0), n=519):
    im = bpy.data.images.load(TEX + "seal.png", check_existing=True); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4)
    def blur(a, r):
        for ax in (0, 1):
            for _ in range(3): c = np.cumsum(np.insert(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode="edge"), 0, 0, ax), ax); a = (np.take(c, range(2 * r + 1, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), ax)) / (2 * r + 1); a = a[:h] if ax == 0 else a[:, :w]
        return a
    px = px.astype(np.float64); al = px[..., 3]; gold = np.clip((px[..., 1] - px[..., 2]) * 5, 0, 1) * al; yy, xx = np.mgrid[0:h, 0:w]; rr = np.hypot(xx - w * .5, yy - h * .505) / w
    sm = blur((al > .5).astype(np.float64), 5); edge = np.clip((blur((al > .5).astype(np.float64), 15) - .47) / .48, 0, 1); edge = np.sin(edge * pi / 2) ** .85; dish = 1 / (1 + np.exp((rr - .285) * 90)); z = edge * (.105 - .055 * dish) + blur(gold, 2) * .02 * dish + np.exp(-((rr - .31) / .02) ** 2) * .02 * edge
    def fn(u, v):
        x, y = min(int(u * (w - 1)), w - 1), min(int(v * (h - 1)), h - 1); return ((u - .5) * size, (v - .5) * size, float(z[y, x]) * size - .016 * size)
    m = tex(mat("wax", Roughness=.3, Clearcoat=.35, Clearcoat_Roughness=.2), TEX + "seal.png", foil=True); nn, l, b = nodes(m)
    o = grid("seal", n, n, fn, m, parent); o.location = loc
    bm = o.data; keep = [p.index for p in bm.polygons if all(sm[min(int((bm.vertices[i].co.y / size + .5) * (h - 1)), h - 1), min(int((bm.vertices[i].co.x / size + .5) * (w - 1)), w - 1)] > .35 for i in p.vertices)]
    vs = [v.co.copy() for v in bm.vertices]; uv = [(v.co.x / size + .5, v.co.y / size + .5) for v in bm.vertices]; fs = [tuple(bm.polygons[i].vertices) for i in keep]; bpy.data.objects.remove(o); o = add("seal", vs, fs, m, uv, parent=parent); o.location = loc; return o
def envelope(parent, W=3.0, wax=True, lift=.05, wz=None):   # lies in x,y, faces +z
    H = W * .64; box("body", W, H, .05, GREEN, .02, parent)
    for i in range(4): p = grid("pocket", 40, 24, lambda u, v: ((u - .5) * W, -H / 2 + v * W * 860 / 1500, .03 + .004 * i + .035 * math.sin(u * pi) * math.sin(v * pi * .9)), tex(mat("pocket", Roughness=.6), TEX + "pocket.png", True, True), parent)
    fh = W * 540 / 1500
    for i in range(5): grid("flap", 60, 40, lambda u, v: ((u - .5) * W, H / 2 - fh * (1 - v), .045 + .004 * i + (1 - v) * lift + .035 * math.sin(u * pi)), tex(mat("flap", Roughness=.6), TEX + "flap.png", True, True), parent)
    if wax: seal(parent, W * .2, (0, H / 2 - fh * .97, .07 + lift + .02 if wz is None else wz))
def petal_mesh():
    v, f = [], []; cols = []
    def leaf(rad, tilt, a, L, wd):
        k = len(v); ph = random.random() * 9
        for j in range(5):
            for i in range(7):
                u, w = i / 6 - .5, j / 4; ww = wd * (.35 + .9 * w ** .6 - .25 * w ** 4); x = u * ww * 2; ln = L * w; curl = .28 * L * w * w + .05 * L * math.sin(u * 14 + ph) * w ** 1.5 * 1.6 - .35 * wd * (u * 2) ** 2 * .5
                q = Matrix.Rotation(a, 3, "Z") @ (Matrix.Rotation(-tilt, 3, "Y") @ Vector((ln, x, curl)) + Vector((rad, 0, (pi / 2 - tilt) * -.12))); v.append(q)
        f.extend((k + j * 7 + i, k + j * 7 + i + 1, k + (j + 1) * 7 + i + 1, k + (j + 1) * 7 + i) for j in range(4) for i in range(6))
    for r, tilt, n, L, wd in [(.1, -.45, 20, .44, .13), (.1, -.1, 20, .46, .13), (.09, .2, 19, .45, .13), (.08, .5, 17, .43, .12), (.06, .78, 15, .4, .11), (.045, 1.02, 12, .37, .1), (.03, 1.25, 9, .34, .09), (.01, 1.45, 5, .32, .08)]:
        for i in range(n): leaf(r, tilt + random.uniform(-.09, .09), i / n * 2 * pi + random.uniform(-.1, .1) + tilt, L * random.uniform(.9, 1.08), wd)
    return v, f
def petal_mat(c1, c2):
    m = bpy.data.materials.new("marigold"); m.use_nodes = True; n, l, b = nodes(m); b.inputs["Roughness"].default_value = .55; o = n["Material Output"]; t = n.new("ShaderNodeBsdfTranslucent"); x = n.new("ShaderNodeMixShader"); x.inputs[0].default_value = .35
    g = n.new("ShaderNodeTexCoord"); r = n.new("ShaderNodeValToRGB"); d = n.new("ShaderNodeVectorMath"); d.operation = "LENGTH"; l.new(g.outputs["Object"], d.inputs[0]); l.new(d.outputs["Value"], r.inputs[0]); r.color_ramp.elements[0].color = rgb(c1); r.color_ramp.elements[1].color = rgb(c2); r.color_ramp.elements[0].position = .16; r.color_ramp.elements[1].position = .52
    l.new(r.outputs[0], b.inputs["Base Color"]); l.new(r.outputs[0], t.inputs[0]); l.new(b.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m
_fl = []
def flower(loc, s=.3, rot=None, kind=None, parent=None):
    if not _fl:
        for c in (("#c94a00", "#f08a00"), ("#d98200", "#ffc21a"), ("#c94a00", "#f08a00")):
            v, f = petal_mesh(); o = add("fl", v, f, petal_mat(*c)); _fl.append(o.data); bpy.data.objects.remove(o)
    o = bpy.data.objects.new("flower", _fl[random.randrange(3) if kind is None else kind]); C.objects.link(o); o.location = loc; o.scale = (s,) * 3; o.rotation_euler = rot or [random.uniform(-.6, .6), random.uniform(-.6, .6), random.uniform(0, 6)]; o.parent = parent; return o
def garland(pts, s=.24, step=.17, out=(0, -1, 0)):
    d = [0]; [d.append(d[-1] + (Vector(b) - Vector(a)).length) for a, b in zip(pts, pts[1:])]; k = 0; L = 0
    while L < d[-1]:
        i = next(i for i in range(len(d) - 1) if d[i + 1] >= L); t = (L - d[i]) / max(1e-6, d[i + 1] - d[i]); p = Vector(pts[i]).lerp(Vector(pts[i + 1]), t); ax = (Vector(pts[i + 1]) - Vector(pts[i])).normalized(); a = k * 2.4; side = ax.orthogonal().normalized(); o = Matrix.Rotation(a, 3, ax) @ side
        flower(p + o * s * .12, s * random.uniform(.9, 1.1), (o * .8 + Vector(out) * 1.15).to_track_quat("Z", "Y").to_euler(), 0 if (k // 9) % 2 else 1); k += 1; L += step
def swag(a, b, dip, n=40): return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n - dip * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
def petals(n, box_, z=.012, s=.16):
    for _ in range(n):
        x, y = random.uniform(box_[0], box_[1]), random.uniform(box_[2], box_[3]); a = random.uniform(0, 6); L = s * random.uniform(.8, 1.2); m = petal_mat("#d96a00", "#ffb01a") if random.random() < .5 else petal_mat("#c94a00", "#f08a00")
        o = grid("petal", 8, 8, lambda u, v: ((u - .5) * L * .7 * (.4 + .9 * v ** .5 - .3 * v ** 4), (v - .5) * L, .22 * L * ((v - .5) ** 2 * 4) + .03 * L * math.sin(u * 12) * v + .1 * L * (u * 2 - 1) ** 2), m); o.location = (x, y, z); o.rotation_euler = (random.uniform(-.15, .15), random.uniform(-.15, .15), a)
def rrect(w, h, r, n=14):
    p = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 1), (-w / 2 + r, -h / 2 + r, 2), (w / 2 - r, -h / 2 + r, 3)): p += [(cx + r * math.cos((a0 + i / n) * pi / 2), cy + r * math.sin((a0 + i / n) * pi / 2)) for i in range(n + 1)]
    return p
def squircle(w, h, r, e=2.35, n=22):   # Apple's softer corner
    p = []; r *= 1.16
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
        for i in range(n + 1): a = (a0 + i / n) * pi / 2; c, q = abs(math.cos(a)), abs(math.sin(a)); p.append((sx * (w / 2 - r + r * c ** (2 / e)), sy * (h / 2 - r + r * q ** (2 / e))))
    return p
def phone(parent, screen, W=1.5, emit=.55):   # iPhone 17 Pro, Cosmic Orange: 71.9 x 150 x 8.75 mm, lies in x,y, faces +z
    u = W * 1.055 / 71.9; w, h, R = 71.9, 150.0, 12.9; al = bump(mat("aluminium", "#e0672a", Metallic=1, Roughness=.34), 500, .04, .004)
    def ring(ins, z): return [(x * u, y * u, z * u) for x, y in squircle(w - 2 * ins, h - 2 * ins, R - ins)]
    loft("unibody", [ring(a, z) for a, z in ((2.2, 0), (1.1, .25), (.45, .8), (.1, 1.7), (0, 2.6), (0, 6.3), (.1, 7.1), (.4, 7.9), (.85, 8.4), (1.15, 8.55))], al, parent=parent)
    g = mat("front glass", "#040404", Roughness=.5, Specular=.05) if DIM else mat("front glass", "#040404", Roughness=.05, Clearcoat=1); loft("glass", [ring(1.12, 8.4), ring(1.12, 8.62), ring(1.3, 8.75)], g, parent=parent)
    sw, sh = 66.6, 66.6 * 2622 / 1206; ps = squircle(sw, sh, 10.2); m = tex(mat("screen", Roughness=.1, Clearcoat=1, Clearcoat_Roughness=.03), screen, emit=emit); q = nodes(m)[2]; q.inputs["Specular"].default_value = 0 if DIM else .4; q.inputs["Clearcoat"].default_value = 0 if DIM else 1; m.node_tree.links.remove(q.inputs["Base Color"].links[0]); q.inputs["Base Color"].default_value = (0, 0, 0, 1)
    add("screen", [(x * u, y * u, 8.77 * u) for x, y in ps], [tuple(range(len(ps)))], m, [(x / sw + .5, y / sh + .5) for x, y in ps], False, parent)
    for sx, y, l, out, t in ((1, 28, 17.5, .45, 3), (1, -17, 18, .12, 3.2), (-1, 43, 7, .45, 3), (-1, 30, 11, .45, 3), (-1, 16.5, 11, .45, 3)):   # side button, Camera Control; Action button, volume
        b = box("button", 1.6 * u, t * u, l * u, al, .5 * u, parent, (sx * (w / 2 - .8 + out) * u, y * u, 4.4 * u)); b.rotation_euler = (pi / 2, 0, 0)
def mixer(loc, rot=0, s=1, body=WHITE, bow=True):
    g = empty(loc, (0, 0, rot), s)
    loft("base", [sup(w, d, z, e) for w, d, z, e in ((.70, .62, .0, 4), (.735, .655, .03, 4), (.735, .655, .10, 4), (.70, .62, .34, 4), (.60, .54, .66, 3.4), (.50, .47, .86, 2.8), (.46, .44, .93, 2.3), (.44, .43, .96, 2), (.40, .40, .975, 2))], body, parent=g)
    loft("foot", [sup(.71, .63, -.03, 4), sup(.75, .67, -.02, 4), sup(.75, .67, .05, 4), sup(.735, .655, .055, 4)], BLACK, parent=g); lathe("collar", [(.36, .96), (.385, .975), (.385, 1.05), (.36, 1.07)], BLACK, parent=g)
    k = empty((0, -.615, .32), (97, 0, 0), 1, g); lathe("dial", [(.2, 0), (.205, .02), (.19, .03)], STEEL, parent=k); lathe("knob", [(.135, .02), (.14, .05), (.125, .12), (.1, .13)], BLACK, parent=k); box("mark", .02, .1, .012, WHITE, .003, k, (0, .055, .13))
    lathe("jar", [(.30, 1.05), (.315, 1.06), (.32, 1.16), (.335, 1.2), (.39, 1.62), (.425, 1.98), (.44, 2.0), (.44, 2.03), (.42, 2.035)], STEEL, parent=g)
    for i in range(3): o = box("rib", .012, .03, .62, STEEL, .005, g); a = -1.57 + (i - 1) * 1.1; o.location = (.362 * math.cos(a), .362 * math.sin(a), 1.55); o.rotation_euler = (0, 0, a)
    lathe("lid", [(.44, 2.03), (.455, 2.05), (.455, 2.1), (.40, 2.14), (.2, 2.165), (.15, 2.17), (.14, 2.24), (.12, 2.26), (.02, 2.265)], mat("lid", "#1b1a18", Roughness=.18, Clearcoat=.5), parent=g)
    tube("handle", [(.36, 0, 1.9), (.52, 0, 1.94), (.7, 0, 1.9), (.75, 0, 1.7), (.7, 0, 1.42), (.6, 0, 1.28), (.4, 0, 1.3), (.33, 0, 1.33)], .058, BLACK, g)
    if bow:
        for w, d in ((.735, .655),): loft("ribbon", [[(x * 1.012, y * 1.012, z) for x, y, z in sup(ww, dd, zz, 4)] for ww, dd, zz in ((.727, .643, .15), (.713, .631, .25))], SATIN, cap=False, parent=g)
        ribbon_bow(g, (.0, -.66, .2), .36)
    return g
def ribbon_bow(parent, loc, s):
    g = empty(loc, (90, 0, 0), s, parent)
    def strip(fn, w=.32): return grid("bow", 60, 8, lambda u, v: Vector(fn(u)) + Vector((0, (v - .5) * w * (1 if abs(u - .5) > .4 else 1), .03 * math.sin(v * pi * 3) * (1 + math.sin(u * 9)))), SATIN, g)
    for sx in (-1, 1):
        o = strip(lambda u: (sx * math.sin(u * pi) * 1.05, .28 * math.sin(u * pi) + .0, .22 * math.sin(u * 2 * pi) + .1), .46); 
        o = grid("tail", 40, 6, lambda u, v: (sx * (u * .8 + (v - .5) * .34 * .8), -u * 1.1 + (v - .5) * .3 * .5, .06 + .12 * math.sin(u * 6)), SATIN, g)
    m = lathe("knot", [(.02, -.14), (.13, -.12), (.17, 0), (.13, .12), (.02, .14)], SATIN, 32, g); m.location = (0, .03, .12)
def housekey(parent):   # brass key and a green enamel house on one ring, lying in x,y
    tube("ring", [(.42 * math.cos(i / 16 * 2 * pi), .42 * math.sin(i / 16 * 2 * pi), .09 + .03 * math.sin(i / 16 * 2 * pi)) for i in range(16)], .022, STEEL, parent, True)
    k = empty((.3, -.3, .06), (0, 0, -74), 1, parent)
    for x, y, r in ((.2, 0, .2), (.42, .17, .15), (.42, -.17, .15)): tube("bow", [(x + r * math.cos(i / 12 * 2 * pi), y + r * math.sin(i / 12 * 2 * pi), 0) for i in range(12)], .05, BRASS, k, True)
    tube("shaft", [(.5, 0, 0), (.8, 0, 0), (1.4, 0, 0), (2.2, 0, 0), (2.3, 0, 0)], .06, BRASS, k)
    for x in (.62, .74, 2.28):
        c = lathe("collar", [(.05, -.03), (.1, -.025), (.105, 0), (.1, .025), (.05, .03)], BRASS, 40, k); c.location = (x, 0, 0); c.rotation_euler = (0, pi / 2, 0)
    box("bit", .34, .36, .05, BRASS, .012, k, (2.03, -.2, 0)); box("bit", .07, .14, .05, BRASS, .012, k, (1.94, -.42, 0)); box("bit", .09, .14, .05, BRASS, .012, k, (2.13, -.42, 0))
    h = empty((-.2, -.5, .05), (0, 0, -14), 1.05, parent); pts = [(-.62, -1.55), (.62, -1.55), (.62, -.62), (.82, -.62), (0, .12), (-.82, -.62), (-.62, -.62)]
    def slab(p, z0, z1, m, bev):
        n = len(p); o = add("slab", [(x, y, z0) for x, y in p] + [(x, y, z1) for x, y in p], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, smooth=False, parent=h); b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 4; return o
    c = (0, -.85); slab(pts, 0, .1, BRASS, .025); slab([(c[0] + (x - c[0]) * .88, c[1] + (y - c[1]) * .9) for x, y in pts], .09, .115, mat("enamel green", "#0b3d2a", Roughness=.1, Clearcoat=1), .008)
    slab([(-.17, -1.45), (.17, -1.45), (.17, -1.0), (.12, -.9), (0, -.84), (-.12, -.9), (-.17, -1.0)], .1, .135, BRASS, .012)
    for x in (-.37, .37): slab([(x - .1, -1.12), (x + .1, -1.12), (x + .1, -.86), (x - .1, -.86)], .1, .135, BRASS, .01)
    tube("eye", [(.1 * math.cos(i / 10 * 2 * pi), .16 + .1 * math.sin(i / 10 * 2 * pi), .05) for i in range(10)], .03, BRASS, h, True)
# ---------- studio
def cyc(col, back=5, w=40, rough=.85, x=0):
    m = bump(mat("set", col, Roughness=rough), 60, .05); prof = [(-14, 0)] + [(back - 2.5 + 2.5 * math.sin(a / 12 * pi / 2), 2.5 - 2.5 * math.cos(a / 12 * pi / 2)) for a in range(13)] + [(back, 18)]
    return add("set", [(sx * w / 2 + x, y, z) for y, z in prof for sx in (-1, 1)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(prof) - 1)], m)
def light(loc, to, size, power, col="#ffffff", spread=pi, sy=None):
    d = bpy.data.lights.new("l", "AREA"); d.size = size; d.energy = power; d.color = rgb(col)[:3]; d.spread = spread
    if sy: d.shape = "RECTANGLE"; d.size_y = sy
    o = bpy.data.objects.new("l", d); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def sun(d, power, ang=.6, col="#fff0d8"):
    l = bpy.data.lights.new("s", "SUN"); l.energy = power; l.angle = math.radians(ang); l.color = rgb(col)[:3]; o = bpy.data.objects.new("s", l); C.objects.link(o); o.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler(); return o
def jaali(center, d, size=9, cell=1.0):   # a carved stone screen between the sun and the set: only its shadow is seen
    g = empty(center); g.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler(); m = mat("j", "#444444"); n = int(size / cell)
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            pts = [((i + (j % 2) * .5) * cell + .43 * cell * (1 + .16 * math.cos(6 * a / 36 * 2 * pi)) * math.cos(a / 36 * 2 * pi), j * cell * .866 + .43 * cell * (1 + .16 * math.cos(6 * a / 36 * 2 * pi)) * math.sin(a / 36 * 2 * pi), 0) for a in range(36)]
            o = tube("j", pts, .075 * cell, m, g, True, 1); o.visible_camera = False; o.visible_glossy = False
def world(col, s):
    w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = rgb(col); w.node_tree.nodes["Background"].inputs[1].default_value = s
def camera(loc, to, h, wide=1, f=None, focus=None):
    d = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", d); C.objects.link(o); o.location = loc; v = Vector(to) - Vector(loc); o.rotation_euler = v.to_track_quat("-Z", "Y").to_euler(); d.sensor_fit = "VERTICAL"; d.angle = 2 * math.atan(h / 2 / v.length); S.camera = o
    if f: d.dof.use_dof = True; d.dof.aperture_fstop = f; d.dof.focus_distance = (Vector(focus or to) - Vector(loc)).length
    S.render.resolution_x = round(1620 * wide); S.render.resolution_y = 2025
def stand(loc, rx=78, ry=0, rz=0, s=1): return empty(loc, (rx, ry, rz), s)
def bokeh(n, xr, y, zr):
    for i in range(n):
        m = mat("b", "#000000"); b = nodes(m)[2]; b.inputs["Emission"].default_value = rgb(random.choice(["#ffb347", "#ffd27a", "#ff9a3c"])); b.inputs["Emission Strength"].default_value = random.uniform(14, 40)
        o = lathe("b", [(.035 * math.sin(a / 8 * pi) + .0005, -.035 * math.cos(a / 8 * pi)) for a in range(9)], m, 14); o.location = (random.uniform(*xr), y + random.uniform(-1, 1), random.choice((random.uniform(1.2, 3.3), random.uniform(5.3, 7))))
G = {}
def s_cover():
    world("#fff3e0", .32); cyc("#d9cdb4", 3.2); d = (.72, .95, -.62); sun(d, 3.6); jaali((-5.6, -7.2, 7.4), d, 7, 1.15); light((4, -7, 5), (0, 0, 1.5), 4, 160, "#ffe6c8"); light((-5, -4, 6), (0, 0, 1.6), 3, 120)
    e = stand((0.05, .1, 1.5), 82, -7, -13); envelope(e, 3.3);
    for x, y, s in ((-1.42, -.75, .5), (-1.02, -1.1, .4), (1.45, -.8, .46), (1.12, -1.2, .33), (-.55, -1.35, .3)): flower((x, y, s * .22), s, (random.uniform(-.3, .3), random.uniform(-.2, .3), 1), None)
    petals(22, (-2.2, 2.2, -2.1, .4)); camera((0, -15, 3.0), (0, 0, 2.12), 5.3, 1, 2.8, (0, -.2, 1.5))
def s_table():
    world("#fff3e0", .4); cyc("#dcc3a4", 5, 60); d = (.8, .8, -.75); sun(d, 3.2, 2.5); light((-6, -6, 7), (0, 0, 1), 4, 420); light((7, -3, 6), (3, 0, .5), 3, 200, "#ffe2c0")
    # the frame is 2 slides wide: x -4.24..0 is slide 2, 0..4.24 is slide 3
    mixer((-3.1, .2, .04), -14, 1.02); mixer((-1.35, -.25, .04), 10, 1.12, mat("red", "#7C1F26", Roughness=.25, Clearcoat=.8)); mixer((.12, .7, .04), -8, 1.0, mat("teal", "#173D2D", Roughness=.25, Clearcoat=.8))
    k = empty((3.12, -.5, 2.35), (80, 4, 8), .95); housekey(k); tube("thread", [(3.13, -.5, 2.74), (3.13, -.5, 3), (3.13, -.5, 6), (3.13, -.5, 9)], .018, SATIN)
    for x, y, w in ((-9, -4, 4), (-.4, -13.5, 2.2), (9, -5, 4)): b = box("flag", w, .1, 9, BLACK, .01, None, (x, y, 4)); b.rotation_euler = (0, 0, math.atan2(x, 4) if abs(x) > 1 else 0); b.visible_camera = False; b.visible_shadow = False; b.visible_diffuse = False
    petals(12, (-3.9, 1, -2.4, -1)); petals(8, (1.3, 3.8, -2, 0)); camera((0, -16, 3.6), (0, 0, 2.05), 5.3, 2, 4, (0, -.2, 1.3))
def s_night():
    world("#2a5a48", .4); cyc("#1a4a37", 9, 60, .7); bokeh(120, (-9, 9), 7.6, (1.4, 8)); light((0, 2.5, 6), (0, 9, 2.5), 6, 260, "#ffd9a8"); light((-6, -6, 7), (-2, 0, 1.6), 3, 1100, "#ffe6c4"); light((6, -6, 6), (2.1, 0, 1.6), 3, 800, "#ffeedb"); light((0, 5, 7), (0, 0, 2), 4, 500, "#ffb060")
    p = stand((-2.12, .1, 1.53), 82, 0, 9); w, h = 1.8, 2.545; box("frame", w + .14, h + .14, .09, BRASS, .03, p); m = tex(mat("poster", Roughness=.42), TEX + "poster.png"); add("print", [(x * w / 2, y * h / 2, .05) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)], False, p)
    for a, b in (((-2.85, .16, 0), (-2.2, .5, 3.08)), ((-1.35, .42, 0), (-1.98, .5, 3.08)), ((-1.9, 1.6, 0), (-2.1, .5, 3.08))): tube("leg", [a, tuple(Vector(a).lerp(Vector(b), .33)), tuple(Vector(a).lerp(Vector(b), .66)), b], .045, BRASS)
    t = box("tray", 2.1, .2, .07, BRASS, .02, None, (-2.05, -.12, .22)); t.rotation_euler = (0, 0, .157)
    g = stand((2.12, -.35, 1.68), 80, 5, -16); phone(g, TEX + "ip-amount.jpg", 1.4, 1.15)
    garland(swag((-5.2, .3, 5.25), (-1.5, .2, 5.2), .5)); garland(swag((-1.5, .2, 5.2), (2.6, .2, 5.2), .55)); garland(swag((2.6, .2, 5.2), (6, .3, 5.2), .5))
    garland([(4.02, -.4, 4.85), (4.02, -.4, 2.5)])
    for x, y, s in ((-3.3, -.9, .5), (-2.95, -1.3, .36), (-.75, -.9, .44), (1.0, -1.0, .48), (3.2, -1.1, .5), (2.85, -1.45, .34), (.62, -.7, .34)): flower((x, y, s * .22), s)
    petals(26, (-4, 4, -2.2, 0)); camera((0, -16, 3.1), (0, 0, 2.4), 5.3, 2, .9, (0, -.1, 1.7))
def s_seal():
    world("#ffe8d0", .55); d = (.8, .55, -.8); sun(d, 3.0, .8); light((0, 7, 7), (0, .5, 0), 7, 420, "#fff0dc"); light((-4, 3, 4), (0, 0, 0), 2, 170, "#fff0dc"); light((3, -4, 2), (0, 0, 0), 2, 60, "#ffcf9a")
    e = empty((0, 0, 0), (0, 0, -11), 1); envelope(e, 11.2, lift=.05, wz=.085); add("under", [(-20, -20, -.2), (20, -20, -.2), (20, 20, -.2), (-20, 20, -.2)], [(0, 1, 2, 3)], bump(mat("u", "#d9cdb4"), 60, .05)); petals(9, (-2.2, 2.2, -2.6, 0), .24, .42)
    flower((1.72, -1.15, .3), .85, (.2, -.2, 1), 0); camera((.0, -6.1, 7.4), (0, -.75, .1), 4.4, 1, .9, (0, -.4, .5))
def s_posters():
    world("#1c3a30", .3); cyc("#1a4634", 5, 60, .75); light((-5, -6, 8), (0, 0, 1.4), 3, 1000, "#ffeace"); light((6, -5, 5), (0, 0, 1.6), 3, 260, "#ffd2a0"); light((0, 4, 8), (0, 1, 1), 4, 260)
    w, h = 1.56, 2.2
    for i, (t, x, y, z, rz, tilt) in enumerate((("post-gold", -1.32, .55, 1.2, 15, 11), ("post-garden", 1.36, .62, 1.2, -15, -11), ("post-arches", -.62, .1, 1.2, 7, 5), ("post-pond", .5, -.45, 1.2, -7, -4))):
        p = stand((x, y, z + .02), 80, tilt * .55, rz); m = tex(mat(t, Roughness=.45), TEX + t + ".png"); grid(t, 20, 20, lambda u, v: ((u - .5) * w, (v - .5) * h, .05 * (u * 2 - 1) ** 2 + .008), m, p); grid("back", 20, 20, lambda u, v: ((u - .5) * w * 1.03, (v - .5) * h * 1.02, .05 * (u * 2 - 1) ** 2), CREAM, p)
    for x, y, s in ((-1.6, -.9, .46), (1.7, -.9, .42), (1.32, -1.2, .32), (-1.2, -1.25, .32)): flower((x, y, s * .22), s)
    petals(16, (-2.2, 2.2, -2.1, -.4)); camera((0, -15, 3.2), (0, 0, 2.1), 5.3, 1, 2.8, (0, -.4, 1.2))
def s_list():
    world("#1c3a30", .3); cyc("#1a4634", 5, 60, .75); light((-5, -6, 7), (0, 0, 1.6), 3, 760, "#ffeace"); light((5, -1, 4), (.4, 0, 1.6), 2, 340, "#ffc98a"); light((0, 4, 8), (0, 1, 1), 4, 260)
    g = stand((.98, -.2, 1.74), 82, 8, -18); phone(g, TEX + "ip-list.jpg", 1.5, 1.15)
    for i in range(7): e = empty((-1.17 + random.uniform(-.06, .06), .1 + random.uniform(-.05, .05), .06 + i * .115), (0, 0, -20 + random.uniform(-9, 9)), 1); envelope(e, 1.42, i == 6, .02)
    for x, y, s in ((-1.75, -1.0, .4), (1.72, -.95, .46), (-.2, -1.35, .34)): flower((x, y, s * .22), s)
    petals(14, (-2.2, 2.2, -2.1, -.4)); camera((0, -15, 3.6), (0, 0, 2.1), 5.3, 1, 2.8, (.3, -.4, 1.4))
def s_end():
    world("#fff3e0", .32); cyc("#d9cdb4", 3.6); d = (.72, .95, -.62); sun(d, 3.4); jaali((-5.6, -7.2, 7.4), d, 7, 1.15); light((4, -7, 6), (0, 0, 1), 4, 200, "#ffe6c8"); light((-5, -4, 6), (0, 0, 1), 3, 120)
    for i in range(9): e = empty((random.uniform(-.1, .1), random.uniform(-.08, .08), .06 + i * .135), (0, 0, random.uniform(-14, 14)), 1); envelope(e, 2.9, i == 8, .02)
    k = empty((-.35, -.42, 1.36), (4, 0, 28), .46); housekey(k)
    for x, y, s in ((-1.75, -.9, .5), (-1.4, -1.35, .36), (1.8, -.8, .48), (1.5, -1.3, .32)): flower((x, y, s * .22), s)
    petals(20, (-2.3, 2.3, -2.4, 0)); camera((0, -13, 7.2), (0, 0, 1.65), 5.3, 1, 3.2, (0, -.4, 1.2))
XW = 1600 / 1366 * 1.25   # the tile X shows on its site, measured from the owner's screenshot
def day(x): world("#fff3e0", .4); cyc("#dcc3a4", 5, 60); sun((.8, .8, -.75), 3.2, 2.5); light((-6, -6, 7), (x, 0, 1), 4, 420); light((7, -3, 6), (x + 1, 0, .5), 3, 200, "#ffe2c0")
def flags():
    for x, y, w in ((-9, -4, 4), (-.4, -13.5, 2.2), (9, -5, 4)): b = box("flag", w, .1, 9, BLACK, .01, None, (x, y, 4)); b.rotation_euler = (0, 0, math.atan2(x, 4) if abs(x) > 1 else 0); b.visible_camera = False; b.visible_shadow = False; b.visible_diffuse = False
def s_xmixers():
    day(1.6); flags(); mixer((.62, .55, .04), -14, .95); mixer((2.72, .6, .04), -8, .95, mat("teal", "#173D2D", Roughness=.25, Clearcoat=.8)); mixer((1.7, -.3, .04), 10, 1.08, mat("red", "#7C1F26", Roughness=.25, Clearcoat=.8))
    petals(14, (-.9, 4.2, -2.0, -.9)); camera((1.68, -16, 3.2), (1.68, 0, 1.78), 4.35, XW, 4, (1.6, -.3, 1.3))
def s_xhome():
    day(1.6); k = empty((1.75, -.5, 3.7), (80, 4, 8), .98); housekey(k); tube("thread", [(1.76, -.5, 4.1), (1.76, -.5, 4.4), (1.76, -.5, 6), (1.76, -.5, 9)], .018, SATIN)
    petals(12, (-1.2, 4.6, -4.7, -3.9)); [setattr(o, 'visible_shadow', False) for o in k.children_recursive]; camera((1.66, -16, 3.2), (1.66, 0, 1.77), 5.0, XW, 4, (1.8, -.5, 2.5))
def s_xscan():
    world("#2a5a48", .4); cyc("#1a4a37", 9, 60, .7); light((0, 2.5, 6), (0, 9, 2.5), 6, 260, "#ffd9a8"); light((-4, -6, 7), (1, 0, 1.6), 3, 1100, "#ffe6c4"); light((7, -6, 6), (2.6, 0, 1.6), 3, 800, "#ffeedb"); light((0, 5, 7), (0, 0, 2), 4, 500, "#ffb060")
    X = .92; p = stand((X - .07, .1, 1.53), 82, 0, 9); w, h = 1.8, 2.545; box("frame", w + .14, h + .14, .09, BRASS, .03, p); m = tex(mat("poster", Roughness=.42), TEX + "poster.png"); add("print", [(x * w / 2, y * h / 2, .05) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)], False, p)
    for a, b in (((X - .8, .16, 0), (X - .15, .5, 3.08)), ((X + .7, .42, 0), (X + .07, .5, 3.08)), ((X + .15, 1.6, 0), (X - .05, .5, 3.08))): tube("leg", [a, tuple(Vector(a).lerp(Vector(b), .33)), tuple(Vector(a).lerp(Vector(b), .66)), b], .045, BRASS)
    t = box("tray", 2.1, .2, .07, BRASS, .02, None, (X, -.12, .22)); t.rotation_euler = (0, 0, .157)
    g = stand((2.72, -.45, 1.48), 80, 5, -16); phone(g, TEX + "ip-amount.jpg", 1.28, 1.15)
    for x, y, s in ((-.25, -.9, .44), (.1, -1.25, .32), (2.0, -1.0, .42), (3.65, -1.0, .44)): flower((x, y, s * .22), s)
    petals(16, (-1.2, 4.7, -2.0, 0)); camera((1.72, -16, 2.9), (1.72, 0, 2.43), 5.5, XW, .9, (1.6, -.1, 1.6))
def s_xgoal():
    world("#1c3a30", .3); cyc("#1a4634", 5, 60, .75); light((-4, -6, 7), (1, 0, 1.6), 3, 860, "#ffeace"); light((6, -1, 4), (2, 0, 1.6), 2, 340, "#ffc98a"); light((0, 4, 8), (0, 1, 1), 4, 260)
    g = stand((1.78, -1.75, .36), 84, 6, -10); phone(g, TEX + "ip-list.jpg", 2.15, 1.15)
    for i in range(6): e = empty((.02 + random.uniform(-.05, .05), -.5 + random.uniform(-.05, .05), .06 + i * .1), (0, 0, -14 + random.uniform(-9, 9)), 1); envelope(e, 1.5, i == 5, .02)
    k = empty((.04, -.75, .74), (6, 0, 24), .3); housekey(k)
    petals(12, (-1.4, 4, -2.0, -.6)); camera((1.3, -16, 3.6), (1.3, 0, 2.15), 4.8, XW, 2.8, (1.8, -1.75, 1.6))
# Product Hunt's gallery, 1270 x 760: the thing on the right, words on the left. Screens ph-*.jpg are photographs of the app at 402 x 874
PW = 1270 / 760 * 1.25
def s_phcover(): s_xscan(); camera((-.1, -16, 2.9), (-.1, 0, 2.02), 4.65, PW, .9, (1.6, -.1, 1.6))
def s_phmixers(): s_xmixers(); camera((-.15, -16, 3.2), (-.15, 0, 1.95), 4.7, PW, 4, (1.6, -.3, 1.3))
def green(x=0): world("#2a5a48", .4); cyc("#1a4a37", 9, 60, .7); light((0, 2.5, 6), (0, 9, 2.5), 6, 260, "#ffd9a8"); light((x - 5, -6, 7), (x, 0, 1.6), 3, 1000, "#ffe6c4"); light((x + 6, -6, 6), (x, 0, 1.6), 3, 800, "#ffeedb"); light((0, 5, 7), (0, 0, 2), 4, 500, "#ffb060")
def s_phsteps():
    green()
    for x, t, ry, rz in ((-2.75, "ph-amount", 3, 9), (0, "ph-from", 0, 0), (2.75, "ph-done", -3, -9)): phone(stand((x, -.2 if x else -.5, 1.62), 82, ry, rz), TEX + t + ".jpg", 1.5, 1.15)
    for x, y, s in ((-4.1, -.9, .48), (-1.4, -1.1, .4), (1.42, -1.1, .42), (4.05, -.95, .48)): flower((x, y, s * .22), s)
    petals(26, (-4.6, 4.6, -2.1, 0)); camera((0, -16, 3.0), (0, 0, 2.42), 5.5, PW, 1.4, (0, -.4, 1.6))
def s_phpay():
    green(2); phone(stand((2.0, -.3, 1.93), 82, 5, -14), TEX + "ph-pay.jpg", 1.8, 1.15); e = empty((.0, .5, .9), (72, 0, 10), 1); envelope(e, 2.3)
    for x, y, s in ((.35, -1.0, .46), (3.35, -1.0, .46), (.75, -1.4, .32)): flower((x, y, s * .22), s)
    petals(18, (-1.2, 4.2, -2.1, -.4)); camera((-.4, -16, 3.1), (-.4, 0, 2.3), 5.3, PW, 1.4, (1.8, -.4, 1.8))
def s_phlist(): s_list(); camera((-1.55, -15, 3.6), (-1.55, 0, 1.85), 4.5, PW, 2.8, (.3, -.4, 1.4))
def s_phposters(): s_posters(); camera((-1.45, -15, 3.2), (-1.45, 0, 1.6), 4.5, PW, 2.8, (0, -.4, 1.2))
def s_phenvelope(): s_cover(); camera((-1.7, -15, 3.0), (-1.7, 0, 1.9), 4.7, PW, 2.8, (0, -.2, 1.5))
globals()["s_" + SCENE]()
# ---------- render
P = bpy.context.preferences.addons["cycles"].preferences; P.compute_device_type = "OPTIX"; P.get_devices()
for d in P.devices: d.use = d.type == "OPTIX"
S.render.engine = "CYCLES"; S.cycles.device = "GPU"; S.cycles.samples = SPP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 8; S.cycles.transparent_max_bounces = 40; S.cycles.sample_clamp_indirect = 6; S.cycles.tile_size = 1024
S.view_settings.view_transform = "Filmic"; S.view_settings.look = "Medium High Contrast"; S.view_settings.exposure = float(A[4]) if len(A) > 4 else 0
S.render.resolution_percentage = PCT; S.render.image_settings.file_format = "PNG"; S.render.filepath = OUT; bpy.ops.render.render(write_still=True)
