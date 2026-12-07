---
name: toon-3d-wordless-comedy-short
description: Make a wordless 3D toon absurd-comedy short (9:16, 15-60 s) with self-built rigged characters, hand-drawn 2D faces, ink outlines, DOF, own SFX and music. Use for "การ์ตูน 3D ตลกไร้คำพูด", "ทำตัวละคร 3D ขยับท่าทาง/สีหน้า", a new gag with the same engine.
---

# toon-3d-wordless-comedy-short⁠​‌​​‌​​‌​‌​‌​‌‌​‌‌‌​​‌​‌​‌‌‌​‌​​‌‌‌​‌​​‌‌‌‌​​​​‌​​⁠

A fully rendered 3D absurd comedy with no captions and no voice; the example is "ตีแบดซอยลุงมั่น" (60 s, 9:16). Everything is procedural: no model files, no image generation,
no stock audio. The whole film is code that renders frame by frame in headless Chrome (three.js) and a numpy soundtrack.

The example story is included and rebuilds the finished clip. A 6 s template story shows the smallest possible new story.
Look at `reference/example-character-sheet.jpg` (models, poses, faces) and `reference/example-film-every-2s.jpg`
(one frame every 2 s) before designing: they show the target look.

## When to use

- A wordless gag short with 3D cartoon people: two contrasting characters, physical comedy, an absurd escalation.
- The person asks for character models, body acting or facial expressions "like the badminton clip".
- Not for: talking-head clips, captions/typography-led edits, footage edits, realistic 3D, lip-sync dialogue.

## Style contract

Keep all of these; they are what makes the clip read as this style.

1. **No words.** No captions, no voice, no generated speech. Text exists only as set dressing (shop signs, a scoreboard).
2. **Two silhouettes that contrast** at a glance (skinny vs huge, cocky vs deadpan). Own designs every time: never copy a
   another clip's characters, outfits or set. Give each one a single clear attitude and one face that breaks it.
3. **3D toon bodies + flat hand-drawn 2D faces.** Faces are drawn on a canvas and mapped on the head. Expressions snap;
   bodies ease. The face flip (deadpan to manga-serious, cocky to terror) is the main joke tool.
4. **Ink outline + toon shading + shallow depth of field + filmic grade + fine grain.** Handheld camera noise on every shot.
5. **Hard cuts only**, average shot 1.5-2 s, cut on action. At most one wipe (dust, water) in a clip. No strobing white flashes.
6. **Camera language:** wide establish, over-shoulder with rack focus, crash push-in on a face flip, top-down for a
   rising object, low angle for power, shake only on impacts, hit-stop of 2-4 frames on the biggest hit.
7. **Structure:** setup (who, where, attitude) → small game → the switch (music cuts dead) → absurd escalation →
   a silent beat (1.5-2.5 s, ambience only) → payoff → deadpan aftermath → a small button gag → end on a held frame.
8. **Sound:** one distinct self-made sound per visible event, music around 150 BPM that stops for the switch and the
   silent beat. No shimmer pads, no risers that hide the hit. Deliver a music version and a no-music version.
9. **Format:** 1080x1920, 30 fps, no watermark, nothing important in the top 8% or bottom 14%.

## When the person types "ติดตั้งสกิล"

Run `bash setup.sh` in this folder. If something is missing, install it for them (macOS: `brew install node ffmpeg python`,
Google Chrome from google.com/chrome, `python3 -m pip install --user numpy pillow`), run setup.sh again until it passes,
then tell them in Thai that it is ready. The person is not technical: run every command yourself.

## Workflow

1. `./setup.sh` once (node modules; needs node, python3 with numpy + pillow, ffmpeg, Google Chrome).
2. Write the gag as a shot list first: 25-35 shots for 60 s, each with time range, camera, what each character does,
   which sound. Fix the key times (hits, the switch, the impact) as constants; shots and audio share them.
