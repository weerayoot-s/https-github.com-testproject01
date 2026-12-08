---
name: what-if-flat-explainer
description: Make a vertical 9:16 Thai "ถ้า...?" What-if science explainer in a Higgsfield Content Factory flat style, Night Flat, Violet Flat, Grain Primary (medical / inside-the-body) or Dusk Anime (space, disasters, "how big is it"), from the user's Thai voice-over. Everything is drawn in code with higgsedit in the Higgsfield sandbox, so it costs zero generation credits. Night Flat is a night street under a big cratered moon with Phum (mint hoodie "Mr.OodDog"), an orange cat, Uncle Piak's noodle cart, big red pop numbers and Thai captions. Violet Flat is violet rooms (night bedroom with a 3:07 clock, sky-blue office), pink and lavender cell fields, brains, lens and portal zooms, round-head characters in pajamas or an indigo "Mr.OodDog" hoodie, small white-on-colour tags with leader lines and dark number boxes. Grain Primary is flat cobalt, yellow and red print-grain fields with peach anatomy that glows (gullet, stomach, gut villi, blood, body map, liver, kidneys), white pills, rod and spiky bacteria, and a camera that rides the pill through the body, with white navy-outlined captions. Dusk Anime is a painted anime dusk sky (violet to peach, streak clouds lit from below, lens-flare stars) over a lit skyline and still water, with huge cream serif numbers, mono caps labels, thin leader-line callouts, Earth from orbit, meteors, flashes and fireballs, and karaoke captions with a gold key word. All four get tightened pauses, synth music + recorded SFX at -14 LUFS, and are saved to Higgsfield as a Content Factory result. A built-in library of 137 ready props (space, nature, city, home, body, science, disaster, data, Thai food, animals, Thai places) and 30 backdrops (sky, city, ocean, beach, forest, desert, mountains, polar, underwater, kitchen, lab, classroom, office, studio, orbit, body, Thai temple, rice field, floating market, river, Andaman sea) works in every style. Use this whenever the user asks for a Night Flat, Violet Flat, Grain Primary or Dusk Anime clip ("สไตล์ Night Flat", "สไตล์ Violet Flat", "Grain Primary", "Dusk Anime", a screenshot of a style page), a medical or health explainer (where a pill or food goes in the body, how a drug or vaccine works), a space or disaster what-if (an asteroid hits, the Moon disappears), a What-if video such as "ถ้าโลกหมุนเร็วขึ้น 2 เท่า", sends a Lumina TTS voice file for such a clip, asks for a Thai What-if script with Lumina voice tags (@อารมณ์=...), or wants music/SFX, pauses or the style changed on one of these clips.
---

# What-if flat explainer (Night Flat + Violet Flat + Grain Primary + Dusk Anime)

A vertical (1080×1920, 30 fps) Thai explainer in one of four Higgsfield Content Factory What-if
styles, built from code. The user's voice-over drives the timing. Every scene, character and label is
drawn with the bundled higgsedit JSX engine. The music bed is synthesized and the SFX come from
libraries already in the Higgsfield sandbox. No image, video or audio generation credits are used.

All styles share one pipeline (script → tighten → timings → scenes → music/SFX → render →
register). Only the drawing kit and a few layout rules differ.

