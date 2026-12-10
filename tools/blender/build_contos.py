"""Personagens dos Contos da Ilha no Blender (5.x).

Uso:  blender -b --factory-startup --python tools/blender/build_contos.py
Gera  models/contos.glb  (Y para cima, frente = +Z, pés no chão, 1 unidade = 1 metro)

et_*   Étienne Elisíos, o naturalista que achou a ilha em 1837: casaca azul-marinho comprida,
       colete creme, lenço no pescoço, bolsa de couro a tiracolo, botas de cano alto,
       cabelo grisalho preso atrás e barba curta. Peças separadas para animar
       (pernas no quadril, braços no ombro, cabeça no pescoço). Os óculos e o caderno são feitos no site.
ajo_*  morador ajoelhado (pescadores de Shiohama, povo da ilha): corpo e tronco (o tronco se curva no quadril).
       Branco com marcadores: o site pinta roupa e pele.
"""
import bpy, math, os
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'models', 'contos.glb')
M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
MAT = None


def B(p):
    return Vector((p[0], -p[2], p[1]))


def hexc(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def material():
    global MAT
    if MAT:
        return MAT
    MAT = bpy.data.materials.new('contos')
    MAT.use_nodes = True
    nt = MAT.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    ca = nt.nodes.new('ShaderNodeVertexColor')
    ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    return MAT


def part(name, elems, res, col=None, piv=(0, 0, 0), parent=None):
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
    pv = B(piv)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        p = (v.co.x, v.co.z, -v.co.y)
        c = col(*p) if col else 1.0
        if not isinstance(c, tuple):
            c = (c, c, c)
        at.data[i].color = (c[0], c[1], c[2], 1)
        v.co -= pv
    me.color_attributes.active_color = at
    me.shade_smooth()
    me.materials.append(material())
    obj = bpy.data.objects.new(name, me)
    obj.location = pv
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    print('  %-16s %6d verts' % (name, len(me.vertices)))
    return obj


def root(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def chain(a, b, r0, r1, n=3):
    ln = math.dist(a, b)
    n = max(n, math.ceil(ln / (min(r0, r1) * 0.55)))
    out = []
    for i in range(n + 1):
        t = i / n
        p = tuple(a[k] + (b[k] - a[k]) * t for k in range(3))
        r = r0 + (r1 - r0) * t
        out.append((p, (r, r, r)))
    return out


# ---------------- Étienne Elisíos ----------------
NAVY, NAVY2 = hexc('#1f2c46'), hexc('#2a3a5c')
CREAM, LINEN = hexc('#d9ccae'), hexc('#efeae0')
BRASS, LEATHER = hexc('#c9a24a'), hexc('#6a4428')
TROUS, BOOT = hexc('#4e463c'), hexc('#2e1d14')
SKIN, HAIR, GREY = hexc('#dcb491'), hexc('#4a423b'), hexc('#8e8a84')


def etienne():
    R = root('et')
    for sx, nm in ((1, 'et_pernaE'), (-1, 'et_pernaD')):
        hip = (sx * 0.1, 0.95, 0)
        L = chain(hip, (sx * 0.11, 0.52, 0.02), 0.095, 0.075) + chain((sx * 0.11, 0.52, 0.02), (sx * 0.11, 0.12, 0), 0.07, 0.06)
        L.append(((sx * 0.11, 0.07, 0.06), (0.068, 0.068, 0.15)))
        L += chain((sx * 0.11, 0.1, 0), (sx * 0.11, 0.42, 0.01), 0.072, 0.07)  # cano da bota
        part(nm, L, 0.022, lambda x, y, z: BOOT if y < 0.43 else TROUS, hip, R)

    def torso_col(x, y, z):
        if y > 1.5 and z > 0.04 and abs(x) < 0.09:
            return LINEN  # lenço
        if z > 0.05 and 0.98 < y < 1.5 and abs(x) < 0.05 + (1.5 - y) * 0.13:
            if abs(abs(x) - 0.03) < 0.012 and (y * 100) % 8 < 2.4:
                return BRASS  # botões do colete
            return CREAM
        d = (x + 0.02) - (1.42 - y) * 0.62  # alça da bolsa, do ombro direito ao quadril esquerdo
        if abs(d) < 0.03 and z > -0.02 and 0.9 < y < 1.55:
            return LEATHER
        if 0.92 < y < 1.0 and z > 0.02:
            return LEATHER  # cinto
        return NAVY if y > 1.0 else NAVY2
    T = [((0, 0.98, 0), (0.19, 0.12, 0.13)), ((0, 1.27, 0), (0.21, 0.27, 0.14)), ((0, 1.5, -0.01), (0.24, 0.09, 0.13)),
         ((0, 1.6, 0), (0.06, 0.07, 0.06)), ((0, 1.56, -0.04), (0.17, 0.06, 0.12)),
         # aba da casaca: atrás e dos lados, aberta na frente
         ((0, 0.72, -0.07), (0.22, 0.3, 0.1)), ((0.15, 0.74, 0.0), (0.08, 0.28, 0.11)), ((-0.15, 0.74, 0.0), (0.08, 0.28, 0.11)),
         ((0, 0.62, 0.16), (0.11, 0.36, 0.1), {'neg': True}),
         ((0.23, 0.9, 0.03), (0.05, 0.11, 0.13))]  # bolsa de couro no quadril esquerdo
    part('et_tronco', T, 0.02, lambda x, y, z: LEATHER if (x > 0.19 and 0.8 < y < 1.02) else torso_col(x, y, z), parent=R)
    for sx, nm in ((1, 'et_bracoE'), (-1, 'et_bracoD')):
        sh = (sx * 0.25, 1.5, 0)
        A = chain(sh, (sx * 0.28, 1.2, 0.02), 0.068, 0.06) + chain((sx * 0.28, 1.2, 0.02), (sx * 0.29, 0.96, 0.05), 0.058, 0.05)
        A.append(((sx * 0.29, 0.92, 0.055), (0.054, 0.03, 0.054)))  # punho
        A.append(((sx * 0.29, 0.86, 0.06), (0.045, 0.06, 0.038)))  # mão
        part(nm, A, 0.018, lambda x, y, z: SKIN if y < 0.9 else (LINEN if y < 0.95 else NAVY), sh, R)

    def head_col(x, y, z):
        if z > 0.095 and abs(abs(x) - 0.042) < 0.016 and abs(y - 1.77) < 0.013:
            return (0.08, 0.07, 0.07)
        if y < 1.73 and z > 0.02 and y > 1.6:
            return HAIR  # barba curta
        return SKIN
    neck = (0, 1.62, 0)
    part('et_cabeca', [((0, 1.66, 0), (0.055, 0.06, 0.055)), ((0, 1.77, 0.01), (0.107, 0.125, 0.115)), ((0, 1.7, 0.04), (0.075, 0.07, 0.075)),
                       ((0, 1.755, 0.115), (0.018, 0.03, 0.03)), ((0.1, 1.76, 0), (0.02, 0.035, 0.025)), ((-0.1, 1.76, 0), (0.02, 0.035, 0.025)),
                       ((0, 1.675, 0.08), (0.07, 0.05, 0.05))], 0.012, head_col, neck, R)

    def hair_col(x, y, z):
        s = math.sin(x * 90 + y * 40) * 0.5 + 0.5
        return tuple(HAIR[i] + (GREY[i] - HAIR[i]) * (0.25 + 0.5 * s * (1 if abs(x) > 0.05 else 0.4)) for i in range(3))
    part('et_cabelo', [((0, 1.84, -0.01), (0.115, 0.06, 0.12)), ((0, 1.78, -0.06), (0.11, 0.1, 0.08)), ((0.09, 1.76, -0.02), (0.035, 0.08, 0.06)),
                       ((-0.09, 1.76, -0.02), (0.035, 0.08, 0.06)), ((0, 1.86, 0.06), (0.09, 0.03, 0.06)), ((0, 1.62, -0.11), (0.035, 0.11, 0.035)),
                       ((0, 1.7, -0.1), (0.045, 0.03, 0.045))], 0.012, hair_col, neck, R)


# ---------------- morador ajoelhado ----------------
def ajoelhado():
    R = root('ajo')
    L = []
    for sx in (1, -1):
        L += chain((sx * 0.1, 0.06, 0.28), (sx * 0.1, 0.06, -0.18), 0.07, 0.065)  # canelas no chão
        L += chain((sx * 0.1, 0.08, 0.28), (sx * 0.1, 0.42, -0.06), 0.09, 0.1)  # coxas subindo dos joelhos
    L.append(((0, 0.44, -0.08), (0.18, 0.1, 0.13)))
    part('ajo_corpo', L, 0.025, lambda x, y, z: 0.8, parent=R)
    hp = (0, 0.46, -0.06)
    T = [((0, 0.75, -0.06), (0.2, 0.28, 0.13)), ((0, 0.98, -0.07), (0.23, 0.08, 0.12)), ((0, 1.07, -0.06), (0.05, 0.06, 0.05)),
         ((0, 1.2, -0.05), (0.1, 0.12, 0.1))]
    for sx in (1, -1):
        T += chain((sx * 0.22, 0.96, -0.07), (sx * 0.2, 0.7, 0.04), 0.07, 0.06) + chain((sx * 0.2, 0.7, 0.04), (sx * 0.12, 0.46, 0.2), 0.06, 0.05)
        T.append(((sx * 0.11, 0.43, 0.24), (0.045, 0.04, 0.06)))

    def col(x, y, z):
        if y > 1.24 or (y > 1.12 and z < -0.06):
            return (0.2, 0.14, 0.1)  # cabelo
        if y > 1.03 or (y < 0.5 and z > 0.16):
            return (1.0, 0.85, 0.78)  # pele: rosto e mãos
        return 1.0
    part('ajo_tronco', T, 0.025, col, hp, R)


bpy.ops.wm.read_factory_settings(use_empty=True)
print('Étienne')
etienne()
print('ajoelhado')
ajoelhado()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT')
print('OK', OUT, os.path.getsize(OUT))
