"""Bichos da ilha no Blender (5.x): baleia, golfinho, tartaruga, raia, gaivota, cervo, ovelha e pato.

Uso:  blender -b --factory-startup --python tools/blender/build_fauna.py
Gera  models/fauna.glb  (coordenadas do site: Y para cima, frente = +Z, medidas em metros).

Cada bicho é um vazio com o nome dele e, dentro, as peças que o site anima separadas
(cauda, asas, nadadeiras, cabeça, pernas). Cada peça tem a origem no ponto onde gira.
Os corpos são feitos de metaballs (formas que se fundem, sem emendas) e a cor fica
nos vértices, em valores "como estão" (o site não converte sRGB).
"""
import bpy, math, os, random
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'models', 'fauna.glb')
random.seed(11)
M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # site -> Blender
MAT = None


def B(p):
    return Vector((p[0], -p[2], p[1]))


def hexc(c):
    c = c.lstrip('#')
    return Vector([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return hexc(a).lerp(hexc(b), t) if isinstance(a, str) else a.lerp(b, t)


def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def material():
    global MAT
    if MAT:
        return MAT
    MAT = bpy.data.materials.new('fauna')
    MAT.use_nodes = True
    nt = MAT.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    ca = nt.nodes.new('ShaderNodeVertexColor')
    ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.7
    return MAT


def part(name, elems, res, col, piv=(0, 0, 0), parent=None):
    """elems: (pos, (sx, sy, sz), {r:(rx,ry,rz), st:stiff, neg:bool}) em coordenadas do site"""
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
        k = o.get('k', 1.3)  # o raio visível de um metaball é menor que o tamanho pedido
        el.size_x, el.size_y, el.size_z = sx * k, sz * k, sy * k
        el.stiffness = o.get('st', 2.0)
        el.use_negative = o.get('neg', False)
        if 'r' in o:
            Rs = Euler(o['r'], 'XYZ').to_matrix()
            el.rotation = (M @ Rs @ M.inverted()).to_quaternion()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    bpy.data.metaballs.remove(mb)
    me.name = name
    pv = B(piv)
    # cor por vértice, calculada na posição do site
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        p = (v.co.x, v.co.z, -v.co.y)
        c = col(*p)
        at.data[i].color = (c.x, c.y, c.z, 1)
        v.co -= pv
    me.color_attributes.active_color = at
    me.shade_smooth()
    me.materials.append(material())
    obj = bpy.data.objects.new(name, me)
    obj.location = pv
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    xs=[v.co.x for v in me.vertices];ys=[v.co.y for v in me.vertices];zs=[v.co.z for v in me.vertices]
    print('  %-16s %6d verts  larg %.2f alt %.2f comp %.2f' % (name, len(me.vertices), max(xs)-min(xs), max(zs)-min(zs), max(ys)-min(ys)))
    return obj


def root(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def mir(elems):  # espelha em x
    out = []
    for e in elems:
        o = dict(e[2]) if len(e) > 2 else {}
        if 'r' in o:
            o['r'] = (o['r'][0], -o['r'][1], -o['r'][2])
        out.append(((-e[0][0], e[0][1], e[0][2]), e[1], o))
    return out


def spine(keys, step, o=None):
    """corpo contínuo: keys = (z, meia-largura, meia-altura, y) em ordem; elipsoides a cada step"""
    out = []
    z0, z1 = keys[0][0], keys[-1][0]
    n = max(2, int(abs(z1 - z0) / step))
    for i in range(n + 1):
        z = z0 + (z1 - z0) * i / n
        for a, b in zip(keys, keys[1:]):
            if min(a[0], b[0]) <= z <= max(a[0], b[0]):
                t = (z - a[0]) / (b[0] - a[0]) if b[0] != a[0] else 0
                t = t * t * (3 - 2 * t)
                w, h, y = [a[k] + (b[k] - a[k]) * t for k in (1, 2, 3)]
                out.append(((0, y, z), (w, h, step * 1.8), o or {}))
                break
    return out


def mp(p):
    return (-p[0], p[1], p[2])


# ---------------- baleia (12 m) ----------------
def baleia():
    R = root('baleia')
    top, bel = '#34465a', '#d6dde2'

    def col(x, y, z):
        c = mix(top, bel, ss(-0.25, -0.95, y))
        c = c.lerp(hexc('#26323f'), 0.25 * ss(0.6, 1.3, y))
        if abs(x) > 2.0:  # nadadeiras claras
            c = c.lerp(hexc('#c9d2d8'), 0.6)
        return c
    body = spine([(5.9, 0.6, 0.5, -0.25), (5.2, 1.25, 1.0, -0.2), (3.8, 1.75, 1.5, -0.1), (1.6, 1.95, 1.75, -0.05), (-0.6, 1.85, 1.65, 0),
                  (-2.6, 1.4, 1.25, 0.05), (-4.2, 0.9, 0.8, 0.1), (-5.6, 0.45, 0.42, 0.1), (-6.1, 0.3, 0.28, 0.05)], 0.45)
    body += [((0, -0.65, 4.2), (1.4, 0.8, 1.6)), ((0, 1.25, -2.6), (0.3, 0.6, 0.7), {'r': (-0.5, 0, 0)}),
             ((2.7, -0.7, 2.2), (2.3, 0.38, 0.7), {'r': (0, 0.45, -0.35), 'st': 3})]
    body += mir(body[-1:])
    part('baleia_corpo', body, 0.16, col, parent=R)
    part('baleia_cauda', [((0, 0.05, -6.3), (0.5, 0.38, 1.0)), ((1.3, 0, -7.0), (1.7, 0.3, 0.75), {'r': (0, 0.35, 0), 'st': 3}),
                          ((-1.3, 0, -7.0), (1.7, 0.3, 0.75), {'r': (0, -0.35, 0), 'st': 3})], 0.1, col, (0, 0.05, -5.8), R)


# ---------------- golfinho (2,4 m) ----------------
def golfinho():
    R = root('golfinho')

    def col(x, y, z):
        c = mix('#5f7286', '#9fb0bf', ss(0.1, -0.12, y))
        return c.lerp(hexc('#eef2f3'), ss(-0.08, -0.25, y))
    fin = ((0.34, -0.17, 0.45), (0.3, 0.045, 0.12), {'r': (0, 0.6, -0.5)})
    body = spine([(1.34, 0.07, 0.06, -0.06), (1.1, 0.1, 0.09, -0.05), (0.95, 0.24, 0.23, 0.02), (0.7, 0.33, 0.34, 0), (0.2, 0.39, 0.39, 0),
                  (-0.3, 0.32, 0.32, 0), (-0.7, 0.2, 0.2, 0.02), (-1.02, 0.1, 0.1, 0.02)], 0.07) + [
            ((0, 0.42, -0.08), (0.05, 0.28, 0.22), {'r': (-0.55, 0, 0)}), fin] + mir([fin])
    part('golfinho_corpo', body, 0.04, col, parent=R)
    part('golfinho_cauda', [((0, 0, -1.12), (0.1, 0.09, 0.2)), ((0.28, 0, -1.28), (0.32, 0.045, 0.12), {'r': (0, 0.45, 0)}),
                            ((-0.28, 0, -1.28), (0.32, 0.045, 0.12), {'r': (0, -0.45, 0)})], 0.03, col, (0, 0, -1.0), R)


# ---------------- tartaruga marinha (1,3 m) ----------------
def tartaruga():
    R = root('tartaruga')

    def col(x, y, z):
        if z > 0.55 or abs(x) > 0.62:  # cabeça e nadadeiras
            c = mix('#7f8f62', '#5f6f48', 0.5 + 0.5 * math.sin(x * 23) * math.sin(z * 19))
            return c.lerp(hexc('#d8d2b0'), ss(0.05, -0.05, y) * 0.6)
        if y < 0.07:
            return hexc('#d9c890')
        k = 0.5 + 0.5 * math.sin(x * 11 + 1) * math.sin(z * 9)
        return mix('#7a6238', '#4e3e22', k * 0.8).lerp(hexc('#a08850'), ss(0.25, 0.4, y) * 0.3)
    part('tartaruga_corpo', [((0, 0.18, 0), (0.55, 0.22, 0.66)), ((0, 0.06, 0), (0.6, 0.12, 0.72)), ((0, 0.08, 0.6), (0.13, 0.11, 0.22)),
                             ((0, 0.1, 0.82), (0.16, 0.14, 0.2)), ((0, 0.05, -0.75), (0.08, 0.05, 0.14))], 0.03, col, parent=R)
    fl = [((0.78, 0.04, 0.3), (0.48, 0.045, 0.17), {'r': (0, -0.45, -0.1)})]
    bl = [((0.5, 0.03, -0.6), (0.24, 0.04, 0.13), {'r': (0, 0.5, 0)})]
    part('tartaruga_nadE', fl, 0.025, col, (0.4, 0.05, 0.35), R)
    part('tartaruga_nadD', mir(fl), 0.025, col, mp((0.4, 0.05, 0.35)), R)
    part('tartaruga_patE', bl, 0.02, col, (0.36, 0.05, -0.45), R)
    part('tartaruga_patD', mir(bl), 0.02, col, mp((0.36, 0.05, -0.45)), R)


# ---------------- raia (5 m de ponta a ponta) ----------------
def raia():
    R = root('raia')

    def col(x, y, z):
        if y < -0.02:
            return hexc('#e8ecef').lerp(hexc('#9aa4ae'), ss(1.6, 2.6, abs(x)) * 0.5)
        c = hexc('#2c3440')
        if z > 0.3 and abs(x) < 1.6:
            c = c.lerp(hexc('#dfe4e8'), ss(0.3, 0.9, z) * ss(1.6, 0.9, abs(x)) * 0.7)
        return c
    part('raia_corpo', [((0, 0, 0.2), (0.9, 0.25, 1.2)), ((0, 0, -0.6), (0.5, 0.18, 0.6)), ((0.58, -0.02, 1.25), (0.13, 0.09, 0.36)),
                        ((-0.58, -0.02, 1.25), (0.13, 0.09, 0.36)), ((0, 0, -1.4), (0.09, 0.08, 0.9))], 0.05, col, parent=R)
    w = [((0.95, 0, 0.1), (0.45, 0.16, 0.75)), ((1.45, -0.02, -0.05), (0.95, 0.12, 0.7), {'r': (0, 0.3, 0)}), ((2.35, 0, -0.45), (0.55, 0.075, 0.33), {'r': (0, 0.5, 0)})]
    part('raia_asaE', w, 0.05, col, (0.8, 0, 0.1), R)
    part('raia_asaD', mir(w), 0.05, col, mp((0.8, 0, 0.1)), R)


# ---------------- gaivota (1,3 m de asa) ----------------
def gaivota():
    R = root('gaivota')

    def col(x, y, z):
        if z > 0.3:
            return hexc('#e8b53a')
        if abs(x) > 0.1:
            return hexc('#b7c0c9').lerp(hexc('#202226'), ss(0.5, 0.6, abs(x)))
        return hexc('#f4f4f0').lerp(hexc('#c9ced3'), ss(0.0, 0.08, y) * 0.3 * ss(0, -0.2, z))
    part('gaivota_corpo', [((0, 0, 0), (0.15, 0.14, 0.27)), ((0, 0.08, 0.22), (0.085, 0.085, 0.095)), ((0, 0.01, -0.25), (0.075, 0.025, 0.14)),
                           ((0, 0.07, 0.33), (0.022, 0.024, 0.065))], 0.012, col, parent=R)
    w = [((0.3, 0.05, 0), (0.26, 0.022, 0.09), {'r': (0, 0, 0.08)}), ((0.57, 0.07, -0.05), (0.18, 0.017, 0.07), {'r': (0, 0.3, 0.05)})]
    part('gaivota_asaE', w, 0.012, col, (0.08, 0.04, 0.02), R)
    part('gaivota_asaD', mir(w), 0.012, col, mp((0.08, 0.04, 0.02)), R)


# ---------------- cervo (1,6 m) ----------------
def cervo():
    R = root('cervo')

    def col(x, y, z):
        if y > 1.82:  # chifres
            return hexc('#d9cbb0')
        if y < 0.1:
            return hexc('#2a2420')
        if z > 1.02 and y > 1.45:
            return hexc('#2a2420')
        c = mix('#a0703f', '#7a5232', ss(1.2, 1.4, y) * 0.3)
        if 0.6 < y < 1.3 and z < 0.75 and abs(x) < 0.12:
            c = c.lerp(hexc('#efe4d0'), ss(0.9, 0.76, y))
        if z < -0.6 and y > 1.0:
            c = c.lerp(hexc('#f4efe6'), 0.7)
        if y < 0.6:
            c = c.lerp(hexc('#6a4a30'), 0.4)
        return c
    part('cervo_corpo', [((0, 1.0, 0), (0.33, 0.32, 0.62)), ((0, 1.05, 0.38), (0.31, 0.35, 0.36)), ((0, 1.06, -0.4), (0.31, 0.32, 0.32)),
                         ((0, 1.17, -0.68), (0.06, 0.09, 0.08), {'r': (0.5, 0, 0)})], 0.025, col, parent=R)
    head = [((0, 1.2, 0.5), (0.14, 0.14, 0.14)), ((0, 1.34, 0.6), (0.12, 0.13, 0.12)), ((0, 1.48, 0.7), (0.11, 0.12, 0.11)),
            ((0, 1.6, 0.8), (0.11, 0.12, 0.2), {'r': (0.35, 0, 0)}),
            ((0, 1.55, 0.98), (0.07, 0.07, 0.1)), ((0.13, 1.7, 0.73), (0.09, 0.03, 0.05), {'r': (0, 0, 0.3)})]
    ant = [((0.06, 1.74, 0.74), (0.04, 0.08, 0.04)), ((0.1, 1.86, 0.72), (0.035, 0.12, 0.035), {'r': (0, 0, -0.35)}),
           ((0.16, 2.0, 0.7), (0.03, 0.1, 0.03), {'r': (0, 0, -0.5)}), ((0.26, 2.04, 0.68), (0.028, 0.09, 0.028), {'r': (0, 0, -1.2)}),
           ((0.15, 1.95, 0.82), (0.026, 0.08, 0.026), {'r': (0.8, 0, -0.2)})]
    part('cervo_cabeca', head + mir(head[-1:]) + ant + mir(ant), 0.02, col, (0, 1.15, 0.5), R)
    for nm, (x, z) in (('PE', (0.16, 0.4)), ('PD', (-0.16, 0.4)), ('TE', (0.16, -0.42)), ('TD', (-0.16, -0.42))):
        part('cervo_' + nm, [((x, 0.92, z), (0.1, 0.14, 0.11)), ((x, 0.72, z), (0.075, 0.25, 0.085)), ((x, 0.33, z), (0.042, 0.3, 0.048)), ((x, 0.05, z + 0.02), (0.05, 0.045, 0.06))],
             0.018, col, (x, 0.95, z), R)


# ---------------- ovelha (1,2 m) ----------------
def ovelha():
    R = root('ovelha')
    rs = random.Random(3)

    def col(x, y, z):
        if (z > 0.5 and y < 0.88) or y < 0.45:
            return hexc('#3a3430')
        k = 0.5 + 0.5 * math.sin(x * 31 + z * 17) * math.sin(y * 29)
        return mix('#f0ebdd', '#d8d0bc', k)
    wool = [((0, 0.75, 0), (0.3, 0.28, 0.45))]
    for i in range(16):
        wool.append(((rs.uniform(-0.24, 0.24), 0.76 + rs.uniform(-0.1, 0.16), rs.uniform(-0.42, 0.4)), (rs.uniform(0.15, 0.2),) * 3))
    part('ovelha_corpo', wool, 0.03, col, parent=R)
    hd = [((0, 0.8, 0.6), (0.1, 0.12, 0.18), {'r': (0.45, 0, 0)}), ((0.13, 0.86, 0.55), (0.09, 0.025, 0.04), {'r': (0, 0, -0.3)}),
          ((0, 0.93, 0.52), (0.13, 0.1, 0.12))]
    part('ovelha_cabeca', hd + mir(hd[1:2]), 0.02, col, (0, 0.82, 0.42), R)
    for nm, (x, z) in (('PE', (0.14, 0.28)), ('PD', (-0.14, 0.28)), ('TE', (0.14, -0.3)), ('TD', (-0.14, -0.3))):
        part('ovelha_' + nm, [((x, 0.36, z), (0.06, 0.36, 0.06)), ((x, 0.62, z), (0.1, 0.12, 0.1))], 0.02, col, (x, 0.6, z), R)


# ---------------- pato (0,5 m) ----------------
def pato():
    R = root('pato')

    def col(x, y, z):
        if z > 0.25 and y > 0.2:
            return hexc('#e0b040')
        if y > 0.195 and z > 0.08:
            return hexc('#2f6a4a')
        if y > 0.175 and z > 0.08:
            return hexc('#f4f1ea')
        if y < 0.05:
            return hexc('#b8b0a0')
        c = hexc('#8a7a62')
        if abs(x) > 0.11 and y > 0.1:
            c = c.lerp(hexc('#5a4a3a'), 0.5)
            if -0.05 < z < 0.05:
                c = hexc('#3a5aa8')
        return c
    part('pato_corpo', [((0, 0.08, 0), (0.15, 0.11, 0.24)), ((0, 0.12, -0.22), (0.06, 0.05, 0.08), {'r': (-0.5, 0, 0)}),
                        ((0, 0.17, 0.13), (0.07, 0.08, 0.07)), ((0, 0.25, 0.17), (0.08, 0.09, 0.09)), ((0, 0.23, 0.27), (0.04, 0.02, 0.07))], 0.012, col, parent=R)


bpy.ops.wm.read_factory_settings(use_empty=True)
for f in (baleia, golfinho, tartaruga, raia, gaivota, cervo, ovelha, pato):
    print(f.__name__)
    f()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT')
print('OK', OUT, os.path.getsize(OUT))
