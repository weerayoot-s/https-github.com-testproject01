"""Word-timed captions from timeline/timeline.json.

  python tools/captions.py   -> captions/captions.json, captions/captions.srt, captions/captions.ass

Chunks of up to 4 words (5 if the last is short), broken at punctuation, shown from the first
word's start until the next chunk starts (or 0.6 s after the last word).  The compositor draws
them; the SRT/ASS copies are for editors and platforms.
"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TL = json.load(open(os.path.join(ROOT, 'timeline', 'timeline.json')))
words = TL['words']

def is_initial(t):
    return len(t) == 2 and t[0].isupper() and t[1] == '.'


# 1) phrases: break after . ? ! and ellipses (not initials like "B."), and at commas when both
#    sides have at least two words
phrases, cur = [], []
for i, w in enumerate(words):
    cur.append(w)
    t = w['w']
    nxt = words[i + 1] if i + 1 < len(words) else None
    hard = (t[-1] in '.?!' and not is_initial(t)) or t.endswith('...')
    if hard or nxt is None:
        phrases.append(cur)
        cur = []
phr2 = []
for ph in phrases:
    part = []
    for j, w in enumerate(ph):
        part.append(w)
        rest = len(ph) - j - 1
        if w['w'][-1] == ',' and len(part) >= 2 and rest >= 2:
            phr2.append(part)
            part = []
    if part:
        phr2.append(part)
# 2) balanced chunks of at most 4 words
#    (initials stay with the name that follows them: "B. F. Skinner" is one unit)
chunks = []
for ph in phr2:
    units, u = [], []
    for w in ph:
        u.append(w)
        if not is_initial(w['w']):
            units.append(u)
            u = []
    if u:
        units.append(u)
    k = -(-len(units) // 4)
    base, extra = divmod(len(units), k)
    i = 0
    for j in range(k):
        n = base + (1 if j < extra else 0)
        chunks.append([w for un in units[i:i + n] for w in un])
        i += n

out = []
for k, c in enumerate(chunks):
    s = c[0]['s']
    nxt = chunks[k + 1][0]['s'] if k + 1 < len(chunks) else None
    e = c[-1]['e'] + 0.6
    if nxt is not None:
        e = min(e, nxt - 0.02) if nxt - c[-1]['e'] < 0.6 else e
    out.append({'start': round(s, 3), 'end': round(e, 3), 'text': ' '.join(w['w'] for w in c),
                'words': [{'w': w['w'], 's': w['s'], 'e': w['e']} for w in c]})

os.makedirs(os.path.join(ROOT, 'captions'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'captions', 'captions.json'), 'w'), indent=1)


def ts(t, sep=','):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{int(s):02d}{sep}{int(round((s % 1) * 1000)) % 1000:03d}'


with open(os.path.join(ROOT, 'captions', 'captions.srt'), 'w') as f:
    for i, c in enumerate(out, 1):
        f.write(f"{i}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n\n")


def ass_t(t):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f'{int(h)}:{int(m):02d}:{s:05.2f}'


with open(os.path.join(ROOT, 'captions', 'captions.ass'), 'w') as f:
    f.write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\n'
            'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, '
            'Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, '
            'MarginR, MarginV, Encoding\n'
            'Style: Default,DejaVu Sans,48,&H00FFFFFF,&H0040D8FF,&H00201A14,&H90000000,1,0,0,0,100,100,0,0,1,4,0,2,'
            '80,80,420,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    for c in out:
        parts = []
        for w in c['words']:
            parts.append('{\\k%d}%s' % (max(1, round((w['e'] - w['s']) * 100)), w['w']))
        f.write(f"Dialogue: 0,{ass_t(c['start'])},{ass_t(c['end'])},Default,,0,0,0,,{' '.join(parts)}\n")

print(len(out), 'caption chunks')
for c in out:
    print(f"{c['start']:6.2f}-{c['end']:6.2f}  {c['text']}")