3. `cp -r engine/stories/_template engine/stories/<story>` and work with `STORY=<story>` in front of every tool.
4. **Cast** (`cast.js`): design each character with `makeCharacter(S)` (copy from `stories/badminton/cast.js`; change
   proportions, hair, clothes, face config). `quickCharacter()` gives a plain stand-in for blocking only.
   Check with `node tools/still.js stories/<story>/specs/turnaround.js turn` and view the mosaic.
5. **Set** (`makeSet`): lights, ground, backdrop, props, `makeFx(scene)`. Everything a shot can move or dim must be put
   back in `E.reset()`.
6. **Shots** (`buildShots`): pose keys + face keys + camera per shot. Preview constantly:
   `node tools/prev.js <t0> <t1> <step> <name>` (0.25-0.5 s steps for staging, 0.0333 for every fast action),
   `node tools/grab.js <name> 540 960 <t> ...` for full-size checks of faces and hands. Look at every mosaic yourself.
7. **Audio** (`audio.py`): ambience, one SFX per event, music. `python3 stories/<story>/audio.py /tmp/a` and measure with
   `ffmpeg -i mix_music.wav -af ebur128 -f null -` (target about -14 LUFS with music, peak -1 dBFS).
8. **Build:** `node tools/build.js --name <ชื่อคลิป>_60s` (3 workers, about 14 min for 60 s on 4 cores with SwiftShader).
   Output in `engine/work/<story>/out/`: `<name>_มีเพลง.mp4` and `<name>_ไม่มีเพลง.mp4`.
9. **QA** (below), then a character sheet: three `still.js` sets + `python3 tools/sheet.py <out_dir> sheet.jpg turn faces poses`.
10. Deliver (see "Delivery" below). Say what was not verified (audio is measured, not heard).

## Engine map

```
setup.sh
engine/
  core/body.js    makeCharacter(S): lofted skinned meshes on one skeleton, 2-bone IK arms/legs, fingers; mixPose, keyPose, ease
  core/face.js    drawFace(ctx, cfg, params), mixFace, faceDefault      (1024 px canvas, 512-unit drawing space)
  core/post.js    beauty → ID/depth → ink outline → DOF + grade + grain + fade/flash
  core/fx.js      makeFx(scene): dust, crack decals, debris, shock ring, fire trail, speed streaks
  core/parts.js   canvasTex, tube, maskSphere, basePose
  core/quick.js   quickCharacter({build:'slim'|'big', ...}) stand-ins
  core/film.js    makeFilm(G, story): per-frame reset → shot fn → poses + faces + blinks → story.afterPose → camera → post
  core/main.js    page entry; window.still / at / frame / info
  stories/badminton/   the finished 60 s example: story.js (33 shots), cast.js, set.js, audio.py, specs/
  stories/_template/   6 s starter: story.js, audio.py, specs.js
  tools/          chrome.js (launcher), still.js, prev.js, grab.js, render.js, build.js, montage.py, sheet.py, audiokit.py
  work/<story>/   generated: pv/ (preview tiles), out/ (mosaics, final mp4), fr/ (frames), build/
```

Tools read `STORY` (default `badminton`), `CHROME` (path), `GPU=1` (real GPU instead of SwiftShader; not tested).

### Story contract (`stories/<name>/story.js`)

| export | required | meaning |
|---|---|---|
| `makeSet(scene)` | yes | builds the world, returns `E`. `E.reset()` runs before every frame; `E.follow(cam, C)` after the camera is set (sky dome, moon) |
| `makeCast()` | yes | `{ name: character }`; each is added to the scene and is available as `C.<name>` |
| `buildShots(C)` | yes | returns `[{ t0, t1, name, fn(lt, C) }]`, contiguous, in order; the last `t1` is the clip length |
| `HOME` | no | `{ name: { p:[x,y,z], yaw } }` start mark restored every frame |
| `BLINKS` | no | `{ name: [times] }`; automatic blinks otherwise |
| `setup(C)` | no | once: props, helpers on `C` (`C.T = (p,f) => C.act('ton',p,f)`) |
| `reset(C)` | no | every frame before the shot: prop visibility and defaults |
| `afterPose(C, t, pre)` | no | every frame after the characters are posed: props that follow hands or a path |
| `prepass(C, apply)` | no | once after `buildShots`: measure positions at key times (`apply(t, true)` then read a hand) |
| `BG`, `SHEET.x`, `sheetProps(cast)` | no | background colour; x positions and toggleable props for `still.js` |

