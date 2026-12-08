# Engine API: Night Flat kit (lib, chars, set, props, ui, captions, scene)

The Violet Flat kit (`violet.jsx`) is documented at the end of this file.

Canvas 1080×1920. All coordinates are canvas pixels unless a component says "local".

## Frame layout zones

| zone | y | use |
|---|---|---|
| labels | 150-560 | PopBig (y≈150-440) and chips (y≈170-460). Left-aligned at x≈60-70; a second chip can sit at x≈310-640 |
| stage | 560-1420 | sets, props, characters; ground line `GY = 1380` on the street |
| captions | 1420-1920 | gradient band; caption rows at y=1610. Keep everything important out of here |

On the street, the moon sits top-left (cx 300, cy 300, r 420), so labels overlap it on purpose. That
works because labels have hard shadows. A second big number goes at x≈620 on the right.

## Calling convention (important)

- **Functions returning arrays**: call them inside braces as `{Hero({...})}`. These are `Hero`,
  `HeroHead`, `Cat`, `Uncle`, `Sky`, `Moon`, `Shophouses`, `Ground`, `PolesWires`, `StreetLamp`,
  `NoodleCart`, `Street`, `Space`, `Globe`, `Clock`, `Scale`, `LCD`, `TV`, `Flood`, `ChipL`, `Chip`.
- **JSX components**: use them as `<PopChip .../>`. These are `Scene`, `Show`, `PopBox`, `PopChip`,
  `PopBig`, `BigL`, `BigNum`, `Caption`, `Captions`, `Satellite`.

## lib.jsx

- `W, H`.
- `C`: the palette, e.g. `C.red #EE4B4B`, `C.yellow #FFD34D`, `C.cream #F6EBCB`, `C.ink #1C1A33`,
  `C.hoodie #3CCFB4`, `C.cat #F29A38`, `C.sky0 #141A45`, `C.moon #F3E6BF`, `C.win #FFD25A`, `C.white`.
- `pen(ox, oy, s, flip)` returns `{X, Y, raw(arr), e(cx,cy,rx,ry), rr(x,y,w,h,r), poly(pts), s}`.
  These are path-string helpers in local units, scaled and offset.
- `P(d, fill, more)`: a full-canvas filled path. `L(d, color, width, more)`: a full-canvas stroked path.
- `rng(seed)`: deterministic random numbers.

## chars.jsx

- `Hero({x, y, s=1, expr, pose, flip})`: Phum, with his feet at (x, y). Use y = GY + 86 and s ≈ 1.05
  on the street.
  - `expr`: `happy` | `shock` | `curious` | `sad`
  - `pose`: `idle` | `wave` | `shrug`
  - Mint hoodie with a red headband and spiky hair, and the embroidered text `Mr.OodDog`.
- `HeroHead({x, y, s, expr})`: head only.
- `Cat({x, y, s=1, flip, expr})`: `expr` is `happy` | `shock`. Use y = GY + 80 and s ≈ 0.9.
- `Uncle({x, y, s, flip})`: ลุงเปี๊ยก, the noodle vendor. `Street()` already places him.

To change an expression mid-scene, stack two `<Show>` frames: `<Show at={0} dur={t} fade={0.01}>` with
the first look, then `<Show at={t} dur={d - t} fade={0.01}>` with the second.

## set.jsx / scene.jsx

- `Sky({top, bottom, stars, seed})`, `Moon({cx, cy, r, seed})` (craters, maria, rays),
  `Shophouses({y})` (lit windows with glow), `Ground({y})`, `PolesWires({y})`,
  `StreetLamp({x, y})` (light cone and pool), `NoodleCart({x, y})`.
- `Street({cart=true, uncle=true, moon=true})`: the full night street set.
- `Space({seed})`: a dark starfield.
- `Scene({t0, t1, first, push, children})`: one scene.
  - The frame starts 0.25 s before t0 and crossfades in, except the first scene.
  - It zooms slowly by `push` (0.03-0.05).
  - Inside, times are scene-local.
