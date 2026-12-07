# Smoke test: can headless bpy render a lit 3D scene with shadows?
import bpy, sys, time
out = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils; print("cycles:", addon_utils.enable("cycles", default_set=True, persistent=True))
sc = bpy.context.scene
print("engines:", [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items])
bpy.ops.mesh.primitive_plane_add(size=10)
bpy.ops.mesh.primitive_cube_add(location=(0, 0, 1))
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam)
cam.location = (6, -6, 5); cam.rotation_euler = (1.1, 0, 0.785); sc.camera = cam
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", 'SUN')); sc.collection.objects.link(sun)
sun.rotation_euler = (0.6, 0.2, 0.5)
sc.render.resolution_x, sc.render.resolution_y = 540, 960
sc.render.filepath = out
for eng in ("BLENDER_EEVEE",):
    try:
        sc.render.engine = eng
        if eng == "CYCLES": sc.cycles.samples = 16; sc.cycles.device = 'CPU'
        t = time.time(); sc.render.filepath = out.replace(".png", f"_{eng}.png")
        bpy.ops.render.render(write_still=True)
        print("OK", eng, round(time.time()-t, 2), "s")
    except Exception as e:
        print("FAIL", eng, e)
