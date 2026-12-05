"""Synthesize the ambience and sound effects (all original, generated in code) on the shared timeline."""
import json, wave
import numpy as np

SR = 48000
TL = json.load(open('timeline/narration.json'))
DUR = TL['duration']
L = TL['lines']
ph = lambda i, k: L[i - 1]['phrases'][k]
N = int(DUR * SR)
rng = np.random.default_rng(1966)
out = np.zeros(N)
t_all = np.arange(N) / SR


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):  # one-pole, fine for these lengths
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y


def lp_fast(x, fc, passes=2):
    # cheap repeated moving-average lowpass (vectorized)
    w = max(1, int(SR / fc / 2))
    k = np.ones(w) / w
    for _ in range(passes):
        x = np.convolve(x, k, mode='same')
    return x


def place(sig, start, gain=1.0):
    i = int(start * SR)
    if i >= N: return
    j = min(N, i + len(sig)); out[i:j] += gain * sig[:j - i]


def env(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


# 1) space drone: two soft low tones + slow filtered noise, breathing
drone = (0.5 * np.sin(2 * np.pi * 55 * t_all) + 0.35 * np.sin(2 * np.pi * 82.4 * t_all + 1)
         + 0.2 * np.sin(2 * np.pi * 110.2 * t_all + 2)) * (0.75 + 0.25 * np.sin(2 * np.pi * t_all / 9))
noise = lp_fast(rng.standard_normal(N), 180) * 6
drone = drone + noise
drone *= env(N, 2.0, 2.5)
out += 0.22 * drone

# 2) hatch opening whoosh
n = int(1.6 * SR); w = lp_fast(rng.standard_normal(n), 900) * 4 * np.sin(np.linspace(0, np.pi, n)) ** 2
place(w, 0.3, 0.5)

# 3) lung strain riser (line 2, last phrase)
a, b = ph(2, 3)['start'], L[1]['end']; n = int((b - a) * SR); tt = np.arange(n) / SR
f = np.linspace(180, 520, n); riser = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.linspace(0, 1, n) ** 2
place(riser * env(n, 0.05, 0.15), a, 0.18)

# 4) exhale hiss (line 3 start)
n = int(1.2 * SR); h = (rng.standard_normal(n) - lp_fast(rng.standard_normal(n), 2500)) * env(n, 0.05, 0.9)
place(h, L[2]['start'], 0.12)

# 5) bubbles while saliva boils
a, b = ph(3, 1)['start'], L[2]['end']
k = 0
for s in np.arange(a, b, 0.11):
    k += 1
    if rng.random() < 0.55:
        fq = rng.uniform(500, 1400); n = int(0.06 * SR); tt = np.arange(n) / SR
        blip = np.sin(2 * np.pi * (fq + 4000 * tt) * tt) * np.exp(-tt * 70)
        place(blip, s + rng.uniform(0, .08), 0.13 * min(1, (s - a) / 2 + .3))

# 6) hose pops off + hiss
popT = ph(4, 1)['end'] - .6
n = int(0.08 * SR); tt = np.arange(n) / SR
place(np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 50) + 0.6 * rng.standard_normal(n) * np.exp(-tt * 80), popT, 0.55)
n = int(3.2 * SR); hiss = (rng.standard_normal(n) - lp_fast(rng.standard_normal(n), 3000)) * env(n, 0.02, 2.0)
place(hiss, popT + 0.03, 0.2)

# 7) heartbeat, slowing, under lines 7-8 until loss of consciousness
s, end = L[6]['start'], ph(8, 1)['end']; bpm = 96.0
while s < end:
    for d, g in ((0, 1), (0.16, .6)):
        n = int(0.14 * SR); tt = np.arange(n) / SR
        place(np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 28), s + d, 0.55 * g)
    s += 60 / bpm; bpm = max(48, bpm - 4)

# 8) repressurisation rush (line 8 rescue)
a = ph(8, 3)['start'] - .25; n = int(2.4 * SR)
rush = lp_fast(rng.standard_normal(n), 1500) * 4 * np.linspace(0, 1, n) ** 1.5 * env(n, 0.01, 0.6)
place(rush, a, 0.45)

# 9) airplane cabin hum after the cut to the window
a = ph(9, 1)['start'] - .2; n = N - int(a * SR)
hum = lp_fast(rng.standard_normal(n), 250) * 5 + 0.25 * np.sin(2 * np.pi * 118 * np.arange(n) / SR)
place(hum * env(n, 0.6, 1.2), a, 0.3)

out /= np.max(np.abs(out)) * 1.05
pcm = (out * 32767).astype(np.int16)
with wave.open('audio/fx_bed_v1.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote audio/fx_bed_v1.wav', DUR)
