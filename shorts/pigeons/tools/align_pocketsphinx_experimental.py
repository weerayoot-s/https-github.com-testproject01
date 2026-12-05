"""Forced-align narration to the script, line by line, with pocketsphinx's bundled en-us model.
Usage: python align.py audio.mp3 script.md out.json
1. Finds pauses (ffmpeg silencedetect) and splits the audio into speech pieces.
2. Chooses, by dynamic programming, which run of pieces each script line occupies (best acoustic alignment score).
3. Aligns words inside each line. Writes word and line timings in seconds."""
import sys, json, re, subprocess
from pocketsphinx import Decoder, Config, get_model_path
audio, script, out = sys.argv[1:4]
lines = []
for l in open(script, encoding='utf-8'):
    m = re.match(r'^\s*(\d+)\.\s+(.*)$', l)
    if m and int(m.group(1)) == len(lines) + 1: lines.append(m.group(2))
    elif lines and not m and l.strip(): break
NUM = {'1948': 'nineteen forty eight', '15': 'fifteen'}
EXTRA = {'anticlockwise': 'AE N T IY K L AA K W AY Z'}
def toks(line):
    r = []
    for tok in line.replace('...', ' ').split():
        t = re.sub(r"[^a-z0-9']", '', tok.lower().replace('’', "'"))
        if not t: continue
        for x in NUM.get(t, t).split(): r.append((x, tok))
    return r
SR = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
dur = len(pcm) / 2 / SR
sd = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=noise=-40dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', sd)]
se = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', sd)]
cuts = [0.0] + [(a + b) / 2 for a, b in zip(ss, se) if 0.05 < a < dur - 0.05] + [dur]
cfg = Config(hmm=get_model_path('en-us/en-us'), dict=get_model_path('en-us/cmudict-en-us.dict'), loglevel='FATAL')
d = Decoder(cfg)
for w, ph in EXTRA.items():
    if d.lookup_word(w) is None: d.add_word(w, ph, True)
def align(text_words, t0, t1):
    """Grammar-constrained decode of one stretch of audio; returns (score per frame, [(word, start, end)])."""
    seg = pcm[int(t0 * SR) * 2:int(t1 * SR) * 2]
    try:
        d.set_align_text(' '.join(text_words))
        d.start_utt(); d.process_raw(seg, full_utt=True); d.end_utt()
        h = d.hyp()
        if h is None: return None, None
        res = [(re.sub(r'\(\d+\)$', '', g.word), t0 + g.start_frame / 100, t0 + (g.end_frame + 1) / 100) for g in d.seg()]
        got = [w for w, _, _ in res if w not in ('<s>', '</s>', '<sil>', '[NOISE]')]
        if got != list(text_words): return None, None
        return h.score / max(1, (t1 - t0) * 100), res
    except Exception:
        return None, None
LT = [toks(l) for l in lines]
for tl in LT:
    for w, _ in tl:
        if d.lookup_word(w) is None: print('OOV', w)
n, P = len(lines), len(cuts) - 1
NEG = -1e18
best = {(0, 0): (0.0, None)}
for i in range(n):
    nw = len(LT[i])
    for (li, pj), (sc, _) in list(best.items()):
        if li != i: continue
        for pk in range(pj + 1, P + 1):
            t0, t1 = cuts[pj], cuts[pk]
            if t1 - t0 > nw * 0.75 + 1.5: break
            if t1 - t0 < nw * 0.18: continue
            s, _r = align([w for w, _ in LT[i]], t0, t1)
            if s is None: continue
            tot = sc + s * (t1 - t0)
            if (i + 1, pk) not in best or best[(i + 1, pk)][0] < tot:
                best[(i + 1, pk)] = (tot, (i, pj))
print('reached', sorted(set(k[0] for k in best)), 'P', P, [k for k in best if k[0]==max(kk[0] for kk in best)])
if (n, P) not in best:
    sys.exit('Alignment failed: no consistent split found. Check the audio says the script words.')
path, key = [], (n, P)
while best[key][1] is not None:
    prev = best[key][1]; path.append((prev[1], key[1])); key = prev
path.reverse()
words_out, lines_out = [], []
for i, (pj, pk) in enumerate(path):
    s, res = align([w for w, _ in LT[i]], cuts[pj], cuts[pk])
    k = 0
    for name, a, b in res:
        if name in ('<s>', '</s>', '<sil>', '[NOISE]'): continue
        disp = LT[i][k][1] if k < len(LT[i]) else name
        words_out.append({'word': name, 'display': disp, 'line': i + 1, 'start': round(a, 3), 'end': round(b, 3)}); k += 1
    lw = [w for w in words_out if w['line'] == i + 1]
    lines_out.append({'line': i + 1, 'text': lines[i], 'start': lw[0]['start'], 'end': lw[-1]['end'], 'score_per_frame': round(s, 1)})
json.dump({'audio': audio, 'duration': round(dur, 3), 'lines': lines_out, 'words': words_out}, open(out, 'w'), indent=1)
for x in lines_out: print(x['line'], x['start'], x['end'], x['score_per_frame'], x['text'][:48])
print('duration', round(dur, 2), 'words aligned', len(words_out))
