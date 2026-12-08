"""Vila da Raiz no Blender (5.x): Árvore-Avó e peças das casas-tronco, com texturas assadas.

Uso:  blender -b --factory-startup --python tools/blender/build_vila.py -- [arvore|casa|tudo] [RES]
Gera  models/vila_arvore.glb  e  models/vila_casa.glb  (coordenadas do site: Y para cima, frente = +Z).

Cada objeto recebe UV automático, um material procedural (casca, palha, chapéu, folhas) e o resultado
é assado em imagens: cor (com a sombra dos cantos já multiplicada) e mapa de relevo (normal).
"""
import bpy, bmesh, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix, noise

TAU = math.tau
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'models')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
WHAT = argv[0] if argv else 'tudo'
RES = int(argv[1]) if len(argv) > 1 else 0
random.seed(7)


def B(p):  # site (x, y, z) -> Blender (x, -z, y)
    return Vector((p[0], -p[2], p[1]))


def lin(c):
    c = c.lstrip('#')
    o = []
    for i in (0, 2, 4):
        x = int(c[i:i + 2], 16) / 255
        o.append(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4)
    return (*o, 1.0)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 1
    sc.render.bake.margin = 6


# ------------------------------------------------------------------ geometria
def tube(bm, pts, radii, seg=14, cap=True):
    """tubo afinando por uma lista de pontos (site)"""
    P = [B(p) for p in pts]
    n = len(P)
    rings = []
    prevN = None
    for i in range(n):
        t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        if prevN is None:
            h = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
            N = (h - t * h.dot(t)).normalized()
        else:
            N = (prevN - t * prevN.dot(t)).normalized()
        prevN = N
        Bn = t.cross(N)
        r = radii[i]
        ring = [bm.verts.new(P[i] + (N * math.cos(a) + Bn * math.sin(a)) * r) for a in (k / seg * TAU for k in range(seg))]
        rings.append(ring)
    for i in range(n - 1):
        a, b = rings[i], rings[i + 1]
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])


def curve(a, b, c, d=None, n=8):
    """pontos numa Bézier simples (site)"""
    A, Bp, Cp = Vector(a), Vector(b), Vector(c)
    out = []
    for i in range(n + 1):
        t = i / n
        if d is None:
            p = A * (1 - t) ** 2 + Bp * 2 * t * (1 - t) + Cp * t * t
        else:
            D = Vector(d)
            p = A * (1 - t) ** 3 + Bp * 3 * t * (1 - t) ** 2 + Cp * 3 * t * t * (1 - t) + D * t ** 3
        out.append(tuple(p))
    return out


