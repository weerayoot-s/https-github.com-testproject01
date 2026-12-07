"""Add Shot 3 to shot1.blend as its own scene ("Shot3", frames 1-360, 24 fps). Shots 1 and 2 are not touched.

Shot 3 shares the static room, props and moonlight with the other shots and gets its own copies of
everything that moves (suffix "_S3"): the Girl + lantern, the Brother, the door, a visible ghost in the
window, and two cameras. CAM_Shot3A runs frames 1-168, CAM_Shot3B takes over at 169 (camera markers).

Run after build_shot1.py and build_shot2.py:  python build_shot3.py   (needs `bpy`, Blender 5.2)
No rendering is done here.
"""
import math
import os

import bpy
from mathutils import Vector, Quaternion, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
BLEND = os.path.join(HERE, "shot1.blend")
F_START, F_END, FPS = 1, 360, 24
CUT = 169
S = "_S3"

bpy.ops.wm.open_mainfile(filepath=BLEND)
shot1 = bpy.data.scenes["HauntedRoom"]

# ------------------------------------------------------------------ fresh Shot3 scene (idempotent)
if "Shot3" in bpy.data.scenes:
    old = bpy.data.scenes["Shot3"]
    for o in [o for o in old.objects if o.name.endswith(S) or o.name.startswith("CAM_Shot3")]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(old)
for coll in (bpy.data.actions, bpy.data.materials, bpy.data.meshes, bpy.data.lights, bpy.data.cameras):
    for d in [d for d in coll if d.name.endswith(S) or "Shot3" in d.name]:
        if d.users == 0 or coll is bpy.data.actions:
            coll.remove(d)

sc = bpy.data.scenes.new("Shot3")
sc.world = shot1.world
sc.render.fps = FPS
sc.frame_start, sc.frame_end = F_START, F_END
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"
sc.eevee.taa_render_samples = shot1.eevee.taa_render_samples
for win in bpy.context.window_manager.windows:   # operators below act in Shot3, never in another shot
    win.scene = sc

# Static set, shared (not animated, so sharing changes nothing in Shots 1 and 2).
for o in shot1.objects:
    if o.name.startswith("ENV_") or o.name in ("LGT_moon", "LGT_moon_window") or (
            o.name.startswith("PROP_") and not o.name.startswith("PROP_lantern")):
        sc.collection.objects.link(o)


def link_new(o):
    for col in list(o.users_collection):
        col.objects.unlink(o)
    sc.collection.objects.link(o)
    return o


def copy_tree(root, new_parent=None):
    """Copy an object hierarchy into Shot3 without its animation (arms/hand are rebuilt below)."""
    c = root.copy()
    c.name = root.name + S
    if c.type == "LIGHT":
        c.data = root.data.copy()
        c.data.name = root.data.name + S
    c.animation_data_clear()
    sc.collection.objects.link(c)
    if new_parent is not None:
        c.parent = new_parent
        c.matrix_parent_inverse = root.matrix_parent_inverse.copy()
    for ch in root.children:
        if "_arm" in ch.name or "_hand" in ch.name:
            continue
        copy_tree(ch, c)
    return c


girl = copy_tree(bpy.data.objects["CHAR_Girl"])
bro = copy_tree(bpy.data.objects["CHAR_Brother"])
door = copy_tree(bpy.data.objects["DOOR_hinge"])
for o in (girl, bro):                      # make sure the capsule origin is at the feet
    zs = [v.co.z for v in o.data.vertices]
    if min(zs) < -0.01:
        o.data = o.data.copy()
        o.data.name += S
        for v in o.data.vertices:
            v.co.z -= min(zs)
lantern = bpy.data.objects["PROP_lantern" + S]
lan_light = bpy.data.objects["LGT_lantern" + S]
glass = bpy.data.objects["PROP_lantern_glass" + S]
# The lantern glass gets its own mesh + material so dimming it here leaves the other shots alone.
glass.data = glass.data.copy()
glass.data.name += S
glow = glass.data.materials[0].copy()
glow.name = "M_lantern_glow" + S
glass.data.materials[0] = glow
glow_emit = glow.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for o in (girl, bro, door, lantern):
    o.rotation_mode = "XYZ"

ORANGE = bpy.data.materials["M_girl_orange"]
TEAL = bpy.data.materials["M_brother_teal"]


def sphere(name, r, mat, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=8)
    o = link_new(bpy.context.object)
    o.name = name
    o.data.materials.append(mat)
    o.parent = parent
    return o


