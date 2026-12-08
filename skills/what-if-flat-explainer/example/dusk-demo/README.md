# Dusk Anime demo: "ถ้าดวงจันทร์หายไป" (16.6 s)

Music + SFX and karaoke captions, no voice-over yet: the user records `script-lumina.txt` (the ~60 s
version) in Lumina, and the full clip is timed to that voice like the other styles.

| time | picture | enter |
|---|---|---|
| 0-4.2 | dusk city over water with the moon; at 2.5 a cream flash and the moon is gone | first |
| 4.2-8.4 | pull back to orbit: Earth's limb, a dashed empty orbit, callout "MOON · ว่างเปล่า", "384,400 กม." | pullback |
| 8.4-12.4 | dive to the sea: the water line drops, callout to the old high tide, "1/3 TIDES" | dive |
| 12.4-16.6 | moonless night city: "0 FULL MOON", "คืนเดือนเพ็ญ จะไม่มี อีกแล้ว" | punch |

Files: `scenes.jsx`, `edit.jsx` (calls `loadDuskFonts(p)`), `sfx_plan.json` (mix with a silent
`voice` file: `ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t 16.6 silence.wav`),
`gallery-edit.jsx` (every dusk.jsx component, one beat each), `script-lumina.txt`.

Facts used (rounded, say "ราว"): mean Earth-Moon distance 384,400 km; the Sun's tide is a little under
half the Moon's, so with no Moon the tides shrink to about a third of today's spring tides; no more
full moons or lunar eclipses; over millions of years Earth's tilt could wobble far more without the
Moon to steady it.