def mk(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def sel(ob):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def mod_apply(ob, kind, **kw):
    sel(ob)
    m = ob.modifiers.new(kind.lower(), kind)
    for k, v in kw.items():
        setattr(m, k, v)
    bpy.ops.object.modifier_apply(modifier=m.name)
    return ob


def organic(ob, voxel, smooth=6, lump=0.0, lumpScale=2.0, faces=None):
    """funde os tubos numa peça só, alisa, dá calombos e reduz a malha"""
    mod_apply(ob, 'REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True)
    if lump:
        tx = bpy.data.textures.new(ob.name + '_lump', 'CLOUDS')
        tx.noise_scale = lumpScale
        tx.noise_depth = 2
        mod_apply(ob, 'DISPLACE', texture=tx, strength=lump, mid_level=.5)
    mod_apply(ob, 'SMOOTH', factor=.6, iterations=smooth)
    if faces:
        r = min(1, faces / max(1, len(ob.data.polygons)))
        if r < 1:
            mod_apply(ob, 'DECIMATE', ratio=r)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def uv(ob, margin=.004):
    sel(ob)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin)
    bpy.ops.object.mode_set(mode='OBJECT')


# ------------------------------------------------------------------ materiais procedurais
def nodes(mat):
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return nt


def sock(node, name, typ=None, out=False):
    L = node.outputs if out else node.inputs
    for s in L:
        if s.name == name and (typ is None or s.type == typ):
            return s
    raise KeyError(name)


def ramp(nt, stops):
    r = nt.nodes.new('ShaderNodeValToRGB')
    el = r.color_ramp.elements
    while len(el) > 2:
        el.remove(el[-1])
    for i, (p, c) in enumerate(stops):
        e = el[i] if i < 2 else el.new(p)
        e.position = p
        e.color = lin(c) if isinstance(c, str) else c
    return r


def mix(nt, a, b, f, blend='MIX'):
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.blend_type = blend
    L = nt.links
    if isinstance(f, (int, float)):
        sock(m, 'Factor', 'VALUE').default_value = f
    else:
        L.new(f, sock(m, 'Factor', 'VALUE'))
    for s, v in ((sock(m, 'A', 'RGBA'), a), (sock(m, 'B', 'RGBA'), b)):
        if isinstance(v, tuple):
            s.default_value = v
        else:
            L.new(v, s)
    return sock(m, 'Result', 'RGBA', out=True)


def math_n(nt, op, a, b=None, clamp=False):
    m = nt.nodes.new('ShaderNodeMath')
    m.operation = op
    m.use_clamp = clamp
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            nt.links.new(v, m.inputs[i])
    return m.outputs[0]


def coords(nt, scale=(1, 1, 1)):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    return mp.outputs['Vector']


def tex(nt, kind, vec, **kw):
    t = nt.nodes.new(kind)
    for k, v in kw.items():
        if k in ('feature', 'distance', 'wave_type', 'rings_direction', 'bands_direction', 'wave_profile', 'noise_dimensions'):
            setattr(t, k, v)
        else:
            t.inputs[k].default_value = v
    nt.links.new(vec, t.inputs['Vector'])
    return t


def finish(nt, color, height, strength=1.0, rough=.9):
    """Principled com cor e relevo (o relevo vira o mapa de normal assado)"""
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bs.inputs['Roughness'].default_value = rough
    nt.links.new(color, bs.inputs['Base Color'])
    if height is not None:
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = strength
        bp.inputs['Distance'].default_value = .1
        nt.links.new(height, bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], bs.inputs['Normal'])
    nt.links.new(bs.outputs['BSDF'], out.inputs['Surface'])
    return bs


def mat_bark(name, moss=.55, cols=('#2e2018', '#5a4030', '#7a5a40', '#9a7a5a'), sc=1.0):
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    v = coords(nt, (sc, sc, .18 * sc))  # estica no eixo do tronco: sulcos verticais
    v2 = coords(nt, (sc, sc, sc))
    n1 = tex(nt, 'ShaderNodeTexNoise', v, Scale=3.2, Detail=9.0, Roughness=.62)
    vo = tex(nt, 'ShaderNodeTexVoronoi', v, Scale=2.6, feature='DISTANCE_TO_EDGE')
    ridge = math_n(nt, 'POWER', math_n(nt, 'MULTIPLY', vo.outputs['Distance'], 3.2, True), .55)
    h = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', ridge, .7), math_n(nt, 'MULTIPLY', n1.outputs['Fac'], .45))
    r = ramp(nt, [(0.18, cols[0]), (0.45, cols[1]), (0.7, cols[2]), (0.95, cols[3])])
    nt.links.new(h, r.inputs['Fac'])
    col = r.outputs['Color']
    # musgo em cima das raízes e nas dobras viradas para o céu
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Normal'], sep.inputs['Vector'])
    nm = tex(nt, 'ShaderNodeTexNoise', v2, Scale=1.6, Detail=6.0)
    up = math_n(nt, 'SUBTRACT', math_n(nt, 'ADD', sep.outputs['Z'], math_n(nt, 'MULTIPLY', nm.outputs['Fac'], .8)), moss + .4, False)
    mf = math_n(nt, 'MULTIPLY', up, 3.0, True)
    mr = ramp(nt, [(0.3, '#3f6a2e'), (0.8, '#6f9a44')])
    nt.links.new(tex(nt, 'ShaderNodeTexNoise', v2, Scale=14.0, Detail=4.0).outputs['Fac'], mr.inputs['Fac'])
    col = mix(nt, col, mr.outputs['Color'], mf)
    finish(nt, col, h, 1.4, .92)
    return m


