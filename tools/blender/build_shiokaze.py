"""Personagem da escola Shiokaze-ryū (iaidō) no traço de anime de ação.

O que faz o visual de anime (e não de boneco 3D):
  - sombras desenhadas: normais personalizadas (cabeça = elipsoide, cabelo = esfera, roupa = cópia suavizada)
  - pescoço sempre na sombra do queixo; sombra da franja pintada na testa
  - traços de tinta na superfície: dobras do gi, pregas da hakama, clavículas, tendões, fios do cabelo
  - contorno grosso por casca invertida; rosto pintado em alta resolução (face_paint.py)

uso: blender -b --factory-startup -P build_shiokaze.py -- <pasta_saida> <pasta_rostos> [arquivo.glb]
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix, Quaternion
import anime_lib as A
from anime_lib import V, nrm, Geo, tube, ellipsoid, to_obj, stroke

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.abspath('.')
FACES = argv[1] if len(argv) > 1 else None
GLB = argv[2] if len(argv) > 2 else None
LITE = os.environ.get('SHIO_LITE') == '1'  # versão leve para o site: menos polígonos, sem espada, sem renders
Q = (lambda hi, lo: lo if LITE else hi)
os.makedirs(OUT, exist_ok=True)


def face_png(expr):
    p = os.path.join(FACES, f'face_shiokaze_{expr}.png') if FACES else None
    return p if p and os.path.exists(p) else None


A.reset()
A.setup_scene()

M = {
    'skin': A.toon('skin', '#f7d8c2', '#e2a493', .36),
    'gi': A.toon('gi', '#f6f4ee', '#c2c2d6', .38),
    'hak': A.toon('hak', '#272c3f', '#141726', .38, hi='#454d70', hi_thr=.985),
    'red': A.toon('red', '#d02a30', '#86182a', .38),
    'hair': A.toon('hair', '#25222f', '#0f0e15', .36),
    'tabi': A.toon('tabi', '#f4f2ec', '#bfc0d2', .38),
    'blade': A.toon('blade', '#eef2f6', '#9ba6ba', .45, hi='#ffffff', hi_thr=.9),
    'tsuka': A.toon('tsuka', '#24325e', '#131b36', .38),
    'iron': A.toon('iron', '#3a3a44', '#1b1b21', .38),
    'gold': A.toon('gold', '#dcae52', '#8c6526', .38),
    'saya': A.toon('saya', '#17161c', '#0a0a0d', .38, hi='#45434f', hi_thr=.95),
    'skin_sh': A.flat('skin_sh', '#e2a493'),
    'ink': A.flat('ink', '#1a141d'),
    'hairhi': A.flat('hairhi', '#7f89b4'),
}
INK = M['ink']

# ------------------------------------------------------------------ esqueleto de repouso (pose A), coordenadas do site
PEL = V(0, 1.0, 0)
BASE = PEL + V(0, .06, 0)
NECK = BASE + V(0, .45, 0)
HEAD = NECK + V(.02, .17, 0)
SR = BASE + V(-.01, .405, .175)
DA = nrm(V(0, -.85, .53))
ER = SR + DA * .29
WR = ER + DA * .265
HR = ER + DA * .33
HIPR = PEL + V(0, -.06, .095)
DL = nrm(V(0, -1, .045))
KR = HIPR + DL * .44
AR = KR + DL * .43
AR.y = max(AR.y, .075)
TOER = AR + V(.15, -.045, .01)


def mirror(p):
    return V(p.x, p.y, -p.z)


SL, EL, WL, HL, HIPL, KL, AL, TOEL = map(mirror, (SR, ER, WR, HR, HIPR, KR, AR, TOER))
FWD, UP = V(1, 0, 0), V(0, 1, 0)
HS = 1.12  # cabeça um pouco maior que a anatomia real, como no anime
OLK = 1.45  # contorno mais grosso
HM = lambda: Matrix.Translation(HEAD) @ Matrix.Scale(HS, 4)


def ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ corpo heroico (malha única)
g = Geo()
torso = [(.80, 0, .07, .11), (.85, 0, .10, .148), (.92, 0, .108, .16), (.99, 0, .098, .14), (1.06, .006, .092, .124),
         (1.14, .012, .1, .132), (1.22, .016, .112, .152), (1.30, .02, .122, .172), (1.37, .014, .118, .178),
         (1.43, 0, .1, .168), (1.48, -.006, .074, .11), (1.51, -.008, .058, .07)]
tube(g, [V(x, y, 0) for y, x, _, _ in torso], [(d, w) for _, _, d, w in torso], seg=28, hint=FWD)
for s in (1, -1):
    ellipsoid(g, V(.08, 1.325, .064 * s), (.048, .056, .07))
    ellipsoid(g, V(-.055, .9, .07 * s), (.07, .085, .08))
    ellipsoid(g, V(-.014, 1.462, .092 * s), (.06, .052, .095))  # trapézio forte
sh = Geo()
ellipsoid(sh, SR + V(0, -.03, .012), (.07, .078, .07))  # deltoide
tube(sh, [SR + DA * (k / 5 * .29) for k in range(6)], [.058, .062, .06, .054, .048, .044], seg=18)
tube(sh, [ER + DA * (k / 5 * .265) for k in range(6)], [.046, .052, .049, .042, .035, .03], seg=18)
tube(sh, [HIPR + V(0, .03, 0) + DL * (k / 5 * .47) for k in range(6)], [.09, .092, .085, .074, .063, .055], seg=20)
tube(sh, [KR + DL * (k / 6 * .43) for k in range(7)], [.054, .06, .057, .048, .04, .035, .034], seg=18)
foot = [AR + V(-.045, -.025, 0), AR + V(.01, -.04, 0), AR + V(.08, -.05, .005), AR + V(.155, -.055, .01)]
tube(sh, foot, [(.037, .037), (.035, .045), (.027, .043), (.019, .034)], seg=16, hint=UP)
g.extend(sh)
g.extend(sh.mirror_z())
tube(g, [NECK + V(-.004, -.05, 0), NECK + V(.006, .06, 0), HEAD + V(-.01, -.045, 0)], [.062, .056, .052], seg=20)
body = to_obj(g, 'body', [M['skin'], M['tabi'], M['skin_sh']])
A.remesh(body, voxel=.0045, smooth_iter=8, smooth_fac=.6, target=Q(16000, 6000))
bm = bmesh.new()
bm.from_mesh(body.data)
gone = [f for f in bm.faces if .14 < A.S(f.calc_center_median()).y < 1.03 and abs(A.S(f.calc_center_median()).z) < .27]
bmesh.ops.delete(bm, geom=gone, context='FACES')
bm.to_mesh(body.data)
bm.free()
for p in body.data.polygons:
    c = A.S(p.center)
    p.material_index = 1 if c.y < .11 else (2 if 1.505 < c.y < 1.75 and abs(c.z) < .1 else 0)

# ------------------------------------------------------------------ mãos (maiores, dedos meio fechados)
def hand_geo():
    h = Geo()
    ellipsoid(h, V(0, .045, 0), (.018, .047, .041), seg=18, rings=12)
    for z, ls, r in ((.027, (.031, .022, .02), .0092), (.0095, (.034, .025, .021), .0096),
                     (-.008, (.032, .023, .02), .0092), (-.025, (.026, .019, .017), .0082)):
        p = V(-.002, .084, z)
        d = V(0, 1, 0)
        pts = [p - d * .01, p]
        for L, ang in zip(ls, (38, 55, 42)):
            d = Quaternion((0, 0, 1), math.radians(ang)) @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts, [r] * (len(pts) - 1) + [r * .85], seg=10)
    tube(h, [V(-.004, .018, .027), V(-.012, .046, .047), V(-.022, .071, .052), V(-.032, .089, .042)], [.0125, .012, .011, .0095], seg=10)
    h.xform(Matrix.Scale(1.13, 4))
    return h


def place(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


hr = place(hand_geo(), WR, DA, FWD)
hands = Geo()
hands.extend(hr)
hands.extend(hr.mirror_z())
hands_ob = to_obj(hands, 'hands', [M['skin']])

# ------------------------------------------------------------------ cabeça: crânio largo, mandíbula com ângulo, queixo definido
def head_shape(p):
    x, y, z = p.x, p.y, p.z
    u = y / .1
    if u < 0:
        k = -u
        if k < .42:
            zf = 1 - .04 * k / .42
        elif k < .76:
            zf = .96 - .1 * (k - .42) / .34
        else:
            zf = .86 - .5 * ((k - .76) / .24) ** 1.1
        z *= zf
        if x > 0:
            x *= 1 - .12 * k
            x += .028 * k * k
        else:
            x *= 1 - .42 * k
        y *= 1.17
    else:
        y *= 1.07
        z *= .96
        if x < 0:
            x *= 1.08
    if x > 0 and u > -.55:
        x *= .94
    return V(x * 1.02, y, z * .95)


hg = Geo()
o = ellipsoid(hg, V(0, 0, 0), (.1, .1, .1), seg=Q(64, 40), rings=Q(48, 30))
for i in range(o, len(hg.v)):
    p = head_shape(hg.v[i])
    nb = math.exp(-((p.y + .03) / .016) ** 2 - (p.z / .011) ** 2)
    if p.x > 0:
        p.x += .008 * nb
    hg.v[i] = p
for s in (1, -1):
    ellipsoid(hg, V(-.012, -.014, .087 * s), (.012, .027, .011), seg=12, rings=8)
hg.xform(HM())
head_ob = to_obj(hg, 'head', [M['skin']])
HC = HEAD + V(-.004, .004, 0) * HS
A.set_normals(head_ob, lambda p: V((p - HC).x / .1 ** 2 + 18, (p - HC).y / .24 ** 2, (p - HC).z / .094 ** 2))

# casca do rosto pintado (projeção plana, igual ao shader do site)
seg, rings = Q(64, 40), Q(48, 30)
verts = []
for j in range(1, rings):
    th = math.pi * j / rings
    for k in range(seg):
        a = math.tau * k / seg
        verts.append(head_shape(V(math.sin(th) * math.cos(a) * .1, math.cos(th) * .1, math.sin(th) * math.sin(a) * .1)))
faces = []
for j in range(rings - 2):
    for k in range(seg):
        k1 = (k + 1) % seg
        q = (j * seg + k, j * seg + k1, (j + 1) * seg + k1, (j + 1) * seg + k)
        if all(verts[i].x > .015 and -.13 < verts[i].y < .1 for i in q):
            faces.append(q)
used = sorted({i for f in faces for i in f})
remap = {i: n for n, i in enumerate(used)}
dg_ = Geo()
dg_.add([verts[i] + nrm(verts[i]) * .0009 for i in used], [tuple(remap[i] for i in f) for f in faces])
uvs = [((.1 - verts[i].z) / .2, (verts[i].y + .11) / .2) for i in used]
dg_.xform(HM())
fp = face_png('calm')
face_ob = to_obj(dg_, 'face', [A.decal_mat('face', fp)] if fp else [M['skin']])
uvl = face_ob.data.uv_layers.new(name='uv')
for poly in face_ob.data.polygons:
    for li in poly.loop_indices:
        uvl.data[li].uv = uvs[face_ob.data.loops[li].vertex_index]

# ------------------------------------------------------------------ cabelo desenhado mecha a mecha
def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.04, math.sin(e) * rad * 1.1 + .014, math.cos(e) * math.sin(a) * rad * .99)


hair = Geo()
hstrokes = []
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.106 * 1.06, .106 * 1.08, .106 * 1.0), seg=40, rings=26)
keep = Geo()
for f in cap.f:
    if all(cap.v[i].y > -.02 or cap.v[i].x < -.02 for i in f) and all(cap.v[i].y > -.075 for i in f):
        keep.f.append(f)
keep.v, keep.m = cap.v, [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.012, .016, 0)) @ Matrix.Rotation(.35, 4, 'Z'))
hair.extend(keep)


def lock(az, el, d, L, w, bend=0.0, twist=V(0, 1, 0), th=.45, curl=0.0, line=False):
    """mecha: losango achatado (largura w, espessura w*th), ponta afiada"""
    p0 = at(az, el)
    out = nrm(p0)
    y = nrm(d)
    tw = twist - y * twist.dot(y)
    x = nrm(tw) if tw.length > 1e-4 else nrm(out - y * out.dot(y))
    pts, rs = [], []
    n = 10
    for i in range(n + 1):
        t = i / n
        pts.append(p0 - y * .015 + y * (L * t) + x * (bend * L * t * t) + out * (curl * L * t * t))
        ww = w * (1 - t) ** .85 * (1 + .35 * math.sin(math.pi * t * .8)) + .0004
        rs.append((ww * th, ww))
    tube(hair, pts, rs, seg=6, hint=[out] * len(pts), caps=('flat', 'flat'))
    if line:
        hstrokes.append([pts[i] + out * .03 for i in range(2, 9)])


for az, el, dz, L, w in ((-27, 47, -.3, .118, .042), (-7, 52, -.08, .132, .048), (13, 51, .14, .125, .046), (32, 45, .38, .108, .04)):
    lock(az, el, V(.55, -1, dz), L, w, bend=.18, twist=V(1, 0, 0), curl=-.08, line=True)
for s in (1, -1):
    lock(76 * s, 8, V(.12, -1, .1 * s), .11, .03, bend=.15, twist=V(1, 0, 0))
    lock(62 * s, 24, V(.3, -1, .25 * s), .1, .032, bend=.2, twist=V(1, 0, 0), line=True)
crown = [(-150, 58, .2, .06), (-112, 62, .19, .058), (-70, 66, .17, .056), (-30, 70, .15, .05), (10, 72, .15, .05), (50, 68, .17, .056),
         (90, 62, .19, .058), (130, 58, .2, .06), (180, 62, .21, .062), (-35, 50, .13, .048), (55, 50, .13, .048)]
for az, el, L, w in crown:
    o_ = nrm(at(az, el))
    lock(az, el, o_ * 1.3 + V(-.3, .55, 0), L, w, bend=-.12, twist=V(0, 1, 0), th=.5)
sides = [(-125, 35, .2, .058), (-100, 18, .17, .05), (-150, 20, .2, .058), (125, 35, .2, .058), (100, 18, .17, .05),
         (150, 20, .2, .058), (170, 40, .21, .062), (190, 40, .21, .062), (175, 5, .19, .058), (200, 10, .18, .054),
         (160, 8, .18, .054)]
for az, el, L, w in sides:
    o_ = nrm(at(az, el))
    lock(az, el, o_ * 1.4 + V(-.45, .2, 0), L, w, bend=.12, twist=V(0, 1, 0), th=.5)
hair.xform(HM())
hair_ob = to_obj(hair, 'hair', [M['hair']])
HAC = HEAD + V(-.03, .03, 0) * HS

band = Geo()
pts = []
for k in range(56):
    a = math.tau * k / 56
    p = V(math.cos(a) * .123 * 1.03, 0, math.sin(a) * .123 * .985)
    pts.append(Matrix.Rotation(.16, 3, 'Z') @ p + V(-.004, .03, 0))
tube(band, pts, [(.0135, .0055)] * len(pts), seg=8, hint=V(0, 1, 0), closed=True)
knot = V(-.134, .012, 0)
ellipsoid(band, knot, (.017, .021, .024), seg=12, rings=8)
for s in (1, -1):
    tp = [knot + V(-.12 * t, -.22 * t, s * (.02 + .07 * t)) + V(-.025 * math.sin(t * 5), .012 * math.sin(t * 7), 0) for t in [k / 9 for k in range(10)]]
    tube(band, tp, [(.003, .024 - .008 * k / 9) for k in range(10)], seg=6, hint=V(1, 0, 0), caps=('flat', 'flat'))
band.xform(HM())
band_ob = to_obj(band, 'hachimaki', [M['red']])

# ------------------------------------------------------------------ gi
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys_ = sorted(TOR)
    for a, b in zip(ys_, ys_[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys_[-1]]


y_cross, y_top = 1.25, 1.49


def th0(y):
    return 0 if y < y_cross else .5 * ((y - y_cross) / (y_top - y_cross)) ** .7


def gi_pt(y, a, extra=0.0):
    x0, d, w = torso_at(min(y, 1.46))
    m = (.03 if y < 1.2 else .022) + extra
    d, w = d + m, w + m
    if y > 1.44:
        t = (y - 1.44) / .05
        d, w = d + (.08 - d) * t, w + (.09 - w) * t
    return V(x0 + math.cos(a) * d, y, math.sin(a) * w)


gi = Geo()
ys = [.98 + k * .0255 for k in range(21)] if not LITE else [.98 + k * .0357 for k in range(15)]
NA = Q(48, 32)
ringsv = []
for y in ys:
    t0 = th0(y)
    ringsv.append([gi_pt(y, t0 + (math.tau - 2 * t0) * k / NA) for k in range(NA + 1)])
gi.add([p for r in ringsv for p in r], [(j * (NA + 1) + k, j * (NA + 1) + k + 1, (j + 1) * (NA + 1) + k + 1, (j + 1) * (NA + 1) + k)
                                      for j in range(len(ys) - 1) for k in range(NA)])
col = [ringsv[j][0] for j, y in enumerate(ys) if y >= y_cross - .03]
colR = [ringsv[j][NA] for j, y in enumerate(ys) if y >= y_cross - .03]
path = col + ringsv[-1][1:NA] + colR[::-1]
hints = []
for p in path:
    x0, _, _ = torso_at(min(p.y, 1.46))
    hints.append(nrm(V(p.x - x0, 0, p.z)))
path = [p + h * .008 for p, h in zip(path, hints)]
tube(gi, path, [(.008, .03)] * len(path), seg=8, hint=hints, caps=('flat', 'flat'))
for s in (1, -1):
    sv = Geo()
    pts = [SR + V(-.005, .05, -.075), SR + DA * .02, SR + DA * .12, SR + DA * .22, ER + DA * .03, ER + DA * .08]
    rs = [(.064, .06), (.08, .074), (.092, .084), (.102, .092), (.11, .098), (.114, .1)]
    tube(sv, pts, rs, seg=Q(24, 16), hint=FWD, caps=('round', None))
    if s < 0:
        sv = sv.mirror_z()
    gi.extend(sv)
gi_ob = to_obj(gi, 'gi', [M['gi']])
A.solidify(gi_ob, .005)

# ------------------------------------------------------------------ hakama: pernas em D, pregas vincadas
NS = Q(60, 40)


def hak_pt(y, a, side=1):
    t = ss(1.0, .5, y)
    dT, wT = .15 + .012 * (1.085 - y) / .085, .188
    dB, wB = .158 + .03 * ss(.9, .07, y), .122 + .03 * ss(.9, .07, y)
    cz = .125 + .02 * ss(.7, .07, y)
    ca, sa = math.cos(a), math.sin(a)
    top = V(.005 + ca * dT, y, wT * sa if sa > 0 else .012 * sa)
    bot = V(ca * dB, y, cz + sa * wB)
    p = top.lerp(bot, t)
    c = V(.005, y, 0).lerp(V(0, y, cz), t)
    pl = 1 + .06 * (.35 + .65 * max(0.0, ca)) * abs(math.sin(5 * a)) * min(1.0, t + .35)
    p = c + (p - c) * pl
    return V(p.x, p.y, p.z * side)


hk = Geo()
lys = [1.085, 1.04, .98, .9, .8, .68, .55, .42, .3, .18, .07]
leg = Geo()
leg.add([hak_pt(y, math.tau * k / NS) for y in lys for k in range(NS)],
        [(j * NS + k, j * NS + (k + 1) % NS, (j + 1) * NS + (k + 1) % NS, (j + 1) * NS + k) for j in range(len(lys) - 1) for k in range(NS)])
hk.extend(leg)
hk.extend(leg.mirror_z())
hak_ob = to_obj(hk, 'hakama', [M['hak']])
A.solidify(hak_ob, .006)

obi = Geo()
pts = []
NO = Q(56, 36)
for k in range(NO):
    a = math.tau * k / NO
    _, d, w = torso_at(1.1)
    pts.append(V(.006 + math.cos(a) * (d + .045), 1.105, math.sin(a) * (w + .045)))
tube(obi, pts, [(.027, .009)] * len(pts), seg=8, hint=UP, closed=True)
ellipsoid(obi, V(.125, 1.1, .1), (.02, .03, .035))
ellipsoid(obi, V(.14, 1.07, .11), (.012, .05, .02), rot=Matrix.Rotation(.4, 4, 'X'))
obi_ob = to_obj(obi, 'obi', [M['red']])

# ------------------------------------------------------------------ katana + saya
SAYA_M = V(.07, -.01, -.2)
SAYA_D = nrm(V(-.86, -.42, .06))
SAYA_E = -nrm(V(.42, -.86, 0))
BL = .70


def katana():
    k = Geo()
    n = 24
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        y = .03 + (BL - .03) * t
        w = .0155 - .004 * t
        if t > .93:
            w *= max(.08, (1 - t) / .07)
        pts.append(V(-.022 * t ** 1.6 + (w * .5 if t > .93 else 0), y, 0))
        rs.append((w, .0034 * (1 - .4 * t)))
    tube(k, pts, rs, seg=8, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)
    tube(k, [V(0, .002, 0), V(0, .032, 0)], [(.0175, .0065), (.0165, .006)], seg=8, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=3)
    tube(k, [V(0, -.004, 0), V(0, .003, 0)], [(.043, .039)] * 2, seg=24, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=2)
    tp = [V(0, -.006 - .245 * j / 8, 0) for j in range(9)]
    tube(k, tp, [(.0155 - .0015 * math.sin(math.pi * j / 8), .0125 - .001 * math.sin(math.pi * j / 8)) for j in range(9)], seg=12, hint=V(1, 0, 0), caps=('flat', 'round'), mat=1)
    ellipsoid(k, V(0, -.252, 0), (.016, .012, .0135), mat=2)
    return k


def saya():
    k = Geo()
    pts = [V(-.022 * (i / 16) ** 1.6 - .002, .004 + .74 * i / 16, 0) for i in range(17)]
    tube(k, pts, [(.021 - .003 * i / 16, .0125) for i in range(17)], seg=12, hint=V(1, 0, 0), caps=('flat', 'round'))
    tube(k, [V(0, .015, 0), V(0, .045, 0)], [(.0225, .014)] * 2, seg=12, hint=V(1, 0, 0), caps=('flat', 'flat'))
    return k


def sword_frame(origin, ydir, xdir):
    y = nrm(ydir)
    x = nrm(xdir - y * xdir.dot(y))
    z = x.cross(y)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = origin
    return Mx


Msw = sword_frame(PEL + SAYA_M - SAYA_D * .012, SAYA_D, SAYA_E)
kg = katana()
kg.xform(Msw)
kat_ob = to_obj(kg, 'katana', [M['blade'], M['tsuka'], M['iron'], M['gold']])
sg = saya()
sg.xform(Msw)
saya_ob = to_obj(sg, 'saya', [M['saya']])

# ------------------------------------------------------------------ traços de tinta sobre as superfícies
bv_body, bv_gi, bv_hak, bv_hair = A.bvh_of(body), A.bvh_of(gi_ob), A.bvh_of(hak_ob), A.bvh_of(hair_ob)
st_body, st_gi, st_hak, st_hair = Geo(), Geo(), Geo(), Geo()
for s in (1, -1):
    stroke(st_body, bv_body, [V(.09, 1.463, .022 * s), V(.08, 1.472, .075 * s), V(.05, 1.478, .125 * s)], .0034)
    stroke(st_body, bv_body, [V(.035, 1.62, .05 * s), V(.065, 1.55, .034 * s), V(.08, 1.49, .016 * s)], .0026)
    GN = lambda p: V(p.x - torso_at(min(p.y, 1.46))[0], 0, p.z)
    stroke(st_gi, bv_gi, [gi_pt(1.36, 1.35 * s), gi_pt(1.25, 1.0 * s), gi_pt(1.15, .78 * s)], .0034, nfn=GN)
    stroke(st_gi, bv_gi, [gi_pt(1.31, 1.62 * s), gi_pt(1.2, 1.4 * s), gi_pt(1.13, 1.3 * s)], .0028, nfn=GN)
    for a0, a1 in ((.22, .26), (.62, .7), (1.05, 1.16), (1.5, 1.6)):
        stroke(st_gi, bv_gi, [gi_pt(1.205, a0 * s), gi_pt(1.135, a1 * s)], .0026, n=12, nfn=GN)
    stroke(st_gi, bv_gi, [gi_pt(1.4, .62 * s), gi_pt(1.33, .82 * s), gi_pt(1.27, .9 * s)], .0024, nfn=GN)
    for ph in (-.9, -.2, .55):
        pp = []
        for tt in (.06, .16, .26, .36):
            c = SR + DA * tt
            ref = V(0, .25, 1)
            o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
            pp.append(c + o_ * .14)
        stroke(st_gi, bv_gi, [mirror(p) if s < 0 else p for p in pp], .003)
    c = SR + DA * .02
    ref = V(0, 1, 0)
    ring = [c + Quaternion(DA, a) @ nrm(ref - DA * ref.dot(DA)) * .12 for a in (-1.2, -.4, .4, 1.2)]
    stroke(st_gi, bv_gi, [mirror(p) if s < 0 else p for p in ring], .0026)
for side in (1, -1):
    for a in (0, math.pi / 5, -math.pi / 5, 2 * math.pi / 5, -2 * math.pi / 5, 3 * math.pi / 5, math.pi):
        ctrl = [hak_pt(y, a, side) for y in (1.03, .9, .8, .68, .55, .42, .3, .18, .1)]
        HN = lambda p, side=side: V(p.x, 0, p.z - side * .125 * ss(1.0, .5, p.y))
        stroke(st_hak, bv_hak, ctrl, .0036, n=40, prof=lambda t: A.brush(t, .1, .45), nfn=HN, off=.0018)
    for y0, a0 in ((.62, .5), (.56, .1), (.66, -.3)):
        ctrl = [hak_pt(y0 + .03, a0 - .25, side), hak_pt(y0, a0, side), hak_pt(y0 - .04, a0 + .3, side)]
        stroke(st_hak, bv_hak, ctrl, .003, n=14, nfn=lambda p, side=side: V(p.x, 0, p.z - side * .14), off=.0035)
for pts_ in hstrokes:
    stroke(st_hair, bv_hair, [HEAD + p * HS for p in pts_], .0028, n=16)
SB = to_obj(st_body, 'ink_body', [INK], recalc=False)
SG = to_obj(st_gi, 'ink_gi', [INK], recalc=False)
SH = to_obj(st_hak, 'ink_hakama', [INK], recalc=False)
SHr = to_obj(st_hair, 'ink_hair', [INK, M['hairhi']], recalc=False)

# ------------------------------------------------------------------ sombras desenhadas
A.set_normals(hair_ob, lambda p: p - HAC)
A.set_normals(band_ob, lambda p: p - HAC)
A.smooth_normals(body, iters=30)
A.smooth_normals(gi_ob, iters=45)
A.smooth_normals(hak_ob, iters=60)
A.smooth_normals(hands_ob, iters=6)

# ------------------------------------------------------------------ contornos (casca invertida)
for ob, t in ((body, .005), (hands_ob, .003), (head_ob, .0048), (hair_ob, .0052), (band_ob, .003), (gi_ob, .0048),
              (hak_ob, .0055), (obi_ob, .0035), (kat_ob, .0022), (saya_ob, .003)):
    A.add_outline(ob, t * OLK)

# ------------------------------------------------------------------ armadura + pesos
TOP = HEAD + V(0, .15, 0)
defs = [('hips', None, PEL + V(0, -.06, 0), BASE, FWD), ('spine', 'hips', BASE, NECK, FWD), ('neck', 'spine', NECK, HEAD, FWD),
        ('head', 'neck', HEAD, TOP, FWD)]
for s, (sh_, el, wr, hd, hp, kn, an, to) in (('R', (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    defs += [('upperarm.' + s, 'spine', sh_, el, FWD), ('forearm.' + s, 'upperarm.' + s, el, wr, FWD),
             ('hand.' + s, 'forearm.' + s, wr, wr + (wr - el).normalized() * .09, FWD),
             ('thigh.' + s, 'hips', hp, kn, FWD), ('shin.' + s, 'thigh.' + s, kn, an, FWD), ('foot.' + s, 'shin.' + s, an, to, UP)]
rig = A.make_armature(defs)
BW = [('hips', PEL + V(0, -.08, 0), BASE, .15, 0), ('spine', BASE, NECK, .15, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .055, 0),
      ('head', HEAD, TOP, .1, 0)]
for s, sg_, pts in (('R', 1, (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', -1, (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    sh_, el, wr, hd, hp, kn, an, to = pts
    BW += [('upperarm.' + s, sh_, el, .06, sg_), ('forearm.' + s, el, wr, .048, sg_), ('hand.' + s, wr, hd + (hd - wr) * .6, .045, sg_),
           ('thigh.' + s, hp, kn, .09, sg_), ('shin.' + s, kn, an, .055, sg_), ('foot.' + s, an, to, .04, sg_)]
GI_R = {'upperarm.R': .13, 'upperarm.L': .13, 'forearm.R': .12, 'forearm.L': .12, 'spine': .17}
HK_R = {'hips': .26, 'thigh.R': .15, 'thigh.L': .15, 'shin.R': .17, 'shin.L': .17}
for ob in (body, hands_ob, obi_ob, SB):
    A.weigh(ob, rig, BW)
for ob in (gi_ob, SG):
    A.weigh(ob, rig, BW, rad=GI_R)
for ob in (hak_ob, SH):
    A.weigh(ob, rig, BW, top=3, power=3, rad=HK_R)
for ob in (head_ob, face_ob, hair_ob, band_ob, SHr):
    A.weigh(ob, rig, BW, rigid='head')
for ob in (kat_ob, saya_ob):
    A.weigh(ob, rig, BW, rigid='hips')

if GLB:
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(not (LITE and ob.name in ('katana', 'saya')))
    if LITE:
        face_ob.data.materials[0] = A.flat('face', '#ffffff')
    bpy.ops.export_scene.gltf(filepath=GLB, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_yup=True)
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = True

# ------------------------------------------------------------------ renders
if LITE:
    print('PRONTO (leve)')
    raise SystemExit(0)
sc = bpy.context.scene


def set_face(expr):
    p = face_png(expr)
    if p:
        img = [n for n in face_ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'][0]
        img.image = bpy.data.images.load(p)


A.camera(V(3.1, 1.05, 0), V(0, .93, 0), lens=48)
A.render(os.path.join(OUT, 'rest_front.png'))
A.camera(V(2.3, 1.15, 2.1), V(0, .93, 0), lens=48)
A.render(os.path.join(OUT, 'rest_34.png'))
A.camera(HEAD + V(.62, .02, .36), HEAD + V(0, -.02, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'rest_face.png'))

# --- pose: iai, pronto para sacar (mão direita no cabo, esquerda na saya)
set_face('focus')
sc.render.resolution_x, sc.render.resolution_y = 1100, 1400
pel = V(.02, .9, 0)
qC = Matrix.Rotation(math.radians(-12), 3, 'Y') @ Matrix.Rotation(math.radians(-10), 3, 'Z')
qP = Matrix.Rotation(math.radians(-12), 3, 'Y') @ Matrix.Rotation(math.radians(-4), 3, 'Z')
base = pel + qP @ V(0, .06, 0)
neck = base + qC @ V(0, .45, 0)
head = neck + qC @ V(.02, .17, 0)
sR = base + qC @ V(-.01, .405, .175)
sL = base + qC @ V(-.01, .405, -.175)
hipR = pel + qP @ V(0, -.06, .095)
hipL = pel + qP @ V(0, -.06, -.095)
kR, aR = A.ik2(hipR, V(.3, .075, .16), .44, .43, V(.9, .6, .2))
kL, aL = A.ik2(hipL, V(-.28, .075, -.17), .44, .43, V(.2, .5, -.4))
toeR = aR + V(.15, -.045, .02)
toeL = aL + nrm(V(.8, 0, -.55)) * .15 + V(0, -.045, 0)
sM = pel + qP @ SAYA_M
sD = nrm(qP @ SAYA_D)
eR, hR = A.ik2(sR, sM - sD * .075 + V(0, .01, 0), .29, .33, sR + V(.05, -.45, .45))
eL, hL = A.ik2(sL, sM + sD * .035 + V(0, -.012, -.01), .29, .33, sL + V(-.35, -.5, -.3))
wR = eR + nrm(hR - eR) * .265
wL = eL + nrm(hL - eL) * .265
J1 = {
    'hips': (pel + qP @ V(0, -.06, 0), base, qP @ FWD), 'spine': (base, neck, qC @ FWD), 'neck': (neck, head, None),
    'head': (head, head + qC @ V(0, .15, 0), nrm(V(1, -.1, .12))),
    'upperarm.R': (sR, eR, None), 'forearm.R': (eR, wR, None), 'hand.R': (wR, wR + nrm(wR - eR) * .09, None),
    'upperarm.L': (sL, eL, None), 'forearm.L': (eL, wL, None), 'hand.L': (wL, wL + nrm(wL - eL) * .09, None),
    'thigh.R': (hipR, kR, None), 'shin.R': (kR, aR, None), 'foot.R': (aR, toeR, UP),
    'thigh.L': (hipL, kL, None), 'shin.L': (kL, aL, None), 'foot.L': (aL, toeL, UP),
}
A.pose_bones(rig, J1)
A.camera(V(2.15, .58, 1.3), V(.05, .9, 0), lens=30)
A.render(os.path.join(OUT, 'iai_34.png'))

set_face('shout')
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
pel = V(.05, .86, .02)
qC = Matrix.Rotation(math.radians(28), 3, 'Y') @ Matrix.Rotation(math.radians(-14), 3, 'Z')
qP = Matrix.Rotation(math.radians(12), 3, 'Y') @ Matrix.Rotation(math.radians(-6), 3, 'Z')
base = pel + qP @ V(0, .06, 0)
neck = base + qC @ V(0, .45, 0)
head = neck + qC @ V(.02, .17, 0)
sR = base + qC @ V(-.01, .405, .175)
sL = base + qC @ V(-.01, .405, -.175)
hipR = pel + qP @ V(0, -.06, .095)
hipL = pel + qP @ V(0, -.06, -.095)
kR, aR = A.ik2(hipR, V(.52, .075, .2), .44, .43, V(1.2, .6, .25))
kL, aL = A.ik2(hipL, V(-.42, .075, -.24), .44, .43, V(.1, .4, -.4))
toeR = aR + V(.15, -.045, .03)
toeL = aL + nrm(V(.7, 0, -.7)) * .15 + V(0, -.045, 0)
D = nrm(V(.62, .06, .78))
eR, hR = A.ik2(sR, sR + nrm(V(.75, -.08, .62)) * .6, .29, .33, sR + V(-.1, -.5, .2))
sM = pel + qP @ SAYA_M
sD = nrm(qP @ SAYA_D)
eL, hL = A.ik2(sL, sM + sD * .03, .29, .33, sL + V(-.4, -.4, -.3))
wR = eR + nrm(hR - eR) * .265
wL = eL + nrm(hL - eL) * .265
J2 = {
    'hips': (pel + qP @ V(0, -.06, 0), base, qP @ FWD), 'spine': (base, neck, qC @ FWD), 'neck': (neck, head, None),
    'head': (head, head + qC @ V(0, .15, 0), nrm(V(.75, -.05, .6))),
    'upperarm.R': (sR, eR, None), 'forearm.R': (eR, wR, None), 'hand.R': (wR, wR + nrm(wR - eR) * .09, None),
    'upperarm.L': (sL, eL, None), 'forearm.L': (eL, wL, None), 'hand.L': (wL, wL + nrm(wL - eL) * .09, None),
    'thigh.R': (hipR, kR, None), 'shin.R': (kR, aR, None), 'foot.R': (aR, toeR, UP),
    'thigh.L': (hipL, kL, None), 'shin.L': (kL, aL, None), 'foot.L': (aL, toeL, UP),
}
A.pose_bones(rig, J2)
kat_ob.modifiers.remove(kat_ob.modifiers['arm'])
kat_ob.parent = None
E = nrm(V(-D.z, -.35, D.x))
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
to_b = lambda Ms: C @ Ms @ C.inverted()
kat_ob.matrix_world = to_b(sword_frame(hR + D * .055, D, E)) @ to_b(Msw).inverted()
A.camera(V(2.5, .8, -1.15), V(.22, .95, .25), lens=34)
A.render(os.path.join(OUT, 'nuki_34.png'))
A.camera(head + V(.5, -.02, .42), head + V(0, -.015, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'nuki_face.png'))
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(2.5, .8, -1.15), V(.22, .95, .25), lens=34)
A.render(os.path.join(OUT, 'nuki_ink.png'))
print('PRONTO')
