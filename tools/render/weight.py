"""오독 문진 v2 렌더. 단위 cm.
사용: pip install bpy 후 python tools/render/weight.py <shot> <out.jpg> [samples]
(Blender 5.0 파이썬 모듈. 치수는 drawings.py의 문진 곡선과 같은 식)
shot: main-green, main-sage, colors, use, curve, joint, end, inside
"""
import sys, math, bpy, bmesh
from mathutils import Vector

SHOT, OUT = sys.argv[1], sys.argv[2]
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 96
import os
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex') + '/'

GREEN = (0x23, 0x42, 0x35); PAPER = (0xF6, 0xF3, 0xEC); SAGE = (0x8D, 0xA3, 0x7F)
DESK = (0xD2, 0xC6, 0xB2)


def lin(c):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1)


# ---------- 치수 ----------
L, W, H = 22.0, 2.4, 1.6        # 문진 길이·폭·높이
CAP = 4.2                       # 끝 색 길이(아래쪽 기준)
PAGE_W, PAGE_H, T, COVER = 14.5, 21.5, 1.4, 0.25
BAR_Y = 4.0                     # 책 위에서 문진이 놓이는 위치 (책 가운데에서 위로)


def page_top(x):
    """펼친 책 한쪽 면의 높이 (x = 책등에서 떨어진 거리)"""
    x = abs(x)
    return COVER + T * (0.42 + 0.58 * (1 - math.exp(-x / 1.5))) - 0.25 * (x / PAGE_W) ** 2


def under(x):
    """문진 바닥선: 책 곡선을 따르되 가운데는 책등 골에 반쯤만 내려앉음, 양 끝은 살짝 들림"""
    floor = page_top(2.2)
    b = page_top(x)
    k = 0.5
    b = (b + floor + math.sqrt((b - floor) ** 2 + k * k)) / 2  # 부드러운 max
    e = abs(x) - (L / 2 - 2.0)
    if e > 0:
        b += 0.32 * (e / 2.0) ** 2
    return b


def section(n=56):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        ex = 2.6 if s >= 0 else 7.0   # 윗면은 둥글게, 바닥은 거의 평평하게
        y = (W / 2) * math.copysign(abs(c) ** (2 / ex), c)
        z = (H / 2) + (H / 2) * math.copysign(abs(s) ** (2 / ex), s)
        pts.append((y, z))
    return pts