def mat_leaf(name, c0='#24512f', c1='#4f8a44', c2='#8cc066'):
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    v = coords(nt)
    vo = tex(nt, 'ShaderNodeTexVoronoi', v, Scale=2.2)  # tufos de folhas
    vf = tex(nt, 'ShaderNodeTexVoronoi', v, Scale=9.0)  # folhinhas
    n = tex(nt, 'ShaderNodeTexNoise', v, Scale=1.2, Detail=5.0)
    h = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1, vo.outputs['Distance']), .6),
               math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1, vf.outputs['Distance']), .4))
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(geo.outputs['Normal'], sep.inputs['Vector'])
    lit = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', h, .7), math_n(nt, 'MULTIPLY', sep.outputs['Z'], .25))
    lit = math_n(nt, 'ADD', lit, math_n(nt, 'MULTIPLY', n.outputs['Fac'], .25))
    r = ramp(nt, [(0.2, c0), (0.6, c1), (0.95, c2)])
    nt.links.new(lit, r.inputs['Fac'])
    finish(nt, r.outputs['Color'], h, 1.6, .8)
    return m


def mat_thatch(name):
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    ang = math_n(nt, 'ARCTAN2', sep.outputs['Y'], sep.outputs['X'])
    # fios de palha: muito detalhe em volta, pouco na descida
    cmb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(math_n(nt, 'MULTIPLY', ang, 60.0), cmb.inputs['X'])
    nt.links.new(math_n(nt, 'MULTIPLY', sep.outputs['Z'], 1.2), cmb.inputs['Y'])
    st = nt.nodes.new('ShaderNodeTexNoise')
    st.inputs['Scale'].default_value = 1.0
    st.inputs['Detail'].default_value = 6.0
    nt.links.new(cmb.outputs['Vector'], st.inputs['Vector'])
    # fileiras de feixes (anéis horizontais)
    rows = math_n(nt, 'FRACT', math_n(nt, 'MULTIPLY', sep.outputs['Z'], 2.2))
    rowsh = math_n(nt, 'POWER', rows, 1.8)
    h = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', st.outputs['Fac'], .65), math_n(nt, 'MULTIPLY', rowsh, .45))
    r = ramp(nt, [(0.15, '#7a5e34'), (0.45, '#b8944e'), (0.7, '#d8b870'), (0.95, '#f0dc98')])
    nt.links.new(h, r.inputs['Fac'])
    v = coords(nt)
    mo = tex(nt, 'ShaderNodeTexNoise', v, Scale=.9, Detail=5.0)
    mf = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', mo.outputs['Fac'], .64), 3.0, True)
    col = mix(nt, r.outputs['Color'], lin('#5f7a38'), mf)
    finish(nt, col, h, 1.8, .95)
    return m


def mat_cap(name):
    """chapéu de cogumelo em tons claros (o site tinge com a cor de cada casa)"""
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    v = coords(nt)
    n = tex(nt, 'ShaderNodeTexNoise', v, Scale=1.4, Detail=7.0)
    vo = tex(nt, 'ShaderNodeTexVoronoi', v, Scale=4.0, feature='DISTANCE_TO_EDGE')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    edge = math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', 1.0, math_n(nt, 'MULTIPLY', sep.outputs['Z'], .32, True)), 1.0, True)
    h = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', n.outputs['Fac'], .6), math_n(nt, 'MULTIPLY', math_n(nt, 'MULTIPLY', vo.outputs['Distance'], 4, True), .2))
    r = ramp(nt, [(0.25, '#b8aca0'), (0.55, '#e8e0d6'), (0.85, '#ffffff')])
    nt.links.new(h, r.inputs['Fac'])
    col = mix(nt, r.outputs['Color'], lin('#7a6a60'), math_n(nt, 'MULTIPLY', math_n(nt, 'SUBTRACT', edge, .55), 1.6, True))
    finish(nt, col, h, .5, .6)
    return m


