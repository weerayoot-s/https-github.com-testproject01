# The Pigeons That Invented Rituals — editable project

A ~80 s vertical (1080 × 1920, 30 fps) animated Short: flat 2D characters inside a 3D Blender set.

## Pipeline (run from this folder)

| Step | Command | Output |
|---|---|---|
| 1. Timeline (edit shots, camera, cues here) | `python3 tools/plan.py` | `timeline/timeline.json` |
| 2. Drawn art (heads, hands, pigeons, dials, chalk) | `/home/user/venv_bpy/bin/python tools/make_art.py` | `assets/drawn/*.png` |
| 3. Blender scene | `/home/user/venv_bpy/bin/python scenes/build_scene.py` | `scenes/pigeons.blend` |
| 4. Render frames (resumable) | `/home/user/venv_bpy/bin/python scenes/render_frames.py renders/v001/frames 1 2400` | `renders/vNNN/frames/fNNNNN.png` |
| 5. Audio mix | `/home/user/venv_bpy/bin/python tools/mix_audio.py audio/mix_v001.wav` | mix + stems |
| 6. Captions | `python3 tools/captions.py` | `captions/captions.{json,srt,ass}` |
| 7. Composite + encode | `/home/user/venv_bpy/bin/python tools/composite.py renders/v001/frames audio/mix_v001.wav exports/pigeons_v001.mp4` | MP4 |

Frame `f` shows film time `(f − 1) / 30` s. Every motion is computed from that time and baked
into the .blend, so any single frame or range can be re-rendered on its own.

## Changing a shot

* **Camera / cut timing**: edit the `cam(...)` keys in `tools/plan.py` (times are tied to spoken
  words with `at('word', n)`), then repeat steps 1, 3, and re-render only the affected frame range
  into a new `renders/vNNN` folder.
* **Character states** (pigeon actions, expressions, Skinner's lean): `P1`, `SHELF`, `SKINNER`, … in
  `tools/plan.py`.
* **Set dressing, lights, materials**: `scenes/build_scene.py`.
* **Sound**: cue list in `tools/plan.py` (`SFX`), levels in `tools/mix_audio.py`.

## Requirements

Blender as a Python module (`bpy` 5.x) with Pillow, numpy, soundfile and pyloudnorm in the same
venv; ffmpeg. Rendering is Cycles on CPU (720 × 1280, OIDN denoise, motion blur, depth of field),
upscaled to 1080 × 1920 in the compositor.

## Sources

See `assets/sfx/SOURCES.md` (narration, music and sound-effect provenance) and
`script/script.md` (script and fact-check notes).
