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


BODY_TARGET = {'familia': 15000, 'contos': 10000, 'turma': 4500, 'conclave': 4500}
TARGET = [15000]
NORMALS = [True]  # os pacotes novos saem sem normais (o site recalcula): arquivo bem menor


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
def hair_style(style, hc, R, rnd, sp=None):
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
    elif style in ('preso', 'presof'):  # para trás num rabo baixo (Étienne); presof: com franja e mechas no rosto
        G = S(math.pi, -.2, .06)
        for k in range(12):
            az = -1.1 + 2.2 * k / 11
            L.append(([S(az, .4, -.04), S(az * .8, .95, .22), S(math.pi - az * .6, .55, .2), G + Vector((j(.01), j(.01), 0))], .038, .013))
        sides(3, 1.3, 2.2, -.1, o=.1, w=.032)
        for k in range(5):
            L.append(([G, G + Vector((j(.02), -.06, -.03)), G + Vector((j(.03), -.14, -.035)), G + Vector((j(.03), -.24, -.02))], .03, .012))
        L.append(([S(.35, .6), S(.4, .35, .2), S(.45, .05, .18), S(.5, -.15, .14)], .014, .006))
        if style == 'presof':
            bangs(6, .55, .28, o=.18, w=.03, jit=.12)
            for sg in (1, -1):
                L.append(([S(sg * .7, .9), S(sg * .85, .4, .22), S(sg * .9, -.2, .22), S(sg * .95, -.8, .14)], .03, .011))
                L.append(([S(sg * .9, .85), S(sg * 1.0, .3, .22), S(sg * 1.05, -.3, .2), S(sg * 1.1, -.9, .12)], .026, .01))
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
    elif style in ('lado', 'ladoc'):  # franja de lado cobrindo um olho (lado: comprido; ladoc: no ombro)
        for k in range(9):
            t = k / 8
            a0 = .55 - .5 * t
            L.append(([S(a0, 1.05, -.03), S(a0 * .6 - .1, .75, .2), S(-.15 - .35 * t, .25, .19), S(-.25 - .45 * t + j(.04), -.42 - .12 * t + j(.04), .12)], .034 + j(.004), .011))
        L.append(([S(.75, .9), S(.85, .5, .2), S(.95, .0, .22), S(1.0, -.55, .16)], .03, .011))
        if style == 'lado':
            back_long(10, .98, spread=.13, flare=.03)
            sides(4, 1.2, math.pi, -.45, o=.22, w=.042)
        else:
            sides(6, 1.0, math.pi, -.8, o=.22, w=.042, curl=.05)
    elif style == 'liso':  # risca no meio, sem franja, comprido
        for sg in (1, -1):
            for k in range(6):
                t = k / 5
                az = sg * (.12 + .5 * t)
                L.append(([S(sg * .04, 1.25, -.03), S(sg * (.55 + .4 * t), .95, .2), S(sg * (1.0 + .3 * t), .15, .22), Vector((sg * (.11 + .03 * t), 1.15 - .02 * k, .06 - .03 * t))], .036, .011))
        back_long(11, .98, spread=.13, flare=.03)
        sides(4, 1.3, math.pi, -.45, o=.22, w=.042)
    elif style == 'dreads':  # dreads grossos caindo até os ombros
        for k in range(30):
            az = -math.pi + 2 * math.pi * k / 30 + j(.05)
            el = rnd.uniform(.35, 1.05) if abs(az) > .9 else rnd.uniform(.9, 1.2)
            if abs(az) < .9:  # os da frente vão para os lados
                az2 = az * 1.4 + (1.5 if az >= 0 else -1.5)
                m1 = S(az * 1.3 + (.8 if az >= 0 else -.8), .85, .26)
            else:
                az2 = az
                m1 = S(az, el - .3, .22)
            e2 = S(az2, -.35, .32)
            L.append(([S(az, el, -.03), m1, e2, e2 + Vector((math.sin(az2) * .05, -.26 + j(.05), math.cos(az2) * .05 - .03))], .021, .019))
    elif style == 'shaggy':  # curto e desfiado, repicado
        bangs(9, .85, .12, o=.2, w=.03, jit=.16)
        sides(4, 1.0, 2.0, -.4, o=.2, w=.034)
        for k in range(14):
            az = math.pi + j(1.5)
            L.append(([S(az, .7), S(az, .3, .2), S(az, -.15, .3), S(az + j(.35), -.5 + j(.1), .42)], .036, .013))
        spikes(16, .35, 1.15, out=.4, tw=.4)
    if sp and sp.get('ahoge'):  # mecha rebelde no alto
        top = hc + Vector((0, R.y * 1.12, 0))
        L.append(([top, top + Vector((.01, .07, .02)), top + Vector((.035, .12, .05)), top + Vector((.06, .1, .09))], .02, .009))
    return L


