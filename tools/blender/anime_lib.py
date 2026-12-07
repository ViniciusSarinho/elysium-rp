"""Biblioteca de modelagem por script para os personagens da Via Marcial (Blender 5.x).

Convenção: tudo é descrito nas coordenadas do site (three.js): X = frente, Y = cima, Z = lado direito.
O Blender usa Z para cima; B() converte (x, y, z) do site em (x, -z, y) do Blender (é uma rotação, não espelha).
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix, Quaternion

TAU = math.tau


def B(p):
    return Vector((p[0], -p[2], p[1]))


def S(p):  # Blender -> site
    return Vector((p[0], p[2], -p[1]))


def V(*a):
    return Vector(a)


def nrm(v):
    v = Vector(v)
    return v.normalized() if v.length > 1e-12 else Vector((0, 1, 0))


def lin(c):
    """cor sRGB '#rrggbb' -> RGBA linear"""
    c = c.lstrip('#')
    out = []
    for i in (0, 2, 4):
        x = int(c[i:i + 2], 16) / 255
        out.append(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ------------------------------------------------------------------ geometria
class Geo:
    """Acumula vértices (coordenadas do site) e faces; vira um objeto no fim."""

    def __init__(self):
        self.v, self.f, self.m = [], [], []  # m = índice de material por face

    def add(self, verts, faces, mat=0):
        o = len(self.v)
        self.v.extend(Vector(p) for p in verts)
        for f in faces:
            self.f.append(tuple(i + o for i in f))
            self.m.append(mat)
        return o

    def xform(self, M, start=0):
        for i in range(start, len(self.v)):
            self.v[i] = M @ self.v[i]

    def mirror_z(self):
        """devolve uma cópia espelhada no lado (Z do site), com as faces invertidas"""
        g = Geo()
        g.v = [Vector((p.x, p.y, -p.z)) for p in self.v]
        g.f = [tuple(reversed(f)) for f in self.f]
        g.m = list(self.m)
        return g

    def extend(self, other):
        o = len(self.v)
        self.v.extend(Vector(p) for p in other.v)
        self.f.extend(tuple(i + o for i in f) for f in other.f)
        self.m.extend(other.m)


def _frames(P, hint):
    n = len(P)
    T, N, Bn = [], [], []
    for i in range(n):
        a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]
        T.append(nrm(b - a))
    for i in range(n):
        h = Vector(hint[i] if isinstance(hint, list) else hint)
        nn = h - T[i] * h.dot(T[i])
        if nn.length < 1e-6:
            alt = Vector((0, 1, 0)) if abs(T[i].y) < .9 else Vector((1, 0, 0))
            nn = alt - T[i] * alt.dot(T[i])
        N.append(nn.normalized())
        Bn.append(T[i].cross(N[i]))
    return T, N, Bn


def tube(g, P, R, seg=16, hint=(1, 0, 0), caps=('round', 'round'), closed=False, disp=None, mat=0, open_ends=False):
    """tubo por uma lista de pontos; R[i] = raio ou (ra, rb) (ra no eixo da dica, rb no outro).
    caps: 'round' | 'flat' | None. disp(i, ang) -> fator de raio (pregas)."""
    P = [Vector(p) for p in P]
    n = len(P)
    T, N, Bn = _frames(P + ([P[0]] if False else []), hint)
    if closed:  # tangentes cíclicas
        for i in range(n):
            T[i] = nrm(P[(i + 1) % n] - P[(i - 1) % n])
            h = Vector(hint[i] if isinstance(hint, list) else hint)
            nn = h - T[i] * h.dot(T[i])
            N[i] = nn.normalized()
            Bn[i] = T[i].cross(N[i])
    verts, faces = [], []

    def rr(i):
        r = R[i]
        return (r, r) if not isinstance(r, (tuple, list)) else r

    def ring(c, t, nn, bb, ra, rb, i=None):
        o = len(verts)
        for k in range(seg):
            a = TAU * k / seg
            f = disp(i, a) if (disp and i is not None) else 1.0
            verts.append(c + nn * (math.cos(a) * ra * f) + bb * (math.sin(a) * rb * f))
        return o

    rings = []
    # tampas arredondadas: anéis extras antes/depois
    if caps[0] == 'round' and not closed:
        ra, rb = rr(0)
        for j in (3, 2, 1):
            ang = j / 4 * math.pi / 2
            rings.append(ring(P[0] - T[0] * (math.sin(ang) * min(ra, rb)), T[0], N[0], Bn[0], ra * math.cos(ang), rb * math.cos(ang)))
    for i in range(n):
        ra, rb = rr(i)
        rings.append(ring(P[i], T[i], N[i], Bn[i], ra, rb, i))
    if caps[1] == 'round' and not closed:
        ra, rb = rr(n - 1)
        for j in (1, 2, 3):
            ang = j / 4 * math.pi / 2
            rings.append(ring(P[-1] + T[-1] * (math.sin(ang) * min(ra, rb)), T[-1], N[-1], Bn[-1], ra * math.cos(ang), rb * math.cos(ang)))
    for a, b in zip(rings, rings[1:] + ([rings[0]] if closed else [])):
        for k in range(seg):
            k1 = (k + 1) % seg
            faces.append((a + k, a + k1, b + k1, b + k))
    if not closed and not open_ends:
        for end, sgn in ((0, -1), (len(rings) - 1, 1)):
            kind = caps[0] if end == 0 else caps[1]
            if kind is None:
                continue
            c = sum((verts[rings[end] + k] for k in range(seg)), Vector()) / seg
            if kind == 'round':
                tv = T[0] if end == 0 else T[-1]
                ra, rb = rr(0 if end == 0 else n - 1)
                c = (P[0] if end == 0 else P[-1]) + tv * (sgn * min(ra, rb))
            ci = len(verts)
            verts.append(c)
            o = rings[end]
            for k in range(seg):
                k1 = (k + 1) % seg
                faces.append((o + k1, o + k, ci) if end == 0 else (o + k, o + k1, ci))
    return g.add(verts, faces, mat)


def ellipsoid(g, c, r, rot=None, seg=24, rings=16, mat=0):
    rx, ry, rz = r
    M = rot.to_3x3() if rot is not None else Matrix.Identity(3)
    verts, faces = [], []
    c = Vector(c)
    verts.append(c + M @ Vector((0, ry, 0)))
    for j in range(1, rings):
        th = math.pi * j / rings
        for k in range(seg):
            a = TAU * k / seg
            verts.append(c + M @ Vector((math.sin(th) * math.cos(a) * rx, math.cos(th) * ry, math.sin(th) * math.sin(a) * rz)))
    verts.append(c + M @ Vector((0, -ry, 0)))
    last = len(verts) - 1
    for k in range(seg):
        faces.append((0, 1 + (k + 1) % seg, 1 + k))
    for j in range(rings - 2):
        o, o2 = 1 + j * seg, 1 + (j + 1) * seg
        for k in range(seg):
            k1 = (k + 1) % seg
            faces.append((o + k, o + k1, o2 + k1, o2 + k))
    o = 1 + (rings - 2) * seg
    for k in range(seg):
        faces.append((o + k, o + (k + 1) % seg, last))
    return g.add(verts, faces, mat)


def to_obj(g, name, mats, smooth=True, recalc=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([B(p) for p in g.v], [], g.f)
    me.update()
    for m in mats:
        me.materials.append(m)
    if g.m:
        me.polygons.foreach_set('material_index', g.m)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    if recalc:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)


def remesh(ob, voxel=.005, smooth_iter=6, smooth_fac=.5, target=None):
    m = ob.modifiers.new('rm', 'REMESH')
    m.mode = 'VOXEL'
    m.voxel_size = voxel
    m.use_smooth_shade = True
    apply_mods(ob)
    if smooth_iter:
        s = ob.modifiers.new('sm', 'SMOOTH')
        s.factor = smooth_fac
        s.iterations = smooth_iter
        apply_mods(ob)
    if target and len(ob.data.polygons) > target:
        d = ob.modifiers.new('dc', 'DECIMATE')
        d.ratio = target / len(ob.data.polygons)
        apply_mods(ob)
    for p in ob.data.polygons:
        p.use_smooth = True


def solidify(ob, t=.006):
    m = ob.modifiers.new('sol', 'SOLIDIFY')
    m.thickness = t
    m.offset = -1
    m.use_even_offset = False
    apply_mods(ob)


# ------------------------------------------------------------------ materiais (toon)
_MATS = {}


def toon(name, col, shade, thr=.42, hi=None, hi_thr=.92):
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeBsdfDiffuse')
    s2r = nt.nodes.new('ShaderNodeShaderToRGB')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(d.outputs[0], s2r.inputs[0])
    nt.links.new(s2r.outputs['Color'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    cr = ramp.color_ramp
    cr.interpolation = 'CONSTANT'
    cr.elements[0].position = 0
    cr.elements[0].color = lin(shade)
    cr.elements[1].position = thr
    cr.elements[1].color = lin(col)
    if hi:
        e = cr.elements.new(hi_thr)
        e.color = lin(hi)
    m.diffuse_color = lin(col)
    _MATS[name] = m
    return m


def inkify(keep=('red',)):
    """converte os materiais toon para a paleta das páginas do mangá"""
    for nm, m in _MATS.items():
        if nm == 'outline' or nm in keep:
            continue
        rs = [n for n in m.node_tree.nodes if n.type == 'VALTORGB']
        if not rs:
            em = [n for n in m.node_tree.nodes if n.type == 'EMISSION']
            if nm == 'skin_sh' and em:
                em[0].inputs['Color'].default_value = lin('#bdbab4')
            continue
        ramp = rs[0].color_ramp
        base = m.diffuse_color
        lum = .2126 * base[0] + .7152 * base[1] + .0722 * base[2]
        els = ramp.elements
        if lum > .25:
            els[0].color, els[1].color = lin('#bdbab4'), lin('#fbfaf6')
        else:
            els[0].color, els[1].color = lin('#0c0b0e'), lin('#17161b')
            if len(els) > 2:
                els[2].color = lin('#6d6c74')


def outline_mat():
    if 'outline' in _MATS:
        return _MATS['outline']
    m = bpy.data.materials.new('outline')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin('#16131c')
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    m.use_backface_culling = True
    try:
        m.use_backface_culling_shadow = True
    except Exception:
        pass
    m.diffuse_color = (0, 0, 0, 1)
    _MATS['outline'] = m
    return m


def add_outline(ob, t=.005):
    om = outline_mat()
    n = len(ob.data.materials)
    ob.data.materials.append(om)
    m = ob.modifiers.new('outline', 'SOLIDIFY')
    m.thickness = t
    m.offset = 1
    m.use_flip_normals = True
    m.use_rim = False
    m.material_offset = n
    m.use_even_offset = False
    return m


def decal_mat(name, path):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(path)
    tex.interpolation = 'Linear'
    tex.extension = 'CLIP'
    em = nt.nodes.new('ShaderNodeEmission')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    try:
        m.surface_render_method = 'BLENDED'
    except Exception:
        m.blend_method = 'BLEND'
    return m


# ------------------------------------------------------------------ esqueleto
def make_armature(defs, name='rig'):
    """defs: lista de (nome, pai, cabeça_site, cauda_site, dica_z_site)"""
    arm = bpy.data.armatures.new(name)
    ob = bpy.data.objects.new(name, arm)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for nm, par, h, t, zh in defs:
        eb = arm.edit_bones.new(nm)
        eb.head = B(h)
        eb.tail = B(t)
        eb.align_roll(B(zh))
        if par:
            eb.parent = arm.edit_bones[par]
            eb.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    return ob


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-12)))
    return (p - (a + ab * t)).length


def weigh(ob, arm_ob, bones, rigid=None, top=2, power=5, rad=None):
    """pesos por distância normalizada aos ossos.
    bones: lista de (nome, A_site, B_site, raio, lado) — lado +1 direita (Z>0), -1 esquerda, 0 centro."""
    for nm, *_ in bones:
        if nm not in ob.vertex_groups:
            ob.vertex_groups.new(name=nm)
    if rigid and rigid not in ob.vertex_groups:
        ob.vertex_groups.new(name=rigid)
    vg = {g.name: g for g in ob.vertex_groups}
    if rigid:
        vg[rigid].add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
    else:
        for v in ob.data.vertices:
            p = S(ob.matrix_world @ v.co)
            sc = []
            for nm, a, b, r, side in bones:
                if side > 0 and p.z < -.02:
                    continue
                if side < 0 and p.z > .02:
                    continue
                r = (rad or {}).get(nm, r)
                d = max(seg_dist(p, Vector(a), Vector(b)) / r, .05)
                sc.append((d ** -power, nm))
            sc.sort(reverse=True)
            sc = sc[:top]
            tot = sum(w for w, _ in sc)
            for w, nm in sc:
                vg[nm].add([v.index], w / tot, 'REPLACE')
    mod = ob.modifiers.new('arm', 'ARMATURE')
    mod.object = arm_ob
    # mantém o contorno (solidify) depois da armadura
    mods = list(ob.modifiers)
    ol = [m for m in mods if m.name == 'outline']
    if ol:
        bpy.context.view_layer.objects.active = ob
        with bpy.context.temp_override(object=ob, active_object=ob):
            bpy.ops.object.modifier_move_to_index(modifier='arm', index=0)
    ob.parent = arm_ob


def pose_bones(arm_ob, J):
    """J: nome -> (cabeça_site, cauda_site, dica_z_site ou None). Gira cada osso a partir do repouso."""
    bpy.context.view_layer.update()
    for bone in arm_ob.data.bones:  # pais vêm antes dos filhos
        if bone.name not in J:
            continue
        h, t, zh = J[bone.name]
        pb = arm_ob.pose.bones[bone.name]
        rest = bone.matrix_local.to_3x3()
        ry = rest @ Vector((0, 1, 0))
        ny = nrm(B(t) - B(h))
        if zh is None:
            rot = ry.rotation_difference(ny).to_matrix() @ rest
        else:
            z = B(zh)
            z = (z - ny * z.dot(ny)).normalized()
            x = ny.cross(z)
            rot = Matrix((x, ny, z)).transposed()
        M = rot.to_4x4()
        M.translation = B(h)
        pb.matrix = M
        bpy.context.view_layer.update()


def ik2(A, T, a, b, pole):
    """IK de dois ossos (igual ao site): devolve (meio, fim)"""
    A, T, pole = Vector(A), Vector(T), Vector(pole)
    d = T - A
    L = max(d.length, 1e-4)
    Lc = min(max(L, abs(a - b) + .01), a + b - .003)
    u = d / L
    end = A + u * Lc
    x = (a * a - b * b + Lc * Lc) / (2 * Lc)
    hh = math.sqrt(max(0.0, a * a - x * x))
    w = pole - A
    w = w - u * w.dot(u)
    if w.length < 1e-6:
        w = Vector((0, -1, 0))
    w.normalize()
    return A + u * x + w * hh, end


# ------------------------------------------------------------------ cena / render
def engine_eevee(scene):
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            scene.render.engine = e
            return e
        except Exception:
            pass
    scene.render.engine = 'CYCLES'
    return 'CYCLES'


def setup_scene(paper='#efe9db', res=(1100, 1400)):
    sc = bpy.context.scene
    eng = engine_eevee(sc)
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    try:
        sc.view_settings.view_transform = 'Standard'
        sc.view_settings.look = 'None'
    except Exception:
        pass
    try:
        sc.eevee.taa_render_samples = 32
    except Exception:
        pass
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    lp = nt.nodes.new('ShaderNodeLightPath')
    bg_cam = nt.nodes.new('ShaderNodeBackground')
    bg_cam.inputs['Color'].default_value = lin(paper)
    bg_amb = nt.nodes.new('ShaderNodeBackground')
    bg_amb.inputs['Color'].default_value = (1, 1, 1, 1)
    bg_amb.inputs['Strength'].default_value = .25
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs[0])
    nt.links.new(bg_amb.outputs[0], mix.inputs[1])
    nt.links.new(bg_cam.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 2.4
    sun.angle = .02
    try:
        sun.use_shadow = False
    except Exception:
        pass
    so = bpy.data.objects.new('sun', sun)
    sc.collection.objects.link(so)
    Ld = B((1, .95, .75)).normalized()
    so.rotation_euler = (-Ld).to_track_quat('-Z', 'Y').to_euler()
    return eng


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def camera(pos_site, tgt_site, lens=50):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    co = bpy.data.objects.new('cam', cd)
    bpy.context.scene.collection.objects.link(co)
    co.location = B(pos_site)
    look_at(co, B(tgt_site))
    bpy.context.scene.camera = co
    return co


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------ normais desenhadas e traço de tinta
from mathutils.bvhtree import BVHTree


def set_normals(ob, fn):
    """normais personalizadas: fn(ponto_site) -> direção no site (sombra limpa, como no anime)"""
    me = ob.data
    for p in me.polygons:
        p.use_smooth = True
    ns = [tuple(B(nrm(fn(S(v.co))))) for v in me.vertices]
    me.normals_split_custom_set_from_vertices(ns)


def smooth_normals(ob, iters=40, fac=1.0, mix=None):
    """normais de uma cópia muito suavizada: tira o 'ruído' da sombra e deixa massas grandes"""
    tmp = bpy.data.objects.new('tmp', ob.data.copy())
    bpy.context.scene.collection.objects.link(tmp)
    m = tmp.modifiers.new('s', 'SMOOTH')
    m.factor, m.iterations = fac, iters
    dg = bpy.context.evaluated_depsgraph_get()
    ev = tmp.evaluated_get(dg)
    me2 = ev.to_mesh()
    ns = [v.normal.copy() for v in me2.vertices]
    ev.to_mesh_clear()
    old = tmp.data
    bpy.data.objects.remove(tmp)
    bpy.data.meshes.remove(old)
    if mix:
        ns = [nrm(n.lerp(B(mix(S(v.co))), .5)) for n, v in zip(ns, ob.data.vertices)]
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.normals_split_custom_set_from_vertices([tuple(n) for n in ns])


def bvh_of(ob):
    me = ob.data
    return BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])


def catmull(P, n):
    P = [Vector(p) for p in P]
    if len(P) == 2:
        return [P[0].lerp(P[1], i / (n - 1)) for i in range(n)]
    Q = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    segs = len(P) - 1
    out = []
    for i in range(n):
        u = i / (n - 1) * segs
        k = min(int(u), segs - 1)
        t = u - k
        p0, p1, p2, p3 = Q[k], Q[k + 1], Q[k + 2], Q[k + 3]
        out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out


def brush(t, a=.22, b=.35):
    """pincelada: entra rápido, sai afinando"""
    if t < a:
        return .2 + .8 * math.sin(t / a * math.pi / 2)
    if t > 1 - b:
        return max(.04, math.sin((1 - t) / b * math.pi / 2) ** .8)
    return 1.0


def stroke(g, bvh, ctrl, w, off=.0012, n=24, prof=brush, mat=0, nfn=None):
    """traço de tinta grudado na superfície (fita fina que afina nas pontas)"""
    pts = catmull(ctrl, n)
    P, Nn = [], []
    for p in pts:
        if nfn is not None:
            nor = nrm(nfn(p))
            P.append(p + nor * off)
            Nn.append(nor)
            continue
        hit = bvh.find_nearest(B(p))
        if hit[0] is None:
            loc, nor = p, Vector((0, 1, 0))
        else:
            loc, nor = S(hit[0]), S(hit[1])
            if (p - loc).dot(nor) < 0 and (p - loc).length > 1e-5:
                nor = -nor
        P.append(loc + nor * off)
        Nn.append(nor)
    verts, faces = [], []
    for i in range(n):
        t = nrm(P[min(n - 1, i + 1)] - P[max(0, i - 1)])
        ac = nrm(t.cross(Nn[i]))
        ww = w * prof(i / (n - 1)) * .5
        verts += [P[i] + ac * ww, P[i] - ac * ww]
    for i in range(n - 1):
        a = 2 * i
        faces.append((a, a + 1, a + 3, a + 2))
    return g.add(verts, faces, mat)


def flat(name, col):
    """material de cor chapada (tinta, brilho do cabelo, pele sempre na sombra)"""
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin(col)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    m.diffuse_color = lin(col)
    _MATS[name] = m
    return m
