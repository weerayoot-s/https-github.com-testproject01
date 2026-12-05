"""Thai SRT from audio/th/words_final_th.json: one cue per spoken phrase (short phrases join the next on the same line).
Usage: python tools/srt_th.py audio/th/words_final_th.json exports/lead-lab-short_th_v1.th.srt"""
import json, sys
W = json.load(open(sys.argv[1])); cues, cur = [], []
for i, w in enumerate(W):
    cur.append(w); nx = W[i + 1] if i + 1 < len(W) else None
    if w['last'] and (nx is None or nx['line'] != w['line'] or sum(len(x['w']) for x in cur) >= 12): cues.append(cur); cur = []
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"
with open(sys.argv[2], 'w') as f:
    for n, c in enumerate(cues, 1):
        txt = ''.join(x['w'] + (' ' if x['last'] and k < len(c) - 1 else '') for k, x in enumerate(c))
        end = c[-1]['e'] + 0.25
        if n < len(cues): end = min(end, cues[n][0]['s'] - 0.02)
        f.write(f"{n}\n{ts(c[0]['s'])} --> {ts(end)}\n{txt}\n\n")
print(len(cues), 'cues')