def add_arm(name, parent, shoulder, target, mat):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=1.0, vertices=12, location=(0, 0.5, 0),
                                        rotation=(math.pi / 2, 0, 0))
    arm = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True)   # origin at the shoulder, along +Y
    link_new(arm)
    arm.name = name
    arm.data.materials.append(mat)
    arm.parent = parent
    arm.location = shoulder
    c = arm.constraints.new("STRETCH_TO")
    c.target, c.rest_length, c.volume, c.keep_axis = target, 1.0, "NO_VOLUME", "PLANE_Z"
    return arm


hand = sphere("CHAR_Girl_hand" + S, 0.055, ORANGE)            # free object: placed in world space per frame
grip = sphere("CHAR_Brother_hand" + S, 0.05, TEAL)            # where the Brother's hand is
armL = add_arm("CHAR_Girl_armL" + S, girl, Vector((-0.16, 0.02, 1.0)), hand, ORANGE)
armR = add_arm("CHAR_Girl_armR" + S, girl, Vector((0.16, 0.02, 1.0)), bpy.data.objects["PROP_lantern_cap" + S], ORANGE)
armB = add_arm("CHAR_Brother_arm" + S, bro, Vector((0.15, 0.02, 0.88)), grip, TEAL)

# ------------------------------------------------------------------ the ghost (pale white capsule outside the window)
GHOST_M = bpy.data.materials.new("M_ghost" + S)
GHOST_M.use_nodes = True
gb = GHOST_M.node_tree.nodes["Principled BSDF"]
gb.inputs["Base Color"].default_value = (0.85, 0.9, 1.0, 1)
gb.inputs["Emission Color"].default_value = (0.75, 0.85, 1.0, 1)
gb.inputs["Emission Strength"].default_value = 1.2
GH_H, GH_R = 1.5, 0.32
bpy.ops.mesh.primitive_cylinder_add(radius=GH_R, depth=GH_H - 2 * GH_R, vertices=32, location=(0, 0, GH_H / 2))
parts = [bpy.context.object]
for z in (GH_R, GH_H - GH_R):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=GH_R, location=(0, 0, z), segments=32, ring_count=16)
    parts.append(bpy.context.object)
bpy.ops.object.select_all(action="DESELECT")
for p in parts:
    p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
ghost = parts[0]
bpy.ops.object.shade_smooth()
for v in ghost.data.vertices:                 # origin at the bottom
    v.co.z += GH_H / 2
ghost.location = (0, 0, 0)
ghost.name = "GHOST" + S
ghost.data.name = "GHOST" + S
ghost.data.materials.append(GHOST_M)
EYE_M = bpy.data.materials.new("M_ghost_eye" + S)
EYE_M.use_nodes = True
EYE_M.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.01, 0.01, 0.01, 1)
for sx in (-1, 1):
    e = sphere(f"GHOST_eye_{'L' if sx < 0 else 'R'}" + S, 0.06, EYE_M, ghost)
    e.location = (sx * 0.11, -GH_R * 0.92, GH_H - GH_R * 1.05)
    e.scale = (1, 0.5, 1.4)

GHOST_XY = Vector((0.0, 3.45))               # just outside the north window (sill at z 1.0)
GHOST_LOW, GHOST_HIGH = -0.7, 0.72           # base height: hidden below the sill -> filling the window

# ------------------------------------------------------------------ layout + helpers
G0, B0 = Vector((0.25, -0.6, 0)), Vector((-0.05, -0.95, 0))   # between table and door, facing the window
GIRL_RUN = [G0, Vector((0.72, -1.45, 0)), Vector((0.88, -2.6, 0)), Vector((0.92, -3.4, 0)),
            Vector((0.96, -4.3, 0)), Vector((1.0, -5.1, 0)), Vector((1.05, -6.6, 0)), Vector((1.1, -8.2, 0))]
BRO_RUN = [B0, Vector((0.3, -1.7, 0)), Vector((0.8, -2.65, 0)), Vector((0.88, -3.4, 0)),
           Vector((0.93, -4.3, 0)), Vector((0.98, -5.1, 0))]
RUN_G, RUN_B = (244, 346), (250, 346)        # kids run out and on down the dark hallway
GONE = 336                                   # hidden only once the camera has turned away from the door
LANTERN_UP = Vector((0.22, 0.22, 1.2))       # raised
LANTERN_RUN = Vector((0.22, 0.18, 0.85))
DOOR_KNOB_SIDE = 0.9


