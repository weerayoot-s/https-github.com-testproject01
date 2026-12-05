"""Mix narration, music, sound effects and ambience from timeline/timeline.json.

  python tools/mix_audio.py [OUT.wav]      (default audio/mix_v001.wav)

- narration at its timeline offset, untouched apart from gain
- music sits ~15 LU under the voice while Arthur speaks, rises a little in the gaps (ducking)
- sound effects / ambience at the gains written in the timeline (relative to each file's peak)
- whole mix normalised to -14 LUFS integrated, peaks limited to about -1 dBFS
Prints the measured loudness and peak of the result.
"""
import json
import os
import subprocess
import sys

import numpy as np
import pyloudnorm as pyln

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SR = 48000
TL = json.load(open(os.path.join(ROOT, 'timeline', 'timeline.json')))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'audio', 'mix_v001.wav')
N = int(TL['duration'] * SR)
meter = pyln.Meter(SR)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def place(bus, clip, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        clip, i = clip[-i:], 0
    n = min(len(clip), len(bus) - i)
    if n > 0:
        bus[i:i + n] += clip[:n] * gain


def fade(clip, fin=0.01, fout=0.05):
    c = clip.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a:
        c[:a] *= np.linspace(0, 1, a)[:, None]
    if b and b < len(c):
        c[-b:] *= np.linspace(1, 0, b)[:, None]
    return c


def smooth_env(x, attack, release, rate=SR):
    out = np.empty_like(x)
    a = np.exp(-1 / (attack * rate))
    r = np.exp(-1 / (release * rate))
    y = 0.0
    for i, v in enumerate(x):
        c = a if v > y else r
        y = c * y + (1 - c) * v
        out[i] = y
    return out


# ---- narration
voice = np.zeros((N, 2))
narr = load(os.path.join(ROOT, TL['narration']['file']))
place(voice, narr, TL['narration']['offset'])
v_lufs = meter.integrated_loudness(narr)

# ---- voice activity -> duck envelope (computed at 100 Hz, then upsampled)
hop = SR // 100
frames = voice[: N // hop * hop, 0].reshape(-1, hop)
rms = np.sqrt((frames ** 2).mean(1) + 1e-12)
active = (20 * np.log10(rms) > (20 * np.log10(rms.max()) - 38)).astype(float)
# hold short gaps between words so the music does not pump
hold = np.convolve(active, np.ones(35), 'same') > 0
env100 = smooth_env(hold.astype(float), 0.06, 0.45, rate=100)
duck_db = -4.5 * env100                      # music drops 4.5 dB under speech
duck = np.repeat(db(duck_db), hop)
duck = np.pad(duck, (0, N - len(duck)), constant_values=1.0)[:, None]

# ---- music
music = np.zeros((N, 2))
mus = load(os.path.join(ROOT, TL['music']['file']))
m_lufs = meter.integrated_loudness(mus)
m_gain = db((v_lufs - 15.0 + 4.5 * 0.7) - m_lufs)      # ~ -15 LU under the voice once ducked
mus = fade(mus[:N], 0.4, 2.0)
place(music, mus, 0.0, m_gain)
music *= duck
# after the last word, let the music come up for the ending (+6 dB over 0.8 s)
t_last = TL['words'][-1]['e'] + 0.25
ramp = np.clip((np.arange(N) / SR - t_last) / 0.8, 0, 1)
music *= db(6.0 * ramp)[:, None]

# ---- sound effects
sfx_bus = np.zeros((N, 2))
cache = {}
for cue in TL['sfx']:
    f = cue['file']
    if f not in cache:
        c = load(os.path.join(ROOT, 'assets', 'sfx', f))
        cache[f] = c / (np.abs(c).max() + 1e-9)
    c = cache[f]
    off = int(cue.get('offset', 0) * SR)
    c = c[off:]
    if 'dur' in cue:
        c = c[: int(cue['dur'] * SR)]
    c = fade(c, 0.005, min(0.25, len(c) / SR * 0.3))
    place(sfx_bus, c, cue['t'], db(cue['gain_db']))

for amb in TL['ambience']:
    f = amb['file']
    if f not in cache:
        c = load(os.path.join(ROOT, 'assets', 'sfx', f))
        cache[f] = c / (np.abs(c).max() + 1e-9)
    c = cache[f]
    need = int((amb['to'] - amb['from']) * SR)
    reps = int(np.ceil(need / len(c)))
    c = np.tile(c, (reps, 1))[:need]
    c = fade(c, 0.6, 0.15)
    place(sfx_bus, c, amb['from'], db(amb['gain_db']))

# ---- sum, normalise, limit
mix = voice + music + sfx_bus
lufs = meter.integrated_loudness(mix)
mix *= db(-14.0 - lufs)
# soft limiter: look-ahead peak follower to -1 dBFS
ceiling = db(-1.0)
peak = np.abs(mix).max(1)
need = np.maximum(1.0, peak / ceiling)
la = int(0.005 * SR)
# windowed max for look-ahead, then smooth release
from numpy.lib.stride_tricks import sliding_window_view
padded = np.pad(need, (0, la), constant_values=1.0)
win = sliding_window_view(padded, la + 1).max(1)[:N]
g = 1 / smooth_env(win, 0.0005, 0.08)
g = np.minimum(g, 1 / win)
mix *= g[:, None]
mix = np.clip(mix, -ceiling, ceiling)

import soundfile as sf

os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR, subtype='PCM_24')
final = meter.integrated_loudness(mix)
print(f'voice {v_lufs:.1f} LUFS, music source {m_lufs:.1f} LUFS, music gain {20 * np.log10(m_gain):.1f} dB')
print(f'mix: {final:.1f} LUFS integrated, sample peak {20 * np.log10(np.abs(mix).max()):.2f} dBFS, '
      f'{len(mix) / SR:.2f} s -> {OUT}')
# stems for later edits
for name, bus in (('voice', voice), ('music', music), ('sfx', sfx_bus)):
    sf.write(os.path.join(os.path.dirname(OUT), f'stem_{name}.wav'), (bus * db(-14.0 - lufs)).astype(np.float32), SR,
             subtype='PCM_24')
