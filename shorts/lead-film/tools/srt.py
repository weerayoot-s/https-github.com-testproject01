"""Write an English SRT from audio/words_final.json: phrases break on punctuation or every 7 words.
Usage: python tools/srt.py audio/words_final.json exports/lead-lab-short_v1.en.srt"""
import json, sys
W = json.load(open(sys.argv[1])); cues, cur = [], []
for i, w in enumerate(W):
    cur.append(w)
    last = i == len(W) - 1 or W[i + 1]['line'] != w['line']
    if last or w['w'][-1] in '.,?!:' or w['w'].endswith('...') or len(cur) >= 7:
        cues.append(cur); cur = []
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"
with open(sys.argv[2], 'w') as f:
    for n, c in enumerate(cues, 1):
        end = c[-1]['e'] + 0.25
        if n < len(cues): end = min(end, cues[n][0]['s'] - 0.02)
        f.write(f"{n}\n{ts(c[0]['s'])} --> {ts(end)}\n{' '.join(x['w'] for x in c)}\n\n")
print(len(cues), 'cues')
