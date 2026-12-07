"""Espadachim da Kazekiri Mista no traço de anime de ação.

Desenho original: jovem de roupa de rua moderna, feita para correr pelos telhados. Jaqueta curta escura de gola
alta com zíper torto e faixas violeta nas mangas (a cor da escola), braçais de metal, luvas sem dedos, calça clara
de bolsos laterais com joelheiras, tênis brancos de cano alto e um cachecol violeta comprido que voa atrás dele.
Cabelo claro espetado e bagunçado. Mesmo esqueleto do site + seis ossos no rabo do cachecol, que o site move como
uma corrente presa ao tronco.

uso: blender -b --factory-startup -P build_kazekiri.py -- <pasta_saida> <pasta_rostos> [arquivo.glb]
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
    p = os.path.join(FACES, f'face_kazekiri_{expr}.png') if FACES else None
    return p if p and os.path.exists(p) else None


A.reset()
A.setup_scene()

M = {
    'skin': A.toon('skin', '#f7d9c5', '#e2aa98', .36),
    'jacket': A.toon('jacket', '#2c2a36', '#15141b', .4, hi='#5e5a74', hi_thr=.95),
    'violet': A.toon('violet', '#7a58bd', '#3f2a6e', .4, hi='#c3a8f2', hi_thr=.95),
    'pants': A.toon('pants', '#dedbd4', '#a29fae', .4),
    'shoe': A.toon('shoe', '#f6f5f1', '#bcbcca', .4),
    'sole': A.toon('sole', '#3a3842', '#1a1920', .4),
    'pad': A.toon('pad', '#34323d', '#17161c', .4, hi='#6c6880', hi_thr=.95),
    'metal': A.toon('metal', '#c7cbd6', '#727887', .42, hi='#ffffff', hi_thr=.92),
    'glove': A.toon('glove', '#2a2830', '#121116', .4),
    'hair': A.toon('hair', '#e4e0ec', '#a39cba', .4, hi='#ffffff', hi_thr=.93),
    'blade': A.toon('blade', '#efe9fb', '#9d8fc4', .45, hi='#ffffff', hi_thr=.9),
    'iron': A.toon('iron', '#c3c6d2', '#6c7080', .4, hi='#ffffff', hi_thr=.95),
    'grip': A.toon('grip', '#2c2434', '#141018', .38),
    'skin_sh': A.flat('skin_sh', '#e2aa98'),
    'ink': A.flat('ink', '#1a141d'),
    'hairln': A.flat('hairln', '#8e86a8'),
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

# cachecol: a mesma corrente do site (tronco, ponto (-.06,.46,.03) acima da base, 6 elos de .09, gravidade .45, recuo 1)
CH_AT, CH_N, CH_LEN, CH_GV, CH_BK = V(-.06, .46, .03), 6, .09, .45, 1.0


def chain_pts(base, qC=Matrix.Identity(3), extra=V(0, 0, 0)):
    p = base + qC @ CH_AT
    back = qC @ V(-1, 0, 0)
    back.y = 0
    back = nrm(back)
    P = [p]
    for i in range(CH_N):
        d = nrm(V(0, -CH_GV, 0) + back * CH_BK * (1 - i * .08) + extra * (1 + i * .4))
        p = p + d * CH_LEN
        P.append(p)
    return P


CH = chain_pts(BASE)


def ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def frame(axis):
    ax = nrm(axis)
    ref = V(1, 0, 0) if abs(ax.x) < .9 else V(0, 1, 0)
    u = nrm(ref - ax * ref.dot(ax))
    return u, ax.cross(u)


def dome(g, c, axis, r, depth, th_max=1.75, seg=24, rings=8, mat=0, flat=1.0):
    ax = nrm(axis)
    u, v = frame(ax)
    verts, faces = [c + ax * depth], []
    for j in range(1, rings + 1):
        th = th_max * j / rings
        for k in range(seg):
            a = math.tau * k / seg
            verts.append(c + ax * (math.cos(th) * depth) + (u * math.cos(a) * flat + v * math.sin(a)) * (math.sin(th) * r))
    for k in range(seg):
        faces.append((0, 1 + k, 1 + (k + 1) % seg))
    for j in range(rings - 1):
        o, o2 = 1 + j * seg, 1 + (j + 1) * seg
        for k in range(seg):
            k1 = (k + 1) % seg
            faces.append((o + k, o2 + k, o2 + k1, o + k1))
    return g.add(verts, faces, mat)


# ------------------------------------------------------------------ corpo: pescoço
g = Geo()
tube(g, [NECK + V(-.004, -.05, 0), NECK + V(.006, .06, 0), HEAD + V(-.008, -.045, 0)], [.05, .045, .043], seg=20)
body = to_obj(g, 'body', [M['skin']])

# ------------------------------------------------------------------ luvas sem dedos: direita fechada no cabo, esquerda aberta
def hand_geo(curl, spread=0.0, thumb_open=0.0):
    h = Geo()
    ellipsoid(h, V(0, .043, 0), (.0175, .045, .038), seg=16, rings=10, mat=1)
    for k, (z, ls, r) in enumerate(((.024, (.029, .021, .018), .0085), (.0085, (.032, .023, .019), .0089),
                                    (-.007, (.03, .022, .018), .0085), (-.022, (.025, .018, .016), .0077))):
        p = V(-.002, .08, z)
        d = nrm(V(0, 1, (k - 1.5) * spread))
        pts = [p - d * .01, p]
        for L, ang in zip(ls, curl):
            d = Quaternion((0, 0, 1), math.radians(ang)) @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts[:3], [r * 1.12] * 3, seg=8, mat=1)  # luva cobre a primeira falange
        tube(h, pts[1:], [r] * (len(pts) - 2) + [r * .85], seg=8, mat=0)
    tp = [V(-.004, .017, .025), V(-.012 + thumb_open * .006, .043, .044 + thumb_open * .008),
          V(-.022 + thumb_open * .014, .066, .05 + thumb_open * .012), V(-.032 + thumb_open * .024, .083, .041 + thumb_open * .014)]
    tube(h, tp, [.0115, .011, .01, .0088], seg=8, mat=0)
    tube(h, tp[:2], [.0125, .012], seg=8, mat=1)
    return h


def place(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


hands = Geo()
hands.extend(place(hand_geo((40, 58, 44)), WR, DA, FWD))
hands.extend(place(hand_geo((14, 20, 14), spread=.06, thumb_open=1), WR, DA, FWD).mirror_z())
hands_ob = to_obj(hands, 'hands', [M['skin'], M['glove']])

# braçais de metal sobre o antebraço, com uma faixa violeta
brac = Geo()
for s in (1, -1):
    b1 = Geo()
    tube(b1, [ER + DA * t for t in (.1, .16, .22, .262)], [(.05, .056), (.051, .058), (.047, .053), (.043, .048)], seg=18,
         hint=V(1, .3, 0), caps=(None, None), open_ends=True)
    u, v = frame(DA)
    ring = [ER + DA * .1 + (u * math.cos(a) + v * math.sin(a)) * .055 for a in [math.tau * k / 20 for k in range(20)]]
    tube(b1, ring, [.005] * 20, seg=6, closed=True, mat=1)
    brac.extend(b1 if s > 0 else b1.mirror_z())
brac_ob = to_obj(brac, 'bracers', [M['metal'], M['violet']])

# ------------------------------------------------------------------ cabeça masculina jovem (mesma do Shiokaze)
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

# ------------------------------------------------------------------ cabelo claro espetado e bagunçado
def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.04, math.sin(e) * rad * 1.1 + .014, math.cos(e) * math.sin(a) * rad * .99)


hair = Geo()
hstrokes = []
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.106 * 1.06, .106 * 1.1, .106 * 1.0), seg=Q(40, 30), rings=Q(26, 20))
keep = Geo()
for f in cap.f:
    if all(cap.v[i].y > -.02 or cap.v[i].x < -.02 for i in f) and all(cap.v[i].y > -.08 for i in f):
        keep.f.append(f)
keep.v, keep.m = cap.v, [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.012, .016, 0)) @ Matrix.Rotation(.3, 4, 'Z'))
hair.extend(keep)


def lock(az, el, d, L, w, bend=0.0, twist=V(0, 1, 0), th=.45, curl=0.0, line=False, n=10):
    p0 = at(az, el)
    out = nrm(p0)
    y = nrm(d)
    tw = twist - y * twist.dot(y)
    x = nrm(tw) if tw.length > 1e-4 else nrm(out - y * out.dot(y))
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(p0 - y * .015 + y * (L * t) + x * (bend * L * t * t) + out * (curl * L * t * t))
        ww = w * (1 - t) ** .85 * (1 + .35 * math.sin(math.pi * t * .8)) + .0004
        rs.append((ww * th, ww))
    tube(hair, pts, rs, seg=6, hint=[out] * len(pts), caps=('flat', 'flat'))
    if line:
        hstrokes.append([pts[i] + out * .03 for i in range(2, n - 1)])


# franja em pontas que caem sobre a testa, uma mais longa entre os olhos
for az, el, dz, L, w, bd in ((-40, 44, -.45, .1, .04, .15), (-20, 50, -.25, .12, .044, .18), (-2, 52, .02, .14, .046, .1),
                             (16, 51, .25, .118, .044, -.15), (34, 46, .45, .1, .04, -.18), (50, 40, .6, .085, .034, -.1)):
    lock(az, el, V(.6, -1, dz), L, w, bend=bd, twist=V(1, 0, 0), curl=-.06, line=True)
for s in (1, -1):  # pontas ao lado do rosto
    lock(78 * s, 10, V(.2, -1, .25 * s), .11, .032, bend=.2 * s, twist=V(1, 0, 0), line=True)
    lock(62 * s, 26, V(.35, -.8, .5 * s), .1, .034, bend=.2, twist=V(1, 0, 0))
crown = [(-160, 56, .2, .062), (-120, 62, .2, .06), (-80, 68, .18, .058), (-40, 74, .17, .054), (0, 78, .17, .054), (40, 72, .18, .056),
         (80, 64, .2, .058), (120, 58, .2, .06), (180, 60, .22, .064), (-20, 56, .14, .05), (60, 52, .15, .05), (150, 66, .19, .058)]
for az, el, L, w in crown:  # coroa: pontas para cima e para fora, bagunçadas
    o_ = nrm(at(az, el))
    lock(az, el, o_ * 1.5 + V(-.45, .4, 0), L * .78, w, bend=-.15 if az % 40 else .12, twist=V(0, 1, 0), th=.5)
sides = [(-130, 30, .19, .056), (-100, 16, .16, .05), (-155, 15, .19, .056), (130, 30, .19, .056), (100, 16, .16, .05),
         (155, 15, .19, .056), (180, 30, .2, .06), (172, 2, .17, .054), (-172, 2, .17, .054)]
for az, el, L, w in sides:  # nuca e lados: pontas para trás e para fora
    o_ = nrm(at(az, el))
    lock(az, el, o_ * 1.5 + V(-.5, .1, 0), L, w, bend=.1, twist=V(0, 1, 0), th=.5)
hair.xform(HM())
HAC = HEAD + V(-.03, .03, 0) * HS
hair_ob = to_obj(hair, 'hair', [M['hair']])

# ------------------------------------------------------------------ jaqueta curta de gola alta, zíper torto
torso = [(.80, 0, .07, .11), (.85, 0, .10, .148), (.92, 0, .108, .16), (.99, 0, .098, .14), (1.06, .006, .092, .124),
         (1.14, .012, .1, .132), (1.22, .016, .112, .152), (1.30, .02, .122, .172), (1.37, .014, .118, .178),
         (1.43, 0, .1, .168), (1.48, -.006, .074, .11), (1.51, -.008, .058, .07)]
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys_ = sorted(TOR)
    y = min(max(y, ys_[0]), ys_[-1])
    for a, b in zip(ys_, ys_[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys_[-1]]


Y_COL = 1.46
HEM = .95


def jac_pt(y, a, extra=0.0):
    if y > Y_COL:  # gola alta, aberta em V na frente
        t = (y - Y_COL) / .09
        d, w = .07 + .008 * t, .074 + .008 * t
        return V(.004 + math.cos(a) * (d + extra), y, math.sin(a) * (w + extra))
    x0, d, w = torso_at(min(y, 1.46))
    m = .02 + extra
    ca, sa = math.cos(a), math.sin(a)
    blouse = .012 * math.exp(-((y - 1.0) / .03) ** 2)  # elástico da barra
    d, w = d + m + blouse, w + m + blouse
    if y > 1.42:
        t = (y - 1.42) / (Y_COL - 1.42)
        d, w = d + (.07 - d) * t ** 1.4, w + (.074 - w) * t ** 1.4
        x0 = x0 + (.004 - x0) * t
    return V(x0 + ca * d, y, sa * w)


JYS = [HEM + k * (Y_COL - HEM) / Q(26, 18) for k in range(Q(26, 18) + 1)] + [Y_COL + .09 * k / 5 for k in range(1, 6)]
NA = Q(56, 36)
jac = Geo()
rv = []
for y in JYS:
    row = []
    for k in range(NA):
        a = math.tau * k / NA
        p = jac_pt(y, a)
        if y > Y_COL and abs(math.sin(a / 2)) < .2:  # abertura da gola na frente
            p.y = Y_COL + (y - Y_COL) * (abs(math.sin(a / 2)) / .2) ** 1.5
        row.append(p)
    rv.append(row)
jac.add([p for r in rv for p in r], [(j * NA + k, j * NA + (k + 1) % NA, (j + 1) * NA + (k + 1) % NA, (j + 1) * NA + k)
                                    for j in range(len(JYS) - 1) for k in range(NA)])
for s in (1, -1):  # mangas até o meio do antebraço (o braçal cobre o resto)
    sv = Geo()
    T_ = [.02, .1, .18, .26, .29 + .03, .29 + .09, .29 + .13]
    pts = [SR + V(-.005, .04, -.07)] + [SR + DA * t for t in T_]
    rs = [(.064, .06), (.068, .064), (.062, .058), (.056, .053), (.054, .051), (.052, .05), (.053, .051), (.056, .054)]
    tube(sv, pts, rs, seg=Q(22, 14), hint=FWD, caps=('round', None))
    jac.extend(sv if s > 0 else sv.mirror_z())
jac_ob = to_obj(jac, 'jacket', [M['jacket']])
A.solidify(jac_ob, .005)

# faixas violeta: listra na manga, barra, gola e o zíper torto
trim = Geo()
for s in (1, -1):
    u, v = frame(DA)
    side = nrm(V(-.2, .35, 1))
    pts = [SR + DA * t + side * (.066 - .02 * t / .42) for t in [.03 + k * .38 / 16 for k in range(17)]]
    tube(trim, [mirror(p) if s < 0 else p for p in pts], [(.004, .011)] * 17, seg=6, hint=[mirror(side) if s < 0 else side] * 17)
    cuff = [ER + DA * .13 + (u * math.cos(a) + v * math.sin(a)) * .059 for a in [math.tau * k / 20 for k in range(20)]]
    tube(trim, [mirror(p) if s < 0 else p for p in cuff], [.006] * 20, seg=6, closed=True)
tube(trim, [jac_pt(HEM + .012, math.tau * k / 48, .003) for k in range(48)], [(.014, .006)] * 48, seg=6, hint=UP, closed=True)
col = [jac_pt(Y_COL + .09, math.tau * k / 48, .002) for k in range(48)]
col = [p if abs(math.sin(math.tau * k / 96)) >= .2 else V(p.x, Y_COL + .09 * (abs(math.sin(math.tau * k / 96)) / .2) ** 1.5, p.z)
       for k, p in enumerate(col)]
tube(trim, col, [.0045] * 48, seg=6, closed=True)
zip_ = [jac_pt(y, .32 - .4 * (y - HEM) / (Y_COL - HEM), .004) for y in [HEM + k * (Y_COL - HEM) / 20 for k in range(21)]]
tube(trim, zip_, [(.003, .006)] * 21, seg=6)
trim_ob = to_obj(trim, 'trim', [M['violet']])
zg = Geo()
ellipsoid(zg, jac_pt(1.3, .32 - .4 * (1.3 - HEM) / (Y_COL - HEM), .01), (.006, .014, .006), seg=8, rings=5)
zip_ob = to_obj(zg, 'zipper', [M['metal']])

# ------------------------------------------------------------------ cachecol violeta: volta no pescoço + rabo comprido que voa
scarf = Geo()
NR = Q(40, 28)
ring = [NECK + V(.006 + math.cos(a) * .072, .07 - .018 * math.cos(a) + .006 * math.sin(3 * a), math.sin(a) * .076) for a in [math.tau * k / NR for k in range(NR)]]
tube(scarf, ring, [(.03, .022)] * NR, seg=10, hint=UP, closed=True)
ring2 = [NECK + V(.004 + math.cos(a) * .068, .03 - .012 * math.cos(a), math.sin(a) * .072) for a in [math.tau * k / NR for k in range(NR)]]
tube(scarf, ring2, [(.024, .02)] * NR, seg=10, hint=UP, closed=True)
PC = [CH[0] + V(.03, .0, -.005)] + CH[1:]
n = Q(30, 20)
pts, rs, hints = [], [], []
for i in range(n + 1):
    t = i / n
    u = t * (len(PC) - 1)
    j = min(int(u), len(PC) - 2)
    f = u - j
    c = PC[j].lerp(PC[j + 1], f)
    pts.append(c + V(0, .012 * math.sin(math.tau * t * 1.3), .02 * math.sin(math.tau * t * .9)))
    rs.append((.007, .05 + .01 * math.sin(math.pi * t) - .012 * t))
    tw = .9 * t
    hints.append(V(0, math.cos(tw), math.sin(tw)))
tube(scarf, pts, rs, seg=6, hint=hints, caps=('flat', 'flat'))
scarf_ob = to_obj(scarf, 'scarf', [M['violet']])

# ------------------------------------------------------------------ calça clara de bolsos laterais, joelheiras, tênis de cano alto
pg = Geo()
tube(pg, [V(0, y, 0) for y in (.82, .88, .95, 1.0)], [(.108, .156), (.122, .172), (.12, .172), (.106, .152)], seg=24, hint=FWD)
for s in (1, -1):
    hp, kn, an = (HIPR, KR, AR) if s > 0 else (HIPL, KL, AL)
    lp = [hp + V(0, -.02, 0) + (kn - hp) * t for t in (0, .35, .7, 1.0)] + [kn + (an - kn) * t for t in (.3, .6, .82)]
    tube(pg, lp, [.1, .096, .084, .066, .06, .052, .056], seg=20)
pants_ob = to_obj(pg, 'pants', [M['pants']])
A.remesh(pants_ob, voxel=.0045, smooth_iter=10, smooth_fac=.6, target=Q(7000, 3200))
pk = Geo()
for s in (1, -1):  # bolsos laterais
    hp, kn = (HIPR, KR) if s > 0 else (HIPL, KL)
    c = hp + (kn - hp) * .5 + V(-.005, 0, .09 * s)
    ellipsoid(pk, c, (.052, .066, .03), seg=12, rings=8)
pocket_ob = to_obj(pk, 'pockets', [M['pants']])

knees = Geo()
for s in (1, -1):
    kn = KR if s > 0 else KL
    dome(knees, kn + V(.05, .0, 0), V(1, .05, 0), .064, .032, th_max=1.4, seg=Q(24, 18), rings=6, flat=1.15)
knee_ob = to_obj(knees, 'kneepads', [M['pad']])
A.solidify(knee_ob, .006)

shoes = Geo()
s1 = Geo()
up_ = nrm(KR - AR)
tube(s1, [AR + V(-.006, -.01, 0), AR + up_ * .04, AR + up_ * .09], [(.05, .052), (.052, .054), (.056, .058)], seg=18, caps=(None, None), open_ends=True)
tube(s1, [AR + V(-.058, -.024, 0), AR + V(-.01, -.038, 0), AR + V(.06, -.048, .004), AR + V(.13, -.052, .008), AR + V(.175, -.052, .009)],
     [(.04, .046), (.038, .052), (.032, .052), (.025, .046), (.015, .032)], seg=16, hint=UP)
shoes.extend(s1)
shoes.extend(s1.mirror_z())
shoe_ob = to_obj(shoes, 'shoes', [M['shoe']])
so = Geo()
s2 = Geo()
sp = [AR + V(-.066, -.062, 0), AR + V(0, -.068, 0), AR + V(.09, -.068, .004), AR + V(.18, -.064, .009)]
tube(s2, sp, [(.012, .046), (.012, .054), (.012, .054), (.01, .036)], seg=12, hint=UP, caps=('round', 'round'))
for k in range(4):  # cadarço violeta
    p = AR + V(.02 + k * .025, -.002 - k * .012, 0)
    tube(s2, [p + V(0, 0, -.026), p + V(.008, .006, 0), p + V(0, 0, .026)], [.0035] * 3, seg=6, mat=1)
so.extend(s2)
so.extend(s2.mirror_z())
sole_ob = to_obj(so, 'soles', [M['sole'], M['violet']])

# ------------------------------------------------------------------ Lâmina Elisiana (só para as prévias): curva, guarda de cesto, fio de elisita
BL = .86


def elisian():
    k = Geo()
    n = 16
    pts, rs, hint = [], [], []
    for i in range(n + 1):
        t = i / n
        pts.append(V(-.06 * t * t, .03 + BL * t, 0))
        rs.append((.004 * (1 - .4 * t) + .0006, .014 * (1 - .5 * t ** 2) + .001))
    tube(k, pts, rs, seg=4, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)
    for j, ph in enumerate((-1.1, -.55, 0, .55, 1.1)):  # barras do cesto
        bar = [V(.014, .02, 0)]
        for tt in (.25, .5, .75, 1.0):
            a = ph * math.sin(math.pi * tt)
            bar.append(V(.02 + .05 * math.sin(math.pi * tt) * math.cos(a), .02 - .14 * tt, .05 * math.sin(math.pi * tt) * math.sin(a)))
        tube(k, bar, [.0032] * 5, seg=6, mat=1)
    tube(k, [V(0, .022, -.04), V(0, .024, 0), V(0, .022, .04)], [.006] * 3, seg=8, mat=1)
    gp = [V(.002 * math.sin(math.pi * j / 6), -.006 - .13 * j / 6, 0) for j in range(7)]
    tube(k, gp, [.011 - .0015 * math.sin(math.pi * j / 6) for j in range(7)], seg=10, caps=('flat', 'flat'), mat=2)
    ellipsoid(k, V(0, -.148, 0), (.014, .018, .014), mat=1)
    return k


def sword_frame(origin, ydir, xdir):
    y = nrm(ydir)
    x = nrm(xdir - y * xdir.dot(y))
    z = x.cross(y)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = origin
    return Mx


ep_ob = to_obj(elisian(), 'elisian', [M['blade'], M['iron'], M['grip']])

# ------------------------------------------------------------------ traços de tinta
bv_jac, bv_hair, bv_pants, bv_shoe = A.bvh_of(jac_ob), A.bvh_of(hair_ob), A.bvh_of(pants_ob), A.bvh_of(shoe_ob)
st_jac, st_hair, st_pants, st_shoe = Geo(), Geo(), Geo(), Geo()
JN = lambda p: V(p.x - torso_at(min(p.y, 1.46))[0], 0, p.z)
for s in (1, -1):
    stroke(st_jac, bv_jac, [jac_pt(1.2, 1.25 * s, .002), jac_pt(1.1, 1.15 * s, .002), jac_pt(1.0, 1.22 * s, .002)], .0028, nfn=JN)
    stroke(st_jac, bv_jac, [jac_pt(1.4, .9 * s, .002), jac_pt(1.33, 1.15 * s, .002), jac_pt(1.27, 1.4 * s, .002)], .0026, nfn=JN)
    for a0 in (.6, 1.9, 2.6):  # pregas do elástico da barra
        stroke(st_jac, bv_jac, [jac_pt(1.03, a0 * s, .004), jac_pt(.99, (a0 + .03) * s, .004), jac_pt(.965, (a0 + .05) * s, .004)], .0024, n=10, nfn=JN)
    for ph in (-.7, .5):
        pp = []
        for tt in (.05, .13, .21):
            c = SR + DA * tt
            ref = V(0, .25, 1)
            o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
            pp.append(c + o_ * .1)
        stroke(st_jac, bv_jac, [mirror(p) if s < 0 else p for p in pp], .0026)
    for ph in (-.4, .3):
        c = ER + DA * .01
        ref = V(-1, 0, 0)
        o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
        pp = [c - DA * .03 + o_ * .08, c + o_ * .09, c + DA * .03 + o_ * .08]
        stroke(st_jac, bv_jac, [mirror(p) if s < 0 else p for p in pp], .0022, n=10)
    kn, hp, an = (KR, HIPR, AR) if s > 0 else (KL, HIPL, AL)
    for ph in (-.5, .6):
        c = kn + (hp - kn) * .2
        pp = [c + V(.09, .03, ph * .05 * s), c + V(.095, -.005, ph * .065 * s), c + V(.085, -.035, ph * .05 * s)]
        stroke(st_pants, bv_pants, pp, .0024, n=10)
    for t_ in (.25, .45):  # vincos acima do tênis
        c = an + (kn - an) * t_
        pp = [c + V(.05, .01, -.03 * s), c + V(.058, -.004, 0), c + V(.05, .008, .03 * s)]
        stroke(st_pants, bv_pants, pp, .0022, n=10)
    stroke(st_shoe, bv_shoe, [an + V(.02, -.03, .05 * s), an + V(.08, -.042, .05 * s), an + V(.15, -.05, .035 * s)], .0024, n=12)
for pts_ in hstrokes:
    stroke(st_hair, bv_hair, pts_, .0024, n=16)
SJ = to_obj(st_jac, 'ink_jacket', [INK], recalc=False)
SP = to_obj(st_pants, 'ink_pants', [INK], recalc=False)
SS = to_obj(st_shoe, 'ink_shoes', [INK], recalc=False)
SHr = to_obj(st_hair, 'ink_hair', [M['hairln']], recalc=False)

# ------------------------------------------------------------------ sombras desenhadas
A.set_normals(hair_ob, lambda p: p - HAC)
A.smooth_normals(body, iters=10)
A.smooth_normals(jac_ob, iters=40)
A.smooth_normals(pants_ob, iters=40)
A.smooth_normals(hands_ob, iters=4)
A.smooth_normals(shoe_ob, iters=6)
A.smooth_normals(scarf_ob, iters=8)

for ob, t in ((body, .0045), (shoe_ob, .0045), (sole_ob, .003), (hands_ob, .003), (brac_ob, .003), (head_ob, .0046), (hair_ob, .0048),
              (jac_ob, .0046), (pants_ob, .0048), (pocket_ob, .003), (knee_ob, .0035), (scarf_ob, .004), (trim_ob, .0018),
              (zip_ob, .0015), (ep_ob, .0018)):
    A.add_outline(ob, t * OLK)

# ------------------------------------------------------------------ armadura + pesos
TOP = HEAD + V(0, .15, 0)
defs = [('hips', None, PEL + V(0, -.06, 0), BASE, FWD), ('spine', 'hips', BASE, NECK, FWD), ('neck', 'spine', NECK, HEAD, FWD),
        ('head', 'neck', HEAD, TOP, FWD)]
for s, (sh_, el, wr, hd, hp, kn, an, to) in (('R', (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    defs += [('upperarm.' + s, 'spine', sh_, el, FWD), ('forearm.' + s, 'upperarm.' + s, el, wr, FWD),
             ('hand.' + s, 'forearm.' + s, wr, wr + (wr - el).normalized() * .09, FWD),
             ('thigh.' + s, 'hips', hp, kn, FWD), ('shin.' + s, 'thigh.' + s, kn, an, FWD), ('foot.' + s, 'shin.' + s, an, to, UP)]
for i in range(CH_N):  # corrente do cachecol, presa ao tronco
    defs.append((f'ch0s{i}', 'spine' if i == 0 else f'ch0s{i - 1}', CH[i], CH[i + 1], FWD))
rig = A.make_armature(defs)
BW = [('hips', PEL + V(0, -.08, 0), BASE, .15, 0), ('spine', BASE, NECK, .15, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .055, 0),
      ('head', HEAD, TOP, .1, 0)]
for s, sg_, pts in (('R', 1, (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', -1, (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    sh_, el, wr, hd, hp, kn, an, to = pts
    BW += [('upperarm.' + s, sh_, el, .06, sg_), ('forearm.' + s, el, wr, .048, sg_), ('hand.' + s, wr, hd + (hd - wr) * .6, .045, sg_),
           ('thigh.' + s, hp, kn, .09, sg_), ('shin.' + s, kn, an, .055, sg_), ('foot.' + s, an, to, .04, sg_)]
JR = {'upperarm.R': .11, 'upperarm.L': .11, 'forearm.R': .1, 'forearm.L': .1, 'spine': .16, 'hips': .22, 'thigh.R': .1, 'thigh.L': .1}
PR = {'hips': .2, 'thigh.R': .12, 'thigh.L': .12, 'shin.R': .08, 'shin.L': .08}
SBW = [('neck', NECK + V(0, -.02, 0), NECK + V(0, .1, 0), .06, 0), ('spine', BASE + V(0, .3, 0), NECK, .1, 0)] + \
      [(f'ch0s{i}', CH[i], CH[i + 1], .05, 0) for i in range(CH_N)]
for ob in (body, hands_ob, brac_ob, shoe_ob, sole_ob, SS, knee_ob):
    A.weigh(ob, rig, BW)
for ob in (jac_ob, SJ, trim_ob, zip_ob):
    A.weigh(ob, rig, BW, rad=JR)
for ob in (pants_ob, SP, pocket_ob):
    A.weigh(ob, rig, BW, top=3, power=4, rad=PR)
A.weigh(scarf_ob, rig, SBW, top=2, power=4)
for ob in (head_ob, face_ob, hair_ob, SHr):
    A.weigh(ob, rig, BW, rigid='head')
A.weigh(ep_ob, rig, BW, rigid='hand.R')

if GLB:
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(not (LITE and ob.name == 'elisian'))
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


def pose(pel, yaw, tw, lean, fr, fl, hand, D, look, lh='hip', wind=V(0, 0, 0)):
    """mesma conta do site; lh 'hip' (mão na cintura) ou 'grip' (duas mãos)"""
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
    lhp = pel + qP @ V(.04, .02, -.22) if lh == 'hip' else hand - D * .105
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
    P = chain_pts(base, qC, wind)
    for i in range(CH_N):
        J[f'ch0s{i}'] = (P[i], P[i + 1], None)
    A.pose_bones(rig, J)
    return hR, head


# guarda livre: lâmina baixa numa mão, a outra na cintura, pronto para trocar de escola
set_face('calm')
sc.render.resolution_x, sc.render.resolution_y = 1100, 1400
D = dirA(25, -30)
hR, head = pose(V(0, .9, 0), 15, 0, 4, (.28, .1, 5), (-.3, -.12, -20), V(.34, .98, .2), D, V(1, -.08, -.1), wind=V(-.1, .25, .15))
hold(hR, D, V(0, 1, 0))
ep_ob.hide_render = False
A.camera(V(2.4, 1.25, 2.4), V(.05, 1.0, 0), lens=36)
A.render(os.path.join(OUT, 'livre_34.png'))

# Kaeshi: o corte que volta pelo outro lado, com as duas mãos
set_face('shout')
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
D = dirA(-20, -28)
hR, head = pose(V(.3, .84, 0), 0, 18, 14, (.66, .1, 0), (-.32, -.1, -15), V(.75, 1.0, 0), D, V(1, -.25, -.05), lh='grip',
                wind=V(-.5, .35, .2))
hold(hR, D, V(0, 1, 0))
A.camera(V(2.6, 1.25, 2.6), V(.35, .95, 0), lens=32)
A.render(os.path.join(OUT, 'kaeshi_34.png'))
A.camera(head + V(.6, -.04, .3), head + V(0, -.02, 0), lens=80)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'kaeshi_face.png'))
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(2.6, 1.25, 2.6), V(.35, .95, 0), lens=32)
A.render(os.path.join(OUT, 'kaeshi_ink.png'))
print('PRONTO')