def mat_gill(name):
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    ang = math_n(nt, 'ARCTAN2', sep.outputs['Y'], sep.outputs['X'])
    w = math_n(nt, 'SINE', math_n(nt, 'MULTIPLY', ang, 90.0))
    h = math_n(nt, 'MULTIPLY', math_n(nt, 'ADD', w, 1.0), .5)
    r = ramp(nt, [(0.0, '#a89478'), (1.0, '#f0e4cc')])
    nt.links.new(h, r.inputs['Fac'])
    finish(nt, r.outputs['Color'], h, .8, .85)
    return m


def mat_flat(name, c):
    m = bpy.data.materials.new(name)
    nt = nodes(m)
    rgb = nt.nodes.new('ShaderNodeRGB')
    rgb.outputs[0].default_value = lin(c)
    finish(nt, rgb.outputs[0], None, 0, .7)
    return m


# ------------------------------------------------------------------ assar e trocar pelo material final
def bake(ob, res, ao=True, ao_samples=24, ao_dist=None, ao_min=.35):
    """assa cor (x sombra de cantos) e normal; troca os materiais por um só, com as imagens"""
    sc = bpy.context.scene
    name = ob.name
    col = bpy.data.images.new(name + '_c', res, res, alpha=False)
    nrm = bpy.data.images.new(name + '_n', res, res, alpha=False)
    nrm.colorspace_settings.name = 'Non-Color'
    aoi = bpy.data.images.new(name + '_ao', res, res, alpha=False) if ao else None
    for slot in ob.material_slots:
        nt = slot.material.node_tree
        im = nt.nodes.new('ShaderNodeTexImage')
        im.name = 'BAKE'
        nt.nodes.active = im
    sel(ob)

    def target(img):
        for slot in ob.material_slots:
            n = slot.material.node_tree.nodes['BAKE']
            n.image = img
            slot.material.node_tree.nodes.active = n

    target(col)
    sc.cycles.samples = 1
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_clear=True, margin=6)
    target(nrm)
    bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', use_clear=True, margin=6)
    if ao:
        target(aoi)
        sc.cycles.samples = ao_samples
        sc.world = sc.world or bpy.data.worlds.new('w')
        sc.world.light_settings.distance = ao_dist or 2.0
        bpy.ops.object.bake(type='AO', use_clear=True, margin=6)
        a = np.empty(res * res * 4, np.float32)
        c = np.empty(res * res * 4, np.float32)
        aoi.pixels.foreach_get(a)
        col.pixels.foreach_get(c)
        k = ao_min + (1 - ao_min) * a.reshape(-1, 4)[:, 0:1]
        c = c.reshape(-1, 4)
        c[:, :3] *= k
        col.pixels.foreach_set(c.ravel())
    for img, ext in ((col, '_c'), (nrm, '_n')):
        img.file_format = 'PNG'
        img.pack()
    # material final para o glTF
    fm = bpy.data.materials.new(name + '_M')
    nt = nodes(fm)
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bs.inputs['Roughness'].default_value = .88
    ic = nt.nodes.new('ShaderNodeTexImage')
    ic.image = col
    inn = nt.nodes.new('ShaderNodeTexImage')
    inn.image = nrm
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(ic.outputs['Color'], bs.inputs['Base Color'])
    nt.links.new(inn.outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], bs.inputs['Normal'])
    nt.links.new(bs.outputs['BSDF'], out.inputs['Surface'])
    ob.data.materials.clear()
    ob.data.materials.append(fm)
    for p in ob.data.polygons:
        p.material_index = 0


