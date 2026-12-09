"""Arena dos Giros no Blender (5.x): gente da arquibancada, lutadores, juiz e texturas da bacia.

Uso:  blender -b --factory-startup --python tools/blender/build_arena.py
Gera  models/arena.glb       (Y para cima, frente = +Z)
      textures/arena_bacia.jpg (vista de cima da bacia: aço escovado em anéis, sulcos, malha hexagonal e marcas de borda)
      textures/arena_piso.jpg  (piso do palco: placas de pedra polida com frisos dourados)

As peças são brancas com sombreado no vértice: o site pinta cada uma (roupa, pele, cabelo) com a cor certa.
Na arquibancada cada pessoa é feita de quatro peças instanciadas (corpo, braços, cabeça, cabelo);
os braços giram no ombro para torcer. Os lutadores têm braços separados e um lançador de corda na mão direita.
"""
import bpy, math, os
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'models', 'arena.glb')
TEX = os.path.join(ROOT, 'textures')
M = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
MAT = None


def B(p):
    return Vector((p[0], -p[2], p[1]))


def material():
    global MAT
    if MAT:
        return MAT
    MAT = bpy.data.materials.new('arena')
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
        obj.location = pv - parent.matrix_world.translation if parent.type == 'MESH' else pv
    print('  %-16s %6d verts' % (name, len(me.vertices)))
    return obj


def root(name):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    return e


def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def chain(a, b, r0, r1, n):
    """elipsoides ao longo de um segmento (membros)"""
    out = []
    ln = math.dist(a, b)
    n = max(n, math.ceil(ln / (min(r0, r1) * 0.55)))  # perto o bastante para as bolas se fundirem num tubo
    for i in range(n + 1):
        t = i / n
        p = tuple(a[k] + (b[k] - a[k]) * t for k in range(3))
        r = r0 + (r1 - r0) * t
        out.append((p, (r, r, r)))
    return out


# ---------------- gente sentada na arquibancada (origem no assento, de frente para +Z) ----------------
def espectador():
    R = root('esp')
    leg = lambda x, y, z: 0.72 if y < 0.36 else (0.88 if y < 0.5 else 1.0)  # calça um pouco mais escura que a camisa
    body = [((0, 0.72, 0), (0.27, 0.34, 0.19)), ((0, 0.42, 0.02), (0.26, 0.14, 0.22))]
    for sx in (-1, 1):
        body += chain((sx * 0.13, 0.3, 0.05), (sx * 0.14, 0.28, 0.42), 0.12, 0.1, 3)
        body += chain((sx * 0.14, 0.24, 0.44), (sx * 0.14, -0.36, 0.5), 0.09, 0.08, 3)
        body.append(((sx * 0.14, -0.42, 0.58), (0.08, 0.06, 0.13)))
    part('esp_corpo', body, 0.06, leg, parent=R)
    arms = []
    for sx in (-1, 1):
        arms += chain((sx * 0.3, 1.0, 0), (sx * 0.34, 0.72, 0.14), 0.085, 0.075, 3)
        arms += chain((sx * 0.34, 0.72, 0.14), (sx * 0.22, 0.56, 0.42), 0.07, 0.065, 3)
    part('esp_bracos', arms, 0.05, lambda x, y, z: 1.0 if z < 0.36 else (1.0, 0.85, 0.78), (0, 1.0, 0), R)
    eye = lambda x, y, z: (0.12, 0.1, 0.12) if (z > 0.14 and abs(abs(x) - 0.075) < 0.035 and abs(y - 1.36) < 0.035) else 1.0
    part('esp_cabeca', [((0, 1.12, 0), (0.08, 0.1, 0.08)), ((0, 1.33, 0.02), (0.18, 0.21, 0.18))], 0.04, eye, parent=R)
    part('esp_cabelo', [((0, 1.43, -0.03), (0.2, 0.14, 0.2)), ((0, 1.36, -0.1), (0.19, 0.16, 0.12))], 0.045, parent=R)


