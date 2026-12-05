"""Build the whole Pigeons short as one Blender scene from timeline/timeline.json.

Run:  /home/user/venv_bpy/bin/python scenes/build_scene.py            (writes scenes/pigeons.blend)

Everything that moves is derived from the film time t = (frame - 1) / fps, so any
frame can be re-rendered on its own.  Characters are flat cards (drawn heads, hands,
GPT-Image costumes) that always turn to face the camera, lit by the scene lights so
they take shadows, depth of field and motion blur like the 3D sets around them.
"""
import json
import math
import os
import random
import sys

import bpy
from bpy_extras import anim_utils
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TL = json.load(open(os.path.join(ROOT, 'timeline', 'timeline.json')))
FPS = TL['fps']
NF = TL['frames']
DRAWN = os.path.join(ROOT, 'assets', 'drawn')
GEN = os.path.join(ROOT, 'assets', 'generated')


def fr(t):
    return t * FPS + 1.0


def tt(f):
    return (f - 1.0) / FPS


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def clamp(x, a, b):
    return max(a, min(b, x))


def state_at(track, t):
    """track = [[time, {..}], ...]; returns (merged state, start time of current entry, next time)."""
    st, t0, t1 = {}, 0.0, 1e9
    for i, (ti, s) in enumerate(track):
        if ti <= t + 1e-9:
            st = dict(st)
            st.update(s)
            t0 = ti
            t1 = track[i + 1][0] if i + 1 < len(track) else 1e9
    return st, t0, t1


# ---------------------------------------------------------------- reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Pigeons'
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, NF
COL = scene.collection


def link(o, coll=None):
    (coll or COL).objects.link(o)
    return o


def new_coll(name):
    c = bpy.data.collections.new(name)
    COL.children.link(c)
    return c


C_LAB = new_coll('Lab')
C_BOX = new_coll('SkinnerBox')
C_CHAR = new_coll('Characters')
C_BOWL = new_coll('BowlingAlley')
C_LIGHT = new_coll('Lights')

# ---------------------------------------------------------------- materials
_mats = {}


def principled(mat):
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    return nt, bsdf


def mat_color(name, rgb, rough=0.6, metal=0.0, emit=0.0, alpha=1.0, spec=0.5, coat=0.0):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    nt, b = principled(m)
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*rgb, 1)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    m.diffuse_color = (*rgb, 1)
    _mats[name] = m
    return m


def mat_image(path, emit=0.22, rough=0.95):
    key = 'IMG:' + path
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(os.path.splitext(os.path.basename(path))[0])
    nt, b = principled(m)
    img = bpy.data.images.load(path, check_existing=True)
    img.alpha_mode = 'STRAIGHT'
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Cubic'
    tex.extension = 'CLIP'
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], b.inputs['Alpha'])
    nt.links.new(tex.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = emit
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.0
    _mats[key] = m
    return m


def mat_planks(name, c1, c2, scale=(1, 1, 1), rough=0.5, coat=0.0, mortar=0.004):
    m = bpy.data.materials.new(name)
    nt, b = principled(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Color1'].default_value = (*c1, 1)
    br.inputs['Color2'].default_value = (*c2, 1)
    br.inputs['Mortar'].default_value = (c2[0] * 0.5, c2[1] * 0.5, c2[2] * 0.5, 1)
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = mortar
    br.inputs['Brick Width'].default_value = 1.6
    br.inputs['Row Height'].default_value = 0.18
    br.offset = 0.37
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if coat:
        b.inputs['Coat Weight'].default_value = coat
    return m


# ---------------------------------------------------------------- geometry helpers
def box(name, size, loc, mat, coll=None, bevel=0.0, rot=(0, 0, 0)):
    sx, sy, sz = size
    v = [(x * sx / 2, y * sy / 2, z * sz / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), coll)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL')
        md.width = bevel
        md.segments = 2
    return o


def cylinder(name, r, h, loc, mat, coll=None, n=32, rot=(0, 0, 0), r2=None, cap=True):
    r2 = r if r2 is None else r2
    v, f = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        v.append((r * math.cos(a), r * math.sin(a), -h / 2))
        v.append((r2 * math.cos(a), r2 * math.sin(a), h / 2))
    for i in range(n):
        j = (i + 1) % n
        f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    if cap:
        f.append(tuple(2 * i for i in range(n))[::-1])
        f.append(tuple(2 * i + 1 for i in range(n)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
    me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), coll)
    o.location = loc
    o.rotation_euler = rot
    return o


def lathe(name, profile, loc, mat, coll=None, n=24):
    """profile: list of (radius, z) from bottom to top."""
    v, f = [], []
    m = len(profile)
    for i in range(n):
        a = 2 * math.pi * i / n
        for r, z in profile:
            v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n):
        j = (i + 1) % n
        for k in range(m - 1):
            f.append((i * m + k, j * m + k, j * m + k + 1, i * m + k + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), coll)
    o.location = loc
    return o


def sphere(name, r, loc, mat, coll=None, seg=24):
    v, f = [], []
    rings = seg // 2
    for i in range(rings + 1):
        th = math.pi * i / rings
        for j in range(seg):
            ph = 2 * math.pi * j / seg
            v.append((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th)))
    for i in range(rings):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            f.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), coll)
    o.location = loc
    return o


def plane_xz(name, w, h, mat, coll=None, origin='bottom', parent=None, loc=(0, 0, 0)):
    """A card in the XZ plane, facing -Y (towards a camera that looks along +Y)."""
    z0 = 0.0 if origin == 'bottom' else -h / 2
    v = [(-w / 2, 0, z0), (w / 2, 0, z0), (w / 2, 0, z0 + h), (-w / 2, 0, z0 + h)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UVMap')
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me), coll)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), coll=None, parent=None, size=0.1):
    o = link(bpy.data.objects.new(name, None), coll)
    o.empty_display_size = size
    o.location = loc
    if parent:
        o.parent = parent
    return o


# ---------------------------------------------------------------- baking
class Baker:
    """Collects one value per frame per (object, data_path, index) and writes F-curves."""

    def __init__(self):
        self.tracks = {}

    def set(self, idb, path, idx, f, val, step=False):
        if not isinstance(idb, bpy.types.ID):        # e.g. a node socket: animate via its node tree
            path = idb.path_from_id(path)
            idb = idb.id_data
        k = (idb.as_pointer(), path, idx)          # names repeat (every material's tree is 'Shader Nodetree')
        tr = self.tracks.setdefault(k, {'id': idb, 'vals': {}, 'step': step})
        tr['vals'][f] = val

    def write(self):
        for (_ptr, path, idx), tr in self.tracks.items():
            idb = tr['id']
            frames = sorted(tr['vals'])
            vals = [tr['vals'][f] for f in frames]
            if tr['step']:
                keep = [0] + [i for i in range(1, len(vals)) if vals[i] != vals[i - 1]]
                frames = [frames[i] for i in keep]
                vals = [vals[i] for i in keep]
            elif len(set(round(v, 6) for v in vals)) == 1:
                # constant: one key is enough, set the property directly too
                frames, vals = frames[:1], vals[:1]
            ad = idb.animation_data or idb.animation_data_create()
            if ad.action is None:
                nm = idb.id_data.name if getattr(idb, 'is_embedded_data', False) else idb.name
                ad.action = bpy.data.actions.new(nm + '_Action')
            act = ad.action
            fc = act.fcurve_ensure_for_datablock(idb, path, index=idx)
            fc.keyframe_points.add(len(frames))
            co = []
            for f, v in zip(frames, vals):
                co += [f, float(v)]
            fc.keyframe_points.foreach_set('co', co)
            ip = 0 if tr['step'] else 1  # CONSTANT / LINEAR enum values
            fc.keyframe_points.foreach_set('interpolation', [ip] * len(frames))
            fc.update()


BK = Baker()
FRAMES = list(range(1, NF + 1))


def bake_vec(o, path, fn, step=False, idxs=(0, 1, 2)):
    for f in FRAMES:
        v = fn(tt(f))
        for i in idxs:
            BK.set(o, path, i, f, v[i], step)


def bake_scalar(idb, path, fn, step=False, idx=0):
    for f in FRAMES:
        BK.set(idb, path, idx, f, fn(tt(f)), step)


def bake_visible(o, fn):
    """fn(t) -> bool visible; keyed as hide_render / hide_viewport steps."""
    for f in FRAMES:
        hv = 0.0 if fn(tt(f)) else 1.0
        BK.set(o, 'hide_render', 0, f, hv, True)
        BK.set(o, 'hide_viewport', 0, f, hv, True)