| | Night Flat | Violet Flat | Grain Primary | Dusk Anime |
|---|---|---|---|---|
| look | indigo night street, huge cream moon, lit shophouses | deep violet rooms, pink/lavender cells, bokeh, glowing brain | flat cobalt / yellow / red print-grain fields, glowing peach anatomy | painted dusk sky violet → peach, streak clouds, lens flares, skyline over still water |
| cast | ภูมิ (mint hoodie `Mr.OodDog`), orange cat, ลุงเปี๊ยก | round-head ภูมิ in indigo `Mr.OodDog` hoodie or lavender pajamas | no characters: the pill (or food, germ, cell) is the hero | none: the sky, the city, the planet and the number are the heroes |
| text | big red PopBig + cream chips + Thai captions | word-by-word white Title, small colour Tags with leader lines, dark NumBox; no captions | white captions with a navy outline, key word yellow; navy/red end card | huge cream serif numbers + mono caps labels, thin callouts, karaoke captions (key word gold) |
| moves | slow push, crossfades | camera always moves; portal, whip, zoom and dissolve entrances | camera rides the subject (`Cam`), cuts between colour fields, lens insets, dives | cuts, slow push-ins, speed-line bursts, white flashes; pullback/dive/punch fit too |
| fits | what-if about the world | what-if about the body / mind | medical, health, "where does it go" | space, disasters, scale ("how far / how big / how strong") |
| engine | `chars`, `set`, `props`, `scene`, `ui`, `captions` | `violet.jsx` (+ `ui` fonts, any `props` such as `Globe`) | `grain.jsx` (+ `VScene`, `Lv`, `Swap`, `Lens` from violet.jsx) | `dusk.jsx` (+ `VScene`, `Lv`, `Swap` from violet.jsx, `Flash`, `Grade` from fx.jsx) |
| preset_id | `f310baeb-c11e-4886-af40-0dc0297b6829` | `8836843e-9e18-4ff5-a674-69a59a1644d6` | `35b896b4-89af-4ad1-8e8a-32d1708067e2` | `c43adbd5-e2db-4c99-9cfb-51befe289b55` |
| proven on | `example/earth-spin-2x/` (73 s, 11 scenes) | `example/violet-demo/` (14 s, 3 scenes, same voice) | `example/grain-demo/` (19 s, 6 scenes, music + SFX, no voice yet) | `example/dusk-demo/` (16.6 s, 4 scenes, music + SFX, no voice yet) |

**Hybrid Night × Violet:** if the user asks to mix the two, or wants transitions with depth and
strong colour play, read `references/transitions-color.md`. Use Night Flat sets for everyday beats and
Violet sets for facts, space and the inside of things. Link them with `dive`/`pullback` zooms, `wipe`
and `punch`, and change the `Grade` mood on each turn of the story. Proven on `example/hybrid-demo/`
(register it with the preset of the style that dominates).

**Choosing the style:** use the one the user names or shows (a screenshot of the style page counts).
For medical and health topics default to Grain Primary; for space, disasters and scale default to Dusk Anime. If they say none, ask once in one line; Night Flat was their first channel style. The styles
can share a topic and the same voice file, so a clip can be redone in the other style by redrawing
only the scenes.

## What is in this skill

