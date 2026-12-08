# higgsedit notes for Night Flat clips

The typings are in `/opt/fable/types/fable.d.ts` in the Higgsfield sandbox; read them when unsure
about an element or property.

## Commands

```
higgsedit build edit.jsx                               # compile; errors name the node path
higgsedit frame . 12.4 --out ../pv/f.png               # one frame at 12.4 s
higgsedit render . --bitrate 8M --out ../raw.mp4       # background:true, size:"xl"; ~1 min per 75 s
```
`sandbox_exec` foreground calls time out at 60 s by default (120 s max). Poll background jobs with
`for i in $(seq 1 11); do [ -f <status> ] && break; sleep 5; done`.

## Elements used

- `<frame x y width height at duration layout="none" origin="center" clip radius animate>`.
  A nested frame's `at` is relative to its parent frame's start.
- `<path d x y width height fill stroke={{width,color,cap}} dash>`.
- `<rect fill gradient radius shadow blendMode>`.
- `<text typography fontWeight fontSize color strokeColor strokeWidth shadow align lineHeight>`.
- `<row wrap justify gap rowGap>`.
- Animatable: `opacity`, `offsetX`/`offsetY`, `scale`, `rotation`, `color`. An animation uses either
  `from`/`to`/`at`/`duration`/`easing`, or `keyframes: [{at, value, easing}]` plus `repeat`.
- Easing: `linear`, `ease-in`, `ease-out`, `ease-in-out`, `hold`, or a cubic-bezier array such as
  `[0.34, 1.56, 0.64, 1]` (pop overshoot).

## Errors hit so far and their fixes

| symptom | fix |
|---|---|
| Thai shows as boxes (tofu) | `higgsedit fonts add Kanit` vendors a Latin-only subset. Register the full ttf with `p.add(path)` (`loadFonts`) and use `typography={TA(text, w)}`. Delete `project.json` and `media/` after changing fonts |
| "font never applied" | `fontFamily="Kanit"` does not work with `p.add`. Use `typography.fontAssetId` |
| `script` rejected | it must be an ISO 15924 tag: `"Thai"`, `"Latn"` (not `"thai"`) |
| "text outside paragraph script Thai" | one text node holds one script. Thai mixed with digits and punctuation is fine; Thai mixed with Latin letters or `·` is not. Split them into separate words/nodes |
| a caption wraps inside a word group | use ` ` instead of spaces inside the group |
| "keyframes[n].at must come after the keyframe before it" | keyframe `at` must be strictly increasing; check computed values such as `0.9 + i*0.15` against the last one |
| "repeat must be a whole number of times, at least 2" | `repeat` is the total play count (≥2); one play is just no repeat. Keep `repeat × period ≤` the node's duration |
| a repeated chain error | a repeated keyframe chain must end on the value it starts with (0 → 1500 hold → 0) |
| a chain longer than its node | every animation must end within its node's `duration`. Recheck after re-timing; scenes get shorter |
| a rotating path pivots in the wrong place | a path rotates around its own bounds. Wrap it in a `<frame>` centred on the pivot with `origin="center"` and rotate the frame |
| a stray quote in generated JSX (`-104"]`) | check pen arrays after templating; build errors point at the line |

## Error paths

`nodes[0].children[8].children[5]...` counts children in compose order: in `edit.jsx`, child 8 of the
root frame is the 9th scene component. Inside it, count the children that the scene function returns.

## Audio notes

- Leave the voice in the higgsedit project (`p.cut(voice)`), so previews and renders stay in sync. The
  final audio track is replaced by `mix_final.wav` at the mux step.
- Loudness is set by two-pass loudnorm in `nfaudio.py`; the AAC mux lands within ±0.3 LU of -14.

## More fixes (found while building the Violet Flat kit)

| symptom | fix |
|---|---|
| `"rotation" is not a frame field` | static rotation is not a prop. Animate it with two equal keyframes: `{property:"rotation", keyframes:[{at:0,value:-80},{at:0.05,value:-80}]}` |
| "keyframes must be an array of at least two" | a one-keyframe chain is refused; repeat the value at a second time |
| a path needs transparency | paths have no `opacity` prop: use `#RRGGBBAA` colours, or wrap in a frame and animate its opacity |
| a line should "draw on" | give the path `morphTo` with the same command skeleton (e.g. `M a L a`) and animate `morphProgress` from 1 to 0 |
| blur | there is no static blur prop: animate `blur` from b to b over the frame's duration (`blurA(b, dur)`) |
| a circle clip | a frame with `clip={true}` and `radius = width/2` clips to a circle (used by `Lens` and the portal) |
| a portal shows a hard rectangle while small | the 9:16 picture does not fill the circle; `VScene` paints `portal.bg` behind it, so set it to the new scene's darkest colour |
| one path, many shapes | join several `p.e()`/`p.rr()` strings with spaces into one `d` and draw them in one node; this keeps cell fields and star fields fast |

## More fixes (found while building transitions and colour grades)

| symptom | fix |
|---|---|
| "nests deeper than 8 levels" | at most 8 levels of `children`. Flatten wrappers, e.g. put the zoom camera's keyframes on one frame instead of nesting scale and offset frames |
| "must fit inside the frame's local lifetime" / "chain ends at Xs but node is only Ys long" | a child's `at + duration` and every animation must end inside its parent frame. Watch `dur = d - at` going negative when a scene is reused as a short still (use `at = 0, dur = d`) |
| a radial glow shows square edges or square "tiles" | radial offsets run to the rect's **corner** (the edge midpoint is offset 0.707). End round blobs by offset 0.7, or give the rect `radius = w/2` |
| a mask wipe stops halfway | `maskWidth` grows around the mask's own centre, so the right edge sits at `x + width/2`. Animate to twice the reach |
| "stops[0].opacity must be a number from 0 to 1" | a strength multiplier pushed an opacity over 1: clamp it (`c01` in fx.jsx) |
| the render is a blank colour | the build failed but `render` still ran on the old project. Always chain `higgsedit build edit.jsx && higgsedit render ...` |
| "the animation would end at 30s but the node is only 1s long" | a static blur or rotation written as a long `from/to` must fit too: use two equal keyframes at 0 and 0.05 (`blur2`, `rot2` in grain.jsx) |
| a looping opacity `repeat` overruns a short scene | only loop when `floor(dur / period) >= 2`; `repeat: 2` on a 3.4 s scene with a 2 s period fails |

## More fixes (found while building the Dusk Anime kit)

| symptom | fix |
|---|---|
| "text outside paragraph script Thai" on a label like "TIDES · แรงน้ำ…" | split it into script runs (`runs`/`MixText` in dusk.jsx), one text node per run, inside a `row` |
| "chain ends at 3.6s but the node is only 2.5s long" inside a `Swap` | each Swap item lasts until the next item starts: build its scene for that length (`CITY(gone, …)`), not the whole scene's |
| a font file from the system | `p.add("/usr/share/fonts/...")` works for any ttf/otf in the sandbox (C059 serif, DejaVu mono) |
