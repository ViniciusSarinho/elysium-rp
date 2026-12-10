"""Personagens em estilo anime (Blender 5.x).

Uso:  blender -b --factory-startup --python tools/blender/build_anime.py -- [familia|contos|tudo] [--render]
Gera  models/familia.glb  (Fuujin: Yuno, Hyoga, Setsuko, Satsuki)
      models/contos.glb   (Étienne, aldeões, criança, vó, Anômalo, Guardiões, ladrão)
      (--render)  tools/blender/out/lineup_<grupo>.png  para conferir

Convenções (coordenadas do site: Y para cima, frente = +Z, E = esquerda do personagem = +X):
  <id>              raiz (escala = altura / 1,70)
  <id>_tronco       pivô no quadril;      filhos: _cabeca (pivô no pescoço) > _cabelo/_extra, _bracoE > _antebracoE, _bracoD > _antebracoD, _capa
  <id>_coxaE/_coxaD pivô no quadril;      filhos: _canelaE/_canelaD (pivô no joelho)
Rosto: olhos, sobrancelhas e boca são desenhados no site (decalques), aqui a cabeça é lisa.
"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GROUP = next((a for a in ARGS if not a.startswith('--')), 'tudo')
RENDER = '--render' in ARGS
M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
MAT = None
V3 = lambda x, y, z: Vector((x, y, z))


def B(p):
    return Vector((p[0], -p[2], p[1]))


def hexc(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def shade(c, k):
    return tuple(min(1, c[i] * k) for i in range(3))


def material():
    global MAT
    if MAT:
        return MAT
    MAT = bpy.data.materials.new('anime')
    MAT.use_nodes = True
    nt = MAT.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    ca = nt.nodes.new('ShaderNodeVertexColor')
    ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    return MAT


def finish(me, name, col, piv, parent, ppiv, dec):
    pv = B(piv)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        p = (v.co.x, v.co.z, -v.co.y)
        c = col(*p) if col else (1, 1, 1)
        if not isinstance(c, tuple):
            c = (c, c, c)
        at.data[i].color = (c[0], c[1], c[2], 1)
        v.co -= pv
    me.color_attributes.active_color = at
    me.materials.append(material())
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if dec and dec < 1:
        md = obj.modifiers.new('dec', 'DECIMATE')
        md.ratio = dec
        dg = bpy.context.evaluated_depsgraph_get()
        me2 = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
        obj.modifiers.remove(md)
        old = obj.data
        obj.data = me2
        bpy.data.meshes.remove(old)
        me2.name = name
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.location = B(piv) - (B(ppiv) if parent else Vector((0, 0, 0)))
    if parent:
        obj.parent = parent
    return obj


def part(name, elems, res, col=None, piv=(0, 0, 0), parent=None, ppiv=(0, 0, 0), dec=.4):
    dec = dec * .72 if dec else dec
    mb = bpy.data.metaballs.new('mb' + name)
    mb.resolution = res
    mb.render_resolution = res
    mb.threshold = 0.6
    ob = bpy.data.objects.new('mb' + name, mb)
    bpy.context.scene.collection.objects.link(ob)
    for e in elems:
        o = e[2] if len(e) > 2 else {}
        el = mb.elements.new(type='ELLIPSOID')
        el.co = B(e[0])
        sx, sy, sz = e[1]
        el.radius = 1.0
        k = o.get('k', 1.3)
        el.size_x, el.size_y, el.size_z = sx * k, sz * k, sy * k
        el.stiffness = o.get('st', 2.0)
        el.use_negative = o.get('neg', False)
        if 'r' in o:
            el.rotation = (M @ Euler(o['r'], 'XYZ').to_matrix() @ M.inverted()).to_quaternion()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    me.name = name
    return finish(me, name, col, piv, parent, ppiv, dec)



# ---------------- corpo contínuo (uma malha só, com pesos de pele nas juntas) ----------------
TA, TL = .42, .12   # pose de ligação: braços e pernas um pouco abertos (o site fecha ao posar)
JOINTS = ['tronco', 'coxaE', 'canelaE', 'coxaD', 'canelaD', 'bracoE', 'antebracoE', 'bracoD', 'antebracoD', 'cabeca']


def rotp(p, rp):
    if not rp:
        return tuple(p)
    c, a = rp
    x, y = p[0] - c[0], p[1] - c[1]
    ca, sa = math.cos(a), math.sin(a)
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca, p[2])


def emp(name, piv, parent, ppiv):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = B(piv) - (B(ppiv) if parent is not None and ppiv is not None else Vector((0, 0, 0)))
    o.parent = parent
    return o


def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


BODY_TARGET = {'familia': 15000, 'contos': 10000}
TARGET = [15000]


def body(cid, R, REC, JN, skirtish, target=None):
    target = target or TARGET[0]
    import numpy as np
    mb = bpy.data.metaballs.new('mb_corpo_' + cid)
    mb.resolution = mb.render_resolution = .0105
    mb.threshold = .6
    ob = bpy.data.objects.new('mb_corpo_' + cid, mb)
    bpy.context.scene.collection.objects.link(ob)
    EK, EC, ES = [], [], []
    for key, elems, colf, rp in REC:
        for e in elems:
            o = e[2] if len(e) > 2 else {}
            co = rotp(e[0], rp)
            el = mb.elements.new(type='ELLIPSOID')
            el.co = B(co)
            k = o.get('k', 1.3)
            sx, sy, sz = e[1]
            el.radius = 1.0
            el.size_x, el.size_y, el.size_z = sx * k, sz * k, sy * k
            el.stiffness = o.get('st', 2.0)
            el.use_negative = o.get('neg', False)
            if 'r' in o:
                el.rotation = (M @ Euler(o['r'], 'XYZ').to_matrix() @ M.inverted()).to_quaternion()
            if not o.get('neg'):
                EK.append(key)
                EC.append(co)
                ES.append((sx * k, sy * k, sz * k))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    obj = bpy.data.objects.new(cid + '_corpo', me)
    bpy.context.scene.collection.objects.link(obj)
    if len(me.polygons) > target:
        md = obj.modifiers.new('dec', 'DECIMATE')
        md.ratio = target / len(me.polygons)
        dg = bpy.context.evaluated_depsgraph_get()
        me2 = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
        obj.modifiers.remove(md)
        obj.data = me2
        bpy.data.meshes.remove(me)
        me = me2
    me.name = cid + '_corpo'
    for f in me.polygons:
        f.use_smooth = True
    n = len(me.vertices)
    P = np.array([(v.co.x, v.co.z, -v.co.y) for v in me.vertices])
    C_ = np.array(EC)
    S_ = np.array(ES)
    own = np.empty(n, dtype=int)
    for a in range(0, n, 2000):
        d = np.linalg.norm((P[a:a + 2000, None, :] - C_[None]) / S_[None], axis=2)
        own[a:a + 2000] = d.argmin(axis=1)
    info = {r[0]: (r[2], r[3]) for r in REC}
    J = []
    for A_, B_, j0, j1, b, rr_ in JN:
        rp = info.get(B_, (None, None))[1] if B_ != 'cabeca' else None
        q0, q1 = Vector(rotp(j0, rp)), Vector(rotp(j1, rp))
        J.append((A_, B_, q0, (q1 - q0).normalized(), b, rr_))
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    aj = me.attributes.new('_skj', 'FLOAT_VECTOR', 'POINT')
    aw = me.attributes.new('_skw', 'FLOAT_VECTOR', 'POINT')
    for i in range(n):
        p = Vector(P[i])
        key = EK[own[i]]
        colf, rp = info[key]
        q = rotp(p, (rp[0], -rp[1])) if rp else tuple(p)
        c = colf(*q) if colf else (1, 1, 1)
        at.data[i].color = (c[0], c[1], c[2], 1)
        W = {key: 1.0}
        best = None
        for A_, B_, q0, dr, b, rr_ in J:
            if key not in (A_, B_):
                continue
            u = (p - q0).dot(dr)
            if abs(u) >= b:
                continue
            lat = (p - q0 - dr * u).length
            if key == A_ and lat > rr_ * 1.3:
                continue
            if best is None or abs(u) < best[0]:
                best = (abs(u), A_, B_, sstep(-b, b, u))
        if best:
            W = {best[1]: 1 - best[3]}
            W[best[2]] = W.get(best[2], 0) + best[3]
        elif key == 'tronco' and p.y < .9:
            f = max(0.0, min(.85, (.92 - p.y) / .4)) * (1 if skirtish else .45)
            se = sstep(-.07, .07, p.x)
            W = {'tronco': 1 - f, 'coxaE': f * se, 'coxaD': f * (1 - se)}
        top = sorted(W.items(), key=lambda kv: -kv[1])[:3]
        tot = sum(w for _, w in top) or 1
        top += [('tronco', 0.0)] * (3 - len(top))
        aj.data[i].vector = tuple(float(JOINTS.index(k)) for k, _ in top)
        aw.data[i].vector = tuple(w / tot for _, w in top)
    me.color_attributes.active_color = at
    me.materials.append(material())
    obj.parent = R
    print('  %-22s %6d verts (corpo contínuo)' % (cid + '_corpo', n))
    return obj


VK = 1 / .87  # metaball: o tamanho visível é ~0,87 do tamanho do elemento


def loft(secs, step=.016):
    """Seções (y, meia-largura, meia-profundidade, z) visíveis -> discos encadeados que se fundem num corpo liso."""
    out = []
    for a, b in zip(secs, secs[1:]):
        n = max(1, int(round(abs(b[0] - a[0]) / step)))
        for i in range(n):
            t = i / n
            t2 = t * t * (3 - 2 * t)
            y = a[0] + (b[0] - a[0]) * t
            out.append(((0, y, a[3] + (b[3] - a[3]) * t2), ((a[1] + (b[1] - a[1]) * t2) * VK * .97, step * 1.5 * VK, (a[2] + (b[2] - a[2]) * t2) * VK * .97)))
    b = secs[-1]
    out.append(((0, b[0], b[3]), (b[1] * VK * .97, step * 1.5 * VK, b[2] * VK * .97)))
    return out


def chain(a, b, r0, r1, n=3):
    ln = math.dist(a, b)
    n = max(n, math.ceil(ln / (min(r0, r1) * 0.5)))
    return [(tuple(a[k] + (b[k] - a[k]) * i / n for k in range(3)), (r0 + (r1 - r0) * i / n,) * 3) for i in range(n + 1)]


# ---------------- mechas de cabelo (tubos achatados que afinam até a ponta) ----------------
def bez(p, t):
    a, b, c, d = p
    u = 1 - t
    return a * u * u * u + b * 3 * u * u * t + c * 3 * u * t * t + d * t * t * t


def locks_obj(name, locks, hc, colfn, piv, parent, ppiv):
    verts, faces, cols = [], [], []
    N, R = 10, 6
    for (pts, w, th) in locks:
        pts = [Vector(p) for p in pts]
        rings = []
        for i in range(N + 1):
            u = i / N
            p = bez(pts, u)
            tan = (bez(pts, min(1, u + .02)) - bez(pts, max(0, u - .02))).normalized()
            if i == N:
                rings.append([len(verts)])
                verts.append(p)
                cols.append(colfn(p, u))
                continue
            out = (p - hc)
            out = out.normalized() if out.length > 1e-5 else Vector((0, 1, 0))
            side = tan.cross(out)
            if side.length < 1e-4:
                side = Vector((1, 0, 0))
            side.normalize()
            nrm = side.cross(tan).normalized()
            ww = w * (1 - u) ** .8 * (1 + .45 * math.sin(math.pi * u * .9))
            tt = th * (1 - u) ** .5
            ring = []
            for j in range(R):
                a = 2 * math.pi * j / R
                q = p + side * math.cos(a) * ww + nrm * math.sin(a) * tt
                ring.append(len(verts))
                verts.append(q)
                cols.append(colfn(q, u))
            rings.append(ring)
        for i in range(N - 1):
            r0, r1 = rings[i], rings[i + 1]
            for j in range(R):
                faces.append((r1[j], r1[(j + 1) % R], r0[(j + 1) % R], r0[j]))
        r0, tip = rings[N - 1], rings[N][0]
        for j in range(R):
            faces.append((tip, r0[(j + 1) % R], r0[j]))
        faces.append(tuple(rings[0]))
    me = bpy.data.meshes.new(name)
    me.from_pydata([B(v) for v in verts], [], faces)
    me.update()
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols):
        at.data[i].color = (c[0], c[1], c[2], 1)
    pv = B(piv)
    for v in me.vertices:
        v.co -= pv
    me.color_attributes.active_color = at
    me.materials.append(material())
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    for p in me.polygons:
        p.use_smooth = True
    obj.location = pv - B(ppiv)
    obj.parent = parent
    print('  %-22s %6d verts (mechas: %d)' % (name, len(me.vertices), len(locks)))
    return obj


# ---------------- estilos de cabelo ----------------
def hair_style(style, hc, R, rnd):
    """Devolve as mechas: ([p0,p1,p2,p3], largura, espessura) em coordenadas do site."""
    def S(az, el, o=0.0):
        return Vector((hc.x + math.sin(az) * math.cos(el) * R.x * (1 + o), hc.y + math.sin(el) * R.y * (1 + o), hc.z + math.cos(az) * math.cos(el) * R.z * (1 + o)))
    L = []
    j = lambda s: rnd.uniform(-s, s)
    down = Vector((0, -1, 0))

    def bangs(n, span, end_el, o=.16, w=.03, jit=.06, blunt=False):
        for k in range(n):
            az = -span + 2 * span * k / (n - 1)
            e = end_el + (0 if blunt else j(.08))
            L.append(([S(az * .5, 1.05, -.03), S(az * .9, .8, o + .04), S(az * 1.05, .45, o + .02), S(az * 1.1 + (0 if blunt else j(jit)), e, o - .02)], w + j(.004), .011))

    def sides(n, az0, az1, end_el, o=.16, w=.034, curl=0.0, extra=Vector((0, 0, 0))):
        for k in range(n):
            t = k / max(1, n - 1)
            for sg in (1, -1):
                az = sg * (az0 + (az1 - az0) * t)
                p3 = S(az * (1 - curl), end_el + j(.05), o - .02) + extra * (1 if t > .4 else .4)
                L.append(([S(az, .95, -.03), S(az, .55, o + .04), S(az, .0, o + .06), p3], w + j(.004), .012))

    def back_long(n, y_end, spread=.15, flare=.02, zb=-.15):
        for k in range(n):
            t = k / max(1, n - 1)
            for sg in (1, -1):
                az = sg * (1.35 + (math.pi - 1.35) * t)
                x3 = math.sin(az) * spread + j(.015)
                p3 = Vector((x3, y_end + j(.03), zb - .03 * (1 - abs(math.sin(az))) + j(.01)))
                p2 = S(az, -.75, .28) + Vector((math.sin(az) * flare, -.05, -.02))
                L.append(([S(az, .9, -.03), S(az, .25, .2), p2, p3], .04 + j(.006), .014))

    def spikes(n, el0, el1, out=.45, tw=.25, w=.034):
        for k in range(n):
            az = rnd.uniform(-math.pi, math.pi)
            el = rnd.uniform(el0, el1)
            t = rnd.uniform(-tw, tw)
            L.append(([S(az, el, -.04), S(az, el, .18), S(az + t, el + .1, out * .6), S(az + t * 1.6, el + .12 + j(.1), out)], w + j(.006), .013))

    if style == 'yuno':  # rebelde, espetado, franja caindo entre os olhos
        bangs(9, .85, .02, o=.2, w=.03, jit=.12)
        L.append(([S(.05, 1.0), S(.1, .7, .26), S(.12, .3, .24), S(.08, -.12, .16)], .03, .011))
        sides(4, 1.1, 1.75, -.3, o=.2, w=.034)
        spikes(26, .25, 1.2, out=.55, tw=.35)
        for k in range(8):
            az = math.pi + j(.9)
            L.append(([S(az, .4), S(az, .1, .2), S(az, -.3, .32), S(az + j(.3), -.55, .5)], .036, .013))
    elif style == 'hyoga':  # penteado para trás, laterais curtas, duas mechas soltas na testa
        for k in range(13):
            az = -1.05 + 2.1 * k / 12
            L.append(([S(az, .42, -.04), S(az * .85, .95, .32), S(az * .4 + math.pi * .15 * (1 if az >= 0 else -1), 1.5, .3), S(math.pi - az * .55, .55 + j(.1), .24)], .04, .014))
        for k in range(9):
            az = math.pi + j(1.1)
            L.append(([S(az, .7), S(az, .4, .2), S(az, .05, .24), S(az + j(.2), -.2, .3)], .038, .013))
        sides(3, 1.3, 1.9, .05, o=.08, w=.03)
        L.append(([S(.25, .75), S(.3, .55, .28), S(.35, .2, .26), S(.42, -.1, .2)], .018, .008))
        L.append(([S(-.1, .8), S(-.12, .55, .28), S(-.1, .2, .25), S(-.16, -.02, .2)], .015, .007))
    elif style in ('bob', 'bobtr'):  # chanel reto, franja reta (bobtr: duas tranças longas nas costas)
        if style == 'bobtr':
            for sg in (1, -1):
                L.append(([S(sg * 2.55, -.25, .05), S(sg * 2.7, -.8, .12), Vector((sg * .055, 1.3, -.135)), Vector((sg * .05, 1.04, -.125))], .021, .019))
        bangs(11, .8, .12, o=.17, w=.03, blunt=True)
        sides(7, .95, math.pi, -.62, o=.22, w=.04, curl=.04)
        L.append(([S(1.05, .9), S(1.05, .4, .2), S(1.0, -.3, .2), S(.95, -.85, .14)], .022, .009))
        L.append(([S(-1.05, .9), S(-1.05, .4, .2), S(-1.0, -.3, .2), S(-.95, -.85, .14)], .022, .009))
    elif style == 'longo':  # liso até a cintura, franja
        bangs(11, .8, .1, o=.18, w=.03, jit=.04)
        for sg in (1, -1):
            for k in range(3):
                az = sg * (.95 + k * .12)
                L.append(([S(az, .95), S(az, .3, .2), S(az, -.5, .24) + Vector((sg * .01, 0, .02)), Vector((sg * (.11 + k * .012), 1.18 - k * .03, .07 - k * .02))], .036, .011))
        back_long(10, .98, spread=.13, flare=.03)
        sides(4, 1.2, math.pi, -.4, o=.22, w=.042)
    elif style == 'amargo':  # juba longa e selvagem
        bangs(7, .7, .15, o=.24, w=.036, jit=.14)
        spikes(18, .4, 1.25, out=.5, tw=.45, w=.04)
        back_long(11, 1.02, spread=.2, flare=.07, zb=-.2)
        sides(4, 1.1, 2.1, -.7, o=.3, w=.045)
    elif style == 'preso':  # para trás num rabo baixo (Étienne)
        G = S(math.pi, -.2, .06)
        for k in range(12):
            az = -1.1 + 2.2 * k / 11
            L.append(([S(az, .4, -.04), S(az * .8, .95, .22), S(math.pi - az * .6, .55, .2), G + Vector((j(.01), j(.01), 0))], .038, .013))
        sides(3, 1.3, 2.2, -.1, o=.1, w=.032)
        for k in range(5):
            L.append(([G, G + Vector((j(.02), -.06, -.03)), G + Vector((j(.03), -.14, -.035)), G + Vector((j(.03), -.24, -.02))], .03, .012))
        L.append(([S(.35, .6), S(.4, .35, .2), S(.45, .05, .18), S(.5, -.15, .14)], .014, .006))
    elif style == 'coque':  # preso no alto (Maré e a vó)
        T = S(math.pi, .7, .1)
        for k in range(16):
            az = -math.pi + 2 * math.pi * k / 16
            L.append(([S(az, .15, -.03), S(az, .6, .14), S(az * .5 + math.pi * (.5 if az >= 0 else -.5), .95, .14), T + Vector((j(.01), j(.01), 0))], .04, .012))
        L.append(([S(.55, .7), S(.6, .3, .18), S(.62, -.2, .18), S(.6, -.6, .14)], .014, .006))
        L.append(([S(-.55, .7), S(-.6, .3, .18), S(-.62, -.2, .18), S(-.6, -.6, .14)], .014, .006))
    elif style in ('curto', 'crianca'):
        bangs(7, .7, .4 if style == 'curto' else .25, o=.16, w=.032, jit=.1)
        sides(4, 1.05, 2.0, -.05, o=.14, w=.034)
        for k in range(10):
            az = math.pi + j(1.3)
            L.append(([S(az, .8), S(az, .4, .16), S(az, -.05, .18), S(az + j(.2), -.35, .14)], .038, .013))
        spikes(8 if style == 'crianca' else 5, .6, 1.2, out=.28, tw=.3)
    return L


def hair_col(base, hi):
    b = hexc(base)
    h = hexc(hi)

    def f(p, u):
        k = .78 + .3 * min(1, max(0, (p.y - 1.5) / .2))
        c = shade(b, k)
        if abs(p.y - 1.665) < .012 and p.z > -.05:
            c = mix(c, h, .55)
        return mix(c, shade(b, .7), u * .25)
    return f


# ---------------- corpo ----------------
HC0 = V3(0, 1.585, .005)


def person(cid, sp):
    """sp: dicionário com altura, corpo, roupas e cabelo."""
    rnd = random.Random(cid)
    R = bpy.data.objects.new(cid, None)
    bpy.context.scene.collection.objects.link(R)
    S = sp.get('h', 1.7) / 1.7
    R.scale = (S, S, S)
    fem = sp.get('fem', False)
    mus = sp.get('mus', 1.0)
    hs = sp.get('hs', 1.0) * 1.1  # cabeça maior para crianças
    SW = (.158 if fem else .19) * mus
    HW = (.125 if fem else .115) * (1.05 if mus > 1 else 1)
    HIP, NECK = (0, .92, 0), (0, 1.455, 0)
    skin = hexc(sp['skin'])
    C = {k: hexc(v) for k, v in sp.items() if isinstance(v, str) and v.startswith('#')}
    coat, inner, pants, shoes = C.get('coat'), C.get('inner', skin), C.get('pants', hexc('#333344')), C.get('shoes', hexc('#2a2420'))
    trim, belt, tie, apron, skirt, tights = C.get('trim'), C.get('belt'), C.get('tie'), C.get('apron'), C.get('skirt'), C.get('tights')
    hem = sp.get('hem', .88)
    opn = sp.get('open', 0.0)
    vneck = sp.get('vneck', False)
    shoe_top = sp.get('shoe_top', .1)
    skirt_hem = sp.get('skirt_hem', .5)
    beltY = sp.get('beltY', .98)

    def ow(y):  # meia largura da abertura da frente da casaca
        if opn <= 0:
            return 0
        return opn * (.5 + .9 * max(0, (1.42 - y)) / .5)

    def torso_col(x, y, z):
        if y > 1.43:
            if sp.get('collar') and y < 1.5 and (z < .02 or abs(x) > .03):
                return C.get('collar_c', coat or inner)
            return skin
        c = coat if coat and y >= hem - .02 else inner
        if coat is None:
            c = inner
        if vneck and z > 0 and y > 1.2 and abs(x) < (y - 1.2) * .55:
            c = C.get('under', skin)
        if coat and z > 0 and y >= hem - .02:
            w = ow(y)
            if w > 0 and abs(x) < w and y < 1.42:
                c = inner
            if trim and w > 0 and abs(abs(x) - w) < .012 and y < 1.43:
                c = trim
        if coat and trim and abs(y - hem) < .014 and y < 1.3:
            c = trim
        if trim and sp.get('trim_band') and abs(y - sp['trim_band']) < .012:
            c = trim
        if tie and z > .04 and abs(x) < .011 + (1.42 - y) * .012 and 1.1 < y < 1.42:
            c = tie
        if belt and abs(y - beltY) < sp.get('belt_w', .02):
            c = belt
        if apron and z > .03 and .55 < y < beltY + .02 and abs(x) < .13:
            c = apron
        if y < .96 and not (coat and y >= hem - .02):
            c = skirt or pants
        if skirt and y < .96 and y < beltY - .02:
            c = skirt
        if sp.get('buttons') and z > .05 and abs(abs(x) - sp['buttons']) < .01 and 1.0 < y < 1.38 and (y * 100) % 7 < 1.6:
            c = trim or hexc('#c9a24a')
        return c

    def sleeve():
        return coat or inner

    def arm_col(x, y, z):
        if y < sp.get('sleeve', .86):
            return skin
        if sp.get('cuff') and y < sp.get('sleeve', .86) + .025:
            return C.get('cuff', trim or sleeve())
        return sleeve()

    def leg_col(x, y, z):
        if y < shoe_top:
            return shoes
        if skirt and y > skirt_hem:
            return skirt
        if apron and z > 0 and y > .52:
            return apron
        if tights:
            return tights
        if coat and y >= hem and hem < .9:
            return coat
        return pants

    # tronco
    w_ = .094 if fem else .114
    T = loft([(.8, HW * .8, .07, 0), (.88, HW, .088, -.004), (.96, HW * .96, .084, 0), (1.06, w_, .072, 0), (1.17, w_ * 1.22, .083, .008),
              (1.28, SW * .86, .084, 0), (1.35, SW * .9, .068, -.005), (1.405, .08, .056, 0), (1.43, .05, .046, 0), (1.49, .044, .042, .004)])
    if fem:
        T += [((sx * .047, 1.215, .05), (.05 * VK, .048 * VK, .048 * VK)) for sx in (1, -1)]
    if mus > 1.05:
        T += [((sx * .058, 1.235, .045), (.07 * VK, .06 * VK, .045 * VK)) for sx in (1, -1)] + [((0, 1.09, .04), (.085 * VK, .08 * VK, .045 * VK))]
    if coat and hem < .9:  # abas da casaca até a barra
        y = .86
        while y > hem:
            t = (.92 - y) / max(.01, .92 - hem)
            T += [((0, y, -.04 - .02 * t), (HW * VK * (1.1 + .3 * t), .035 * VK, .075 * VK)), ((HW * (.85 + .2 * t), y, .0), (.06 * VK, .035 * VK, .085 * VK)), ((-HW * (.85 + .2 * t), y, .0), (.06 * VK, .035 * VK, .085 * VK))]
            if opn <= 0 and not sp.get('split'):
                T.append(((0, y, .035), (HW * .95 * VK * (1 + .2 * t), .035 * VK, .05 * VK)))
            y -= .016
    if skirt:
        y = .9
        while y > skirt_hem:
            t = (.92 - y) / max(.01, .92 - skirt_hem)
            T.append(((0, y, 0), (HW * VK * (1.04 + .4 * t), .035 * VK, .095 * VK * (1 + .25 * t))))
            y -= .011
    if sp.get('collar'):
        T.append(((0, 1.455, -.005), (.055 * VK, .03 * VK, .05 * VK)))
    REC, JN = [], []
    tr = emp(cid + '_tronco', HIP, R, None)
    REC.append(('tronco', T, torso_col, None))
    JN.append(('tronco', 'cabeca', NECK, (0, 1.6, 0), .035, .06))
    # cabeça (rosto liso, o desenho dos olhos vem do site)
    hcl = hexc(sp.get('hair', '#222222'))
    hc = V3(0, 1.6, -.004)
    Rh = V3(.086, .098, .093) * hs
    ear = sp.get('ear', True)

    def head_col(x, y, z):
        d = V3(x, y, z) - hc
        az = math.atan2(d.x, d.z)
        el = math.asin(max(-1, min(1, d.y / max(1e-5, d.length))))
        line = .42 * math.cos(az) - .2 * (1 - math.cos(az)) + sp.get('hairline', 0)
        if el > line and y > 1.5:
            return shade(hcl, .85)
        if sp.get('beard') and z > .0 and y < 1.535 and abs(x) < .07 and not (abs(x) < .025 and y > 1.5 and z > .07):
            return shade(hcl, .9)
        return skin
    hy = lambda y: 1.6 + (y - 1.6) * hs * .92
    H = [((0, 1.6, -.004), (.084 * hs * VK, .096 * hs * VK, .09 * hs * VK)), ((0, hy(1.54), .022 * hs), (.062 * hs * VK, .06 * hs * VK, .068 * hs * VK)),
         ((0, hy(1.497), .046 * hs), (.024 * VK, .018 * VK, .022 * VK)), ((0, hy(1.567), .09 * hs), (.006 * VK, .011 * VK, .009 * VK)),
         ((0, 1.47, 0), (.034 * VK, .045 * VK, .034 * VK))]
    if ear:
        H += [((sx * .083 * hs, hy(1.565), -.006), (.011 * VK, .022 * VK, .014 * VK)) for sx in (1, -1)]
    hd = part(cid + '_cabeca', H, .007, head_col, NECK, tr, HIP, .55)
    # cabelo
    if sp.get('style'):
        locks = hair_style(sp['style'], hc, Rh * 1.12, rnd)
        locks_obj(cid + '_cabelo', locks, hc, hair_col(sp.get('hair', '#222222'), sp.get('hair_hi', '#ffffff')), NECK, hd, NECK)
    if sp.get('extra'):
        ex, ecol = sp['extra']
        part(cid + '_extra', ex, .01, ecol, NECK, hd, NECK, .45)
    # braços
    for sx, nm in ((1, 'E'), (-1, 'D')):
        s0 = SW * .84
        sh = (sx * s0, 1.355, -.005)
        el = (sx * (s0 + .025), 1.1, -.012)
        wr = (sx * (s0 + .04), .865, .01)
        ra = (.064 if not fem else .055) * mus
        A = chain(sh, el, ra, ra * .82)
        if sp.get('puff'):
            A.append(((sx * s0, 1.345, -.005), (ra * 1.15, ra * 1.1, ra * 1.1)))
        ba = emp(cid + '_braco' + nm, sh, tr, HIP)
        REC.append(('braco' + nm, A, arm_col, (sh, sx * TA)))
        JN.append(('tronco', 'braco' + nm, sh, el, .055, ra))
        JN.append(('braco' + nm, 'antebraco' + nm, el, wr, .045, ra * .85))
        F = chain(el, wr, ra * .8, ra * .62)
        hx = sx * (s0 + .045)
        F += [((hx, .815, .012), (.03, .04, .02)), ((hx + sx * .002, .765, .014), (.026, .035, .015)), ((hx - sx * .008, .83, .036), (.013, .03, .013), {'r': (.5, 0, 0)})]
        if sp.get('cuff'):
            F.append(((wr[0], .875, wr[2]), (ra * .78, .018, ra * .78)))
        emp(cid + '_antebraco' + nm, el, ba, sh)
        REC.append(('antebraco' + nm, F, arm_col, (sh, sx * TA)))
    # pernas
    for sx, nm in ((1, 'E'), (-1, 'D')):
        hp = (sx * HW * .72, .9, 0)
        kn = (sx * HW * .76, .49, .008)
        an = (sx * HW * .8, .085, -.005)
        rl = (.092 if fem else .1) * (1.1 if mus > 1 else 1)
        cx = emp(cid + '_coxa' + nm, hp, R, None)
        REC.append(('coxa' + nm, chain(hp, kn, rl * .84, rl * .68), leg_col, (hp, sx * TL)))
        JN.append(('tronco', 'coxa' + nm, hp, kn, .07, rl))
        JN.append(('coxa' + nm, 'canela' + nm, kn, an, .06, rl * .75))
        Lg = chain(kn, an, rl * .68, rl * .45) + [((an[0], .36, -.012), (rl * .62, .09, rl * .66)), ((an[0], .042, .045), (.046 * VK, .036 * VK, .112 * VK)), ((an[0], .072, -.008), (.042 * VK, .044 * VK, .05 * VK))]
        if shoe_top > .2:
            Lg += chain((an[0], .1, 0), (an[0], shoe_top, .004), rl * .56, rl * .6)
        emp(cid + '_canela' + nm, kn, cx, hp)
        REC.append(('canela' + nm, Lg, leg_col, (hp, sx * TL)))
    if sp.get('cape'):
        cc = hexc(sp['cape'])
        cl = hexc(sp.get('cape_in', sp['cape']))
        E = []
        y = 1.38
        while y > sp.get('cape_hem', .45):
            t = (1.38 - y) / (1.38 - sp.get('cape_hem', .45))
            E.append(((0, y, -.11 - .05 * t), (SW * (1.05 + .5 * t), .07, .03)))
            y -= .028
        E += [((sx * SW * 1.05, 1.36, -.02), (.06, .04, .07)) for sx in (1, -1)]
        part(cid + '_capa', E, .014, lambda x, y, z: cl if z > -.12 - .05 * (1.38 - y) / .9 + .01 else cc, HIP, tr, HIP, .35)
    body(cid, R, REC, JN, bool(skirt) or (coat is not None and hem < .75))
    print('ok', cid)
    return R


# ---------------- elenco ----------------
def veil(x, y, z):
    return hexc('#f2f0ea') if (z > .06 and y > 1.6) else hexc('#1a1a22')


VEIL = [((0, 1.63, -.015), (.12, .12, .12)), ((0, 1.5, -.07), (.12, .13, .07)), ((0, 1.4, -.09), (.17, .06, .07)),
        ((0, 1.56, .1), (.08, .1, .07), {'neg': True}), ((0, 1.47, .06), (.06, .07, .06), {'neg': True})]
HAT = [((0, 1.725, -.004), (.2, .014, .2)), ((0, 1.765, -.004), (.11, .05, .11))]
BUN = [((0, 1.7, -.075), (.05, .045, .045))]

TRANCA = [((sx * .05, 1.025, -.125), (.024, .045, .024)) for sx in (1, -1)] + [((sx * .05, 1.075, -.125), (.027, .009, .027)) for sx in (1, -1)]


def tranca_col(x, y, z):
    return hexc('#c9a24a') if y > 1.065 else hexc('#f2f0ea')


FAMILIA = {
    'yuno': dict(h=1.73, skin='#eec4a2', hair='#1c1a22', hair_hi='#6a6070', style='yuno', coat='#e6e2d8', inner='#1f4a36', open=.05, trim='#d4a842', belt='#d4a842', belt_w=.022,
                 pants='#22252e', shoes='#2a2420', shoe_top=.36, collar=True, collar_c='#e6e2d8', hem=.7, split=True, cuff=True, cuff_c='#d4a842', eyes='#e8b23a'),
    'hyoga': dict(h=1.82, skin='#f0cfb4', hair='#c9ccd4', hair_hi='#ffffff', style='hyoga', coat='#e8e6e0', inner='#1c1d24', open=.07, trim='#c9a24a', hem=.62, split=True, beltY=1.0, belt='#2f5f46', belt_w=.012,
                  pants='#3a3c46', apron='#2f5f46', shoes='#1a1a20', eyes='#e8c23a', mus=1.03),
    'setsuko': dict(h=1.56, fem=True, skin='#f3d8c6', hair='#15141c', hair_hi='#5a5870', style='bobtr', coat='#dedad0', inner='#3f6a5a', collar=True, collar_c='#3f6a5a', open=.06, hem=.62, split=True,
                    skirt='#4a4a5a', skirt_hem=.3, tights='#3a3438', shoes='#3a2a22', eyes='#7a7c8a', ear=False, extra=(TRANCA, tranca_col)),
    'satsuki': dict(h=1.69, fem=True, skin='#f3d6c4', hair='#1e1a26', hair_hi='#6a6080', style='longo', coat='#2f5fb4', inner='#1a1c24', tie='#f4f2ee', open=.045, hem=.84,
                    split=True, buttons=.07, skirt='#22243a', skirt_hem=.55, tights='#1e1e26', shoes='#111116', eyes='#8a78d8', ear=False),
}
CONTOS = {
    'etienne': dict(h=1.86, skin='#f0d0b4', hair='#7a6a5a', hair_hi='#c8bcae', style='preso', beard=True, coat='#22304e', inner='#d9ccae', open=.055, hem=.6, trim='#c9a24a',
                    pants='#5a4c3e', shoes='#2e1d14', shoe_top=.4, collar=True, collar_c='#efeae0', buttons=.03, eyes='#5a8ab0'),
    'aldeao': dict(h=1.66, skin='#e8c09a', hair='#1a1410', style='curto', coat='#3a4a6a', inner='#3a4a6a', under='#e8e2d4', vneck=True, hem=.55, belt='#6a5a3a', belt_w=.03,
                   pants='#2a2a30', shoes='#d8d0c0', eyes='#3a2a20'),
    'aldea': dict(h=1.55, fem=True, skin='#ecc8a4', hair='#1a1410', style='coque', coat='#6a3a4a', inner='#6a3a4a', under='#efe6d6', vneck=True, hem=.2, belt='#d8b46a', belt_w=.035,
                  pants='#6a3a4a', shoes='#d8d0c0', eyes='#3a2a20', ear=False),
    'crianca': dict(h=1.12, hs=1.25, skin='#efc8a4', hair='#1e1812', style='crianca', coat='#d8603a', inner='#d8603a', under='#efe6d6', vneck=True, hem=.6, belt='#f0c040',
                    pants='#3a3a48', shoes='#d8d0c0', eyes='#3a2a20'),
    'amargo': dict(h=2.1, mus=1.3, skin='#d8b49a', hair='#d8d6e0', hair_hi='#ffffff', style='amargo', coat='#2a2235', inner='#3a2e48', trim='#b07aff', belt='#c9a24a', belt_w=.035, hem=.55,
                   split=True, pants='#16121e', shoes='#16121e', shoe_top=.42, cape='#3b1f4f', cape_in='#5a2a6a', cape_hem=.3, cuff=True, eyes='#c08aff'),
    'mare': dict(h=1.64, fem=True, skin='#f2d8c0', hair='#1a2030', style='coque', coat='#2f6fa8', inner='#f2efe8', vneck=True, under='#f2efe8', hem=.45, split=True, trim='#9fd8ff',
                 belt='#e8e2f0', belt_w=.03, pants='#1e2a40', shoes='#e8e2d8', eyes='#3f8fd0', ear=False),
    'raiz': dict(h=1.76, skin='#d9a67e', hair='#1a1418', style='curto', coat='#4f7a3a', inner='#d8d0b8', vneck=True, under='#d8d0b8', hem=.5, split=True, trim='#a8c87a',
                 belt='#3a2a1a', belt_w=.03, pants='#3a3226', shoes='#2a2420', eyes='#5aa04a', mus=1.08),
    'veu': dict(h=1.62, fem=True, skin='#f4e0d0', hair='#c9a46a', coat='#1a1a22', inner='#1a1a22', hem=.12, collar=True, collar_c='#f2f0ea', belt='#7a6aa8', pants='#1a1a22',
                shoes='#1a1a22', eyes='#9a8ad0', ear=False, extra=(VEIL, veil)),
    'ladrao': dict(h=1.74, skin='#e8c09a', hair='#3a2a1a', style='curto', coat='#d0d0d0', inner='#a8a8a8', open=.04, hem=.62, split=True, pants='#888888', shoes='#2a2420',
                   shoe_top=.34, beard=True, eyes='#4a3a2a', extra=(HAT, lambda x, y, z: hexc('#2a2420'))),
}


def build(roster):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global MAT
    MAT = None
    out = []
    for cid, sp in roster.items():
        print('---', cid)
        out.append(person(cid, sp))
    return out


def lineup(objs, path):
    sc = bpy.context.scene
    for i, o in enumerate(objs):
        o.location.x = (i - (len(objs) - 1) / 2) * 0.9
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    sc.collection.objects.link(cam)
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(2.4, len(objs) * .95)
    cam.location = (0, -8, 1.05)
    cam.rotation_euler = (math.pi / 2, 0, 0)
    sc.camera = cam
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'
    sc.display.shading.color_type = 'VERTEX'
    sc.display.shading.show_object_outline = True
    sc.render.resolution_x = int(260 * len(objs))
    sc.render.resolution_y = 720
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    cam.location = (8, -6, 1.05)
    cam.rotation_euler = (math.pi / 2, 0, math.radians(53))
    sc.render.filepath = path.replace('.png', '_lado.png')
    bpy.ops.render.render(write_still=True)
    for o in objs:
        o.location.x = 0
    bpy.data.objects.remove(cam)


def export(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_attributes=True)
    print('OK', path, os.path.getsize(path))


os.makedirs(os.path.join(ROOT, 'models'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'tools', 'blender', 'out'), exist_ok=True)
for grp, roster in (('familia', FAMILIA), ('contos', CONTOS)):
    if GROUP not in (grp, 'tudo'):
        continue
    TARGET[0] = BODY_TARGET[grp]
    objs = build(roster)
    if RENDER:
        lineup(objs, os.path.join(ROOT, 'tools', 'blender', 'out', 'lineup_%s.png' % grp))
    export(os.path.join(ROOT, 'models', '%s.glb' % grp))
