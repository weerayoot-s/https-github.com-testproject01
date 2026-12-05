"""Render frames of scenes/pigeons.blend.

  python scenes/render_frames.py OUT_DIR START END [STEP] [--pct 100] [--samples 12] [--times 1.0,12.5]

Frame f shows film time (f - 1) / 30.  Existing frames are skipped, so the command can be
re-run to resume an interrupted render.
"""
import os
import sys
import time

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
args = sys.argv[1:]
opts = {}
pos = []
i = 0
while i < len(args):
    if args[i].startswith('--'):
        opts[args[i][2:]] = args[i + 1]
        i += 2
    else:
        pos.append(args[i])
        i += 1
out = os.path.abspath(pos[0])
os.makedirs(out, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT, 'scenes', 'pigeons.blend'))
scene = bpy.context.scene
fps = scene.render.fps
if 'times' in opts:
    frames = [int(round(float(x) * fps)) + 1 for x in opts['times'].split(',')]
else:
    a, b = int(pos[1]), int(pos[2])
    step = int(pos[3]) if len(pos) > 3 else 1
    frames = list(range(a, b + 1, step))
scene.render.resolution_percentage = int(opts.get('pct', scene.render.resolution_percentage))
scene.cycles.samples = int(opts.get('samples', scene.cycles.samples))
if 'threads' in opts:
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = int(opts['threads'])
for f in frames:
    path = os.path.join(out, f'f{f:05d}.png')
    if os.path.exists(path) and not opts.get('force'):
        continue
    t0 = time.time()
    scene.frame_set(f)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f'frame {f} t={(f - 1) / fps:.2f}s {time.time() - t0:.1f}s', flush=True)
