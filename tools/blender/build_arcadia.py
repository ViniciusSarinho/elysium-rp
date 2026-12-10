"""Texturas de Nova Arcádia no Blender (5.x), assadas a partir de nós procedurais.

Uso:  blender -b --factory-startup --python tools/blender/build_arcadia.py
Gera  textures/arc_grama.jpg   detalhe do campo (tufos, trevos, terra aparecendo), neutro para tingir pela cor do terreno
      textures/arc_pedra.jpg   lajes de pedra da praça e das avenidas, com rejunte
      textures/arc_telha.jpg   telhas de barro em escama, em fileiras desencontradas
      textures/arc_reboco.jpg  reboco claro com manchas de chuva
      textures/arc_madeira.jpg tábuas com veio e emendas

Todas emendam nas bordas (ruído 4D num toro), então podem repetir no chão sem costura.
São quase cinza: o site multiplica pela cor de cada peça, então a mesma telha serve para o telhado vermelho e para o azul.
"""
import bpy, math, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TEX = os.path.join(ROOT, 'textures')
TAU = math.tau


def N(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        if k.startswith('i_'):
            n.inputs[k[2:].replace('_', ' ')].default_value = v
        else:
            setattr(n, k, v)
    return n


def L(nt, a, b):
    nt.links.new(a, b)


def M(nt, op, a, b=None, clamp=False):
    n = N(nt, 'ShaderNodeMath', operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            L(nt, v, n.inputs[i])
    return n.outputs[0]


def ramp(nt, fac, stops):
    r = N(nt, 'ShaderNodeValToRGB')
    cr = r.color_ramp
    cr.elements[0].position, cr.elements[0].color = stops[0][0], stops[0][1]
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], stops[-1][1]
    for p, c in stops[1:-1]:
        e = cr.elements.new(p)
        e.color = c
    L(nt, fac, r.inputs[0])
    return r.outputs[0]


def mix(nt, fac, a, b, blend='MIX'):
    m = N(nt, 'ShaderNodeMix', data_type='RGBA', blend_type=blend)
    for v, sock in ((fac, 0), (a, 6), (b, 7)):
        if isinstance(v, (int, float)):
            m.inputs[sock].default_value = v
        elif isinstance(v, tuple):
            m.inputs[sock].default_value = v
        else:
            L(nt, v, m.inputs[sock])
    return m.outputs[2]


class UV:
    """coordenadas da textura e o toro 4D que faz qualquer ruído emendar nas bordas"""

    def __init__(self, nt):
        self.nt = nt
        tc = N(nt, 'ShaderNodeTexCoord')
        sep = N(nt, 'ShaderNodeSeparateXYZ')
        L(nt, tc.outputs['UV'], sep.inputs[0])
        self.u, self.v = sep.outputs[0], sep.outputs[1]

    def torus(self, ru, rv=None):
        """devolve (vetor, w) para ruído 4D; ru/rv = quantas 'ondas' cabem em cada direção"""
        nt = self.nt
        rv = ru if rv is None else rv
        au, av = M(nt, 'MULTIPLY', self.u, TAU), M(nt, 'MULTIPLY', self.v, TAU)
        cu, su = M(nt, 'MULTIPLY', M(nt, 'COSINE', au), ru / TAU), M(nt, 'MULTIPLY', M(nt, 'SINE', au), ru / TAU)
        cv, sv = M(nt, 'MULTIPLY', M(nt, 'COSINE', av), rv / TAU), M(nt, 'MULTIPLY', M(nt, 'SINE', av), rv / TAU)
        cx = N(nt, 'ShaderNodeCombineXYZ')
        L(nt, cu, cx.inputs[0])
        L(nt, su, cx.inputs[1])
        L(nt, cv, cx.inputs[2])
        return cx.outputs[0], sv

    def noise(self, ru, rv=None, detail=4.0, rough=0.55, dist=0.0, out='Fac'):
        vec, w = self.torus(ru, rv)
        n = N(self.nt, 'ShaderNodeTexNoise', noise_dimensions='4D', i_Scale=1.0, i_Detail=detail, i_Roughness=rough, i_Distortion=dist)
        L(self.nt, vec, n.inputs['Vector'])
        L(self.nt, w, n.inputs['W'])
        return n.outputs[out]

    def voronoi(self, ru, feature='F1', out='Distance', rnd=1.0):
        vec, w = self.torus(ru)
        n = N(self.nt, 'ShaderNodeTexVoronoi', voronoi_dimensions='4D', feature=feature, i_Scale=1.0)
        n.inputs['Randomness'].default_value = rnd
        L(self.nt, vec, n.inputs['Vector'])
        L(self.nt, w, n.inputs['W'])
        return n.outputs[out]


def bake(name, size, build):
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
    L(nt, em.outputs[0], out.inputs[0])
    L(nt, build(nt, UV(nt)), em.inputs['Color'])
    img = bpy.data.images.new(name, size, size)
    it = nt.nodes.new('ShaderNodeTexImage')
    it.image = img
    nt.nodes.active = it
    me.materials.append(mt)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='EMIT', margin=0)
    img.filepath_raw = os.path.join(TEX, name + '.jpg')
    img.file_format = 'JPEG'
    img.save()
    print('  textura', name, size)
    bpy.data.objects.remove(ob)


