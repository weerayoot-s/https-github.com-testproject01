import numpy as np, subprocess, wave, json
SR = 44100
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "../voice.mp3", "-ac", "1", "-ar", str(SR), "v_raw.wav"], check=True)
with wave.open("v_raw.wav") as w: y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = int(SR * 0.01); nf = len(y) // hop
rms = np.sqrt(np.mean(y[:nf * hop].reshape(nf, hop) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
quiet = db < -42
# runs of quiet frames
sil = []; i = 0
while i < nf:
    if quiet[i]:
        j = i
        while j < nf and quiet[j]: j += 1
        sil.append((i * 0.01, j * 0.01)); i = j
    else: i += 1
dur = len(y) / SR
speech_end = max(a for a, b in sil if b >= dur - 0.02) if sil and sil[-1][1] >= dur - 0.02 else dur
def target(s): return min(s, 0.22 + (s - 0.22) * 0.2, 0.40)
keep = []; bp = [[0.0, 0.0]]; cut_total = 0.0; prev = 0.0; n_cut = 0
for a, b in sil:
    if a < 0.05 or b > speech_end + 0.05: continue   # leading / trailing silence handled separately
    s = b - a; n = target(s)
    if s - n < 0.03: continue
    ra, rb = a + n / 2, b - n / 2
    keep.append((prev, ra)); prev = rb
    bp.append([round(ra, 3), round(ra - cut_total, 3)]); cut_total += rb - ra
    bp.append([round(rb, 3), round(rb - cut_total, 3)]); n_cut += 1
tail_end = min(dur, speech_end + 0.35)
keep.append((prev, tail_end))
fade = int(SR * 0.006); parts = []
for a, b in keep:
    seg = y[int(a * SR):int(b * SR)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg)
out = np.concatenate(parts)
with wave.open("voice_tight.wav", "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
def T(x):
    for k in range(1, len(bp)):
        x1, y1 = bp[k]
        if x <= x1:
            x0, y0 = bp[k - 1]; return y0 + (x - x0) * ((y1 - y0) / (x1 - x0) if x1 > x0 else 0)
    return bp[-1][1] + x - bp[-1][0]
json.dump({"bp": bp, "speech_end_old": round(speech_end, 3), "speech_end_new": round(T(speech_end), 3), "new_dur": round(len(out) / SR, 3)}, open("timemap.json", "w"))
print(f"old {dur:.2f}s  speech_end {speech_end:.2f} -> {T(speech_end):.2f}  new file {len(out)/SR:.2f}s  gaps cut {n_cut}  removed {cut_total:.2f}s")
big = sorted([(b - a, a) for a, b in sil if a > 0.05 and b < speech_end + 0.05], reverse=True)[:12]
print("longest old gaps:", [(round(s, 2), round(a, 2)) for s, a in big])
