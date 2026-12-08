---
name: night-flat-explainer
description: Make a "Night Flat" style (the Higgsfield Content Factory What-if look) vertical 9:16 Thai "ถ้า...?" science explainer clip from the user's Thai voice-over, drawn entirely in code with higgsedit in the Higgsfield sandbox, so it costs zero generation credits. Night street under a big cratered moon, Phum (mint hoodie embroidered "Mr.OodDog"), an orange cat, Uncle Piak's noodle cart, pop-in big numbers and chips, Thai captions, globe/clock/satellite props, tightened pauses, synth music + recorded SFX, -14 LUFS, saved to Higgsfield as a Content Factory result. Use this whenever the user asks for a Night Flat clip / "สไตล์ Night Flat" / a What-if video such as "ถ้าโลกหมุนเร็วขึ้น 2 เท่า", sends a Lumina TTS voice file for such a clip, asks for a Thai What-if script with Lumina voice tags (@อารมณ์=...), or wants music/SFX added or pauses tightened on one of these clips.
---

# Night Flat What-if explainer

A vertical (1080×1920, 30 fps) Thai explainer in the Higgsfield "Night Flat" What-if style, built from
code: the user's voice-over drives the timing; every scene, character and label is drawn with the
bundled higgsedit JSX engine; the music bed is synthesized and the SFX come from libraries already in
the Higgsfield sandbox. No image/video/audio generation credits are used.

Proven on "ถ้าโลกหมุนเร็วขึ้น 2 เท่า" (73 s, 11 scenes, 65 SFX cues); its full source is in
`example/earth-spin-2x/` and is the best reference for every step below.

## What is in this skill

| path | what it is |
|---|---|
| `engine/*.jsx` | the drawing engine: palette + path helpers (`lib`), characters (`chars`), night street set (`set`), props (`props`), labels/captions UI (`ui`, `captions`), scene wrapper + street/space sets (`scene`), identity time map (`timemap`) |
| `audio/tighten.py` | shortens long pauses in the voice (≤0.4 s) and writes a time map |
| `audio/transcribe.py` | per-phrase faster-whisper timings for captions and scene cuts |
| `audio/nfaudio.py` | music bed + SFX + mix + two-pass -14 LUFS, driven by a JSON cue sheet; `list` browses the SFX |
| `new_project.sh` | makes `/home/user/what-if/<slug>/` with the engine, fonts and folders |
| `fonts/` | Kanit Bold/ExtraBold/Black (full Thai+Latin, OFL) |
| `references/lumina-script.md` | how to write the script with Lumina TTS voice tags |
| `references/engine-api.md` | every component, its props and the frame layout zones |
| `references/higgsedit-notes.md` | higgsedit essentials and every error hit so far, with fixes |
| `example/earth-spin-2x/` | complete scenes, captions, edit.jsx, sfx_plan.json and script of the proven clip |

## The user's standing preferences (from the first clip)

- Higgsfield has no Thai voice. The user writes nothing: you write the script, they record it in
  their own Lumina TTS (luminatts.vercel.app) and send the mp3. Never ask for their Lumina login.
- The script comes as **one copyable file**, with a voice tag on every phrase in the `@อารมณ์=...` form
  (see `references/lumina-script.md`).
- Pauses must feel tight: always run `tighten.py`.
- No "กดติดตาม / ตอนหน้า" outro: the user cut it from the first clip. End on the punchline unless they
  ask for an outro (if their audio has one, show it).
- Music and SFX are on by default.
- Phum's hoodie shows the embroidered name `Mr.OodDog` (no star). Keep the cast: ภูมิ, the orange cat,
  ลุงเปี๊ยก with his noodle cart.

## Workflow

Talk to the user in Thai. Keep them posted in one short line at each stage; renders and transcription
take minutes.

### 1. Script (when there is no voice yet)

Write the script per `references/lumina-script.md`: hook question → 6-8 consequence beats, each with
one number or picture → a local Thai joke → a short "so the real world is best" close. Aim for
75-85 s of raw speech. Save it as one `.txt` and send it with SendUserFile (or paste it in a single
code block), then wait for the voice file.

### 2. Get the files into the Higgsfield sandbox

All drawing, audio and rendering runs in the Higgsfield sandbox (`sandbox_exec`), never locally.

1. **Skill files.** If `/home/user/nf-skill/engine` is missing in the sandbox (it persists ~24 h), zip
   this skill's `engine audio fonts example new_project.sh` where your own shell runs, then
   `media_upload` (filename `nf-skill.zip`, a general file) → `curl -X PUT` it → `media_confirm`
   (type `file`) → in the sandbox `curl -sSf -o /home/user/nf-skill.zip <url> && unzip -oq
   /home/user/nf-skill.zip -d /home/user/nf-skill`. If the PUT is refused by the session's network
   proxy, `upload.higgsfield.ai` has to be allowed in the environment first.
2. **Voice.** `media_upload` the user's mp3 the same way (or use its media URL if it came through
   Higgsfield), download it in the sandbox, then
   `bash /home/user/nf-skill/new_project.sh <slug> <voice-file>`. This creates
   `/home/user/what-if/<slug>/{edit,audio,fonts,pv}` with the engine and fonts copied in.

### 3. Tighten the pauses, then get timings

