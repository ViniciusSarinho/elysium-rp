"""Caçador da Ordem do Montante no traço de anime de ação.

Desenho original: grandalhão de gibão acolchoado claro (gambeson, com os gomos da costura), capuz verde caído
sobre os ombros com a barra recortada (a cor da Ordem), ombreiras de couro em lâminas com rebites, braçais e
manoplas de couro, faixa verde amarrada no quadril, cinto com bolsas, calça presa em botas pesadas e joelheiras
de aço. Cabelo curto espetado para trás, barba curta no maxilar e Marcas de Caça (cicatrizes de garra) no rosto.
Mesmo esqueleto do site (16 ossos).

uso: blender -b --factory-startup -P build_montante.py -- <pasta_saida> <pasta_rostos> [arquivo.glb]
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
    p = os.path.join(FACES, f'face_montante_{expr}.png') if FACES else None
    return p if p and os.path.exists(p) else None


A.reset()
A.setup_scene()

M = {
    'skin': A.toon('skin', '#eabf9e', '#cb9172', .36),
    'gamb': A.toon('gamb', '#e8dfca', '#ae9f82', .4),
    'leather': A.toon('leather', '#64412b', '#2f1d12', .4, hi='#9c6f4c', hi_thr=.95),
    'green': A.toon('green', '#5a8046', '#2d4823', .4, hi='#93b77a', hi_thr=.96),
    'pants': A.toon('pants', '#6c6652', '#3d392d', .4),
    'boot': A.toon('boot', '#3a2c25', '#18110d', .4, hi='#6f5a4c', hi_thr=.95),
    'steel': A.toon('steel', '#c6cad2', '#6f7482', .42, hi='#ffffff', hi_thr=.93),
    'hair': A.toon('hair', '#76442a', '#3a1e10', .4, hi='#c07e52', hi_thr=.94),
    'blade': A.toon('blade', '#eef2f6', '#9ba6ba', .45, hi='#ffffff', hi_thr=.9),
    'iron': A.toon('iron', '#b8bcc6', '#6c7080', .4, hi='#ffffff', hi_thr=.95),
    'grip': A.toon('grip', '#3a2a22', '#1c1410', .38),
    'skin_sh': A.flat('skin_sh', '#cb9172'),
    'ink': A.flat('ink', '#1a141d'),
    'hairln': A.flat('hairln', '#b07450'),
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


def frame(axis):
    """dois vetores perpendiculares a um eixo"""
    ax = nrm(axis)
    ref = V(1, 0, 0) if abs(ax.x) < .9 else V(0, 1, 0)
    u = nrm(ref - ax * ref.dot(ax))
    return u, ax.cross(u)


def dome(g, c, axis, r, depth, th_max=1.75, seg=24, rings=8, mat=0, flat=1.0):
    """casca em forma de cúpula (ombreira, joelheira): eixo = topo da cúpula"""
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


# ------------------------------------------------------------------ corpo: só o pescoço aparece
g = Geo()
tube(g, [NECK + V(-.004, -.05, 0), NECK + V(.006, .06, 0), HEAD + V(-.008, -.045, 0)], [.058, .052, .048], seg=20)
body = to_obj(g, 'body', [M['skin']])

# ------------------------------------------------------------------ manoplas de couro: direita fechada no cabo, esquerda também (duas mãos)
def hand_geo(curl, spread=0.0, thumb_open=0.0):
    h = Geo()
    ellipsoid(h, V(0, .044, 0), (.02, .048, .042), seg=16, rings=10)
    for k, (z, ls, r) in enumerate(((.026, (.031, .023, .02), .0098), (.0095, (.034, .025, .021), .0102),
                                    (-.007, (.032, .024, .02), .0098), (-.024, (.027, .02, .018), .009))):
        p = V(-.002, .085, z)
        d = nrm(V(0, 1, (k - 1.5) * spread))
        pts = [p - d * .01, p]
        for L, ang in zip(ls, curl):
            d = Quaternion((0, 0, 1), math.radians(ang)) @ d
            p = p + d * L
            pts.append(p)
        tube(h, pts, [r] * (len(pts) - 1) + [r * .85], seg=8)
    tp = [V(-.004, .017, .028), V(-.012 + thumb_open * .006, .045, .049 + thumb_open * .008),
          V(-.022 + thumb_open * .014, .07, .055 + thumb_open * .012), V(-.032 + thumb_open * .024, .088, .045 + thumb_open * .014)]
    tube(h, tp, [.013, .0125, .0115, .01], seg=8)
    return h


def place(h, wrist, d, fwd):
    y = nrm(d)
    z = nrm(fwd - y * fwd.dot(y))
    x = y.cross(z)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = wrist
    h.xform(Mx)
    return h


hr = hand_geo((40, 58, 44))
hl = hand_geo((40, 58, 44))
hands = Geo()
hands.extend(place(hr, WR, DA, FWD))
hands.extend(place(hl, WR, DA, FWD).mirror_z())
hands_ob = to_obj(hands, 'hands', [M['leather']])

# braçais de couro com duas tiras de aço
brac = Geo()
for s in (1, -1):
    b1 = Geo()
    tube(b1, [ER + DA * t for t in (.07, .14, .21, .27)], [.056, .057, .054, .05], seg=18, caps=(None, None), open_ends=True)
    for t in (.1, .23):
        c = ER + DA * t
        u, v = frame(DA)
        ring = [c + (u * math.cos(a) + v * math.sin(a)) * .059 for a in [math.tau * k / 20 for k in range(20)]]
        tube(b1, ring, [.0045] * 20, seg=6, closed=True, mat=1)
    brac.extend(b1 if s > 0 else b1.mirror_z())
brac_ob = to_obj(brac, 'bracers', [M['leather'], M['steel']])

# ------------------------------------------------------------------ cabeça masculina com maxilar mais largo
def head_shape(p):
    x, y, z = p.x, p.y, p.z
    u = y / .1
    if u < 0:
        k = -u
        if k < .42:
            zf = 1 - .03 * k / .42
        elif k < .76:
            zf = .97 - .07 * (k - .42) / .34
        else:
            zf = .9 - .46 * ((k - .76) / .24) ** 1.0
        z *= zf
        if x > 0:
            x *= 1 - .1 * k
            x += .03 * k * k
        else:
            x *= 1 - .4 * k
        y *= 1.17
    else:
        y *= 1.05
        z *= .97
        if x < 0:
            x *= 1.08
    if x > 0 and u > -.55:
        x *= .94
    return V(x * 1.02, y, z * .97)


SEG, RINGS = Q(64, 40), Q(48, 30)
hg = Geo()
o = ellipsoid(hg, V(0, 0, 0), (.1, .1, .1), seg=SEG, rings=RINGS)
for i in range(o, len(hg.v)):
    p = head_shape(hg.v[i])
    nb = math.exp(-((p.y + .03) / .016) ** 2 - (p.z / .012) ** 2)
    if p.x > 0:
        p.x += .009 * nb
    hg.v[i] = p
for s in (1, -1):
    ellipsoid(hg, V(-.012, -.014, .089 * s), (.012, .027, .011), seg=12, rings=8)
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

# barba curta: casca sobre o maxilar e o queixo, deixando a boca livre
BRS, BRR = Q(56, 40), Q(44, 30)
bvv, bidx = [], {}


def in_beard(p):
    az = abs(p.z)
    yth = -.099 + .03 * ss(.03, .075, az)
    return p.y < yth and p.x > -.005 and p.y > -.14


bverts = []
for j in range(1, BRR):
    th = math.pi * j / BRR
    for k in range(BRS):
        a = math.tau * k / BRS
        bverts.append(head_shape(V(math.sin(th) * math.cos(a) * .1, math.cos(th) * .1, math.sin(th) * math.sin(a) * .1)))
bf_ = []
for j in range(BRR - 2):
    for k in range(BRS):
        k1 = (k + 1) % BRS
        q = (j * BRS + k, j * BRS + k1, (j + 1) * BRS + k1, (j + 1) * BRS + k)
        if all(in_beard(bverts[i]) for i in q):
            bf_.append(q)
bused = sorted({i for f in bf_ for i in f})
brm = {i: n for n, i in enumerate(bused)}
beard = Geo()
beard.add([bverts[i] + nrm(bverts[i] - V(0, -.02, 0)) * (.0045 + .004 * ss(-.1, -.13, bverts[i].y)) for i in bused],
          [tuple(brm[i] for i in f) for f in bf_])
beard.xform(HM())
beard_ob = to_obj(beard, 'beard', [M['hair']])
A.solidify(beard_ob, .003)

# ------------------------------------------------------------------ cabelo curto espetado para trás, laterais raspadas
def at(az, el, rad=.1):
    a, e = math.radians(az), math.radians(el)
    return V(math.cos(e) * math.cos(a) * rad * 1.04, math.sin(e) * rad * 1.1 + .014, math.cos(e) * math.sin(a) * rad * .99)


hair = Geo()
hstrokes = []
cap = Geo()
ellipsoid(cap, V(0, 0, 0), (.104 * 1.04, .104 * 1.08, .104 * .97), seg=Q(40, 30), rings=Q(26, 20))
keep = Geo()
for f in cap.f:
    if all(cap.v[i].y > -.008 - .07 * ss(.02, -.05, cap.v[i].x) - .012 * ss(.05, .09, abs(cap.v[i].z)) * (cap.v[i].x < .04) for i in f):
        keep.f.append(f)
keep.v, keep.m = cap.v, [0] * len(keep.f)
keep.xform(Matrix.Translation(V(-.008, .012, 0)) @ Matrix.Rotation(.12, 4, 'Z'))
hair.extend(keep)


def lock(g_, p0, out, d, L, w, bend=0.0, twist=V(0, 1, 0), th=.5, curl=0.0, line=False, n=8):
    y = nrm(d)
    tw = twist - y * twist.dot(y)
    x = nrm(tw) if tw.length > 1e-4 else nrm(out - y * out.dot(y))
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(p0 - y * .012 + y * (L * t) + x * (bend * L * t * t) + out * (curl * L * t * t))
        ww = w * (1 - t) ** .9 * (1 + .3 * math.sin(math.pi * t * .8)) + .0004
        rs.append((ww * th, ww))
    tube(g_, pts, rs, seg=6, hint=[out] * len(pts), caps=('flat', 'flat'))
    if line:
        hstrokes.append([pts[i] + out * .024 for i in range(1, n - 1)])


# pontas da frente penteadas para cima e para trás
for az, el, dz, L, w in ((-34, 44, -.2, .085, .036), (-14, 48, -.05, .095, .04), (6, 49, .08, .095, .04), (26, 46, .2, .088, .036),
                         (44, 40, .3, .075, .032), (-50, 38, -.3, .075, .032)):
    p0 = at(az, el)
    lock(hair, p0, nrm(p0), V(-.55, .75, dz), L * .85, w, bend=-.15, twist=V(1, 0, 0), curl=-.25, line=True)
for s_ in (1, -1):  # costeletas curtas até a barba
    p0 = at(84 * s_, 10)
    lock(hair, p0, nrm(p0), V(.1, -1, 0), .07, .03, bend=.05, twist=V(1, 0, 0))
# coroa: mechas curtas espetadas para trás
for az, el in ((-60, 62), (-25, 70), (10, 72), (45, 64), (-110, 58), (110, 58), (150, 50), (180, 54), (-150, 50), (80, 52), (-80, 52)):
    p0 = at(az, el, .104)
    back = nrm(V(-1, .35, math.sin(math.radians(az)) * .3))
    lock(hair, p0, nrm(p0), back, .07, .042, bend=0.0, twist=nrm(p0), th=.55, curl=.4)
hair.xform(HM())
HAC = HEAD + V(-.03, .03, 0) * HS
hair_ob = to_obj(hair, 'hair', [M['hair']])

# ------------------------------------------------------------------ gambeson: acolchoado em gomos, gola rolada, saia até o meio da coxa
torso = [(.80, 0, .075, .118), (.85, 0, .106, .158), (.92, 0, .114, .17), (.99, 0, .104, .15), (1.06, .006, .098, .134),
         (1.14, .012, .107, .142), (1.22, .016, .12, .164), (1.30, .02, .131, .186), (1.37, .014, .127, .192),
         (1.43, 0, .108, .18), (1.48, -.006, .08, .118), (1.51, -.008, .062, .076)]
TOR = {y: (x, d, w) for y, x, d, w in torso}


def torso_at(y):
    ys_ = sorted(TOR)
    y = min(max(y, ys_[0]), ys_[-1])
    for a, b in zip(ys_, ys_[1:]):
        if a <= y <= b:
            t = (y - a) / (b - a)
            return tuple(TOR[a][i] + (TOR[b][i] - TOR[a][i]) * t for i in range(3))
    return TOR[ys_[-1]]


Y_COL = 1.465
HEM = .815
QP = .046  # passo dos gomos


def quilt(y):
    return .0055 * (.5 + .5 * math.cos(math.tau * (y - HEM) / QP)) if y < 1.43 else 0.0


def gam_pt(y, a, extra=0.0, q=True):
    if y > Y_COL:  # gola rolada e grossa
        t = (y - Y_COL) / .055
        bulge = .012 * math.sin(math.pi * min(1, t))
        d, w = .074 + bulge, .078 + bulge
        return V(.004 + math.cos(a) * (d + extra), y, math.sin(a) * (w + extra))
    x0, d, w = torso_at(min(y, 1.46))
    m = .024 + extra + (quilt(y) if q else .0)
    ca, sa = math.cos(a), math.sin(a)
    flare = .075 * ss(1.0, HEM, y) ** 1.1
    d, w = d + m + flare, w + m + flare * .9
    if y > 1.42:
        t = (y - 1.42) / (Y_COL - 1.42)
        d, w = d + (.074 - d) * t ** 1.4, w + (.078 - w) * t ** 1.4
        x0 = x0 + (.004 - x0) * t
    return V(x0 + ca * d, y, sa * w)


JYS = [HEM + k * (Y_COL - HEM) / Q(56, 30) for k in range(Q(56, 30) + 1)] + [Y_COL + .055 * k / 4 for k in range(1, 5)]
NA = Q(56, 36)
gam = Geo()
rv = [[gam_pt(y, math.tau * k / NA) for k in range(NA)] for y in JYS]
gam.add([p for r in rv for p in r], [(j * NA + k, j * NA + (k + 1) % NA, (j + 1) * NA + (k + 1) % NA, (j + 1) * NA + k)
                                    for j in range(len(JYS) - 1) for k in range(NA)])
SLT = [.02, .07, .12, .17, .22, .27, .29 + .03, .29 + .08, .29 + .13]
for s in (1, -1):
    sv = Geo()
    pts = [SR + V(-.005, .045, -.07)] + [SR + DA * t for t in SLT]
    rs = [(.074, .07)] + [((.072 - .02 * t / .42) * (1 + .07 * (k % 2)),) * 2 for k, t in enumerate(SLT)]
    tube(sv, pts, rs, seg=Q(22, 14), hint=FWD, caps=('round', None))
    gam.extend(sv if s > 0 else sv.mirror_z())
gam_ob = to_obj(gam, 'gambeson', [M['gamb']])
A.solidify(gam_ob, .005)

# ------------------------------------------------------------------ capuz verde caído sobre os ombros, barra recortada
NCA, NCS = Q(72, 44), Q(12, 8)


def hood_pt(a, s, inset=0.0):
    side = abs(math.sin(a))
    y_t = 1.535
    r_t = .086
    r_h = .19 + .13 * side ** 1.6 + .015 * max(0.0, math.cos(a))
    y_h = 1.335 + .075 * side ** 2 - .02 * max(0.0, -math.cos(a))
    dag = .022 * abs(math.cos(7 * a)) ** .6  # recortes da barra
    y_h += dag * s ** 4
    f = 1 - (1 - s) ** 1.6
    r = r_t + (r_h - r_t) * f - inset
    return V(math.cos(a) * r * 1.03 - .004, y_t + (y_h - y_t) * s ** .8, math.sin(a) * r)


hood = Geo()
for inset, flip in ((0.0, False), (.006, True)):
    vv = [hood_pt(math.tau * k / NCA, j / (NCS - 1), inset) for j in range(NCS) for k in range(NCA)]
    ff = []
    for j in range(NCS - 1):
        for k in range(NCA):
            k1 = (k + 1) % NCA
            q = (j * NCA + k, (j + 1) * NCA + k, (j + 1) * NCA + k1, j * NCA + k1)
            ff.append(q[::-1] if flip else q)
    hood.add(vv, ff)
# o capuz em si, dobrado nas costas
hb = [NECK + V(-.1, .045, 0), NECK + V(-.17, .0, 0), NECK + V(-.2, -.07, 0), NECK + V(-.19, -.13, 0)]
tube(hood, hb, [(.03, .085), (.04, .1), (.035, .09), (.015, .05)], seg=16, hint=V(1, 0, 0), caps=('round', 'round'))
# gola do capuz em volta do pescoço
tube(hood, [NECK + V(.004 + math.cos(a) * .082, .05 - .012 * math.cos(a), math.sin(a) * .086) for a in [math.tau * k / 40 for k in range(40)]],
     [(.016, .012)] * 40, seg=8, hint=UP, closed=True)
hood_ob = to_obj(hood, 'hood', [M['green']])

# ------------------------------------------------------------------ ombreiras de couro em duas lâminas, com rebites de aço
paul = Geo()
rivets = Geo()
for s in (1, -1):
    c0, d_ = (SR, DA) if s > 0 else (SL, mirror(DA))
    out = nrm(V(0, .55, s * .85))
    for k, (t, r, dp) in enumerate(((.035, .116, .07), (.115, .1, .055))):
        c = c0 + d_ * t + V(-.005, .0, 0) + out * (.055 - .015 * k)
        dome(paul, c, nrm(out + d_ * (.4 + .3 * k)), r, dp, th_max=1.45, seg=Q(28, 20), rings=6, flat=1.08)
    c = c0 + d_ * .035 + V(-.005, .0, 0) + out * .055
    ax = nrm(out + d_ * .4)
    u, v = frame(ax)
    for k in range(10):  # rebites na borda da primeira lâmina (sobre a casca da cúpula)
        a = math.tau * k / 10
        th = 1.25
        p = c + ax * (math.cos(th) * .07 + .006) + (u * math.cos(a) * 1.08 + v * math.sin(a)) * (math.sin(th) * .116)
        ellipsoid(rivets, p, (.0055, .0055, .0055), seg=8, rings=5)
paul_ob = to_obj(paul, 'pauldrons', [M['leather']])
A.solidify(paul_ob, .006)

# ------------------------------------------------------------------ calça e botas pesadas com joelheiras de aço
pg = Geo()
tube(pg, [V(0, y, 0) for y in (.82, .88, .95, 1.02)], [(.112, .162), (.124, .178), (.124, .18), (.11, .16)], seg=24, hint=FWD)
for s in (1, -1):
    hp, kn, an = (HIPR, KR, AR) if s > 0 else (HIPL, KL, AL)
    lp = [hp + V(0, -.02, 0) + (kn - hp) * t for t in (0, .35, .7, 1.0)] + [kn + (an - kn) * t for t in (.25, .5)]
    tube(pg, lp, [.104, .1, .088, .07, .066, .06], seg=20)
pants_ob = to_obj(pg, 'trousers', [M['pants']])
A.remesh(pants_ob, voxel=.0045, smooth_iter=10, smooth_fac=.6, target=Q(7000, 3200))

boots = Geo()
b1 = Geo()
up_ = nrm(KR - AR)
shaft = [AR + V(-.008, .005, 0), AR + up_ * .1, AR + up_ * .2, AR + up_ * .3, AR + up_ * .36]
tube(b1, shaft, [.056, .06, .066, .07, .074], seg=20, caps=(None, None), open_ends=True)
lip = [AR + up_ * .36 + V(math.cos(a) * .075, 0, math.sin(a) * .075) for a in [math.tau * k / 24 for k in range(24)]]
tube(b1, lip, [(.016, .009)] * 24, seg=6, hint=UP, closed=True)
tube(b1, [AR + V(-.062, -.022, 0), AR + V(-.012, -.04, 0), AR + V(.06, -.05, .004), AR + V(.135, -.056, .008), AR + V(.18, -.058, .009)],
     [(.044, .052), (.042, .058), (.036, .058), (.028, .05), (.016, .034)], seg=16, hint=UP)
b1.add([AR + V(-.07, -.07, -.04), AR + V(.185, -.072, -.034), AR + V(.185, -.072, .04), AR + V(-.07, -.07, .042)], [(0, 1, 2, 3), (3, 2, 1, 0)])
ellipsoid(b1, AR + V(-.045, -.062, 0), (.034, .016, .034), seg=12, rings=6)
boots.extend(b1)
boots.extend(b1.mirror_z())
boot_ob = to_obj(boots, 'boots', [M['boot']])

knees = Geo()
for s in (1, -1):
    kn = KR if s > 0 else KL
    dome(knees, kn + V(.022, .005, 0), V(1, .1, 0), .068, .045, th_max=1.35, seg=Q(24, 18), rings=6, flat=1.15)
    dome(knees, kn + V(.018, -.06, 0), V(1, -.25, 0), .056, .03, th_max=1.25, seg=Q(20, 16), rings=4, flat=1.1)
knee_ob = to_obj(knees, 'knees', [M['steel']])
A.solidify(knee_ob, .004)

# ------------------------------------------------------------------ faixa verde amarrada no quadril esquerdo, cinto com bolsas
sash = Geo()
tube(sash, [gam_pt(1.005, math.tau * k / 48, .012, q=False) for k in range(48)], [(.03, .008)] * 48, seg=8, hint=UP, closed=True)
KN = gam_pt(1.0, -1.25, .022, q=False)
ellipsoid(sash, KN, (.028, .03, .022), seg=12, rings=8)
for dz, L, sw in ((-.01, .22, .02), (.012, .18, -.03)):
    tl = [KN + V(.0, -.01, dz), KN + V(.01 + sw * .3, -.08, dz - .02), KN + V(.02 + sw, -.15, dz - .03), KN + V(.03 + sw * 1.5, -L, dz - .03)]
    tube(sash, tl, [(.006, .022), (.006, .026), (.006, .026), (.005, .02)], seg=6, hint=V(0, 0, 1), caps=('flat', 'flat'))
sash_ob = to_obj(sash, 'sash', [M['green']])

belt = Geo()
tube(belt, [gam_pt(.955, math.tau * k / 48, .012, q=False) for k in range(48)], [(.016, .006)] * 48, seg=6, hint=UP, closed=True)
for a, sz in ((.95, (.035, .045, .025)), (2.6, (.04, .05, .03)), (-2.4, (.03, .04, .024))):
    p = gam_pt(.93, a, .035, q=False)
    n_ = nrm(V(math.cos(a), 0, math.sin(a)))
    ellipsoid(belt, p, (sz[2] * abs(n_.x) + sz[0] * abs(n_.z), sz[1], sz[0] * abs(n_.x) + sz[2] * abs(n_.z)), seg=12, rings=8)
belt_ob = to_obj(belt, 'belt', [M['leather']])
bk = Geo()
bp_ = gam_pt(.955, 0, .02, q=False)
bk.add([bp_ + V(0, .02, -.022), bp_ + V(0, .02, .022), bp_ + V(0, -.02, .022), bp_ + V(0, -.02, -.022)], [(0, 1, 2, 3), (3, 2, 1, 0)])
bk.extend(rivets)
steel_ob = to_obj(bk, 'buckle', [M['steel']])

# ------------------------------------------------------------------ espada longa (só para as prévias; no site a espada é a do próprio site)
BL = 1.0


def longsword():
    k = Geo()
    n = 12
    pts, rs = [], []
    for i in range(n + 1):
        t = i / n
        pts.append(V(0, .02 + BL * t, 0))
        rs.append((.005 * (1 - .5 * t) + .0006, .024 * (1 - .55 * t ** 1.6) + .001))
    tube(k, pts, rs, seg=4, hint=V(1, 0, 0), caps=('flat', 'flat'), mat=0)
    q = [V(0, .0, -.13), V(0, .006, -.065), V(0, .008, 0), V(0, .006, .065), V(0, 0, .13)]
    tube(k, q, [(.008, .011)] * 5, seg=8, hint=V(0, 1, 0), mat=1)
    gp = [V(0, -.008 - .24 * j / 8, 0) for j in range(9)]
    tube(k, gp, [.0125 + .002 * math.sin(math.pi * j / 8) for j in range(9)], seg=10, caps=('flat', 'flat'), mat=2)
    ellipsoid(k, V(0, -.262, 0), (.011, .028, .028), seg=16, rings=8, mat=1)
    return k


def sword_frame(origin, ydir, xdir):
    y = nrm(ydir)
    x = nrm(xdir - y * xdir.dot(y))
    z = x.cross(y)
    Mx = Matrix((x, y, z)).transposed().to_4x4()
    Mx.translation = origin
    return Mx


ep_ob = to_obj(longsword(), 'longsword', [M['blade'], M['iron'], M['grip']])

# ------------------------------------------------------------------ traços de tinta
bv_gam, bv_hair, bv_pants, bv_hood, bv_boot = A.bvh_of(gam_ob), A.bvh_of(hair_ob), A.bvh_of(pants_ob), A.bvh_of(hood_ob), A.bvh_of(boot_ob)
st_gam, st_hair, st_pants, st_hood, st_boot = Geo(), Geo(), Geo(), Geo(), Geo()
JN = lambda p: V(p.x - torso_at(min(p.y, 1.46))[0], 0, p.z)
y = HEM + QP / 2
while y < 1.33:  # costuras do acolchoado (no fundo de cada gomo)
    for a0, a1 in ((-1.1, 1.1), (2.0, 4.28)):
        stroke(st_gam, bv_gam, [gam_pt(y, a0 + (a1 - a0) * t, .001) for t in (0, .25, .5, .75, 1)], .0022, n=24, nfn=JN)
    y += QP
for a in (-.75, .75, 2.6, -2.6):  # costuras verticais
    stroke(st_gam, bv_gam, [gam_pt(yy, a, .002) for yy in (1.3, 1.1, .95, .84)], .0022, n=24, nfn=JN)
stroke(st_gam, bv_gam, [gam_pt(yy, 0, .002) for yy in (1.44, 1.2, 1.0, .83)], .003, n=24, nfn=JN)  # abertura da frente
for s in (1, -1):
    for t_ in (.07, .12, .17, .22):  # gomos da manga
        c = SR + DA * t_
        u, v = frame(DA)
        pp = [c + (u * math.cos(a) + v * math.sin(a)) * .075 for a in (-.6, .2, 1.0)]
        stroke(st_gam, bv_gam, [mirror(p) if s < 0 else p for p in pp], .002, n=10)
    kn, hp = (KR, HIPR) if s > 0 else (KL, HIPL)
    for ph in (-.4, .5):
        c = kn + (hp - kn) * .2
        pp = [c + V(.09, .03, ph * .05 * s), c + V(.095, -.005, ph * .065 * s), c + V(.085, -.035, ph * .05 * s)]
        stroke(st_pants, bv_pants, pp, .0024, n=10)
    an = AR if s > 0 else AL
    for t_, ph in ((.12, .4), (.24, -.5)):
        c = an + up_ * t_
        pp = [c + V(.07, .008, (ph - .3) * .05 * s), c + V(.076, -.004, ph * .05 * s), c + V(.07, .006, (ph + .3) * .05 * s)]
        stroke(st_boot, bv_boot, pp, .0024, n=10)
for k in range(10):  # dobras do capuz
    a = math.tau * (k + .5) / 10
    stroke(st_hood, bv_hood, [hood_pt(a, .3, -.002), hood_pt(a + .04, .65, -.002), hood_pt(a + .06, .9, -.002)], .0026, n=12)
for pts_ in hstrokes:
    stroke(st_hair, bv_hair, pts_, .0022, n=12)
SG = to_obj(st_gam, 'ink_gambeson', [INK], recalc=False)
SP = to_obj(st_pants, 'ink_trousers', [INK], recalc=False)
SH = to_obj(st_hood, 'ink_hood', [INK], recalc=False)
SBo = to_obj(st_boot, 'ink_boots', [INK], recalc=False)
SHr = to_obj(st_hair, 'ink_hair', [M['hairln']], recalc=False)

# ------------------------------------------------------------------ sombras desenhadas
A.set_normals(hair_ob, lambda p: p - HAC)
A.set_normals(beard_ob, lambda p: p - (HEAD + V(-.02, -.01, 0) * HS))
A.smooth_normals(body, iters=10)
A.smooth_normals(gam_ob, iters=30)
A.smooth_normals(pants_ob, iters=40)
A.smooth_normals(hood_ob, iters=16)
A.smooth_normals(hands_ob, iters=4)
A.smooth_normals(boot_ob, iters=6)
A.smooth_normals(paul_ob, iters=6)

for ob, t in ((body, .0045), (boot_ob, .0048), (hands_ob, .0032), (brac_ob, .003), (head_ob, .0048), (hair_ob, .0045),
              (beard_ob, .0026), (gam_ob, .0048), (hood_ob, .0046), (paul_ob, .0042), (pants_ob, .0048), (knee_ob, .0035),
              (sash_ob, .003), (belt_ob, .003), (steel_ob, .0018), (ep_ob, .002)):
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
JR = {'upperarm.R': .11, 'upperarm.L': .11, 'forearm.R': .1, 'forearm.L': .1, 'spine': .17, 'hips': .22, 'thigh.R': .1, 'thigh.L': .1}
PR = {'hips': .2, 'thigh.R': .12, 'thigh.L': .12, 'shin.R': .08, 'shin.L': .08}
HBW = [('spine', BASE + V(0, .1, 0), NECK, .2, 0), ('neck', NECK, HEAD + V(0, -.03, 0), .06, 0),
       ('upperarm.R', SR, SR + (ER - SR) * .5, .12, 1), ('upperarm.L', SL, SL + (EL - SL) * .5, .12, -1)]
for ob in (body, hands_ob, boot_ob, SBo, brac_ob, knee_ob):
    A.weigh(ob, rig, BW)
for ob in (gam_ob, SG, sash_ob, belt_ob, steel_ob):
    A.weigh(ob, rig, BW, rad=JR)
for ob in (pants_ob, SP):
    A.weigh(ob, rig, BW, top=3, power=4, rad=PR)
for ob in (hood_ob, SH):
    A.weigh(ob, rig, HBW, top=2, power=4)
A.weigh(paul_ob, rig, BW, top=2, power=6, rad={'upperarm.R': .2, 'upperarm.L': .2, 'spine': .12})
for ob in (head_ob, face_ob, hair_ob, beard_ob, SHr):
    A.weigh(ob, rig, BW, rigid='head')
A.weigh(ep_ob, rig, BW, rigid='hand.R')

if GLB:
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
        if ob.type == 'MESH' and 'outline' in ob.modifiers:
            ob.modifiers['outline'].show_viewport = ob.modifiers['outline'].show_render = False
    for ob in [rig] + list(rig.children):
        ob.select_set(not (LITE and ob.name == 'longsword'))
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


GOFF = .17


def pose(pel, yaw, tw, lean, fr, fl, hand, D, look):
    """mesma conta do site, com a mão esquerda no cabo (lh 'grip')"""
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
    lhp = hand - D * GOFF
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


# Vom Tag: a espada sobre o ombro, as duas mãos no cabo
set_face('calm')
sc.render.resolution_x, sc.render.resolution_y = 1100, 1400
D = dirA(195, 45)
hR, head = pose(V(0, .9, 0), 20, -25, 0, (.3, .12, 8), (-.32, -.14, -30), V(.02, 1.55, .22), D, V(1, -.05, .05))
hold(hR, D, V(1, 0, 0))
ep_ob.hide_render = False
A.camera(V(2.5, 1.3, 2.3), V(.05, 1.12, 0), lens=34)
A.render(os.path.join(OUT, 'tag_34.png'))

# Zornhau: o corte diagonal que desce com o corpo inteiro
set_face('shout')
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
D = dirA(-38, -32)
hR, head = pose(V(.38, .84, 0), 20, 28, 18, (.78, .12, 5), (-.2, -.14, -25), V(.8, .95, -.12), D, V(1, -.25, -.1))
hold(hR, D, V(0, 1, 0))
A.camera(V(2.9, 1.2, 2.2), V(.45, .95, 0), lens=32)
A.render(os.path.join(OUT, 'zorn_34.png'))
A.camera(head + V(.62, -.04, .3), head + V(0, -.02, 0), lens=80)
sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
A.render(os.path.join(OUT, 'zorn_face.png'))
A.inkify()
sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
A.camera(V(2.9, 1.2, 2.2), V(.45, .95, 0), lens=32)
A.render(os.path.join(OUT, 'zorn_ink.png'))
print('PRONTO')