def catmull(points, n=40):
    pts = [points[0]] + points + [points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(points[-1])
    return out


def along(poly, s):
    lens = [(poly[i + 1] - poly[i]).length for i in range(len(poly) - 1)]
    target, acc = s * sum(lens), 0.0
    for i, L in enumerate(lens):
        if acc + L >= target and L > 0:
            return poly[i].lerp(poly[i + 1], (target - acc) / L)
        acc += L
    return poly[-1].copy()


def ease_in_run(t):
    """Burst into a run and keep going (no braking: they run out of the room)."""
    t = min(max(t, 0.0), 1.0)
    a = 0.2
    v = 1.0 / (1 - a / 2)
    return v * t * t / (2 * a) if t < a else v * (t - a / 2)


def ramp(f, a, b):
    t = min(max((f - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def unwrap(target, prev):
    while target - prev > math.pi:
        target -= 2 * math.pi
    while target - prev < -math.pi:
        target += 2 * math.pi
    return target


GPOLY, BPOLY = catmull(GIRL_RUN), catmull(BRO_RUN)
G_LEN = sum((GPOLY[i + 1] - GPOLY[i]).length for i in range(len(GPOLY) - 1))
TRAIL = 0.7
gpos, bpos, gyaw, byaw = {}, {}, {}, {}
for f in range(F_START, F_END + 1):
    gpos[f] = along(GPOLY, ease_in_run((f - RUN_G[0]) / (RUN_G[1] - RUN_G[0]))) if f > RUN_G[0] else G0.copy()
    # Brother runs single file, about 0.7 m behind her along her path, pulled by the hand
    sg = ease_in_run((f - RUN_G[0]) / (RUN_G[1] - RUN_G[0])) if f > RUN_G[0] else 0.0
    trail = along(GPOLY, max(0.0, sg - TRAIL / G_LEN))
    side = min(max((trail.y + 2.5) / 1.2, 0.0), 1.0)        # off to her side in the room, single file at the door
    trail = trail + Vector((-0.24 * side, 0, 0))
    bpos[f] = B0.lerp(trail, ramp(f, RUN_B[0], RUN_B[0] + 24)) if f > RUN_B[0] else B0.copy()


def speed_of(p, f):
    return (p[min(f + 1, F_END)] - p[max(f - 1, F_START)]).length / 2 * FPS


# facing: window (yaw 0) until they turn at 232-246 (turning right, to face the door), then their run direction
for p, yaws, turn0 in ((gpos, gyaw, 232), (bpos, byaw, 236)):
    prev = 0.0
    for f in range(F_START, F_END + 1):
        d = p[min(f + 3, F_END)] - p[max(f - 1, F_START)]
        if f < turn0:
            target = 0.0
        elif d.length > 0.02:
            target = math.atan2(-d.x, d.y)
        else:
            target = -math.pi + 0.3        # turned round toward the door
        target = unwrap(target, prev)
        if f >= turn0 and prev > -0.5 and target > 0:   # turn to the right (clockwise), not the long way
            target -= 2 * math.pi
        prev += (target - prev) * (0.22 if f < turn0 + 16 else 0.35)
        yaws[f] = prev


def world_of(pos, yaw, local):
    return Vector(pos) + Matrix.Rotation(yaw, 3, "Z") @ Vector(local)


# ------------------------------------------------------------------ keyframe the kids
for f in range(F_START, F_END + 1):
    for obj, p, yaws, spd_src in ((girl, gpos, gyaw, gpos), (bro, bpos, byaw, bpos)):
        loc = p[f].copy()
        spd = speed_of(spd_src, f)
        lean = 0.0
        if spd > 0.3:
            loc.z = 0.05 * abs(math.sin(math.pi * f / 5.5))
            lean = math.radians(min(spd, 2.2) * 6)
        elif f < CUT:
            # frozen: only the faintest tremble (more on the Brother)
            amp = 0.004 if obj is girl else 0.008
            loc.x += amp * math.sin(f * 1.9)
        obj.location = loc
        obj.rotation_euler = (-lean, 0, yaws[f])
        obj.keyframe_insert("location", frame=f)
        obj.keyframe_insert("rotation_euler", frame=f)

    # hands: the Brother holds the back of her shoulder; at 232-244 she grabs his hand and pulls him along
    g_back = world_of(gpos[f], gyaw[f], (-0.14, -0.2, 0.92))
    g_side = world_of(gpos[f], gyaw[f], (-0.2, 0.12, 0.72))
    between = (gpos[f] + bpos[f]) / 2 + Vector((0, 0, 0.75))
    k = ramp(f, 232, 244)
    grip.location = g_back.lerp(between, k)
    hand.location = g_side.lerp(between, k)
    grip.keyframe_insert("location", frame=f)
    hand.keyframe_insert("location", frame=f)

for f in range(F_START, F_END + 1, 2):
    lantern.location = LANTERN_UP.lerp(LANTERN_RUN, ramp(f, 240, 252))
    lantern.keyframe_insert("location", frame=f)

# they are gone once they are out in the dark hallway
kid_parts = [girl, bro, hand, grip] + list(girl.children_recursive) + list(bro.children_recursive)
for o in kid_parts:
    for f, h in ((GONE - 1, False), (GONE, True)):
        o.hide_render = h
        o.hide_viewport = h
        o.keyframe_insert("hide_render", frame=f)
        o.keyframe_insert("hide_viewport", frame=f)

# lantern: steady, dims to a weak flicker as the ghost rises (169-230), fades out as they leave
BASE_E, BASE_GLOW = lan_light.data.energy, glow_emit.default_value
for f in range(F_START, F_END + 1):
    n = 0.55 * math.sin(f * 1.7) + 0.3 * math.sin(f * 4.3 + 1.0) + 0.15 * math.sin(f * 9.1 + 2.0)
    dim = ramp(f, 172, 228)
    level = (1 - 0.8 * dim) * (1 + 0.45 * dim * n)
    level *= 1 - ramp(f, 312, 330)
    lan_light.data.energy = BASE_E * level
    lan_light.data.keyframe_insert("energy", frame=f)
    glow_emit.default_value = BASE_GLOW * max(level, 0.03)
    glow_emit.keyframe_insert("default_value", frame=f)

# door: closed, then slowly swings open by itself behind them (with one small hesitation)
OPEN = math.radians(100)
for f in range(F_START, F_END + 1, 2):
    a = 0.12 * ramp(f, 24, 60) + 0.88 * ramp(f, 70, 150)
    door.rotation_euler = (0, 0, OPEN * a)
    door.keyframe_insert("rotation_euler", index=2, frame=f)

# ghost: hidden below the sill, slowly rises into the window (172-230), then hangs there, drifting a little
for f in range(F_START, F_END + 1, 2):
    z = GHOST_LOW + (GHOST_HIGH - GHOST_LOW) * ramp(f, 172, 230) + 0.025 * math.sin(f * 0.09) * ramp(f, 225, 245)
    ghost.location = (GHOST_XY.x + 0.02 * math.sin(f * 0.05), GHOST_XY.y, z)
    ghost.keyframe_insert("location", frame=f)

# a longer hallway floor for this shot only, so they run off into the dark on solid ground
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.9, -7.3, -0.05))
hall = link_new(bpy.context.object)
hall.name = "ENV_hall_floor_far" + S
hall.scale = (2.0, 4.0, 0.1)
hall.data.materials.append(bpy.data.materials["M_grey_dark"])

# ------------------------------------------------------------------ cameras


def make_cam(name, lens):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    c = bpy.data.objects.new(name, cd)
    sc.collection.objects.link(c)
    c.rotation_mode = "QUATERNION"
    return c


def key_cam(cam, f, p, look, roll=0.0):
    q = (look - p).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), roll)
    cam.location = p
    cam.rotation_quaternion = q
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_quaternion", frame=f)


