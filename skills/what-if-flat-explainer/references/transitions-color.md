# Transitions with depth + colour play (Night × Violet hybrid)

Study done for the request "การเปลี่ยนฉากแบบซูมเข้าซูมออกให้มีมิติ + ผสม 2 สไตล์ + เน้นเล่นสี".
Everything here lives in `engine/fx.jsx` and the `VScene` entrances in `engine/violet.jsx`.
Proven on `example/hybrid-demo/` (25 s, 5 scenes, 4 different transitions, 6 colour moods).

## 1. Why a zoom feels deep

A cut says "new picture". A zoom where the next picture is **already inside** the current one says
"the camera travelled there". That continuity is what makes the move feel 3-D. The rules:

- **Nest the next world at the focus point.** `ZoomLink` draws the inner scene in a circle at the
  focus `f`, scaled 1/S. The camera scales by S, so the circle grows until it is the whole screen.
  When the move ends, the real scene takes over at exactly the same picture (no jump).
- **Exponential scale.** `s = S^z`, with `z = smoothstep(u)`. Linear scale looks like it brakes.
  The focus stays pinned on screen: `offset = (f - c)(1 - z - s)`, sampled at 18 keyframes.
- **Parallax sells depth.** `Flyby` sends clouds, dots or cells past the camera, faster than the
  background (outwards on a dive, inwards on a pullback).
- **A coloured halo** (`halo`) around the porthole is the "light at the end of the tunnel". Use the
  next scene's mood colour: pink into night, warm yellow into daytime.
- **Zoom into something that means something:** the city on the globe, a window, an eye, a cell.

## 2. The transition menu (`VScene enter=`)

| enter | how long | what happens | use for |
|---|---|---|---|
| `dive` | `link.dur` ≈1.2-1.3 s | fly into a point; the next scene grows out of a circle | going inside: planet → city → room, body → cell |
| `pullback` | `link.dur` ≈1.25 s | the current scene shrinks into a circle in the next world | "zoom out to see the big picture" |
| `portal` | 1.5 s | a ring pops, holds, then opens | showing "what is inside" (Violet classic) |
| `wipe` | 0.7 s (cut at the middle) | diagonal colour bands sweep across | topic change with energy, "แต่...", "ทีนี้..." |
| `punch` | 0.1 s + 0.5 s flash | the new scene slams in at 1.3× with a coloured flash | punchline, record, climax |
| `whip` | 0.35 s | slides in with motion blur and speed lines | "meanwhile / next" |
| `zoom` | 0.4 s | 1.35 → 1 + fade | small emphasis |
| `dissolve` | 0.3 s | crossfade | the same place, a moment later |

`link` for dive/pullback: `{from, f:[x,y], S, dur, bg, halo, fly:{kind, n, cols}}`. `from` is
the previous scene's last picture, made **still** (no pops: `still` on Title/Tag/NumBox, every
`at = 0`, every `dur = pre`). `wipe`: `{dur, cols}`. `punch`: `{color}`.

Rhythm rules:
- Never use the same transition twice in a row. Alternate **depth** (dive/pullback) with
  **lateral** (wipe/whip) and **impact** (punch).
- The pre-roll is taken from the end of the previous scene. Start the move in the pause, so the
  first word of the new line lands as the move settles.
- Sounds: a soft air whoosh plus `synth:wind` for the length of a depth move, `mm19_sharp_cut` for a
  wipe, a low boom plus a pop for a punch.

## 3. Colour play

One **mood** per beat (`MOODS` in fx.jsx), laid over the scene with `Grade`. The mood changes
**on the turn of the story**, not on a timer.

| mood | feeling | example |
|---|---|---|
| `dusk` | night, mystery | hook on the night street |
| `ice` | space, calm facts | Earth from space, "1 day = 12 h" |
| `gold` | morning, good news | breakfast (low tint, warmth in light and leaks) |
| `neon` | speed, records, excitement | the spin doubles, "faster than sound" |
| `alarm` | danger, disasters | floods, storms |
| `micro`, `mint` | inside the body, fresh | cells, health |

`Grade({mood, at, dur, fadeIn, fadeOut, k})` layers: a `color`-blend tint, soft-light split light
(warm top, cool bottom), three slowly drifting `screen` leaks, and a `multiply` vignette. Cross two
grades over 0.5 s to change mood. Effects that change the colour as an event:
- `NightSweep`: night wipes across the room behind a glowing edge ("อ้าว! มืดแล้ว").
- `ColorWipe`: bands in the next scene's accent colours.
- `Flash` in the punch colour, `Burst` rays and `Shockwave` rings in pink, gold and mint.

Rules learned:
- A strong tint in the **complementary** colour turns the picture grey (gold over sky blue went sage
  green). Keep the tint low (`a` ≤ 0.08) and carry the warmth in the soft-light and the leaks.
- Warm text over cool scenes and cool chips over warm scenes. Keep titles white or gold. Never put
  pink text on a pink burst.
- Keep `k` ≤ 1.3. Opacities are clamped, but a stronger grade washes out the faces.

## 4. The Night × Violet hybrid

- **Earth / everyday beats** use the Night Flat world: the street, the moon, ภูมิ, the cat, ลุงเปี๊ยก.
- **Fact / space / inside beats** use the Violet world: VSpace, Office, cells, Tags, NumBox.
- **Text:** Violet's word-by-word `Title` for every line. Night Flat's big pink or gold `PopBig` for
  the one biggest number of a beat. `Tag` + `NumBox` for facts. No captions unless asked.
- **ภูมิ** keeps his look in both worlds: the Night Flat body on the street, and `VHero outfit="mint"`
  (mint hoodie `Mr.OodDog`, red headband) in Violet rooms.
- **The camera always moves** (`push` on every scene), as in Violet.
- Link the two worlds with depth moves: street → **pullback** → space → **dive** → office →
  **wipe** → space → **punch**.

## 5. The demo (`example/hybrid-demo/`, the first 24 s of the earth-spin voice)

| scene | time | world | enter | mood |
|---|---|---|---|---|
| S1 hook "ถ้าวันหนึ่ง… โลกหมุนเร็วขึ้น 2 เท่า" | 0-5.0 | Night street | first | dusk |
| S2 "1 day 24 → 12 h" | 5.0-9.3 | space, globe | pullback from the street into the globe | ice |
| S3 breakfast, then sudden dark | 9.3-13.75 | Violet office | dive into the globe | gold → NightSweep → dusk |
| S4 "1,670 → 3,300 km/h", faster than a plane | 13.75-22.3 | space, plane | wipe (pink/gold/mint) | ice → neon |
| S5 "faster than sound, almost 3×" | 22.3-25 | burst | punch (hot pink) | neon |