def export(objs, path):
    for o in bpy.context.scene.objects:
        o.select_set(o in objs)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_image_format='JPEG', export_jpeg_quality=86)
    print('EXPORTADO', path, os.path.getsize(path) // 1024, 'KB')


# ------------------------------------------------------------------ Árvore-Avó
def arvore(res):
    reset()
    bm = bmesh.new()
    H, R = 40, 5.8
    # tronco levemente torto
    tube(bm, curve((0, -1.5, 0), (.6, H * .35, -.4), (-.8, H * .7, .5), (.3, H + 2, 0), 12),
         [R * 1.05 * (1 - .62 * (i / 12) ** .9) for i in range(13)], 22)
    # raízes enormes (nenhuma na frente da porta, que fica em +Z)
    for k in range(11):
        a = k / 11 * TAU + .15
        if abs(((a - math.pi / 2 + math.pi) % TAU) - math.pi) < .38:
            continue
        L = random.uniform(14, 18)
        y0 = random.uniform(6, 9)
        c, s = math.cos(a), math.sin(a)
        p = curve((c * R * .35, y0, s * R * .35), (c * R * 1.1, y0 * .7, s * R * 1.1), (c * L * .55, 1.6, s * L * .55), (c * L, -.8, s * L), 10)
        tube(bm, p, [R * .42 * (1 - .82 * i / 10) + .2 for i in range(11)], 12)
    # galhos abertos
    tips = []
    for k in range(8):
        a = k / 8 * TAU + random.uniform(-.3, .3)
        y = H * random.uniform(.56, .9)
        L = random.uniform(13, 18)
        c, s = math.cos(a), math.sin(a)
        e = (c * L, y + L * random.uniform(.25, .45), s * L)
        p = curve((c * .5, y, s * .5), (c * L * .45, y + L * .08, s * L * .45), e, None, 8)
        tube(bm, p, [R * .36 * (1 - .7 * i / 8) for i in range(9)], 10)
        tips.append(e)
    trunk = mk('arvore_tronco', bm)
    organic(trunk, .32, smooth=4, lump=.35, lumpScale=3.0, faces=26000)
    trunk.data.materials.append(mat_bark('casca_avo', moss=.5))
    # copa: tufos calombudos em camadas
    bm = bmesh.new()
    blobs = [((0, 50, 0), 12.5)] + [((t[0] * .95, t[1] + 2.5, t[2] * .95), random.uniform(6.5, 8.5)) for t in tips]
    for k in range(9):
        a = k / 9 * TAU + .3
        blobs.append(((math.cos(a) * 10, 44 + random.uniform(-2, 4), math.sin(a) * 10), random.uniform(6, 8)))
    for c, r in blobs:
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(B(c)) @ Matrix.Diagonal((1, 1, .72, 1)))
    crown = mk('arvore_copa', bm)
    organic(crown, .55, smooth=3, lump=1.6, lumpScale=4.5, faces=16000)
    crown.data.materials.append(mat_leaf('folhas_avo'))
    res = res or 2048
    for ob in (trunk, crown):
        uv(ob)
        bake(ob, res, ao=True, ao_samples=20, ao_dist=5.0)
    export([trunk, crown], os.path.join(OUT, 'vila_arvore.glb'))


