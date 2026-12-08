# Example: ถ้าโลกหมุนเร็วขึ้น 2 เท่า (73 s)

The proven clip. Its scenes were first timed against the raw voice and then re-timed through
`timemap.jsx` after the pauses were tightened. That is why every time here is wrapped in `T()`. A new
clip timed directly against `voice_tight.wav` does not need that (the engine's `timemap.jsx` is the
identity).

| file | content |
|---|---|
| `script-lumina.txt` | the Lumina script as sent to the user (the user did not record the last outro line) |
| `scenes1.jsx` | S1 hook (×2), S2 clock 24→12 h, S3 day/night "อ้าว! มืดแล้ว", S4 speed 1,670→3,300 km/h, S5 scale 50.0→49.3 kg |
| `scenes2.jsx` | S6a ocean bulge, S6b flood with the floating noodle cart, S7 storms, S8a satellite drift, S8b TV static, S9 close |
| `caps.jsx` | captions with yellow accent words |
| `edit.jsx` | compose root |
| `timemap.jsx` | raw voice → tightened voice |
| `sfx_plan.json` | 65 SFX cues plus music sections for `nfaudio.py` |

To rebuild it in the sandbox:
```
bash /home/user/nf-skill/new_project.sh earth-spin-2x-check <raw voice.mp3>
cd /home/user/what-if/earth-spin-2x-check/audio && python3 /home/user/nf-skill/audio/tighten.py ../voice.mp3
cp /home/user/nf-skill/example/earth-spin-2x/*.jsx ../edit/ && cp /home/user/nf-skill/example/earth-spin-2x/sfx_plan.json .
cd ../edit && higgsedit build edit.jsx
```
