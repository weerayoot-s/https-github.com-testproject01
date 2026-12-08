# Grain Primary: study of the reference (medical / inside-the-body explainers)

Higgsfield What-If style `grain-primary`, preset_id `35b896b4-89af-4ad1-8e8a-32d1708067e2`.
Reference video (51 s, the journey of an antibiotic pill):
`https://static-public-media.higgsfield.ai/what-if-styles/published/ad20612f1e496d3779fe80e73d1e305b7a682180ecfa0cb60f61c645fb6f480d`

## Shot list of the reference

| time | picture | move |
|---|---|---|
| 0-4.5 | blue field, peach head in profile, yellow gullet tube with a red glowing outline, white pill in a yellow/red ring | camera rides the pill down the tube, zooming in |
| 6-9 | yellow field, red-pink stomach with white lines, a dark acid layer, yellow bubbles; the pill sits and breaks into white sparkles | slow push |
| 10.5-13.5 | top: red field with yellow villi fingers; bottom: blue blood with red cells and white streaks | pan down from the gut wall into the blood |
| 15 | blue field, peach body silhouette with red vessels, a heart, and a lens showing the blood | pull back out to the body |
| 16.5-18 | red field of pale worm-like bacteria, then a red spiky burst on blue | cut |
| 19.5-21 | yellow field, red and blue rod bacteria with white contour lines; they pop apart | cut, pops |
| 24-25.5 | a blue spiky germ, a "?" and a pink friendly rod: "can't tell friend from foe" | cut |
| 27 | red field of good gut bacteria (rods, beads, cocci) being hit | cut |
| 28.5-30 | the stomach inside a big peach circle (a lens) with wobble lines: "might feel queasy" | lens |
| 31.5-36 | blue field: a row of pills (dashed empty circles for the missed doses), spiky germs with orange glows multiplying | cut |
| 37.5-40.5 | yellow field: liver, kidneys and bladder; white particles flow out | cut |
| 42-43.5 | blue field, a cream blister pack | cut |
| 45-46.5 | red field, a yellow virus with blue spikes: "they don't work on colds" | cut |
| 48-51 | yellow end card: a pill, then navy bold text with a red last line | pop |

## Rules of the look

- **Three primary fields.** Cobalt blue `#2245B9`, warm yellow `#F6C230` and red-orange `#EE4A2F`.
  Every scene is one field, and consecutive scenes change field (blue → yellow → red/blue → blue →
  red → yellow ...). The organ or bug sits on it in a contrasting colour.
- **Print-grain texture.** Mottled lighter and darker blotches (like a riso print or a wet wash), a fine
  dot grain, a few pale specks, white glowing sparkles drifting upward. Sometimes faint ghost outlines
  of cells in the field.
- **Soft glowing outlines.** Anatomy is peach (`#F2A28C`) or flesh red (`#E2705C`) with a darker
  edge and a blurred glow halo. Tubes are yellow with a thick red edge and a red glow.
- **Simple, readable biology.** Pill = white disc with a score line. Bacteria = rounded capsules with
  white contour lines (red, blue, pink), spiky stars with nested lines and an orange glow, beads.
  Blood = red discs with a darker centre and white motion streaks.
- **The camera follows the subject.** The pill is the hero: the camera rides it down the gullet,
  pushes into the stomach, pans from the gut wall into the blood, and pulls back to the whole body.
  Use lens insets for "inside here".
- **Captions** are the only text during the story: white, very bold, rounded, with a dark navy outline,
  appearing word by word, with the key word in yellow, at about 62 % of the height. The end card is
  bold navy text on yellow with the warning line in red.
- **Sound:** light music, soft pops on every caption beat, whooshes on moves, bubbling for liquids.

## Thai adaptation

- Kanit 900 with a navy stroke stands in for the rounded Latin font. Captions are 2-4 Thai words per
  beat, one key word highlighted.
- **Medical facts must be right.** Use conservative, label-level facts (for example paracetamol: absorbed
  mostly in the small intestine, works in about 30-60 minutes, broken down by the liver, cleared by
  the kidneys, adults no more than 4,000 mg a day). Do not give dosing advice beyond the label. End on
  a safety line such as "ปรึกษาแพทย์หรือเภสัชกร" (ask a doctor or pharmacist) when the topic is a drug.
- Topics that fit: "กินยา 1 เม็ด ไปไหนบ้าง", "ถ้าไม่กินยาฆ่าเชื้อให้ครบ", "ถ้ากินน้ำแข็งเยอะ ๆ",
  "ถ้าไม่นอน 3 วัน", "ถ้าเลือดไม่มีเกล็ดเลือด", "เมื่อฉีดวัคซีน ร่างกายทำอะไร".

## What maps to which component (`engine/grain.jsx`)

| reference | component |
|---|---|
| coloured grain field | `GrainBG({col, seed, ghosts, dur, sparkle, over})` |
| white drifting sparkles | `Sparkles` |
| gullet / intestine / vessel | `Tube({pts, w, fill, edge})` |
| head in profile | `HeadSide` |
| stomach with acid and bubbles | `Stomach` |
| gut wall | `Villi`; blood: `BloodCell`, `BloodFlow` |
| body with vessels and heart | `BodyMap` (+ `Lens` from violet.jsx for the inset) |
| liver, kidneys, bladder | `Liver`, `Kidneys` |
| pill, ring shot | `Pill({ring})`; blister with missed doses: `Blister({gone})` |
| rod and spiky bacteria | `Rod`, `Spiky` |
| captions | `GCap({words: [[text, t], ...], hi})`; end card `GEnd` |
| camera follow / travelling particles | `Cam({keys: [[t, scale, fx, fy], ...]})`, `Move` |
| any shape with the glowing outline | `Glowing({d, fill, edge})` |
