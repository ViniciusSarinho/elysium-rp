"""Personagem da escola Shiokaze-ryū (iaidō): gi branco, hakama escuro, obi e hachimaki vermelhos, cabelo selvagem.

uso: blender -b --factory-startup -P build_shiokaze.py -- <pasta_saida> <decal.png> [glb]
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix, Quaternion
import anime_lib as A
from anime_lib import V, nrm, Geo, tube, ellipsoid, to_obj

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.abspath('.')
DECAL = argv[1] if len(argv) > 1 else None
GLB = argv[2] if len(argv) > 2 else None
os.makedirs(OUT, exist_ok=True)

A.reset()
A.setup_scene()

# ------------------------------------------------------------------ cores
M = {
    'skin': A.toon('skin', '#f4d4b8', '#d9a28f', .4),
    'gi': A.toon('gi', '#f5f2ea', '#b7bccd', .4),
    'hak': A.toon('hak', '#232838', '#121521', .4, hi='#3a4160', hi_thr=.97),
    'red': A.toon('red', '#c4262c', '#7a1622', .4),
    'hair': A.toon('hair', '#221f2b', '#0d0c12', .4, hi='#56608a', hi_thr=.975),
    'tabi': A.toon('tabi', '#f2f0ea', '#b4b8c8', .4),
    'blade': A.toon('blade', '#eef2f6', '#98a3b6', .45, hi='#ffffff', hi_thr=.85),
    'tsuka': A.toon('tsuka', '#22305a', '#121a33', .4),
    'iron': A.toon('iron', '#3a3a42', '#1b1b20', .4),
    'gold': A.toon('gold', '#d6aa4e', '#8a6424', .4),
    'saya': A.toon('saya', '#16151a', '#0a0a0d', .4, hi='#3d3b48', hi_thr=.9),
}

# ------------------------------------------------------------------ esqueleto de repouso (pose A), coordenadas do site
PEL = V(0, 1.0, 0)
BASE = PEL + V(0, .06, 0)
NECK = BASE + V(0, .45, 0)
HEAD = NECK + V(.02, .17, 0)
SR = BASE + V(-.01, .405, .175)
DA = nrm(V(0, -.85, .53))  # braço direito para baixo e para fora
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
FWD = V(1, 0, 0)
UP = V(0, 1, 0)

# ------------------------------------------------------------------ corpo (uma malha só, unida por remesh)
g = Geo()
torso = [  # (y, x do centro, profundidade, largura)
    (.80, 0, .07, .11), (.85, 0, .10, .15), (.92, 0, .11, .165), (.99, 0, .10, .148), (1.06, .005, .093, .13),
    (1.14, .01, .098, .135), (1.22, .012, .108, .15), (1.30, .014, .116, .16), (1.37, .01, .112, .163),
    (1.43, 0, .096, .152), (1.48, -.005, .07, .10), (1.51, -.006, .05, .062)]
tube(g, [V(x, y, 0) for y, x, _, _ in torso], [(d, w) for _, _, d, w in torso], seg=28, hint=FWD)
for s in (1, -1):
    ellipsoid(g, V(.07, 1.32, .06 * s), (.045, .05, .066))  # peitoral
    ellipsoid(g, V(-.055, .9, .07 * s), (.07, .085, .08))  # glúteo
    ellipsoid(g, V(-.012, 1.455, .085 * s), (.05, .04, .085))  # trapézio
sh = Geo()
ellipsoid(sh, SR + V(0, -.03, 0), (.06, .068, .06))  # deltoide
tube(sh, [SR + DA * (k / 5 * .29) for k in range(6)], [.052, .056, .054, .049, .044, .041], seg=18)
tube(sh, [ER + DA * (k / 5 * .265) for k in range(6)], [.042, .047, .045, .039, .033, .028], seg=18)
tube(sh, [HIPR + V(0, .03, 0) + DL * (k / 5 * .47) for k in range(6)], [.088, .09, .083, .073, .062, .054], seg=20)
tube(sh, [KR + DL * (k / 6 * .43) for k in range(7)], [.052, .058, .055, .047, .039, .034, .033], seg=18)
foot = [AR + V(-.045, -.025, 0), AR + V(.01, -.04, 0), AR + V(.08, -.05, .005), AR + V(.15, -.055, .01)]
tube(sh, foot, [(.036, .036), (.034, .043), (.026, .041), (.018, .032)], seg=16, hint=UP)
g.extend(sh)
g.extend(sh.mirror_z())
tube(g, [NECK + V(0, -.04, 0), NECK + V(.008, .06, 0), HEAD + V(-.005, -.04, 0)], [.05, .046, .044], seg=18)
body = to_obj(g, 'body', [M['skin'], M['tabi']])
A.remesh(body, voxel=.0045, smooth_iter=8, smooth_fac=.6, target=26000)
# meia tabi: tudo abaixo do tornozelo
import bmesh
bm = bmesh.new()
bm.from_mesh(body.data)
gone = [f for f in bm.faces if .14 < A.S(f.calc_center_median()).y < 1.03 and abs(A.S(f.calc_center_median()).z) < .27]
bmesh.ops.delete(bm, geom=gone, context='FACES')
bm.to_mesh(body.data)
bm.free()
for p in body.data.polygons:
    c = A.S(p.center)
    p.material_index = 1 if c.y < .11 else 0

# ------------------------------------------------------------------ mãos (dedos meio fechados)
def hand_geo():
    h = Geo()
    ellipsoid(h, V(0, .045, 0), (.017, .046, .039), seg=18, rings=12)
    for z, ls, r in ((.026, (.03, .022, .02), .0088), (.009, (.033, .024, .021), .0092),
                     (-.008, (.031, .022, .02), .0088), (-.024, (.025, .018, .017), .0078)):
        p = V(-.002, .083, z)
        d = V(0, 1, 0)
        pts = [p - d * .01, p]
        for L, ang in zip(ls, (38, 55, 42)):
            q = Quaternion((0, 0, 1), math.radians(ang))
            d = q @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts, [r] + [r] * (len(pts) - 2) + [r * .85], seg=10)
    tp = [V(-.004, .018, .026), V(-.012, .045, .045), V(-.022, .07, .05), V(-.032, .088, .04)]
    tube(h, tp, [.012, .0115, .0105, .009], seg=10)
    return h


def place_hand(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


hr = place_hand(hand_geo(), WR, DA, FWD)
hands = Geo()
hands.extend(hr)
hands.extend(hr.mirror_z())
hands_ob = to_obj(hands, 'hands', [M['skin']])

# ------------------------------------------------------------------ cabeça: mesma forma da headGeo do site, mais resolução
def head_shape(p, fem=False):
    x, y, z = p.x, p.y, p.z
    u = y / .1
    if u < 0:
        k = -u
        z *= (1 - .5 * k ** 1.5) if fem else (1 - .08 * k / .5 if k < .5 else .92 - .55 * ((k - .5) / .5) ** 1.15)
        x *= 1 - .2 * k
        if x > 0:
            x += .022 * k * k
        y *= 1.08 if fem else 1.14
    else:
        y *= 1.06
        z *= .94
    if x < 0:
        x *= 1.06
    return V(x * 1.02, y, z * .95)


hg = Geo()
o = ellipsoid(hg, V(0, 0, 0), (.1, .1, .1), seg=56, rings=40)
for i in range(o, len(hg.v)):
    p = head_shape(hg.v[i])
    # narizinho: só um relevo para o perfil
    n = math.exp(-((p.y + .028) / .018) ** 2 - (p.z / .012) ** 2)
    if p.x > 0:
        p.x += .007 * n
    hg.v[i] = p
for s in (1, -1):
    ellipsoid(hg, V(-.012, -.012, .088 * s), (.011, .025, .01), seg=12, rings=8)
hg.xform(Matrix.Translation(HEAD))
head_ob = to_obj(hg, 'head', [M['skin']])

# decalque do rosto: casca fina na frente da cabeça com projeção plana (igual ao shader do site)
dg = Geo()
seg, rings = 56, 40
verts = []
for j in range(1, rings):
    th = math.pi * j / rings
    for k in range(seg):
        a = math.tau * k / seg
        p = head_shape(V(math.sin(th) * math.cos(a) * .1, math.cos(th) * .1, math.sin(th) * math.sin(a) * .1))
        verts.append(p)
faces = []
for j in range(rings - 2):
    for k in range(seg):
        k1 = (k + 1) % seg
        q = (j * seg + k, j * seg + k1, (j + 1) * seg + k1, (j + 1) * seg + k)
        if all(verts[i].x > .02 and -.125 < verts[i].y < .1 for i in q):
            faces.append(q)
used = sorted({i for f in faces for i in f})
remap = {i: n for n, i in enumerate(used)}
dverts = [verts[i] + nrm(verts[i]) * .0009 for i in used]
dfaces = [tuple(remap[i] for i in f) for f in faces]
uvs = [((.1 - p.z) / .2, (p.y + .11) / .2) for p in [verts[i] for i in used]]
dg.add(dverts, dfaces)
dg.xform(Matrix.Translation(HEAD))
face_ob = to_obj(dg, 'face', [A.decal_mat('face', DECAL)] if DECAL else [M['skin']])
uvl = face_ob.data.uv_layers.new(name='uv')
# depois do remove_doubles a ordem é mantida; o laço usa o índice do vértice
for poly in face_ob.data.polygons:
    for li in poly.loop_indices:
        vi = face_ob.data.loops[li].vertex_index
        uvl.data[li].uv = uvs[vi]

# ------------------------------------------------------------------ cabelo "selvagem" (mesma receita do site, com mechas de verdade)
class LCG:
    def __init__(self, seed):
        self.s = seed * 7919 + 13

    def __call__(self):
        self.s = self.s * 16807 % 2147483647
        return self.s / 2147483647

    def rr(self, a, b):
        return a + (b - a) * self()


def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.02, math.sin(e) * rad * 1.08 + .012, math.cos(e) * math.sin(a) * rad * .96)


hair = Geo()
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.114 * 1.05, .114 * 1.08, .114 * .99), seg=36, rings=24)
# só a calota de cima (60% da esfera), inclinada para trás
keep = Geo()
cv = cap.v
for f in cap.f:
    if all((cv[i].y / (.114 * 1.08)) > math.cos(math.pi * .62) for i in f):
        keep.f.append(f)
keep.v = cv
keep.m = [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.012, .012, 0)) @ Matrix.Rotation(.5, 4, 'Z'))
hair.extend(keep)


def clump(az, el, d, L, r, bend, bd, flat=(.62, 1.28)):
    p0 = at(az, el)
    y = nrm(d)
    bd = Vector(bd)
    x = bd - y * bd.dot(y)
    x = nrm(x) if x.length > 1e-5 else nrm(V(1, 0, 0) - y * y.x)
    pts, rs = [], []
    n = 9
    for i in range(n + 1):
        t = i / n
        pts.append(p0 - y * .012 + y * (L * t) + x * (bend * L * t * t))
        w = r * (1 - t) ** .8 * (1 + .25 * math.sin(math.pi * t)) + .0004
        rs.append((w * flat[0], w * flat[1]))
    tube(hair, pts, rs, seg=8, hint=list(x for _ in pts), caps=('flat', 'flat'))


R = LCG(1)
i = 0
while i < 22:
    az = R.rr(-170, 170)
    if abs(az) < 38:
        continue
    el = R.rr(0, 78)
    n = nrm(at(az, el))
    clump(az, el, n + V(-.9, .15, 0), R.rr(.15, .24), R.rr(.032, .044), R.rr(-.4, .1), V(0, 1, 0))
    i += 1
for k in range(6):  # franja
    az = -38 + k * 76 / 5 + R.rr(-3, 3)
    mid = 1 - abs(az) / 38
    clump(az, R.rr(44, 56), V(.62 + R.rr(0, .2), -1, az * .009), .11 * R.rr(.8, 1.05) * (1 - mid * .3), .024, .3, V(1, 0, 0))
for s in (-1, 1):  # mechas laterais
    clump(84 * s, R.rr(5, 15), V(.15, -1, s * .25), .1, .026, .2, V(1, 0, 0))
    clump(70 * s, R.rr(15, 25), V(.3, -1, s * .2), .085, .022, .25, V(1, 0, 0))
clump(180, 10, V(-.45, -1, 0), .3, .05, .25, V(-1, 0, 0))  # rabo de cavalo solto
clump(165, 25, V(-.6, -.8, .2), .22, .04, .2, V(-1, 0, 0))
clump(195, 25, V(-.6, -.8, -.2), .22, .04, .2, V(-1, 0, 0))
hair.xform(Matrix.Translation(HEAD))
hair_ob = to_obj(hair, 'hair', [M['hair']])

# hachimaki (faixa) + pontas
band = Geo()
pts = []
for k in range(48):
    a = math.tau * k / 48
    p = V(math.cos(a) * .116 * 1.04, 0, math.sin(a) * .116 * .97)
    p = Matrix.Rotation(.24, 3, 'Z') @ p + V(-.004, .045, 0)
    pts.append(p)
tube(band, pts, [(.0125, .005)] * len(pts), seg=8, hint=V(0, 1, 0), closed=True)
knot = V(-.128, .012, 0)
ellipsoid(band, knot, (.016, .02, .022), seg=12, rings=8)
for s in (1, -1):
    tp = [knot + V(-.01 * t * 10, -.24 * t, s * (.02 + .06 * t)) + V(-.03 * math.sin(t * 5), 0, 0) for t in [k / 7 for k in range(8)]]
    tube(band, tp, [(.003, .022 - .006 * k / 7) for k in range(8)], seg=6, hint=V(1, 0, 0), caps=('flat', 'flat'))
band.xform(Matrix.Translation(HEAD))
band_ob = to_obj(band, 'hachimaki', [M['red']])

# ------------------------------------------------------------------ gi (quimono): tronco com gola em V + mangas largas
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys = sorted(TOR)
    for a, b in zip(ys, ys[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys[-1]]


gi = Geo()
ys = [.98 + k * .025 for k in range(21)]  # até 1.48
NA = 44
y_cross, y_top = 1.21, 1.48


def th0(y):
    return 0 if y < y_cross else .62 * ((y - y_cross) / (y_top - y_cross)) ** .7


ringsv = []
for y in ys:
    x0, d, w = torso_at(min(y, 1.46))
    m = .03 if y < 1.2 else .022
    d, w = d + m, w + m
    if y > 1.44:  # fecha em volta do pescoço
        t = (y - 1.44) / .04
        d, w = d + (.075 - d) * t, w + (.085 - w) * t
    t0 = th0(y)
    ring = []
    for k in range(NA + 1):
        a = t0 + (math.tau - 2 * t0) * k / NA
        ring.append(V(x0 + math.cos(a) * d, y, math.sin(a) * w))
    ringsv.append(ring)
vv = [p for r in ringsv for p in r]
ff = []
for j in range(len(ys) - 1):
    for k in range(NA):
        a, b = j * (NA + 1) + k, (j + 1) * (NA + 1) + k
        ff.append((a, a + 1, b + 1, b))
gi.add(vv, ff)
# gola: faixa ao longo das bordas do V e por trás do pescoço
col = []
for y in ys:
    if y >= y_cross - .03:
        j = ys.index(y)
        col.append((ringsv[j][0], y))
path = [p for p, _ in col]
back = []
jt = len(ys) - 1
for k in range(1, NA):
    back.append(ringsv[jt][k])
path = path + back + [p for p, _ in reversed([(ringsv[ys.index(y)][NA], y) for _, y in col])]
hints = []
for p in path:
    x0, _, _ = torso_at(min(p.y, 1.46))
    hints.append(nrm(V(p.x - x0, 0, p.z)))
path = [p + h * .006 for p, h in zip(path, hints)]
tube(gi, path, [(.006, .021)] * len(path), seg=8, hint=hints, caps=('flat', 'flat'), mat=0)
# mangas: do alto do ombro até depois do cotovelo, abertas na ponta
for s in (1, -1):
    sv = Geo()
    st = SR + V(-.005, .045, -.07)
    pts = [st, SR + DA * .02, SR + DA * .12, SR + DA * .22, ER + DA * .03, ER + DA * .09]
    rs = [(.06, .055), (.075, .068), (.09, .08), (.105, .09), (.118, .1), (.125, .105)]
    tube(sv, pts, rs, seg=22, hint=FWD, caps=('round', None), open_ends=False)
    if s < 0:
        sv = sv.mirror_z()
    gi.extend(sv)
gi_ob = to_obj(gi, 'gi', [M['gi']])
A.solidify(gi_ob, .005)

# ------------------------------------------------------------------ hakama (pregas) + obi
hk = Geo()
NS = 56


def ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# cada perna começa como meia cintura (forma de D, lado de dentro reto no meio) e vira um tubo largo embaixo
leg = Geo()
lys = [1.085, 1.04, .98, .9, .8, .68, .55, .42, .3, .18, .07]
rv = []
for y in lys:
    t = ss(1.0, .5, y)  # 0 em cima (D), 1 embaixo (elipse)
    dT, wT = .15 + .012 * (1.085 - y) / .085, .19
    dB, wB = .158 + .05 * ss(.9, .07, y), .118 + .045 * ss(.9, .07, y)
    cz = .135 + .02 * ss(.7, .07, y)
    ring = []
    for k in range(NS):
        a = math.tau * k / NS
        ca, sa = math.cos(a), math.sin(a)
        top = V(.005 + ca * dT, y, wT * sa if sa > 0 else .012 * sa)
        pleat = 1 + .05 * max(0.0, ca) * math.sin(4 * a) ** 2 * t
        bot = V(ca * dB * pleat, y, cz + sa * wB * pleat)
        ring.append(top.lerp(bot, t))
    rv.append(ring)
vv = [p for r in rv for p in r]
ff = []
for j in range(len(lys) - 1):
    for k in range(NS):
        k1 = (k + 1) % NS
        a0, b0 = j * NS, (j + 1) * NS
        ff.append((a0 + k, a0 + k1, b0 + k1, b0 + k))
leg.add(vv, ff)
hk.extend(leg)
hk.extend(leg.mirror_z())
hak_ob = to_obj(hk, 'hakama', [M['hak']])
A.solidify(hak_ob, .006)

obi = Geo()
pts = []
for k in range(56):
    a = math.tau * k / 56
    _, d, w = torso_at(1.1)
    pts.append(V(.006 + math.cos(a) * (d + .045), 1.105, math.sin(a) * (w + .045)))
tube(obi, pts, [(.026, .009)] * len(pts), seg=8, hint=UP, closed=True)
ellipsoid(obi, V(.125, 1.1, .1), (.02, .03, .035))
ellipsoid(obi, V(.14, 1.07, .11), (.012, .05, .02), rot=Matrix.Rotation(.4, 4, 'X'))
obi_ob = to_obj(obi, 'obi', [M['red']])

# ------------------------------------------------------------------ katana + saya (na cintura, lado esquerdo)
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
        x = -.022 * t ** 1.6
        w = .0155 - .004 * t
        if t > .93:
            w *= max(.08, (1 - t) / .07)
        pts.append(V(x + (w * .5 if t > .93 else 0), y, 0))
        rs.append((w, .0034 * (1 - .4 * t)))
    tube(k, pts, rs, seg=8, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)  # lâmina
    tube(k, [V(0, .002, 0), V(0, .032, 0)], [(.0175, .0065), (.0165, .006)], seg=8, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=3)  # habaki
    tube(k, [V(0, -.004, 0), V(0, .003, 0)], [(.043, .039), (.043, .039)], seg=24, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=2)  # tsuba
    tp = [V(0, -.006 - .245 * t, 0) for t in [j / 8 for j in range(9)]]
    tube(k, tp, [(.0155 - .0015 * math.sin(math.pi * j / 8), .0125 - .001 * math.sin(math.pi * j / 8)) for j in range(9)], seg=12, hint=V(1, 0, 0), caps=('flat', 'round'), mat=1)
    ellipsoid(k, V(0, -.252, 0), (.016, .012, .0135), mat=2)
    return k


def saya():
    k = Geo()
    n = 16
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        y = .004 + .74 * t
        pts.append(V(-.022 * t ** 1.6 - .002, y, 0))
        rs.append((.021 - .003 * t, .0125))
    tube(k, pts, rs, seg=12, hint=V(1, 0, 0), caps=('flat', 'round'))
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

# ------------------------------------------------------------------ contornos (casca invertida) para o render de prévia
OL = {}
for ob, t in ((body, .0045), (hands_ob, .0025), (head_ob, .004), (hair_ob, .0035), (band_ob, .0025), (gi_ob, .004),
              (hak_ob, .0045), (obi_ob, .003), (kat_ob, .002), (saya_ob, .003)):
    OL[ob.name] = A.add_outline(ob, t)

# ------------------------------------------------------------------ armadura + pesos
TOP = HEAD + V(0, .15, 0)
defs = [
    ('hips', None, PEL + V(0, -.06, 0), BASE, FWD),
    ('spine', 'hips', BASE, NECK, FWD),
    ('neck', 'spine', NECK, HEAD, FWD),
    ('head', 'neck', HEAD, TOP, FWD),
]
for s, (sh_, el, wr, hd, hp, kn, an, to) in (('R', (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    defs += [
        ('upperarm.' + s, 'spine', sh_, el, FWD),
        ('forearm.' + s, 'upperarm.' + s, el, wr, FWD),
        ('hand.' + s, 'forearm.' + s, wr, wr + (wr - el).normalized() * .09, FWD),
        ('thigh.' + s, 'hips', hp, kn, FWD),
        ('shin.' + s, 'thigh.' + s, kn, an, FWD),
        ('foot.' + s, 'shin.' + s, an, to, UP),
    ]
rig = A.make_armature(defs)
BW = [('hips', PEL + V(0, -.08, 0), BASE, .15, 0), ('spine', BASE, NECK, .15, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .05, 0),
      ('head', HEAD, TOP, .1, 0)]
for s, sg_, pts in (('R', 1, (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', -1, (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    sh_, el, wr, hd, hp, kn, an, to = pts
    BW += [('upperarm.' + s, sh_, el, .055, sg_), ('forearm.' + s, el, wr, .045, sg_), ('hand.' + s, wr, hd + (hd - wr) * .6, .04, sg_),
           ('thigh.' + s, hp, kn, .09, sg_), ('shin.' + s, kn, an, .055, sg_), ('foot.' + s, an, to, .04, sg_)]
for ob in (body, hands_ob, obi_ob):
    A.weigh(ob, rig, BW)
A.weigh(gi_ob, rig, BW, rad={'upperarm.R': .13, 'upperarm.L': .13, 'forearm.R': .12, 'forearm.L': .12, 'spine': .17})
A.weigh(hak_ob, rig, BW, top=3, power=3, rad={'hips': .26, 'thigh.R': .15, 'thigh.L': .15, 'shin.R': .17, 'shin.L': .17})
for ob in (head_ob, face_ob, hair_ob, band_ob):
    A.weigh(ob, rig, BW, rigid='head')
for ob in (kat_ob, saya_ob):
    A.weigh(ob, rig, BW, rigid='hips')

if GLB:  # exporta em repouso, sem as cascas de contorno (o site desenha o próprio traço)
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = False
            ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=GLB, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_yup=True, export_materials='EXPORT')
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = True
            ob.modifiers['outline'].show_render = True

# ------------------------------------------------------------------ renders
sc = bpy.context.scene
try:
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    sc.render.line_thickness = 1.1
    vl = sc.view_layers[0]
    ls = vl.freestyle_settings.linesets[0] if vl.freestyle_settings.linesets else vl.freestyle_settings.linesets.new('ls')
    ls.select_by_visibility = True
    ls.select_silhouette = False
    ls.select_border = False
    ls.select_crease = True
    vl.freestyle_settings.crease_angle = math.radians(120)
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new('ink')
    ls.linestyle.color = (.08, .07, .1)
    ls.linestyle.thickness = 1.2
except Exception as e:
    print('freestyle off', e)

A.camera(V(3.1, 1.05, 0), V(0, .93, 0), lens=48)
A.render(os.path.join(OUT, 'rest_front.png'))
A.camera(V(2.3, 1.15, 2.1), V(0, .93, 0), lens=48)
A.render(os.path.join(OUT, 'rest_34.png'))

# --- pose: iai, pronto para sacar (mão direita no cabo, esquerda na saya)
pel = V(.02, .9, 0)
lean = Matrix.Rotation(math.radians(-10), 3, 'Z')  # inclina o tronco para a frente
yaw = Matrix.Rotation(math.radians(-12), 3, 'Y')
qC = yaw @ lean
qP = yaw @ Matrix.Rotation(math.radians(-4), 3, 'Z')
base = pel + qP @ V(0, .06, 0)
neck = base + qC @ V(0, .45, 0)
head = neck + qC @ V(.02, .17, 0)
sR = base + qC @ V(-.01, .405, .175)
sL = base + qC @ V(-.01, .405, -.175)
hipR = pel + qP @ V(0, -.06, .095)
hipL = pel + qP @ V(0, -.06, -.095)
aR = V(.3, .075, .16)
aL = V(-.28, .075, -.17)
kR, aR = A.ik2(hipR, aR, .44, .43, aR + V(.6, .5, .08))
kL, aL = A.ik2(hipL, aL, .44, .43, aL + V(.5, .5, -.25))
toeR = aR + V(.15, -.045, .02)
toeL = aL + nrm(V(.8, 0, -.55)) * .15 + V(0, -.045, 0)
sM = pel + qP @ SAYA_M
sD = nrm(qP @ SAYA_D)
gripR = sM - sD * .075 + V(0, .01, 0)
gripL = sM + sD * .035 + V(0, -.012, -.01)
eR, hR = A.ik2(sR, gripR, .29, .33, sR + V(.05, -.45, .45))
eL, hL = A.ik2(sL, gripL, .29, .33, sL + V(-.35, -.5, -.3))
wR = eR + nrm(hR - eR) * .265
wL = eL + nrm(hL - eL) * .265
lookd = nrm(V(1, -.08, .05))
J = {
    'hips': (pel + qP @ V(0, -.06, 0), base, qP @ FWD),
    'spine': (base, neck, qC @ FWD),
    'neck': (neck, head, None),
    'head': (head, head + qC @ V(0, .15, 0), lookd),
    'upperarm.R': (sR, eR, None), 'forearm.R': (eR, wR, None), 'hand.R': (wR, wR + nrm(wR - eR) * .09, None),
    'upperarm.L': (sL, eL, None), 'forearm.L': (eL, wL, None), 'hand.L': (wL, wL + nrm(wL - eL) * .09, None),
    'thigh.R': (hipR, kR, None), 'shin.R': (kR, aR, None), 'foot.R': (aR, toeR, UP),
    'thigh.L': (hipL, kL, None), 'shin.L': (kL, aL, None), 'foot.L': (aL, toeL, UP),
}
A.pose_bones(rig, J)
A.camera(V(2.2, .95, 1.85), V(0, .86, 0), lens=46)
A.render(os.path.join(OUT, 'iai_34.png'))
A.camera(head + V(.55, .02, .3), head + V(0, -.015, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'iai_face.png'))

# --- pose 2: fim do nukitsuke — avanço longo, braço direito estendido, espada na horizontal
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
hR_t = sR + nrm(V(.75, -.08, .62)) * .6
eR, hR = A.ik2(sR, hR_t, .29, .33, sR + V(-.1, -.5, .2))
sM = pel + qP @ SAYA_M
sD = nrm(qP @ SAYA_D)
eL, hL = A.ik2(sL, sM + sD * .03, .29, .33, sL + V(-.4, -.4, -.3))
wR = eR + nrm(hR - eR) * .265
wL = eL + nrm(hL - eL) * .265
J2 = {
    'hips': (pel + qP @ V(0, -.06, 0), base, qP @ FWD),
    'spine': (base, neck, qC @ FWD),
    'neck': (neck, head, None),
    'head': (head, head + qC @ V(0, .15, 0), nrm(V(.75, -.05, .6))),
    'upperarm.R': (sR, eR, None), 'forearm.R': (eR, wR, None), 'hand.R': (wR, wR + nrm(wR - eR) * .09, None),
    'upperarm.L': (sL, eL, None), 'forearm.L': (eL, wL, None), 'hand.L': (wL, wL + nrm(wL - eL) * .09, None),
    'thigh.R': (hipR, kR, None), 'shin.R': (kR, aR, None), 'foot.R': (aR, toeR, UP),
    'thigh.L': (hipL, kL, None), 'shin.L': (kL, aL, None), 'foot.L': (aL, toeL, UP),
}
A.pose_bones(rig, J2)
# a katana sai da saya e vai para a mão (objeto solto do esqueleto)
kat_ob.modifiers.remove(kat_ob.modifiers['arm'])
kat_ob.parent = None
E = nrm(V(-D.z, -.35, D.x))
Mg = sword_frame(hR + D * .055, D, E)
kat_ob.matrix_world = A_conv = (lambda Ms: Ms)(Matrix())
# malha está em coordenadas do Blender na pose de repouso: leva o quadro da espada (Msw) ao da mão (Mg)
def to_b(Ms):
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    return C @ Ms @ C.inverted()
kat_ob.matrix_world = to_b(Mg) @ to_b(Msw).inverted()
if DECAL:
    alt = DECAL.replace('e0m0', 'e2m5')
    if os.path.exists(alt):
        img = [n for n in face_ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'][0]
        img.image = bpy.data.images.load(alt)
A.camera(V(2.5, .8, -1.15), V(.25, .92, .25), lens=30)
A.render(os.path.join(OUT, 'nuki_34.png'))
A.camera(head + V(.5, -.02, .42), head + V(0, -.01, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'nuki_face.png'))
# versão das páginas do mangá
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(2.5, .8, -1.15), V(.25, .92, .25), lens=30)
A.render(os.path.join(OUT, 'nuki_ink.png'))
print('PRONTO')