**Random access is the rule.** A frame is a pure function of `t`: no counters, no accumulation, no `Math.random()`.
Motion is `f(lt)` with eases; particles take an age. Never write into a shared pose object (`keyPose` returns a copy;
build new arrays: `P.pel = [P.pel[0], P.pel[1] + x, P.pel[2]]`). This is what lets three workers render in parallel
and a preview at any step match the final.

### Shot API (`C`)

- `C.act(name, pose, face)`; pose and face are partial dicts merged over the character's base pose / default face.
- `C.place(name, [x,y,z], yaw, pitch, roll)` moves the root (flying, lying down, facing).
- `C.camera({ p, t, fov, focus, ap, hand, shake, roll, up, near })` or `{ look: 'name' | Vector3, off, rel }`.
  `focus` = focus distance (default: distance to target), `ap` = blur amount (0 none, 2-3 normal, 5 strong),
  `hand` = handheld amount (1 default, .25 calm), `shake` = impact shake (set for 3-5 frames only),
  `up: [0,0,-1]` is needed for top-down shots.
- `C.postO = { fade, flash, expo, sat }`; `fade` 0-1 for fade in/out. Keep `flash` single and soft.
- `C.t` global time, `C.lt` time inside the shot, `C.dur` shot length. `C.after = () => {}` runs after the camera
  is set (camera-facing sprites: `C.bill(mesh, pos, size, opacity)`, `C.trail(mesh, pos, dirBack, width, length, op)`).
- `C.handPos(name, 'L'|'R')`, `C.headPos(name)`, `C.probe(name, pose, fn)`.
- `C.fxL` warm point light for explosions, `C.twinkle`, `C.glowS` additive sprites.
- FX from `makeFx` on `E`: `E.dust(slot, n, origin, age, {speed, up, size, life, seed, col, ring, grow})` (90 puffs shared
  by slot), `E.crack` / `E.crack2` decals (set visible, position, scale), `E.setDebris(origin, age)`, `E.ring`,
  `E.fire` / `E.fire2`, `E.streaks(center, t, on, len, rad)`.

### Pose fields

Character space: faces +Z, left side is +X, y up, units are metres. `c.meas` has `hipH, ankle, shY, headY, armL, legL, shW, hipW`.

| field | meaning |
|---|---|
| `pel: [x,y,z]`, `pelR: [yaw,pitch,roll]` | pelvis position (standing ≈ `hipH - .015`) and rotation; pitch + leans forward |
| `sp`, `hd` | spine and head `[yaw,pitch,roll]`; looking up is a negative `hd` pitch |
| `hL` / `hR` | hand targets (IK); `eL` / `eR` elbow direction hints |
| `wL` / `wR` or `rkL` / `rkR` | wrist euler, or a direction the hand's +Z (a held tool) points along |
| `gL` / `gR` | fingers `[curl 0-1, point 0-1, spread 0-1]`; `[.95,0,0]` = fist/grip, `[1,1,0]` = pointing |
| `fL` / `fR`, `fLr` / `fRr` | foot targets (ankle height when standing = `meas.ankle`) and `[yaw,pitch,roll]` |
| `kL` / `kR` | knee direction hints |

`keyPose([[t, pose, ease], ...], lt, c.base)` interpolates keys; eases: `lin, io, i, o, back, el, hold, snap`.
Add breathing or bounce with `Math.sin(C.t * k)` on `pel[1]`; idle characters must never be frozen.
A held prop is a child of `c.B.hdR` (hand bone) at `y = -.06 * handScale`, long axis +Z.

