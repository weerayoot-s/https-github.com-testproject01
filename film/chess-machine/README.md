# The Chess Machine That Fooled the World (English Short, 2D stickmen in a 3D world)

Vertical 1080×1920, 30 fps MP4, 63.3 s. Rendered in code with three.js in headless Chromium (no AI video).
The 3D set (salon, cabinet, gears, chessboard, the wooden figure, ship, desk) is built from geometry. The people are flat 2D stickmen drawn on canvas each frame and placed on billboard planes in the 3D world.

## Files
- `script.en.md`: the script (v2 as recorded, plus the v1 draft).
- `timeline/narration.json`: the single timeline (line and caption-chunk times measured from the recorded audio). Scenes, captions and sound effects all read it.
- `audio/v1/`: first narration take (77 s, too long; kept for reference).
- `audio/v2/line*.mp3`: narration v2 (lines 2–5 and 7–9 new; lines 1 and 6 reused from v1 because their wording did not change).
- `audio/narration_v2.wav`: trimmed, sped up 10 % and placed on the timeline.
- `audio/music_v1.wav`, `audio/fx_v1.wav`: the plucked minuet and the effects, synthesized by `src/sound.py` (all original, no samples).
- `audio/mix_v1.wav`: final mix (about -14 LUFS integrated).
- `src/film.html`: every shot, deterministic from the time `t`. `src/stick.js`: the 2D stickman drawer (poses, faces, costumes, props).
- `src/render.js`, `src/serve.js`: frame renderer (Playwright; serves files through request interception).
- `renders/v1/chess-machine_v1.mp4`: the film. Frames stay out of git.

## Voice
Higgsfield `elevenlabs_v4`, preset voice **Arthur** (`30fc8796-ceb6-4a66-b3a7-4a145ef7f346`), one line per take, English.

## Content notes
- The original 18th-century automaton was dressed in a costume that caricatured a real culture. This film deliberately shows a plain wooden figure in a plain robe and never uses the machine's historical nickname.
- The fire is shown with nobody present.

## Commands
```
npm i three@0.170.0 @fontsource/fredoka@5
python3 src/sound.py
ffmpeg -i audio/narration_v2.wav -i audio/music_v1.wav -i audio/fx_v1.wav -filter_complex "[1]volume=-15dB[m];[2]volume=2dB[f];[0][m][f]amix=inputs=3:normalize=0,volume=4.9dB,alimiter=limit=0.75:level=false" -ar 48000 audio/mix_v1.wav
node src/render.js renders/v1/frames --workers 3
ffmpeg -framerate 30 -i renders/v1/frames/f%05d.jpg -i audio/mix_v1.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest renders/v1/chess-machine_v1.mp4
```
Caption timings come from the measured line audio, split at detected pauses. They are approximate within a line because there is no word-level alignment.
