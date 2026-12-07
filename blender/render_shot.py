"""Render one shot (scene) of shot1.blend with EEVEE to an MP4 next to the .blend.

Run:  python render_shot.py <Shot1|Shot2|Shot3> <output.mp4> [percent] [samples]
      e.g.  python render_shot.py Shot1 shot1_orbit_v2.mp4          (final: 1920x1080, scene samples)
            python render_shot.py Shot3 shot3_preview.mp4 40 4     (quick preview: 768x432)

The scene is always named explicitly: the .blend opens on whichever shot was saved last, so relying
on the open scene would render the wrong shot. Camera switches (Shot 3) come from the scene's markers.
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
if len(args) < 2:
    sys.exit(__doc__)
scene_name, out = args[0], args[1]
percent = int(args[2]) if len(args) > 2 else 100
samples = int(args[3]) if len(args) > 3 else None

bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "shot1.blend"))
s = bpy.data.scenes[scene_name]
for win in bpy.context.window_manager.windows:
    win.scene = s
r = s.render
r.engine = "BLENDER_EEVEE"
r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, percent
if samples:
    s.eevee.taa_render_samples = samples
r.image_settings.media_type = "VIDEO"
r.image_settings.file_format = "FFMPEG"
r.ffmpeg.format = "MPEG4"
r.ffmpeg.codec = "H264"
r.ffmpeg.constant_rate_factor = "HIGH"
r.filepath = out if os.path.isabs(out) else os.path.join(HERE, out)
r.use_file_extension = False
bpy.ops.render.render(animation=True, scene=s.name)
print("wrote", r.filepath, "from", s.name, f"frames {s.frame_start}-{s.frame_end}")
