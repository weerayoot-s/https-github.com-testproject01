"""Render CAM_Shot1 of shot1.blend with EEVEE to shot1_orbit_v2.mp4 (1920x1080, 24 fps, frames 1-288).

Run: python render_shot1.py [first last]   (optional range for a partial test render)
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, "shot1.blend"))
s = bpy.context.scene
s.camera = bpy.data.objects["CAM_Shot1"]
s.render.engine = "BLENDER_EEVEE"
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 1920, 1080, 100
s.render.fps = 24
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
s.frame_start, s.frame_end = (int(args[0]), int(args[1])) if args else (1, 288)
s.render.image_settings.media_type = "VIDEO"
s.render.image_settings.file_format = "FFMPEG"
s.render.ffmpeg.format = "MPEG4"
s.render.ffmpeg.codec = "H264"
s.render.ffmpeg.constant_rate_factor = "HIGH"
s.render.filepath = os.path.join(HERE, "shot1_orbit_v2.mp4" if not args else "test_render.mp4")
s.render.use_file_extension = False
bpy.ops.render.render(animation=True)
print("wrote", s.render.filepath)
