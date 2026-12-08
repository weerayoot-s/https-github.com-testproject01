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