# ---------------------------------------------------------------- camera
cam_data = bpy.data.cameras.new('Camera')
cam_data.sensor_fit = 'VERTICAL'
cam_data.sensor_height = 36.0
cam_data.sensor_width = 36.0
cam_data.clip_start = 0.02
cam_data.clip_end = 200
CAM = link(bpy.data.objects.new('Camera', cam_data))
scene.camera = CAM
TGT = empty('CameraTarget', size=0.05)
con = CAM.constraints.new('TRACK_TO')
con.target = TGT
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'
cam_data.dof.use_dof = True
cam_data.dof.focus_object = TGT
cam_data.dof.aperture_fstop = 3.5


def build_camera():
    keys = TL['camera']
    # place keys; around hard cuts put the jump exactly on a half frame so that motion
    # blur of the frame before and after each samples only its own shot.
    placed = []
    for i, k in enumerate(keys):
        f = fr(k['t'])
        placed.append([f, k])
    for i, (f, k) in enumerate(placed):
        if k['interp'] == 'CONSTANT' and i + 1 < len(placed):
            # CONSTANT holds this key until the next one; the jump happens at the next key
            if placed[i + 1][0] - f < 1.5:      # whip: the cut follows straight after this key
                n = math.floor(f)
                placed[i][0] = n + 0.45
                placed[i + 1][0] = n + 0.5
            else:                               # a held shot: cut on a half frame at the next key
                placed[i + 1][0] = math.floor(placed[i + 1][0]) + 0.5
    for f, k in placed:
        CAM.location = k['loc']
        TGT.location = k['tgt']
        cam_data.lens = k['lens']
        CAM.keyframe_insert('location', frame=f)
        TGT.keyframe_insert('location', frame=f)
        cam_data.keyframe_insert('lens', frame=f)
    for idb in (CAM, TGT, cam_data):
        act = idb.animation_data.action
        cb = anim_utils.action_get_channelbag_for_slot(act, idb.animation_data.action_slot)
        for fc in cb.fcurves:
            pts = fc.keyframe_points
            for i, p in enumerate(pts):
                k = placed[i][1]
                p.handle_left_type = p.handle_right_type = 'AUTO_CLAMPED'
                if k['interp'] == 'CONSTANT':
                    p.interpolation = 'CONSTANT'
                elif i + 1 < len(placed) and placed[i + 1][1]['interp'] == 'CONSTANT' and \
                        placed[i + 1][1]['t'] - k['t'] < 0.8:
                    p.interpolation = 'CUBIC'       # whip into a cut: accelerate
                    p.easing = 'EASE_IN'
                elif i > 0 and placed[i - 1][1]['interp'] == 'CONSTANT' and \
                        k['t'] - placed[i - 1][1]['t'] < 0.2 and i + 1 < len(placed) and \
                        placed[i + 1][1]['t'] - k['t'] < 1.0:
                    p.interpolation = 'CUBIC'       # whip out of a cut: decelerate
                    p.easing = 'EASE_OUT'
                else:
                    p.interpolation = 'BEZIER'
            fc.update()


build_camera()

# ---------------------------------------------------------------- world and lab
world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (0.10, 0.11, 0.12, 1)
bg.inputs['Strength'].default_value = 0.6

M_WALL = mat_color('wall_cream', (0.78, 0.72, 0.58), 0.85)
M_WAIN = mat_color('wainscot_green', (0.20, 0.33, 0.28), 0.6)
M_FLOOR = mat_planks('floor_oak', (0.42, 0.26, 0.14), (0.33, 0.20, 0.10), (3, 3, 3), 0.45)
M_WOOD = mat_color('bench_wood', (0.36, 0.22, 0.12), 0.5)
M_DARKWOOD = mat_color('dark_wood', (0.20, 0.12, 0.07), 0.55)
M_METAL = mat_color('steel', (0.55, 0.56, 0.58), 0.35, 0.9)
M_BRASS = mat_color('brass', (0.80, 0.60, 0.28), 0.3, 1.0)
M_BOXPAINT = mat_color('box_paint', (0.30, 0.38, 0.40), 0.55)
M_BOXIN = mat_color('box_inside', (0.30, 0.36, 0.35), 0.8)
M_GLASS = mat_color('glass', (0.85, 0.92, 0.95), 0.05, alpha=0.035, spec=0.25)
M_BLACK = mat_color('black', (0.03, 0.03, 0.03), 0.6)
M_CEIL = mat_color('ceiling', (0.75, 0.73, 0.68), 0.9)
M_BOARD = mat_color('chalkboard', (0.10, 0.16, 0.13), 0.85)
M_GRAIN = mat_color('grain', (0.86, 0.68, 0.32), 0.7)
M_CLOCKCASE = mat_color('clock_case', (0.13, 0.30, 0.24), 0.35, coat=0.6)
M_RED = mat_color('red_paint', (0.65, 0.10, 0.08), 0.4)
M_STICK = mat_color('stick_ink', (0.08, 0.07, 0.07), 0.8, emit=0.0)

X0, X1, Y1, H = -3.0, 3.6, 3.25, 3.2
box('floor', (X1 - X0, 6.5, 0.05), ((X0 + X1) / 2, 0.0, -0.025), M_FLOOR, C_LAB)
box('ceiling', (X1 - X0, 6.5, 0.05), ((X0 + X1) / 2, 0.0, H + 0.025), M_CEIL, C_LAB)
box('wall_back', (X1 - X0, 0.1, H), ((X0 + X1) / 2, Y1 + 0.05, H / 2), M_WALL, C_LAB)
box('wainscot_back', (X1 - X0, 0.02, 0.9), ((X0 + X1) / 2, Y1 - 0.01, 0.45), M_WAIN, C_LAB)
box('wall_right', (0.1, 6.5, H), (X1 + 0.05, 0.0, H / 2), M_WALL, C_LAB)
box('wainscot_right', (0.02, 6.5, 0.9), (X1 - 0.01, 0.0, 0.45), M_WAIN, C_LAB)
# left wall with a window opening (y 0.4..2.0, z 1.0..2.4)
WY0, WY1, WZ0, WZ1 = 0.4, 2.0, 1.0, 2.4
box('wall_left_a', (0.1, WY0 + 3.25, H), (X0 - 0.05, (-3.25 + WY0) / 2, H / 2), M_WALL, C_LAB)
box('wall_left_b', (0.1, Y1 - WY1, H), (X0 - 0.05, (WY1 + Y1) / 2, H / 2), M_WALL, C_LAB)
box('wall_left_c', (0.1, WY1 - WY0, WZ0), (X0 - 0.05, (WY0 + WY1) / 2, WZ0 / 2), M_WALL, C_LAB)
box('wall_left_d', (0.1, WY1 - WY0, H - WZ1), (X0 - 0.05, (WY0 + WY1) / 2, (WZ1 + H) / 2), M_WALL, C_LAB)
box('wainscot_left', (0.02, 6.5, 0.9), (X0 + 0.01, 0.0, 0.45), M_WAIN, C_LAB)
for z in (WZ0, (WZ0 + WZ1) / 2, WZ1):
    box('window_bar_h', (0.06, WY1 - WY0, 0.04), (X0, (WY0 + WY1) / 2, z), M_WOOD, C_LAB)
for y in (WY0, (WY0 + WY1) / 2, WY1):
    box('window_bar_v', (0.06, 0.04, WZ1 - WZ0), (X0, y, (WZ0 + WZ1) / 2), M_WOOD, C_LAB)
# skirting
box('skirting', (X1 - X0, 0.03, 0.12), ((X0 + X1) / 2, Y1 - 0.015, 0.06), M_DARKWOOD, C_LAB)

# workbench for the box (top at z 0.90)
BX0, BX1, BYC = -0.15, 1.55, 1.60
box('bench_top', (BX1 - BX0, 0.75, 0.05), ((BX0 + BX1) / 2, BYC, 0.875), M_WOOD, C_LAB, bevel=0.008)
for x in (BX0 + 0.06, BX1 - 0.06):
    for y in (BYC - 0.32, BYC + 0.32):
        box('bench_leg', (0.06, 0.06, 0.85), (x, y, 0.425), M_WOOD, C_LAB)