- `Lf(t0)`: returns `L0(g)`, which converts an absolute voice second `g` to scene-local time (through
  `T()`). Durations inside a scene: `d = t1 - t0 + 0.25`, and `d - L0(x)` for something that appears
  at x.

## props.jsx

- `Globe({cx, cy, r, dur, passes=1, bulge:{at}|null, storms, equator, seed})`: a spinning Earth, with
  continents that scroll `passes` times over `dur`.
  - `bulge`: oceans bulge at the equator from `at`.
  - `storms`: rotating spirals.
  - `equator`: a dashed yellow line.
  - For a sudden speed-up, stack two `<Show>` frames with different `passes`.
- `Clock({cx, cy, r, dur, turns})`: a clock face whose minute hand makes `turns` turns.
- `Scale({cx, y, w})` + `LCD({x, y, w, h})`: a bathroom scale with a digit panel. Put `<text>`
  digits on the LCD and swap them with opacity keyframes.
- `Satellite({x, y, s, at, dur, drift:[dx, dy], spin})`: holds still, then drifts and spins away
  after `at`.
- `TV({x, y, w, staticAt, dur})`: a picture, then grey static noise from `staticAt`.
- `Flood({top, from, dur, rise, riseDur})`: waves rise by `rise` px from `from`, then sway. Put
  characters before it in the children so they look submerged.

## ui.jsx / captions.jsx

- `loadFonts(p, dir)`: registers the Kanit 700/800/900 fonts. Call it once in `edit.jsx` before compose.
- `TA(text, weight)`: picks Thai or Latin typography for a text node. `TY`/`TYL` force one script.
- `PopBox({x, y, w, h, at, dur, from})`: a pop-in (fade + overshoot scale) box with local children.
- `Show({at, dur, fade, children})`: a full-canvas frame that fades in.
- `PopChip({x, y, w, h=60, text, at, dur, bg, color, size})`: a pill label. Default is cream on ink;
  use `bg={C.red} color={C.white}` for alarm and `bg="#3CCFB4"` for good news.
- `PopBig({x, y, text, at, dur, size=300, color=C.red, w, align})`: the big number or word.
  Size 200-400.
- `BigL` / `BigNum`: a static big text (BigL is for inside a PopBox).
- `Captions({total, caps, y=1610, size=62})`: `caps` is `[[start, end, [[text, accent], ...]], ...]`.
  - `accent=1` turns a word yellow.
  - Each `[text]` is a word group that never splits across lines; use ` ` inside a group if needed.
  - Keep a caption row ≤ ~24 Thai characters.
- `split(a, b, [[...], [...]])`: shares one transcribed span among several caption rows, by spoken length.

## Adding a new prop

Write a function in the project's own file that returns an array of `P()`/`L()` paths drawn with
`pen()`. Animate by wrapping it in a `<frame layout="none" ... animate={[...]}>`. To rotate around a
point, make a frame centred on that point with `origin="center"` and rotate the frame, not the path.

---

# Violet Flat kit (engine/violet.jsx)

Import from `./violet.jsx`; fonts still come from `ui.jsx` (`loadFonts` in `edit.jsx`). All
functions below return arrays or single nodes, so call them inside braces (`{Bedroom({...})}`), except
the JSX components `VScene`, `Title`, `Tag`, `NumBox`, `Bracket`, `EndCard`, `Lens`, `Bob`, used as
`<Tag .../>`. Every `dur` is the length of the enclosing scene frame (loops are sized to it).

## Layout zones (Violet)

| zone | y | use |
|---|---|---|
| title | 120-700 | hook `Title` lines (84-124 px), stacked; tags and NumBox in other scenes |
| stage | 600-1600 | sets, characters, cells, globe; character neck at y≈990-1150 behind a desk/bed |
| low | 1600-1920 | floor/rug/desk front; keep text out (phone UI overlays the bottom) |

## Scenes and time

- `VScene({t0, t1, first, enter, portal, push=0.06, pan=[dx,dy], children})`. `enter`: `dissolve`
  (0.3 s), `whip` (slides in from the right with motion blur, 0.35 s), `zoom` (1.35→1 + fade),
  `portal` (needs `portal={cx, cy, r, hold=0.5, bg}`: a circle pops at (cx, cy) on top of the previous
  scene, holds, then grows to full screen; the new picture is inside it from the start), `cut`.
  The frame starts `vpre(enter, portal)` seconds before t0, so the entrance is finished at t0.