def add_fill(cam):
    bpy.ops.object.light_add(type="POINT")
    L = link_new(bpy.context.object)
    L.name = L.data.name = "LGT_fill_" + cam.name + S
    L.data.color = (0.55, 0.65, 1.0)
    L.data.energy = 30
    L.data.shadow_soft_size = 0.6
    L.parent = cam
    L.location = (0.25, 0.35, 0.2)
    return L


# Part 1 - CAM_Shot3A: at the window, chest height, looking at the kids' fronts and the door behind them.
camA = make_cam("CAM_Shot3A", 24)
A_HOLD, A_END = Vector((0.2, 2.55, 1.3)), Vector((0.22, 1.15, 1.24))
A_LOOK = Vector((0.4, -1.7, 0.9))
for f in range(F_START, CUT + 1):
    t = ramp(f, 72, 168)                     # hold, then a slow push-in
    key_cam(camA, f, A_HOLD.lerp(A_END, t), A_LOOK)
add_fill(camA)

# Part 2 - CAM_Shot3B: one continuous move, 169-360.
camB = make_cam("CAM_Shot3B", 22)
WINDOW_PT = Vector((0.0, 3.2, 1.55))
OTS_A, OTS_B = Vector((0.2, -1.9, 1.38)), Vector((0.18, -1.72, 1.36))   # over their shoulders
DOORWAY = Vector((0.9, -2.92, 1.02))
PUSH_END = Vector((0.4, -0.7, 1.22))
mid = {f: (gpos[f] + bpos[f]) / 2 for f in gpos}


def travel(f):
    d = mid[min(f + 8, F_END)] - mid[max(f - 2, F_START)]
    d.z = 0
    return d.normalized() if d.length > 0.03 else Vector((0.3, -1, 0)).normalized()


