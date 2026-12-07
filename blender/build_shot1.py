"""Build the haunted-room scene and Shot 1 (frames 1-288, 24 fps) as simple grey shapes.

Run: python build_shot1.py            (needs the `bpy` module, Blender 5.2)
Writes shot1.blend next to this script. Render with render_shot.py Shot1 <out.mp4>.
"""
import math
import os

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
BLEND = os.path.join(HERE, "shot1.blend")

FPS, F_START, F_END = 24, 1, 288
ROOM_X, ROOM_Y, ROOM_H, WALL_T = 3.0, 3.0, 3.0, 0.15  # room spans -3..3 in X and Y
DOOR_X, DOOR_W, DOOR_H = 0.9, 1.0, 2.1                 # door in the south wall (y = -3)
WIN_X, WIN_W, WIN_Z0, WIN_Z1 = 0.0, 1.4, 1.0, 2.3       # window in the north wall (y = +3)

# ---------------------------------------------------------------- reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Shot1"
scene.render.fps = FPS
scene.frame_start, scene.frame_end = F_START, F_END


def mat(name, color, rough=0.8, emit=None, strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m


GREY = mat("M_grey", (0.35, 0.35, 0.35))
GREY_DARK = mat("M_grey_dark", (0.18, 0.18, 0.18))
GREY_LIGHT = mat("M_grey_light", (0.55, 0.55, 0.55))
ORANGE = mat("M_girl_orange", (0.9, 0.35, 0.05), 0.6)
TEAL = mat("M_brother_teal", (0.05, 0.55, 0.55), 0.6)
LANTERN_GLOW = mat("M_lantern_glow", (1.0, 0.55, 0.15), 0.4, (1.0, 0.5, 0.12), 6.0)
GHOST_M = mat("M_ghost", (0.85, 0.9, 1.0), 0.5, (0.75, 0.85, 1.0), 1.2)   # pale white, same ghost in every shot
EYE_M = mat("M_ghost_eye", (0.01, 0.01, 0.01))


def box(name, center, size, m=GREY):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m)
    return o


def capsule(name, height, radius, m):
    """Capsule standing on its origin (origin at the feet)."""
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=height - 2 * radius,
                                        location=(0, 0, height / 2), vertices=32)
    body = bpy.context.object
    caps = [body]
    for z in (radius, height - radius):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=(0, 0, z), segments=32, ring_count=16)
        caps.append(bpy.context.object)
    for o in caps:
        o.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    # The joined mesh is centred on the cylinder's origin (height/2): move it so the origin is at the feet.
    for v in body.data.vertices:
        v.co.z += height / 2
    body.location = (0, 0, 0)
    body.name = name
    body.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    # small grey "nose" so the facing direction reads
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, radius * 0.95, height - radius * 1.1))
    nose = bpy.context.object
    nose.name = name + "_nose"
    nose.scale = (radius * 0.35, radius * 0.3, radius * 0.25)
    nose.data.materials.append(GREY_LIGHT)
    nose.parent = body
    return body