| path | what it is |
|---|---|
| `engine/*.jsx` | Night Flat: palette + path helpers (`lib`), characters (`chars`), street set (`set`), props (`props`), labels (`ui`, `captions`), scene wrapper (`scene`), identity time map (`timemap`) |
| `engine/violet.jsx` | Violet Flat: palette `V`, backgrounds, Bedroom/Office sets, VHero/VHead/Sleeper, CellField/Germ/Plaque/FluidStreaks/Brain, Tag/NumBox/Title/Lens/EndCard/Calendar, `VScene` with portal/whip/zoom entrances |
| `audio/tighten.py` | shortens long pauses in the voice (≤0.4 s) and writes a time map |
| `audio/transcribe.py` | per-phrase faster-whisper timings for captions and scene cuts |
| `audio/nfaudio.py` | music bed + SFX + mix + two-pass -14 LUFS, driven by a JSON cue sheet; `list` browses the SFX |
| `new_project.sh` | makes `/home/user/what-if/<slug>/` with the whole engine, fonts and folders |
| `fonts/` | Kanit Bold/ExtraBold/Black (full Thai+Latin, OFL) |
| `library/` | **the prop and scene library**: 137 props in 11 categories (space, nature, city, home, body, science, disaster, data, food, animal, thai) and 30 full-screen backdrops, one standard for all (`x, y, s, at, enter, idle, tone`), picked by key with `Use`/`Backdrop`; pictures in `library/catalog/`, keys and Thai names in `library/CATALOG.md` |
| `references/lumina-script.md` | how to write the script with Lumina TTS voice tags |
| `references/engine-api.md` | every component of both kits, their props and the frame layout zones |
| `references/violet-style.md` | the Violet Flat study: shot list of the reference, palette, rules, what maps to which component |
| `engine/grain.jsx` | Grain Primary: palette `G`, `GrainBG`, `Sparkles`, `Tube`, `Glowing`, `HeadSide`, `Stomach`, `Villi`, `BloodFlow`, `BodyMap`, `Liver`, `Kidneys`, `Pill`, `Blister`, `Rod`, `Spiky`, `GCap`, `GEnd`, `Cam`, `Move` |
| `engine/dusk.jsx` | Dusk Anime: palette `D`, `loadDuskFonts`, `DuskSky`, `StreakClouds`, `DCity`, `Water`, `Flare`, `SpeedBurst`, `Asteroid`, `Trail`, `BowShock`, `EarthLimb`, `Fireball`, `Mushroom`, `Moon`, `BigNum`, `Callout`, `DCap`, `MixText` |
| `references/dusk-style.md` | the Dusk Anime study: shot list, rules, Thai adaptation, component map |
| `references/grain-style.md` | the Grain Primary study: shot list, rules, Thai adaptation, medical-fact rules, component map |
| `engine/fx.jsx` | depth transitions (ZoomLink, Flyby) and colour play (MOODS, Grade, NightSweep, ColorWipe, Flash, Burst, Shockwave, SpeedLines) |
| `references/transitions-color.md` | the study of depth zooms, colour moods and the hybrid rules |
| `references/higgsedit-notes.md` | higgsedit essentials and every error hit so far, with fixes |
| `example/earth-spin-2x/` | the full Night Flat clip: scenes, captions, edit.jsx, sfx_plan.json, script |
| `example/grain-demo/` | Grain Primary: the paracetamol journey (gullet → stomach → villi/blood → body → liver/kidneys → end card), a component gallery and a full Lumina script for the 60 s version |
| `example/dusk-demo/` | Dusk Anime: "ถ้าดวงจันทร์หายไป" (moon vanishes → pullback to orbit → dive to the tide line → moonless night), a component gallery and a Lumina script |
| `example/hybrid-demo/` | Night × Violet: street → pullback → space → dive → office (night sweeps in) → colour wipe → punch |
| `example/violet-demo/` | the Violet Flat demo (hook bedroom → portal to space → breakfast goes dark) and a gallery of every Violet component |

## The user's standing preferences

- Higgsfield has no Thai voice. The user writes nothing: you write the script, they record it in
  their own Lumina TTS (luminatts.vercel.app) and send the mp3. Never ask for their Lumina login.
- The script comes as **one copyable file**, with a voice tag on every phrase in the `@อารมณ์=...` form
  (see `references/lumina-script.md`).
- Pauses must feel tight: always run `tighten.py`.
- No "กดติดตาม / ตอนหน้า" outro: the user cut it from the first clip. End on the punchline unless they
  ask for an outro (if their audio has one, show it).
- Music and SFX are on by default.
- Phum's hoodie shows the embroidered name `Mr.OodDog` (no star) in both styles. Keep the Night Flat
  cast: ภูมิ, the orange cat, ลุงเปี๊ยก with his noodle cart.

## Workflow

Talk to the user in Thai. Keep them posted in one short line at each stage; renders and transcription
take minutes.

### 1. Script (when there is no voice yet)

Write the script per `references/lumina-script.md`: hook question → 6-8 consequence beats, each with
one number or picture → a local Thai joke → a short "so the real world is best" close. Aim for
75-85 s of raw speech. Save it as one `.txt` and send it with SendUserFile (or paste it in a single
code block), then wait for the voice file. For Violet Flat, prefer beats that can be shown inside the
body, a room or space (cells, brain, organs, a lens on a character), since that is where the style
shines.

