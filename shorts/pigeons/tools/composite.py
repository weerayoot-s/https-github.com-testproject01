"""Upscale rendered frames to 1080x1920, burn in captions, mux with the mix -> H.264 MP4.

  python tools/composite.py FRAMES_DIR AUDIO.wav OUT.mp4 [--start F] [--end F]

Frames are FRAMES_DIR/fNNNNN.png (frame 1 = film time 0).  Captions come from
captions/captions.json.  A missing frame stops the run (nothing is invented).
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TL = json.load(open(os.path.join(ROOT, 'timeline', 'timeline.json')))
FPS = TL['fps']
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
frames_dir, audio, out = pos
f0 = int(opts.get('start', 1))
f1 = int(opts.get('end', TL['frames']))
W, H = 1080, 1920
CAPS = json.load(open(os.path.join(ROOT, 'captions', 'captions.json')))
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 46)
CAP_Y = 1455            # caption centre line: below faces, above the platform UI zone
HILITE = (255, 214, 92)


def caption_layer(t):
    c = next((c for c in CAPS if c['start'] <= t < c['end']), None)
    if c is None:
        return None
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    words = [w['w'] for w in c['words']]
    space = d.textlength(' ', font=FONT)
    widths = [d.textlength(w, font=FONT) for w in words]
    total = sum(widths) + space * (len(words) - 1)
    x = (W - total) / 2
    asc, desc = FONT.getmetrics()
    y = CAP_Y - (asc + desc) / 2
    pad_x, pad_y = 26, 14
    # fade in/out 0.1 s
    a = min(1.0, (t - c['start']) / 0.1, (c['end'] - t) / 0.1)
    box_a = int(150 * a)
    d.rounded_rectangle([x - pad_x, y - pad_y, x + total + pad_x, y + asc + desc + pad_y], radius=22,
                        fill=(16, 14, 12, box_a))
    for w, wd, ws in zip(words, widths, c['words']):
        col = HILITE if ws['s'] <= t < ws['e'] + 0.08 else (255, 255, 255)
        d.text((x, y), w, font=FONT, fill=(*col, int(255 * a)))
        x += wd + space
    return layer


ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                       '-r', str(FPS), '-i', '-', '-ss', f'{(f0 - 1) / FPS:.4f}', '-t', f'{(f1 - f0 + 1) / FPS:.4f}',
                       '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
                       '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2', '-movflags', '+faststart',
                       '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', out], stdin=subprocess.PIPE)
for f in range(f0, f1 + 1):
    p = os.path.join(frames_dir, f'f{f:05d}.png')
    if not os.path.exists(p):
        ff.stdin.close()
        ff.wait()
        sys.exit(f'missing frame {p}')
    im = Image.open(p).convert('RGB')
    if im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=2))
    cap = caption_layer((f - 1) / FPS)
    if cap is not None:
        im = Image.alpha_composite(im.convert('RGBA'), cap).convert('RGB')
    ff.stdin.write(im.tobytes())
ff.stdin.close()
ff.wait()
print('wrote', out, 'exit', ff.returncode)