raw_p, raw_l = {}, {}
for f in range(CUT, F_END + 1):
    m = mid[f]
    # 169-230: over their shoulders at the window
    p = OTS_A.lerp(OTS_B, ramp(f, 169, 230))
    l = WINDOW_PT.copy()
    # 230-252: swing round the west side of the kids to end up behind them (between them and the window)
    sw = ramp(f, 230, 252)
    if sw > 0:
        c = mid[min(f, 246)]
        a0 = math.atan2(OTS_B.y - c.y, OTS_B.x - c.x)          # about -90 deg (south of them)
        a = a0 + (math.radians(-270) - a0) * sw                # clockwise through west to north
        swing_p = c + Vector((math.cos(a), math.sin(a), 0)) * 1.45 + Vector((0, 0, 1.0 + 0.36 * (1 - sw)))
        p = p.lerp(swing_p, min(1.0, sw * 3))
        l = l.lerp(m + Vector((0, 0, 0.7)), ramp(f, 232, 246))
    # follow right behind them as they run, waist height
    fo = ramp(f, 248, 258)
    if fo > 0:
        tr = travel(f)
        follow_p = m - tr * 1.9 + Vector((0.3, 0, 1.0))   # a little to her side, so she shows past him
        follow_l = m + tr * 1.2 + Vector((0, 0, 0.7))
        follow_p.y = max(follow_p.y, DOORWAY.y)               # it stops in the doorway
        p, l = p.lerp(follow_p, fo), l.lerp(follow_l, fo)
    # 306-320: come to rest in the doorway, looking down the dark hallway after them
    st = ramp(f, 304, 318)
    p = p.lerp(DOORWAY, st)
    l = l.lerp(Vector((0.95, -5.2, 0.8)), st)
    raw_p[f], raw_l[f] = p, l


def smooth(d, r):
    return {f: sum((d[k] for k in range(f - r, f + r + 1) if k in d), Vector()) /
            len([k for k in range(f - r, f + r + 1) if k in d]) for f in d}


sp, sl = smooth(raw_p, 5), smooth(raw_l, 5)
gspeed = {f: speed_of(gpos, f) for f in gpos}
for f in range(CUT, F_END + 1):
    p, l = sp[f], sl[f]
    if f >= 320:
        # 320-360: turn slowly back round to face the room (turning left), then a slow push-in on the ghost
        t = ramp(f, 320, 344)
        look_dir_south = Vector((0.0, -1.0, -0.05))
        to_ghost = (Vector((GHOST_XY.x, GHOST_XY.y, 1.5)) - DOORWAY).normalized()
        a_s = math.atan2(look_dir_south.y, look_dir_south.x)
        a_g = math.atan2(to_ghost.y, to_ghost.x)
        if a_g < a_s:
            a_g += 2 * math.pi                                # turn counter-clockwise (to the left)
        a = a_s + (a_g - a_s) * t
        pitch = -0.05 + (to_ghost.z - -0.05) * t
        push = ramp(f, 336, 360)
        p = DOORWAY.lerp(PUSH_END, push)
        if t < 1:
            l = p + Vector((math.cos(a), math.sin(a), pitch)) * 3
        else:
            l = Vector((GHOST_XY.x, GHOST_XY.y, GHOST_HIGH + GH_H - 0.45))
        # blend the last few turning frames onto the ghost so the push-in stays locked on it
        l = l.lerp(Vector((GHOST_XY.x, GHOST_XY.y, GHOST_HIGH + GH_H - 0.45)), ramp(f, 338, 346))
    amt = min(gspeed[f] / 1.6, 1.0) if f < 312 else 0.0        # handheld shake only while they run
    shake = Vector((math.sin(f * 0.9) * 0.6 + math.sin(f * 2.3 + 1) * 0.4,
                    math.sin(f * 1.1 + 2) * 0.6 + math.sin(f * 2.9) * 0.4,
                    math.sin(f * 1.3 + 4) * 0.6 + math.sin(f * 3.7 + 3) * 0.4)) * 0.018 * amt
    key_cam(camB, f, p + shake, l, math.radians(1.2) * amt * math.sin(f * 0.7 + 0.5))
add_fill(camB)

# camera switch at 169
sc.camera = camA
for f, cam in ((F_START, camA), (CUT, camB)):
    mk = sc.timeline_markers.new(f"F_{f:03d}_{cam.name}", frame=f)
    mk.camera = cam

for win in bpy.context.window_manager.windows:
    win.scene = sc
bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("saved", BLEND, "scenes:", [s.name for s in bpy.data.scenes])