# ------------------------------------------------------------------ peças das casas (tamanho padrão R=3, H=9)
def templo(res):
    """a Árvore-Avó do Templo do Ciclo: maior, com as raízes da frente passando ENTRE os sete Assentos"""
    reset()
    random.seed(11)
    bm = bmesh.new()
    prof = [(-1.5, 10.8), (2, 9.0), (5, 8.0), (8, 7.5), (11, 7.25), (16, 7.0), (22, 6.6), (30, 6.0), (36, 5.4), (42, 4.6)]
    pts = [(math.sin(y * .09) * .5, y, math.cos(y * .07) * .4) for y, _ in prof]
    tube(bm, pts, [r for _, r in prof], 28)
    seats = [math.pi * .16 + k * (math.pi * .68) / 6 for k in range(7)]
    roots = [(seats[k] + seats[k + 1]) / 2 for k in range(6)]  # entre os assentos (frente)
    roots += [a for a in (3.05, 3.55, 4.05, 4.6, 5.15, 5.7, 6.2, .05)]  # lados e fundos
    for a in roots:
        front = .3 < a < 2.85
        L = random.uniform(19, 22) if front else random.uniform(21, 27)
        y0 = random.uniform(7, 10)
        c, s = math.cos(a), math.sin(a)
        p = curve((c * 4, y0, s * 4), (c * 9.5, y0 * .6, s * 9.5), (c * L * .6, 1.4, s * L * .6), (c * L, -1.0, s * L), 12)
        r0 = random.uniform(1.6, 2.0) if not front else random.uniform(1.25, 1.5)
        tube(bm, p, [r0 * (1 - .8 * i / 12) + .25 for i in range(13)], 12)
    tips = []
    for k in range(9):
        a = k / 9 * TAU + .3 + random.uniform(-.2, .2)
        y = random.uniform(29, 37)
        L = random.uniform(17, 22)
        c, s = math.cos(a), math.sin(a)
        e = (c * L, y + random.uniform(9, 13), s * L)
        tube(bm, curve((c * .8, y, s * .8), (c * L * .45, y + 3, s * L * .45), e, None, 8), [2.0 * (1 - .72 * i / 8) for i in range(9)], 10)
        tips.append(e)
    trunk = mk('templo_tronco', bm)
    organic(trunk, .38, smooth=4, lump=.45, lumpScale=4.0, faces=30000)
    trunk.data.materials.append(mat_bark('casca_templo', moss=.6, sc=.55))
    bm = bmesh.new()
    blobs = [((0, 56, 0), 16)] + [((t[0], t[1] + 2.5, t[2]), random.uniform(8.5, 11)) for t in tips]
    for k in range(10):
        a = k / 10 * TAU
        blobs.append(((math.cos(a) * 13, 50 + random.uniform(-2, 5), math.sin(a) * 13), random.uniform(8, 10.5)))
    for c, r in blobs:
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(B(c)) @ Matrix.Diagonal((1, 1, .72, 1)))
    crown = mk('templo_copa', bm)
    organic(crown, .7, smooth=3, lump=2.0, lumpScale=6.0, faces=18000)
    crown.data.materials.append(mat_leaf('folhas_templo', '#1f4a36', '#3f7a58', '#86bf7a'))
    res = res or 2048
    for ob in (trunk, crown):
        uv(ob)
        bake(ob, res, ao=True, ao_samples=20, ao_dist=7.0)
    export([trunk, crown], os.path.join(OUT, 'templo_arvore.glb'))


