"""Add Shot 2 to shot1.blend as its own scene ("Shot2", frames 1-432, 24 fps). Shot 1 is not touched.

Shot 2 shares the room, props, moonlight and hidden ghost with Shot 1 (the same objects are linked
into both scenes), and gets its own copies of everything that moves: the Girl + lantern, the Brother,
the door, and camera CAM_Shot2. Copies carry the suffix "_S2".

Run after build_shot1.py:  python build_shot2.py   (needs the `bpy` module, Blender 5.2)
No rendering is done here.
"""
import math
import os

import bpy
from mathutils import Vector, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
BLEND = os.path.join(HERE, "shot1.blend")
F_START, F_END, FPS = 1, 432, 24
S = "_S2"

bpy.ops.wm.open_mainfile(filepath=BLEND)
shot1 = bpy.data.scenes["Shot1"]

# ------------------------------------------------------------------ fresh Shot2 scene (idempotent)
if "Shot2" in bpy.data.scenes:
    old = bpy.data.scenes["Shot2"]
    for o in [o for o in old.objects if o.name.endswith(S) or o.name.startswith("CAM_Shot2")]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.scenes.remove(old)
for a in [a for a in bpy.data.actions if a.name.endswith(S) or "Shot2" in a.name]:
    bpy.data.actions.remove(a)

sc = bpy.data.scenes.new("Shot2")
sc.world = shot1.world
sc.render.fps = FPS
sc.frame_start, sc.frame_end = F_START, F_END
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"
sc.eevee.taa_render_samples = shot1.eevee.taa_render_samples

# Static set, shared with Shot 1 (not animated, so sharing changes nothing in Shot 1).
for o in shot1.objects:
    if o.name.startswith(("ENV_", "GHOST")) or o.name in ("LGT_moon", "LGT_moon_window") or (
            o.name.startswith("PROP_") and not o.name.startswith("PROP_lantern")):
        sc.collection.objects.link(o)


COPIES = {}


def copy_tree(root, new_parent=None, copy_light_data=False, skip_limbs=True):
    """Copy an object hierarchy into Shot2 without its animation."""
    c = root.copy()
    c.name = root.name + S
    if copy_light_data and c.type == "LIGHT":
        c.data = root.data.copy()
        c.data.name = root.data.name + S
    c.animation_data_clear()
    sc.collection.objects.link(c)
    COPIES[root] = c
    if new_parent is not None:
        c.parent = new_parent
        c.matrix_parent_inverse = root.matrix_parent_inverse.copy()
    for ch in root.children:
        if skip_limbs and ("_arm" in ch.name or "_hand" in ch.name):
            continue                      # Shot 2 builds the Girl's own arms and hand below
        copy_tree(ch, c, copy_light_data, skip_limbs)
    return c


girl = copy_tree(bpy.data.objects["CHAR_Girl"], copy_light_data=True)
bro = copy_tree(bpy.data.objects["CHAR_Brother"], skip_limbs=False)   # keeps his arm + hand from Shot 1
for c in COPIES.values():                 # copied constraints must point at the copies, not at Shot 1
    for con in c.constraints:
        if getattr(con, "target", None) in COPIES:
            con.target = COPIES[con.target]
door = copy_tree(bpy.data.objects["DOOR_hinge"])
# Shot 1's capsule meshes are centred on their origin (so those kids stand half in the floor).
# Shot 2's copies get their own mesh, lifted so the origin is at the feet. Shot 1 is left as it is.
for o in (girl, bro):
    zs = [v.co.z for v in o.data.vertices]
    if min(zs) < -0.01:
        o.data = o.data.copy()
        o.data.name = o.data.name + S
        lift = -min(zs)
        for v in o.data.vertices:
            v.co.z += lift

lantern = bpy.data.objects["PROP_lantern" + S]
lan_light = bpy.data.objects["LGT_lantern" + S]
for o in (girl, bro, door, lantern):
    o.rotation_mode = "XYZ"

# A small orange "hand" so the camera has something to dip onto at the door handle.
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055, segments=16, ring_count=8)
hand = bpy.context.object
for col in hand.users_collection:
    col.objects.unlink(hand)
sc.collection.objects.link(hand)
hand.name = "CHAR_Girl_hand" + S
hand.data.materials.append(bpy.data.materials["M_girl_orange"])
hand.parent = girl

# ------------------------------------------------------------------ layout (metres; room spans -3..3)
KNOB = Vector((1.28, -3.015, 1.0))            # door knob, room side
GIRL_START = Vector((0.25, -0.25, 0))          # by the table, door side
AT_DOOR = Vector((1.16, -2.63, 0))             # hand on the knob (she faces the door, -Y)
AT_WINDOW = Vector((0.1, 2.62, 0))             # hands on the window (she faces +Y)
BRO_POS = Vector((-0.38, -0.05, 0))            # crouched at the door-side edge of the table
GIRL_END = Vector((0.05, -0.33, 0))            # next to him