def grama(nt, t):
    # manchas grandes de capim mais seco e mais verde
    big = ramp(nt, t.noise(3, detail=3), [(0.3, (0.66, 0.74, 0.58, 1)), (0.5, (0.86, 0.92, 0.8, 1)), (0.72, (1.02, 1.0, 0.86, 1))])
    # tufos
    tuf = t.voronoi(26, out='Distance')
    tufc = ramp(nt, tuf, [(0.0, (1.1, 1.14, 1.0, 1)), (0.35, (0.9, 0.94, 0.86, 1)), (0.75, (0.62, 0.68, 0.56, 1))])
    c = mix(nt, 0.75, big, tufc, 'MULTIPLY')
    # fios de capim: ruído esticado numa direção
    fio = ramp(nt, t.noise(40, 7, detail=2), [(0.35, (0.82, 0.86, 0.78, 1)), (0.65, (1.06, 1.08, 1.0, 1))])
    c = mix(nt, 0.6, c, fio, 'MULTIPLY')
    # terra aparecendo
    terra = M(nt, 'GREATER_THAN', t.noise(9, detail=5, rough=0.7), 0.66)
    c = mix(nt, M(nt, 'MULTIPLY', terra, 0.55), c, (0.78, 0.66, 0.5, 1))
    # trevos e florzinhas claras
    flor = M(nt, 'LESS_THAN', t.voronoi(70, out='Distance', rnd=1.0), 0.045)
    flor = M(nt, 'MULTIPLY', flor, M(nt, 'GREATER_THAN', t.noise(6, detail=2), 0.66))
    return mix(nt, M(nt, 'MULTIPLY', flor, 0.85), c, (1.25, 1.22, 1.1, 1))


def pedra(nt, t):
    # lajes irregulares: cada célula com um tom, rejunte escuro
    cell = t.voronoi(9, feature='F1', out='Color')
    sep = N(nt, 'ShaderNodeSeparateColor')
    L(nt, cell, sep.inputs[0])
    tone = ramp(nt, sep.outputs[0], [(0.0, (0.8, 0.76, 0.7, 1)), (0.5, (0.9, 0.87, 0.8, 1)), (1.0, (0.97, 0.95, 0.9, 1))])
    edge = t.voronoi(9, feature='DISTANCE_TO_EDGE', out='Distance')
    grout = M(nt, 'LESS_THAN', edge, 0.035)
    bevel = ramp(nt, edge, [(0.0, (0.55, 0.52, 0.48, 1)), (0.05, (0.8, 0.78, 0.74, 1)), (0.14, (1, 1, 1, 1))])
    c = mix(nt, 1.0, tone, bevel, 'MULTIPLY')
    c = mix(nt, grout, c, (0.42, 0.4, 0.36, 1))
    grain = ramp(nt, t.noise(60, detail=6, rough=0.7), [(0.3, (0.86, 0.86, 0.86, 1)), (0.7, (1.05, 1.05, 1.05, 1))])
    c = mix(nt, 1.0, c, grain, 'MULTIPLY')
    musgo = M(nt, 'MULTIPLY', M(nt, 'LESS_THAN', edge, 0.08), M(nt, 'GREATER_THAN', t.noise(5, detail=3), 0.6))
    return mix(nt, M(nt, 'MULTIPLY', musgo, 0.5), c, (0.5, 0.6, 0.38, 1))