box('bench_shelf', (BX1 - BX0 - 0.1, 0.65, 0.03), ((BX0 + BX1) / 2, BYC, 0.22), M_WOOD, C_LAB)
# some lab clutter on the bench
cylinder('beaker', 0.04, 0.12, (1.30, 1.55, 0.96), M_GLASS, C_LAB)
box('notebook', (0.22, 0.30, 0.03), (1.22, 1.85, 0.915), mat_color('book_red', (0.45, 0.12, 0.10), 0.6), C_LAB,
    rot=(0, 0, 0.3))
box('notebook2', (0.20, 0.28, 0.025), (1.24, 1.84, 0.94), mat_color('book_blue', (0.12, 0.20, 0.40), 0.6), C_LAB,
    rot=(0, 0, 0.1))
lathe('lamp_base', [(0.08, 0), (0.08, 0.02), (0.015, 0.03), (0.015, 0.40)], (-0.05, 1.85, 0.90), M_BRASS, C_LAB)
lathe('lamp_shade', [(0.0, 0.0), (0.02, 0.0), (0.09, -0.10), (0.095, -0.11)], (-0.05, 1.85, 1.38), M_CLOCKCASE,
      C_LAB)

# wall shelf with bottles and a pipe run under the ceiling, so the wide shots have some life up top
box('wall_shelf', (0.9, 0.22, 0.03), (1.55, Y1 - 0.11, 1.80), M_DARKWOOD, C_LAB)
for k, (col, h) in enumerate([((0.25, 0.45, 0.30), 0.22), ((0.55, 0.30, 0.12), 0.16), ((0.30, 0.35, 0.55), 0.26),
                              ((0.70, 0.62, 0.45), 0.14), ((0.25, 0.45, 0.30), 0.18)]):
    m = mat_color(f'bottle_{k}', col, 0.15, spec=0.7)
    lathe(f'bottle_{k}', [(0.0, 0.0), (0.045, 0.0), (0.045, h * 0.7), (0.016, h * 0.85), (0.016, h), (0.0, h)],
          (1.20 + k * 0.17, Y1 - 0.11, 1.815), m, C_LAB, n=20)
for k, z in enumerate((2.95, 3.05)):
    cylinder(f'pipe_{k}', 0.035, X1 - X0, ((X0 + X1) / 2, Y1 - 0.12 - 0.1 * k, z), M_METAL, C_LAB, n=16,
             rot=(0, math.pi / 2, 0))
box('poster_frame', (0.46, 0.02, 0.62), (2.55, Y1 - 0.01, 2.40), M_DARKWOOD, C_LAB)
box('poster', (0.40, 0.01, 0.56), (2.55, Y1 - 0.02, 2.40), mat_color('poster_paper', (0.86, 0.80, 0.64), 0.9), C_LAB)
plane_xz('poster_bird', 0.36, 0.36, mat_image(os.path.join(DRAWN, 'pigeon_stand_neutral.png'), 0.1), C_LAB,
         origin='center', loc=(2.55, Y1 - 0.026, 2.42))

# ---------------------------------------------------------------- the Skinner box (main)
BOXC = Vector(TL['places']['box_in'])        # pigeon floor spot
BW, BD = 0.62, 0.50
BXc, BY0, BY1 = BOXC.x, 1.35, 1.85
BZ0, BZ1 = 0.90, 1.50
FLOOR_Z = BZ0 + 0.05
box('box_base', (BW + 0.04, BD + 0.04, 0.05), (BXc, (BY0 + BY1) / 2, BZ0 + 0.025), M_BOXPAINT, C_BOX, bevel=0.005)
box('box_floor_in', (BW - 0.02, BD - 0.02, 0.004), (BXc, (BY0 + BY1) / 2, FLOOR_Z + 0.002), M_BOXIN, C_BOX)
box('box_back', (BW + 0.04, 0.03, BZ1 - BZ0), (BXc, BY1 + 0.015, (BZ0 + BZ1) / 2), M_BOXPAINT, C_BOX)
box('box_back_in', (BW - 0.02, 0.004, BZ1 - FLOOR_Z), (BXc, BY1 - 0.002, (FLOOR_Z + BZ1) / 2), M_BOXIN, C_BOX)
for sx in (-1, 1):
    box('box_side', (0.03, BD + 0.04, BZ1 - BZ0), (BXc + sx * (BW / 2 + 0.015), (BY0 + BY1) / 2, (BZ0 + BZ1) / 2),
        M_BOXPAINT, C_BOX)
box('box_roof', (BW + 0.06, BD + 0.06, 0.035), (BXc, (BY0 + BY1) / 2, BZ1 + 0.0175), M_BOXPAINT, C_BOX, bevel=0.006)
box('box_glass', (BW, 0.006, BZ1 - FLOOR_Z), (BXc, BY0, (FLOOR_Z + BZ1) / 2), M_GLASS, C_BOX)
for z in (FLOOR_Z, BZ1 - 0.01):
    box('box_glass_rail', (BW + 0.04, 0.025, 0.02), (BXc, BY0 - 0.005, z), M_BOXPAINT, C_BOX)
for sx in (-1, 1):
    box('box_glass_post', (0.025, 0.025, BZ1 - BZ0), (BXc + sx * (BW / 2 + 0.005), BY0 - 0.005, (BZ0 + BZ1) / 2),
        M_BOXPAINT, C_BOX)
# small brass plate
box('box_plate', (0.12, 0.004, 0.025), (BXc, BY0 - 0.02, BZ0 + 0.025), M_BRASS, C_BOX)
# feeder: hopper on the roof, chute down the right inner wall, tray on the floor
HX = BXc + 0.21
lathe('hopper', [(0.02, 0.0), (0.025, 0.0), (0.075, 0.12), (0.08, 0.13)], (HX, 1.70, BZ1 + 0.035), M_METAL, C_BOX)
cylinder('chute', 0.018, BZ1 - FLOOR_Z - 0.10, (HX, 1.70, (BZ1 + FLOOR_Z + 0.10) / 2), M_METAL, C_BOX, n=16)
TRAY = Vector((HX - 0.03, 1.60, FLOOR_Z))
box('tray', (0.12, 0.10, 0.025), (TRAY.x, TRAY.y, FLOOR_Z + 0.0125), M_METAL, C_BOX, bevel=0.003)
# feeder lamp (lights at each feed)
M_LAMP = bpy.data.materials.new('feeder_lamp')
_, lb = principled(M_LAMP)
lb.inputs['Base Color'].default_value = (1.0, 0.85, 0.5, 1)
lb.inputs['Emission Color'].default_value = (1.0, 0.8, 0.45, 1)
lb.inputs['Emission Strength'].default_value = 0.0
sphere('feeder_bulb', 0.018, (HX, BY0 + 0.05, BZ1 - 0.04), M_LAMP, C_BOX, seg=16)

# feeder timer on the roof: housing + 15 s dial facing the camera
TIM = Vector(TL['places']['timer'])
DIAL_R = 0.12
cylinder('timer_housing', DIAL_R + 0.018, 0.06, (TIM.x, TIM.y + 0.035, TIM.z), M_CLOCKCASE, C_BOX,
         rot=(math.pi / 2, 0, 0), n=48)
lathe('timer_bezel', [(DIAL_R + 0.012, 0), (DIAL_R + 0.02, 0.006), (DIAL_R + 0.016, 0.014), (DIAL_R + 0.004, 0.016)],
      (0, 0, 0), M_BRASS, C_BOX, n=48)
bpy.data.objects['timer_bezel'].location = (TIM.x, TIM.y + 0.004, TIM.z)
bpy.data.objects['timer_bezel'].rotation_euler = (math.pi / 2, 0, 0)
box('timer_stand', (0.05, 0.05, TIM.z - DIAL_R - BZ1), (TIM.x, TIM.y + 0.04, (BZ1 + TIM.z - DIAL_R) / 2 + 0.01),
    M_CLOCKCASE, C_BOX)
plane_xz('timer_dial', 2 * DIAL_R * 1024 / 988, 2 * DIAL_R * 1024 / 988, mat_image(os.path.join(DRAWN, 'timer_dial.png'), 0.3),
         C_BOX, origin='center', loc=(TIM.x, TIM.y, TIM.z))
TIMER_PIVOT = empty('timer_pivot', (TIM.x, TIM.y - 0.004, TIM.z), C_BOX)
hs = 2 * DIAL_R * 1024 / 988 / 1024
plane_xz('timer_hand', 64 * hs, 512 * hs, mat_image(os.path.join(DRAWN, 'timer_hand.png'), 0.3), C_BOX,
         origin='center', parent=TIMER_PIVOT)