def hair_col(base, hi, fx=None):
    """fx: ('mechas', cor, n) listras verticais; ('pontas', cor, início) degradê nas pontas;
    ('topo', cor, y) alto de outra cor; ('baixo', cor, y) parte de baixo de outra cor; ('iris',) iridescente"""
    b = hexc(base)
    h = hexc(hi)
    kind = fx[0] if fx else None
    c2 = hexc(fx[1]) if fx and len(fx) > 1 else h
    IR = [hexc(c) for c in ('#8fd8ff', '#ffb0dc', '#ffe890', '#c0a8ff', '#a0ffd0')]

    def f(p, u):
        k = .78 + .3 * min(1, max(0, (p.y - 1.5) / .2))
        c = shade(b, k)
        if kind == 'mechas':
            if math.sin(math.atan2(p.x, p.z) * fx[2] + 1.3) > .72:
                c = shade(c2, k)
        elif kind == 'pontas':
            c = mix(c, shade(c2, k), max(0, min(1, (u - fx[2]) / (1 - fx[2]))))
        elif kind == 'topo':
            if p.y > fx[2]:
                c = shade(c2, k)
        elif kind == 'baixo':
            if p.y < fx[2]:
                c = shade(c2, k)
        elif kind == 'iris':
            v = math.sin(p.x * 61 + p.y * 37) + math.sin(p.y * 53 - p.z * 47) + math.sin(p.z * 41 + u * 9)
            c = mix(c, IR[int((v + 3) * 1.4) % 5], .6)
        if not kind and abs(p.y - 1.665) < .012 and p.z > -.05:
            c = mix(c, h, .55)
        return mix(c, shade(c, .75), u * .25)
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
                c = inner if y >= .96 else (skirt or pants)
            if trim and w > 0 and abs(abs(x) - w) < .012 and y < 1.43:
                c = trim
        if coat and trim and abs(y - hem) < .014 and y < 1.3:
            c = trim
        if trim and sp.get('trim_band') and abs(y - sp['trim_band']) < .012:
            c = trim
        if sp.get('bib') and z > 0 and .9 < y < 1.26 and abs(x) < .1:  # peito de macacão
            c = pants
        if sp.get('strap') and abs((y - 1.39) - 1.6 * (x - .13)) < .032 and .93 < y < 1.42:  # alça cruzada
            c = C['strap']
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
            if sp.get('frill') and y < skirt_hem + .035:
                c = C['frill']
        if sp.get('buttons') and z > .05 and abs(abs(x) - sp['buttons']) < .01 and 1.0 < y < 1.38 and (y * 100) % 7 < 1.6:
            c = trim or hexc('#c9a24a')
        return c

    def sleeve():
        return C.get('sleeve_c', coat or inner)

    def arm_col(x, y, z):
        for b0, b1, bc in sp.get('bands', ()):  # braçadeiras e tatuagens
            if b0 < y < b1:
                return hexc(bc)
        if 'gloves' in C and y < sp.get('glove_top', .84):
            return C['gloves']
        if y < sp.get('sleeve', .86):
            return skin
        if sp.get('cuff') and y < sp.get('sleeve', .86) + .025:
            return C.get('cuff', trim or sleeve())
        return sleeve()

    def leg_col(x, y, z):
        if y < shoe_top:
            return shoes
        if skirt and y > skirt_hem:
            if sp.get('frill') and y < skirt_hem + .035:
                return C['frill']
            return skirt
        if apron and z > 0 and y > .52:
            return apron
        if sp.get('shorts'):
            return pants if y >= sp['shorts'] else (tights or skin)
        if tights:
            return tights
        if coat and y >= hem and hem < .9:
            return coat
        return pants

    # efeitos de pele e roupa (elenco): skin_fx(x,y,z) troca a cor da pele; stripes e susp na camisa
    skfx = sp.get('skin_fx')
    pants_is_skin = sp.get('pants') == sp['skin']

    def FX(f, is_leg=False):
        def g(x, y, z):
            c = f(x, y, z)
            if skfx and (c == skin or (is_leg and pants_is_skin and c == pants)):
                return skfx(x, y, z)
            if sp.get('stripes') and c == inner and int((y + 2) / .05) % 2:
                return C['stripes']
            if sp.get('susp') and c == inner and abs(abs(x) - .066) < .013 and .96 < y < 1.42:
                return C['susp']
            if sp.get('camo') and c == pants:
                v = math.sin(x * 31 + y * 13) * math.sin(y * 23 - z * 29) + math.sin(z * 17 + x * 11) * .5
                return hexc(sp['camo'][0]) if v > .35 else hexc(sp['camo'][1]) if v < -.45 else c
            if sp.get('lines') and coat is not None and c == coat:  # padrão geométrico na jaqueta
                if min(abs(math.sin(x * 38 + y * 22)), abs(math.sin(x * 38 - y * 22)), abs(math.sin(y * 30 + z * 5))) < .07:
                    return hexc(sp['lines'])
            if sp.get('pin') and c == inner and abs(math.sin(math.atan2(x, z + .001) * 34)) < .12:  # risca de giz
                return hexc(sp['pin'])
            return c
        return g
    torso_col, arm_col, leg_col = FX(torso_col), FX(arm_col), FX(leg_col, True)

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
    head_col = FX(head_col)
    hy = lambda y: 1.6 + (y - 1.6) * hs * .92
    H = [((0, 1.6, -.004), (.084 * hs * VK, .096 * hs * VK, .09 * hs * VK)), ((0, hy(1.54), .022 * hs), (.062 * hs * VK, .06 * hs * VK, .068 * hs * VK)),
         ((0, hy(1.497), .046 * hs), (.024 * VK, .018 * VK, .022 * VK)), ((0, hy(1.567), .09 * hs), (.006 * VK, .011 * VK, .009 * VK)),
         ((0, 1.47, 0), (.034 * VK, .045 * VK, .034 * VK))]
    if ear:
        H += [((sx * .083 * hs, hy(1.565), -.006), (.011 * VK, .022 * VK, .014 * VK)) for sx in (1, -1)]
    hd = part(cid + '_cabeca', H, .007, head_col, NECK, tr, HIP, .55)
    # cabelo
    if sp.get('style'):
        locks = hair_style(sp['style'], hc, Rh * 1.12, rnd, sp)
        locks_obj(cid + '_cabelo', locks, hc, hair_col(sp.get('hair', '#222222'), sp.get('hair_hi', '#ffffff'), sp.get('hair_fx')), NECK, hd, NECK)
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
        if sp.get('no_arm') == nm:  # sem este braço: só o ombro e a manga dobrada
            A = chain(sh, (sh[0] + sx * .012, 1.24, sh[2]), ra * 1.05, ra * .9) + [((sh[0] + sx * .01, 1.22, sh[2]), (ra * .95, ra * .7, ra * .95))]
            REC.append(('braco' + nm, A, arm_col, (sh, sx * TA)))
            JN.append(('tronco', 'braco' + nm, sh, el, .055, ra))
            emp(cid + '_antebraco' + nm, el, ba, sh)
            continue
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
    for nm, where, fn in sp.get('parts', []):
        el, cf = fn(hs)
        if where == 'cabeca':
            part(cid + '_extra' + nm, el, .008, cf, NECK, hd, NECK, .5)
        else:
            part(cid + '_extra' + nm, el, .011, cf, HIP, tr, HIP, .45)
    body(cid, R, REC, JN, bool(skirt) or (coat is not None and hem < .75))
    print('ok', cid)
    return R



# ---------------- peças do elenco (coordenadas-base de 1,70 m; hs = escala da cabeça) ----------------
def HP(hs, x, y, z):
    """ponto em volta da cabeça (centro 0, 1,6, 0) na escala da cabeça"""
    return (x * hs, 1.6 + (y - 1.6) * hs * .92, z * hs)


def const(c):
    c = hexc(c)
    return lambda x, y, z: c


