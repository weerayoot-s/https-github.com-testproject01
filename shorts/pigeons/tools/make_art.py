"""Code-drawn 2D art for 'The Pigeons That Invented Rituals'.

Draws (with Pillow, deterministic, no randomness without a fixed seed):
  - stickman heads with expressions (faces drawn in code), hair/hat assets composited on top
  - hands
  - the pigeon in several poses x expressions (side view, flat, facing the camera plane)
  - chalkboard diagram stages, the feeder-timer dial and the wall-clock dial
Generated costume/prop PNGs (GPT Image 2.6 via Higgsfield) are only placed, never redrawn.
Run: python tools/make_art.py   ->  writes assets/drawn/*.png
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, 'assets', 'generated')
OUT = os.path.join(ROOT, 'assets', 'drawn')
os.makedirs(OUT, exist_ok=True)

INK = (40, 36, 40, 255)
SKIN = (246, 214, 186, 255)
SKIN_SHADE = (226, 186, 158, 255)
CHALK = (238, 236, 226, 255)
CHALK_RED = (232, 120, 100, 255)
CHALK_YEL = (240, 214, 120, 255)
S = 4  # supersampling factor


def canvas(w, h):
    return Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0))


def down(im):
    return im.resize((im.width // S, im.height // S), Image.LANCZOS)


def font(size):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


# ---------------------------------------------------------------- faces
def arc_line(d, cx, cy, w, h, start, end, width, fill=INK):
    d.arc([cx - w, cy - h, cx + w, cy + h], start, end, fill=fill, width=width)


def draw_face(d, cx, cy, r, expr, look=(0, 0)):
    """Face drawn in code. r = head radius (supersampled px)."""
    ex, ey = r * 0.36, -r * 0.05
    er = r * 0.11
    lw = max(3, int(r * 0.07))
    lx, ly = look[0] * er * 0.6, look[1] * er * 0.6
    # brows
    brow = {'neutral': (0, 0), 'curious': (-0.12, 0.10), 'smug': (0.10, -0.05), 'surprised': (-0.22, 0),
            'thoughtful': (0.06, 0.08), 'smile': (-0.06, 0), 'argue': (0.16, -0.10), 'frown': (0.14, -0.08),
            'hopeful': (-0.14, 0.06), 'wince': (0.18, -0.12)}[expr]
    for side in (-1, 1):
        bx = cx + side * ex
        by = cy + ey - r * 0.30 + brow[0] * r
        tilt = brow[1] * r * side
        d.line([bx - r * 0.16, by + tilt, bx + r * 0.16, by - tilt], fill=INK, width=lw)
    # eyes
    for side in (-1, 1):
        x0, y0 = cx + side * ex + lx, cy + ey + ly
        if expr in ('smile',):
            arc_line(d, x0, y0 + er * 0.4, er * 1.3, er * 1.1, 200, 340, lw)
        elif expr == 'wince':
            d.line([x0 - er * 1.2, y0 - er * 0.6 * side, x0 + er * 1.2, y0, ], fill=INK, width=lw)
            d.line([x0 - er * 1.2, y0 + er * 0.6 * side, x0 + er * 1.2, y0], fill=INK, width=lw)
        else:
            rr = er * (1.45 if expr == 'surprised' else 1.0)
            d.ellipse([x0 - rr, y0 - rr * 1.25, x0 + rr, y0 + rr * 1.25], fill=INK)
            d.ellipse([x0 - rr * 0.35 + rr * 0.3, y0 - rr * 0.75, x0 + rr * 0.15 + rr * 0.3, y0 - rr * 0.25],
                      fill=(255, 255, 255, 255))
    # nose
    d.arc([cx - r * 0.08, cy + r * 0.05, cx + r * 0.12, cy + r * 0.25], 270, 90, fill=SKIN_SHADE[:3] + (255,), width=lw)
    # mouth
    my = cy + r * 0.45
    if expr in ('smile', 'hopeful'):
        d.chord([cx - r * 0.32, my - r * 0.22, cx + r * 0.32, my + r * 0.2], 0, 180, fill=(120, 40, 50, 255), outline=INK, width=lw)
    elif expr == 'smug':
        d.arc([cx - r * 0.05, my - r * 0.25, cx + r * 0.38, my + r * 0.06], 20, 150, fill=INK, width=lw)
    elif expr == 'surprised':
        d.ellipse([cx - r * 0.11, my - r * 0.13, cx + r * 0.11, my + r * 0.13], fill=(120, 40, 50, 255), outline=INK, width=lw)
    elif expr in ('frown', 'argue'):
        if expr == 'argue':
            d.ellipse([cx - r * 0.2, my - r * 0.14, cx + r * 0.2, my + r * 0.12], fill=(120, 40, 50, 255), outline=INK, width=lw)
        else:
            d.arc([cx - r * 0.22, my - r * 0.02, cx + r * 0.22, my + r * 0.26], 200, 340, fill=INK, width=lw)
    elif expr == 'wince':
        d.line([cx - r * 0.25, my, cx - r * 0.08, my - r * 0.06, cx + r * 0.08, my + r * 0.04, cx + r * 0.25, my - r * 0.03], fill=INK, width=lw)
    elif expr == 'thoughtful':
        d.line([cx - r * 0.12, my, cx + r * 0.18, my - r * 0.05], fill=INK, width=lw)
    elif expr == 'curious':
        d.ellipse([cx - r * 0.07, my - r * 0.06, cx + r * 0.07, my + r * 0.08], outline=INK, width=lw)
    else:
        d.arc([cx - r * 0.2, my - r * 0.12, cx + r * 0.2, my + r * 0.08], 20, 160, fill=INK, width=lw)


def make_head(name, expr, top=None, top_scale=1.0, top_dy=0.0, tint=None, look=(0, 0)):
    W = 512
    im = canvas(W, W)
    d = ImageDraw.Draw(im)
    cx, cy, r = W * S / 2, W * S * 0.58, W * S * 0.34
    # ears
    for side in (-1, 1):
        d.ellipse([cx + side * r * 0.95 - r * 0.14, cy - r * 0.12, cx + side * r * 0.95 + r * 0.14, cy + r * 0.2], fill=SKIN, outline=INK, width=int(r * 0.045))
    d.ellipse([cx - r, cy - r * 1.02, cx + r, cy + r], fill=SKIN, outline=INK, width=int(r * 0.05))
    # soft cheek shade
    d.ellipse([cx - r * 0.62, cy + r * 0.18, cx - r * 0.38, cy + r * 0.34], fill=(240, 170, 160, 120))
    d.ellipse([cx + r * 0.38, cy + r * 0.18, cx + r * 0.62, cy + r * 0.34], fill=(240, 170, 160, 120))
    draw_face(d, cx, cy, r, expr, look)
    im = down(im)
    if top:
        t = Image.open(os.path.join(GEN, top)).convert('RGBA')
        bbox = t.getbbox(); t = t.crop(bbox)
        if tint:
            px = t.load()
            for y in range(t.height):
                for x in range(t.width):
                    p = px[x, y]
                    if p[3]:
                        px[x, y] = (int(p[0] * tint[0]), int(p[1] * tint[1]), int(p[2] * tint[2]), p[3])
        tw = int(W * 0.78 * top_scale)
        th = int(t.height * tw / t.width)
        t = t.resize((tw, th), Image.LANCZOS)
        im.alpha_composite(t, (int(W / 2 - tw / 2), int(W * (0.58 - 0.34 * 1.12) - th * 0.30 + top_dy * W)))
    im.save(os.path.join(OUT, f'head_{name}_{expr}.png'))


def make_hand(name='hand'):
    W = 128
    im = canvas(W, W); d = ImageDraw.Draw(im)
    c = W * S / 2; r = W * S * 0.3
    d.ellipse([c - r, c - r, c + r, c + r], fill=SKIN, outline=INK, width=int(r * 0.12))
    d.ellipse([c + r * 0.35, c - r * 0.9, c + r * 0.95, c - r * 0.2], fill=SKIN, outline=INK, width=int(r * 0.1))
    down(im).save(os.path.join(OUT, f'{name}.png'))


# ---------------------------------------------------------------- pigeon
P_BODY = (150, 158, 176, 255)
P_BODY_D = (112, 118, 140, 255)
P_NECK = (96, 132, 120, 255)
P_NECK2 = (132, 104, 150, 255)
P_WING = (176, 182, 198, 255)
P_BAR = (60, 60, 72, 255)
P_FOOT = (226, 120, 120, 255)


def make_pigeon(pose, expr):
    """Side view facing right. Canvas 512x512, feet touch bottom centre (origin for anchoring)."""
    W = 512
    im = canvas(W, W); d = ImageDraw.Draw(im)
    s = W * S
    lw = int(s * 0.008)
    # feet (anchor at bottom centre)
    fx, fy = s * 0.5, s * 0.985
    for dx in (-0.05, 0.04):
        d.line([fx + dx * s, fy - s * 0.12, fx + dx * s, fy - s * 0.01], fill=P_FOOT, width=int(s * 0.018))
        d.line([fx + dx * s - s * 0.035, fy - s * 0.005, fx + dx * s + s * 0.04, fy - s * 0.005], fill=P_FOOT, width=int(s * 0.016))
    # tail
    tail = [(s * 0.18, s * 0.66), (s * 0.04, s * 0.60), (s * 0.06, s * 0.72), (s * 0.30, s * 0.78)]
    d.polygon(tail, fill=P_BODY_D, outline=INK)
    # body
    d.ellipse([s * 0.18, s * 0.50, s * 0.78, s * 0.90], fill=P_BODY, outline=INK, width=lw)
    # head position by pose
    if pose == 'poke':      # head stretched up toward an upper corner
        hx, hy, nk = s * 0.80, s * 0.20, 'up'
    elif pose == 'peck':
        hx, hy, nk = s * 0.86, s * 0.70, 'down'
    else:
        hx, hy, nk = s * 0.74, s * 0.38, 'mid'
    # neck
    nb = (s * 0.62, s * 0.62)
    d.polygon([(nb[0] - s * 0.08, nb[1]), (hx - s * 0.06, hy), (hx + s * 0.06, hy + s * 0.02), (nb[0] + s * 0.12, nb[1] + s * 0.05)], fill=P_NECK, outline=INK)
    d.polygon([(nb[0] - s * 0.04, nb[1] + s * 0.02), (hx - s * 0.02, hy + s * 0.05), (hx + s * 0.04, hy + s * 0.06), (nb[0] + s * 0.06, nb[1] + s * 0.06)], fill=P_NECK2)
    # wing
    if pose == 'flap':
        d.polygon([(s * 0.40, s * 0.62), (s * 0.20, s * 0.22), (s * 0.34, s * 0.26), (s * 0.58, s * 0.60)], fill=P_WING, outline=INK)
        d.line([(s * 0.30, s * 0.40), (s * 0.44, s * 0.58)], fill=P_BAR, width=int(s * 0.02))
    elif pose == 'point':   # wing raised toward own chest ("was it me?")
        d.polygon([(s * 0.36, s * 0.62), (s * 0.66, s * 0.56), (s * 0.74, s * 0.50), (s * 0.70, s * 0.64), (s * 0.40, s * 0.74)], fill=P_WING, outline=INK)
    else:
        d.ellipse([s * 0.28, s * 0.58, s * 0.66, s * 0.80], fill=P_WING, outline=INK, width=lw)
        for i, yy in enumerate((0.66, 0.72)):
            d.line([(s * 0.34, s * yy), (s * 0.56, s * (yy + 0.03))], fill=P_BAR, width=int(s * 0.018))
    # head
    hr = s * 0.085
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=P_BODY, outline=INK, width=lw)
    # beak
    bdir = {'up': (0.9, -0.45), 'down': (0.85, 0.55), 'mid': (1, 0.05)}[nk]
    bx, by = hx + hr * 0.85 * bdir[0], hy + hr * 0.85 * bdir[1]
    d.polygon([(bx, by - hr * 0.2), (bx + hr * 0.75 * bdir[0], by + hr * 0.75 * bdir[1]), (bx, by + hr * 0.25)], fill=(60, 54, 60, 255))
    d.ellipse([bx - hr * 0.22, by - hr * 0.3, bx + hr * 0.12, by - hr * 0.02], fill=(238, 238, 238, 255))  # cere
    # eye (expression)
    ex, ey = hx + hr * 0.15, hy - hr * 0.2
    er = hr * 0.32
    if expr == 'happy':
        d.arc([ex - er, ey - er * 0.6, ex + er, ey + er * 1.2], 200, 340, fill=INK, width=int(lw * 1.3))
    elif expr == 'determined':
        d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(240, 150, 60, 255), outline=INK, width=lw)
        d.ellipse([ex - er * 0.45, ey - er * 0.45, ex + er * 0.45, ey + er * 0.45], fill=INK)
        d.line([ex - er * 1.3, ey - er * 1.5, ex + er * 1.2, ey - er * 0.9], fill=INK, width=int(lw * 1.4))
    elif expr == 'curious':
        er2 = er * 1.3
        d.ellipse([ex - er2, ey - er2, ex + er2, ey + er2], fill=(240, 150, 60, 255), outline=INK, width=lw)
        d.ellipse([ex - er * 0.55 + er * 0.25, ey - er * 0.55, ex + er * 0.55 + er * 0.25, ey + er * 0.55], fill=INK)
        d.ellipse([ex + er * 0.2, ey - er * 0.45, ex + er * 0.5, ey - er * 0.15], fill=(255, 255, 255, 255))
    else:
        d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(240, 150, 60, 255), outline=INK, width=lw)
        d.ellipse([ex - er * 0.5, ey - er * 0.5, ex + er * 0.5, ey + er * 0.5], fill=INK)
        d.ellipse([ex - er * 0.1, ey - er * 0.45, ex + er * 0.25, ey - er * 0.1], fill=(255, 255, 255, 255))
    im = down(im)
    im.save(os.path.join(OUT, f'pigeon_{pose}_{expr}.png'))


# ---------------------------------------------------------------- dials
def make_timer_dial():
    """Feeder timer: one turn = 15 s. Red 'food' wedge at the top."""
    W = 1024
    im = canvas(W, W); d = ImageDraw.Draw(im)
    c, r = W * S / 2, W * S * 0.48
    d.ellipse([c - r, c - r, c + r, c + r], fill=(242, 232, 206, 255))
    d.pieslice([c - r * 0.92, c - r * 0.92, c + r * 0.92, c + r * 0.92], 270 - 12, 270 + 12, fill=(214, 84, 64, 255))
    for i in range(15):
        a = math.radians(i * 24 - 90)
        r0 = r * (0.70 if i % 5 == 0 else 0.80)
        d.line([c + math.cos(a) * r0, c + math.sin(a) * r0, c + math.cos(a) * r * 0.90, c + math.sin(a) * r * 0.90], fill=INK, width=int(r * (0.035 if i % 5 == 0 else 0.018)))
    f = font(int(r * 0.20))
    for i, lab in ((0, '0'), (5, '5'), (10, '10')):
        a = math.radians(i * 24 - 90)
        tx, ty = c + math.cos(a) * r * 0.52, c + math.sin(a) * r * 0.52
        d.text((tx, ty), lab, font=f, fill=INK, anchor='mm')
    d.text((c, c + r * 0.30), '15 s', font=font(int(r * 0.13)), fill=(90, 80, 70, 255), anchor='mm')
    down(im).save(os.path.join(OUT, 'timer_dial.png'))


def make_wall_dial():
    W = 1024
    im = canvas(W, W); d = ImageDraw.Draw(im)
    c, r = W * S / 2, W * S * 0.49
    d.ellipse([c - r, c - r, c + r, c + r], fill=(240, 232, 210, 255))
    for i in range(60):
        a = math.radians(i * 6)
        big = i % 5 == 0
        r0 = r * (0.78 if big else 0.86)
        d.line([c + math.cos(a) * r0, c + math.sin(a) * r0, c + math.cos(a) * r * 0.93, c + math.sin(a) * r * 0.93], fill=INK, width=int(r * (0.035 if big else 0.012)))
    down(im).save(os.path.join(OUT, 'wall_dial.png'))


def make_hand_shape(name, length, width, color, tail=0.18):
    W, H = 64, 512
    im = canvas(W, H); d = ImageDraw.Draw(im)
    cx = W * S / 2; pivot = H * S * 0.5
    L = H * S * 0.5 * length; T = H * S * 0.5 * tail
    w = W * S * width / 2
    d.polygon([(cx - w, pivot + T), (cx + w, pivot + T), (cx + w * 0.5, pivot - L), (cx - w * 0.5, pivot - L)], fill=color)
    d.ellipse([cx - w * 1.6, pivot - w * 1.6, cx + w * 1.6, pivot + w * 1.6], fill=(30, 30, 30, 255))
    down(im).save(os.path.join(OUT, f'{name}.png'))


# ---------------------------------------------------------------- chalkboard
def chalk_line(d, pts, fill=CHALK, width=10, rnd=None):
    rnd = rnd or random.Random(1)
    for k in range(2):
        jitter = [(x + rnd.uniform(-2, 2) * S, y + rnd.uniform(-2, 2) * S) for x, y in pts]
        d.line(jitter, fill=fill[:3] + (200 if k else 255,), width=width * S // 2, joint='curve')


def chalk_text(d, xy, txt, size, fill=CHALK, anchor='mm'):
    d.text(xy, txt, font=font(size * S), fill=fill, anchor=anchor)


def board_layers():
    """Transparent chalk layers drawn over the 3D board (2048x1332, same aspect as the board)."""
    W, H = 2048, 1332
    def new():
        return canvas(W, H)
    rnd = random.Random(7)
    L = {}
    # year title for the lab reveal
    im = new(); d = ImageDraw.Draw(im)
    chalk_text(d, (W * S * 0.5, H * S * 0.45), '1948', 300, CHALK)
    chalk_line(d, [(W * S * 0.3, H * S * 0.62), (W * S * 0.7, H * S * 0.62)], CHALK, 12, rnd)
    L['year'] = im
    # timeline axis with 15 s ticks
    y0 = H * S * 0.70; xs = [W * S * (0.12 + 0.25 * i) for i in range(4)]
    im = new(); d = ImageDraw.Draw(im)
    chalk_line(d, [(W * S * 0.06, y0), (W * S * 0.95, y0)], CHALK, 12, rnd)
    d.polygon([(W * S * 0.96, y0), (W * S * 0.93, y0 - 30 * S), (W * S * 0.93, y0 + 30 * S)], fill=CHALK)
    for i, x in enumerate(xs):
        chalk_line(d, [(x, y0 - 40 * S), (x, y0 + 40 * S)], CHALK, 10, rnd)
        chalk_text(d, (x, y0 + 110 * S), f'{15 * i} s', 80, CHALK)
    L['axis'] = im
    # food grains above each tick
    im = new(); d = ImageDraw.Draw(im)
    for x in xs:
        for k in range(7):
            gx = x + rnd.uniform(-50, 50) * S; gy = y0 - rnd.uniform(70, 150) * S
            d.ellipse([gx - 16 * S, gy - 11 * S, gx + 16 * S, gy + 11 * S], fill=CHALK_YEL)
    L['food'] = im
    # pigeon doodle turning at first tick + circular arrow
    def pigeon_doodle(d, x, y, sc, col=CHALK):
        d.ellipse([x - 90 * sc, y - 50 * sc, x + 70 * sc, y + 50 * sc], outline=col, width=int(9 * sc * S / 2 * 2))
        d.ellipse([x + 50 * sc, y - 110 * sc, x + 110 * sc, y - 50 * sc], outline=col, width=int(9 * sc * S / 2 * 2))
        d.polygon([(x + 110 * sc, y - 85 * sc), (x + 145 * sc, y - 78 * sc), (x + 110 * sc, y - 70 * sc)], fill=col)
        d.line([(x - 20 * sc, y + 50 * sc), (x - 20 * sc, y + 90 * sc)], fill=col, width=int(8 * sc))
        d.line([(x + 20 * sc, y + 50 * sc), (x + 20 * sc, y + 90 * sc)], fill=col, width=int(8 * sc))
    def turn_arrow(d, x, y, rad, col=CHALK_RED, width=12):
        d.arc([x - rad, y - rad * 0.45, x + rad, y + rad * 0.45], 200, 520 - 30, fill=col, width=width * S)
        a = math.radians(130)
        ax, ay = x + math.cos(a) * rad, y + math.sin(a) * rad * 0.45
        d.polygon([(ax, ay - 30 * S), (ax - 46 * S, ay + 8 * S), (ax + 10 * S, ay + 36 * S)], fill=col)
    im = new(); d = ImageDraw.Draw(im)
    x1 = xs[1]
    pigeon_doodle(d, x1, H * S * 0.30, S * 2.0)
    turn_arrow(d, x1, H * S * 0.44, 300 * S)
    L['turn1'] = im
    im = new(); d = ImageDraw.Draw(im)
    chalk_text(d, (W * S * 0.74, H * S * 0.22), 'turn again?', 110, CHALK_RED)
    chalk_line(d, [(W * S * 0.58, H * S * 0.27), (x1 + 330 * S, H * S * 0.30)], CHALK_RED, 10, rnd)
    L['more'] = im
    # bars growing: turns between feeds
    for n in range(1, 5):
        im = new(); d = ImageDraw.Draw(im)
        chalk_line(d, [(W * S * 0.10, H * S * 0.80), (W * S * 0.92, H * S * 0.80)], CHALK, 12, rnd)
        chalk_line(d, [(W * S * 0.10, H * S * 0.80), (W * S * 0.10, H * S * 0.12)], CHALK, 12, rnd)
        chalk_text(d, (W * S * 0.12, H * S * 0.08), 'turns', 90, CHALK, anchor='lm')
        for i in range(n):
            bx = W * S * (0.18 + 0.18 * i); hh = H * S * (0.12 + 0.13 * i)
            d.rectangle([bx, H * S * 0.80 - hh, bx + W * S * 0.11, H * S * 0.80], outline=CHALK_YEL, width=12 * S)
            for k in range(int(hh // (45 * S))):
                yy = H * S * 0.80 - k * 45 * S - 20 * S
                d.line([(bx + 10 * S, yy), (bx + W * S * 0.1, yy - 25 * S)], fill=CHALK_YEL[:3] + (160,), width=5 * S)
        L[f'bars{n}'] = im
    # bored timer doodle
    im = new(); d = ImageDraw.Draw(im)
    cx, cy, r = W * S * 0.80, H * S * 0.30, 170 * S
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CHALK, width=12 * S)
    d.line([(cx, cy), (cx, cy - r * 0.75)], fill=CHALK, width=10 * S)
    d.line([(cx - r * 0.5, cy - r * 0.05), (cx - r * 0.2, cy - r * 0.05)], fill=CHALK, width=9 * S)
    d.line([(cx + r * 0.2, cy - r * 0.05), (cx + r * 0.5, cy - r * 0.05)], fill=CHALK, width=9 * S)
    d.line([(cx - r * 0.25, cy + r * 0.45), (cx + r * 0.25, cy + r * 0.45)], fill=CHALK, width=9 * S)
    chalk_text(d, (cx + r * 0.9, cy - r * 0.9), 'z', 110, CHALK)
    chalk_text(d, (cx + r * 1.2, cy - r * 1.3), 'z', 80, CHALK)
    L['timer'] = im
    # argument doodles
    im = new(); d = ImageDraw.Draw(im)
    chalk_text(d, (W * S * 0.28, H * S * 0.30), '?', 420, CHALK_YEL)
    chalk_text(d, (W * S * 0.72, H * S * 0.30), '!', 420, CHALK_RED)
    L['argue'] = im
    # box doodle (graphic match into the real box)
    im = new(); d = ImageDraw.Draw(im)
    bx0, by0, bx1, by1 = W * S * 0.36, H * S * 0.18, W * S * 0.64, H * S * 0.62
    d.rectangle([bx0, by0, bx1, by1], outline=CHALK, width=12 * S)
    pigeon_doodle(d, (bx0 + bx1) / 2 - 40 * S, by1 - 200 * S, S * 1.8)
    L['box'] = im
    for k, v in L.items():
        down(v).save(os.path.join(OUT, f'chalk_{k}.png'))


def make_button_cross():
    W = 512
    im = canvas(W, W); d = ImageDraw.Draw(im)
    c = W * S / 2
    d.ellipse([c - 120 * S, c - 120 * S, c + 120 * S, c + 120 * S], outline=(250, 250, 240, 230), width=14 * S)
    d.ellipse([c - 70 * S, c - 70 * S, c + 70 * S, c + 70 * S], fill=(250, 250, 240, 120))
    d.line([(c - 190 * S, c - 190 * S), (c + 190 * S, c + 190 * S)], fill=(214, 70, 60, 255), width=30 * S)
    d.line([(c + 190 * S, c - 190 * S), (c - 190 * S, c + 190 * S)], fill=(214, 70, 60, 255), width=30 * S)
    down(im).save(os.path.join(OUT, 'no_button.png'))


def make_sparkle():
    W = 256
    im = canvas(W, W); d = ImageDraw.Draw(im)
    c = W * S / 2
    for a in range(4):
        ang = math.radians(a * 90)
        d.polygon([(c, c), (c + math.cos(ang + 0.2) * 40 * S, c + math.sin(ang + 0.2) * 40 * S), (c + math.cos(ang) * 120 * S, c + math.sin(ang) * 120 * S), (c + math.cos(ang - 0.2) * 40 * S, c + math.sin(ang - 0.2) * 40 * S)], fill=(255, 228, 120, 255))
    down(im).save(os.path.join(OUT, 'sparkle.png'))


if __name__ == '__main__':
    exprs = ['neutral', 'curious', 'smug', 'surprised', 'thoughtful', 'smile']
    for e in exprs:
        make_head('skinner', e, top='hair.png', top_scale=1.08, top_dy=0.02)
    for e in ['argue', 'frown', 'neutral']:
        make_head('sci_hat', e, top='hat.png', top_scale=1.05, top_dy=-0.17)
        make_head('sci_red', e, top='hair.png', top_scale=1.08, top_dy=0.02, tint=(1.5, 0.95, 0.6))
    for e in ['hopeful', 'wince', 'smile', 'neutral']:
        make_head('bowler', e, top='hair.png', top_scale=1.05, top_dy=0.02, tint=(0.55, 0.55, 0.55))
    make_hand()
    for pose in ['stand', 'peck', 'poke', 'flap', 'point']:
        for ex in ['neutral', 'happy', 'determined', 'curious']:
            make_pigeon(pose, ex)
    make_timer_dial(); make_wall_dial()
    make_hand_shape('clock_hour', 0.50, 0.30, (25, 25, 25, 255))
    make_hand_shape('clock_minute', 0.78, 0.22, (25, 25, 25, 255))
    make_hand_shape('clock_second', 0.88, 0.07, (200, 60, 45, 255), tail=0.25)
    make_hand_shape('timer_hand', 0.86, 0.16, (30, 30, 30, 255))
    board_layers(); make_button_cross(); make_sparkle()
    print('art written to', OUT, len(os.listdir(OUT)), 'files')
