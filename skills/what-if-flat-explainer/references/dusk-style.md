# Dusk Anime: study of the reference (space / disaster / "how big is it" explainers)

Higgsfield What-If style `dusk-anime`, preset_id `c43adbd5-e2db-4c99-9cfb-51befe289b55`.
Reference video (an asteroid hitting New York):
`https://static-public-media.higgsfield.ai/what-if-styles/published/22beec032955980fc5fbe858957c4e52182a4a1a61c780ed93defa6008c90cc8`

## Shot list of the reference

| beat | picture | move |
|---|---|---|
| hook | a meteor with a fiery trail over a dusk skyline, lens-flare stars | push-in |
| size | a huge cream serif "1 km" with a small mono label; a dimension bracket beside skyscrapers | cut |
| speed | "10 miles/second" over radial speed lines | speed-line burst |
| entry | Earth's limb from orbit, a thin line labelled "EDGE OF SPACE" | cut |
| plasma | a glowing bow shock around the rock, a thin callout "AIR, CRUSHED INTO PLASMA / NO TIME TO FLOW ASIDE" | push-in |
| ground | looking up between buildings into the sun glare | cut |
| blast | a white-orange flash over the sunset, a field of mushroom clouds, "50,000 megatons", "×1,000" | flash, cut |
| damage | a fireball over Manhattan from above, crater ring top view ("15 mi", "9 mi"), shockwave dust over a suburb | cuts |
| global | the globe with a dust plume | cut |
| hope | an anime girl at a green HUD screen, a probe hitting an asteroid ("2022") | cuts |
| end | the calm dusk skyline again | slow push |

## Rules of the look

- **Painted anime dusk.** The sky runs from violet-navy at the top to peach and orange at the horizon.
  Long thin streak clouds are lit from below in peach and gold. Small stars and two or three
  lens-flare stars with long cross rays.
- **A city and water.** A dark skyline with lit warm windows, standing on still water with a long
  broken reflection column. The same skyline opens and closes the video.
- **The number is the hero.** One huge cream serif number per beat (`#FFF1D6`), with the unit smaller
  beside it and a small monospaced caps label underneath. Thin leader-line callouts with a dot on the
  thing they point at, the label in mono caps.
- **Light events.** Flashes, bow-shock glows and fireballs are the only saturated colour (orange,
  gold, white). Everything else stays dusky.
- **Captions** are karaoke: the whole line is shown in grey, each word turns white as it is spoken and
  the key word turns gold `#F5A524`, at about 75 % of the height.
- **Moves:** mostly cuts and slow push-ins, radial speed lines for speed, a white flash for impact.
  The demo also uses the engine's depth moves (pullback to orbit, dive into the sea), which fit the
  look because the sky and the planet share the same palette.
- **Sound:** calm pad that turns tense on the disaster, deep booms on impacts, stamps on the numbers.

## Thai adaptation

- Big numbers stay Latin serif (C059 Bold). Labels mix Thai and mono Latin caps: one text node holds
  one script, so `MixText` splits a label like "TIDES · แรงน้ำขึ้นน้ำลงเหลือราว" into runs.
- Captions in Kanit, 2-4 words per beat, the karaoke grey → white, the key word gold.
- Facts must be checkable: distances, speeds, energies. Round them and say "ราว" (about).
- Topics that fit: "ถ้าดวงจันทร์หายไป", "ถ้าอุกกาบาต 1 กม. ตกกลางกรุงเทพฯ", "ถ้าโลกหยุดหมุน",
  "ถ้าดวงอาทิตย์ดับ", "ถ้าน้ำแข็งขั้วโลกละลายหมด", "ถ้ามีหลุมดำผ่านระบบสุริยะ".

## What maps to which component (`engine/dusk.jsx`)

| reference | component |
|---|---|
| sky gradient, stars | `DuskSky({y, seed, stars, dur, glowX, warm})` |
| streak clouds lit from below | `StreakClouds({rows, seed, lit, drift, dur})` |
| skyline with windows | `DCity({y, seed})` |
| still water with the reflection column | `Water({y, seed, rx})` |
| lens-flare star | `Flare({cx, cy, s, dur, at})` |
| speed lines | `SpeedBurst` |
| meteor with trail, bow shock | `Asteroid`, `Trail({hx, hy, deg, len, w})`, `BowShock({cx, cy, r, deg})` |
| Earth from orbit | `EarthLimb({cx, cy, r, seed, lights})` |
| fireball, mushroom cloud | `Fireball`, `Mushroom` |
| moon | `Moon({cx, cy, r, halo})` |
| big serif number + mono label | `BigNum({text, unit, sub, y, size, at, dur})` |
| leader-line callout | `Callout({pts, label, sub, at, dur, size})` |
| karaoke captions | `DCap({words: [[text, t], ...], hi, y, size})` |
| Thai + Latin label | `MixText({s, x, y, w, size, col, mono, justify})` |
| flash, grade | `Flash`, `Grade mood="dusk"` from fx.jsx |

Fonts: call `loadDuskFonts(p)` in `edit.jsx` beside `loadFonts(p)`.

## The demo (`example/dusk-demo/`, "ถ้าดวงจันทร์หายไป", 16.6 s)

| scene | time | picture | enter |
|---|---|---|---|
| S1 hook | 0-4.2 | dusk city with the moon; at 2.5 a flash and the moon is gone | first |
| S2 | 4.2-8.4 | pull back to orbit: Earth's limb, a dashed empty orbit, "384,400 กม." | pullback |
| S3 | 8.4-12.4 | dive into the sea: the tide line drops, callout to the old high tide, "1/3" | dive |
| S4 | 12.4-16.6 | moonless night city, "0" FULL MOON, "คืนเดือนเพ็ญ จะไม่มี อีกแล้ว" | punch |
