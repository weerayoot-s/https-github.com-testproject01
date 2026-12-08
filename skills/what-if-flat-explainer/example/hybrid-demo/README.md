# Hybrid demo: Night × Violet (25 s)

The first 24.2 s of the earth-spin-2x voice, cut and faded like the violet demo
(`ffmpeg -t 24.2 -af afade=t=out:st=23.98:d=0.22`). It shows every depth transition and colour mood
from `references/transitions-color.md`:
street (dusk) → **pullback** into the globe (ice) → **dive** into the office (gold, then a
NightSweep into dusk) → **colour wipe** to space (ice → neon) → **punch** into "faster than sound" (neon).

| file | what |
|---|---|
| `scenes.jsx` | S1-S5 with the `link` objects for each transition |
| `edit.jsx` | compose, END 25.0 |
| `sfx_plan.json` | cue sheet for `nfaudio.py` |

Build: copy these files into a `new_project.sh` project's `edit/` (the engine includes `fx.jsx`), then
`higgsedit build edit.jsx && higgsedit render . --bitrate 8M --out ../raw.mp4`.
