"""Measure narration timing from the actual audio.
Usage: python phrase_timing.py narration.mp3 script.md out.json
- Detects pauses with ffmpeg silencedetect, giving speech pieces.
- Splits the script into phrases at sentence ends, '...' and ':'.
- Matches phrases to pieces in order (dynamic programming on syllable-weighted duration),
  so each phrase start/end sits on a measured pause.
- Inside a phrase, word times are interpolated by syllable count (estimates, flagged as such)."""
import sys, re, json, subprocess
audio, script, out = sys.argv[1:4]
lines = []
for l in open(script, encoding='utf-8'):
    m = re.match(r'^\s*(\d+)\.\s+(.*)$', l)
    if m and int(m.group(1)) == len(lines) + 1: lines.append(m.group(2))
    elif lines and not m and l.strip(): break
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower())
    if w == '1948' or re.sub(r'\D', '', w) == '1948': return 5
    if len(w) <= 1: return 1
    n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and not w.endswith(('le', 'ee')) and n > 1: n -= 1
    return max(1, n)
def syl_tok(t):
    return 5 if '1948' in t else (2 if re.fullmatch(r"[A-Z]\.", t) else syl(t))
phr = []  # (line, text)
for i, l in enumerate(lines):
    parts = re.split(r'(?<=[.?!:])\s+|(?<=\.\.\.)\s+', l)
    for p in parts:
        if p.strip(): phr.append((i + 1, p.strip()))
# join tiny initials like 'B.' 'F.' back
merged = []
for ln, p in phr:
    if merged and merged[-1][0] == ln and (re.fullmatch(r"(.*\b)?[A-Z]\.", merged[-1][1])):
        merged[-1] = (ln, merged[-1][1] + ' ' + p)
    else: merged.append((ln, p))
phr = merged
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio], capture_output=True, text=True).stdout)
sd = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', sd)]
se = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', sd)]
sil = [(a, b) for a, b in zip(ss, se)]
# speech pieces
pieces, t = [], 0.0
for a, b in sil:
    if a > t + 0.05: pieces.append((t, a))
    t = b
if dur > t + 0.05: pieces.append((t, dur))
W = [sum(syl_tok(w) for w in p.split()) for _, p in phr]
rate = sum(W) / sum(b - a for a, b in pieces)
n, P = len(phr), len(pieces)
INF = 1e18
cost = [[INF] * (P + 1) for _ in range(n + 1)]; back = [[None] * (P + 1) for _ in range(n + 1)]
cost[0][0] = 0
for i in range(n):
    for j in range(P):
        if cost[i][j] >= INF: continue
        for k in range(j + 1, P + 1):
            span = sum(b - a for a, b in pieces[j:k])
            exp = W[i] / rate
            c = cost[i][j] + (span - exp) ** 2 / max(exp, 0.5)
            if c < cost[i + 1][k]: cost[i + 1][k] = c; back[i + 1][k] = j
            if span > exp * 2.5 + 1: break
assign, k = [], P
for i in range(n, 0, -1):
    j = back[i][k]; assign.append((j, k)); k = j
assign.reverse()
words, phrases = [], []
for (ln, p), (j, k), w in zip(phr, assign, W):
    ps = pieces[j:k]
    toks = p.split(); ws = [syl_tok(x) for x in toks]
    total = sum(b - a for a, b in ps); acc = 0; cum = 0
    def at(frac_t):
        # map fraction of speaking time onto the pieces (skipping internal pauses)
        tt = frac_t * total
        for a, b in ps:
            if tt <= b - a: return a + tt
            tt -= b - a
        return ps[-1][1]
    for tok, s in zip(toks, ws):
        st = at(cum / w); cum += s; en = at(cum / w)
        words.append({'word': tok, 'line': ln, 'start': round(st, 3), 'end': round(en, 3), 'timing': 'interpolated'})
    phrases.append({'line': ln, 'text': p, 'start': round(ps[0][0], 3), 'end': round(ps[-1][1], 3), 'timing': 'measured'})
L = []
for i, l in enumerate(lines):
    ph = [x for x in phrases if x['line'] == i + 1]
    L.append({'line': i + 1, 'text': l, 'start': ph[0]['start'], 'end': ph[-1]['end']})
json.dump({'audio': audio, 'duration': round(dur, 3), 'syllables_per_second': round(rate, 2), 'lines': L, 'phrases': phrases, 'words': words}, open(out, 'w'), indent=1)
for x in phrases: print(f"{x['line']:2d} {x['start']:6.2f}-{x['end']:6.2f}  {x['text']}")
print('duration', round(dur, 2), 'pieces', P, 'phrases', n, 'fit cost', round(cost[n][P], 2))