FEEDS = TL['feeds']
FEED_PERIOD = FEEDS[1] - FEEDS[0]


def timer_angle(t):
    ph = ((t - FEEDS[0]) / FEED_PERIOD) % 1.0
    return ph * 2 * math.pi        # rotation about +Y turns the hand clockwise as seen from -Y


bake_vec(TIMER_PIVOT, 'rotation_euler', lambda t: (0, timer_angle(t), 0), idxs=(1,))

# feeder light pulse + bulb
box_light = bpy.data.lights.new('box_fill', 'AREA')
box_light.size = 0.4
box_light.energy = 2.2
box_light.color = (0.95, 0.97, 1.0)
bl = link(bpy.data.objects.new('box_fill', box_light), C_LIGHT)
bl.location = (BXc, 1.60, BZ1 - 0.01)
feed_light = bpy.data.lights.new('feed_pulse', 'POINT')
feed_light.shadow_soft_size = 0.02
feed_light.color = (1.0, 0.78, 0.42)
fl = link(bpy.data.objects.new('feed_pulse', feed_light), C_LIGHT)
fl.location = (HX - 0.05, BY0 + 0.08, BZ1 - 0.06)


def feed_pulse(t):
    v = 0.0
    for fd in FEEDS:
        d = t - fd
        if -0.05 <= d <= 1.6:
            v = max(v, smooth((d + 0.05) / 0.08) * (1 - smooth((d - 0.6) / 1.0)))
    return v


bake_scalar(feed_light, 'energy', lambda t: 2.5 * feed_pulse(t))
bake_scalar(M_LAMP.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'], 'default_value',
            lambda t: 25 * feed_pulse(t))

# grain: a little burst per feed that falls down the chute exit into the tray
rng = random.Random(7)
P_MAIN = TL['pigeon_main']


def grain_end(fd):
    """grain disappears at the end of the first peck that starts after the feed, else 8 s later."""
    for i, (ti, s) in enumerate(P_MAIN):
        if ti >= fd and s.get('act') == 'peck' and ti - fd < 9:
            return P_MAIN[i + 1][0] if i + 1 < len(P_MAIN) else ti + 3
    return fd + 8.0


for k, fd in enumerate(FEEDS):
    te = grain_end(fd)
    for g in range(9):
        o = sphere(f'grain_{k}_{g}', 0.007 + rng.random() * 0.003, (0, 0, 0), M_GRAIN, C_BOX, seg=8)
        o.scale = (1.0, 1.0, 0.7)
        dx, dy = rng.uniform(-0.04, 0.04), rng.uniform(-0.03, 0.03)
        delay = 0.15 + g * 0.035
        start = Vector((HX, 1.70, FLOOR_Z + 0.10))
        end = Vector((TRAY.x + dx, TRAY.y + dy, FLOOR_Z + 0.03))

        def gl(t, start=start, end=end, fd=fd, delay=delay):
            u = clamp((t - fd - delay) / 0.22, 0, 1)
            p = start.lerp(end, u)
            p.z = start.z + (end.z - start.z) * u * u + 0.03 * math.sin(math.pi * u) * (1 - u)
            return p

        bake_vec(o, 'location', gl)
        bake_visible(o, lambda t, fd=fd, delay=delay, te=te, g=g: fd + delay <= t < te - g * 0.15)

# ---------------------------------------------------------------- wall clock (the second clock)
WC = Vector((BXc, Y1 - 0.06, 2.28))
WC_R = 0.22
cylinder('wallclock_case', WC_R + 0.035, 0.07, (WC.x, WC.y + 0.01, WC.z), M_CLOCKCASE, C_LAB, rot=(math.pi / 2, 0, 0),
         n=64)
lathe('wallclock_bezel', [(WC_R + 0.03, 0), (WC_R + 0.036, 0.01), (WC_R + 0.02, 0.025), (WC_R + 0.004, 0.028)],
      (WC.x, WC.y - 0.024, WC.z), M_BRASS, C_LAB, n=64).rotation_euler = (math.pi / 2, 0, 0)
plane_xz('wallclock_dial', 2 * WC_R, 2 * WC_R, mat_image(os.path.join(DRAWN, 'wall_dial.png'), 0.25), C_LAB,
         origin='center', loc=(WC.x, WC.y - 0.027, WC.z))
ws = 2 * WC_R / 1024
CLOCK0 = 10 * 3600 + 8 * 60 + 12            # 10:08:12 at t = 0
for i, (nm, rate, dy) in enumerate([('hour', 1 / 43200, 0.002), ('minute', 1 / 3600, 0.004), ('second', 1 / 60, 0.006)]):
    piv = empty(f'wallclock_{nm}_pivot', (WC.x, WC.y - 0.027 - dy, WC.z), C_LAB)
    plane_xz(f'wallclock_{nm}', 64 * ws, 512 * ws, mat_image(os.path.join(DRAWN, f'clock_{nm}.png'), 0.3), C_LAB,
             origin='center', parent=piv)
    if nm == 'second':
        def ang(t):
            s = CLOCK0 + t
            whole = math.floor(s)
            frac = s - whole
            tick = whole + smooth(frac / 0.12)        # quick tick, then rest
            return (0, 2 * math.pi * (tick % 60) / 60, 0)
    else:
        def ang(t, rate=rate):
            return (0, 2 * math.pi * ((CLOCK0 + t) * rate % 1.0), 0)
    bake_vec(piv, 'rotation_euler', ang, idxs=(1,))

# ---------------------------------------------------------------- chalkboard
BRD = Vector(TL['places']['board'])
BRD_W = 1.60
BRD_H = BRD_W * 1332 / 2048
box('board_frame', (BRD_W + 0.08, 0.04, BRD_H + 0.08), (BRD.x, Y1 - 0.02, BRD.z), M_WOOD, C_LAB)
box('board_slate', (BRD_W, 0.01, BRD_H), (BRD.x, Y1 - 0.045, BRD.z), M_BOARD, C_LAB)
box('board_ledge', (BRD_W + 0.08, 0.07, 0.025), (BRD.x, Y1 - 0.07, BRD.z - BRD_H / 2 - 0.04), M_WOOD, C_LAB)
cylinder('chalk_stick', 0.006, 0.06, (BRD.x + 0.4, Y1 - 0.08, BRD.z - BRD_H / 2 - 0.022), mat_color('chalk', (0.95, 0.95, 0.9), 0.9),
         C_LAB, rot=(0, math.pi / 2, 0.2), n=8)
box('eraser', (0.12, 0.05, 0.03), (BRD.x - 0.45, Y1 - 0.075, BRD.z - BRD_H / 2 - 0.015), M_DARKWOOD, C_LAB)
SLATE = Vector((BXc - 0.74, Y1 - 0.03, 2.10))
SLATE_W = 0.70
box('year_slate_frame', (SLATE_W + 0.05, 0.03, SLATE_W * 1332 / 2048 + 0.05), (SLATE.x, SLATE.y + 0.01, SLATE.z), M_WOOD, C_LAB)
box('year_slate', (SLATE_W, 0.01, SLATE_W * 1332 / 2048), (SLATE.x, SLATE.y - 0.01, SLATE.z), M_BOARD, C_LAB)
for i, (nm, spans) in enumerate(TL['chalk'].items()):
    m = mat_image(os.path.join(DRAWN, f'chalk_{nm}.png'), 0.35)
    # each layer gets its own material copy so its alpha can fade independently
    m = m.copy()
    m.name = f'chalk_{nm}_fade'
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    nt.links.new(tex.outputs['Alpha'], mul.inputs[0])
    nt.links.new(mul.outputs[0], b.inputs['Alpha'])
    if nm == 'year':
        o = plane_xz('chalk_year', SLATE_W, SLATE_W * 1332 / 2048, m, C_LAB, origin='center',
                     loc=(SLATE.x, SLATE.y - 0.016, SLATE.z))
    else:
        o = plane_xz(f'chalk_{nm}', BRD_W, BRD_H, m, C_LAB, origin='center',
                     loc=(BRD.x, Y1 - 0.051 - 0.0004 * i, BRD.z))

    def fade(t, spans=spans):
        v = 0.0
        for a, b2 in spans:
            v = max(v, smooth((t - a) / 0.45) * (1 - smooth((t - b2) / 0.3)))
        return v

    bake_scalar(mul.inputs[1], 'default_value', fade)
    bake_visible(o, lambda t, fade=fade: fade(t) > 0.001)