# ---------------- lutador em pé (origem nos pés, de frente para +Z), ~2.1 m ----------------
def lutador():
    R = root('lut')
    def legs(x, y, z):
        return 0.35 if y < 0.12 else 1.0  # sapatos escuros
    L = []
    for sx in (-1, 1):
        L += chain((sx * 0.13, 1.0, 0), (sx * 0.14, 0.55, 0.02), 0.13, 0.1, 4)
        L += chain((sx * 0.14, 0.55, 0.02), (sx * 0.15, 0.1, 0), 0.1, 0.085, 4)
        L.append(((sx * 0.15, 0.06, 0.07), (0.09, 0.065, 0.16)))
    L.append(((0, 1.0, 0), (0.25, 0.13, 0.17)))
    part('lut_pernas', L, 0.035, legs, parent=R)
    def jacket(x, y, z):
        if abs(x) < 0.035 and z > 0.1:
            return 0.7  # zíper
        return 0.82 if y < 1.08 else 1.0
    T = [((0, 1.38, 0), (0.29, 0.34, 0.18)), ((0, 1.12, 0.01), (0.27, 0.18, 0.18)), ((0, 1.66, -0.02), (0.33, 0.1, 0.16)),
         ((0, 1.74, -0.02), (0.12, 0.06, 0.12))]
    part('lut_tronco', T, 0.035, jacket, parent=R)
    eye = lambda x, y, z: (0.1, 0.08, 0.1) if (z > 0.13 and abs(abs(x) - 0.07) < 0.03 and abs(y - 1.99) < 0.03) else (
        (0.86, 0.6, 0.6) if (z > 0.15 and abs(x) < 0.05 and abs(y - 1.88) < 0.012) else 1.0)
    part('lut_cabeca', [((0, 1.8, 0), (0.07, 0.08, 0.07)), ((0, 1.97, 0.02), (0.165, 0.2, 0.17)), ((0, 1.95, 0.17), (0.03, 0.04, 0.04)),
                        ((0.17, 1.97, 0), (0.03, 0.05, 0.03)), ((-0.17, 1.97, 0), (0.03, 0.05, 0.03))], 0.025, eye, parent=R)
    # braço esquerdo (lado +x) solto ao lado do corpo
    A = chain((0.33, 1.66, 0), (0.38, 1.3, 0.03), 0.085, 0.075, 3) + chain((0.38, 1.3, 0.03), (0.4, 0.98, 0.08), 0.07, 0.06, 3)
    A.append(((0.4, 0.92, 0.09), (0.065, 0.075, 0.055)))
    part('lut_bracoE', A, 0.03, lambda x, y, z: (1.0, 0.85, 0.78) if y < 1.0 else 1.0, (0.33, 1.66, 0), R)
    # braço direito (lado -x) dobrado para a frente segurando o lançador
    D = chain((-0.33, 1.66, 0), (-0.36, 1.36, 0.12), 0.085, 0.075, 3) + chain((-0.36, 1.36, 0.12), (-0.2, 1.3, 0.42), 0.07, 0.06, 3)
    D.append(((-0.18, 1.3, 0.47), (0.065, 0.07, 0.06)))
    bd = part('lut_bracoD', D, 0.03, lambda x, y, z: (1.0, 0.85, 0.78) if z > 0.4 else 1.0, (-0.33, 1.66, 0), R)
    # lançador de corda: corpo, gatilho e a corda dentada
    lc = [((-0.12, 1.34, 0.56), (0.13, 0.09, 0.2)), ((-0.12, 1.42, 0.6), (0.1, 0.05, 0.12)), ((-0.12, 1.25, 0.66), (0.05, 0.08, 0.05))]
    part('lut_lancador', lc, 0.025, lambda x, y, z: (0.22, 0.22, 0.26) if y < 1.3 else 1.0, (-0.12, 1.34, 0.56), R)
    # cabelos e chapéus (cada um vira um objeto à parte; o site escolhe)
    part('cab_curto', [((0, 2.08, -0.02), (0.18, 0.13, 0.19)), ((0, 2.02, -0.09), (0.17, 0.14, 0.13)), ((0.06, 2.14, 0.1), (0.1, 0.05, 0.08))], 0.025, parent=R)
    part('cab_espetado', [((0, 2.08, -0.02), (0.18, 0.12, 0.19))] + [((math.sin(a) * 0.1, 2.2, math.cos(a) * 0.1 - 0.03), (0.05, 0.12, 0.05),
                          {'r': (math.cos(a) * 0.5, 0, -math.sin(a) * 0.5)}) for a in [k / 6 * math.tau for k in range(6)]], 0.022, parent=R)
    part('cab_coque', [((0, 2.07, -0.02), (0.18, 0.12, 0.19)), ((0.12, 2.22, -0.04), (0.08, 0.08, 0.08)), ((-0.12, 2.22, -0.04), (0.08, 0.08, 0.08))], 0.022, parent=R)
    part('cab_longo', [((0, 2.07, -0.03), (0.19, 0.13, 0.2)), ((0, 1.78, -0.13), (0.18, 0.3, 0.07)), ((0.16, 1.88, -0.02), (0.05, 0.2, 0.08)),
                       ((-0.16, 1.88, -0.02), (0.05, 0.2, 0.08))], 0.025, parent=R)
    part('cab_rabo', [((0, 2.07, -0.03), (0.18, 0.13, 0.19)), ((0, 2.02, -0.2), (0.06, 0.06, 0.06)), ((0, 1.8, -0.24), (0.06, 0.2, 0.06), {'r': (0.25, 0, 0)})], 0.022, parent=R)
    part('cab_barba', [((0, 1.84, 0.1), (0.13, 0.1, 0.09)), ((0, 1.9, 0.16), (0.09, 0.03, 0.04)), ((0, 2.04, -0.08), (0.17, 0.1, 0.12))], 0.022, parent=R)
    part('ace_bone', [((0, 2.12, -0.01), (0.19, 0.08, 0.19)), ((0, 2.08, 0.2), (0.14, 0.02, 0.12))], 0.022, parent=R)
    part('ace_chapeu', [((0, 2.12, 0), (0.17, 0.09, 0.17)), ((0, 2.06, 0), (0.36, 0.025, 0.36))], 0.025, parent=R)
    part('ace_faixa', [((0, 2.07, 0.0), (0.19, 0.035, 0.19))], 0.02, parent=R)
    part('ace_capa', [((0, 1.4, -0.2), (0.32, 0.42, 0.05)), ((0, 1.72, -0.12), (0.3, 0.06, 0.1))], 0.03, lambda x, y, z: 0.8 if y < 1.1 else 1.0, parent=R)
    part('ace_bandeira', [((0, 0.9, 0), (0.025, 0.9, 0.025)), ((0.0, 1.62, 0.28), (0.02, 0.18, 0.25))], 0.02, (lambda x, y, z: 0.45 if z < 0.05 else 1.0), parent=R)