### 2. Get the files into the Higgsfield sandbox

All drawing, audio and rendering runs in the Higgsfield sandbox (`sandbox_exec`), never locally.

1. **Skill files.** If `/home/user/wf-skill/engine/violet.jsx` is missing in the sandbox (files
   persist ~24 h), zip this skill's `engine audio fonts example new_project.sh` where your own shell
   runs, then `media_upload` (filename `wf-skill.zip`, a general file) → `curl -X PUT` it →
   `media_confirm` (type `file`) → in the sandbox `curl -sSf -o /home/user/wf-skill.zip <url> &&
   unzip -oq /home/user/wf-skill.zip -d /home/user/wf-skill`. If the PUT is refused by the session's
   network proxy, `upload.higgsfield.ai` has to be allowed in the environment first.
2. **Voice.** `media_upload` the user's mp3 the same way (or use its media URL if it came through
   Higgsfield), download it in the sandbox, then
   `bash /home/user/wf-skill/new_project.sh <slug> <voice-file>`. This creates
   `/home/user/what-if/<slug>/{edit,audio,fonts,pv}` with both kits and the fonts copied in.

### 3. Tighten the pauses, then get timings

```
cd /home/user/what-if/<slug>/audio
python3 /home/user/wf-skill/audio/tighten.py ../voice.mp3          # -> voice_tight.wav, timemap.json
python3 /home/user/wf-skill/audio/transcribe.py voice_tight.wav     # background: ~1-2 min
```
Tighten first, so every time you write from here on is in seconds of `voice_tight.wav` and `T()`
stays the identity. Run transcribe with `sandbox_exec background:true` and poll the log. Match each
script line to the printed phrases. The script is the source of all on-screen words: Whisper's Thai
spelling is unreliable, so use it only for timing. For word-level timing inside a phrase (to pop a
title word on the word that says it), run faster-whisper with `word_timestamps=True` on the tight
voice. Note where the last word ends: the clip ends about 0.8-1.4 s after it.

If the user later wants a clip re-timed (for example "the pauses are too long" on an existing edit),
run `tighten.py --jsx ../edit/timemap.jsx` on the original voice. Every scene time, `Lf()`/`Lv()` and
caption written through `T()` then follows the new voice.

### 4. Storyboard

Make a table: scene id, t0-t1 (tight-voice seconds), set, entrance, the text that pops and when,
character expressions per beat, prop and its key moment, SFX cues. Shared rules of thumb:
- 8-11 scenes of 3-9 s, cut on pauses. A new idea gets a new scene, and consecutive scenes change set.
- Pop each word or number on the syllable that says it, not before.
- Characters react: swap expressions on the beat (`<Show>` in Night Flat, `Swap` in Violet).
- Give every key fact a picture. **Pick it from the library first** (`library/CATALOG.md`, pictures in
  `library/catalog/`): a backdrop for the set (`Backdrop({k, time})`) and props by key
  (`<Use k="home.bulb" ... tone="<style>"/>`). Draw something new only when nothing fits, and then
  add it to the library (README "Add a prop") so the next clip can reuse it.

**Night Flat:** alternate Street and Space. Each scene gets one big red `PopBig` (≤4 Thai words or a
number) plus 1-2 cream chips, and captions run underneath. Props that worked: clock for day length,
globe for speed and oceans, scale for weight, satellite and TV static, flood on the street.

**Violet Flat** (details and the reference shot list in `references/violet-style.md`):
- Open on the **night Bedroom hook** (3:07 clock, eyes open in bed) with the question as a
  word-by-word `Title`, highlighted key word in pink.
