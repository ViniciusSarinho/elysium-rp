"""Esgrimista da Salle Elisíos (épée) no traço de anime de ação.

Desenho original: veste branca de esgrima com gola alta e debruns grená (a cor da escola), calção até o joelho,
meias brancas, luvas (a da mão armada com punho alto) e cabelo claro preso num rabo de cavalo alto com laço.
Mesmo esqueleto do site + cinco ossos no rabo de cavalo, que o site move como uma corrente (balança com o golpe).

uso: blender -b --factory-startup -P build_salle.py -- <pasta_saida> <pasta_rostos> [arquivo.glb]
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
    p = os.path.join(FACES, f'face_salle_{expr}.png') if FACES else None
    return p if p and os.path.exists(p) else None


A.reset()
A.setup_scene()

M = {
    'skin': A.toon('skin', '#f9e0d0', '#e8b2a2', .36),
    'jac': A.toon('jac', '#f8f7f3', '#c3c5d8', .38),
    'pants': A.toon('pants', '#f4f3ef', '#bdbfd2', .38),
    'sock': A.toon('sock', '#f7f6f2', '#c7c8d8', .38),
    'shoe': A.toon('shoe', '#2b2531', '#141018', .38, hi='#5c5269', hi_thr=.97),
    'glove': A.toon('glove', '#eeede8', '#b4b3c4', .38),
    'red': A.toon('red', '#b3303f', '#6c1726', .38),
    'hair': A.toon('hair', '#eed592', '#c39350', .4, hi='#fff4d2', hi_thr=.94),
    'blade': A.toon('blade', '#eef2f6', '#9ba6ba', .45, hi='#ffffff', hi_thr=.9),
    'iron': A.toon('iron', '#c9ccd6', '#7c8091', .4, hi='#ffffff', hi_thr=.95),
    'grip': A.toon('grip', '#3a2a2e', '#1c1417', .38),
    'skin_sh': A.flat('skin_sh', '#e8b2a2'),
    'ink': A.flat('ink', '#1a141d'),
    'hairln': A.flat('hairln', '#9c6a33'),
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

# rabo de cavalo: a mesma corrente do site (cabeça, ponto (-.1,.07,0), 5 elos de .08, gravidade .9, recuo .4)
CH_AT, CH_N, CH_LEN, CH_GV, CH_BK = V(-.1, .07, 0), 5, .08, .9, .4


def chain_pts(head, qH=Matrix.Identity(3), extra=V(0, 0, 0)):
    p = head + qH @ CH_AT
    back = qH @ V(-1, 0, 0)
    back.y = 0
    back = nrm(back)
    P = [p]
    for i in range(CH_N):
        d = nrm(V(0, -CH_GV, 0) + back * CH_BK * (1 - i * .08) + extra * (1 + i * .25))
        p = p + d * CH_LEN
        P.append(p)
    return P


CH = chain_pts(HEAD)


def ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ corpo (só aparecem pescoço e pernas; o resto fica sob a roupa)
g = Geo()
torso = [(.80, 0, .075, .12), (.85, 0, .106, .158), (.92, 0, .112, .166), (.99, 0, .097, .142), (1.06, .004, .084, .11),
         (1.14, .008, .086, .11), (1.22, .014, .098, .128), (1.30, .016, .106, .146), (1.37, .01, .1, .158),
         (1.43, 0, .088, .152), (1.48, -.006, .064, .098), (1.51, -.008, .05, .058)]
tube(g, [V(x, y, 0) for y, x, _, _ in torso], [(d, w) for _, _, d, w in torso], seg=24, hint=FWD)
sh = Geo()
tube(sh, [SR + DA * (k / 5 * .29) for k in range(6)], [.05, .052, .05, .045, .04, .037], seg=14)
tube(sh, [ER + DA * (k / 5 * .265) for k in range(6)], [.04, .044, .041, .036, .031, .027], seg=14)
tube(sh, [HIPR + V(0, .03, 0) + DL * (k / 5 * .47) for k in range(6)], [.088, .088, .08, .07, .06, .052], seg=18)
tube(sh, [KR + DL * (k / 6 * .43) for k in range(7)], [.05, .056, .053, .045, .037, .032, .031], seg=18)
foot = [AR + V(-.042, -.025, 0), AR + V(.01, -.04, 0), AR + V(.08, -.05, .004), AR + V(.15, -.055, .008)]
tube(sh, foot, [(.034, .034), (.032, .041), (.025, .039), (.017, .03)], seg=16, hint=UP)
g.extend(sh)
g.extend(sh.mirror_z())
tube(g, [NECK + V(-.004, -.05, 0), NECK + V(.006, .06, 0), HEAD + V(-.008, -.045, 0)], [.05, .045, .043], seg=20)
body = to_obj(g, 'body', [M['skin'], M['sock'], M['shoe'], M['skin_sh']])
A.remesh(body, voxel=.0045, smooth_iter=8, smooth_fac=.6, target=Q(9000, 4000))
bm = bmesh.new()
bm.from_mesh(body.data)
gone = [f for f in bm.faces if .52 < A.S(f.calc_center_median()).y < 1.47 or
        (A.S(f.calc_center_median()).y >= 1.47 and abs(A.S(f.calc_center_median()).z) > .1)]
bmesh.ops.delete(bm, geom=gone, context='FACES')
bm.to_mesh(body.data)
bm.free()
for p in body.data.polygons:
    c = A.S(p.center)
    p.material_index = 1 if c.y < .6 else 3

# sapatilhas de esgrima: peça própria por cima do pé (borda limpa)
shoes = Geo()
sh1 = Geo()
tube(sh1, [AR + V(-.052, -.03, 0), AR + V(-.01, -.042, 0), AR + V(.06, -.054, .004), AR + V(.13, -.06, .008), AR + V(.168, -.062, .009)],
     [(.032, .039), (.033, .046), (.028, .046), (.021, .039), (.012, .026)], seg=16, hint=UP)
sh1.add([AR + V(-.055, -.064, -.03), AR + V(.17, -.07, -.025), AR + V(.17, -.07, .03), AR + V(-.055, -.064, .032)], [(0, 1, 2, 3), (3, 2, 1, 0)])
shoes.extend(sh1)
shoes.extend(sh1.mirror_z())
shoe_ob = to_obj(shoes, 'shoes', [M['shoe']])

# ------------------------------------------------------------------ luvas: direita fechada no cabo, esquerda aberta e erguida
def hand_geo(curl, spread=0.0, thumb_open=0.0):
    h = Geo()
    ellipsoid(h, V(0, .043, 0), (.017, .044, .037), seg=16, rings=10)
    for k, (z, ls, r) in enumerate(((.024, (.029, .021, .018), .0084), (.0085, (.032, .023, .019), .0088),
                                    (-.007, (.03, .022, .018), .0084), (-.022, (.025, .018, .016), .0076))):
        p = V(-.002, .08, z)
        d = nrm(V(0, 1, (k - 1.5) * spread))
        pts = [p - d * .01, p]
        for L, ang in zip(ls, curl):
            d = Quaternion((0, 0, 1), math.radians(ang)) @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts, [r] * (len(pts) - 1) + [r * .85], seg=8)
    tp = [V(-.004, .017, .025), V(-.012 + thumb_open * .006, .043, .044 + thumb_open * .008),
          V(-.022 + thumb_open * .014, .066, .05 + thumb_open * .012), V(-.032 + thumb_open * .024, .083, .041 + thumb_open * .014)]
    tube(h, tp, [.0115, .011, .01, .0088], seg=8)
    return h


def place(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


def cuff(h, L, r0, r1, trim=True):
    """punho da luva: cone curto que sobe pelo antebraço, com debrum grená na borda"""
    pts = [V(0, .012 - L * t, 0) for t in (0, .5, 1)]
    tube(h, pts, [r0, (r0 + r1) / 2, r1], seg=16, caps=(None, None), open_ends=True)
    if trim:
        ring = [V(math.cos(a) * (r1 + .002), .012 - L, math.sin(a) * (r1 + .002)) for a in [math.tau * k / 20 for k in range(20)]]
        tube(h, ring, [.0035] * 20, seg=6, closed=True, mat=1)


hr = hand_geo((40, 58, 44))
cuff(hr, .085, .036, .05)
hl = hand_geo((14, 20, 14), spread=.06, thumb_open=1)
cuff(hl, .04, .034, .04)
hands = Geo()
hands.extend(place(hr, WR, DA, FWD))
hands.extend(place(hl, WR, DA, FWD).mirror_z())
hands_ob = to_obj(hands, 'hands', [M['glove'], M['red']])

# ------------------------------------------------------------------ cabeça feminina: maxilar suave, queixo pequeno
def head_shape(p):
    x, y, z = p.x, p.y, p.z
    u = y / .1
    if u < 0:
        k = -u
        if k < .42:
            zf = 1 - .05 * k / .42
        elif k < .76:
            zf = .95 - .14 * (k - .42) / .34
        else:
            zf = .81 - .52 * ((k - .76) / .24) ** 1.25
        z *= zf
        if x > 0:
            x *= 1 - .14 * k
            x += .02 * k * k
        else:
            x *= 1 - .42 * k
        y *= 1.11
    else:
        y *= 1.07
        z *= .95
        if x < 0:
            x *= 1.06
    if x > 0 and u > -.55:
        x *= .94
    return V(x * 1.01, y, z * .94)


SEG, RINGS = Q(64, 40), Q(48, 30)
hg = Geo()
o = ellipsoid(hg, V(0, 0, 0), (.1, .1, .1), seg=SEG, rings=RINGS)
for i in range(o, len(hg.v)):
    p = head_shape(hg.v[i])
    nb = math.exp(-((p.y + .036) / .014) ** 2 - (p.z / .009) ** 2)
    if p.x > 0:
        p.x += .005 * nb
    hg.v[i] = p
for s in (1, -1):
    ellipsoid(hg, V(-.012, -.016, .084 * s), (.011, .024, .01), seg=12, rings=8)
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

# ------------------------------------------------------------------ cabelo: franja de lado, mechas ao lado do rosto, puxado para o rabo
def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.04, math.sin(e) * rad * 1.1 + .014, math.cos(e) * math.sin(a) * rad * .99)


hair = Geo()
hstrokes = []
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.104 * 1.06, .104 * 1.2, .104 * .98), seg=Q(40, 30), rings=Q(26, 20))
keep = Geo()
for f in cap.f:
    if all(cap.v[i].y > -.015 or cap.v[i].x < -.03 for i in f) and all(cap.v[i].y > -.07 for i in f):
        keep.f.append(f)
keep.v, keep.m = cap.v, [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.012, .016, 0)) @ Matrix.Rotation(.3, 4, 'Z'))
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


# franja varrida para a esquerda dela (Z negativo), uma mecha mais longa sobre o olho direito
for az, el, dz, L, w in ((-36, 46, -.55, .095, .036), (-17, 52, -.5, .11, .042), (2, 55, -.42, .118, .046),
                         (20, 53, -.3, .118, .044), (37, 47, -.12, .108, .038)):
    p0 = at(az, el)
    lock(hair, p0, nrm(p0), V(.6, -1, dz), L, w, bend=.16, twist=V(1, 0, 0), curl=-.1, line=True)
for s in (1, -1):  # mechas longas ao lado do rosto, até a altura do queixo
    p0 = at(87 * s, 8)
    lock(hair, p0, nrm(p0), V(.2, -1, -.03 * s), .2, .027, bend=.12, twist=V(1, 0, 0), curl=.05, line=True, n=12)
    p0 = at(64 * s, 28)
    lock(hair, p0, nrm(p0), V(.32, -1, .2 * s), .12, .03, bend=.15, twist=V(1, 0, 0))
# mechas do alto puxadas para trás, até o laço (dão volume e o desenho dos fios)
TIE_L = (V(-.1, .07, 0))
for az, el, L, w in ((-50, 50, .13, .05), (-22, 64, .14, .055), (8, 70, .14, .055), (36, 62, .14, .052), (62, 46, .12, .048),
                     (-75, 32, .12, .046), (85, 30, .12, .046)):
    p0 = at(az, el, .104)
    lock(hair, p0, nrm(p0), nrm(TIE_L + V(0, .03, 0) - p0), L, w * 1.1, bend=0.0, twist=nrm(p0), th=.5, curl=.05)
hair.xform(HM())
HAC = HEAD + V(-.03, .03, 0) * HS
# fios puxados da testa e das têmporas até o laço
TIE = CH[0]
for az, el in ((-60, 40), (-25, 62), (10, 66), (45, 60), (75, 38), (120, 48), (-120, 48), (180, 52)):
    p0 = HEAD + at(az, el, .108) * HS
    mid = HEAD + at(az * .5 + (180 if abs(az) > 90 else 0) * 0, 78, .112) * HS
    hstrokes.append([p0, p0.lerp(mid, .5) + nrm(p0 - HAC) * .004, mid.lerp(TIE, .4), TIE + V(.02, .005, 0)])

# rabo de cavalo: base volumosa presa na cabeça + mechas que seguem a corrente
pony = Geo()
puff_dir = nrm(V(-.6, .75, 0))
for dz, L, w in ((-.02, .075, .036), (.02, .075, .036), (0, .085, .04)):
    pony_p = TIE + V(.01, -.005, dz)
    tube(pony, [pony_p, pony_p + puff_dir * L * .5 + V(-.01, 0, dz * .5), pony_p + puff_dir * L * .7 + V(-.04, -.03, dz)],
         [(w * .5, w), (w * .55, w * 1.1), (w * .4, w * .8)], seg=8, hint=V(0, 0, 1))
PC = [CH[0] + V(-.035, .04, 0)] + CH[1:] + [CH[-1] + nrm(CH[-1] - CH[-2]) * .07]
for k, (oz, ox, w, ext) in enumerate(((0, 0, .052, 1.0), (.024, .01, .04, .9), (-.024, .01, .04, .93), (.012, -.018, .036, .8),
                                      (-.012, -.018, .036, .84), (.034, -.006, .028, .7), (-.034, -.006, .028, .74))):
    pts, rs = [], []
    n = 16
    for i in range(n + 1):
        t = i / n * ext
        u = t * (len(PC) - 1)
        j = min(int(u), len(PC) - 2)
        f = u - j
        c = PC[j].lerp(PC[j + 1], f)
        bulge = (math.sin(math.pi * min(1, t * 1.25)) * .6 + .4) * 1.45
        wave = .018 * math.sin(math.tau * t * .9 + k)
        pts.append(c + V(ox * bulge + wave, 0, oz * bulge + wave * .4))
        ww = w * 1.15 * (1 - (i / n)) ** .7 * (.75 + .5 * math.sin(math.pi * min(1, i / n * 1.4))) + .0005
        rs.append((ww * .55, ww))
    tube(pony, pts, rs, seg=6, hint=V(1, 0, 0), caps=('flat', 'flat'))
    if k < 3:
        hstrokes.append([pts[i] + V(.022, 0, oz * .3) for i in range(3, int(n * ext) - 2, 2)])

# laço grená no alto do rabo de cavalo
ribbon = Geo()
ring = [TIE + V(.004, .004, 0) + Matrix.Rotation(.55, 3, 'Z') @ V(0, math.cos(a) * .026, math.sin(a) * .03) for a in [math.tau * k / 16 for k in range(16)]]
tube(ribbon, ring, [(.004, .011)] * 16, seg=6, hint=nrm(V(.5, .85, 0)), closed=True)
for s in (1, -1):
    lp = [TIE + V(-.01, .008, .008 * s), TIE + V(-.02, .045, .05 * s), TIE + V(-.035, .012, .07 * s), TIE + V(-.018, -.004, .012 * s)]
    tube(ribbon, lp, [(.003, .016), (.003, .02), (.003, .018), (.003, .012)], seg=6, hint=V(1, 0, 0), caps=('flat', 'flat'))
    tl = [TIE + V(-.02, -.01, .01 * s), TIE + V(-.05, -.06, .03 * s), TIE + V(-.07, -.12, .025 * s), TIE + V(-.085, -.17, .035 * s)]
    tube(ribbon, tl, [(.0025, .014), (.0025, .015), (.0025, .014), (.0025, .012)], seg=6, hint=V(1, 0, 0), caps=('flat', 'flat'))

hair_ob = to_obj(hair, 'hair', [M['hair']])
pony_ob = to_obj(pony, 'pony', [M['hair']])
ribbon_ob = to_obj(ribbon, 'ribbon', [M['red']])

# ------------------------------------------------------------------ veste de esgrima: justa, gola alta, saia curta que abre na cintura
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys_ = sorted(TOR)
    y = min(max(y, ys_[0]), ys_[-1])
    for a, b in zip(ys_, ys_[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys_[-1]]


Y_COL = 1.49  # começo da gola


def jac_pt(y, a, extra=0.0):
    if y > Y_COL:  # gola em pé
        t = (y - Y_COL) / .095
        d, w = .058 - .004 * t, .062 - .004 * t
        return V(.004 + math.cos(a) * (d + extra), y, math.sin(a) * (w + extra))
    x0, d, w = torso_at(min(y, 1.47))
    m = .016 + extra
    ca, sa = math.cos(a), math.sin(a)
    bust = .026 * math.exp(-((y - 1.295) / .055) ** 2) * max(0.0, ca) ** 1.5 * math.exp(-((abs(sa) - .42) / .3) ** 2)
    flare = .07 * ss(1.0, .845, y) ** 1.15
    pleat = .006 * abs(math.sin(4 * a)) * ss(.99, .86, y)
    d, w = d + m + flare + pleat, w + m + flare * .9 + pleat
    if y > 1.44:  # ombro até a base da gola
        t = (y - 1.44) / (Y_COL - 1.44)
        d, w = d + (.06 - d) * t ** 1.4, w + (.064 - w) * t ** 1.4
        x0 = x0 + (.004 - x0) * t
    return V(x0 + ca * (d + bust), y, sa * w)


JYS = [.845 + k * (Y_COL - .845) / Q(26, 18) for k in range(Q(26, 18) + 1)] + [Y_COL + .095 * k / 4 for k in range(1, 5)]
NA = Q(48, 32)
jac = Geo()
rv = []
for y in JYS:
    rv.append([jac_pt(y, math.tau * k / NA) for k in range(NA)])
jac.add([p for r in rv for p in r], [(j * NA + k, j * NA + (k + 1) % NA, (j + 1) * NA + (k + 1) % NA, (j + 1) * NA + k)
                                    for j in range(len(JYS) - 1) for k in range(NA)])
for s in (1, -1):
    sv = Geo()
    pts = [SR + V(-.005, .04, -.07), SR + DA * .02, SR + DA * .12, SR + DA * .24, ER + DA * .02, ER + DA * .11, ER + DA * .2, WR + DA * .005]
    rs = [(.062, .058), (.07, .066), (.064, .06), (.058, .054), (.053, .05), (.049, .046), (.043, .041), (.037, .036)]
    tube(sv, pts, rs, seg=Q(22, 14), hint=FWD, caps=('round', None))
    if s < 0:
        sv = sv.mirror_z()
    jac.extend(sv)
jac_ob = to_obj(jac, 'jacket', [M['jac']])
A.solidify(jac_ob, .005)

# ------------------------------------------------------------------ calção (até logo abaixo do joelho)
pg = Geo()
tube(pg, [V(0, y, 0) for y in (.8, .86, .94, 1.02, 1.08)], [(.105, .15), (.12, .172), (.122, .178), (.108, .158), (.096, .128)], seg=24, hint=FWD)
for s in (1, -1):
    hp, kn = (HIPR, KR) if s > 0 else (HIPL, KL)
    lp = [hp + V(0, -.02, 0) + (kn - hp) * t for t in (0, .3, .6, .85, 1.0)] + [kn + DL * .045]
    tube(pg, lp, [.1, .098, .086, .072, .064, .06], seg=20)
pants_ob = to_obj(pg, 'breeches', [M['pants']])
A.remesh(pants_ob, voxel=.0045, smooth_iter=10, smooth_fac=.6, target=Q(7000, 3200))

# ------------------------------------------------------------------ debruns grená: gola, fecho lateral, barra, joelhos
trim = Geo()
col_top = [jac_pt(Y_COL + .095, math.tau * k / 40, .003) for k in range(40)]
tube(trim, col_top, [.0042] * 40, seg=6, closed=True)
col_bot = [jac_pt(Y_COL + .004, math.tau * k / 40, .004) for k in range(40)]
tube(trim, col_bot, [.003] * 40, seg=6, closed=True)
hem = [jac_pt(.848, math.tau * k / 56, .004) for k in range(56)]
tube(trim, hem, [.0042] * 56, seg=6, closed=True)
# fecho da veste: desce da gola pelo lado esquerdo dela (lado sem a arma)
clo = [jac_pt(y, -(.55 + 1.0 * ss(1.5, .9, y)), .004) for y in [1.49 - k * (1.49 - .85) / 30 for k in range(31)]]
tube(trim, clo, [.0036] * 31, seg=6)
for s in (1, -1):
    kn = KR if s > 0 else KL
    c = kn + DL * .04
    ring = [c + V(math.cos(a) * .063, 0, math.sin(a) * .063) for a in [math.tau * k / 24 for k in range(24)]]
    tube(trim, ring, [(.009, .0045)] * 24, seg=6, hint=UP, closed=True)
trim_ob = to_obj(trim, 'trim', [M['red']])

# ------------------------------------------------------------------ épée (só para as prévias; no site a espada é a do próprio site)
BL = .88


def epee():
    k = Geo()
    n = 12
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(V(0, .025 + BL * t, 0))
        rs.append((.0045 * (1 - .65 * t) + .0006, .009 * (1 - .7 * t) + .0008))
    tube(k, pts, rs, seg=3, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)
    cup = []
    for j in range(7):
        t = j / 6
        cup.append(V(0, .02 - .028 * t ** 1.6, 0))
    tube(k, cup, [.012 + .045 * math.sin(math.pi / 2 * j / 6) for j in range(7)], seg=24, caps=(None, 'flat'), mat=1)
    gp = [V(.004 * math.sin(math.pi * j / 6), -.008 - .13 * j / 6, 0) for j in range(7)]
    tube(k, gp, [.0105 - .002 * math.sin(math.pi * j / 6) for j in range(7)], seg=10, caps=('flat', 'flat'), mat=2)
    ellipsoid(k, V(0, -.152, 0), (.014, .018, .014), mat=1)
    return k


def sword_frame(origin, ydir, xdir):
    y = nrm(ydir)
    x = nrm(xdir - y * xdir.dot(y))
    z = x.cross(y)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = origin
    return Mx


ep_ob = to_obj(epee(), 'epee', [M['blade'], M['iron'], M['grip']])

# ------------------------------------------------------------------ traços de tinta
bv_jac, bv_hair, bv_pants, bv_body = A.bvh_of(jac_ob), A.bvh_of(hair_ob), A.bvh_of(pants_ob), A.bvh_of(body)
st_jac, st_hair, st_pants, st_body = Geo(), Geo(), Geo(), Geo()
JN = lambda p: V(p.x - torso_at(min(p.y, 1.46))[0], 0, p.z)
for s in (1, -1):
    stroke(st_jac, bv_jac, [jac_pt(1.12, 1.25 * s, .002), jac_pt(1.05, 1.18 * s, .002), jac_pt(.99, 1.25 * s, .002)], .003, nfn=JN)
    stroke(st_jac, bv_jac, [jac_pt(1.255, .18 * s, .002), jac_pt(1.245, .42 * s, .002), jac_pt(1.255, .7 * s, .002)], .0022, nfn=JN)
    for a0 in (.45, 1.05, 1.7, 2.4):
        stroke(st_jac, bv_jac, [jac_pt(.975, a0 * s, .002), jac_pt(.91, (a0 + .04) * s, .002), jac_pt(.86, (a0 + .07) * s, .002)], .0026, n=12, nfn=JN)
    stroke(st_jac, bv_jac, [jac_pt(1.42, .9 * s, .002), jac_pt(1.36, 1.2 * s, .002), jac_pt(1.31, 1.42 * s, .002)], .0026, nfn=JN)
    for ph in (-.7, .5):  # dobras do braço
        pp = []
        for tt in (.04, .12, .2):
            c = SR + DA * tt
            ref = V(0, .25, 1)
            o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
            pp.append(c + o_ * .1)
        stroke(st_jac, bv_jac, [mirror(p) if s < 0 else p for p in pp], .0026)
    for ph in (-.4, .3):  # cotovelo
        c = ER + DA * .01
        ref = V(-1, 0, 0)
        o_ = Quaternion(DA, ph) @ nrm(ref - DA * ref.dot(DA))
        pp = [c - DA * .03 + o_ * .08, c + o_ * .09, c + DA * .03 + o_ * .08]
        stroke(st_jac, bv_jac, [mirror(p) if s < 0 else p for p in pp], .0022, n=10)
    kn, hp = (KR, HIPR) if s > 0 else (KL, HIPL)
    for ph in (-.5, .6):  # pregas do calção acima do joelho
        c = kn + (hp - kn) * .12
        pp = [c + V(.1, .03, ph * .05 * s), c + V(.1, -.005, ph * .065 * s), c + V(.09, -.035, ph * .05 * s)]
        stroke(st_pants, bv_pants, pp, .0024, n=10)
    stroke(st_body, bv_body, [NECK + V(.03, .1, .035 * s), NECK + V(.05, .06, .025 * s), NECK + V(.056, .03, .012 * s)], .0018, n=10)
for pts_ in hstrokes:
    stroke(st_hair, bv_hair, pts_, .0024, n=16)
SJ = to_obj(st_jac, 'ink_jacket', [INK], recalc=False)
SP = to_obj(st_pants, 'ink_breeches', [INK], recalc=False)
SB = to_obj(st_body, 'ink_body', [INK], recalc=False)
SHr = to_obj(st_hair, 'ink_hair', [M['hairln']], recalc=False)

# ------------------------------------------------------------------ sombras desenhadas
A.set_normals(hair_ob, lambda p: p - HAC)
A.set_normals(ribbon_ob, lambda p: p - (TIE + V(.03, 0, 0)))


def near_chain(p):
    best, bp = 1e9, PC[0]
    for a, b in zip(PC, PC[1:]):
        ab = b - a
        t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
        q = a + ab * t
        if (p - q).length < best:
            best, bp = (p - q).length, q
    return bp


A.set_normals(pony_ob, lambda p: (p - near_chain(p)) + V(.012, .01, 0))
A.smooth_normals(body, iters=20)
A.smooth_normals(jac_ob, iters=40)
A.smooth_normals(pants_ob, iters=40)
A.smooth_normals(hands_ob, iters=4)

for ob, t in ((body, .0045), (shoe_ob, .004), (hands_ob, .003), (head_ob, .0046), (hair_ob, .0048), (pony_ob, .0045), (ribbon_ob, .0025),
              (jac_ob, .0046), (pants_ob, .0048), (trim_ob, .002), (ep_ob, .0018)):
    A.add_outline(ob, t * OLK)

# ------------------------------------------------------------------ armadura + pesos
TOP = HEAD + V(0, .15, 0)
defs = [('hips', None, PEL + V(0, -.06, 0), BASE, FWD), ('spine', 'hips', BASE, NECK, FWD), ('neck', 'spine', NECK, HEAD, FWD),
        ('head', 'neck', HEAD, TOP, FWD)]
for s, (sh_, el, wr, hd, hp, kn, an, to) in (('R', (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    defs += [('upperarm.' + s, 'spine', sh_, el, FWD), ('forearm.' + s, 'upperarm.' + s, el, wr, FWD),
             ('hand.' + s, 'forearm.' + s, wr, wr + (wr - el).normalized() * .09, FWD),
             ('thigh.' + s, 'hips', hp, kn, FWD), ('shin.' + s, 'thigh.' + s, kn, an, FWD), ('foot.' + s, 'shin.' + s, an, to, UP)]
for i in range(CH_N):  # corrente do rabo de cavalo: o site move cada elo
    defs.append((f'ch0s{i}', 'head' if i == 0 else f'ch0s{i - 1}', CH[i], CH[i + 1], FWD))
rig = A.make_armature(defs)
BW = [('hips', PEL + V(0, -.08, 0), BASE, .15, 0), ('spine', BASE, NECK, .15, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .055, 0),
      ('head', HEAD, TOP, .1, 0)]
for s, sg_, pts in (('R', 1, (SR, ER, WR, HR, HIPR, KR, AR, TOER)), ('L', -1, (SL, EL, WL, HL, HIPL, KL, AL, TOEL))):
    sh_, el, wr, hd, hp, kn, an, to = pts
    BW += [('upperarm.' + s, sh_, el, .06, sg_), ('forearm.' + s, el, wr, .048, sg_), ('hand.' + s, wr, hd + (hd - wr) * .6, .045, sg_),
           ('thigh.' + s, hp, kn, .09, sg_), ('shin.' + s, kn, an, .055, sg_), ('foot.' + s, an, to, .04, sg_)]
JR = {'upperarm.R': .11, 'upperarm.L': .11, 'forearm.R': .1, 'forearm.L': .1, 'spine': .16, 'hips': .22, 'thigh.R': .1, 'thigh.L': .1}
PR = {'hips': .2, 'thigh.R': .12, 'thigh.L': .12, 'shin.R': .08, 'shin.L': .08}
BWP = [('head', HEAD + V(.02, 0, 0), TOP, .085, 0)] + [(f'ch0s{i}', CH[i], CH[i + 1], .05, 0) for i in range(CH_N)]
for ob in (body, hands_ob, SB, shoe_ob):
    A.weigh(ob, rig, BW)
for ob in (jac_ob, SJ, trim_ob):
    A.weigh(ob, rig, BW, rad=JR)
for ob in (pants_ob, SP):
    A.weigh(ob, rig, BW, top=3, power=4, rad=PR)
for ob in (head_ob, face_ob, hair_ob):
    A.weigh(ob, rig, BW, rigid='head')
for ob in (pony_ob, ribbon_ob, SHr):
    A.weigh(ob, rig, BWP, top=2, power=4)
A.weigh(ep_ob, rig, BW, rigid='hand.R')

if GLB:
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(not (LITE and ob.name == 'epee'))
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


def hold_epee(hR, D, E):
    if 'arm' in ep_ob.modifiers:
        ep_ob.modifiers.remove(ep_ob.modifiers['arm'])
    ep_ob.parent = None
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    ep_ob.matrix_world = C @ sword_frame(hR + D * .02, D, E) @ C.inverted()


ep_ob.hide_render = True
A.camera(V(3.1, 1.05, 0), V(0, .93, 0), lens=48)
A.render(os.path.join(OUT, 'rest_front.png'))
A.camera(V(-2.0, 1.2, -2.4), V(0, .98, 0), lens=48)
A.render(os.path.join(OUT, 'rest_back.png'))
A.camera(HEAD + V(.62, .02, -.36), HEAD + V(0, -.02, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'rest_face.png'))


def rotY(deg):
    return Matrix.Rotation(math.radians(deg), 3, 'Y')


def rotZ(deg):
    return Matrix.Rotation(math.radians(deg), 3, 'Z')


def pose(pel, yaw, tw, lean, fr, fl, hand, D, look, lh_local, pony_wind=V(0, 0, 0)):
    """mesma conta do site: bacia, tronco, pés por IK, mão armada e mão livre"""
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
    lh = base + qC @ lh_local
    eL, hL = A.ik2(sL, lh, .29, .33, sL + qC @ V(-.25, -.55, -.45))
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
    z = nrm(look)
    y = nrm(qC @ UP - z * (qC @ UP).dot(z))
    qH = Matrix((z, y, z.cross(y))).transposed()  # colunas: frente, cima, lado (como o site)
    P = chain_pts(head, qH, pony_wind)
    for i in range(CH_N):
        J[f'ch0s{i}'] = (P[i], P[i + 1], None)
    A.pose_bones(rig, J)
    return hR, head


# en garde: de perfil, braço armado à frente, mão livre erguida atrás
set_face('focus')
sc.render.resolution_x, sc.render.resolution_y = 1100, 1400
D = nrm(V(math.cos(math.radians(8)), math.sin(math.radians(8)), 0))
hR, head = pose(V(0, .88, 0), 55, 12, 2, (.3, .02, 0), (-.4, -.02, -85), V(.5, 1.1, .1), D, V(1, -.04, -.12), V(-.2, .62, -.3))
hold_epee(hR, D, V(0, 0, -1))
ep_ob.hide_render = False
A.camera(V(1.5, 1.1, -2.6), V(.2, 1.02, 0), lens=36)
A.render(os.path.join(OUT, 'garde_34.png'))

# fente: o avanço longo e a estocada
set_face('shout')
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
D = nrm(V(1, .05, -.04))
hR, head = pose(V(.42, .76, 0), 55, 14, 9, (.92, .02, 0), (-.28, -.06, -85), V(.66, 1.2, .04), D, V(1, -.06, -.05),
                V(-.22, .5, -.32), pony_wind=V(-.45, .12, .08))
hold_epee(hR, D, V(0, 0, -1))
A.camera(V(2.9, 1.15, -2.0), V(.45, .95, 0), lens=34)
A.render(os.path.join(OUT, 'fente_34.png'))
A.camera(head + V(.6, -.02, -.22), head + V(0, -.015, 0), lens=85)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'fente_face.png'))
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(2.9, 1.15, -2.0), V(.45, .95, 0), lens=34)
A.render(os.path.join(OUT, 'fente_ink.png'))
print('PRONTO')