# Run paths (control points); the right side of the table as seen from the door is +X.
RUN_TO_DOOR = [GIRL_START, Vector((0.6, -1.2, 0)), Vector((1.05, -2.2, 0)), AT_DOOR]
RUN_TO_WINDOW = [AT_DOOR, Vector((1.35, -1.6, 0)), Vector((1.3, -0.2, 0)), Vector((1.25, 1.2, 0)),
                 Vector((0.85, 2.1, 0)), AT_WINDOW]
RUN_BACK = [AT_WINDOW, Vector((0.75, 2.05, 0)), Vector((1.25, 1.0, 0)), Vector((1.2, -0.25, 0)),
            Vector((0.65, -0.55, 0)), GIRL_END]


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
    """Point at fraction s (0..1) of the polyline's length."""
    lens = [(poly[i + 1] - poly[i]).length for i in range(len(poly) - 1)]
    target, acc = s * sum(lens), 0.0
    for i, L in enumerate(lens):
        if acc + L >= target and L > 0:
            return poly[i].lerp(poly[i + 1], (target - acc) / L)
        acc += L
    return poly[-1].copy()


def run_ease(t):
    """Quick start, steady run, short braking at the end."""
    t = min(max(t, 0.0), 1.0)
    a, b = 0.12, 0.18  # accel / decel fractions
    v = 1.0 / (1 - a / 2 - b / 2)
    if t < a:
        return v * t * t / (2 * a)
    if t > 1 - b:
        u = 1 - t
        return 1 - v * u * u / (2 * b)
    return v * (t - a / 2)


RUNS = [(1, 72, catmull(RUN_TO_DOOR)), (130, 230, catmull(RUN_TO_WINDOW)), (300, 400, catmull(RUN_BACK))]


def girl_base(f):
    for f0, f1, poly in RUNS:
        if f0 <= f <= f1:
            return along(poly, run_ease((f - f0) / (f1 - f0))), True
    if f < 130:
        return AT_DOOR.copy(), False
    if f < 300:
        return AT_WINDOW.copy(), False
    return GIRL_END.copy(), False


