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