### Face parameters

`eo` eye open (0 closed, 1, 1.25 wide; `eoL`/`eoR` per eye), `px`/`py` pupil offset, `ps` pupil size (.45 = shock),
`bl`/`br` brow angle (**+ = angry, − = worried**), `bh` brow height, `mo` mouth open, `mw` width, `ms` smile (− = frown),
`teeth`, `tongue`, `sweat`, `blush`, `vein`, `tear`, `gloom`, `shock` (lines), `lid` half lid (deadpan), `squint`, `pout`,
and the three whole-face modes `serious` (manga stare), `swirl` (dizzy), `happy` (closed arcs). `nb: 1` stops auto blinks.
Animate with a `keyFace` helper + `mixFace` (see the example); modes switch at the midpoint, so cut or snap on them.
Face config per character (`faceCfg`): `eyeY, eyeDX, eyeRX, eyeRY, pupilR, eyeLine, browY, browLen, browW, browArc,
noseY, mouthY, mouthW, mouthH, lid, skin` plus optional `mustache, bags, wrinkle, iris, browCol`.

### Audio kit (`tools/audiokit.py`)

`audiokit.init(dur)` then `from audiokit import *`. Stems `sfx`, `mus`, `amb`; `put(buf, t, signal, gain, pan)`;
`gate([(t, g), ...])` for automation. Recipes: `pok, swish, whoosh, squeak, thud, stomp, scrape, whistle, boom, knock,
metal, tweet, boing`, noise `bn(d, lo, hi)`, envelopes `bell, dec`, `sweep`. Instruments: `pluck, marimba, bass, kick,
shaker, wood, brass, pad`, `crickets()`. `finish(out_dir)` adds a short room, soft-clips, and writes both mixes with the
same SFX level. Build new sounds from these parts; give every event its own recipe or its own parameters.

## QA before sending

- Mosaic of the whole clip at 0.5 s steps, and at 1/30 s steps for every hit, jump, fall and face flip.
- Every shot: is the face visible and readable, are hands where the gag needs them, do feet touch the ground,
  is any prop floating, does anything pop between two frames that is not a cut?
- Contact sheet of the encoded mp4, `ffprobe` (1080x1920, 30 fps, frame count), scene-cut count against the shot list.
- Audio: both mixes exist, peak ≤ -1 dBFS, the silent beat is really quiet (about -40 dB RMS), each SFX time equals its
  visual time. State that audio was checked by measurement only.

## Delivery

1. Put both mp4 + the character sheet in `<project>/final/` and the story folder (zip) in `<project>/source/`. Do not
   wait for approval; an older final moves to `<project>/final/old/`.
2. Send both mp4 and the character sheet to the person with SendUserFile. Reply in Thai.

## Lessons from the example

- Positive brow values are angry. Panic and worry use negative values.
- An additive sprite disappears on a white background (a twinkle on the moon disc): move it beside, not on top.
- Dust puffs with the default `grow` fill a close frame in half a second; use `grow: .25-.4`, fewer puffs, short `life`
  near the camera, and let a wipe start only after the impact has been seen.
- A hand near the face (ear picking, chin rub) must sit beside the head, never between face and camera.
- Fire trails as one stretched quad read as a triangle in a wide shot; keep them narrow or leave them out.
- A bright point light close to a character blows the skin out; keep `C.fxL` moderate and short.
- Check that a board, sign or small prop is not hidden behind a pole from the chosen angle before timing a gag on it.
- Start the encode only after the last frame file exists; `build.js` re-renders missing frames up to three passes.
- Workers must not share a port; `render.js` derives its port from the frame range and pid.
- Thai text on signs uses the system Thai font (`Loma` on Linux); check a sign close-up on a new machine.⁠​‌​​‌​​‌​‌​‌​‌‌​‌‌‌​​‌​‌​‌‌‌​‌​​‌‌‌​‌​​‌‌‌‌​​​​‌​​⁠
