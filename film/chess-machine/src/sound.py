"""Synthesize the music bed and sound effects (all original, generated in code) on the shared timeline.
Writes audio/music_v1.wav and audio/fx_v1.wav (mono, 48 kHz)."""
import json, wave
import numpy as np

SR = 48000
TL = json.load(open('timeline/narration.json'))
DUR = TL['duration']; L = TL['lines']
ph = lambda i, k: L[i - 1]['phrases'][k]
B = [0] + [(L[i - 1]['end'] + L[i]['start']) / 2 for i in range(1, 9)] + [DUR]
N = int(DUR * SR)
rng = np.random.default_rng(1770)


def lp(x, fc, passes=2):
    w = max(1, int(SR / fc / 2)); k = np.ones(w) / w
    for _ in range(passes): x = np.convolve(x, k, mode='same')
    return x


def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def place(buf, sig, start, gain=1.0):
    i = int(start * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); buf[i:j] += gain * sig[:j - i]


def resonator(x, f, q):
    # two-pole band-pass (direct loop; only used on short sounds)
    w = 2 * np.pi * f / SR; r = np.exp(-w / (2 * q)); a1, a2 = 2 * r * np.cos(w), -r * r
    y = np.zeros_like(x); y1 = y2 = 0.0
    for n in range(len(x)):
        v = x[n] + a1 * y1 + a2 * y2; y[n] = v; y2, y1 = y1, v
    return y * (1 - r)


# ---------------- music: a plucked, harpsichord-like minuet in 3/4 ----------------
def pluck(freq, dur, bright=0.5):
    P = max(2, int(SR / freq)); n = int(dur * SR)
    y = np.zeros(n + P); y[:P] = rng.uniform(-1, 1, P) * (1 - bright) + np.sign(rng.uniform(-1, 1, P)) * bright
    i = P
    while i < len(y):  # block-wise Karplus-Strong: each block depends only on the previous period
        j = min(len(y), i + P - 1)
        y[i:j] = 0.497 * (y[i - P:j - P] + y[i - P + 1:j - P + 1])
        i = j
    return y[P:] * env(n, 0.002, min(0.08, dur / 3))


midi = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)
BPM = 116; beat = 60 / BPM; bar = 3 * beat
# chord roots and triads (MIDI), major for the legend, minor for the reveal
MAJ = [(50, [62, 66, 69]), (57, [61, 64, 69]), (59, [62, 66, 71]), (55, [59, 62, 67])]     # D A Bm G
MIN = [(50, [62, 65, 69]), (46, [62, 65, 70]), (48, [60, 64, 67]), (45, [61, 64, 69])]     # Dm Bb C A
melodyM = [[74, 73, 74], [76, 74, 73], [74, 71, 74], [79, 78, 76]]
melodyN = [[74, 72, 70], [69, 70, 72], [72, 70, 67], [69, 67, 66]]
sections = [  # (start, end, chords, melody, gain)
    (0.0, B[5], MAJ, melodyM, 1.0),
    (B[5], B[7], MIN, melodyN, 0.85),
    (B[8], DUR, MIN, melodyN, 0.6),
]
for a, b, ch, mel, g in sections:
    t = a; k = 0
    while t < b - 0.05:
        root, tri = ch[k % 4]
        place(music, pluck(midi(root - 12), bar * 0.95, 0.2), t, 0.55 * g)
        for s in range(3):
            tt = t + s * beat
            if tt >= b: break
            place(music, pluck(midi(mel[k % 4][s]), beat * 0.9, 0.6), tt, 0.33 * g)
            for e in range(2):
                n2 = tri[(s * 2 + e) % 3]
                place(music, pluck(midi(n2), beat * 0.5, 0.4), tt + e * beat / 2, 0.16 * g)
        t += bar; k += 1
# fades at section edges, silence during the fire
music *= np.clip(np.interp(np.arange(N) / SR, [0, 0.3, B[7] - .5, B[7], B[8] - .3, B[8] + 1.2, DUR - 1.2, DUR],
                           [0, 1, 1, 0, 0, 1, 1, 0]), 0, 1)

# ---------------- effects ----------------
fx = np.zeros(N)


def creak(dur, f0, f1, res=700):
    n = int(dur * SR); t = np.arange(n) / SR
    rate = np.linspace(f0, f1, n) * (1 + .25 * np.sin(2 * np.pi * 3 * t)); phase = np.cumsum(rate) / SR
    clicks = (np.diff(np.floor(phase), prepend=0) > 0).astype(float) * rng.uniform(.6, 1, n)
    return resonator(clicks, res, 8) * 14 * env(n, .03, .15) + resonator(clicks, res * 2.3, 10) * 6 * env(n, .03, .15)