- `Lv(t0, enter, portal, T?)` returns `L0(g)`: absolute voice second → scene-local second (pass the
  same `enter`/`portal` as the scene). The scene length is `L0(t1)`.
- `Swap({items: [[at, nodes], ...], dur})`: show each item from its time until the next one (expression
  changes, before/after states).
- `Bob({dur, amp=6, per=2.4, children})`: gentle up-down loop.

## Backgrounds and sets

- `Grad({x, y, w, h, top, bottom})`, `Glow({cx, cy, r, color, a})` (radial light).
- `Stars({n, seed, area:[x,y,w,h], dur})`, `Bokeh({n, seed, cols, a:"22", rmin, rmax, dur, rise, blur})`.
- `VioletBG({top, bottom, dur, seed, bokeh})`: plain violet with pink/lavender glows and bokeh.
- `VSpace({dur, seed})`: violet starfield.
- `MicroBG({dur, seed})`: deep violet with blurred big cells and bokeh (put a `CellField` on top).
- `Skyline({y, x0, x1, seed, col, hmin, hmax, lit})`: buildings with lit windows (inside a clipped frame).
- `Bedroom({clock="3:07", dur, seed, sleeper="open" | [[at, expr], ...] | null, skyMove:{at, dx}})`:
  the hook set. Window with city and moon at x 250-850, y up to 600 (titles can sit on it); curtains
  sway; lamp; nightstand with red digital clock; bed with the sleeper's head on the pillow at (452,
  1018); pink rug. `skyMove` slides stars and moon across the window from `at` (time racing).
- `Office({seed})`: sky-blue room, window (72-548 × 172-768), sticky-note board, shelf, floor. Draw
  `Chair({x, y, s})`, then the character, then `Desk({y=1330, x0, x1, monitor, mx})` in front.

## Characters

- `VHero({x, y, s, expr, pose, outfit, legs, look:[dx,dy], mouth, brand="Mr.OodDog", flip})`: (x, y)
  is the neck point; the head centre is 160·s above it, radius 125·s. Body 310·s wide, to y + 470·s.
  `legs:true` adds trousers and shoes (feet at y + 740·s).
  - `expr`: `open` | `wide` | `tired` (lids + eye bags) | `closed` | `happy` | `sad` | `smile`
  - `mouth` override: `flat` | `smile` | `frown` | `o` | `open`
  - `pose`: `idle` | `head` (hand on forehead) | `wave` | `shrug` | `desk` (forearms on the desk) |
    `hold` (hand at chest) | `point` (arm out to the right; use `flip:-1` for left)
  - `outfit`: `hoodie` (indigo, drawstrings, pocket, `brand` text) | `pajama` (lavender, dots, collar)
- `VHead({x, y, s, expr, look, mouth, flip})`: head only (for lenses, crowds, close-ups).
- `Sleeper({x, y, s, expr})`: head lying on a pillow (used by Bedroom).

## Micro world and props

- `CellField({seed, r=95, gap=1.12, x0, y0, cols=7, rows=13, mix=0.55, spread, dur, blur, dim})`:
  honeycomb of pink/lavender cells (`mix` = share of pink). Static fields are merged into ~10 paths, so
  even 100 cells are cheap. `spread:{at, dur, k}` moves every cell k × its distance from the centre
  (cells drift apart; each cell becomes its own frame, so keep it to ≤45 cells).
- `Germ({cx, cy, r, col, seed, spikes})` spiky purple germ; `Plaque({cx, cy, n, seed, spread})`
  orange + purple clump; `FluidStreaks({n, seed, dur, area, dx})` white wavy streaks drifting right.
- `Brain({cx, cy, s, style:"pink"|"glow", dur, seed})`: side view ~600·s wide; `glow` is dark with
  pulsing gold channels (glymphatic / "brain at work" / end card).
