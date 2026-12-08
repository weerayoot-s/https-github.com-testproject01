# Violet Flat: style study

Study of the Higgsfield Content Factory "Violet Flat" reference ("What if you stopped sleeping?",
about 40 s, 9:16). Reference video:
`https://static-public-media.higgsfield.ai/what-if-styles/published/68cb9699af6bbb43228716a882f8ec4c7455cfed28df5307db3f033195517b68`
(preset_id `8836843e-9e18-4ff5-a674-69a59a1644d6`). The right column names the `violet.jsx` piece that
draws each shot.

## Shot list of the reference

| # | shot | kit |
|---|---|---|
| 1 | Night bedroom, character awake in bed, clock 3:07, title "What if you / stopped / sleeping?" word by word | `Bedroom`, `Title` |
| 2 | Same room, clock jumps to 3:38, character sits up | `Bedroom({clock})`, `Swap` |
| 3 | Morning, character tired (hand on forehead, eye bags), an "Impairment" meter fills; "24 h awake" tag | `VHero({expr:"tired", pose:"head"})`, `Tag`, `NumBox` |
| 4 | Split screen with a cheerful character holding a drink: "Legally drunk", "0.1% BAC" | two `VHero`, `Tag`s (`VioletBG` teal/violet halves) |
| 5 | Lens over the head showing a pink brain | `Lens` + `Brain` |
| 6 | Dark brain with glowing gold channels, little cleaner creatures, "Glymphatic system" | `Brain({style:"glow"})`, `Germ`, `Tag` |
| 7 | Field of pink + lavender cells, "Brain cells" tag with leader line | `MicroBG` + `CellField` + `Tag` |
| 8 | Gap between two cells measured: "+0%" box with a bracket; gap grows when asleep | `CellField({spread})`, `NumBox`, `Bracket` |
| 9 | White fluid streaks wash between the cells, "Fluid" tag | `FluidStreaks` |
| 10 | "Without sleep": orange and purple spiky clumps stick between cells | `Plaque` |
| 11 | Day 2, sky-blue office, character at desk, lens with a brain that dims, "Microsleep 2–10 s" | `Office`, `Chair`, `VHero({pose:"desk"})`, `Desk`, `Lens`, `Tag` (orange for the day) |
| 12 | Day 3, purple room full of floating eyeballs (hallucinations) | `VioletBG` + drifting `VHead`s or circles |
| 13 | Rainbow spiral transition | (not in the kit: use `portal` or `zoom`) |
| 14 | 1964 record: orange retro room, calendar "11 / 1964", "264 hours" box, "High-school student" | `Calendar`, `NumBox`, `Tag` (orange `Grad` room) |
| 15 | Mint lab, "Week 1" calendar, lab rats in a cage | `Calendar`, `Tag` (mint `Grad` room) |
| 16 | Starfield, "Sleep isn't lost time." over cells with cleaner creatures | `VSpace`, `CellField`, `Title` |
| 17 | End card "What if...?" with pink underline, "you stopped sleeping" with one pink word, glowing brain | `EndCard` + `Brain({style:"glow"})` |

## Rules seen in every shot

- **No outlines.** Shapes are flat fills; shading is a darker tint of the same colour (a darker rim at
  the bottom-right of cells, a darker crescent on heads, a darker side on bodies).
- **No subtitles.** The voice carries the script; the screen shows only a title on the hook, then short
  tags (1-3 words) and numbers.
- **Tags:** small rectangles with radius 6-8, white bold text, colours pink `#E2456B`, teal `#1F8A86`,
  violet `#5B4BC4`, navy `#1C1A3A`, orange `#E06A2E`. A thin white leader line with a dot at the end
  points at the thing named.
- **Numbers:** a dark navy box at ~85% opacity with big white bold digits; counts up/down when the
  number changes; a white bracket measures gaps.
- **Hook title:** big white bold, top of frame, word by word; later words appear as the voice says
  them; one word may be pink.
- **Camera:** always moving (slow push or pan); scenes change through a circle (lens → portal), a whip,
  a spiral or a soft dissolve. The ending returns to the hook image so the clip loops.
- **Audio:** about -14 LUFS, light music under the voice, soft pops on tags, whooshes on changes.

## Palette

| use | colours |
|---|---|
| night bedroom | `#180E45` `#271860` `#3A2C88` `#6244B1` `#9B8DE1`, blanket `#E0468A`, rug `#B0448E` `#C9559E`, clock red `#FF4D6A` |
| micro world | background `#271357` → `#1B0E45`, pink cell `#FB6CA7` rim `#D9488A`, lavender cell `#9276FD` rim `#6D4EC7`, germs `#8A4FD6`, amyloid `#F29A3A` |
| glowing brain | `#1D1647` `#3A2C7A`, channels `#FFB547` `#FFE6A8` |
| day office | sky `#5CC3E0` → `#8ED6EC`, desk `#F4F7FF` / `#5F7FE0`, chair `#E8467E` |
| retro / history | `#E88C3B` `#F3CF8F` `#8E5336` |
| lab | `#B5E1E3` `#E8F3F3` accent `#EA6A91` |
| characters | skin `#E39A63` (shade `#C77B47`), hair `#1E1A3E`, pajama `#8F87EA` with `#D4CEFB` dots, hoodie `#4A3FB8` |

## Thai adaptation

- Kanit (bundled) replaces the reference's rounded Latin font; it carries Thai and Latin.
- Hook title: "ถ้าวันหนึ่ง..." small, then the premise big with the key number in pink
  (`"2 เท่า"`), then the question small ("ชีวิตเราจะเปลี่ยนไปแค่ไหน?").
- Thai tags stay short (≤12 characters); numbers in digits with a Thai unit (`ชม.`, `วิ`, `%`).
- Characters: the user's ภูมิ in the indigo hoodie with `Mr.OodDog`, or lavender pajamas in bed scenes.