def clack(big=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 90) * 0.6
    return resonator(s, 1900, 6) * 6 + resonator(s, 900 * (1.3 - .3 * big), 5) * 5 * big


def tick():
    n = int(0.03 * SR); t = np.arange(n) / SR
    return resonator(rng.standard_normal(n) * np.exp(-t * 300), 3200, 10) * 5


def whir(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 95 + 25 * np.sin(np.pi * t / dur)
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .2 + lp(rng.standard_normal(n), 1200) * 2) * env(n, .05, .1) * 0.5


def bell(f, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in ((1, 1, 3), (2.76, .4, 6), (5.4, .2, 9)))


# 1: piece moves and the win
place(fx, clack(.6), 3.72, .5)
place(fx, whir(1.2), 4.2, .35)
place(fx, clack(.8), 5.02, .6)
place(fx, bell(1046.5), 5.1, .12)
# 2: crowd murmur, three door creaks, gears
n = int((B[2] - B[1]) * SR); t = np.arange(n) / SR
mur = lp(rng.standard_normal(n), 600) * 3 * (0.6 + 0.4 * np.sin(2 * np.pi * t * .7) ** 2) * env(n, .6, .8)
place(fx, mur, B[1], .25)
for i in range(3): place(fx, creak(.5, 25, 60, 650 + 90 * i), 9.7 + i * .75, .35)
for s in np.arange(12.0, 15.5, .13): place(fx, tick(), s, .3)
# 3: arm lifts and slams; quick win chimes
place(fx, whir(.7), 16.85, .4)
place(fx, clack(1.3), 17.84, .9)
for k, s in enumerate(np.linspace(17.85, 20.1, 7)): place(fx, bell(784 * 2 ** (k / 12)), s, .07)
# 4: doubters
n = int(1.4 * SR); hum = np.sin(2 * np.pi * 220 * np.arange(n) / SR) * np.sin(2 * np.pi * 6 * np.arange(n) / SR) ** 2 * env(n, .2, .4)
place(fx, hum, 20.5, .06)
place(fx, creak(.5, 25, 55), 22.1, .35)
for s in np.arange(24.9, 26.4, .13): place(fx, tick(), s, .3)
# 5: waves and wind
n = int((B[5] - B[4]) * SR); t = np.arange(n) / SR
waves = lp(rng.standard_normal(n), 500) * 3 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 2.6) ** 2) + lp(rng.standard_normal(n), 2500) * .4
place(fx, waves * env(n, .4, .4), B[4], .35)
# 6: whoosh as the camera circles round, a soft reveal sting
n = int(2.8 * SR); w = lp(rng.standard_normal(n), 900) * 4 * np.sin(np.linspace(0, np.pi, n)) ** 2
place(fx, w, 33.5, .3)
place(fx, bell(587, 2.0) + bell(880, 2.0) * .6, 35.9, .06)
# 7: back door, sliding seat, magnet clink, levers
place(fx, creak(.45, 30, 60, 600), 40.0, .3)
n = int(.5 * SR); place(fx, lp(rng.standard_normal(n), 400) * 3 * env(n, .1, .2), 40.1, .3)
place(fx, lp(rng.standard_normal(n), 400) * 3 * env(n, .1, .2), 41.5, .3)
place(fx, tick() * 2, 43.3, .5); place(fx, tick() * 2, 44.35, .4)
for s in np.arange(44.9, 46.6, .39): place(fx, whir(.3), s, .3); place(fx, tick(), s + .3, .35)
# 8: fire (no people present), then quill on paper
a, b = 48.2, 50.6; n = int((b - a) * SR); t = np.arange(n) / SR
roar = lp(rng.standard_normal(n), 350) * 4 * np.clip(t / 1.0, 0, 1) * env(n, 0, .2)
place(fx, roar, a, .4)
for s in np.arange(a, b, .045):
    if rng.random() < .45: place(fx, tick() * rng.uniform(.5, 1.6), s + rng.uniform(0, .04), .4)
for s in np.arange(51.0, 53.6, .16):
    n = int(.12 * SR); place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 3000)) * env(n, .02, .06), s, .12)
# 9: the last creak, and two blinks
place(fx, creak(.8, 15, 45, 520), 59.2, .45)
for s in (60.9, 62.3): place(fx, tick(), s, .2)

for name, buf in (('music', music), ('fx', fx)):
    buf = buf / (np.max(np.abs(buf)) * 1.05)
    with wave.open(f'audio/{name}_v1.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype(np.int16).tobytes())
    print('wrote', name, DUR)