# ---------------------------------------------------------------- room
box("ENV_floor", (0, 0, -0.05), (2 * ROOM_X + 2 * WALL_T, 2 * ROOM_Y + 2 * WALL_T, 0.1), GREY_DARK)
box("ENV_ceiling", (0, 0, ROOM_H + 0.05), (2 * ROOM_X + 2 * WALL_T, 2 * ROOM_Y + 2 * WALL_T, 0.1), GREY_DARK)
wy = ROOM_Y + WALL_T / 2
wx = ROOM_X + WALL_T / 2
box("ENV_wall_west", (-wx, 0, ROOM_H / 2), (WALL_T, 2 * ROOM_Y, ROOM_H))
box("ENV_wall_east", (wx, 0, ROOM_H / 2), (WALL_T, 2 * ROOM_Y, ROOM_H))
# south wall with doorway
dl, dr = DOOR_X - DOOR_W / 2, DOOR_X + DOOR_W / 2
box("ENV_wall_south_L", ((-ROOM_X - WALL_T + dl) / 2, -wy, ROOM_H / 2), (dl + ROOM_X + WALL_T, WALL_T, ROOM_H))
box("ENV_wall_south_R", ((ROOM_X + WALL_T + dr) / 2, -wy, ROOM_H / 2), (ROOM_X + WALL_T - dr, WALL_T, ROOM_H))
box("ENV_wall_south_top", (DOOR_X, -wy, (DOOR_H + ROOM_H) / 2), (DOOR_W, WALL_T, ROOM_H - DOOR_H))
# north wall with window
wl, wr = WIN_X - WIN_W / 2, WIN_X + WIN_W / 2
box("ENV_wall_north_L", ((-ROOM_X - WALL_T + wl) / 2, wy, ROOM_H / 2), (wl + ROOM_X + WALL_T, WALL_T, ROOM_H))
box("ENV_wall_north_R", ((ROOM_X + WALL_T + wr) / 2, wy, ROOM_H / 2), (ROOM_X + WALL_T - wr, WALL_T, ROOM_H))
box("ENV_wall_north_bottom", (WIN_X, wy, WIN_Z0 / 2), (WIN_W, WALL_T, WIN_Z0))
box("ENV_wall_north_top", (WIN_X, wy, (WIN_Z1 + ROOM_H) / 2), (WIN_W, WALL_T, ROOM_H - WIN_Z1))
box("ENV_window_bar_v", (WIN_X, wy, (WIN_Z0 + WIN_Z1) / 2), (0.05, 0.06, WIN_Z1 - WIN_Z0), GREY_DARK)
box("ENV_window_bar_h", (WIN_X, wy, (WIN_Z0 + WIN_Z1) / 2), (WIN_W, 0.06, 0.05), GREY_DARK)
# hallway floor outside the door so the kids walk in on something
box("ENV_hall_floor", (DOOR_X, -ROOM_Y - 1.2, -0.05), (2.0, 2.2, 0.1), GREY_DARK)
box("ENV_hall_floor_far", (DOOR_X, -7.3, -0.05), (2.0, 4.0, 0.1), GREY_DARK)   # the dark hallway beyond

# ---------------------------------------------------------------- props
TABLE_C = Vector((0.0, 0.55, 0.0))
box("PROP_table_top", (TABLE_C.x, TABLE_C.y, 0.73), (1.4, 0.8, 0.05), GREY_LIGHT)
for i, (sx, sy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1)]):
    box(f"PROP_table_leg_{i}", (TABLE_C.x + sx * 0.62, TABLE_C.y + sy * 0.33, 0.355), (0.06, 0.06, 0.71), GREY_LIGHT)
box("PROP_chair_seat", (-1.05, 0.6, 0.45), (0.45, 0.45, 0.05))
box("PROP_chair_back", (-1.25, 0.6, 0.75), (0.05, 0.45, 0.6))
box("PROP_cabinet", (2.55, 2.4, 0.9), (0.6, 0.9, 1.8))
box("PROP_shelf", (-2.8, -1.2, 1.4), (0.3, 1.5, 0.05))
box("PROP_box", (-2.5, 2.3, 0.3), (0.6, 0.6, 0.6))

# ---------------------------------------------------------------- door (origin on the hinge)
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(dl, -ROOM_Y - WALL_T / 2, 0))
door_hinge = bpy.context.object
door_hinge.name = "DOOR_hinge"
door = box("DOOR_panel", (dl + DOOR_W / 2, -ROOM_Y - WALL_T / 2, DOOR_H / 2), (DOOR_W - 0.02, 0.05, DOOR_H - 0.02), GREY_LIGHT)
door.parent = door_hinge
door.matrix_parent_inverse = door_hinge.matrix_world.inverted()
box("DOOR_knob", (dl + DOOR_W - 0.12, -ROOM_Y - WALL_T / 2 + 0.06, 1.0), (0.06, 0.06, 0.06), GREY_DARK).parent = door
bpy.data.objects["DOOR_knob"].matrix_parent_inverse = door.matrix_world.inverted()