# ---------------------------------------------------------------- shelf of eight boxes
SH = Vector(TL['places']['shelf'])
SB_W, SB_D, SB_H = 0.32, 0.30, 0.30
COLS = [SH.x - 0.525, SH.x - 0.175, SH.x + 0.175, SH.x + 0.525]
ROWS = [1.40, 0.95]           # floor heights: top row first (matches ritual order 0..3 top, 4..7 bottom)
SHY = SH.y
box('shelf_side_l', (0.04, 0.42, 1.85), (SH.x - 0.75, SHY, 0.925), M_DARKWOOD, C_LAB)
box('shelf_side_r', (0.04, 0.42, 1.85), (SH.x + 0.75, SHY, 0.925), M_DARKWOOD, C_LAB)
for z in (0.40, ROWS[1] - 0.03, ROWS[0] - 0.03, 1.83):
    box('shelf_board', (1.50, 0.42, 0.03), (SH.x, SHY, z), M_DARKWOOD, C_LAB)
box('shelf_back', (1.50, 0.02, 1.85), (SH.x, SHY + 0.20, 0.925), M_DARKWOOD, C_LAB)
SHELF_SLOTS = []
for r, zf in enumerate(ROWS):
    for c, xc in enumerate(COLS):
        y0, y1 = SHY - SB_D / 2, SHY + SB_D / 2
        box(f'sbox_floor_{r}{c}', (SB_W, SB_D, 0.015), (xc, SHY, zf - 0.0075), M_BOXIN, C_LAB)
        box(f'sbox_back_{r}{c}', (SB_W, 0.01, SB_H), (xc, y1, zf + SB_H / 2), M_BOXIN, C_LAB)
        for sx in (-1, 1):
            box(f'sbox_side_{r}{c}', (0.015, SB_D, SB_H), (xc + sx * SB_W / 2, SHY, zf + SB_H / 2), M_BOXPAINT, C_LAB)
        box(f'sbox_roof_{r}{c}', (SB_W + 0.02, SB_D, 0.015), (xc, SHY, zf + SB_H), M_BOXPAINT, C_LAB)
        box(f'sbox_glass_{r}{c}', (SB_W, 0.004, SB_H), (xc, y0, zf + SB_H / 2), M_GLASS, C_LAB)
        box(f'sbox_tray_{r}{c}', (0.06, 0.05, 0.015), (xc + 0.10, SHY + 0.05, zf + 0.0075), M_METAL, C_LAB)
        box(f'sbox_label_{r}{c}', (0.05, 0.003, 0.02), (xc, y0 - 0.003, zf - 0.015), M_BRASS, C_LAB)
        SHELF_SLOTS.append(Vector((xc - 0.02, SHY - 0.01, zf)))
lt = bpy.data.lights.new('shelf_fill', 'AREA')
lt.size = 1.4
lt.size_y = 0.3
lt.shape = 'RECTANGLE'
lt.energy = 22
lo = link(bpy.data.objects.new('shelf_fill', lt), C_LIGHT)
lo.location = (SH.x, SHY - 0.6, 1.95)
lo.rotation_euler = (math.radians(35), 0, 0)

# ---------------------------------------------------------------- lab lights
sun = bpy.data.lights.new('sun_window', 'SUN')
sun.energy = 3.2
sun.angle = math.radians(2.0)
sun.color = (1.0, 0.92, 0.78)
so = link(bpy.data.objects.new('sun_window', sun), C_LIGHT)
so.rotation_euler = (math.radians(55), math.radians(0), math.radians(-70))
# make the sun come from the window side (-X), angled down
d = Vector((1.0, 0.35, -0.75)).normalized()
so.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
for i, (x, y) in enumerate([(-1.2, 0.4), (1.2, 0.8)]):
    al = bpy.data.lights.new(f'ceiling_{i}', 'AREA')
    al.shape = 'DISK'
    al.size = 1.2
    al.energy = 260
    al.color = (1.0, 0.86, 0.68)
    ao = link(bpy.data.objects.new(f'ceiling_{i}', al), C_LIGHT)
    ao.location = (x, y, H - 0.05)
    lathe(f'pendant_{i}', [(0.0, 0.0), (0.04, 0.0), (0.22, -0.16), (0.23, -0.17)], (x, y, H - 0.35), M_CLOCKCASE, C_LAB)
    cylinder(f'pendant_cord_{i}', 0.006, 0.33, (x, y, H - 0.17), M_BLACK, C_LAB, n=8)
fill = bpy.data.lights.new('front_fill', 'AREA')
fill.size = 3.0
fill.energy = 140
fill.color = (0.85, 0.9, 1.0)
fo = link(bpy.data.objects.new('front_fill', fill), C_LIGHT)
fo.location = (0.2, -2.5, 2.4)
fo.rotation_euler = (math.radians(60), 0, 0)
# soft bounce from the window
win = bpy.data.lights.new('window_bounce', 'AREA')
win.shape = 'RECTANGLE'
win.size, win.size_y = 1.6, 1.4
win.energy = 120
win.color = (0.9, 0.95, 1.0)
wo = link(bpy.data.objects.new('window_bounce', win), C_LIGHT)
wo.location = (X0 + 0.05, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2)
wo.rotation_euler = (0, math.radians(-90), 0)
box('outside_sky', (0.05, 3.0, 3.0), (X0 - 1.5, 1.2, 1.7), mat_color('sky', (0.75, 0.85, 1.0), 1.0, emit=1.5), C_LAB)

# ---------------------------------------------------------------- flat characters
CARD_TRACK = CAM


def card_root(name, loc, coll=C_CHAR):
    r = empty(name, loc, coll, size=0.15)
    c = r.constraints.new('LOCKED_TRACK')
    c.target = CARD_TRACK
    c.track_axis = 'TRACK_NEGATIVE_Y'
    c.lock_axis = 'LOCK_Z'
    return r


class Variants:
    """A set of cards of which exactly one is visible at a time."""

    def __init__(self, parent, prefix, files, w, h, origin='bottom', loc=(0, 0, 0), emit=0.22):
        self.cards = {}
        for key, path in files.items():
            self.cards[key] = plane_xz(f'{prefix}_{key}', w, h, mat_image(path, emit), C_CHAR, origin, parent, loc)

    def bake(self, fn):
        for key, o in self.cards.items():
            bake_visible(o, lambda t, key=key: fn(t) == key)


POSES = ['stand', 'peck', 'poke', 'flap', 'point']
EXPRS = ['neutral', 'happy', 'determined', 'curious']


def pigeon_files():
    return {f'{p}_{e}': os.path.join(DRAWN, f'pigeon_{p}_{e}.png') for p in POSES for e in EXPRS}


def pigeon_motion(act, t, t0, face_default=1, spin_c=None, size=0.34, poke_dir=1):
    """Returns (pose, dx, dy, dz, scale_x, lean_deg)."""
    pose, dx, dy, dz, sx, lean = 'stand', 0.0, 0.0, 0.0, face_default, 0.0
    u = t - t0
    if act == 'spin':
        r = 0.045 * size / 0.34
        th = 2 * math.pi * u / 1.35 - math.pi / 2
        dx, dy = r * math.cos(th), r * math.sin(th)
        sx = clamp(-math.sin(th) * 2.2, -1, 1)
        if abs(sx) < 0.08:
            sx = 0.08 if sx >= 0 else -0.08
        dz = 0.012 * size / 0.34 * abs(math.sin(math.pi * u / 0.34))
        lean = 4 * math.sin(th)
    elif act == 'peck':
        ph = (u * 2.3) % 1.0
        pose = 'peck' if ph < 0.45 else 'stand'
    elif act == 'flap':
        ph = (u * 6.0) % 1.0
        pose = 'flap' if ph < 0.5 else 'stand'
        dz = 0.03 * size / 0.34 * abs(math.sin(math.pi * u * 3))
    elif act == 'poke':
        ph = (u / 1.3) % 1.0
        pose = 'poke' if ph < 0.65 else 'stand'
        k = smooth(ph / 0.2) * (1 - smooth((ph - 0.55) / 0.15))
        dx = poke_dir * 0.035 * size / 0.34 * k
        lean = -poke_dir * 12 * k
        dz = 0.02 * size / 0.34 * k
    elif act == 'bob':
        dz = 0.018 * size / 0.34 * abs(math.sin(math.pi * u * 2.0))
        lean = 7 * math.sin(2 * math.pi * u * 1.0)
    elif act == 'look':
        lean = 3 * math.sin(2 * math.pi * u * 0.5)
    else:  # idle: breathing
        dz = 0.0
        lean = 1.2 * math.sin(2 * math.pi * u * 0.45)
    return pose, dx, dy, dz, sx, lean