- `Calendar({x, y, s, top, big, small, topCol})`.
- Any Night Flat prop works too (`Globe`, `Clock`, `Satellite`, ...); add a `Glow` behind it.

## Text and UI

- `Title({words, at, dur, y=200, size=96, hi=[i], hiCol, step=0.22, x=50, w=980, justify})`: words
  pop in one by one (`step` s apart, so match `at`/`step` to the voice). Split Thai into the words you
  want to pop; join a number and its unit with a no-break space (`"2 เท่า"`) so they never wrap
  apart.
- `Tag({x, y, text, at, dur, bg=V.chipPink, size=40, to:[x,y], w})`: chip at top-left (x, y); with
  `to`, a white leader line grows to that point and a dot pops there. Colours: `V.chipPink` (default /
  alarm), `V.chipTeal` (good / neutral facts), `V.chipViolet`, `V.chipNavy` (labels on light rooms),
  `V.chipOrange` (time: Day 2, Week 1).
- `NumBox({cx, cy, text | values:[...], unit, step=0.1, at, dur, size=150, bg})`: dark box, big white
  number, small unit after it. `values` counts through the list, `step` s each, ending on the last.
- `Bracket({x0, x1, y, at, dur, h})`: white measuring bracket (gap between cells).
- `Lens({cx, cy, r, at, dur, ring, bg, children})`: circular inset; children use lens-local coords
  with the centre at (r, r), e.g. `Brain({cx: r, cy: r + 20, s: 0.6})`.
- `EndCard({title="ถ้า...?", sub:[[text, hi], ...], at, dur, y, size})`.
- Helpers: `V` palette, `mixc(a, b, t)`, `shade(c, k)`, `estW(text, size)`, `blurA(b, dur)`,
  `smooth(p, pts)`, `blob(p, cx, cy, rx, ry, seed)`.

## fx.jsx: depth transitions and colour (both styles)

See `transitions-color.md` for when to use what.
- `VScene` entrances added: `dive`, `pullback` (`link={from, f:[x,y], S=12, dur=1.2, bg, halo, fly:{kind:"cloud"|"dot"|"cell", n, cols}}`),
  `wipe` (`link={dur=0.7, cols}`), `punch` (`link={color}`); whip now adds `SpeedLines`.
  Pass the same `link` to `Lv(t0, enter, link)`. `vpre`: dive/pullback = `link.dur`, wipe = dur/2, punch = 0.1.
- `still` prop on `Title`, `Tag`, `NumBox`: draw the end state with no animation (for `link.from`).
- `VHero outfit="mint"`: mint hoodie + red headband (the Night Flat ภูมิ in Violet rooms); `VHead band`.
- `MOODS` (dusk, neon, gold, ice, alarm, micro, mint) and `Grade({mood, at, dur, fadeIn=.4, fadeOut=0, k=1, vignette=.55, leak, seed})`.
- `NightSweep({at, dur, sweep=.7, color, a=.75, edge})`, `Flash({at, dur, color, peak})`,
  `ColorWipe({at, dur, cols, angle})`, `SpeedLines({at, dur, n, cols, dir})`,
  `Shockwave({cx, cy, at, dur, n, cols, r, grow, width})`, `Burst({cx, cy, n, cols, dur, spin, r, a})`,
  `Flyby({at, dur, n, kind, cols, out})`, `ZoomLink({outer, inner, f, S, dur, dir, bg, halo})`, `env(d, in, out)`, `smoothstep`.

## grain.jsx: Grain Primary kit

See `grain-style.md` for the look and when to use what. Coordinates are canvas pixels (1080×1920).
- `G` palette (blue, yellow, red + D/L shades, peach, flesh, cream, navy, pill).
- `GrainBG({col, seed, ghosts:"cells"|"rods"|null, dur, sparkle=14, over=700})`: the field, its
  mottled blotches, print grain, specks and `Sparkles({n, seed, dur, area, col})`.
- `Tube({pts, w=150, fill, edge, glow, specks})`: glowing tube along a smooth curve through `pts`.
  `curve(p, pts)` is the open smooth path; `Glowing({d, fill, edge, w, glow})` gives any path the
  outline + blurred halo.
