#!/usr/bin/env python3
"""tighten.py - shorten long pauses in a voice-over so the clip feels snappy.

usage: python3 tighten.py VOICE [--out voice_tight.wav] [--keep 0.22] [--ratio 0.2] [--max 0.40]
                            [--thresh -42] [--jsx timemap.jsx]

Every quiet run (below --thresh dBFS, 10 ms frames) longer than --keep is cut down to
min(keep + (len-keep)*ratio, max) seconds; speech itself is never touched (half of the kept
pause stays on each side of the cut). Leading silence is kept, trailing silence trimmed to 0.35 s.

Writes the tightened wav, timemap.json (breakpoints old->new seconds) and, with --jsx, a
timemap.jsx exporting T(oldSeconds) for an edit that was timed against the original voice.
"""
import argparse, json, subprocess, wave
import numpy as np

SR = 44100
ap = argparse.ArgumentParser()
ap.add_argument("voice"); ap.add_argument("--out", default="voice_tight.wav")
ap.add_argument("--keep", type=float, default=0.22); ap.add_argument("--ratio", type=float, default=0.2)
ap.add_argument("--max", type=float, default=0.40); ap.add_argument("--thresh", type=float, default=-42)
ap.add_argument("--jsx", default=None); ap.add_argument("--map", default="timemap.json")
a = ap.parse_args()

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.voice, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
hop = int(SR * 0.01); nf = len(y) // hop
db = 20 * np.log10(np.sqrt(np.mean(y[:nf * hop].reshape(nf, hop) ** 2, axis=1) + 1e-12))
quiet = db < a.thresh
sil, i = [], 0
while i < nf:
    if quiet[i]:
        j = i
        while j < nf and quiet[j]: j += 1
        sil.append((i * 0.01, j * 0.01)); i = j
    else:
        i += 1
dur = len(y) / SR
speech_end = sil[-1][0] if sil and sil[-1][1] >= dur - 0.02 else dur

def target(s): return min(s, a.keep + (s - a.keep) * a.ratio, a.max)

keep, bp, cut, prev, n = [], [[0.0, 0.0]], 0.0, 0.0, 0
for s0, s1 in sil:
    if s0 < 0.05 or s1 > speech_end + 0.05: continue
    t = target(s1 - s0)
    if (s1 - s0) - t < 0.03: continue
    ra, rb = s0 + t / 2, s1 - t / 2
    keep.append((prev, ra)); prev = rb
    bp.append([round(ra, 3), round(ra - cut, 3)]); cut += rb - ra
    bp.append([round(rb, 3), round(rb - cut, 3)]); n += 1
keep.append((prev, min(dur, speech_end + 0.35)))
fade = int(SR * 0.006); parts = []
for s0, s1 in keep:
    seg = y[int(s0 * SR):int(s1 * SR)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg)
out = np.concatenate(parts)
with wave.open(a.out, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())

def T(x):
    for k in range(1, len(bp)):
        x1, y1 = bp[k]
        if x <= x1:
            x0, y0 = bp[k - 1]; return y0 + (x - x0) * ((y1 - y0) / (x1 - x0) if x1 > x0 else 0)
    return bp[-1][1] + x - bp[-1][0]

json.dump({"bp": bp, "speech_end_old": round(speech_end, 3), "speech_end_new": round(T(speech_end), 3),
           "new_dur": round(len(out) / SR, 3)}, open(a.map, "w"))
if a.jsx:
    open(a.jsx, "w").write(f"""// old-voice seconds -> tightened-voice seconds (written by tighten.py)
const BP = {json.dumps(bp)};
export function T(x) {{
  for (let k = 1; k < BP.length; k++) {{
    const [x1, y1] = BP[k];
    if (x <= x1) {{ const [x0, y0] = BP[k - 1]; return +(y0 + (x - x0) * (x1 > x0 ? (y1 - y0) / (x1 - x0) : 0)).toFixed(3); }}
  }}
  const [xl, yl] = BP[BP.length - 1]; return +(yl + x - xl).toFixed(3);
}}
""")
big = sorted([(round(s1 - s0, 2), round(s0, 2)) for s0, s1 in sil if 0.05 < s0 and s1 < speech_end + 0.05], reverse=True)[:8]
print(f"{dur:.2f}s -> {len(out)/SR:.2f}s | {n} pauses shortened, {cut:.2f}s removed | last word ends {T(speech_end):.2f}s")
print("longest original pauses (len, at):", big)
