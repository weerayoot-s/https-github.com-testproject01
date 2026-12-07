# Character sheet from the three still sets (turnaround, faces, poses) of a story.
# python3 tools/sheet.py <out_dir> <out.jpg> <name1> <name2> ...   (names = outName given to tools/still.js; each row = one set)
import sys, glob
from PIL import Image
od, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
rows = [[Image.open(f) for f in sorted(glob.glob(f'{od}/{n}_[0-9][0-9].jpg'))] for n in names]
rows = [r for r in rows if r]
W = 2160; strips = []
for r in rows:
    w = W // len(r); h = round(r[0].height * w / r[0].width); s = Image.new('RGB', (W, h))
    for i, im in enumerate(r): s.paste(im.resize((w, h), Image.LANCZOS), (i * w, 0))
    strips.append(s)
S = Image.new('RGB', (W, sum(s.height for s in strips))); y = 0
for s in strips: S.paste(s, (0, y)); y += s.height
S.save(out, quality=90); print(out, S.size)