# Door: open (swung into the room) until 224, slams shut at 230 with a small rebound.
OPEN = math.radians(100)
for f, ang in [(1, OPEN), (224, OPEN), (230, 0.0), (233, math.radians(4)), (237, 0.0)]:
    door_hinge.rotation_euler = (0, 0, ang)
    door_hinge.keyframe_insert("rotation_euler", index=2, frame=f)

# ---------------------------------------------------------------- kids
GIRL_H, BRO_H = 1.30, 1.15
girl = capsule("CHAR_Girl", GIRL_H, 0.2, ORANGE)
bro = capsule("CHAR_Brother", BRO_H, 0.18, TEAL)

# lantern: child of the girl, held out to her right-front
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
lantern = bpy.context.object
lantern.name = "PROP_lantern"
lantern.parent = girl
bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.16, vertices=16)
glass = bpy.context.object
glass.name = "PROP_lantern_glass"
glass.data.materials.append(LANTERN_GLOW)
glass.parent = lantern
bpy.ops.mesh.primitive_cylinder_add(radius=0.085, depth=0.03, location=(0, 0, 0.095), vertices=16)
cap = bpy.context.object
cap.name = "PROP_lantern_cap"
cap.data.materials.append(GREY_DARK)
cap.parent = lantern
bpy.ops.object.light_add(type="POINT", location=(0, 0, 0))
lan_light = bpy.context.object
lan_light.name = "LGT_lantern"
lan_light.data.color = (1.0, 0.55, 0.2)
lan_light.data.energy = 150
lan_light.data.shadow_soft_size = 0.05
lan_light.parent = lantern

LANTERN_LOW = Vector((0.22, 0.18, 0.75))   # arm's length, waist height (girl local space)
LANTERN_HIGH = Vector((0.22, 0.22, 1.2))   # raised to head height
for f, p in [(1, LANTERN_LOW), (96, LANTERN_LOW), (150, LANTERN_HIGH)]:
    lantern.location = p
    lantern.keyframe_insert("location", frame=f)

# Simple arms: a hand at her side, and stretchy cylinders from each shoulder to the hand / the lantern.
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.055, segments=16, ring_count=8)
hand = bpy.context.object
hand.name = "CHAR_Girl_hand"
hand.data.materials.append(ORANGE)
hand.parent = girl
hand.location = (-0.2, 0.12, 0.72)


def add_arm(name, shoulder, target, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=1.0, vertices=12, location=(0, 0.5, 0),
                                        rotation=(math.pi / 2, 0, 0))
    arm = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True)   # origin at the shoulder end, along +Y
    arm.name = name
    arm.data.materials.append(ORANGE)
    arm.parent = parent or target.parent
    arm.location = shoulder
    c = arm.constraints.new("STRETCH_TO")
    c.target = target
    c.rest_length = 1.0
    c.volume = "NO_VOLUME"
    c.keep_axis = "PLANE_Z"
    return arm


add_arm("CHAR_Girl_armL", (-0.16, 0.02, 1.0), hand, girl)
add_arm("CHAR_Girl_armR", (0.16, 0.02, 1.0), cap, girl)

# Brother: a hand resting at his side and an arm, like the Girl's (Shot 3 animates his hand)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, segments=16, ring_count=8)
bro_hand = bpy.context.object
bro_hand.name = "CHAR_Brother_hand"
bro_hand.data.materials.append(TEAL)
bro_hand.parent = bro
bro_hand.location = (0.2, 0.06, 0.6)
add_arm("CHAR_Brother_arm", (0.15, 0.02, 0.88), bro_hand).data.materials[0] = TEAL