- Anatomy: `HeadSide({x, y, s})` (mouth at x+175·s, y), `Stomach({cx, cy, s, acid})` (gullet enters at
  cx+160·s, cy-280·s), `Villi({y, n, x0, x1})`, `BloodCell`, `BloodFlow({n, dur, dx, area})`,
  `BodyMap({cx, cy, s, vessels})` (heart ≈ cx+40, cy-60), `Liver({cx, cy, s})`, `Kidneys({cx, cy, s})`
  (bladder at cy+600·s).
- Medicine and bugs: `Pill({cx, cy, r, ring, deg})`, `Blister({x, y, cols, rows, gone, cell})`,
  `Rod({cx, cy, len, w, deg, col})`, `Spiky({cx, cy, r, col, n, glow})`, `Turn({cx, cy, deg})`.
- Text: `GCap({words:[[text, t], ...], at, dur, y=1180, size=78, hi})` (times scene-local; plain strings
  use `step`), `GEnd({lines:[[text, colour], ...], at, dur, y, size, step})`, `GPop`.
- Camera: `Cam({keys:[[t, scale, fx, fy], ...]})` keeps (fx, fy) at the screen centre at that scale;
  `Move({keys:[[t, dx, dy], ...]})` moves a group. Put captions outside `Cam`.
- Scenes: use `VScene` / `Lv` / `Swap` from violet.jsx; every entrance works (dive, pullback, wipe,
  punch, portal, whip, dissolve, cut).
- `nfaudio.py mix` accepts a silent voice file for a music + SFX only demo (it assumes a typical voice level).

## Dusk Anime (`engine/dusk.jsx`)

Fonts: `await loadDuskFonts(p)` after `loadFonts(p)`; fills `DF.serif` (C059 Bold, numbers) and
`DF.mono` (DejaVu Sans Mono Bold, labels). Thai always falls back to Kanit (`TA`).

- `D`: palette (sky0..sky3, horizon, cream, gold, grey, flare, fire0..3, cloud*, water*, ocean, land, atmo, city*, win).
- `runs(s)`, `MixText({s, x, y, w, size, col, mono=true, justify, weight})`: one row of text nodes, one per script run.
- `DuskSky({y=1100, seed, stars=90, dur, glowX=700, warm=1})`: gradient sky to the horizon at `y`, twinkling stars, horizon glow. Drawn 700 px past the screen.
- `StreakClouds({rows=[[y, x, w], ...], seed, lit, drift, dur})`: long thin clouds lit from below.
- `DCity({y, seed, x0, x1})`: skyline with lit windows (violet `Skyline`).
- `Water({y, seed, rx, col})`: still water with ripple lines and a reflection column at `rx`.
- `Flare({cx, cy, s, col, glow, dur, at})`: lens-flare star with cross rays.
- `SpeedBurst({cx, cy, n, seed, dur, col})`: radial speed lines.
- `Asteroid({cx, cy, r, seed})`, `Trail({hx, hy, deg=-135, len, w})`, `BowShock({cx, cy, r, deg})`.
- `EarthLimb({cx=540, cy=2300, r=1500, seed, lights})`: the planet from orbit with atmosphere and city lights.
- `Fireball({cx, cy, r, seed})`, `Mushroom({cx, by, s, seed})`, `Moon({cx, cy, r=110, seed, halo})`.
- `BigNum({text, unit, sub, y=220, size=190, at, dur, x})`: huge cream serif number, smaller unit, mono `sub` (Thai/Latin mixed is fine).
- `Callout({pts, label, sub, at, dur, size=34, col})`: a thin polyline that draws on from `pts[0]` (a dot) with the label at the end.
- `DCap({words: [[text, t], ...], at, dur, y=1440, size=64, hi=[], w=920})`: karaoke line; words grey → white at `t`, indices in `hi` turn gold.

Rules: a `Swap` item's subtree must be built for the item's own length; a mixed Thai/Latin label must
go through `MixText` (or `BigNum`/`Callout`, which use it).