def casa(res):
    reset()
    R, H = 3.0, 9.0
    res = res or 1024
    objs = []
    # tronco com raízes
    bm = bmesh.new()
    tube(bm, curve((0, -.8, 0), (.15, H * .4, 0), (-.15, H * .8, .1), (0, H + .5, 0), 8), [R * 1.1 - (R * .2) * i / 8 for i in range(9)], 20)
    for k in range(7):
        a = k / 7 * TAU + .25
        if abs(((a - math.pi / 2 + math.pi) % TAU) - math.pi) < .42:  # a porta fica em +Z
            continue
        L = R * random.uniform(1.8, 2.3)
        c, s = math.cos(a), math.sin(a)
        p = curve((c * R * .6, R * .8, s * R * .6), (c * R * 1.2, R * .3, s * R * 1.2), (c * L * .7, .3, s * L * .7), (c * L, -.4, s * L), 8)
        tube(bm, p, [R * .32 * (1 - .75 * i / 8) + .05 for i in range(9)], 10)
    t = mk('tronco', bm)
    organic(t, .12, smooth=4, lump=.12, lumpScale=1.2, faces=5000)
    t.data.materials.append(mat_bark('casca_casa', moss=.62, cols=('#2a1c14', '#54402e', '#74563e', '#96765a')))
    objs.append(t)
    # palha em três camadas com franja
    bm = bmesh.new()
    y = H + .3 - .25
    for k, hh in ((1.78, .34), (1.32, .3), (.86, .28)):
        h = H * hh
        r0 = R * k
        segs, rings = 48, 6
        vs = []
        for j in range(rings + 1):
            u = j / rings
            row = []
            for i in range(segs):
                a = i / segs * TAU
                fr = (random.uniform(-.25, .1) if j == 0 else 0)  # franja irregular
                rr_ = r0 * (1 - u) * (1 + noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, u * 3))) * .05) + (.03 if j == 0 else 0)
                row.append(bm.verts.new(B((math.cos(a) * rr_, y + h * u + fr - (u * (1 - u)) * .35, math.sin(a) * rr_))))
            vs.append(row)
        for j in range(rings):
            for i in range(segs):
                bm.faces.new((vs[j][i], vs[j][(i + 1) % segs], vs[j + 1][(i + 1) % segs], vs[j + 1][i]))
        # beirada grossa por baixo
        inner = [bm.verts.new(B((math.cos(i / segs * TAU) * r0 * .9, y + .25, math.sin(i / segs * TAU) * r0 * .9))) for i in range(segs)]
        for i in range(segs):
            bm.faces.new((vs[0][(i + 1) % segs], vs[0][i], inner[i], inner[(i + 1) % segs]))
        bm.faces.new(list(reversed(inner)))
        y += h * .52
    p = mk('palha', bm)
    mod_apply(p, 'SOLIDIFY', thickness=.12)
    for f in p.data.polygons:
        f.use_smooth = True
    p.data.materials.append(mat_thatch('palha'))
    objs.append(p)
    # chapéu de cogumelo (tingido no site), lamelas por baixo e pintas
    cr = R * 1.85
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=cr)
    for v in list(bm.verts):
        if v.co.z < -.01:
            bm.verts.remove(v)
    for v in bm.verts:
        d = noise.noise(v.co * .35) * .18
        v.co = Vector((v.co.x * (1 + d * .3), v.co.y * (1 + d * .3), v.co.z * .6 + d)) + B((0, H + .1, 0))
    rim = [v for v in bm.verts if abs(v.co.z - (H + .1)) < .2]
    ch = mk('chapeu', bm)
    mod_apply(ch, 'SOLIDIFY', thickness=.25)
    for f in ch.data.polygons:
        f.use_smooth = True
    ch.data.materials.append(mat_cap('chapeu'))
    objs.append(ch)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=R * .7, radius2=cr * .98, depth=cr * .36, matrix=Matrix.Translation(B((0, H + .1 - cr * .18 + .05, 0))))
    la = mk('lamelas', bm)
    la.data.materials.append(mat_gill('lamelas'))
    objs.append(la)
    bm = bmesh.new()
    for i in range(13):
        ph = random.uniform(.2, 1.2)
        th = i / 13 * TAU + random.uniform(-.2, .2)
        x, z = math.sin(ph) * math.cos(th) * cr, math.sin(ph) * math.sin(th) * cr
        yy = math.cos(ph) * cr * .6
        n = Vector((x / (cr * cr), yy / (cr * cr * .36), z / (cr * cr))).normalized()
        s = random.uniform(.32, .6)
        q = B(n).to_track_quat('Z', 'Y').to_matrix().to_4x4()
        Mx = Matrix.Translation(B((x * 1.01, H + .1 + yy * 1.01 + .05, z * 1.01))) @ q @ Matrix.Diagonal((s, s, s * .28, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1, matrix=Mx)
    sp = mk('pintas', bm)
    for f in sp.data.polygons:
        f.use_smooth = True
    sp.data.materials.append(mat_flat('pintas', '#fbf6ea'))
    # copa viva no lugar do telhado
    bm = bmesh.new()
    for k in range(6):
        a = k / 6 * TAU + random.uniform(-.3, .3)
        d = R * random.uniform(.7, 1.1) if k else 0
        r = R * random.uniform(1.0, 1.3)
        c = (math.cos(a) * d, H + .3 + R * .5 + (0 if k else R * .5), math.sin(a) * d)
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(B(c)) @ Matrix.Diagonal((1, 1, .7, 1)))
    cp = mk('copa', bm)
    organic(cp, .22, smooth=3, lump=.55, lumpScale=2.2, faces=4500)
    cp.data.materials.append(mat_leaf('copa', '#23502e', '#4a8a42', '#9acb6a'))
    objs.append(cp)
    for ob in objs:
        uv(ob)
        bake(ob, res, ao=ob.name in ('tronco', 'copa', 'palha'), ao_samples=16, ao_dist=1.6, ao_min=.6 if ob.name == 'palha' else .35)
    export(objs + [sp], os.path.join(OUT, 'vila_casa.glb'))


if WHAT in ('arvore', 'tudo'):
    arvore(RES)
if WHAT in ('templo', 'tudo'):
    templo(RES)
if WHAT in ('casa', 'tudo'):
    casa(RES)
print('PRONTO')