# Paths: walk in from the doorway, stop just in front of the table (door side), face the window (+Y).
FACE_WINDOW = 0.0  # capsule "nose" points +Y at rotation 0
GIRL_PATH = [(1, (DOOR_X, -ROOM_Y - 1.0)), (30, (DOOR_X - 0.05, -ROOM_Y + 0.1)),
             (70, (0.6, -1.4)), (96, (0.2, -0.75))]
# Brother: half a step behind her, on her left (-X when facing +Y).
BRO_PATH = [(1, (DOOR_X - 0.2, -ROOM_Y - 1.55)), (34, (DOOR_X - 0.2, -ROOM_Y - 0.3)),
            (74, (0.45, -1.75)), (96, (-0.25, -1.1)), (150, (-0.12, -0.98))]


def key_path(obj, path, hold_until=F_END):
    for i, (f, (x, y)) in enumerate(path):
        obj.location = (x, y, 0)
        obj.keyframe_insert("location", frame=f)
        # face the direction of travel while walking, the window once stopped
        if i + 1 < len(path) and f < 90:
            nx, ny = path[i + 1][1]
            yaw = math.atan2(-(nx - x), ny - y)
        else:
            yaw = FACE_WINDOW
        obj.rotation_euler = (0, 0, yaw)
        obj.keyframe_insert("rotation_euler", index=2, frame=f)
    obj.rotation_euler = (0, 0, FACE_WINDOW)
    obj.keyframe_insert("rotation_euler", index=2, frame=hold_until)


key_path(girl, GIRL_PATH)
key_path(bro, BRO_PATH)

# Walk bob (frames 1-96): little hops every 12 frames, layered on the Z channel.
for obj in (girl, bro):
    for f in range(1, 97, 6):
        obj.location.z = 0.03 if (f // 6) % 2 else 0.0
        obj.keyframe_insert("location", index=2, frame=f)
    # stand still, then the scared jump around frame 160, then still and close together
    for f, z in [(97, 0.0), (155, 0.0), (158, -0.04), (162, 0.18), (166, 0.0), (169, -0.03), (172, 0.0), (F_END, 0.0)]:
        obj.location.z = z
        obj.keyframe_insert("location", index=2, frame=f)

# Frames 230-288: huddle closer after the slam.
bro.location = (-0.12, -0.98, 0)
bro.keyframe_insert("location", index=0, frame=232)
bro.keyframe_insert("location", index=1, frame=232)
bro.location = (-0.02, -0.92, 0)
bro.keyframe_insert("location", index=0, frame=244)
bro.keyframe_insert("location", index=1, frame=244)

# ---------------------------------------------------------------- the ghost: one design for every shot
# A pale white capsule with two black eyes. Here it lurks, hidden from the render, in the corner by the
# cabinet; Shot 3 copies it and lets it rise up in the window.
GHOST_H, GHOST_R = 1.5, 0.32
gb = capsule("GHOST", GHOST_H, GHOST_R, GHOST_M)
bpy.data.objects.remove(bpy.data.objects["GHOST_nose"], do_unlink=True)
ghost_parts = [gb]
for sx, side in ((-1, "L"), (1, "R")):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, segments=16, ring_count=8)
    eye = bpy.context.object
    eye.name = f"GHOST_eye_{side}"
    eye.data.materials.append(EYE_M)
    eye.parent = gb
    eye.location = (sx * 0.11, GHOST_R * 0.92, GHOST_H - GHOST_R * 1.05)   # on its front (+Y)
    eye.scale = (1, 0.5, 1.4)
    ghost_parts.append(eye)
gb.location = (2.5, 1.45, 0.1)
gb.rotation_euler = (0, 0, math.radians(135))       # facing into the room
for o in ghost_parts:
    o.hide_render = True

# ---------------------------------------------------------------- lights
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.01, 0.015, 0.03, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

