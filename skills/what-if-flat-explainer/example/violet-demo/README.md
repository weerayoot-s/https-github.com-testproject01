# Example: Violet Flat demo (14.3 s)

The first three lines of "ถ้าโลกหมุนเร็วขึ้น 2 เท่า" (the same tightened Lumina voice as
`../earth-spin-2x/`, cut at 13.5 s) redrawn in Violet Flat. It proves the kit end to end: hook,
portal, whip, counting NumBox, tags with leader lines, a day-to-night change, music + 29 SFX cues,
-14.3 LUFS.

| file | content |
|---|---|
| `scenes.jsx` | S1 bedroom hook (sky starts racing, eyes go wide on "2 เท่า"), S2 portal from a circle on the wall into space: globe spinning, "1 วัน" tag, NumBox 24 → 12 ชม., S3 whip into a sunny breakfast room: NumBox 12 → 6 ชม., happy face, then "อ้าว! มืดแล้ว" (room darkens, window turns to night) |
| `edit.jsx` | compose root (voice at `../audio/voice_tight.wav`) |
| `sfx_plan.json` | cue sheet for `nfaudio.py` |
| `gallery-edit.jsx` | every Violet component on five 3 s beats (bedroom + title, cell field + NumBox + bracket + tag, office + lens brain, glow brain + end card, standing characters + calendar). Copy it with the engine into a scratch folder and `higgsedit frame` it to see the kit |

Times in `scenes.jsx` are seconds of the tightened voice, so the scenes use `Lv(t0, enter, portal)`
without `T()`.

Rebuild in the sandbox:
```
bash /home/user/wf-skill/new_project.sh violet-demo-check
cd /home/user/what-if/violet-demo-check
ffmpeg -v error -y -i <voice_tight.wav of earth-spin-2x> -t 13.5 -af "afade=t=out:st=13.32:d=0.18" audio/voice_tight.wav
cp /home/user/wf-skill/example/violet-demo/{scenes,edit}.jsx edit/ && cp /home/user/wf-skill/example/violet-demo/sfx_plan.json audio/
cd edit && higgsedit build edit.jsx
```