def make_bar(name, curved=True):
    sec = section()
    xs = []
    N = 260
    for i in range(N + 1):
        u = i / N
        xs.append(-L / 2 + L * (0.5 - 0.5 * math.cos(math.pi * u)))  # 끝쪽 촘촘
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    R = 0.9  # 둥근 끝 길이
    for x in xs:
        d = L / 2 - abs(x)
        sc = 1.0 if d >= R else math.sqrt(max(0.0, 1 - ((R - d) / R) ** 2))
        base = under(x) if curved else 0.0
        ring = []
        for (y, z) in sec:
            zz = H / 2 + (z - H / 2) * sc
            ring.append(bm.verts.new((x, y * sc, base + zz)))
        rings.append(ring)
    M = len(sec)
    for a, b in zip(rings, rings[1:]):
        for j in range(M):
            bm.faces.new((a[j], a[(j + 1) % M], b[(j + 1) % M], b[j]))
    for ring, rev in ((rings[0], True), (rings[-1], False)):
        c = bm.verts.new(sum((v.co for v in ring), Vector()) / M)
        for j in range(M):
            f = (ring[j], ring[(j + 1) % M], c)
            bm.faces.new(f[::-1] if rev else f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


ZC = 0.0


def bar_material(main, cap, logo, alpha=1.0):
    m = bpy.data.materials.new('bar')
    m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; Lk = nt.links
    N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    bsdf = N.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Roughness'].default_value = 0.62
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Object'], sep.inputs[0])
    # 70도로 비스듬히 만나는 두 색: 위에서 본 선이 길이 방향과 70도
    a = math.radians(70)
    x0 = L / 2 - CAP
    m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = math.sin(a)
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = -math.cos(a)
    sub = N.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = x0 * math.sin(a)
    add = N.new('ShaderNodeMath'); add.operation = 'ADD'
    zc = N.new('ShaderNodeMath'); zc.operation = 'SUBTRACT'; zc.inputs[1].default_value = ZC
    Lk.new(sep.outputs['Z'], zc.inputs[0])
    Lk.new(sep.outputs['X'], m1.inputs[0]); Lk.new(zc.outputs[0], m2.inputs[0])
    Lk.new(m1.outputs[0], sub.inputs[0]); Lk.new(sub.outputs[0], add.inputs[0]); Lk.new(m2.outputs[0], add.inputs[1])
    gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0
    Lk.new(add.outputs[0], gt.inputs[0])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs[6].default_value = lin(main); mix.inputs[7].default_value = lin(cap)
    Lk.new(gt.outputs[0], mix.inputs[0])
    # 돌 같은 질감: 아주 옅은 얼룩
    noise = N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 9; noise.inputs['Detail'].default_value = 6
    Lk.new(tc.outputs['Object'], noise.inputs['Vector'])
    ov = N.new('ShaderNodeMix'); ov.data_type = 'RGBA'; ov.blend_type = 'OVERLAY'; ov.inputs[0].default_value = 0.10
    Lk.new(mix.outputs[2], ov.inputs[6]); Lk.new(noise.outputs['Color'], ov.inputs[7])
    col = ov.outputs[2]
    # 로고: 앞면(-Y)에 찍기
    if logo:
        img = N.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(TEX + logo); img.extension = 'CLIP'
        lx, lz, lw = -5.6, under(-5.6) + H * 0.52, 3.4
        cmb = N.new('ShaderNodeCombineXYZ')
        ux = N.new('ShaderNodeMath'); ux.operation = 'MULTIPLY_ADD'; ux.inputs[1].default_value = 1 / lw; ux.inputs[2].default_value = 0.5 - lx / lw
        uz = N.new('ShaderNodeMath'); uz.operation = 'MULTIPLY_ADD'; uz.inputs[1].default_value = 1 / (lw * 616 / 1764); uz.inputs[2].default_value = 0.5 - lz / (lw * 616 / 1764)
        Lk.new(sep.outputs['X'], ux.inputs[0]); Lk.new(sep.outputs['Z'], uz.inputs[0])
        Lk.new(ux.outputs[0], cmb.inputs[0]); Lk.new(uz.outputs[0], cmb.inputs[1])
        Lk.new(cmb.outputs[0], img.inputs[0])
        nsep = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Normal'], nsep.inputs[0])
        front = N.new('ShaderNodeMath'); front.operation = 'LESS_THAN'; front.inputs[1].default_value = -0.82
        Lk.new(nsep.outputs['Y'], front.inputs[0])
        am = N.new('ShaderNodeMath'); am.operation = 'MULTIPLY'
        Lk.new(img.outputs['Alpha'], am.inputs[0]); Lk.new(front.outputs[0], am.inputs[1])
        lm = N.new('ShaderNodeMix'); lm.data_type = 'RGBA'
        Lk.new(am.outputs[0], lm.inputs[0]); Lk.new(col, lm.inputs[6]); Lk.new(img.outputs['Color'], lm.inputs[7])
        col = lm.outputs[2]
    # 바닥 천: 아래를 보는 면
    nsep2 = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Normal'], nsep2.inputs[0])
    down = N.new('ShaderNodeMath'); down.operation = 'LESS_THAN'; down.inputs[1].default_value = -0.75
    Lk.new(nsep2.outputs['Z'], down.inputs[0])
    fm = N.new('ShaderNodeMix'); fm.data_type = 'RGBA'; fm.inputs[7].default_value = lin((0x9C, 0xA8, 0x93))
    Lk.new(down.outputs[0], fm.inputs[0]); Lk.new(col, fm.inputs[6])
    Lk.new(fm.outputs[2], bsdf.inputs['Base Color'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.05
    Lk.new(noise.outputs['Fac'], bump.inputs['Height']); Lk.new(bump.outputs[0], bsdf.inputs['Normal'])
    if alpha < 1:
        bsdf.inputs['Alpha'].default_value = alpha
    Lk.new(bsdf.outputs[0], out.inputs[0])
    return m


def simple_mat(name, rgb, rough=0.6, metal=0.0, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(rgb); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + img)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


def make_book(cx=0.0, cy=0.0, rot=0.0):
    objs = []
    for side in (-1, 1):
        me = bpy.data.meshes.new('pages'); bm = bmesh.new()
        uv = bm.loops.layers.uv.new()
        xs = [PAGE_W * (i / 90) ** 1.6 for i in range(91)]
        ys = [-PAGE_H / 2, PAGE_H / 2]
        top = [[bm.verts.new((side * x, y, page_top(x))) for y in ys] for x in xs]
        bot = [[bm.verts.new((side * x, y, COVER)) for y in ys] for x in xs]
        for i in range(len(xs) - 1):
            f = bm.faces.new((top[i][0], top[i + 1][0], top[i + 1][1], top[i][1]))
            for lp in f.loops:
                u = abs(lp.vert.co.x) / PAGE_W
                lp[uv].uv = ((1 - u) if side < 0 else u, (lp.vert.co.y + PAGE_H / 2) / PAGE_H)
            bm.faces.new((top[i][0], bot[i][0], bot[i + 1][0], top[i + 1][0]))
            bm.faces.new((top[i][1], top[i + 1][1], bot[i + 1][1], bot[i][1]))
        bm.faces.new((top[-1][0], top[-1][1], bot[-1][1], bot[-1][0]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        for p in me.polygons:
            p.use_smooth = True
        ob = bpy.data.objects.new('pages', me); bpy.context.collection.objects.link(ob)
        mat_top = simple_mat('page', PAPER, 0.85, img='pageR.png' if side > 0 else 'pageL.png')
        mat_edge = simple_mat('edge', (0xEC, 0xE6, 0xD8), 0.9)
        ob.data.materials.append(mat_top); ob.data.materials.append(mat_edge)
        for p in ob.data.polygons:
            p.material_index = 0 if p.normal.z > 0.3 else 1
        objs.append(ob)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, COVER / 2))
    cv = bpy.context.object; cv.scale = (2 * PAGE_W + 0.8, PAGE_H + 0.6, COVER)
    cv.data.materials.append(simple_mat('cover', (0x9F, 0xB8, 0x97), 0.7))
    objs.append(cv)
    for o in objs:
        o.location.x += cx; o.location.y += cy; o.rotation_euler.z = rot
        if rot:
            o.location = Vector((cx, cy, o.location.z)) + (o.location - Vector((cx, cy, o.location.z)))
    return objs


def scene_base():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = 'NONE'
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.view_settings.exposure = -0.75
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = lin((0xDC, 0xD0, 0xBC))
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    bpy.context.object.data.materials.append(simple_mat('desk', DESK, 0.75))
    def area(loc, energy, size, look=(0, 0, 0)):
        bpy.ops.object.light_add(type='AREA', location=loc)
        l = bpy.context.object; l.data.energy = energy; l.data.size = size
        d = Vector(look) - Vector(loc); l.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    area((-30, -25, 60), 90000, 45)
    area((40, 10, 35), 22000, 30)
    area((0, 60, 20), 9000, 40)
    return sc


def camera(loc, look, lens=50, res=(1200, 900)):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object; c.data.lens = lens
    c.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc = bpy.context.scene; sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = res
    c.data.dof.use_dof = False
    return c


def bar(variant, at=(0, 0, 0), curved=True, rotz=0.0, alpha=1.0, name='bar'):
    global ZC
    ZC = (under(L / 2 - CAP) if curved else 0.0) + H / 2
    ob = make_bar(name, curved)
    main, cap, logo = {'green': (GREEN, PAPER, 'logo-white.png'), 'sage': (SAGE, GREEN, 'logo-green.png')}[variant]
    ob.data.materials.append(bar_material(main, cap, logo, alpha))
    ob.location = at; ob.rotation_euler.z = rotz
    return ob


def pencil(loc, rotz, length=17, color=GREEN):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.38, depth=length, location=loc, rotation=(0, math.pi / 2, rotz))
    p = bpy.context.object; p.data.materials.append(simple_mat('pencil', color, 0.5))
    bpy.ops.object.shade_flat()
    tipx = loc[0] + math.cos(rotz) * (length / 2 + 0.9); tipy = loc[1] + math.sin(rotz) * (length / 2 + 0.9)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.38, depth=1.8, location=(tipx, tipy, loc[2]), rotation=(0, math.pi / 2, rotz))
    bpy.context.object.data.materials.append(simple_mat('wood', (0xE2, 0xC9, 0x9E), 0.7))


def notebook(loc, rotz):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(loc[0], loc[1], 0.9))
    n = bpy.context.object; n.scale = (15, 21, 1.8); n.rotation_euler.z = rotz
    n.data.materials.append(simple_mat('nb', (0xC6, 0xD3, 0xBC), 0.7))


