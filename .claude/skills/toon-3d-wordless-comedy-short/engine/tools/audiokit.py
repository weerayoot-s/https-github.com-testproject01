# Audio kit for wordless toon comedy: numpy-only SFX recipes, small instruments, room, master. No samples, no shimmer pads.
# Usage in stories/<name>/audio.py:
#   import audiokit; audiokit.init(60.0); from audiokit import *      (the star import must come AFTER init)
#   put(sfx, t, pok(), gain, pan) ...  put(mus, t, marimba(72), gain, pan) ...  amb += ...
#   finish(out_dir)   -> mix_music.wav + mix_nomusic.wav (48 kHz stereo, peak -1 dBFS)
import numpy as np, wave, os
SR = 48000
def init(dur, seed=7):
    """Create the three stems (sfx, mus, amb) for a clip of `dur` seconds. Every random choice comes from one seeded generator."""
    global DUR, N, rng, sfx, mus, amb, T
    DUR = float(dur); N = int(DUR * SR); rng = np.random.default_rng(seed)
    sfx = np.zeros((N, 2)); mus = np.zeros((N, 2)); amb = np.zeros((N, 2)); T = np.arange(N) / SR
def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, t, sig, gain=1.0, pan=0.0):
    i = int(round(t * SR));
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n <= 0: return
    a = (pan + 1) * np.pi / 4; buf[i:i + n, 0] += sig[:n] * gain * np.cos(a) * 1.414; buf[i:i + n, 1] += sig[:n] * gain * np.sin(a) * 1.414
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, soft=.25):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    m = 1 / (1 + (lo / f) ** (2 / soft * .5)) * 1 / (1 + (f / hi) ** (2 / soft * .5))
    return np.fft.irfft(X * m, len(x))
def bn(d, lo, hi):
    y = bp(noise(d), lo, hi); return y / (np.abs(y).max() + 1e-9)
def bell(d, p=.5, k=2.0):
    t = np.linspace(0, 1, int(d * SR)); return np.sin(np.pi * t ** (np.log(.5) / np.log(p))) ** k
def dec(d, r, a=.002):
    t = tt(d); return np.minimum(1, t / a) * np.exp(-t * r)
def sweep(d, f0, f1, curve=1.0):
    t = np.linspace(0, 1, int(d * SR)); f = f0 * (f1 / f0) ** (t ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
# ---------------- SFX recipes ----------------
def pok(heavy=False):
    d = .22; t = tt(d)
    if heavy: y = np.sin(2 * np.pi * 880 * t) * np.exp(-t * 60) * .7 + np.sin(2 * np.pi * 360 * t) * np.exp(-t * 28) * .8 + sweep(d, 150, 70) * np.exp(-t * 22) * 1.0 + bn(d, 1500, 5000) * np.exp(-t * 160) * .7
    else: y = np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 75) * .8 + np.sin(2 * np.pi * 690 * t) * np.exp(-t * 34) * .7 + bn(d, 2500, 8000) * np.exp(-t * 200) * .8
    return y
def swish(d=.14, lo=1500, hi=7000): return bn(d, lo, hi) * bell(d, .55, 1.5)
def whoosh(d=.5, lo=200, hi=2500, p=.5): return bn(d, lo, hi) * bell(d, p, 2)
def squeak(d=.075, f=2400): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * t / d)) + 120 * np.sin(2 * np.pi * 90 * t)) / SR) * bell(d, .4, 1)
def thud(f=75, d=.16, r=26): t = tt(d); return sweep(d, f * 1.6, f) * np.exp(-t * r) + bn(d, 80, 600) * np.exp(-t * 90) * .5
def stomp(): d = .45; t = tt(d); return sweep(d, 95, 36) * np.exp(-t * 9) * 1.2 + bn(d, 90, 900) * np.exp(-t * 40) * .7
def scrape(d=.3): return bn(d, 700, 4500) * np.exp(-tt(d) * 7) * (.55 + .45 * np.abs(bp(noise(d), 20, 90)) / .4).clip(0, 1.4)
def whistle(d, f0, f1, vib=5.5, curve=1.0, amp=None):
    t = np.linspace(0, 1, int(d * SR)); f = f0 * (f1 / f0) ** (t ** curve) * (1 + .012 * np.sin(2 * np.pi * vib * t * d)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + .18 * np.sin(2 * ph) + .06 * np.sin(3 * ph) + bn(d, 2000, 6000) * .03
    e = np.minimum(1, t * d / .03) * np.minimum(1, (1 - t) * d / .06) if amp is None else amp(t); return y * e
def boom(d=1.8): t = tt(d); return sweep(d, 120, 27, .6) * np.exp(-t * 2.6) * 1.5 + bn(d, 40, 420) * np.exp(-t * 4.5) * 1.0 + bn(d, 900, 6500) * np.exp(-t * 38) * .9
def knock(f, d=.06): t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + bn(d, 1000, 5000) * np.exp(-t * 200) * .4
def metal(fs, d=.4, r=9): t = tt(d); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * r * (1 + i * .35)) / (1 + i * .4) for i, f in enumerate(fs)) + bn(d, 2000, 9000) * np.exp(-t * 120) * .5
def tweet(): d = .1; t = np.linspace(0, 1, int(d * SR)); f = 2700 + 1100 * np.sin(np.pi * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) ** .8
def boing(d=.45, f=170): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .22 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 5))) / SR) * np.exp(-t * 7)
def gate(pts):  # piecewise-linear gain curve from [(t, g), ...], one value per sample of the whole clip
    return np.interp(T, [p[0] for p in pts], [p[1] for p in pts])
