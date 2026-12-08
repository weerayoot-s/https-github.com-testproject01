#!/usr/bin/env python3
"""transcribe.py - phrase timings for captions and scene cuts.

usage: python3 transcribe.py voice_tight.wav [--out phrases.json] [--gap 0.15] [--max-len 4] [--model small]

Splits the voice at pauses (>= --gap s below -42 dBFS; phrases longer than --max-len are split again
at their longest inner dip) and transcribes each phrase on its own with
faster-whisper (Thai). Per-phrase transcription avoids Whisper skipping whole stretches of a long file.
Prints "start-end  text" rows; the text is only a guide for matching your script lines to times —
take caption words from the script, not from Whisper (Thai spelling from Whisper is unreliable).
Runs ~1-2 min on CPU for a 70 s voice: start it with sandbox_exec background:true.
"""
import argparse, json, subprocess, tempfile, wave, os
import numpy as np
from faster_whisper import WhisperModel

SR = 16000
ap = argparse.ArgumentParser()
ap.add_argument("voice"); ap.add_argument("--out", default="phrases.json")
ap.add_argument("--gap", type=float, default=0.15); ap.add_argument("--model", default="small")
ap.add_argument("--max-len", dest="max_len", type=float, default=4.0)
a = ap.parse_args()

pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.voice, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
hop = int(SR * 0.01); nf = len(y) // hop
loud = 20 * np.log10(np.sqrt(np.mean(y[:nf * hop].reshape(nf, hop) ** 2, axis=1) + 1e-12)) >= -42
# speech runs separated by >= gap of quiet
runs, i = [], 0
while i < nf:
    if loud[i]:
        j = i
        while j < nf:
            if loud[j]: j += 1; continue
            k = j
            while k < nf and not loud[k]: k += 1
            if (k - j) * 0.01 >= a.gap or k >= nf: break
            j = k
        runs.append([i * 0.01, j * 0.01]); i = j
    else:
        i += 1
merged = []
for r in runs:   # fold tiny blips into the phrase before them
    if merged and (r[1] - r[0] < 0.3 or r[0] - merged[-1][1] < 0.05): merged[-1][1] = r[1]
    else: merged.append(r)

def cut_long(s, e):
    """Split a phrase longer than --max-len at its longest inner dip (>= 40 ms quiet), recursively."""
    if e - s <= a.max_len: return [[s, e]]
    i0, i1 = int(s / 0.01) + 30, int(e / 0.01) - 30      # keep >= 0.3 s on both sides
    best, k = None, i0
    while k < i1:
        if not loud[k]:
            j = k
            while j < i1 and not loud[j]: j += 1
            if j - k >= 4 and (best is None or j - k > best[1] - best[0]): best = (k, j)
            k = j
        else:
            k += 1
    if best is None: return [[s, e]]
    m0, m1 = best[0] * 0.01, best[1] * 0.01
    return cut_long(s, m0) + cut_long(m1, e)

merged = [p for s, e in merged for p in cut_long(s, e)]

model = WhisperModel(a.model, compute_type="int8")
out = []
for s, e in merged:
    seg = y[max(0, int((s - 0.05) * SR)):int((e + 0.05) * SR)]
    tmp = tempfile.mktemp(suffix=".wav")
    with wave.open(tmp, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((seg * 32767).astype(np.int16).tobytes())
    segs, _ = model.transcribe(tmp, language="th", condition_on_previous_text=False, beam_size=3)
    text = "".join(x.text for x in segs).strip(); os.remove(tmp)
    out.append({"start": round(s, 2), "end": round(e, 2), "text": text})
    print(f"{s:6.2f}-{e:6.2f}  {text}", flush=True)
json.dump(out, open(a.out, "w"), ensure_ascii=False, indent=1)
print(f"{len(out)} phrases -> {a.out}")