def build_pigeon(name, base, size, track_fn, emit=0.22):
    """track_fn(t) -> (act, t0, state)."""
    root = card_root(name, base)
    flip = empty(name + '_flip', (0, 0, 0), C_CHAR, root, 0.08)
    var = Variants(flip, name, pigeon_files(), size, size, 'bottom', emit=emit)
    cache = {}

    def evalf(t):
        if t not in cache:
            act, t0, st = track_fn(t)
            face = st.get('face', 1)
            pose, dx, dy, dz, sx, lean = pigeon_motion(act, t, t0, face, size=size, poke_dir=st.get('poke_dir', 1))
            if act not in ('spin', 'peck', 'flap', 'poke'):
                pose = st.get('pose', 'stand')
            if act != 'spin':
                sx = face
            cache[t] = (f"{pose}_{st.get('expr', 'neutral')}", dx, dy, dz, sx, lean)
        return cache[t]

    # image feet sit ~3 px above the bottom of the 512 px card
    foot = -size * 3 / 512
    bake_vec(root, 'location', lambda t: (base[0] + evalf(t)[1], base[1] + evalf(t)[2], base[2] + foot + evalf(t)[3]))
    bake_vec(flip, 'scale', lambda t: (evalf(t)[4], 1, 1), idxs=(0,))
    bake_vec(flip, 'rotation_euler', lambda t: (0, math.radians(evalf(t)[5]) * (1 if evalf(t)[4] > 0 else -1), 0),
             idxs=(1,))
    var.bake(lambda t: evalf(t)[0])
    return root


# main pigeon
def main_track(t):
    st, t0, _ = state_at(P_MAIN, t)
    return st.get('act', 'idle'), t0, st


PIG = build_pigeon('pigeon_main', tuple(BOXC), 0.34, main_track)

# sparkle and "no button" overlays near the main pigeon
spk = card_root('sparkle', (BXc - 0.02, 1.58, FLOOR_Z + 0.30))
spk_card = plane_xz('sparkle_card', 0.15, 0.15, mat_image(os.path.join(DRAWN, 'sparkle.png'), 2.5), C_CHAR, 'center', spk)
spark_times = [ti for ti, s in P_MAIN if s.get('sparkle')]


def spark_amt(t):
    v = 0.0
    for s0 in spark_times:
        u = t - s0
        if 0 <= u <= 1.4:
            v = max(v, smooth(u / 0.15) * (1 - smooth((u - 1.0) / 0.4)))
    return v


bake_vec(spk_card, 'scale', lambda t: (0.3 + 0.9 * spark_amt(t),) * 3)
bake_vec(spk_card, 'rotation_euler', lambda t: (0, 0.8 * t, 0), idxs=(1,))
bake_visible(spk_card, lambda t: spark_amt(t) > 0.01)

nb0, nb1 = TL['no_button']
nb = card_root('no_button', (BXc - 0.12, 1.50, FLOOR_Z + 0.24))
nb_card = plane_xz('no_button_card', 0.13, 0.13, mat_image(os.path.join(DRAWN, 'no_button.png'), 0.5), C_CHAR, 'center',
                   nb)


def nb_amt(t):
    return smooth((t - nb0) / 0.18) * (1 - smooth((t - (nb1 - 0.2)) / 0.2))


bake_vec(nb_card, 'scale', lambda t: (max(0.01, nb_amt(t) * (1 + 0.15 * math.sin(min(1, (t - nb0) / 0.3) * math.pi))),) * 3)
bake_visible(nb_card, lambda t: nb_amt(t) > 0.01)

# shelf pigeons
for i, spec in enumerate(TL['shelf']):
    slot = SHELF_SLOTS[i]
    rit, start = spec['ritual'], spec['start']
    face = 1 if i % 2 == 0 else -1

    def sh_track(t, rit=rit, start=start, face=face, i=i):
        st = {'face': face, 'expr': 'neutral', 'poke_dir': face}
        if start is None or t < start or rit == 'none':
            return 'idle', 0.3 * i, st
        st['expr'] = 'determined' if rit in ('spin', 'poke', 'bob') else 'curious'
        return rit, start, st

    build_pigeon(f'pigeon_shelf_{i}', (slot.x, slot.y, slot.z), 0.21, sh_track)


# people ----------------------------------------------------------
def build_person(name, loc, costume, heads, expr_fn, height=1.42, head_size=0.40, lean_fn=None,
                 hands_px=((154, 488), (526, 488)), hand_fn=None, extra=None, tint=None, arms_px=None,
                 on_from=None):
    """costume: 688x1024 headless outfit (feet at px y 1011, collar at px y 60)."""
    root = card_root(name, loc)
    body = empty(name + '_body', (0, 0, 0), C_CHAR, root, 0.1)
    s = height / (1011 - 60)            # metres per costume pixel
    cw, ch = 688 * s, 1024 * s
    foot_off = -(1024 - 1011) * s
    m = mat_image(costume, 0.2)
    if tint:
        m = m.copy()
        m.name = name + '_coat'
        nt = m.node_tree
        tex = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs[7].default_value = (*tint, 1)
        nt.links.new(tex.outputs['Color'], mix.inputs[6])
        b = nt.nodes['Principled BSDF']
        nt.links.new(mix.outputs[2], b.inputs['Base Color'])
        nt.links.new(mix.outputs[2], b.inputs['Emission Color'])
    plane_xz(name + '_costume', cw, ch, m, C_CHAR, 'bottom', body, (0, 0, foot_off))
    collar_z = foot_off + (1024 - 60) * s
    head = empty(name + '_head', (0, -0.006, collar_z - 0.06), C_CHAR, body, 0.1)
    hv = Variants(head, name + '_head', heads, head_size, head_size, 'bottom', loc=(0, 0, -head_size * 38 / 512))
    hv.bake(expr_fn)
    hands = []
    for j, (px, py) in enumerate(hands_px):
        hx = (px - 344) * s
        hz = foot_off + (1024 - py) * s
        he = empty(f'{name}_hand{j}', (hx, -0.008, hz), C_CHAR, body, 0.05)
        plane_xz(f'{name}_hand{j}_card', 0.085, 0.085, mat_image(os.path.join(DRAWN, 'hand.png'), 0.22), C_CHAR,
                 'center', he)
        hands.append(he)
    arms_px = arms_px or hands_px
    arm_roots = [((px - 344) * s, foot_off + (1024 - py) * s) for px, py in arms_px]
    if lean_fn:
        bake_vec(body, 'rotation_euler', lambda t: (0, math.radians(lean_fn(t)), 0), idxs=(1,))
    if hand_fn:
        for j, he in enumerate(hands):
            base = tuple(he.location)
            bake_vec(he, 'location', lambda t, j=j, base=base: tuple(b + d for b, d in zip(base, hand_fn(t, j))))
    # stick arms from the sleeve to each hand (hidden while the hand rests at the cuff)
    for j, he in enumerate(hands):
        rx, rz = arm_roots[j]
        arm = plane_xz(f'{name}_arm{j}', 0.032, 1.0, M_STICK, C_CHAR, 'bottom', body, (rx, -0.004, rz))
        base = tuple(he.location)

        def geo(t, j=j, base=base, rx=rx, rz=rz):
            d = hand_fn(t, j) if hand_fn else (0, 0, 0)
            hx, hz = base[0] + d[0], base[2] + d[2]
            return math.atan2(hx - rx, hz - rz), math.hypot(hx - rx, hz - rz)

        bake_vec(arm, 'rotation_euler', lambda t, g=geo: (0, g(t)[0], 0), idxs=(1,))
        bake_vec(arm, 'scale', lambda t, g=geo: (1, 1, max(0.001, g(t)[1] - 0.02)), idxs=(2,))
        bake_visible(arm, lambda t, g=geo: g(t)[1] > 0.04)
    if extra:
        extra(body, hands, s, foot_off)
    if on_from is not None:
        # park the character out of the set until it is needed
        bake_vec(root, 'location', lambda t: tuple(loc) if t >= on_from else (loc[0], loc[1], -50.0))
    # breathing
    bake_vec(head, 'location', lambda t, z=head.location.z: (0, -0.006, z + 0.004 * math.sin(2 * math.pi * 0.3 * t)),
             idxs=(2,))
    return root, body, hands


