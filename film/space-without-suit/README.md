# What if you stepped into space without a suit? (Thai Short, full 3D)

Vertical 1080×1920, 30 fps MP4. Code-rendered with three.js in headless Chromium (no AI video).

## Files
- `../../scripts/space-without-suit.th.md`: the approved script (v1, 9 lines). The film uses the tightened v2 wording listed in `timeline/narration.json`.
- `timeline/narration.json`: the single timeline (line and caption-chunk times measured from the recorded audio). Scenes, captions and sound effects all read it.
- `audio/v1/`: first narration take (too long, ~78 s; kept for reference).
- `audio/v2/line*.mp3`: narration v2 (lines 1–6, 8, 9 new; line 7 reused from v1 because its wording did not change).
- `audio/fx_bed_v1.wav`: ambience + effects, synthesized by `src/sound.py` (all original, no samples).
- `audio/mix_v1.wav`: final mix (about -14 LUFS integrated).
- `src/film.html`: every shot, deterministic from the time `t` (seeded randomness, no wall clock).
- `src/render.js`, `src/serve.js`: frame renderer (Playwright; serves files through request interception).
- `renders/v2/space-without-suit_v2.mp4`: the delivered film. v2 = v1 with the line-8 "unconscious" shot brightened (frames 1434–1576 re-rendered). Frames and the v1 MP4 stay out of git.

## Voice
Higgsfield `elevenlabs_v4`, preset voice **Arthur** (`30fc8796-ceb6-4a66-b3a7-4a145ef7f346`), one line per take.
For the TTS input only, "1966" was written as "หนึ่งเก้าหกหก" and "NASA" as "นาซ่า". Every line was trimmed of silence and sped up by 4 % (`atempo=1.04`).

## Commands
```
npm i three@0.170.0 @fontsource/kanit@5
python3 src/sound.py
node src/render.js renders/v2/frames --workers 3
ffmpeg -framerate 30 -i renders/v2/frames/f%05d.jpg -i audio/mix_v1.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest renders/v2/space-without-suit_v2.mp4
```
Caption timings come from the measured line audio, split at detected pauses, so they are approximate within a line (there is no word-level alignment).

The mix (`audio/mix_v1.wav`) is narration +2.1 dB, the effects bed -5.8 dB, a limiter, then +1.08 dB: about -14 LUFS integrated, -3.2 dBFS peak (measured, not listened to).
