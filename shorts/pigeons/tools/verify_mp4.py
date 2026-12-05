"""Check a finished MP4: streams, full decode, loudness, and a contact sheet around cuts and the ending.

  python tools/verify_mp4.py exports/pigeons_v001.mp4 [SHEET.png]
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TL = json.load(open(os.path.join(ROOT, 'timeline', 'timeline.json')))
mp4 = sys.argv[1]
sheet = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(mp4)[0] + '_check.png'

info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4],
                                 capture_output=True, text=True, check=True).stdout)
for s in info['streams']:
    if s['codec_type'] == 'video':
        print(f"video: {s['codec_name']} {s['width']}x{s['height']} {s['r_frame_rate']} fps, {s.get('nb_frames')} frames, "
              f"{float(s['duration']):.3f} s, {s['pix_fmt']}")
    else:
        print(f"audio: {s['codec_name']} {s['sample_rate']} Hz {s['channels']} ch, {float(s['duration']):.3f} s")
print(f"container: {float(info['format']['duration']):.3f} s, {int(info['format']['size']) / 1e6:.1f} MB")

# decode every frame
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-map', '0:v', '-f', 'null', '-'], capture_output=True, text=True)
cnt = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries',
                      'stream=nb_read_frames', '-of', 'csv=p=0', mp4], capture_output=True, text=True).stdout.strip()
print(f"decoded frames: {cnt}, decode errors: {'none' if not r.stderr.strip() else r.stderr.strip()[:300]}")
# loudness
r = subprocess.run(['ffmpeg', '-v', 'info', '-i', mp4, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True)
summ = r.stderr[r.stderr.rfind('Summary:'):]
lines = [l.strip() for l in summ.splitlines() if l.strip().startswith(('I:', 'LRA:', 'Peak:'))]
print('loudness:', ' | '.join(lines))

# contact sheet: around each cut, and the ending
times = []
for c in TL['cuts']:
    times += [c - 0.1, c + 0.1]
dur = float(info['format']['duration'])
times += [dur - 3.0, dur - 1.5, dur - 0.5, dur - 2.5 / 30]   # last one = final frame
thumbs = []
for t in times:
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', mp4, '-frames:v', '1', '-f', 'image2pipe',
                        '-vcodec', 'png', '-'], capture_output=True).stdout
    from io import BytesIO
    im = Image.open(BytesIO(p)).convert('RGB').resize((216, 384))
    ImageDraw.Draw(im).text((4, 4), f'{t:.2f}s', fill=(255, 255, 0))
    thumbs.append(im)
cols = 6
rows = -(-len(thumbs) // cols)
S = Image.new('RGB', (cols * 216, rows * 384))
for i, im in enumerate(thumbs):
    S.paste(im, ((i % cols) * 216, (i // cols) * 384))
S.save(sheet)
print('sheet:', sheet)