def heads_for(prefix, exprs):
    return {e: os.path.join(DRAWN, f'head_{prefix}_{e}.png') for e in exprs}


SKIN = TL['skinner']


def sk_expr(t):
    return state_at(SKIN, t)[0].get('expr', 'neutral')


def sk_lean(t):
    # smooth the keyed lean values
    vals = [(ti, s.get('lean')) for ti, s in SKIN if 'lean' in s]
    v = 0.0
    for ti, lv in vals:
        if t >= ti:
            prev = v
            v = prev + (lv - prev) * smooth((t - ti) / 0.5)
    return v + 0.8 * math.sin(2 * math.pi * 0.21 * t)


def sk_hands(t, j):
    if j == 0:   # clipboard hand, small scribble while he watches
        return (0.0, 0.0, 0.006 * math.sin(2 * math.pi * 1.7 * t) if (11 < t < 17) else 0.0)
    return (0.0, 0.0, 0.0)


def skinner_extra(body, hands, s, foot_off):
    cb = empty('clipboard_anchor', (0, 0, 0), C_CHAR, hands[0], 0.05)
    cb.location = (0.04, -0.004, 0.10)
    plane_xz('clipboard', 0.20, 0.20 * 1168 / 880, mat_image(os.path.join(GEN, 'clipboard.png'), 0.2), C_CHAR,
             'center', cb)


build_person('skinner', (-0.27, 1.12, 0.0), os.path.join(GEN, 'labcoat.png'),
             heads_for('skinner', ['neutral', 'curious', 'smug', 'surprised', 'thoughtful', 'smile']),
             sk_expr, height=1.40, lean_fn=sk_lean, hand_fn=sk_hands, extra=skinner_extra)

SCI = TL['scientists']


def sci_expr(t):
    return state_at(SCI, t)[0].get('expr', 'neutral')


def sci_lean(side):
    def f(t):
        e = sci_expr(t)
        if e == 'argue':
            return side * (6 + 4 * math.sin(2 * math.pi * 1.4 * t))
        if e == 'frown':
            return side * 3
        return 0.6 * math.sin(2 * math.pi * 0.2 * t + side)
    return f


def sci_hands(side):
    def f(t, j):
        if sci_expr(t) in ('argue',) and j == (0 if side > 0 else 1):
            return (0.0, 0.0, 0.30 + 0.05 * math.sin(2 * math.pi * 2.6 * t))
        return (0.0, 0.0, 0.0)
    return f


build_person('scientist_hat', (-2.72, 2.55, 0.0), os.path.join(GEN, 'labcoat.png'),
             heads_for('sci_hat', ['neutral', 'argue', 'frown']), sci_expr, height=1.36,
             lean_fn=sci_lean(-1), hand_fn=sci_hands(-1), tint=(0.86, 0.92, 1.0), on_from=53.0)
build_person('scientist_red', (-0.62, 2.55, 0.0), os.path.join(GEN, 'labcoat.png'),
             heads_for('sci_red', ['neutral', 'argue', 'frown']), sci_expr, height=1.30,
             lean_fn=sci_lean(1), hand_fn=sci_hands(1), tint=(1.0, 0.95, 0.86), on_from=53.0)

# ---------------------------------------------------------------- bowling alley (separate set at x ~ 30)
CAMB = Vector((31.65, -1.65, 0.0))
U = Vector((-0.298, 0.955, 0.0)).normalized()      # lane direction (along the camera's view)
N = Vector((U.y, -U.x, 0.0))                       # to the lane's right
ANG = math.atan2(U.y, U.x) - math.pi / 2           # rotation that maps +Y to U


def lane_pt(s, p=0.0, z=0.0):
    v = CAMB + U * s + N * p
    return Vector((v.x, v.y, z))


BW_ROOT = empty('bowling_root', tuple(lane_pt(0)), C_BOWL, size=0.3)
BW_ROOT.rotation_euler = (0, 0, ANG)


def bbox_(name, size, s, p, z, mat, bevel=0.0):
    o = box(name, size, (p, s, z), mat, C_BOWL, bevel)
    o.parent = BW_ROOT
    return o


M_LANE = mat_planks('lane_maple', (0.85, 0.62, 0.36), (0.78, 0.55, 0.30), (14, 1.2, 1), 0.18, coat=0.8, mortar=0.002)
M_APPROACH = mat_planks('approach_maple', (0.80, 0.58, 0.33), (0.72, 0.52, 0.29), (14, 1.2, 1), 0.25, coat=0.5,
                        mortar=0.002)
M_GUTTER = mat_color('gutter', (0.12, 0.12, 0.13), 0.3, 0.6)
M_CARPET = mat_color('carpet', (0.22, 0.07, 0.18), 0.95)
M_BWALL = mat_color('alley_wall', (0.10, 0.14, 0.28), 0.8)
M_PIN = mat_color('pin_white', (0.92, 0.91, 0.88), 0.25, coat=0.6)
M_PINRED = mat_color('pin_red', (0.75, 0.08, 0.08), 0.3)
M_BALL = mat_color('ball', (0.10, 0.25, 0.55), 0.12, coat=1.0)
M_NEON = mat_color('neon', (1.0, 0.45, 0.2), 0.5, emit=6)
FOUL = 3.2
PIN_S = FOUL + 9.0
L_W = 1.05
bbox_('floor_carpet', (14, 22, 0.04), 8, 0, -0.03, M_CARPET)
bbox_('approach', (L_W + 0.5, FOUL + 2.0, 0.02), FOUL - (FOUL + 2.0) / 2, 0, 0.0, M_APPROACH)
for side in (-1, 0, 1):
    pc = side * 2.0
    bbox_(f'lane_{side}', (L_W, 10.6, 0.03), FOUL + 5.3, pc, 0.0, M_LANE)
    for g in (-1, 1):
        bbox_(f'gutter_{side}_{g}', (0.24, 10.6, 0.02), FOUL + 5.3, pc + g * (L_W / 2 + 0.12), -0.02, M_GUTTER)
    bbox_(f'pindeck_back_{side}', (L_W + 0.5, 0.2, 1.0), PIN_S + 1.4, pc, 0.5, M_BLACK)
    bbox_(f'pin_hood_{side}', (L_W + 0.6, 0.6, 0.5), PIN_S + 0.7, pc, 1.25, M_BWALL)
    bbox_(f'pin_hood_stripe_{side}', (L_W + 0.62, 0.62, 0.06), PIN_S + 0.7, pc, 1.03, M_NEON)
    if side:
        bbox_(f'divider_{side}', (0.12, 10.6, 0.35), FOUL + 5.3, pc - side * 1.0, 0.175, M_BWALL)
bbox_('foul_line', (L_W + 0.5, 0.025, 0.002), FOUL, 0, 0.012, M_BLACK)
for k in range(7):
    bbox_(f'arrow_{k}', (0.03, 0.12, 0.002), FOUL + 4.5, (k - 3) * 0.13, 0.016, M_RED)
bbox_('alley_back_wall', (14, 0.2, 4), PIN_S + 1.6, 0, 2.0, M_BWALL)
bbox_('alley_ceiling', (14, 22, 0.1), 8, 0, 3.4, mat_color('alley_ceiling', (0.08, 0.08, 0.1), 0.9))
bbox_('alley_wall_l', (0.2, 22, 4), 8, -7, 2.0, M_BWALL)
bbox_('alley_wall_r', (0.2, 22, 4), 8, 7, 2.0, M_BWALL)
bbox_('alley_wall_back', (14, 0.2, 4), -3.0, 0, 2.0, M_BWALL)
for k in range(5):
    bbox_(f'ceiling_strip_{k}', (6.0, 0.12, 0.04), 1.0 + k * 2.6, 0, 3.3,
          mat_color('strip', (1.0, 0.95, 0.85), 0.5, emit=8))
