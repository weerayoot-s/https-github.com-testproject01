# Engine API (engine/*.jsx)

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