bpy.ops.object.light_add(type="SUN", location=(0, 6, 5))
moon = bpy.context.object
moon.name = "LGT_moon"
moon.data.color = (0.45, 0.6, 1.0)
moon.data.energy = 2.5
moon.data.angle = math.radians(1.5)
moon.rotation_euler = (math.radians(55), 0, math.radians(180))  # shines in through the north window

bpy.ops.object.light_add(type="SPOT", location=(0, 3.6, 2.3))
moon_fill = bpy.context.object
moon_fill.name = "LGT_moon_window"
moon_fill.data.color = (0.45, 0.6, 1.0)
moon_fill.data.energy = 250
moon_fill.data.spot_size = math.radians(70)
moon_fill.data.spot_blend = 0.6
moon_fill.rotation_euler = (math.radians(60), 0, math.radians(180))

# ---------------------------------------------------------------- camera CAM_Shot1
cam_data = bpy.data.cameras.new("CAM_Shot1")
cam_data.lens = 22                     # same lens family as Shots 2 and 3
cam = bpy.data.objects.new("CAM_Shot1", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

# soft moonlight-coloured fill that travels with the camera (same as Shots 2 and 3)
bpy.ops.object.light_add(type="POINT")
cam_fill = bpy.context.object
cam_fill.name = cam_fill.data.name = "LGT_fill_Shot1"
cam_fill.data.color = (0.55, 0.65, 1.0)
cam_fill.data.energy = 30
cam_fill.data.shadow_soft_size = 0.6
cam_fill.parent = cam
cam_fill.location = (0.25, 0.35, 0.2)

# Aim target: rides between the two kids so the camera always points at them.
bpy.ops.object.empty_add(type="SPHERE", radius=0.1)
aim = bpy.context.object
aim.name = "CAM_Shot1_aim"
# Around the slam the aim leans a little toward the door so it is in frame while the kids stay in shot.
DOOR_C = Vector((DOOR_X, -ROOM_Y, 0.75))
for f, lean in [(1, 0), (30, 0), (60, 0), (96, 0), (150, 0), (195, 0), (214, 0.52), (252, 0.52), (280, 0.1), (288, 0.1)]:
    scene.frame_set(f)
    mid = (girl.matrix_world.translation + bro.matrix_world.translation) / 2
    mid.z = 0.75
    aim.location = mid.lerp(DOOR_C, lean)
    aim.keyframe_insert("location", frame=f)
scene.frame_set(1)
tt = cam.constraints.new("TRACK_TO")
tt.target = aim
tt.track_axis = "TRACK_NEGATIVE_Z"
tt.up_axis = "UP_Y"

# Half circle around the table: window corner (NW) -> past the window -> past the east wall -> door corner.
ORBIT_C, RADIUS, CAM_Z = Vector((0.0, -0.2, 0.0)), 2.55, 1.5
ANG_START, ANG_SLAM, ANG_END = 135.0, -32.0, -48.0   # degrees; at the slam the camera is passing the door


def cam_angle(f):
    if f <= 230:
        return ANG_START + (ANG_SLAM - ANG_START) * (f - 1) / 229
    return ANG_SLAM + (ANG_END - ANG_SLAM) * (f - 230) / 58


for f in list(range(1, 230, 8)) + [230] + list(range(238, 288, 8)) + [288]:
    a = math.radians(cam_angle(f))
    cam.location = (ORBIT_C.x + RADIUS * math.cos(a), ORBIT_C.y + RADIUS * math.sin(a), CAM_Z)
    cam.keyframe_insert("location", frame=f)

# linear interpolation on the orbit keys = steady speed, no ease in/out jumps
from bpy_extras.anim_utils import action_get_channelbag_for_slot
ad = cam.animation_data
for fc in action_get_channelbag_for_slot(ad.action, ad.action_slot).fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"

# ---------------------------------------------------------------- render settings
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"
scene.eevee.taa_render_samples = 16

bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("saved", BLEND)