def telha(nt, t):
    rows, cols = 10.0, 8.0
    vr = M(nt, 'MULTIPLY', t.v, rows)
    row = M(nt, 'FLOOR', vr)
    fv = M(nt, 'FRACT', vr)
    ur = M(nt, 'ADD', M(nt, 'MULTIPLY', t.u, cols), M(nt, 'MULTIPLY', M(nt, 'MODULO', row, 2.0), 0.5))
    fu = M(nt, 'FRACT', ur)
    # escama: arco na base de cada telha
    dx = M(nt, 'SUBTRACT', fu, 0.5)
    arc = M(nt, 'SUBTRACT', fv, M(nt, 'MULTIPLY', M(nt, 'POWER', M(nt, 'ABSOLUTE', dx), 2.0), 1.6))
    shade = ramp(nt, arc, [(-0.4, (0.38, 0.36, 0.35, 1)), (0.0, (0.5, 0.48, 0.46, 1)), (0.06, (0.98, 0.97, 0.95, 1)), (0.6, (0.88, 0.86, 0.84, 1)), (1.0, (0.7, 0.68, 0.66, 1))])
    side = ramp(nt, M(nt, 'ABSOLUTE', dx), [(0.0, (1, 1, 1, 1)), (0.4, (0.95, 0.95, 0.95, 1)), (0.5, (0.62, 0.6, 0.58, 1))])
    c = mix(nt, 1.0, shade, side, 'MULTIPLY')
    # cada telha com um tom levemente diferente
    wn = N(nt, 'ShaderNodeTexWhiteNoise', noise_dimensions='2D')
    cx = N(nt, 'ShaderNodeCombineXYZ')
    L(nt, M(nt, 'MODULO', M(nt, 'FLOOR', ur), cols), cx.inputs[0])
    L(nt, row, cx.inputs[1])
    L(nt, cx.outputs[0], wn.inputs['Vector'])
    var = ramp(nt, wn.outputs['Value'], [(0.0, (0.82, 0.82, 0.82, 1)), (1.0, (1.06, 1.06, 1.06, 1))])
    c = mix(nt, 1.0, c, var, 'MULTIPLY')
    suj = ramp(nt, t.noise(12, detail=6, rough=0.65), [(0.35, (0.8, 0.8, 0.78, 1)), (0.7, (1.02, 1.02, 1.02, 1))])
    return mix(nt, 1.0, c, suj, 'MULTIPLY')


def reboco(nt, t):
    base = ramp(nt, t.noise(5, detail=6, rough=0.6), [(0.3, (0.86, 0.85, 0.82, 1)), (0.7, (0.99, 0.98, 0.96, 1))])
    grao = ramp(nt, t.noise(70, detail=3), [(0.3, (0.9, 0.9, 0.9, 1)), (0.7, (1.04, 1.04, 1.04, 1))])
    c = mix(nt, 1.0, base, grao, 'MULTIPLY')
    # escorridos de chuva: ruído esticado na vertical
    chuva = ramp(nt, t.noise(14, 2, detail=4), [(0.55, (1, 1, 1, 1)), (0.8, (0.78, 0.77, 0.74, 1))])
    c = mix(nt, 0.8, c, chuva, 'MULTIPLY')
    rach = M(nt, 'LESS_THAN', t.voronoi(7, feature='DISTANCE_TO_EDGE', out='Distance'), 0.012)
    rach = M(nt, 'MULTIPLY', rach, M(nt, 'GREATER_THAN', t.noise(4, detail=2), 0.62))
    return mix(nt, M(nt, 'MULTIPLY', rach, 0.6), c, (0.6, 0.58, 0.55, 1))


def madeira(nt, t):
    planks = 8.0
    vr = M(nt, 'MULTIPLY', t.v, planks)
    row = M(nt, 'FLOOR', vr)
    fv = M(nt, 'FRACT', vr)
    veio = ramp(nt, t.noise(3, 70, detail=5, rough=0.6, dist=1.5), [(0.2, (0.74, 0.72, 0.7, 1)), (0.5, (0.94, 0.92, 0.9, 1)), (0.8, (1.04, 1.02, 1.0, 1))])
    wn = N(nt, 'ShaderNodeTexWhiteNoise', noise_dimensions='1D')
    L(nt, row, wn.inputs['W'])
    var = ramp(nt, wn.outputs['Value'], [(0.0, (0.8, 0.8, 0.8, 1)), (1.0, (1.05, 1.05, 1.05, 1))])
    c = mix(nt, 1.0, veio, var, 'MULTIPLY')
    seam = ramp(nt, fv, [(0.0, (0.45, 0.43, 0.42, 1)), (0.05, (1, 1, 1, 1)), (0.94, (1, 1, 1, 1)), (1.0, (0.62, 0.6, 0.58, 1))])
    c = mix(nt, 1.0, c, seam, 'MULTIPLY')
    # emendas de ponta, uma por tábua, em lugares diferentes
    endu = M(nt, 'FRACT', M(nt, 'ADD', M(nt, 'MULTIPLY', t.u, 2.0), M(nt, 'MULTIPLY', wn.outputs['Value'], 3.0)))
    endj = M(nt, 'LESS_THAN', endu, 0.012)
    return mix(nt, M(nt, 'MULTIPLY', endj, 0.8), c, (0.4, 0.38, 0.36, 1))


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 4
sc.cycles.device = 'CPU'
os.makedirs(TEX, exist_ok=True)
bake('arc_grama', 1024, grama)
bake('arc_pedra', 1024, pedra)
bake('arc_telha', 512, telha)
bake('arc_reboco', 512, reboco)
bake('arc_madeira', 512, madeira)
print('OK texturas de Nova Arcádia')