# ---------------- texturas assadas: bacia e piso ----------------
def nodes_img(name, size, build):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, l in enumerate(me.loops):
        uv.data[i].uv = [(0, 0), (1, 0), (1, 1), (0, 1)][l.vertex_index]
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    mt = bpy.data.materials.new(name)
    mt.use_nodes = True
    nt = mt.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs[0])
    col = build(nt)
    nt.links.new(col, em.inputs['Color'])
    img = bpy.data.images.new(name, size, size)
    it = nt.nodes.new('ShaderNodeTexImage')
    it.image = img
    nt.nodes.active = it
    me.materials.append(mt)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='EMIT')
    img.filepath_raw = os.path.join(TEX, name + '.jpg')
    img.file_format = 'JPEG'
    img.save()
    print('  textura', name, size)
    bpy.data.objects.remove(ob)


def N(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        if k.startswith('i_'):
            n.inputs[k[2:]].default_value = v
        else:
            setattr(n, k, v)
    return n


def math_node(nt, op, a, b=None, clamp=False):
    n = N(nt, 'ShaderNodeMath', operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def ramp(nt, fac, stops):
    r = N(nt, 'ShaderNodeValToRGB')
    cr = r.color_ramp
    cr.elements[0].position, cr.elements[0].color = stops[0][0], stops[0][1]
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], stops[-1][1]
    for p, c in stops[1:-1]:
        e = cr.elements.new(p)
        e.color = c
    nt.links.new(fac, r.inputs[0])
    return r.outputs[0]


def mixc(nt, fac, a, b):
    m = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MIX')
    for v, sock in ((fac, 0), (a, 6), (b, 7)):
        if isinstance(v, (int, float)):
            m.inputs[sock].default_value = v
        elif isinstance(v, tuple):
            m.inputs[sock].default_value = v
        else:
            nt.links.new(v, m.inputs[sock])
    return m.outputs[2]


def bacia(nt):
    tc = N(nt, 'ShaderNodeTexCoord')
    mp = N(nt, 'ShaderNodeMapping')
    mp.inputs['Location'].default_value = (-0.5, -0.5, 0)
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    nt.links.new(mp.outputs[0], sep.inputs[0])
    r = math_node(nt, 'MULTIPLY', math_node(nt, 'SQRT', math_node(nt, 'ADD', math_node(nt, 'POWER', sep.outputs[0], 2), math_node(nt, 'POWER', sep.outputs[1], 2))), 2.0)  # 0 no centro, 1 na borda
    ang = math_node(nt, 'ARCTAN2', sep.outputs[1], sep.outputs[0])
    # aço escovado em anéis
    wv = N(nt, 'ShaderNodeTexWave', wave_type='RINGS', i_Scale=60.0, i_Distortion=2.0, i_Detail=6.0)
    nt.links.new(mp.outputs[0], wv.inputs['Vector'])
    brush = ramp(nt, wv.outputs['Fac'], [(0.0, (0.13, 0.17, 0.3, 1)), (0.5, (0.2, 0.25, 0.42, 1)), (1.0, (0.16, 0.2, 0.36, 1))])
    # sulcos concêntricos
    g = math_node(nt, 'SINE', math_node(nt, 'MULTIPLY', r, 3.0 * math.tau))
    grooves = math_node(nt, 'GREATER_THAN', g, 0.97)
    c1 = mixc(nt, math_node(nt, 'MULTIPLY', grooves, 0.85), brush, (0.42, 0.62, 0.95, 1))
    # malha hexagonal sutil
    vo = N(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', i_Scale=34.0)
    nt.links.new(mp.outputs[0], vo.inputs['Vector'])
    hexl = math_node(nt, 'LESS_THAN', vo.outputs['Distance'], 0.03)
    c2 = mixc(nt, math_node(nt, 'MULTIPLY', hexl, 0.22), c1, (0.05, 0.07, 0.14, 1))
    # arranhões e manchas de batalhas antigas
    nz = N(nt, 'ShaderNodeTexNoise', i_Scale=7.0, i_Detail=8.0, i_Roughness=0.65)
    nt.links.new(mp.outputs[0], nz.inputs['Vector'])
    scuff = ramp(nt, nz.outputs['Fac'], [(0.0, (1, 1, 1, 1)), (0.55, (1, 1, 1, 1)), (0.75, (0.62, 0.62, 0.66, 1)), (1.0, (0.5, 0.5, 0.55, 1))])
    mm = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
    mm.inputs[0].default_value = 0.8
    nt.links.new(c2, mm.inputs[6])
    nt.links.new(scuff, mm.inputs[7])
    c3 = mm.outputs[2]
    # faixa dourada da borda com marcas a cada 6 graus e a faixa do centro
    band = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', r, 0.9), math_node(nt, 'LESS_THAN', r, 0.97))
    tick = math_node(nt, 'GREATER_THAN', math_node(nt, 'SINE', math_node(nt, 'MULTIPLY', ang, 60.0)), 0.8)
    c4 = mixc(nt, math_node(nt, 'MULTIPLY', band, 0.9), c3, (0.55, 0.45, 0.22, 1))
    c5 = mixc(nt, math_node(nt, 'MULTIPLY', math_node(nt, 'MULTIPLY', band, tick), 0.9), c4, (0.95, 0.82, 0.5, 1))
    cen = math_node(nt, 'MULTIPLY', math_node(nt, 'GREATER_THAN', r, 0.14), math_node(nt, 'LESS_THAN', r, 0.155))
    return mixc(nt, cen, c5, (0.5, 0.8, 1.0, 1))


def piso(nt):
    tc = N(nt, 'ShaderNodeTexCoord')
    br = N(nt, 'ShaderNodeTexBrick', i_Scale=6.0, **{'i_Mortar Size': 0.012})
    br.inputs['Color1'].default_value = (0.11, 0.13, 0.22, 1)
    br.inputs['Color2'].default_value = (0.14, 0.16, 0.27, 1)
    br.inputs['Mortar'].default_value = (0.7, 0.58, 0.3, 1)
    br.offset = 0.5
    nt.links.new(tc.outputs['UV'], br.inputs['Vector'])
    nz = N(nt, 'ShaderNodeTexNoise', i_Scale=18.0, i_Detail=6.0)
    nt.links.new(tc.outputs['UV'], nz.inputs['Vector'])
    m = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='OVERLAY')
    m.inputs[0].default_value = 0.35
    nt.links.new(br.outputs['Color'], m.inputs[6])
    nt.links.new(nz.outputs['Color'], m.inputs[7])
    return m.outputs[2]


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 4
sc.cycles.device = 'CPU'
os.makedirs(TEX, exist_ok=True)
nodes_img('arena_bacia', 1024, bacia)
nodes_img('arena_piso', 512, piso)
print('gente')
espectador()
lutador()
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT')
print('OK', OUT, os.path.getsize(OUT))
