# Pigeon rituals — Violet Flat "What if" Short (EN, 63.5 s)

Delivered: `exports/pigeon_rituals_violet_v001.mp4` (1080×1920, 30 fps, -14.7 LUFS integrated, true peak -0.4 dBTP).
Also saved to Higgsfield history (media f524fd7e-46f0-4a1b-9020-f93f3c592911, style preset Violet Flat).

- Voice: ElevenLabs v4, Arthur (stability 0.45), job d9cc9885-1631-4f47-a7fe-6451e23bebb2 → `project/voice.mp3`, `project/voice.json`
- Word timings (faster-whisper small): `project/words.json` → captions `project/edit/caps.js`
- Everything visual is drawn in code with Higgsedit: `project/edit/*.jsx` (`edit.jsx` = timeline; `scenes1/2.jsx` = shots; `lib/chars/sets/people/anim.jsx` = components)
- SFX + music bed synthesised in code: `project/sfx.py` (no samples, no licences needed)
- Script, fact notes and shot list: `script.md`; style frames: `styleframes/`

Rebuild (Higgsfield sandbox, project at `/home/user/what-if/pigeon-rituals/`):
1. `cd edit && higgsedit build edit.jsx && higgsedit render . --bitrate 8M --out renders/final.mp4`
2. `python3 sfx.py`, then mix: voice track + `sfx.wav` at 0.55, gain to about -14 LUFS (see the ffmpeg commands in the session).

## v002 (more motion, same voice take)
`exports/pigeon_rituals_violet_v002.mp4`, Higgsfield media 53ec3ecd-e744-4321-a03c-e7b7a53abfa3. Sources in `project/edit/` (v001 sources kept in `project/v001_edit/`).
- Camera: every scene pushes in (or pulls out on every third scene) by ~13–22 %, with a slow X/Y drift; out-of-focus foreground blobs drift for parallax (`Bokeh`).
- Characters breathe (`Live`) and blink (`blinkKF`, `blink` prop on Pigeon/Skinner/Person).
- Labels (`Label`) pop in word by word, draw a leader line with a dot to the thing they name, and float.
- Counters (`Ticker` + `count`): 1900→1948, seconds since the last feed, +0→15 s, turns, 0→6 of 8, 20→100 %, 1948→1971.
- Check: ffmpeg freezedetect finds no static stretch of 0.5 s or more; -14.7 LUFS; 1080×1920 at 30 fps; 63.5 s.