sc = scene_base()
s = SHOT
if s in ('main-green', 'main-sage'):
    make_book()
    bar(s.split('-')[1], (0, BAR_Y, 0))
    camera((17, -34, 33), (0.5, 1.6, 1.0), lens=55)
elif s == 'curve':
    make_book()
    bar('green', (0, BAR_Y, 0))
    camera((0, -44, 7.5), (0, BAR_Y, 1.5), lens=62, res=(1200, 900))
elif s == 'joint':
    make_book()
    bar('green', (0, BAR_Y, 0))
    camera((15.5, -5.0, 9.0), (7.4, BAR_Y, 1.6), lens=70)
elif s == 'end':
    make_book()
    bar('green', (0, BAR_Y, 0))
    camera((-19.5, BAR_Y - 11.5, 3.0), (-8.0, BAR_Y, 1.8), lens=50)
elif s == 'colors':
    zmin = -under(0)
    bar('green', (0, -2.6, zmin), rotz=math.radians(4))
    bar('sage', (1.2, 3.8, zmin), rotz=math.radians(4))
    camera((6, -40, 22), (0.6, 0.6, 0.6), lens=52, res=(1600, 800))
elif s == 'use':
    make_book()
    bar('green', (0, BAR_Y, 0))
    notebook((27, -6, 0), math.radians(-8))
    pencil((24, -16, 2.2), math.radians(-30), 15)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=4, depth=10, location=(30, 15, 5))
    cup = bpy.context.object; cup.data.materials.append(simple_mat('cup', PAPER, 0.6))
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=4.02, depth=4, location=(30, 15, 2))
    bpy.context.object.data.materials.append(simple_mat('cupg', GREEN, 0.6))
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=3.3, depth=0.05, location=(30, 15, 10.01))
    bpy.context.object.data.materials.append(simple_mat('cupin', (0x9A, 0x93, 0x86), 0.8))
    for (px, py, tilt, c) in ((29.0, 15.8, -12, (0x8D, 0xA3, 0x7F)), (31.0, 14.6, 10, GREEN)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.38, depth=12, location=(px, py, 9.8), rotation=(math.radians(tilt * 0.4), math.radians(tilt), 0))
        bpy.context.object.data.materials.append(simple_mat('pc', c, 0.5)); bpy.ops.object.shade_flat()
    camera((8, -60, 40), (9, 1, 1), lens=40, res=(1600, 800))
elif s == 'inside':
    ob = bar('green', (0, 0, -under(0)), alpha=0.38)
    for sx in (-1, 1):
        xc = sx * (L / 2 - 3.0)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.45, depth=4.0, location=(xc, 0, under(xc) - under(0) + H * 0.45), rotation=(0, math.radians(90) + sx * math.atan(0.05), 0))
        bpy.context.object.data.materials.append(simple_mat('steel', (0xB8, 0xBC, 0xBF), 0.32, metal=1.0))
    camera((2, -30, 8), (0, 0, 1.0), lens=56, res=(1200, 900))

if SAMPLES <= 16: sc.render.resolution_percentage = 50
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('done', OUT)