bl_ = bpy.data.lights.new('alley_key', 'AREA')
bl_.shape = 'RECTANGLE'
bl_.size, bl_.size_y = 3.0, 8.0
bl_.energy = 900
bl_.color = (1.0, 0.92, 0.82)
blo = link(bpy.data.objects.new('alley_key', bl_), C_LIGHT)
blo.parent = BW_ROOT
blo.location = (0, 5.0, 3.2)
pl_ = bpy.data.lights.new('pin_light', 'AREA')
pl_.size = 1.2
pl_.energy = 120
plo = link(bpy.data.objects.new('pin_light', pl_), C_LIGHT)
plo.parent = BW_ROOT
plo.location = (0, PIN_S + 0.3, 0.95)

# pins: classic 10-pin triangle
PIN_PROFILE = [(0.0, 0.0), (0.026, 0.0), (0.045, 0.06), (0.060, 0.13), (0.055, 0.19), (0.032, 0.25), (0.022, 0.28),
               (0.026, 0.31), (0.031, 0.34), (0.026, 0.37), (0.0, 0.38)]
pins = []
rngp = random.Random(3)
for row in range(4):
    for k in range(row + 1):
        p = (k - row / 2) * 0.30
        s = PIN_S + row * 0.26
        o = lathe(f'pin_{row}_{k}', PIN_PROFILE, (0, 0, 0), M_PIN, C_BOWL, n=20)
        o.parent = BW_ROOT
        o.location = (p, s, 0.015)
        o.data.materials.append(M_PINRED)
        for poly in o.data.polygons:
            zc = sum(o.data.vertices[v].co.z for v in poly.vertices) / len(poly.vertices)
            if 0.255 < zc < 0.30:
                poly.material_index = 1
        pins.append((o, p, s, row))
BALL_R = 0.108
ball = sphere('bowling_ball', BALL_R, (0, 0, 0), M_BALL, C_BOWL, seg=32)
ball.parent = BW_ROOT
for k, (a, b2) in enumerate([(0.3, 0.2), (0.45, 0.1), (0.35, -0.05)]):
    hole = sphere(f'ball_hole_{k}', 0.014, (BALL_R * math.cos(a) * math.cos(b2), BALL_R * math.sin(b2),
                                             BALL_R * math.sin(a) * math.cos(b2)), M_BLACK, C_BOWL, seg=12)
    hole.parent = ball
REL = TL['ball_release']
HIT = TL['pins_fall']
BOWL_POS = (-0.32, FOUL - 0.55)          # bowler (p, s) in lane coords


def ball_ps(t):
    """lane coords of the ball centre"""
    if t < REL:
        # swing: from behind the bowler to release point by the foul line
        u = clamp((t - (REL - 0.55)) / 0.55, 0, 1)
        ang = math.radians(-60 + 120 * smooth(u))
        p = BOWL_POS[0] + 0.22
        s = BOWL_POS[1] + 0.25 + 0.45 * math.sin(ang)
        z = 0.38 - 0.30 * math.cos(ang) + BALL_R * 0.2
        return p, s, z, 0.0
    u = clamp((t - REL) / (HIT - REL), 0, 1.25)
    s0 = BOWL_POS[1] + 0.25 + 0.45 * math.sin(math.radians(60))
    p0 = BOWL_POS[0] + 0.22
    s = s0 + (PIN_S - s0) * u
    p = p0 + (0.04 - p0) * smooth(u) + 0.10 * math.sin(math.pi * u)      # gentle hook
    dist = (s - s0)
    return p, s, BALL_R + 0.015, -dist / BALL_R


bake_vec(ball, 'location', lambda t: ball_ps(t)[:3])
bake_vec(ball, 'rotation_euler', lambda t: (ball_ps(t)[3], 0, 0), idxs=(0,))
bake_visible(ball, lambda t: t < HIT + 0.6)
for pi_, (o, p, s, row) in enumerate(pins):
    sd = random.Random(100 + pi_)
    delay = row * 0.05 + sd.uniform(0, 0.08)
    dirp = math.copysign(1, p if abs(p) > 0.01 else sd.uniform(-1, 1))
    fall_ang = math.radians(sd.uniform(70, 95))
    slide = sd.uniform(0.15, 0.45)
    spin = sd.uniform(-1.5, 1.5)

    def pin_state(t, p=p, s=s, delay=delay, dirp=dirp, fall_ang=fall_ang, slide=slide, spin=spin):
        u = clamp((t - HIT - delay) / 0.55, 0, 1)
        e = 1 - (1 - u) ** 3
        loc = (p + dirp * slide * 0.6 * e, s + slide * e, 0.015 + 0.05 * math.sin(math.pi * u))
        rot = (fall_ang * e, -dirp * fall_ang * 0.5 * e, spin * e)
        return loc, rot

    bake_vec(o, 'location', lambda t, f=pin_state: f(t)[0])
    bake_vec(o, 'rotation_euler', lambda t, f=pin_state: f(t)[1])

# bench with the lucky socks (to the right of the approach)
BENCH = lane_pt(2.07, 0.91)
bench_root = empty('bench_root', tuple(BENCH), C_BOWL, size=0.2)
bench_root.rotation_euler = (0, 0, ANG)
for nm, size, loc in [('bench_seat', (0.45, 1.4, 0.05), (0, 0, 0.42)), ('bench_leg_a', (0.4, 0.05, 0.40), (0, -0.6, 0.2)),
                      ('bench_leg_b', (0.4, 0.05, 0.40), (0, 0.6, 0.2))]:
    o = box(nm, size, loc, mat_color('bench_orange', (0.80, 0.38, 0.10), 0.45), C_BOWL, bevel=0.01)
    o.parent = bench_root
socks = card_root('lucky_socks', (BENCH.x + 0.02, BENCH.y - 0.02, 0.445), C_BOWL)
plane_xz('lucky_socks_card', 0.30, 0.30, mat_image(os.path.join(GEN, 'lucky_socks.png'), 0.2), C_BOWL, 'bottom', socks)
o = box('bowling_bag', (0.35, 0.2, 0.22), (0, 0.38, 0.56), mat_color('bag', (0.12, 0.30, 0.25), 0.5), C_BOWL, bevel=0.03)
o.parent = bench_root

# bowler
BWL = TL['bowler']


def bw_state(t):
    return state_at(BWL, t)[0]


def bw_lean(t):
    st, t0, _ = state_at(BWL, t)
    if st.get('twist'):
        u = t - t0
        return 24 * math.sin(2 * math.pi * 1.1 * u) * (0.6 + 0.4 * math.cos(u * 1.5))
    if REL - 0.55 < t < REL + 0.3:
        return -10 * math.sin(math.pi * clamp((t - (REL - 0.55)) / 0.85, 0, 1))
    return 1.0 * math.sin(2 * math.pi * 0.3 * t)


def bw_hands(t, j):
    st, t0, _ = state_at(BWL, t)
    if st.get('twist'):
        u = t - t0
        return (0.05 * math.sin(2 * math.pi * 1.1 * u), 0, 0.25 + 0.05 * math.sin(2 * math.pi * 2.2 * u))
    return (0, 0, 0)


bpos = lane_pt(BOWL_POS[1], BOWL_POS[0])
build_person('bowler', (bpos.x, bpos.y, 0.0), os.path.join(GEN, 'bowling_outfit.png'),
             heads_for('bowler', ['hopeful', 'wince', 'smile', 'neutral']), lambda t: bw_state(t).get('expr', 'hopeful'),
             height=1.38, lean_fn=bw_lean, hand_fn=bw_hands, hands_px=((160, 520), (522, 520)),
             arms_px=((176, 282), (506, 282)))

# ---------------------------------------------------------------- render settings
r = scene.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y = 720, 1280
r.resolution_percentage = 75          # 540 x 960, upscaled to 1080 x 1920 in tools/composite.py
r.use_motion_blur = True
r.motion_blur_shutter = 0.5
r.film_transparent = False
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGB'
r.image_settings.color_depth = '8'
cy = scene.cycles
cy.device = 'CPU'
cy.samples = 8
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.05
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 3
cy.diffuse_bounces = 1
cy.glossy_bounces = 1
cy.transmission_bounces = 2
cy.transparent_max_bounces = 24
cy.volume_bounces = 0
cy.caustics_reflective = False
cy.caustics_refractive = False
cy.blur_glossy = 1.0
cy.seed = 1
cy.use_animated_seed = True
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = -0.25
r.use_persistent_data = True

BK.write()
scene.frame_set(1)
out = os.path.join(ROOT, 'scenes', 'pigeons.blend')
bpy.ops.wm.save_as_mainfile(filepath=out, relative_remap=True, compress=True)
print('saved', out)
