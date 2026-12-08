# Prop and scene library (คลังพร็อพและฉาก)

Ready-made props and full-screen backdrops that every style can use. They are drawn in code, cost
no credits, and all follow one standard, so any piece can be dropped into a scene straight away.
`new_project.sh` copies these files into `edit/` next to the engine.

- Pictures of every piece: `catalog/*.jpg`. Keys, Thai names and options: `CATALOG.md`.
- 137 props in 11 categories (117 new drawings + 20 engine pieces wrapped to the same standard), and 30 backdrops.

## Use a prop

```jsx
import { Use } from "./lb-index.jsx";
<Use k="space.rocket" x={540} y={900} s={1.2} at={L0(12.3)} dur={d} enter="rise" idle="bob" tone="dusk" rot={-20} />
// or import the component directly:
import { Rocket } from "./lb-space.jsx";   Rocket({ x: 540, y: 900, s: 1.2, at: 0.4 })
```

| prop | meaning |
|---|---|
| `x, y` | the prop's visual centre on the 1080×1920 canvas |
| `s` | scale; `s = 1` is about 300 px across |
| `at` | entrance time, in the parent's local seconds |
| `dur` | time left in the parent; needed only for `idle` loops, turning parts and the engine wrappers |
| `enter` | `pop` (default) · `fade` · `rise` · `drop` (falls and bounces) · `grow` · `none` |
| `idle` | `bob` · `sway` · `pulse` · `flicker` · `spin` (only when `dur` is given) |
| `tone` | `flat` · `night` · `violet` · `grain` · `dusk`: shifts colours to the style; `grain` adds the dark outline and glow |
| `rot`, `flip`, `a` | static rotation in degrees, `flip = -1` mirrors, `a` = final opacity |
| `seed` | variation for random details |

Each prop also takes its own options (colour, text, level...), listed in `CATALOG.md`.
Use the tone of the clip's style: `tone="dusk"` in Dusk Anime, `tone="grain"` in Grain Primary,
`tone="violet"` in Violet Flat, `tone="night"` in Night Flat.

## Use a backdrop

```jsx
import { Backdrop } from "./lb-index.jsx";
<VScene t0={4.2} t1={8.4} enter="dive" link={lk}>
  {Backdrop({ k: "nature.ocean", time: "dusk", dur: d })}
  <Use k="city.boat" x={540} y={1080} s={0.8} enter="none" tone="dusk" />
</VScene>
```

Backdrops take `({dur, seed, time})`; `time` = `day` · `dawn` · `dusk` · `night` recolours the sky,
the light and the ground. They are drawn 700 px past every edge, so pushes and dive/pullback
portals never show a rectangle. Some take extras (`Classroom({board})`, `Studio({col})`, `RiceField({buffalo})`).
`indoor.office` is furnished (clock, poster, plant, chair, desk with monitor and mug); to seat a character, pass
its nodes as `who` and they are drawn between the chair and the desk: `Backdrop({ k: "indoor.office", who: <Phum ... /> })`.

## Categories

| category | what is in it |
|---|---|
| `space.*` | planet, sun, rocket, comet, UFO, black hole, twinkle, Earth, Moon, satellite, asteroid, flare |
| `nature.*` | tree (round/pine/palm), cloud, rain cloud, bolt, mountain, flower, rock, cactus, fish, bird, wave, snowflake |
| `city.*` | building, house, tower, car, bus, train, plane, boat, traffic light, road sign |
| `home.*` | phone, laptop, mug, book, alarm clock, bulb, battery, coins, burger, bottle, ice cube, fan, clock, TV, calendar |
| `body.*` | heart, lungs, bone, tooth, eye, DNA, syringe, cell, thermometer, virus, bandage, brain, germ, pill, bacteria, stomach, liver, kidneys |
| `science.*` | atom, flask, test tube, magnet, microscope, magnifier, gear, telescope |
| `disaster.*` | flame, tornado, volcano, crack, meteor, iceberg, smoke, drop, fireball, mushroom cloud |
| `data.*` | bar, pie and line charts, gauge, progress bar, arrow, check, cross, warning, speech bubble, question mark, map pin, hourglass |
| `food.*` | Thai food: tom yum, pad thai, som tam, mango sticky rice, Thai tea, noodle soup, kraphao with fried egg, moo ping, green curry, coconut, durian, khao man gai |
| `animal.*` | elephant, cat, dog, chicken, pig, buffalo, monkey, tiger (head), rabbit, frog, turtle, crab, mosquito, duck, bee |
| `thai.*` | temple (ubosot), chedi, prang, Thai house on stilts, spirit house, sala, tuk-tuk, longtail boat, songthaew, skytrain, Thai flag |
| backdrops | `sky.open`, `city.day/dusk/night-street`, `nature.ocean/beach/forest/desert/mountains/polar/underwater`, `indoor.kitchen/lab/classroom/bedroom/office`, `space.orbit/violet/night`, `abstract.studio/violet`, `thai.temple/ricefield/floatingmarket/river/andaman`, `body.cells/grain/blood/gut` |

## Files

| file | holds |
|---|---|
| `lb-kit.jsx` | the standard: `Put` (entrance, idle, tone, rotation), `Wrap`, `TONES`, helpers `arcPts`, `polyl`, `eR` |
| `lb-space.jsx` … `lb-data.jsx`, `lb-food.jsx`, `lb-animals.jsx` | the props, one file per category |
| `lb-thai.jsx` | Thai places: the `thai.*` props and the five Thai backdrops |
| `lb-scenes.jsx` | the backdrops, `SkyFill`, `SkyLight`, `tint(col, time)` |
| `lb-index.jsx` | `PROPS`, `SCENES` (key, component, Thai name, note), `Use`, `Backdrop`, wrappers for engine pieces |
| `gallery-edit.jsx` | renders the catalogue: one page per second |

## Add a prop to the library

1. Draw it in the right category file with `Put(o, (p, k) => [...])`, around (0, 0), about 300 px
   across: `k.B(d, col)` for the body shapes (they get the grain outline), `k.F` for details, `k.Ln`
   for lines, `k.ball` for shaded spheres, `k.Tx` for text, `k.spin` for turning parts.
2. Add a row to `PROPS` in `lb-index.jsx`: key, component, Thai name, options.
3. Rebuild the gallery (below), look at its page, and update `CATALOG.md` and `catalog/`.

## Rebuild the catalogue

```bash
G=/home/user/what-if/lib-gal; mkdir -p $G/edit $G/pv; cp $SK/engine/*.jsx $SK/library/*.jsx $G/edit/
cp $SK/library/gallery-edit.jsx $G/edit/edit.jsx; ln -sfn $SK/fonts $G/fonts
cd $G/edit && higgsedit build edit.jsx && for i in $(seq 0 45); do higgsedit frame . $i.95 --out ../pv/p$i.png; done
```
Run the frame loop in the background (about 3 s a page). Page order: props (12 a page, by category),
the tones page, then one page per backdrop.