# ---------------- ambience ----------------
def crickets():
    y = np.zeros((N, 2))
    for f, per, pan, off, g in [(4350, .56, -.6, .1, 1), (3720, .83, .5, .37, .8), (4900, 1.31, .1, .7, .55)]:
        t0 = off
        while t0 < DUR - .2:
            for k in range(3): d = .014; put(y, t0 + k * .034 + rng.uniform(0, .003), np.sin(2 * np.pi * f * tt(d)) * bell(d, .5, 1), g, pan)
            t0 += per * rng.uniform(.93, 1.08)
    return y
# ---------------- instruments ----------------
def pluck(m, d=.5, g=1): f = mtof(m); t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3.2 * k)) / k for k in range(1, 7)) * np.minimum(1, t / .003) * g
def marimba(m, d=.5): f = mtof(m); t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 8) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 26) + bn(d, 1500, 5000) * np.exp(-t * 300) * .12
def bass(m, d=.3): f = mtof(m); t = tt(d); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) + .2 * np.sin(6 * np.pi * f * t)) * np.minimum(1, t / .006) * np.exp(-t * 4.5) * np.minimum(1, (d - t) / .03)
def kick(): d = .22; t = tt(d); return sweep(d, 140, 46) * np.exp(-t * 16)
def shaker(d=.04): return bn(d, 6000, 12000) * bell(d, .3, 1)
def wood(f=950): d = .08; t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.1 * t)) * np.exp(-t * 55)
def brass(fr, d, vib=5): # fr: function of normalised time -> Hz
    t = np.linspace(0, 1, int(d * SR)); f = fr(t) * (1 + .006 * np.sin(2 * np.pi * vib * t * d)); ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(np.sin(k * ph) / k ** 1.25 for k in range(1, 9)) * np.minimum(1, t * d / .05) * np.minimum(1, (1 - t) * d / .12)
def pad(ms, d, a=.8, r=.8): t = tt(d); return sum(np.sin(2 * np.pi * mtof(m) * (1 + dt) * t + i) for i, m in enumerate(ms) for dt in (-.003, .003)) / len(ms) * np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
# ---------------- room + mix ----------------
def room(x, wet=.1, d=.9):
    ir = noise(d) * np.exp(-tt(d) * 6.5); ir[:int(.012 * SR)] = 0; ir = bp(ir, 250, 5500); ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir); out = np.empty_like(x)
    for c in (0, 1): out[:, c] = x[:, c] + wet * np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(np.roll(ir, c * 37), n), n)[:len(x)]
    return out
def master(x):
    fade = gate([(0, 0), (.25, 1), (DUR - .5, 1), (DUR - .05, 0), (DUR, 0)]); x = x * fade[:, None]
    return np.tanh(x * 1.15) / 1.15
def save(name, x):
    y = (np.clip(x, -1, 1) * 32767).astype('<i2'); w = wave.open(name, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
def finish(out_dir='.', peak=.89):
    """Room on sfx and music, one shared gain so both files peak at about -1 dBFS and the SFX level is identical in both."""
    S = room(sfx, .09) + amb; M = room(mus, .14)
    g = peak / max(np.abs(master(S + M)).max(), np.abs(master(S)).max())
    os.makedirs(out_dir, exist_ok=True)
    save(os.path.join(out_dir, 'mix_music.wav'), master(S + M) * g); save(os.path.join(out_dir, 'mix_nomusic.wav'), master(S) * g)
    print('pre-master peak: sfx+amb', np.abs(S).max().round(3), 'music', np.abs(M).max().round(3), 'gain', round(g, 3))