- Move between worlds with entrances: `portal` from a circle in the current scene into the next world
  (into space, into the head, into the body), `whip` for "meanwhile / next", `zoom` for punchlines,
  `dissolve` otherwise. Every scene gets `push` (and often `pan`): the camera never stops.
- Labels are small `Tag`s (white bold text on pink, teal, violet, navy or orange) with a leader line to
  what they name; numbers go in a dark `NumBox`, counted with `values` when a number changes. Use at
  most 2-3 tags plus one NumBox per scene. No captions by default (the reference has none); if the user
  wants them, `Captions` from Night Flat works on top.
- Inside the body use `MicroBG` + `CellField` (+ `FluidStreaks`, `Germ`, `Plaque`, `Brain`). For a
  "space between cells grows" beat use `CellField({ spread: {at, dur, k} })` with a `Bracket` and a
  `NumBox`.
- End on the punchline. If the user wants a closing card, `EndCard` ("ถ้า...?" + pink underline) over
  `VSpace` with a glowing `Brain` or the hook image makes the clip loop back to the start.

**Grain Primary** (details in `references/grain-style.md`):
- Follow one hero through the body: the camera rides it (`Cam` keys follow its `Move` path).
- One colour field per scene; consecutive scenes change field. Cut on the beat; use `dive` into an
  organ, `pullback` from the blood to the `BodyMap` lens, `wipe` in the three primaries.
- Captions only (`GCap`, 2-4 Thai words per beat, one yellow key word), the end card is `GEnd`.
- Facts must be label-level and right; end a drug topic with "ถามแพทย์หรือเภสัชกร".
- Draw backgrounds past the screen (`GrainBG over`, `Villi x0/x1`, wide `BloodFlow` areas) so a
  zoom portal never shows a rectangle.

**Dusk Anime** (details in `references/dusk-style.md`):
- Open and close on the dusk skyline over water; the change the what-if makes shows in that same
  picture (the moon gone, a meteor, a flash).
- One huge cream `BigNum` per beat, with the unit and a mono caps `sub`; point at things with thin
  `Callout` lines. Never two big numbers on screen at once.
- Karaoke `DCap` for every line (2-4 words per beat, one gold key word).
- Saturated colour only for light events (`Flash`, `BowShock`, `Fireball`); the rest stays dusky.
- Labels that mix Thai and Latin go through `MixText`; a `Swap` item's scene must be built for that
  item's length (`CITY(gone, …)`, not the whole scene's).

### 5. Build the edit