def lerp3(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def path_tube(pts, r0, r1):
    E, n = [], len(pts) - 1
    for i in range(n):
        E += chain(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n)
    return E


def wings(span=1.0, drop=.6, y0=1.3, lift=.24, n=8, feather=True, col='#ffffff', tip=None, vein=None):
    """um par de asas nas costas; feather=False faz asa de membrana (gárgula)"""
    def fn(hs):
        E = []
        for sx in (1, -1):
            r0, el, tp = (sx * .06, y0, -.13), (sx * (.08 + .3 * span), y0 + lift, -.24), (sx * (.08 + .85 * span), y0 + lift * .5, -.33)
            E += chain(r0, el, .04, .03) + chain(el, tp, .03, .014)
            for k in range(n):
                t = k / (n - 1)
                p = lerp3(r0, el, t / .4) if t < .4 else lerp3(el, tp, (t - .4) / .6)
                L = drop * ((.55 + .55 * math.sin(t * math.pi * .9)) if feather else (1 - .6 * t))
                w = span * .9 / n * (.85 if feather else 1.9)
                E.append(((p[0] + sx * .02, p[1] - L * .48, p[2] - .01), (w, L * .5, .02 if feather else .017), {'r': (0, 0, sx * (.12 + .35 * t))}))
                if not feather:
                    E.append(((p[0] + sx * .01, p[1] - L * .2, p[2] - .005), (w * .8, L * .3, .017), {'r': (0, 0, sx * (.12 + .35 * t))}))
        base, tc, vc = hexc(col), hexc(tip or col), hexc(vein or col)

        def cf(x, y, z):
            if vein and y > y0 + .02:
                return vc
            return mix(base, tc, max(0, min(1, (y0 - .05 - y) / max(.01, drop * .8))))
        return E, cf
    return fn


def tail(kind, col, belly=None, col2=None):
    """cauda: 'tubarao', 'gargula', 'dragao'"""
    def fn(hs):
        c, bc, c2 = hexc(col), hexc(belly or col), hexc(col2 or col)
        if kind == 'tubarao':
            pts = [(0, .95, -.1), (0, .8, -.3), (0, .62, -.46), (0, .5, -.6), (0, .44, -.72)]
            E = path_tube(pts, .085, .03)
            E += [((0, .54, -.8), (.016, .12, .05), {'r': (-.75, 0, 0)}), ((0, .36, -.78), (.016, .09, .045), {'r': (.85, 0, 0)}), ((0, .72, -.42), (.012, .07, .04), {'r': (-.9, 0, 0)})]
        elif kind == 'dragao':
            pts = [(0, .95, -.1), (0, .78, -.3), (.05, .52, -.5), (.14, .3, -.62), (.26, .14, -.66), (.4, .08, -.62)]
            E = path_tube(pts, .08, .018) + [((.46, .07, -.6), (.06, .012, .035), {'r': (0, -.3, 0)})]
        else:
            pts = [(0, .95, -.1), (0, .8, -.28), (.04, .55, -.4), (.1, .32, -.42), (.18, .2, -.36)]
            E = path_tube(pts, .035, .016) + [((.21, .17, -.34), (.05, .045, .014), {'r': (0, 0, .7)})]

        S = []
        for i in range(len(pts) - 1):
            S += [lerp3(pts[i], pts[i + 1], k / 8) for k in range(8)]

        def cf(x, y, z):
            q = min(S, key=lambda p: (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2)
            if belly and y < q[1] - .012:
                return bc
            return c2 if (x > .3 or z < -.76) else c
        return E, cf
    return fn


def horns(col, kind='curva', tip=None):
    def fn(hs):
        E = []
        for sx in (1, -1):
            if kind == 'curva':
                pts = [HP(hs, sx * .05, 1.69, .0), HP(hs, sx * .085, 1.77, -.04), HP(hs, sx * .09, 1.82, -.11), HP(hs, sx * .07, 1.83, -.16)]
            else:  # para trás, rente à cabeça (dragão)
                pts = [HP(hs, sx * .06, 1.68, .02), HP(hs, sx * .08, 1.73, -.06), HP(hs, sx * .085, 1.74, -.15), HP(hs, sx * .07, 1.71, -.22)]
            E += path_tube(pts, .024 * hs, .006)
        c, t = hexc(col), hexc(tip or col)
        return E, (lambda x, y, z: t if (y > 1.78 or z < -.18) else c)
    return fn


def elf_ears(col):
    def fn(hs):
        E = []
        for sx in (1, -1):
            E += chain(HP(hs, sx * .08, 1.565, -.006), HP(hs, sx * .135, 1.61, -.04), .016, .004)
        return E, const(col)
    return fn


def earrings(col, low=False):
    def fn(hs):
        E = []
        for sx in (1, -1):
            E.append((HP(hs, sx * .087, 1.525, -.004), (.011, .011, .011)))
            if low:
                E.append((HP(hs, sx * .087, 1.49, -.004), (.008, .016, .008)))
        return E, const(col)
    return fn


def fur(col, y=1.41, r=.15, lumps=16, stole=False, low=1.0, size=1.0):
    """gola ou manto de pele em volta dos ombros"""
    def fn(hs):
        rnd = random.Random(col)
        E = []
        for k in range(lumps):
            a = k / lumps * math.tau
            E.append(((math.sin(a) * r, y + rnd.uniform(-.01, .02), math.cos(a) * r * .8 - .01), (.06 * size, .05 * size, .06 * size)))
            E.append(((math.sin(a) * r * 1.45 * low, y - .06, math.cos(a) * r * 1.05 * low - .02), (.07 * size, .045 * size, .065 * size)))
        if stole:
            for sx in (1, -1):
                yy = 1.34
                while yy > .9:
                    E.append(((sx * (.11 + rnd.uniform(-.008, .008)), yy, .095 + (1.35 - yy) * .05), (.058, .05, .045)))
                    yy -= .035
        return E, const(col)
    return fn


def hood(col, inner=None):
    def fn(hs):
        E = [(HP(hs, 0, 1.63, -.02), (.14 * hs, .14 * hs, .14 * hs)), (HP(hs, 0, 1.5, -.08), (.13, .12, .08)), ((0, 1.41, -.07), (.18, .06, .09)),
             (HP(hs, 0, 1.56, .1), (.088 * hs, .108 * hs, .08 * hs), {'neg': True}), (HP(hs, 0, 1.47, .07), (.07, .07, .06), {'neg': True})]
        c, ic = hexc(col), hexc(inner or col)
        return E, (lambda x, y, z: ic if z > .06 else c)
    return fn


def shark_hood(col, belly, dark='#1a1c22'):
    def fn(hs):
        E = [(HP(hs, 0, 1.64, 0), (.125 * hs, .165 * hs, .128 * hs)), (HP(hs, 0, 1.8, .015), (.07 * hs, .06 * hs, .07 * hs)), (HP(hs, 0, 1.5, -.02), (.11, .07, .1)),
             (HP(hs, 0, 1.82, -.08), (.014, .07, .06), {'r': (-.6, 0, 0)})]
        c, b, d = hexc(col), hexc(belly), hexc(dark)

        def cf(x, y, z):
            if abs(abs(x) - .1 * hs) < .03 and abs(y - HP(hs, 0, 1.66, 0)[1]) < .025 and z > .0:
                return d
            if abs(x) < .007 and z > .05:
                return d
            if z > .05 and y < HP(hs, 0, 1.6, 0)[1]:
                return b
            return c
        return E, cf
    return fn


def flat_cap(col, k=1.0):
    def fn(hs):
        return [(HP(hs, 0, 1.69 + .03 * (k - 1), -.01), (.112 * hs * k, .045 * hs * k, .118 * hs * k)), (HP(hs, 0, 1.672 + .03 * (k - 1), .1 * k), (.085 * hs * k, .012, .06 * hs * k))], const(col)
    return fn


def leaves(col, spots):
    def fn(hs):
        rnd = random.Random(col + str(len(spots)))
        E = []
        for p in spots:
            E.append(((p[0], p[1], p[2]), (.035, .012, .022), {'r': (rnd.uniform(-.6, .6), rnd.uniform(0, 3), rnd.uniform(-.6, .6))}))
        return E, const(col)
    return fn


def head_wings(col, tip):
    def fn(hs):
        E = []
        for sx in (1, -1):
            for k in range(3):
                E.append((HP(hs, sx * (.1 + k * .01), 1.66 + k * .03, -.03 - k * .03), (.014, .07 - k * .012, .035), {'r': (-.5 - k * .2, 0, -sx * (.5 + k * .15))}))
        c, t = hexc(col), hexc(tip)
        return E, (lambda x, y, z: t if y > HP(hs, 0, 1.71, 0)[1] else c)
    return fn


def crest(col, tip):
    def fn(hs):
        E = []
        for k, a in enumerate((-.35, 0, .35)):
            b = HP(hs, a * .05, 1.7, -.03)
            t = (b[0] + math.sin(a) * .12, b[1] + .16, b[2] - .08)
            E += chain(b, t, .009, .005) + [(t, (.018, .024, .012))]
        c, tc = hexc(col), hexc(tip)
        return E, (lambda x, y, z: tc if y > HP(hs, 0, 1.84, 0)[1] else c)
    return fn


def peacock(col, ring, eye, n=15, L=.95):
    def fn(hs):
        E, tips = [], []
        for k in range(n):
            a = -1.3 + 2.6 * k / (n - 1)
            c0 = (math.sin(a) * L * .5, 1.0 + math.cos(a) * L * .5, -.26 - .02 * abs(a))
            E.append((c0, (.055, L * .5, .012), {'r': (0, 0, -a)}))
            tp = (math.sin(a) * L * .84, 1.0 + math.cos(a) * L * .84, -.25 - .02 * abs(a))
            E.append((tp, (.075, .09, .016), {'r': (0, 0, -a)}))
            tips.append(tp)
        c, rc, ec = hexc(col), hexc(ring), hexc(eye)

        def cf(x, y, z):
            d = min(math.dist((x, y), t[:2]) for t in tips)
            return ec if d < .03 else rc if d < .055 else c
        return E, cf
    return fn


def dorsal(col):
    def fn(hs):
        return [((0, 1.24, -.16), (.018, .13, .07), {'r': (-.65, 0, 0)}), ((0, 1.16, -.15), (.02, .05, .06))], const(col)
    return fn


def eyepatch(col):
    def fn(hs):
        return [(HP(hs, -.038, 1.582, .086), (.03 * hs, .024 * hs, .014))], const(col)
    return fn


def medal(col):
    def fn(hs):
        return [((0, 1.2, .118), (.032, .032, .012)), ((0, 1.205, .124), (.018, .018, .008))], const(col)
    return fn


def stone(base, line, k=1.0):
    b, l = hexc(base), hexc(line)

    def f(x, y, z):
        v = math.sin(x * 41 * k + math.sin(y * 17 * k) * 2.2) * math.sin(y * 33 * k + z * 29 * k + math.sin(x * 23) * 1.5)
        n = math.sin(x * 9 + y * 7 + z * 11) * .06
        return l if abs(v) < .045 else shade(b, .93 + n)
    return f


def patches(base, spot, k=1.0, cut=.62, where=None):
    b, sc = hexc(base), hexc(spot)

    def f(x, y, z):
        v = math.sin(x * 37 * k + y * 11) * math.sin(y * 29 * k - z * 23 * k) + math.sin(z * 19 + x * 13) * .4
        if where and not where(x, y, z):
            return b
        return sc if v > cut else b
    return f


def shark_skin(base, belly):
    b, w = hexc(base), hexc(belly)

    def f(x, y, z):
        if z > .03 and 1.0 < y < 1.43 and abs(x) < .1:
            return w
        if 1.44 < y < 1.5 and abs(abs(x) - .04) < .03 and z < .02 and z > -.03 and int(y * 160) % 2:
            return shade(b, .7)
        return b
    return f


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

def helmet(col, crest, visor):
    def fn(hs):
        E = [(HP(hs, 0, 1.61, -.005), (.108 * hs, .122 * hs, .112 * hs)), (HP(hs, 0, 1.5, .02), (.07 * hs, .06 * hs, .075 * hs)), ((0, 1.46, -.01), (.06, .05, .06)),
             (HP(hs, 0, 1.73, .0), (.012, .06 * hs, .09 * hs))]
        c, cr, v = hexc(col), hexc(crest), hexc(visor)

        def cf(x, y, z):
            if abs(x) < .016 and y > HP(hs, 0, 1.64, 0)[1]:
                return cr
            if z > .05 and abs(y - HP(hs, 0, 1.585, 0)[1]) < .02:
                return v
            return c
        return E, cf
    return fn

def mushrooms(spots, cap, stem):
    def fn(hs):
        E = []
        for p in spots:
            E += [((p[0], p[1], p[2]), (.012, .022, .012)), ((p[0], p[1] + .024, p[2]), (.032, .014, .032))]
        c, st = hexc(cap), hexc(stem)
        return E, (lambda x, y, z: c if any(y > p[1] + .014 and math.dist((x, z), (p[0], p[2])) < .04 for p in spots) else st)
    return fn


def prism(base):
    b = hexc(base)
    P = [hexc(c) for c in ('#bfefff', '#ffd0ea', '#fff2b8', '#d8c8ff')]

    def f(x, y, z):
        v = math.sin(x * 53 + y * 31) + math.sin(y * 47 - z * 41) + math.sin(z * 37 + x * 29)
        i = int((v + 3) * 1.6) % 6
        return mix(b, P[i], .38) if i < 4 else b
    return f

def snakes(col, belly, n=6):
    """mechas que viram serpentes: saem da nuca, curvam para fora e terminam numa cabeça"""
    def fn(hs):
        E = []
        for k in range(n):
            a = (k / (n - 1) - .5) * 2.4
            sx, cz = math.sin(a), math.cos(a)
            p0 = HP(hs, sx * .07, 1.6, -.06 * cz)
            pts = [p0]
            for j in range(1, 6):
                t = j / 5
                pts.append((p0[0] + sx * .12 * t, p0[1] - .2 * t + math.sin(t * 5 + k) * .03, p0[2] - .1 * t * cz - .02 + math.cos(t * 6 + k) * .025))
            E += path_tube(pts, .022, .014)
            q = pts[-1]
            E.append(((q[0] + sx * .02, q[1] + .015, q[2] - .01), (.026, .018, .032)))
        c, b = hexc(col), hexc(belly)
        return E, (lambda x, y, z: b if (y * 60 + z * 40) % 2 < .6 else c)
    return fn


def tendrils(col, tip, n=95, seed=7):
    """corpo coberto de ramos (híbrido de planta): mechas grossas que saem do tronco e caem curvando"""
    def fn(hs):
        rnd = random.Random(seed)
        E = []
        for i in range(n):
            u, v = rnd.uniform(0, math.tau), rnd.uniform(-.9, 1.0)
            c = (0, 1.28, -.01)
            p = (c[0] + math.cos(u) * .27 * math.sqrt(1 - v * v * .7), c[1] + v * .5, c[2] + math.sin(u) * .24 * math.sqrt(1 - v * v * .7))
            if p[2] > .1 and 1.48 < p[1] < 1.7 and abs(p[0]) < .09:
                continue
            d = (p[0] - c[0], 0, p[2] - c[2])
            L = math.hypot(d[0], d[2]) or 1
            d = (d[0] / L, 0, d[2] / L)
            pts, q = [p], p
            for k in range(5):
                q = (q[0] + d[0] * (.03 - k * .008), q[1] - .06 - k * .012, q[2] + d[2] * (.03 - k * .008))
                pts.append(q)
            E += path_tube(pts, .045, .03)
        c1, c2 = hexc(col), hexc(tip)
        return E, (lambda x, y, z: c2 if y < .72 else shade(c1, .9 + .2 * math.sin(x * 40 + z * 30)))
    return fn

def mask(col, line=None):
    """máscara cobrindo boca e nariz"""
    def fn(hs):
        E = [(HP(hs, 0, 1.53, .03), (.07 * hs, .052 * hs, .078 * hs)), (HP(hs, 0, 1.49, .0), (.05 * hs, .03 * hs, .06 * hs))]
        c, l = hexc(col), hexc(line or col)
        return E, (lambda x, y, z: l if abs(y - HP(hs, 0, 1.53, 0)[1]) < .005 else c)
    return fn


def goggles(frame, lens, y=1.7):
    """óculos de proteção na testa, com a tira em volta da cabeça"""
    def fn(hs):
        E = []
        for sx in (1, -1):
            E.append((HP(hs, sx * .036, y, .098), (.027 * hs, .023 * hs, .01 * hs)))
            E.append((HP(hs, sx * .036, y, .104), (.019 * hs, .016 * hs, .01 * hs)))
        for k in range(18):
            a = k / 18 * math.tau
            E.append((HP(hs, math.sin(a) * .088, y - .03 * (1 - math.cos(a)) * .5, math.cos(a) * (.094 + .014 * (1 - math.cos(a)) * .5)), (.013 * hs, .009 * hs, .013 * hs)))
        f, l = hexc(frame), hexc(lens)
        return E, (lambda x, y_, z: l if z > .107 * hs else f)
    return fn


def choker(col, y=1.465, r=.038, gem=None):
    def fn(hs):
        E = [((math.sin(a) * r, y, math.cos(a) * r * .95), (.01, .009, .01)) for a in (k / 18 * math.tau for k in range(18))]
        if gem:
            E.append(((0, y - .014, r * .95 + .006), (.008, .012, .005)))
        c, g = hexc(col), hexc(gem or col)
        return E, (lambda x, y_, z: g if (gem and y_ < y - .007 and z > r * .9) else c)
    return fn


def necklace(col, pend=None, pcol=None, drop=.08, bead=.009, n=15, wide=.075):
    """colar em U no peito; pend: 'gem' (pedra) ou 'fang' (presas)"""
    def fn(hs):
        E = []
        for k in range(n):
            t = -1 + 2 * k / (n - 1)
            E.append(((t * wide, 1.44 - drop * (1 - t * t), .045 + .032 * (1 - t * t) + drop * .1), (bead, bead, bead * .8)))
        py = 1.44 - drop - .024
        if pend == 'gem':
            E.append(((0, py, .085 + drop * .1), (.017, .021, .009)))
        elif pend == 'fang':
            E += [((sx * .02, py + .004 * abs(sx), .085), (.007, .022, .006), {'r': (0, 0, sx * .3)}) for sx in (-1, 0, 1)]
        c, pc = hexc(col), hexc(pcol or col)
        return E, (lambda x, y, z: pc if (pend and y < 1.44 - drop - .008) else c)
    return fn


def headband(col, y=1.7, n=20, size=.011, zig=True):
    """tiara em volta da cabeça, por cima da franja"""
    def fn(hs):
        E = []
        for k in range(n):
            a = k / n * math.tau
            p = HP(hs, math.sin(a) * .1, y - .035 * (1 - math.cos(a)) * .5, math.cos(a) * (.104 + .014 * (1 - math.cos(a)) * .5))
            E.append((p, (size * hs, size * hs * (2.0 if zig and k % 2 else 1), size * hs)))
        return E, const(col)
    return fn


def badge(strap, card):
    """crachá pendurado no pescoço"""
    def fn(hs):
        E = []
        for sx in (1, -1):
            E += chain((sx * .045, 1.45, .02), (sx * .012, 1.2, .112), .005, .005)
        E.append(((0, 1.16, .113), (.026, .036, .006)))
        s_, c = hexc(strap), hexc(card)
        return E, (lambda x, y, z: c if y < 1.2 else s_)
    return fn


def brooch(col, pos=(0, 1.41, .056), size=.013):
    def fn(hs):
        return [(pos, (size, size, size * .6))], const(col)
    return fn


def cravat(col, pin=None):
    """gravata de laço volumosa com broche"""
    def fn(hs):
        E = [((0, 1.415, .05), (.03, .02, .025)), ((0, 1.35, .072), (.028, .04, .016)), ((0, 1.392, .08), (.011, .011, .008))]
        E += [((sx * .025, 1.39, .064), (.026, .02, .018)) for sx in (1, -1)]
        c, p = hexc(col), hexc(pin or col)
        return E, (lambda x, y, z: p if (pin and z > .084 and abs(y - 1.392) < .012) else c)
    return fn


def pads(col, x=.15, y=1.375, r=(.07, .04, .075), trim=None):
    """ombreiras (armadura ou dragonas)"""
    def fn(hs):
        E = [((sx * x, y, 0), r) for sx in (1, -1)]
        c, t = hexc(col), hexc(trim or col)
        return E, (lambda x_, y_, z: t if (trim and y_ < y - r[1] * .55) else c)
    return fn


def braid(col, pts, r=.022, tie=None):
    """trança: contas alternadas ao longo de um caminho (coordenadas absolutas)"""
    def fn(hs):
        S, E = [], []
        for i in range(len(pts) - 1):
            S += [lerp3(pts[i], pts[i + 1], k / 6) for k in range(6)]
        S.append(pts[-1])
        for i, p in enumerate(S):
            rr = r * (1 - .35 * i / len(S))
            E.append(((p[0] + (.006 if i % 2 else -.006), p[1], p[2]), (rr, rr * 1.25, rr), {'r': (0, 0, .5 if i % 2 else -.5)}))
        end = S[-1]
        if tie:
            E.append(((end[0], end[1] + .012, end[2]), (r * .85, .01, r * .85)))
        c, t = hexc(col), hexc(tie or col)
        return E, (lambda x, y, z: t if (tie and abs(y - end[1] - .012) < .009) else shade(c, .85 + .15 * math.sin(y * 160)))
    return fn


def cords(col, n=2):
    """cordões pendurados do capuz"""
    def fn(hs):
        E = []
        for sx in (1, -1):
            E += chain((sx * .035, 1.47, .1), (sx * .04, 1.3, .118), .006, .006) + [((sx * .04, 1.29, .118), (.01, .016, .01))]
        return E, const(col)
    return fn


def diamonds(base, gold, k=11):
    """losangos dourados pelo corpo (armadura)"""
    b, g = hexc(base), hexc(gold)

    def f(x, y, z):
        u, v = (x * k) % 1 - .5, (y * k * .8) % 1 - .5
        return g if (abs(u) + abs(v) < .22 and z > .02 and .98 < y < 1.4 and abs(x) < .16) else b
    return f


# ---------------- elenco da ilha (fichas do RP): turma da sala de aula e o Conclave ----------------
TURMA = {
    'gilgamesh': dict(h=1.85, mus=1.12, skin='#f2d4b2', hair='#ecc65a', hair_hi='#fff4b8', style='hyoga', coat='#1c1a20', inner='#1c1a20', vneck=True, under='#f2d4b2', open=.11, trim='#d4a842', hem=.66, split=True,
                      belt='#d4a842', belt_w=.026, pants='#2c2622', shoes='#1e1a18', shoe_top=.3, cuff=True, cuff_c='#d4a842', eyes='#c8302a',
                      parts=[('Colar', 'tronco', necklace('#d4a842', pend='gem', pcol='#c8302a', drop=.1, bead=.015, n=19, wide=.085)), ('Brincos', 'cabeca', earrings('#d4a842', low=True))]),
    'hideki': dict(h=1.76, skin='#f3dfd0', hair='#eef2f6', hair_hi='#a8cdee', style='shaggy', hair_fx=('pontas', '#b4d4f0', .55), inner='#f6f4f0', collar=True, collar_c='#f6f4f0',
                   vneck=True, under='#f3dfd0', pants='#262c3a', shoes='#1c1c22', eyes='#3a9ae0', parts=[('Brincos', 'cabeca', earrings('#2a6ae8', low=True))]),
    'hera': dict(h=1.64, fem=True, skin='#9aa47c', hair='#5a3a22', hair_hi='#9ac06a', style='longo', hair_fx=('pontas', '#6f8f3a', .5), inner='#e2d6b8', susp='#6a2a22',
                 pants='#4a3e2c', shoes='#2a2018', shoe_top=.26, eyes='#e8b83a', ear=False, skin_fx=patches('#9aa47c', '#6f8f4a', 1.0, .8),
                 parts=[('Bone', 'cabeca', flat_cap('#8a2a2a', 1.25)), ('Orelhas', 'cabeca', elf_ears('#9aa47c')), ('Chifres', 'cabeca', horns('#4a4a50', tip='#2a2a30')),
                        ('Asas', 'tronco', wings(.55, .4, 1.3, .18, 7, False, '#8a8c88', vein='#5a5c58')),
                        ('Cauda', 'tronco', tail('gargula', '#8a8c88')), ('Folhas', 'tronco', leaves('#5f9a3a', [(.16, 1.38, .02), (.19, 1.33, -.03), (-.17, 1.37, .0), (.12, 1.42, -.06), (-.05, 1.0, .12)]))]),
    'gura': dict(h=1.57, fem=True, skin='#f4dccb', hair='#1a1c28', hair_hi='#d8324a', style='bob', hair_fx=('pontas', '#d8324a', .5), coat='#22263a', inner='#9a9ca4', open=.08, hem=.84,
                 vneck=True, under='#f4f2ee', collar=True, collar_c='#f4f2ee', tie='#2f6fd0', skirt='#1a1a22', skirt_hem=.58, tights='#2a242a', shoes='#3a7ad8', shoe_top=.14, eyes='#d83040',
                 parts=[('Cauda', 'tronco', tail('tubarao', '#56647a', belly='#e8ecef')), ('Gargantilha', 'tronco', choker('#16161c'))]),
    'fishe': dict(h=1.72, skin='#efd8c4', hair='#2a2a30', coat='#dfe3e8', inner='#dfe3e8', hem=.86, cuff=True, cuff_c='#c8ccd2', pants='#2a303a', shoes='#1c1e24', shoe_top=.14,
                  eyes='#1a1a1a', ear=False, parts=[('Capuz', 'cabeca', shark_hood('#dfe3e8', '#f6f7f8')), ('Cordoes', 'tronco', cords('#c8303a'))]),
    'libelle': dict(h=1.7, fem=True, skin='#f4e0d6', hair='#b8282e', hair_hi='#ff8a5a', style='ladoc', hair_fx=('pontas', '#ff7a3a', .55), inner='#d8a83a', collar=True, collar_c='#d8a83a',
                    skirt='#8a1e24', skirt_hem=.12, shoes='#1a1418', eyes='#f0a020', ear=False, skin_fx=patches('#f4e0d6', '#c0383a', 1.2, .9, where=lambda x, y, z: y < 1.45),
                    parts=[('Chifres', 'cabeca', horns('#1e1a22', 'tras')), ('Orelhas', 'cabeca', elf_ears('#f4e0d6')), ('Cauda', 'tronco', tail('dragao', '#b8282e', belly='#e8a07a')),
                           ('Gargantilha', 'tronco', choker('#c9a24a'))]),
    'rosalina': dict(h=1.62, fem=True, skin='#f4e2d8', hair='#2a1c1a', hair_hi='#c0703a', style='longo', hair_fx=('pontas', '#9a5a32', .6), inner='#2c3a7a', collar=True, collar_c='#f2eee8',
                     belt='#16141c', belt_w=.06, beltY=1.04, skirt='#2c3a7a', skirt_hem=.6, frill='#f2eee8', tights='#1c1a22', shoes='#1c1a22', shoe_top=.42, puff=True, cuff=True,
                     cuff_c='#f2eee8', eyes='#7ab0e0', ear=False, skin_fx=patches('#f4e2d8', '#7a6ad8', 1.4, .93, where=lambda x, y, z: y < 1.42),
                     parts=[('Rosas', 'cabeca', leaves('#c0304a', [(.085, 1.69, .0), (.1, 1.66, -.03), (.07, 1.7, -.05)])), ('Broche', 'tronco', brooch('#c0304a'))]),
    'zofia': dict(h=1.55, fem=True, skin='#f6e6dc', hair='#a8d8f0', hair_hi='#e8f8ff', style='curto', coat='#f0dade', inner='#f0dade', hem=.8, puff=True, sleeve=.8, cuff=True, cuff_c='#e2c8cc',
                  pants='#3a3e4a', shoes='#f2f0ec', shoe_top=.14, eyes='#c87a5a', ear=True, mus=1.05, parts=[('Cordoes', 'tronco', cords('#f6f2f2'))]),
    'yennefer': dict(h=1.72, fem=True, skin='#f6e4d8', hair='#f0e2b0', hair_hi='#ffffff', style='liso', coat='#1e1c22', inner='#7a7a80', open=.07, trim='#2f7a4a', hem=.3, split=True,
                     vneck=True, under='#f2f0ec', collar=True, collar_c='#f2f0ec', tie='#2f7a4a', skirt='#2e2e34', skirt_hem=.58, tights='#18181c', shoes='#141416', eyes='#7ad07a', ear=False,
                     parts=[('Brincos', 'cabeca', earrings('#c9a24a', low=True))]),
    'sarah': dict(h=1.6, fem=True, skin='#f4e2d4', hair='#5a3e2a', hair_hi='#c8925a', style='shaggy', coat='#e89a3a', inner='#e89a3a', hem=.9, cuff=True, cuff_c='#d8902a', sleeve=.8,
                  collar=True, collar_c='#e89a3a', pants='#2a2420', shorts=.66, shoes='#2a2220', shoe_top=.2, eyes='#e8a82a', ear=False,
                  parts=[('Tufos', 'cabeca', head_wings('#6a4a30', '#efe0c0')), ('Cracha', 'tronco', badge('#2a2a30', '#f2f0ec'))]),
    'nika': dict(h=1.66, fem=True, skin='#f4e0d8', hair='#d4b0ec', hair_hi='#ffd6f2', style='longo', hair_fx=('pontas', '#f0a8d8', .5), coat='#1c1a24', inner='#16141c', open=.04, hem=.84,
                 split=True, collar=True, collar_c='#16141c', skirt='#1a1620', skirt_hem=.58, tights='#1e1a26', shoes='#1a1620', shoe_top=.3, eyes='#e05aa8', ear=False,
                 parts=[('Cogumelos', 'tronco', mushrooms([(.12, .97, .07), (.14, .95, .02), (-.13, .97, .05)], '#8a4ac0', '#efe6f4')), ('Broche', 'tronco', brooch('#3ab0a8', size=.015))]),
    'diane': dict(h=1.64, fem=True, skin='#eef4f8', hair='#e8f4ff', hair_hi='#a8e0ff', style='bob', hair_fx=('iris',), inner='#1c1c24', collar=True, collar_c='#f6f6f8', tie='#f6f6f8',
                  skirt='#1a1a22', skirt_hem=.62, tights='#1a1a22', shoes='#1a1a22', eyes='#9ad8f0', ear=False, skin_fx=prism('#eef4f8')),
    'himawari': dict(h=1.7, fem=True, skin='#f6e4da', hair='#b8d4c8', hair_hi='#f0e040', style='longo', hair_fx=('mechas', '#e8f040', 5), coat='#1c1d22', inner='#f2f2f0', open=.08, hem=.86,
                     lines='#e8e040', buttons=.04, tie='#2a9a9a', pants='#1a1a1e', shorts=.72, shoes='#1a1a1e', shoe_top=.3, cuff=True, cuff_c='#e8d83a', eyes='#e04a7a', ear=False,
                     parts=[('Gola', 'tronco', fur('#26262e', 1.43, .12, 14, low=.85, size=.7)), ('Tiara', 'cabeca', headband('#141418'))]),
    'isan': dict(h=1.72, fem=True, skin='#f4e2d8', hair='#3a8ad8', hair_hi='#f0a8c8', style='longo', hair_fx=('mechas', '#f0a8c8', 6), inner='#16161c', collar=True, collar_c='#16161c',
                 pants='#16161c', shorts=.8, shoes='#16161c', shoe_top=.56, belt='#8a8a96', belt_w=.018, sleeve=1.2, gloves='#16161c', glove_top=1.16, eyes='#7ac8f0', ear=False,
                 parts=[('Brincos', 'cabeca', earrings('#7ad8e8', low=True))]),
    'mirulian': dict(h=1.62, fem=True, skin='#f6e4dc', hair='#9a7ad0', hair_hi='#e0d4ff', style='bob', inner='#22202a', pin='#5a5664', collar=True, collar_c='#22202a', sleeve_c='#8a8a96',
                     puff=True, skirt='#a82030', skirt_hem=.66, tights='#1e1a22', shoes='#1a1618', shoe_top=.14, eyes='#d84a6a', ear=False,
                     parts=[('Colar', 'tronco', necklace('#f4f0ea', drop=.05, bead=.008, n=17)), ('Broche', 'tronco', brooch('#c0203a', pos=(0, 1.32, .074), size=.016))]),
    'dorian': dict(h=1.84, mus=1.18, skin='#a8744e', hair='#2a1c12', hair_hi='#6a4a30', style='yuno', ahoge=True, inner='#1e1c22', pants='#1e1c22', shoes='#2a2018', shoe_top=.34,
                   belt='#d4a842', belt_w=.03, sleeve=1.2, bands=[(.95, .965, '#2a5ad0'), (.87, 1.04, '#d4a842')], eyes='#e8b040', cape='#f2eee6', cape_in='#e2dccf', cape_hem=.5,
                   parts=[('Colar', 'tronco', necklace('#d4a842', pend='gem', pcol='#2a5ad0', drop=.09, bead=.016, n=19, wide=.09)), ('Brincos', 'cabeca', earrings('#d4a842', low=True))]),
    'busshu': dict(h=2.05, mus=1.45, skin='#24263a', hair='#24263a', pants='#1c1e2c', shoes='#c83a6a', shoe_top=.2, eyes='#f4f4ee', ear=False,
                   skin_fx=lambda x, y, z: hexc('#c83a6a') if (y < .95 and abs(x) > .2) else hexc('#24263a'),
                   parts=[('Ramos', 'tronco', tendrils('#3a8ab8', '#2f7f9c'))]),
    'zhuo': dict(h=1.82, mus=1.22, skin='#c8946a', hair='#ecc84a', hair_hi='#fff2a0', style='yuno', coat='#b8306a', inner='#c8946a', open=.13, trim='#e05a90', hem=.86, split=True,
                 pants='#1a1a20', shoes='#141416', shoe_top=.3, belt='#c8ccd4', belt_w=.02, gloves='#16161a', eyes='#5ab08a',
                 skin_fx=patches('#c8946a', '#3a9a8a', 1.3, .95, where=lambda x, y, z: y < 1.3 and abs(x) > .17),
                 parts=[('Gargantilha', 'tronco', choker('#16161a', r=.04)), ('Colar', 'tronco', necklace('#2a2a2e', pend='fang', pcol='#f2ece0', drop=.07, bead=.006, n=13))]),
    'yasashi': dict(h=1.74, skin='#f4e0d4', hair='#bfe8c8', hair_hi='#f4fff0', style='shaggy', coat='#16161c', inner='#16161c', collar=True, collar_c='#16161c', tie='#f2f0ec', trim='#3a3a46',
                    hem=.84, belt='#8a8a96', belt_w=.02, strap='#3a3a46', pants='#16161c', shoes='#121214', shoe_top=.36, cuff=True, cuff_c='#2a2a34', gloves='#16161c', no_arm='E', eyes='#b07ae0',
                    parts=[('Brincos', 'cabeca', earrings('#c8ccd4', low=True))]),
    'noah': dict(h=1.8, skin='#f2dcc8', hair='#3a5ad0', hair_hi='#f0902a', style='amargo', hair_fx=('topo', '#f0a040', 1.665), coat='#2a46a8', inner='#8a8c94', collar=True, collar_c='#8a8c94',
                 open=.05, trim='#eef0f4', hem=.66, split=True, pants='#1e2236', shoes='#2a2018', shoe_top=.3, gloves='#7a5232', glove_top=.86, eyes='#e8a84a',
                 parts=[('Oculos', 'cabeca', goggles('#5a4a3a', '#f0c060'))]),
    'ludovic': dict(h=1.83, skin='#f2e4dc', hair='#ece4d0', hair_hi='#ffffff', style='presof', coat='#a8242e', inner='#d8c8a8', open=.07, trim='#c9a24a', hem=.6, split=True, buttons=.03,
                    collar=True, collar_c='#f2f0ec', pants='#6a6a70', shoes='#1e1a18', shoe_top=.3, cuff=True, cuff_c='#f2f0ec', gloves='#f2f0ec', eyes='#8a9ab8',
                    parts=[('Gravata', 'tronco', cravat('#2a7ab8', pin='#d4a842'))]),
    'akai': dict(h=1.76, skin='#f2d8c4', hair='#e8743a', hair_hi='#ffb060', style='yuno', inner='#22284a', collar=True, collar_c='#d8c48a', buttons=.035, trim='#d8c48a', pants='#22284a',
                 shoes='#1e1a18', shoe_top=.34, belt='#d8c48a', belt_w=.025, cape='#b8282a', cape_in='#8a1e22', cape_hem=.6, eyes='#3ac8a0',
                 parts=[('Gola', 'tronco', fur('#f2ece0', 1.43, .14, 14, low=.9)),
                        ('Tranca', 'cabeca', braid('#e8743a', [(0, 1.56, -.11), (0, 1.4, -.17), (.01, 1.15, -.19), (.0, .95, -.18)], r=.024, tie='#d8c48a'))]),
}
CONCLAVE = {
    'julius': dict(h=1.82, skin='#f2d6b8', hair='#dcb46a', hair_hi='#fff0c0', style='curto', coat='#7a1e2c', inner='#efe9dc', open=.05, trim='#d4a842', hem=.14, split=True,
                   pants='#3a2a2e', shoes='#2a1e1a', cape='#7a1e2c', cape_in='#3a1624', cape_hem=.14, cuff=True, cuff_c='#efe9dc', eyes='#8a7ad0',
                   parts=[('Manto', 'tronco', fur('#f4f2ee', 1.42, .15, 18)), ('Medalha', 'tronco', necklace('#d4a842', pend='gem', pcol='#2a9a5a', drop=.2, bead=.008, n=21, wide=.1))]),
    'jinbe': dict(h=2.15, mus=1.42, skin='#6f8fb0', hair='#141418', hair_hi='#3a3a48', style='coque', coat='#d8642a', inner='#d8642a', under='#6f8fb0', vneck=True, hem=.48, split=True,
                  trim='#a8481e', belt='#3050a8', belt_w=.045, pants='#1d2a38', shoes='#141418', eyes='#e8c23a', skin_fx=shark_skin('#6f8fb0', '#c8d8e6'),
                  parts=[('Barbatana', 'tronco', dorsal('#5a7898'))]),
    'suoh': dict(h=1.86, skin='#efd2b8', hair='#9a2a34', hair_hi='#ff6a4a', style='yuno', coat='#1e1d24', inner='#e8e4dc', open=.08, hem=.66, split=True, pants='#1e1e24', shoes='#141418',
                 shoe_top=.32, cuff=True, cuff_c='#c8ccd4', eyes='#e05a3a', parts=[('Gola', 'tronco', fur('#141218', 1.43, .13, 16, low=.9, size=.8)), ('Brinco', 'cabeca', earrings('#c8303a'))]),
    'zephyr': dict(h=1.74, fem=True, skin='#f0d8c4', hair='#8ec8ea', hair_hi='#d8f0ff', style='bob', inner='#b8a8e0', collar=True, collar_c='#22222a', pants='#b8a8e0', shoes='#8a8e9c',
                   shoe_top=.46, gloves='#9a9eac', glove_top=1.0, eyes='#e8a040', ear=False,
                   parts=[('Asas', 'tronco', wings(1.05, .72, 1.32, .3, 9, True, '#c8823a', tip='#f0d8a0')), ('AsasCabeca', 'cabeca', head_wings('#8ec8ea', '#e8f6ff')),
                          ('Mascara', 'cabeca', mask('#d8a0b0', '#a87080')), ('Ombreiras', 'tronco', pads('#a0a4b4', x=.135, trim='#7a7e8c')),
                          ('Gola', 'tronco', choker('#22222a', y=1.46, r=.046)), ('Cauda', 'tronco', tail('gargula', '#5a4a3a'))]),
    'onyx': dict(h=2.05, mus=1.38, skin='#6a6e74', hair='#4a4e54', pants='#6a6e74', shoes='#5a5e64', belt='#7a5a3a', belt_w=.03, apron='#4a3a2e', eyes='#5fe8ff', ear=False,
                 skin_fx=stone('#6a6e74', '#4fd8f0'),
                 parts=[('Chifres', 'cabeca', horns('#4a4e54', tip='#2e3238')), ('Asas', 'tronco', wings(.95, .6, 1.34, .3, 7, False, '#5c6066', vein='#4fd8f0')), ('Cauda', 'tronco', tail('gargula', '#5c6066'))]),
    'shen': dict(h=1.8, skin='#f4f2ee', hair='#f4f2ee', coat='#8a2430', inner='#8a2430', trim='#3a1418', lines='#6a1a22', hem=.3, split=True, belt='#3a1418', belt_w=.03, pants='#2a1418',
                 shoes='#181a22', shoe_top=.3, cuff=True, cuff_c='#3a1418', eyes='#c83030', ear=False,
                 parts=[('Crista', 'cabeca', crest('#f4f2ee', '#c8303a')), ('Leque', 'tronco', peacock('#f2f0ea', '#ecc0c0', '#c0303a'))]),
    'bonclay': dict(h=1.96, mus=1.3, skin='#e8c4a2', hair='#16141c', hair_hi='#5a5070', style='bob', coat='#e070a8', inner='#f2f2f4', stripes='#1a1a22', open=.08, hem=.5, split=True,
                    pants='#2a3a6a', shoes='#efe6d8', eyes='#3a5aa0', parts=[('Estola', 'tronco', fur('#fbfaf6', 1.42, .15, 14, stole=True))]),
    'homura': dict(h=1.72, fem=True, skin='#c8a07c', hair='#8ad8b8', hair_hi='#d8fff0', style='dreads', inner='#1e2028', pants='#1e2028', shoes='#1c1c22', shoe_top=.4,
                   cape='#ecebe6', cape_in='#c8c6c0', cape_hem=.35, belt='#9a9aa4', eyes='#9a4a5a', ear=False,
                   parts=[('Gola', 'tronco', fur('#ecebe6', 1.44, .1, 14, low=1.0, size=.6)), ('Brincos', 'cabeca', earrings('#c8ccd4', low=True))]),
    'suzune': dict(h=1.76, fem=True, skin='#f2dcc8', hair='#c8c8cc', hair_hi='#ffffff', style='presof', inner='#1e2024', sleeve=1.2, pants='#4a4a40', shoes='#141416', shoe_top=.34,
                   belt='#7a6a4a', eyes='#3a3a40', parts=[('Tapaolho', 'cabeca', eyepatch('#101012'))]),
    'seraphine': dict(h=1.66, fem=True, skin='#f6e4dc', hair='#f0a0bc', hair_hi='#fff0f4', style='bob', coat='#16141c', inner='#e85a8a', open=.07, hem=.86, collar=True, collar_c='#16141c',
                      skirt='#16141c', skirt_hem=.58, tights='#1e1a22', shoes='#16141c', shoe_top=.5, eyes='#b07ad8', ear=False,
                      parts=[('Asas', 'tronco', wings(.8, .6, 1.3, .26, 8, True, '#fbfaf6', tip='#e8dcf0')), ('Orelhas', 'cabeca', elf_ears('#f6e4dc')),
                             ('Gola', 'tronco', fur('#1e1c24', 1.43, .12, 14, low=.85, size=.7)), ('Gargantilha', 'tronco', choker('#16141c', gem='#c8ccd4'))]),
    'erza': dict(h=1.7, fem=True, skin='#f4e0d4', hair='#e8c4b8', hair_hi='#ffffff', style='longo', coat='#c0242c', inner='#c0242c', hem=.86, buttons=.035, trim='#d4a842', collar=True,
                 collar_c='#c0242c', strap='#f2f0ec', belt='#2a2024', skirt='#1e1c22', skirt_hem=.55, tights='#1e1c22', shoes='#141416', shoe_top=.4, cuff=True, cuff_c='#d4a842',
                 gloves='#f6f4f0', eyes='#c8303a', ear=False,
                 parts=[('Dragonas', 'tronco', pads('#d4a842', x=.12, y=1.385, r=(.045, .018, .05))),
                        ('Tranca', 'cabeca', braid('#e8c4b8', [(0, 1.5, -.13), (0, 1.3, -.16), (0, 1.05, -.15)], r=.022, tie='#16141c'))]),
    'illumi': dict(h=1.78, skin='#f4e2d6', hair='#f4c4c8', hair_hi='#ffffff', style='shaggy', inner='#f2efe8', collar=True, collar_c='#f2efe8', sleeve=.9, puff=True, bib=True,
                   susp='#a8242a', pants='#a8242a', camo=('#5a1418', '#e0c8c0'), shoes='#141416', shoe_top=.36, eyes='#e8b040',
                   parts=[('Estola', 'tronco', fur('#efe8dc', 1.42, .15, 14, stole=True))]),
    'harold': dict(h=1.9, mus=1.2, skin='#ead2bc', hair='#dfe4ec', hair_hi='#6a8ae8', style='yuno', hair_fx=('mechas', '#3a5ad8', 4), coat='#2a2c3a', inner='#3a3e4c', open=.05, hem=.6,
                   split=True, trim='#3a6ae8', belt='#1a1a20', pants='#1e2028', shoes='#1a1a20', shoe_top=.44, gloves='#3a4ab8', glove_top=.98, eyes='#8ab0e8',
                   parts=[('Gola', 'tronco', fur('#6a5a80', 1.43, .13, 16, low=.9, size=.8)), ('Visor', 'cabeca', eyepatch('#5ab8ff')), ('Ombreiras', 'tronco', pads('#2a2c3a', x=.17, trim='#3a6ae8'))]),
    'richard': dict(h=1.86, mus=1.15, skin='#1e2438', hair='#1e2438', coat='#1e2438', inner='#1e2438', trim='#d8a83a', trim_band=1.2, hem=.88, belt='#d8a83a', belt_w=.02, pants='#1e2438',
                    shoes='#d8a83a', shoe_top=.38, cuff=True, cuff_c='#d8a83a', cape='#141420', cape_in='#d8a83a', cape_hem=.2, eyes='#1a1a1a', ear=False,
                    skin_fx=diamonds('#1e2438', '#d8a83a', k=7), parts=[('Elmo', 'cabeca', helmet('#1e2438', '#d8a83a', '#9fe8ff'))]),
    'hanabe': dict(h=1.78, fem=True, skin='#f2e6ea', hair='#bfb6e6', hair_hi='#ffffff', style='lado', hair_fx=('pontas', '#ece8fa', .6), inner='#5a5866', pin='#4a4856', sleeve_c='#f4f2f4', collar=True, collar_c='#5a5866',
                   skirt='#5a5866', skirt_hem=.4, tights='#2a2632', shoes='#16141c', shoe_top=.42, eyes='#e8d040',
                   parts=[('Serpentes', 'cabeca', snakes('#9a90c8', '#e8e4f4')), ('Brincos', 'cabeca', earrings('#c9a24a', low=True)),
                          ('Gola', 'tronco', fur('#f6f4f6', 1.43, .13, 16, low=.95, size=.75)), ('Gargantilha', 'tronco', choker('#16141c'))]),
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
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_attributes=True, export_normals=NORMALS[0])
    print('OK', path, os.path.getsize(path))


os.makedirs(os.path.join(ROOT, 'models'), exist_ok=True)
os.makedirs(os.path.join(ROOT, 'tools', 'blender', 'out'), exist_ok=True)
for grp, roster in (('familia', FAMILIA), ('contos', CONTOS), ('turma', TURMA), ('conclave', CONCLAVE)):
    if GROUP != grp and not (GROUP == 'tudo' and grp in ('familia', 'contos')):
        continue
    TARGET[0] = BODY_TARGET[grp]
    NORMALS[0] = grp in ('familia', 'contos')
    objs = build(roster)
    if RENDER:
        lineup(objs, os.path.join(ROOT, 'tools', 'blender', 'out', 'lineup_%s.png' % grp))
    export(os.path.join(ROOT, 'models', '%s.glb' % grp))
