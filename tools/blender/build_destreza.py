"""Diestro do Círculo da Destreza no traço de anime de ação.

Desenho original: gibão escuro abotoado com abas curtas na cintura e debruns ocre (a cor da escola), rufo branco
de pregas, capa curta jogada sobre o ombro esquerdo (forro ocre) presa por um cordão, chapéu de aba larga com a
aba esquerda erguida e uma pluma, cavanhaque, calções bufantes até o joelho e botas altas de cano dobrado.
Mesmo esqueleto do site (16 ossos); chapéu, cabelo e barba vão presos à cabeça e o rufo ao pescoço.

uso: blender -b --factory-startup -P build_destreza.py -- <pasta_saida> <pasta_rostos> [arquivo.glb]
     SHIO_LITE=1 gera a versão leve para o site (menos polígonos, sem a espada, sem renders)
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
LITE = os.environ.get('SHIO_LITE') == '1'
Q = (lambda hi, lo: lo if LITE else hi)
os.makedirs(OUT, exist_ok=True)


def face_png(expr):
    p = os.path.join(FACES, f'face_destreza_{expr}.png') if FACES else None
    return p if p and os.path.exists(p) else None


A.reset()
A.setup_scene()

M = {
    'skin': A.toon('skin', '#f1cfb4', '#d9a48c', .36),
    'dub': A.toon('dub', '#36313f', '#1b1822', .4, hi='#6a6080', hi_thr=.95),
    'gold': A.toon('gold', '#d0a440', '#8d6418', .4, hi='#fff0b8', hi_thr=.93),
    'ruff': A.toon('ruff', '#f8f6f0', '#c4c4d2', .38),
    'breech': A.toon('breech', '#7d6b58', '#4b3f33', .4),
    'boot': A.toon('boot', '#2e2523', '#130e0d', .4, hi='#6d5a52', hi_thr=.95),
    'glove': A.toon('glove', '#7a5233', '#432a17', .4),
    'hat': A.toon('hat', '#2a2631', '#121016', .4, hi='#5c5468', hi_thr=.96),
    'plume': A.toon('plume', '#f6f1e4', '#cbb88a', .38),
    'cape': A.toon('cape', '#3b2c33', '#1c1318', .4, hi='#6e5560', hi_thr=.96),
    'lining': A.toon('lining', '#c08f2c', '#7c5914', .4),
    'hair': A.toon('hair', '#3d2c24', '#1c120e', .4, hi='#86634c', hi_thr=.94),
    'blade': A.toon('blade', '#eef2f6', '#9ba6ba', .45, hi='#ffffff', hi_thr=.9),
    'iron': A.toon('iron', '#c9ccd6', '#7c8091', .4, hi='#ffffff', hi_thr=.95),
    'grip': A.toon('grip', '#3a2a2e', '#1c1417', .38),
    'skin_sh': A.flat('skin_sh', '#d9a48c'),
    'ink': A.flat('ink', '#1a141d'),
    'hairln': A.flat('hairln', '#8a6a52'),
}
INK = M['ink']

# ------------------------------------------------------------------ esqueleto de repouso (pose A) — idêntico ao do site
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
HS = 1.12
OLK = 1.45
HM = lambda: Matrix.Translation(HEAD) @ Matrix.Scale(HS, 4)


def ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ corpo: só o pescoço aparece (o resto fica sob gibão, calção e botas)
torso = [(.80, 0, .07, .11), (.85, 0, .10, .148), (.92, 0, .108, .16), (.99, 0, .098, .14), (1.06, .006, .092, .124),
         (1.14, .012, .1, .132), (1.22, .016, .112, .152), (1.30, .02, .122, .172), (1.37, .014, .118, .178),
         (1.43, 0, .1, .168), (1.48, -.006, .074, .11), (1.51, -.008, .058, .07)]
g = Geo()
tube(g, [NECK + V(-.004, -.05, 0), NECK + V(.006, .06, 0), HEAD + V(-.008, -.045, 0)], [.05, .045, .043], seg=20)
body = to_obj(g, 'body', [M['skin']])

# ------------------------------------------------------------------ luvas de couro com manopla: direita fechada no cabo, esquerda aberta
def hand_geo(curl, spread=0.0, thumb_open=0.0):
    h = Geo()
    ellipsoid(h, V(0, .043, 0), (.018, .046, .039), seg=16, rings=10)
    for k, (z, ls, r) in enumerate(((.025, (.03, .022, .019), .0088), (.009, (.033, .024, .02), .0092),
                                    (-.007, (.031, .023, .019), .0088), (-.023, (.026, .019, .017), .008))):
        p = V(-.002, .082, z)
        d = nrm(V(0, 1, (k - 1.5) * spread))
        pts = [p - d * .01, p]
        for L, ang in zip(ls, curl):
            d = Quaternion((0, 0, 1), math.radians(ang)) @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts, [r] * (len(pts) - 1) + [r * .85], seg=8)
    tp = [V(-.004, .017, .026), V(-.012 + thumb_open * .006, .044, .046 + thumb_open * .008),
          V(-.022 + thumb_open * .014, .068, .052 + thumb_open * .012), V(-.032 + thumb_open * .024, .085, .043 + thumb_open * .014)]
    tube(h, tp, [.012, .0115, .0105, .009], seg=8)
    return h


def place(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


def cuff(h, L, r0, r1):
    """manopla: cone que abre subindo o antebraço, com debrum ocre na boca"""
    pts = [V(0, .012 - L * t, 0) for t in (0, .5, 1)]
    tube(h, pts, [r0, r0 * .4 + r1 * .6, r1], seg=16, caps=(None, None), open_ends=True)
    ring = [V(math.cos(a) * (r1 + .002), .012 - L, math.sin(a) * (r1 + .002)) for a in [math.tau * k / 20 for k in range(20)]]
    tube(h, ring, [.0042] * 20, seg=6, closed=True, mat=1)


hr = hand_geo((40, 58, 44))
cuff(hr, .1, .037, .062)
hl = hand_geo((14, 20, 14), spread=.06, thumb_open=1)
cuff(hl, .1, .037, .062)
hands = Geo()
hands.extend(place(hr, WR, DA, FWD))
hands.extend(place(hl, WR, DA, FWD).mirror_z())
hands_ob = to_obj(hands, 'hands', [M['glove'], M['gold']])

# ------------------------------------------------------------------ cabeça masculina (mesma do Shiokaze)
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


SEG, RINGS = Q(64, 40), Q(48, 30)
hg = Geo()
o = ellipsoid(hg, V(0, 0, 0), (.1, .1, .1), seg=SEG, rings=RINGS)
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

verts = []
for j in range(1, RINGS):
    th = math.pi * j / RINGS
    for k in range(SEG):
        a = math.tau * k / SEG
        verts.append(head_shape(V(math.sin(th) * math.cos(a) * .1, math.cos(th) * .1, math.sin(th) * math.sin(a) * .1)))
faces = []
for j in range(RINGS - 2):
    for k in range(SEG):
        k1 = (k + 1) % SEG
        q = (j * SEG + k, j * SEG + k1, (j + 1) * SEG + k1, (j + 1) * SEG + k)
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

# cavanhaque: barba curta e pontuda no queixo, acompanhando a curva do maxilar
beard = Geo()
bp = [V(.07, -.094, 0), V(.066, -.108, 0), V(.057, -.12, 0), V(.049, -.128, 0)]
tube(beard, bp, [(.0035, .009), (.0048, .0105), (.004, .0075), (.0015, .002)], seg=10, hint=V(1, .45, 0), caps=('round', 'round'))
beard.xform(HM())
beard_ob = to_obj(beard, 'beard', [M['hair']])

# ------------------------------------------------------------------ cabelo curto e penteado (o alto fica sob o chapéu)
def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.04, math.sin(e) * rad * 1.1 + .014, math.cos(e) * math.sin(a) * rad * .99)


hair = Geo()
hstrokes = []
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.104 * 1.04, .104 * 1.1, .104 * .99), seg=Q(40, 30), rings=Q(26, 20))
keep = Geo()
for f in cap.f:
    if all(cap.v[i].y > -.012 or cap.v[i].x < -.035 for i in f) and all(cap.v[i].y > -.078 for i in f):
        keep.f.append(f)
keep.v, keep.m = cap.v, [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.01, .014, 0)) @ Matrix.Rotation(.18, 4, 'Z'))
hair.extend(keep)


def lock(g_, p0, out, d, L, w, bend=0.0, twist=V(0, 1, 0), th=.45, curl=0.0, line=False, n=10):
    y = nrm(d)
    tw = twist - y * twist.dot(y)
    x = nrm(tw) if tw.length > 1e-4 else nrm(out - y * out.dot(y))
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(p0 - y * .015 + y * (L * t) + x * (bend * L * t * t) + out * (curl * L * t * t))
        ww = w * (1 - t) ** .8 * (1 + .35 * math.sin(math.pi * t * .8)) + .0004
        rs.append((ww * th, ww))
    tube(g_, pts, rs, seg=6, hint=[out] * len(pts), caps=('flat', 'flat'))
    if line:
        hstrokes.append([pts[i] + out * .028 for i in range(2, n - 1)])


# franja curta penteada para o lado direito dele (Z positivo), deixando a testa à mostra
for az, el, dz, L, w in ((-30, 50, .5, .075, .034), (-10, 54, .55, .085, .038), (10, 54, .6, .08, .036), (28, 50, .7, .066, .03)):
    p0 = at(az, el)
    lock(hair, p0, nrm(p0), V(.55, -1, dz), L, w, bend=.1, twist=V(1, 0, 0), curl=-.08)
for s in (1, -1):  # costeletas até o meio da orelha
    p0 = at(84 * s, 14)
    lock(hair, p0, nrm(p0), V(.12, -1, -.02 * s), .085, .026, bend=.06, twist=V(1, 0, 0), curl=.02, line=True)
    p0 = at(110 * s, 18)
    lock(hair, p0, nrm(p0), V(-.15, -1, .1 * s), .09, .032, bend=.08, twist=V(1, 0, 0))
for az in (150, 180, 210):  # nuca aparada
    p0 = at(az, 6)
    lock(hair, p0, nrm(p0), V(-.25, -1, 0), .07, .04, bend=.04, twist=V(0, 0, 1))
hair.xform(HM())
HAC = HEAD + V(-.03, .03, 0) * HS
hair_ob = to_obj(hair, 'hair', [M['hair']])

# ------------------------------------------------------------------ chapéu de aba larga: aba esquerda presa para cima, fita ocre e pluma
HAT_M = lambda: HM() @ Matrix.Translation(V(-.008, 0, 0)) @ Matrix.Rotation(.1, 4, 'Z') @ Matrix.Rotation(-.07, 4, 'X')
hat = Geo()
CR = [(.062, .113, .105), (.095, .112, .104), (.13, .106, .098), (.152, .094, .087)]
tube(hat, [V(0, y, 0) for y, _, _ in CR], [(rx, rz) for _, rx, rz in CR], seg=Q(36, 24), hint=FWD, caps=(None, 'round'))
BR_I, BR_O, NBR, NRR = 1.0, 2.2, Q(48, 32), 7


def brim_pt(a, u, top=True):
    """aba: u=0 junto à copa, u=1 na borda; cai de leve na frente e sobe do lado esquerdo"""
    ca, sa = math.cos(a), math.sin(a)
    r = BR_I + (BR_O - BR_I) * u
    up = .12 * math.exp(-((a + math.pi / 2) / .8) ** 2) * u ** 1.5
    droop = -.016 * u ** 1.5 * (1 + .6 * max(0.0, ca))
    y = .062 + droop + up + (.0 if top else -.006)
    return V(ca * .112 * r, y, sa * .104 * r)


bv = []
for top in (True, False):
    for j in range(NRR):
        for k in range(NBR):
            bv.append(brim_pt(math.tau * k / NBR, j / (NRR - 1), top))
bf = []
off = NRR * NBR
for j in range(NRR - 1):
    for k in range(NBR):
        k1 = (k + 1) % NBR
        bf.append((j * NBR + k, j * NBR + k1, (j + 1) * NBR + k1, (j + 1) * NBR + k))
        bf.append((off + j * NBR + k, off + (j + 1) * NBR + k, off + (j + 1) * NBR + k1, off + j * NBR + k1))
for k in range(NBR):  # borda
    k1 = (k + 1) % NBR
    a, b = (NRR - 1) * NBR + k, (NRR - 1) * NBR + k1
    bf.append((a, off + a, off + b, b))
hat.add(bv, bf)
band = Geo()
tube(band, [V(math.cos(a) * .1135, .078, math.sin(a) * .1055) for a in [math.tau * k / 40 for k in range(40)]],
     [(.013, .004)] * 40, seg=6, hint=UP, closed=True)
ellipsoid(band, V(math.cos(-1.9) * .116, .08, math.sin(-1.9) * .108), (.012, .016, .01), seg=10, rings=6)  # fivela
plume = Geo()
pl = [V(-.03, .085, -.105), V(-.07, .15, -.13), V(-.15, .19, -.115), V(-.25, .17, -.07), V(-.31, .1, -.04), V(-.33, .04, -.03)]
for k_, (oy, oz, sc_) in enumerate(((0, 0, 1.0), (-.022, .02, .8), (.02, -.015, .72))):
    pk = [pl[0]] + [p + V(0, oy * (i / 5), oz * (i / 5)) for i, p in enumerate(pl[1:], 1)]
    pk = [pl[0] + (p - pl[0]) * sc_ for p in pk]
    tube(plume, A.catmull(pk, 16), [(.004, .006 + .036 * sc_ * math.sin(math.pi * min(1, t / 15 * 1.1)) + .003) for t in range(16)],
         seg=8, hint=V(.15, .35, 1), caps=('flat', 'round'),
         disp=lambda i, ang: 1 + .14 * math.sin(7 * i) * abs(math.sin(ang)))
for G_ in (hat, band, plume):
    G_.xform(HAT_M())
hat_ob = to_obj(hat, 'hat', [M['hat']])
band_ob = to_obj(band, 'hatband', [M['gold']])
plume_ob = to_obj(plume, 'plume', [M['plume']])
plume_line = [HAT_M() @ p for p in (pl[0], pl[1], pl[2], pl[3], pl[4])]

# ------------------------------------------------------------------ gibão: justo, abotoado, abas curtas na cintura, gola baixa sob o rufo
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys_ = sorted(TOR)
    y = min(max(y, ys_[0]), ys_[-1])
    for a, b in zip(ys_, ys_[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys_[-1]]


Y_COL = 1.47
HEM = .885


def notch(a):
    return .05 * math.exp(-(math.sin(4 * (a - math.pi / 8)) / .13) ** 2)


def dub_pt(y, a, extra=0.0):
    if y > Y_COL:  # gola em pé, baixa
        t = (y - Y_COL) / .05
        d, w = .064 - .004 * t, .068 - .004 * t
        return V(.004 + math.cos(a) * (d + extra), y, math.sin(a) * (w + extra))
    x0, d, w = torso_at(min(y, 1.46))
    m = .016 + extra
    ca, sa = math.cos(a), math.sin(a)
    pea = .02 * math.exp(-((y - 1.1) / .08) ** 2) * max(0.0, ca) ** 2.5  # ventre de ervilha (ponta na frente)
    flare = .052 * ss(1.0, HEM, y) ** 1.1
    d, w = d + m + flare, w + m + flare * .9
    if y > 1.42:  # ombro até a base da gola
        t = (y - 1.42) / (Y_COL - 1.42)
        d, w = d + (.066 - d) * t ** 1.4, w + (.07 - w) * t ** 1.4
        x0 = x0 + (.004 - x0) * t
    return V(x0 + ca * (d + pea), y, sa * w)


def hem_y(y, a):
    return y + notch(a) * max(0.0, 1 - (y - HEM) / .08) if y < HEM + .08 else y


JYS = [HEM + k * (Y_COL - HEM) / Q(26, 18) for k in range(Q(26, 18) + 1)] + [Y_COL + .05 * k / 3 for k in range(1, 4)]
NA = Q(64, 40)
dub = Geo()
rv = []
for y in JYS:
    row = []
    for k in range(NA):
        a = math.tau * k / NA
        p = dub_pt(y, a)
        p.y = hem_y(y, a)
        row.append(p)
    rv.append(row)
dub.add([p for r in rv for p in r], [(j * NA + k, j * NA + (k + 1) % NA, (j + 1) * NA + (k + 1) % NA, (j + 1) * NA + k)
                                    for j in range(len(JYS) - 1) for k in range(NA)])
SLR = [(.066, .062), (.07, .066), (.064, .06), (.058, .055), (.054, .051), (.05, .047), (.045, .042), (.039, .037)]
SLT = [None, .02, .12, .24, .29 + .02, .29 + .11, .29 + .2, .29 + .265 + .005]
for s in (1, -1):
    sv = Geo()
    pts = [SR + V(-.005, .04, -.07)] + [SR + DA * t for t in SLT[1:]]
    tube(sv, pts, SLR, seg=Q(22, 14), hint=FWD, caps=('round', None))
    if s < 0:
        sv = sv.mirror_z()
    dub.extend(sv)
dub_ob = to_obj(dub, 'doublet', [M['dub']])
A.solidify(dub_ob, .005)

# rolos dos ombros (asas do gibão)
wings = Geo()
for s in (1, -1):
    c, d_ = (SR, DA) if s > 0 else (SL, mirror(DA))
    ref = nrm(V(0, 1, 0) - d_ * d_.dot(V(0, 1, 0)))
    side = d_.cross(ref)
    ring = [c + d_ * .035 + (ref * math.cos(a) + side * math.sin(a)) * .072 for a in [math.tau * k / 28 for k in range(28)]]
    tube(wings, ring, [(.016, .02)] * 28, seg=10, hint=[d_] * 28, closed=True,
         disp=lambda i, ang: 1 + .12 * abs(math.sin(ang * 1)))
wings_ob = to_obj(wings, 'wings', [M['dub']])

# ------------------------------------------------------------------ calções bufantes (gregüescos) até o joelho
pg = Geo()
tube(pg, [V(0, y, 0) for y in (.82, .88, .95, 1.02, 1.07)], [(.11, .158), (.128, .182), (.13, .186), (.112, .162), (.098, .13)], seg=24, hint=FWD)
for s in (1, -1):
    hp, kn = (HIPR, KR) if s > 0 else (HIPL, KL)
    lp = [hp + V(0, -.02, 0) + (kn - hp) * t for t in (0, .3, .55, .8, .95)]
    tube(pg, lp, [.112, .12, .112, .09, .07], seg=20)
pants_ob = to_obj(pg, 'breeches', [M['breech']])
A.remesh(pants_ob, voxel=.0045, smooth_iter=10, smooth_fac=.6, target=Q(7000, 3200))

# ------------------------------------------------------------------ botas altas de cano dobrado acima do joelho
boots = Geo()
b1 = Geo()
up_ = nrm(KR - AR)
shaft = [AR + V(-.008, .005, 0), AR + up_ * .1, AR + up_ * .25, AR + up_ * .4, KR - up_ * .02, KR + up_ * .045, KR + up_ * .08]
tube(b1, shaft, [.047, .052, .06, .058, .062, .08, .088], seg=20, caps=(None, None), open_ends=True)
lip = [KR + up_ * .08 + V(math.cos(a) * .088, 0, math.sin(a) * .088) for a in [math.tau * k / 24 for k in range(24)]]
tube(b1, lip, [.009] * 24, seg=6, closed=True)
tube(b1, [AR + V(-.058, -.025, 0), AR + V(-.01, -.04, 0), AR + V(.06, -.052, .004), AR + V(.13, -.058, .008), AR + V(.172, -.06, .009)],
     [(.038, .044), (.036, .05), (.03, .05), (.022, .042), (.012, .028)], seg=16, hint=UP)
b1.add([AR + V(-.065, -.068, -.034), AR + V(.175, -.07, -.028), AR + V(.175, -.07, .034), AR + V(-.065, -.068, .036)], [(0, 1, 2, 3), (3, 2, 1, 0)])
ellipsoid(b1, AR + V(-.04, -.062, 0), (.03, .014, .03), seg=12, rings=6)  # salto
boots.extend(b1)
boots.extend(b1.mirror_z())
boot_ob = to_obj(boots, 'boots', [M['boot']])

# ------------------------------------------------------------------ rufo: anel de pregas brancas em volta do pescoço
RC = NECK + V(.006, .012, 0)
ruff = Geo()
NRU, NRV = Q(104, 72), 12
rv_ = []
for k in range(NRU):
    a = math.tau * k / NRU
    lobe = .82 + .3 * abs(math.cos(13 * a))
    for j in range(NRV):
        v = math.tau * j / NRV
        r = .08 + .03 * math.cos(v) * (1 + .1 * lobe)
        y = .023 * math.sin(v) * lobe - .006 * math.cos(a)
        rv_.append(RC + V(math.cos(a) * r * 1.02, y, math.sin(a) * r))
rf = [(k * NRV + j, k * NRV + (j + 1) % NRV, ((k + 1) % NRU) * NRV + (j + 1) % NRV, ((k + 1) % NRU) * NRV + j)
      for k in range(NRU) for j in range(NRV)]
ruff.add(rv_, rf)
ruff_ob = to_obj(ruff, 'ruff', [M['ruff']])

# ------------------------------------------------------------------ capa curta sobre o ombro esquerdo (deixa o braço da espada livre)
CA0, CA1 = math.radians(132), math.radians(306)
NCA, NCS = Q(56, 36), Q(16, 11)


def cape_pt(a, s, inset=0.0):
    sl = max(0.0, -math.sin(a))  # lado esquerdo
    sf = abs(math.sin(a))
    y_t = 1.522 + .07 * sf * sf
    r_t = .088 + .03 * sf
    r_h = .2 + .19 * sl ** 2 + .02 * max(0.0, math.cos(a))
    y_h = 1.08 + .2 * sl ** 1.5 + .03 * max(0.0, math.cos(a))
    f = 1 - (1 - s) ** 2.2
    r = r_t + (r_h - r_t) * f
    r *= 1 + .045 * math.sin(9 * (a - CA0)) * s ** 1.3
    r -= inset
    return V(math.cos(a) * r * 1.02 - .006, y_t + (y_h - y_t) * s, math.sin(a) * r)


cape = Geo()
for inset, mat, flip in ((0.0, 0, False), (.007, 1, True)):
    o_ = len(cape.v)
    vv = [cape_pt(CA0 + (CA1 - CA0) * k / (NCA - 1), j / (NCS - 1), inset) for j in range(NCS) for k in range(NCA)]
    ff = []
    for j in range(NCS - 1):
        for k in range(NCA - 1):
            q = (j * NCA + k, (j + 1) * NCA + k, (j + 1) * NCA + k + 1, j * NCA + k + 1)
            ff.append(q[::-1] if flip else q)
    cape.add(vv, ff, mat)
cape_ob = to_obj(cape, 'cape', [M['cape'], M['lining']])

# ------------------------------------------------------------------ ocre: botões, debruns, cinto, cordão da capa, barra da capa, joelhos
trim = Geo()
tube(trim, [dub_pt(Y_COL + .05, math.tau * k / 40, .003) for k in range(40)], [.004] * 40, seg=6, closed=True)
hem = []
for k in range(80):
    a = math.tau * k / 80
    p = dub_pt(HEM + .002, a, .004)
    p.y = hem_y(HEM, a) + .003
    hem.append(p)
tube(trim, hem, [.0038] * 80, seg=6, closed=True)
tube(trim, [dub_pt(y, 0, .004) for y in [1.47 - k * (1.47 - .9) / 24 for k in range(25)]], [.0034] * 25, seg=6)  # carcela
for k in range(9):  # botões
    y = 1.44 - k * .05
    ellipsoid(trim, dub_pt(y, 0, .009), (.007, .009, .009), seg=10, rings=6)
tube(trim, [dub_pt(1.005, math.tau * k / 48, .01) for k in range(48)], [(.014, .005)] * 48, seg=6, hint=UP, closed=True)  # cinto
trim.add([dub_pt(1.024, 0, .016) + V(0, 0, -.02), dub_pt(1.024, 0, .016) + V(0, 0, .02), dub_pt(.986, 0, .016) + V(0, 0, .02),
          dub_pt(.986, 0, .016) + V(0, 0, -.02)], [(0, 1, 2, 3), (3, 2, 1, 0)])  # fivela
tube(trim, [cape_pt(CA1, .06, -.006), dub_pt(1.43, -.55, .02), dub_pt(1.39, .05, .02), dub_pt(1.36, .6, .02), dub_pt(1.34, 1.15, .015),
            dub_pt(1.36, 1.6, .01)], [.0045] * 6, seg=6)  # cordão da capa, sob o braço direito
tube(trim, [cape_pt(CA0 + (CA1 - CA0) * k / 60, 1.0, -.003) for k in range(61)], [.0045] * 61, seg=6)  # barra da capa
for a_ in (CA0, CA1):
    tube(trim, [cape_pt(a_, j / 20, -.003) for j in range(21)], [.0045] * 21, seg=6)
for s in (1, -1):  # faixa sob o joelho do calção
    kn = KR if s > 0 else KL
    c = kn + V(0, .06, 0)
    ring = [c + V(math.cos(a) * .074, 0, math.sin(a) * .074) for a in [math.tau * k / 24 for k in range(24)]]
    tube(trim, ring, [(.008, .005)] * 24, seg=6, hint=UP, closed=True)
for s in (1, -1):  # debrum dos rolos dos ombros
    c, d_ = (SR, DA) if s > 0 else (SL, mirror(DA))
    ref = nrm(V(0, 1, 0) - d_ * d_.dot(V(0, 1, 0)))
    side = d_.cross(ref)
    ring = [c + d_ * .052 + (ref * math.cos(a) + side * math.sin(a)) * .082 for a in [math.tau * k / 28 for k in range(28)]]
    tube(trim, ring, [.0035] * 28, seg=6, closed=True)
trim_ob = to_obj(trim, 'trim', [M['gold']])

# ------------------------------------------------------------------ rapieira de anéis (só para as prévias; no site a espada é a do próprio site)
BL = 1.0


def rapier():
    k = Geo()
    n = 14
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(V(0, .02 + BL * t, 0))
        rs.append((.0042 * (1 - .7 * t) + .0006, .011 * (1 - .75 * t) + .0008))
    tube(k, pts, rs, seg=4, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)
    q = [V(0, .002, -.13), V(0, .006, -.07), V(0, 0, 0), V(0, -.006, .07), V(0, -.002, .13)]
    tube(k, q, [.0055] * 5, seg=8, mat=1)
    for e in (q[0], q[-1]):
        ellipsoid(k, e, (.01, .012, .01), seg=10, rings=6, mat=1)
    for s in (1, -1):  # anéis dos dois lados do talão
        ring = [V(s * .03 + math.cos(a) * .026 * s, .028 + math.sin(a) * .026, 0) for a in [math.tau * j / 20 for j in range(20)]]
        tube(k, ring, [.0035] * 20, seg=6, closed=True, mat=1)
    bow = [V(0, 0, .07), V(.045, -.02, .06), V(.065, -.07, .03), V(.05, -.12, .008), V(.015, -.148, 0)]
    tube(k, bow, [.0045] * 5, seg=6, mat=1)  # guarda-mão
    gp = [V(.003 * math.sin(math.pi * j / 6), -.008 - .125 * j / 6, 0) for j in range(7)]
    tube(k, gp, [.011 - .002 * math.sin(math.pi * j / 6) for j in range(7)], seg=10, caps=('flat', 'flat'), mat=2)
    ellipsoid(k, V(0, -.152, 0), (.016, .021, .016), mat=1)
    return k


def sword_frame(origin, ydir, xdir):
    y = nrm(ydir)
    x = nrm(xdir - y * xdir.dot(y))
    z = x.cross(y)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = origin
    return Mx


ep_ob = to_obj(rapier(), 'rapier', [M['blade'], M['iron'], M['grip']])

# ------------------------------------------------------------------ traços de tinta
bv_dub, bv_hair, bv_pants, bv_cape, bv_boot = A.bvh_of(dub_ob), A.bvh_of(hair_ob), A.bvh_of(pants_ob), A.bvh_of(cape_ob), A.bvh_of(boot_ob)
st_dub, st_hair, st_pants, st_cape, st_boot, st_ruff = Geo(), Geo(), Geo(), Geo(), Geo(), Geo()
JN = lambda p: V(p.x - torso_at(min(p.y, 1.46))[0], 0, p.z)
for k in range(8):  # separação das abas
    a = math.pi / 8 + k * math.pi / 4
    stroke(st_dub, bv_dub, [dub_pt(.995, a, .002), dub_pt(.95, a, .002), V(*dub_pt(hem_y(HEM, a) + .006, a, .002))], .0026, n=12, nfn=JN)
for s in (1, -1):
    stroke(st_dub, bv_dub, [dub_pt(1.16, 1.2 * s, .002), dub_pt(1.08, 1.12 * s, .002), dub_pt(1.02, 1.2 * s, .002)], .0028, nfn=JN)
    stroke(st_dub, bv_dub, [dub_pt(1.4, .85 * s, .002), dub_pt(1.32, 1.1 * s, .002), dub_pt(1.24, 1.32 * s, .002)], .0026, nfn=JN)
    for ph in (-.7, .5):  # dobras do braço
        pp = []
        for tt in (.06, .14, .22):
            c = SR + DA * tt
            ref = V(0, .25, 1)
            o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
            pp.append(c + o_ * .1)
        stroke(st_dub, bv_dub, [mirror(p) if s < 0 else p for p in pp], .0026)
    for ph in (-.4, .3):  # cotovelo
        c = ER + DA * .01
        ref = V(-1, 0, 0)
        o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
        pp = [c - DA * .03 + o_ * .08, c + o_ * .09, c + DA * .03 + o_ * .08]
        stroke(st_dub, bv_dub, [mirror(p) if s < 0 else p for p in pp], .0022, n=10)
    kn, hp = (KR, HIPR) if s > 0 else (KL, HIPL)
    for ph in (-1.0, -.35, .35, 1.0):  # gomos do calção bufante
        pp = [hp + (kn - hp) * t + V(math.cos(ph) * .14, -.0, math.sin(ph) * .14 * s) for t in (.12, .45, .82)]
        stroke(st_pants, bv_pants, pp, .0024, n=14)
    for t_, ph in ((.3, .4), (.55, -.5)):  # vincos do cano da bota
        c = AR + up_ * t_
        pp = [c + V(.07, .008, (ph - .3) * .05 * s), c + V(.075, -.004, ph * .05 * s), c + V(.07, .006, (ph + .3) * .05 * s)]
        stroke(st_boot, bv_boot, [mirror(p) if s < 0 else p for p in pp] if False else pp, .0024, n=10)
for k in range(5):  # dobras verticais da capa
    a = CA0 + (CA1 - CA0) * (k + .5) / 5.4
    stroke(st_cape, bv_cape, [cape_pt(a, .35, -.003), cape_pt(a + .03, .65, -.003), cape_pt(a + .05, .95, -.003)], .003, n=14)
for k in range(26):  # pregas do rufo (de dentro para fora, por cima)
    a = (k + .5) * math.tau / 26
    pts_ = [RC + V(math.cos(a) * r * 1.02, .023 * .9 * math.sin(math.acos(max(-1, min(1, (r - .08) / .031)))) - .006 * math.cos(a) + .002,
                   math.sin(a) * r) for r in (.064, .08, .1)]
    stroke(st_ruff, None, pts_, .0022, n=8, nfn=lambda p: V(0, 1, 0))
for pts_ in hstrokes:
    stroke(st_hair, bv_hair, pts_, .0024, n=16)
SD = to_obj(st_dub, 'ink_doublet', [INK], recalc=False)
SP = to_obj(st_pants, 'ink_breeches', [INK], recalc=False)
SC = to_obj(st_cape, 'ink_cape', [INK], recalc=False)
SBo = to_obj(st_boot, 'ink_boots', [INK], recalc=False)
SRu = to_obj(st_ruff, 'ink_ruff', [INK], recalc=False)
SHr = to_obj(st_hair, 'ink_hair', [M['hairln']], recalc=False)
st_pl = Geo()
stroke(st_pl, None, plume_line[:4], .002, n=16, nfn=lambda p: V(0, 0, -1))
SPl = to_obj(st_pl, 'ink_plume', [INK], recalc=False)

# ------------------------------------------------------------------ sombras desenhadas
A.set_normals(hair_ob, lambda p: p - HAC)
A.set_normals(beard_ob, lambda p: p - (HEAD + V(-.02, -.02, 0) * HS))
A.set_normals(hat_ob, lambda p: (p - (HEAD + V(-.01, .02, 0) * HS)) * V(1, 2.2, 1) if False else
              V((p - HEAD).x, (p - HEAD).y * 1.8 + .05, (p - HEAD).z))
A.set_normals(ruff_ob, lambda p: (p - (RC + V(0, -.02, 0))))
A.smooth_normals(body, iters=10)
A.smooth_normals(dub_ob, iters=40)
A.smooth_normals(pants_ob, iters=40)
A.smooth_normals(cape_ob, iters=20)
A.smooth_normals(hands_ob, iters=4)
A.smooth_normals(boot_ob, iters=6)

for ob, t in ((body, .0045), (boot_ob, .0045), (hands_ob, .003), (head_ob, .0046), (hair_ob, .0048), (beard_ob, .0018),
              (hat_ob, .0045), (band_ob, .002), (plume_ob, .0028), (ruff_ob, .003), (dub_ob, .0046), (wings_ob, .0035),
              (pants_ob, .0048), (cape_ob, .0046), (trim_ob, .0018), (ep_ob, .0018)):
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
JR = {'upperarm.R': .11, 'upperarm.L': .11, 'forearm.R': .1, 'forearm.L': .1, 'spine': .16, 'hips': .22, 'thigh.R': .1, 'thigh.L': .1}
PR = {'hips': .2, 'thigh.R': .12, 'thigh.L': .12, 'shin.R': .08, 'shin.L': .08}
CBW = [('spine', BASE + V(0, .1, 0), NECK, .22, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .05, 0), ('upperarm.L', SL, SL + (EL - SL) * .6, .13, -1)]
for ob in (body, hands_ob, boot_ob, SBo):
    A.weigh(ob, rig, BW)
for ob in (dub_ob, SD, wings_ob, trim_ob):
    A.weigh(ob, rig, BW, rad=JR)
for ob in (pants_ob, SP):
    A.weigh(ob, rig, BW, top=3, power=4, rad=PR)
for ob in (cape_ob, SC):
    A.weigh(ob, rig, CBW, top=2, power=4)
for ob in (head_ob, face_ob, hair_ob, beard_ob, hat_ob, band_ob, plume_ob, SHr, SPl):
    A.weigh(ob, rig, BW, rigid='head')
for ob in (ruff_ob, SRu):
    A.weigh(ob, rig, BW, rigid='neck')
A.weigh(ep_ob, rig, BW, rigid='hand.R')

if GLB:
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(not (LITE and ob.name == 'rapier'))
    if LITE:
        face_ob.data.materials[0] = A.flat('face', '#ffffff')
    bpy.ops.export_scene.gltf(filepath=GLB, export_format='GLB', use_selection=True, export_apply=False,
                              export_skins=True, export_animations=False, export_yup=True)
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = True

if LITE:
    print('PRONTO (leve)')
    raise SystemExit(0)

# ------------------------------------------------------------------ renders
sc = bpy.context.scene


def set_face(expr):
    p = face_png(expr)
    if p:
        img = [n for n in face_ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'][0]
        img.image = bpy.data.images.load(p)


def hold(hR, D, E):
    if 'arm' in ep_ob.modifiers:
        ep_ob.modifiers.remove(ep_ob.modifiers['arm'])
    ep_ob.parent = None
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    ep_ob.matrix_world = C @ sword_frame(hR + D * .02, D, E) @ C.inverted()


ep_ob.hide_render = True
A.camera(V(3.1, 1.08, .35), V(0, .95, 0), lens=46)
A.render(os.path.join(OUT, 'rest_front.png'))
A.camera(V(-2.2, 1.25, -2.3), V(0, 1.0, 0), lens=46)
A.render(os.path.join(OUT, 'rest_back.png'))
A.camera(HEAD + V(.66, -.01, -.34), HEAD + V(0, -.01, 0), lens=80)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'rest_face.png'))


def rotY(deg):
    return Matrix.Rotation(math.radians(deg), 3, 'Y')


def rotZ(deg):
    return Matrix.Rotation(math.radians(deg), 3, 'Z')


def dirA(az, el):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a), math.sin(e), math.cos(e) * math.sin(a))


def pose(pel, yaw, tw, lean, fr, fl, hand, D, look, lh='hip'):
    """mesma conta do site: bacia, tronco, pés por IK, mão armada e mão livre (lh 'hip' ou ponto)"""
    qP = rotY(yaw) @ rotZ(-lean)
    qC = qP @ rotY(tw)
    base = pel + qP @ V(0, .06, 0)
    neck = base + qC @ V(0, .45, 0)
    head = neck + qC @ V(.02, .17, 0)
    sR = base + qC @ V(-.01, .405, .175)
    sL = base + qC @ V(-.01, .405, -.175)
    hipR = pel + qP @ V(0, -.06, .095)
    hipL = pel + qP @ V(0, -.06, -.095)
    legs = {}
    for s, f, hp in (('R', fr, hipR), ('L', fl, hipL)):
        T1 = V(f[0], .075, f[1])
        T2 = V(math.cos(math.radians(f[2])), 0, math.sin(math.radians(f[2])))
        T3 = T1 + T2 * .6 + V(0, .5, .08 if s == 'R' else -.08)
        kn, an = A.ik2(hp, T1, .44, .43, T3)
        legs[s] = (hp, kn, an, V(an.x, .03, an.z) + T2 * .15)
    eR, hR = A.ik2(sR, hand, .29, .33, sR + qC @ V(-.25, -.55, .45))
    lhp = pel + qP @ V(.04, .02, -.22) if lh == 'hip' else lh
    eL, hL = A.ik2(sL, lhp, .29, .33, sL + qC @ V(-.25, -.55, -.45))
    wR = eR + nrm(hR - eR) * .265
    wL = eL + nrm(hL - eL) * .265
    J = {'hips': (pel + qP @ V(0, -.06, 0), base, qP @ FWD), 'spine': (base, neck, qC @ FWD), 'neck': (neck, head, None),
         'head': (head, head + qC @ V(0, .15, 0), nrm(look)),
         'upperarm.R': (sR, eR, None), 'forearm.R': (eR, wR, None), 'hand.R': (wR, wR + nrm(wR - eR) * .09, None),
         'upperarm.L': (sL, eL, None), 'forearm.L': (eL, wL, None), 'hand.L': (wL, wL + nrm(wL - eL) * .09, None)}
    for s in 'RL':
        hp, kn, an, to = legs[s]
        J['thigh.' + s] = (hp, kn, None)
        J['shin.' + s] = (kn, an, None)
        J['foot.' + s] = (an, to, UP)
    A.pose_bones(rig, J)
    return hR, head


# ángulo recto: braço e espada numa só reta apontada ao rosto do rival, mão livre na cintura
set_face('calm')
sc.render.resolution_x, sc.render.resolution_y = 1100, 1400
D = dirA(0, 4)
hR, head = pose(V(0, .95, 0), 25, 8, 0, (.2, .06, 0), (-.16, -.12, -35), V(.66, 1.4, .14), D, V(1, -.05, -.05))
hold(hR, D, V(0, 0, -1))
ep_ob.hide_render = False
A.camera(V(1.9, 1.3, -2.7), V(.35, 1.08, 0), lens=34)
A.render(os.path.join(OUT, 'recto_34.png'))

# atajo: o passo curto que fecha a linha e a estocada no fim do círculo
set_face('focus')
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
D = dirA(0, -2)
hR, head = pose(V(.42, .9, 0), 25, 8, 3, (.55, .06, 0), (.06, -.12, -35), V(1.12, 1.38, 0), D, V(1, -.04, 0))
hold(hR, D, V(0, 0, -1))
A.camera(V(3.0, 1.25, 2.3), V(.6, 1.05, 0), lens=32)
A.render(os.path.join(OUT, 'atajo_34.png'))
A.camera(head + V(.62, -.02, .3), head + V(0, -.015, 0), lens=80)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'atajo_face.png'))
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(3.0, 1.25, 2.3), V(.6, 1.05, 0), lens=32)
A.render(os.path.join(OUT, 'atajo_ink.png'))
print('PRONTO')