def ramp(f, a, b):
    t = min(max((f - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ Girl: position, facing, effort
FACE_DOOR, FACE_WINDOW = math.pi, 0.0
pos, yaw, speed = {}, {}, {}
for f in range(F_START, F_END + 1):
    pos[f], _ = girl_base(f)
for f in range(F_START, F_END + 1):
    a, b = pos[max(f - 1, F_START)], pos[min(f + 1, F_END)]
    speed[f] = (b - a).length / 2 * FPS          # m/s
prev = FACE_DOOR
for f in range(F_START, F_END + 1):
    d = pos[min(f + 2, F_END)] - pos[max(f - 2, F_START)]
    if speed[f] > 0.25:
        target = math.atan2(-d.x, d.y)
    elif 72 <= f < 140:
        target = FACE_DOOR
    elif 225 <= f < 305:
        target = FACE_WINDOW
    elif f >= 395:
        target = math.pi * 0.9                     # faces out of the room, angled slightly toward him
    else:
        target = prev
    # unwrap + damp so turns read as turns, not snaps
    while target - prev > math.pi:
        target -= 2 * math.pi
    while target - prev < -math.pi:
        target += 2 * math.pi
    prev = prev + (target - prev) * (0.35 if speed[f] > 0.25 else 0.2)
    yaw[f] = prev

for f in range(F_START, F_END + 1):
    p = pos[f].copy()
    lean_fwd = 0.0
    # running: bob + forward lean
    if speed[f] > 0.25:
        p.z = 0.05 * abs(math.sin(math.pi * f / 6))
        lean_fwd = math.radians(min(speed[f], 2.0) * 6)
    # pulling the door handle hard (72-130): rhythmic lean back away from the door
    if 72 <= f < 130:
        tug = max(0.0, math.sin(2 * math.pi * (f - 72) / 14)) * ramp(f, 72, 78) * (1 - ramp(f, 124, 130))
        p.y += 0.06 * tug
        lean_fwd = -math.radians(9) * tug
    # pushing hard on the window (230-300): rhythmic lean into it
    if 230 <= f < 300:
        push = max(0.0, math.sin(2 * math.pi * (f - 230) / 16)) * ramp(f, 230, 236) * (1 - ramp(f, 294, 300))
        p.y += 0.05 * push
        lean_fwd = math.radians(10) * push
    girl.location = p
    girl.rotation_euler = (-lean_fwd, 0, yaw[f])   # nose is +Y, so -X rotation tips her forward
    girl.keyframe_insert("location", frame=f)
    girl.keyframe_insert("rotation_euler", frame=f)

# hand: at her side; on the knob at the door, flat on the glass at the window
HAND_REST, HAND_KNOB, HAND_GLASS = Vector((-0.2, 0.12, 0.72)), Vector((-0.12, 0.38, 1.0)), Vector((-0.12, 0.3, 1.12))
LANTERN_REST, LANTERN_WINDOW = Vector((0.22, 0.18, 0.75)), Vector((0.24, 0.24, 1.05))
LANTERN_DOOR = Vector((0.26, -0.06, 0.52))      # lowered and back at her side while she pulls the door
for f in range(F_START, F_END + 1, 2):
    k = ramp(f, 66, 74) * (1 - ramp(f, 128, 136))
    w = ramp(f, 226, 234) * (1 - ramp(f, 298, 306))
    hand.location = HAND_REST.lerp(HAND_KNOB, k).lerp(HAND_GLASS, w)
    hand.keyframe_insert("location", frame=f)
    lantern.location = LANTERN_REST.lerp(LANTERN_DOOR, k).lerp(LANTERN_WINDOW, w)
    lantern.keyframe_insert("location", frame=f)

# 2) simple arms: a stretchy cylinder from each shoulder to the hand / lantern, so nothing floats
lantern_cap = bpy.data.objects["PROP_lantern_cap" + S]


def add_arm(name, shoulder, target):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=1.0, vertices=12, location=(0, 0.5, 0),
                                        rotation=(math.pi / 2, 0, 0))
    arm = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True)   # origin at the shoulder end, along +Y
    for col in arm.users_collection:
        col.objects.unlink(arm)
    sc.collection.objects.link(arm)
    arm.name = name
    arm.data.materials.append(bpy.data.materials["M_girl_orange"])
    arm.parent = girl
    arm.location = shoulder
    c = arm.constraints.new("STRETCH_TO")
    c.target = target
    c.rest_length = 1.0
    c.volume = "NO_VOLUME"
    c.keep_axis = "PLANE_Z"
    return arm


add_arm("CHAR_Girl_armL" + S, Vector((-0.16, 0.02, 1.0)), hand)
add_arm("CHAR_Girl_armR" + S, Vector((0.16, 0.02, 1.0)), lantern_cap)

# lantern flickers a little while she is at the window
BASE_E = lan_light.data.energy
for f in range(F_START, F_END + 1):
    w = ramp(f, 228, 236) * (1 - ramp(f, 296, 304))
    n = 0.55 * math.sin(f * 1.7) + 0.3 * math.sin(f * 4.3 + 1.0) + 0.15 * math.sin(f * 9.1 + 2.0)
    lan_light.data.energy = BASE_E * (1 + 0.35 * w * n)
    lan_light.data.keyframe_insert("energy", frame=f)

# door: shut all shot; just rattles in the frame while she pulls (it never opens)
for f in range(F_START, F_END + 1, 2):
    tug = max(0.0, math.sin(2 * math.pi * (f - 72) / 14)) if 74 <= f < 128 else 0.0
    door.rotation_euler = (0, 0, math.radians(0.8) * tug)
    door.keyframe_insert("rotation_euler", index=2, frame=f)

# ------------------------------------------------------------------ Brother: crouched, turning to watch her
bro.location = BRO_POS
bro.scale = (1.0, 1.0, 0.62)
bpy.data.objects["CHAR_Brother_hand" + S].scale = (1.0, 1.0, 1 / 0.62)   # keep his hand round while crouched
bro.keyframe_insert("location", frame=F_START)
prev = math.atan2(-(GIRL_START - BRO_POS).x, (GIRL_START - BRO_POS).y)
for f in range(F_START, F_END + 1, 2):
    d = pos[f] - BRO_POS
    target = math.atan2(-d.x, d.y)
    while target - prev > math.pi:
        target -= 2 * math.pi
    while target - prev < -math.pi:
        target += 2 * math.pi
    prev += (target - prev) * 0.25            # lags a little behind her, like he's watching
    bro.rotation_euler = (0, 0, prev)
    bro.keyframe_insert("rotation_euler", index=2, frame=f)
    # small anxious sway
    bro.location.z = 0.0
    bro.location.x = BRO_POS.x + 0.01 * math.sin(f * 0.21)
    bro.keyframe_insert("location", index=0, frame=f)

# ------------------------------------------------------------------ Camera CAM_Shot2 (one continuous take)
cam_data = bpy.data.cameras.new("CAM_Shot2")
cam_data.lens = 22
cam = bpy.data.objects.new("CAM_Shot2", cam_data)
sc.collection.objects.link(cam)
sc.camera = cam


def fwd_of(f):
    return Vector((-math.sin(yaw[f]), math.cos(yaw[f]), 0))


HANDLE_CAM, HANDLE_LOOK = Vector((2.15, -2.45, 0.78)), Vector((1.26, -2.98, 0.95))   # her hand side, low and close on the knob
WINDOW_CAM, WINDOW_LOOK = Vector((1.0, 1.45, 1.05)), Vector((0.15, 2.8, 0.85))  # on her way back, ready to lead


def end_frame_pose():
    """Two-shot: look across the line between the kids so neither hides the other."""
    mid = (GIRL_END + BRO_POS) / 2
    side = BRO_POS - GIRL_END
    perp = Vector((side.y, -side.x, 0)).normalized()
    if perp.y > 0:            # stay on the door side of the table
        perp = -perp
    return mid + perp * 1.9 + Vector((0, 0, 1.0)), Vector((mid.x, mid.y, 0.6))


END_CAM, END_LOOK = end_frame_pose()

def travel_dir(f):
    d = pos[min(f + 10, F_END)] - pos[max(f - 2, F_START)]
    d.z = 0
    return d.normalized() if d.length > 0.05 else fwd_of(f)


raw_p, raw_l = {}, {}
for f in range(F_START, F_END + 1):
    g, fw = pos[f], fwd_of(f)
    right = Vector((fw.y, -fw.x, 0))
    follow_p = g - fw * 1.5 + Vector((0.35, 0, 1.0))   # behind her, kept on the east (run) side so it never crosses her
    follow_l = g + fw * 1.2 + Vector((0, 0, 0.55))
    lead_p = g + travel_dir(f) * 1.35 + Vector((0, 0, 1.0))  # ahead of her (where she is about to run)
    lead_l = g + Vector((0, 0, 0.8))
    w_handle = ramp(f, 60, 76) * (1 - ramp(f, 136, 156))   # hold until she has run clear
    w_window = ramp(f, 214, 232) * (1 - ramp(f, 296, 312))
    w_lead = ramp(f, 300, 318)
    w_end = ramp(f, 360, 402)
    p = follow_p.lerp(lead_p, w_lead)
    l = follow_l.lerp(lead_l, w_lead)
    p, l = p.lerp(HANDLE_CAM, w_handle), l.lerp(HANDLE_LOOK, w_handle)
    p, l = p.lerp(WINDOW_CAM, w_window), l.lerp(WINDOW_LOOK, w_window)
    # as she breaks away from the door and from the window, keep the lens on her
    w_her = max(ramp(f, 122, 132) * (1 - ramp(f, 142, 152)), ramp(f, 288, 298) * (1 - ramp(f, 312, 322)))
    l = l.lerp(g + Vector((0, 0, 0.7)), w_her)
    p, l = p.lerp(END_CAM, w_end), l.lerp(END_LOOK, w_end)
    p.x, p.y = max(-2.8, min(2.8, p.x)), max(-2.8, min(2.8, p.y))
    raw_p[f], raw_l[f] = p, l


def smooth(d, r):
    out = {}
    for f in d:
        acc, n = Vector((0, 0, 0)), 0
        for k in range(f - r, f + r + 1):
            if k in d:
                acc += d[k]
                n += 1
        out[f] = acc / n
    return out


cam_p, cam_l = smooth(raw_p, 6), smooth(raw_l, 6)

for f in range(F_START, F_END + 1):
    # handheld shake while she runs; settles at the door and the window
    amt = min(speed[f] / 1.6, 1.0)
    shake = Vector((math.sin(f * 0.9) * 0.6 + math.sin(f * 2.3 + 1) * 0.4,
                    math.sin(f * 1.1 + 2) * 0.6 + math.sin(f * 2.9) * 0.4,
                    math.sin(f * 1.3 + 4) * 0.6 + math.sin(f * 3.7 + 3) * 0.4)) * 0.018 * amt
    p = cam_p[f] + shake
    look = cam_l[f] - p
    q = look.to_track_quat("-Z", "Y")
    roll = math.radians(1.2) * amt * math.sin(f * 0.7 + 0.5)
    q = q @ Quaternion((0, 0, 1), roll)
    cam.location = p
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = q
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_quaternion", frame=f)

bpy.ops.object.light_add(type="POINT")
fill = bpy.context.object
for col in fill.users_collection:
    col.objects.unlink(fill)
sc.collection.objects.link(fill)
fill.name = "LGT_fill_S2"
fill.data.name = "LGT_fill_S2"
fill.data.color = (0.55, 0.65, 1.0)        # moonlight tone, so it reads as bounce, not a new source
fill.data.energy = 30                      # same fill as Shots 1 and 3
fill.data.shadow_soft_size = 0.6
fill.parent = cam
fill.location = (0.25, 0.35, 0.2)           # just above and beside the lens (camera local space)

# ------------------------------------------------------------------ make Shot2 / CAM_Shot2 active and save
for win in bpy.context.window_manager.windows:
    win.scene = sc
bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("saved", BLEND, "scenes:", [s.name for s in bpy.data.scenes])