```
cd /home/user/what-if/<slug>/audio
python3 /home/user/nf-skill/audio/tighten.py ../voice.mp3          # -> voice_tight.wav, timemap.json
python3 /home/user/nf-skill/audio/transcribe.py voice_tight.wav     # background: ~1-2 min
```
Tighten first, so every time you write from here on is in seconds of `voice_tight.wav` and `T()`
stays the identity. Run transcribe with `sandbox_exec background:true` and poll the log. Match each
script line to the printed phrases. The script is the source of the caption words: Whisper's Thai
spelling is unreliable, so use it only for timing. Note where the last word ends: the clip ends
about 1.4 s after it.

If the user later wants a clip re-timed (for example "the pauses are too long" on an existing edit),
run `tighten.py --jsx ../edit/timemap.jsx` on the original voice. Every scene time, `Lf()` and caption
in the example already passes through `T()`, so the whole edit follows the new voice.

### 4. Storyboard

Make a table: scene id, t0-t1 (tight-voice seconds), set (Street or Space), the one big pop
(number/word) and when it pops, chips, character expressions per beat, prop and its key moment, SFX
cues. Rules of thumb that worked:
- 8-11 scenes of 3-9 s, cut on pauses. A new idea gets a new scene; alternate Street and Space so the
  eye gets a change.
- Each scene gets one big red PopBig (≤4 Thai words or a number) plus 1-2 cream chips. Pop them on
  the word that says it, not before.
- Characters react: switch Hero/Cat expression on the beat (`<Show>` swaps), e.g. curious → shock.
- Give every key fact a picture (clock for day length, globe for speed and oceans, scale for weight,
  satellite and TV static, flood on the street).

### 5. Build the edit

In `edit/`, write `scenes1.jsx`/`scenes2.jsx`, `caps.jsx` and `edit.jsx`, modelled on
`example/earth-spin-2x/` (copy its patterns; reuse props). Read `references/engine-api.md` for
components and layout zones and `references/higgsedit-notes.md` before writing JSX: most build
errors there have a one-line fix. Then:
```
cd /home/user/what-if/<slug>/edit && higgsedit build edit.jsx
higgsedit frame . 12.4 --out ../pv/f12.png && convert ../pv/f12.png -resize 540x960 -quality 78 ../pv/f12.jpg
```
Preview at least one frame per scene (4 JPEGs per `sandbox_exec` via `image_paths`, ≤512 KiB
total), especially right after each pop and each expression change. Look for: text overlapping the
moon or other labels, anything under the caption band (y > 1420), props pivoting wrongly, an empty
frame at scene crossfades.

### 6. Music and SFX

Write `audio/sfx_plan.json` (format in the `nfaudio.py` docstring; `example/earth-spin-2x/sfx_plan.json`
is a full one). Cue logic that worked:
- a whoosh at every scene cut (`t = scene t0 - 0.12`); a pop on every chip; a stamp or thud on every
  big number;
- a sound for each visual event (clock ticks, power-down when the sky goes dark, sonic boom, water
  rush, wind, satellite beeps, TV static, a "womp" after a sad punchline, a chime on good news);
- `tense` spans over worry/danger sections switch the music to minor; `fast` spans add a busier
  shaker; `sparkles` on section changes; `stop` = end of the last word.

Browse sounds with `python3 /home/user/nf-skill/audio/nfaudio.py list --cat whoosh`, then:
```
python3 /home/user/nf-skill/audio/nfaudio.py mix --voice voice_tight.wav --plan sfx_plan.json
```
It prints music vs voice level (about -11 dB while speaking) and the SFX peak ratio (≤0.7). The
user's other skills set music at roughly half the voice level. If the user says the music is too quiet
or loud, change `music_db` (for example -6 louder, -12 quieter) and mix again; no re-render is needed.

### 7. Render and finish

```
cd /home/user/what-if/<slug>/edit && higgsedit render . --bitrate 8M --out ../raw.mp4 && cd .. &&
ffmpeg -nostdin -v error -y -i raw.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```
Run it with `background:true, size:"xl"`: a 75 s clip renders in about 1 min. Poll with short
`sleep` loops under 60 s. Check the duration and loudness of `final.mp4` (`ebur128`, about -14
LUFS) and grab 3 frames from the file itself.

### 8. Deliver

1. `media_upload` `final.mp4` → PUT from the sandbox → `media_confirm` (type `video`).
2. `register_result` with kind `content_factory`, that media_id and preset_id
   `f310baeb-c11e-4886-af40-0dc0297b6829` (Night Flat), then `show_result` (action `content_factory`).
3. If your own shell can reach the video URL, download it, make a light copy
   (`-crf 26`, about 11 MB) and send it with SendUserFile, so the user can watch it on their phone.
4. Tell the user, in Thai, what the clip contains (scene list), the length, -14 LUFS, and anything
   that deviates from their audio (missing lines, cut outro). You cannot hear the mix: say so and
   ask them to listen for music level and SFX choices.
5. If the work lives in a git repo, commit the project sources (not the videos) as the repo's rules say.

## Night Flat look

Deep indigo night (`#141A45` → `#4A4F9E`), a huge cream moon with craters and rays, purple
shophouses with warm lit windows, a street lamp light cone, red/yellow/cream labels with hard drop
shadows, white captions with an ink stroke and yellow accent words. Flat shapes with simple rim light
and shading, and no gradients on characters. The reference video for the preset is
`https://static-public-media.higgsfield.ai/what-if-styles/published/8aa9543300ebcb4c3ef9b7c976a5cf889c5c837f97a45b42f30701c6c0cfb2d7`.