In `edit/`, write the scene files and `edit.jsx`, modelled on the example for the style (copy its
patterns; reuse props across styles, e.g. Night Flat's `Globe` sits well in Violet `VSpace`). The
library files (`lb-*.jsx`) are already in `edit/`: `import { Use, Backdrop } from "./lb-index.jsx"`. Read
`references/engine-api.md` for the components and layout zones and `references/higgsedit-notes.md`
before writing JSX: most build errors have a one-line fix there. Then:
```
cd /home/user/what-if/<slug>/edit && higgsedit build edit.jsx
higgsedit frame . 12.4 --out ../pv/f12.png && convert ../pv/f12.png -resize 540x960 -quality 78 ../pv/f12.jpg
```
Preview at least one frame per scene (4 JPEGs per `sandbox_exec` via `image_paths`, ≤512 KiB
total), especially right after each pop, each expression change and in the middle of each portal or
whip. Look for text overlapping other text, anything under the caption band (Night Flat, y > 1420),
props pivoting wrongly, an empty frame at scene changes, and a portal that shows a hard rectangle
(give `portal.bg` the new scene's darkest colour). For Violet, `example/violet-demo/gallery-edit.jsx`
renders every component on five beats: build it once in a scratch folder when you need to check how
something looks.

### 6. Music and SFX

Write `audio/sfx_plan.json` (format in the `nfaudio.py` docstring; both examples have one). Cue logic
that worked:
- a whoosh at every scene cut (`t = scene t0 - 0.12`; for a portal, a pop when the circle appears and a
  soft air whoosh when it zooms; for a whip, `whoosh/mm18_whip_transition`); a pop on every chip or tag;
  a stamp or thud on every big number; one `synth:tick` per step of a counting NumBox;
- a sound for each visual event (clock ticks, power-down when the sky goes dark, sonic boom, water
  rush, wind, satellite beeps, TV static, a "womp" after a sad punchline, a ding on good news);
- `tense` spans over worry/danger sections switch the music to minor; `fast` spans add a busier
  shaker; `sparkles` on section changes; `stop` = end of the last word.

Browse sounds with `python3 /home/user/wf-skill/audio/nfaudio.py list --cat whoosh`, then:
```
python3 /home/user/wf-skill/audio/nfaudio.py mix --voice voice_tight.wav --plan sfx_plan.json --out mix_final.wav
```
It prints music vs voice level (about -11 dB while speaking) and the SFX peak ratio (≤0.7). If the
user says the music is too quiet or loud, change `music_db` (for example -6 louder, -12 quieter) and
mix again; no re-render is needed.

### 7. Render and finish

```
cd /home/user/what-if/<slug>/edit && higgsedit build edit.jsx && higgsedit render . --bitrate 8M --out ../raw.mp4 && cd .. &&
ffmpeg -nostdin -v error -y -i raw.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4
```
Run it with `background:true, size:"xl"`: a 75 s clip renders in about 1 min. Poll with short
`sleep` loops under 60 s. Check the duration and loudness of `final.mp4` (`ebur128`, about -14
LUFS) and grab 3-4 frames from the file itself.

### 8. Deliver

1. `media_upload` `final.mp4` → PUT from the sandbox → `media_confirm` (type `video`).
2. `register_result` with kind `content_factory`, that media_id and the style's preset_id from the
   table above, then `show_result` (action `content_factory`).
3. If your own shell can reach the video URL, download it, make a light copy
   (`-crf 26`, about 11 MB for 75 s) and send it with SendUserFile, so the user can watch it on their
   phone.
4. Tell the user, in Thai, what the clip contains (scene list), the length, -14 LUFS, and anything
   that deviates from their audio (missing lines, cut outro). You cannot hear the mix: say so and
   ask them to listen for music level and SFX choices.
5. If the work lives in a git repo, commit the project sources (not the videos) as the repo's rules say.

## Night Flat look

Deep indigo night (`#141A45` → `#4A4F9E`), a huge cream moon with craters and rays, purple
shophouses with warm lit windows, a street lamp light cone, red/yellow/cream labels with hard drop
shadows, white captions with an ink stroke and yellow accent words. Flat shapes with simple rim light
and shading, and no gradients on characters. Reference video:
`https://static-public-media.higgsfield.ai/what-if-styles/published/8aa9543300ebcb4c3ef9b7c976a5cf889c5c837f97a45b42f30701c6c0cfb2d7`.

## Violet Flat look

Deep violet (`#160D40` → `#3A2C88`) with soft pink and lavender glows and drifting bokeh. No
outlines anywhere: shading is a darker tint of the base colour (cells have a darker rim at the
bottom-right, heads a darker crescent). Cells are irregular pink (`#FB6CA7`) and lavender (`#9276FD`)
discs with a darker nucleus holding three white dots and white specks on the body. Daytime rooms are
sky blue (`#5CC3E0`) with a pink chair. Characters have round heads, tan skin (`#E39A63`), tufted
navy hair, white eyes with dark pupils, tired eye bags when sleepy, thick tube arms. Text is white
bold: big word-by-word titles with one pink word, small coloured tags with thin white leader lines,
dark number boxes. The camera always moves, scenes change through circles (portal/lens), whips and
dissolves. Reference video:
`https://static-public-media.higgsfield.ai/what-if-styles/published/68cb9699af6bbb43228716a882f8ec4c7455cfed28df5307db3f033195517b68`.
