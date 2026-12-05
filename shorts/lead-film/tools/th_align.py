"""Align the Thai narration to its phrases without a Thai speech model, then tighten pauses.
Speech segments come from an energy gate; a dynamic program assigns the script's space-separated
phrases to those segments so that durations track the number of base (non-mark) Thai characters.
Sub-units inside a phrase ('|' in units_th.json) get times in proportion to their base characters.
Usage: python tools/th_align.py audio/th/narration_mark_th.mp3 audio/th/units_th.json audio/th/narration_final_th.wav audio/th/words_final_th.json"""
import sys, json, subprocess, unicodedata, numpy as np
src, units_p, out_wav, out_json = sys.argv[1:5]
SR = 44100; TEMPO = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop = int(0.01 * SR); fr = len(x) // hop
rms = np.sqrt(np.mean(x[:fr * hop].reshape(fr, hop) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
speech = db > db.max() - 38
# close tiny gaps (< 0.15 s) and drop tiny blips (< 0.06 s)
def runs(mask):
    r, i = [], 0
    while i < len(mask):
        j = i
        while j < len(mask) and mask[j] == mask[i]: j += 1
        r.append([mask[i], i, j]); i = j
    return r
for v, a, b in runs(speech):
    if not v and a > 0 and b < len(speech) and b - a < 15: speech[a:b] = True
for v, a, b in runs(speech):
    if v and b - a < 6: speech[a:b] = False
segs = [(a * 0.01, b * 0.01) for v, a, b in runs(speech) if v]
U = json.load(open(units_p))
base = lambda s: sum(1 for ch in s.replace('|', '') if unicodedata.category(ch)[0] == 'L')
P = [(li, p) for li, line in enumerate(U) for p in line]
C = np.array([base(p) for _, p in P], float); lines = [li for li, _ in P]
D = np.array([b - a for a, b in segs]); r = D.sum() / C.sum()
n, m = len(segs), len(P); INF = 1e18
dp = np.full((m + 1, n + 1), INF); bk = {}; dp[0, 0] = 0
for i in range(m + 1):
    for j in range(n + 1):
        if dp[i, j] >= INF or (i == m and j == n): continue
        for k in range(i + 1, min(m, i + 6) + 1):            # segment j holds phrases i..k-1
            if j >= n: break
            cross = sum(lines[q] != lines[q + 1] for q in range(i, k - 1))
            c = dp[i, j] + (D[j] - r * C[i:k].sum()) ** 2 + 2.0 * cross
            if c < dp[k, j + 1]: dp[k, j + 1] = c; bk[(k, j + 1)] = ('seg', i, j)
        for l in range(j + 2, min(n, j + 5) + 1):              # phrase i spans segments j..l-1
            if i >= m: break
            c = dp[i, j] + (D[j:l].sum() - r * C[i]) ** 2 + 0.15 * (l - j - 1)
            if c < dp[i + 1, l]: dp[i + 1, l] = c; bk[(i + 1, l)] = ('phr', i, j)
k, j = m, n; groups = []
while (k, j) != (0, 0):
    kind, i, jj = bk[(k, j)]; groups.append((kind, i, k, jj, j)); k, j = i, jj
groups.reverse()
ph = [None] * m
for kind, i, k, j0, j1 in groups:
    s, e = segs[j0][0], segs[j1 - 1][1]
    if kind == 'phr': ph[i] = (s, e)
    else:
        tot = C[i:k].sum(); t = s
        for q in range(i, k): d = (e - s) * C[q] / tot; ph[q] = (t, t + d); t += d
# tighten: cap every silence; longer cap at line breaks
CAP_IN, CAP_LINE, LEAD = 0.28, 0.45, 0.35
bounds = sorted(set([round(p[0], 3) for p in ph]))
keep = []; prev_e = 0.0; first = True
for q, (s, e) in enumerate(ph):
    gap = s - prev_e
    cap = LEAD if first else (CAP_LINE if lines[q] != lines[q - 1] else CAP_IN)
    if gap > cap: keep.append(('cut', prev_e + (cap if not first else 0), s - (0 if not first else cap)))
    prev_e = e; first = False
# build piecewise map old->new and new audio
cuts = [(a, b) for _, a, b in keep if b > a]
def mp(t):
    sh = 0.0
    for a, b in cuts:
        if t >= b: sh += b - a
        elif t > a: sh += t - a
    return (t - sh) / TEMPO
pieces = []; t0 = 0.0
for a, b in cuts: pieces.append(x[int(t0 * SR):int(a * SR)]); t0 = b
pieces.append(x[int(t0 * SR):int((ph[-1][1] + 0.4) * SR)])
y = np.concatenate(pieces)
tmp = out_wav + '.tmp.wav'
import wave
with wave.open(tmp, 'wb') as wf: wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'atempo={TEMPO}', out_wav], check=True)
import os; os.remove(tmp)
W = []
for q, ((li, p), (s, e)) in enumerate(zip(P, ph)):
    subs = p.split('|'); cs = [max(1, base(u)) for u in subs]; t = s
    for si, (u, cu) in enumerate(zip(subs, cs)):
        d = (e - s) * cu / sum(cs)
        W.append({'w': u, 'line': li, 'ph': q, 'last': si == len(subs) - 1, 's': round(mp(t), 3), 'e': round(mp(t + d), 3)}); t += d
json.dump(W, open(out_json, 'w'), ensure_ascii=False, indent=0)
print('segments', n, 'phrases', m, 'rate', round(r, 4), 's/char; raw', round(len(x) / SR, 2), 's -> final', round(len(y) / SR / TEMPO, 2), 's')
for (li, p), (s, e), g in zip(P, ph, range(m)): print(li + 1, f'{s:6.2f}-{e:6.2f}', p.replace('|', ''))
