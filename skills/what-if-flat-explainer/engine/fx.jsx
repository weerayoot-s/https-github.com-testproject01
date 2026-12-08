// fx.jsx - depth transitions and colour play, shared by Night Flat and Violet Flat.
// Depth: ZoomLink (dive into a point / pull back out of one, with the next picture nested at 1/S
// size, so the move is continuous), Flyby (particles rushing past the camera), Burst, Shockwave.
// Colour: MOODS + Grade (tint, split light, leaks, vignette), NightSweep (day -> night terminator wipe),
// ColorWipe (diagonal colour bands), Flash, SpeedLines. VScene (violet.jsx) wires the transitions in.
import { W, H, pen, P, L, rng } from "./lib.jsx";

const f3 = (v) => +v.toFixed(3);
const c01 = (v) => f3(Math.max(0, Math.min(1, v))); // opacities above 1 fail the build (k > 1.33 on a grade)
export const smoothstep = (u) => u * u * (3 - 2 * u);
const PR = 1106; // half the screen diagonal: a circle this big covers 1080x1920
const hold2 = (prop, v) => ({ property: prop, keyframes: [{ at: 0, value: v }, { at: 0.05, value: v }] });
const ahex = (k) => Math.round(Math.max(0, Math.min(1, k)) * 255).toString(16).padStart(2, "0");
// opacity envelope: fade in over `i`, out over `o` at the end of `d`
export function env(d, i = 0.3, o = 0) {
  const k = [{ at: 0, value: i > 0 ? 0 : 1, easing: "ease-out" }];
  if (i > 0) k.push({ at: f3(Math.min(i, d * 0.5)), value: 1, easing: "linear" });
  if (o > 0) { k.push({ at: f3(Math.max(d - o, k[k.length - 1].at + 0.01)), value: 1, easing: "ease-in" }); k.push({ at: f3(Math.max(d, k[k.length - 1].at + 0.01)), value: 0 }); }
  if (k.length < 2) k.push({ at: 0.05, value: 1 });
  return [{ property: "opacity", keyframes: k }];
}

// ------------------------------------------------------------------ colour moods
// tint: hue pushed onto everything (blend "color"), top/bottom: soft-light split lighting,
// leak: screen-blended light blobs, edge: vignette colour. Pick one per beat; change it on the turn.
export const MOODS = {
  dusk: { tint: "#7A3CC8", top: "#FF6FB5", bottom: "#2B1E7A", leak: "#FF8FC8", edge: "#140A3A", a: 0.22 },  // night, mystery (Night x Violet)
  neon: { tint: "#C03AD8", top: "#FF4FA0", bottom: "#00C2D8", leak: "#FF5CB8", edge: "#12062E", a: 0.24 },  // excitement, speed, records
  gold: { tint: "#FFC46B", top: "#FFE9A8", bottom: "#FF8FA3", leak: "#FFD27A", edge: "#6A3A2A", a: 0.06 },  // morning, good news, warmth (low tint: gold over sky blue turns grey)
  ice: { tint: "#3FA9F5", top: "#8FE3FF", bottom: "#3B2F9A", leak: "#9FE6FF", edge: "#0A1440", a: 0.18 },   // space, facts, calm
  alarm: { tint: "#FF3B5C", top: "#FF7A3D", bottom: "#5A1446", leak: "#FF6A5C", edge: "#2A0614", a: 0.26 }, // danger, floods, storms
  micro: { tint: "#9B5CFF", top: "#FF8FC8", bottom: "#2A1660", leak: "#C9A0FF", edge: "#120830", a: 0.2 },  // inside the body
  mint: { tint: "#2EC4A6", top: "#B8FFE8", bottom: "#235F8A", leak: "#9FFFE0", edge: "#062A2A", a: 0.16 },  // relief, health, nature
};
// Colour grade: draw it AFTER the picture and BEFORE text/UI (text stays clean). k scales it.
export function Grade({ mood = "dusk", at = 0, dur, fadeIn = 0.4, fadeOut = 0, k = 1, vignette = 0.55, leak = true, seed = 1 }) {
  const m = typeof mood === "string" ? MOODS[mood] : mood, R = rng(seed + 7), fade = env(dur, fadeIn, fadeOut);
  // Leaks and vignette sit beside the tint frame, each animated on itself: a screen-blended rect grouped
  // with other blended layers in one frame renders in visible square tiles.
  const leaks = leak ? [0, 1, 2].map((i) => {
    const cx = 100 + R() * 880, cy = 200 + R() * 1500, r = 420 + R() * 300, dx = (R() - 0.5) * 260, dy = (R() - 0.5) * 300;
    return <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} at={at} duration={dur} blendMode="screen" fill={{ kind: "radial", stops: [{ offset: 0, color: i === 1 ? m.top : m.leak, opacity: c01(0.22 * k) }, { offset: 0.7, color: m.leak, opacity: 0 }] }}
      animate={[...fade, { property: "offsetX", from: 0, to: f3(dx), at: 0, duration: dur, easing: "ease-in-out" }, { property: "offsetY", from: 0, to: f3(dy), at: 0, duration: dur, easing: "ease-in-out" }]} />;
  }) : [];
  return [
    <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={fade}>
      <rect x={0} y={0} width={W} height={H} fill={m.tint} opacity={c01(m.a * k)} blendMode="color" />
      <rect x={0} y={0} width={W} height={H} blendMode="soft-light" fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: m.top, opacity: c01(0.75 * k) }, { offset: 1, color: m.bottom, opacity: c01(0.75 * k) }] }} />
    </frame>,
    ...leaks,
    vignette ? <rect x={-200} y={-200} width={W + 400} height={H + 400} at={at} duration={dur} blendMode="multiply" animate={fade} fill={{ kind: "radial", stops: [{ offset: 0.45, color: m.edge, opacity: 0 }, { offset: 1, color: m.edge, opacity: vignette }] }} /> : null,
  ];
}
// Night falls across the frame: a dark multiply layer wipes in left -> right behind a glowing edge
// maskWidth grows around the mask's own centre, so its right edge is at x + width/2: animate to twice the reach
export function NightSweep({ at, dur, sweep = 0.7, color = "#1B1050", a = 0.75, edge = "#FFB86B" }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    <rect x={0} y={0} width={W} height={H} fill={color + ahex(a)} blendMode="multiply" mask={{ x: 0, y: 0, width: 1, height: H }}
      animate={[{ property: "maskWidth", from: 1, to: 2 * (W + 260), at: 0, duration: sweep, easing: "ease-in-out" }]} />
    <rect x={-240} y={0} width={240} height={H} blendMode="screen" fill={{ kind: "linear", angle: 90, stops: [{ offset: 0, color: edge, opacity: 0 }, { offset: 0.75, color: edge, opacity: 0.85 }, { offset: 1, color: "#FFFFFF", opacity: 0.95 }] }}
      animate={[{ property: "offsetX", from: 0, to: W + 500, at: 0, duration: sweep, easing: "ease-in-out" }]} />
  </frame>;
}
// screen-blended flash (impact, cut on a beat)
export function Flash({ at, dur = 0.45, color = "#FFFFFF", peak = 0.85 }) {
  return <rect x={0} y={0} width={W} height={H} at={at} duration={dur} fill={color} blendMode="screen"
    animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "ease-out" }, { at: 0.06, value: peak, easing: "ease-in" }, { at: dur, value: 0 }] }]} />;
}
// diagonal bands of colour sweep across; the screen is fully covered at at + dur/2 (cut there)
export function ColorWipe({ at = 0, dur = 0.7, cols = ["#FF5C8D", "#FFD34D", "#3CCFB4"], angle = -18 }) {
  const bw = [760, 520, 760], tot = bw.reduce((s, v) => s + v, 0), X = [];
  let x = 0; for (const w of bw) { X.push(x); x += w; }
  return <frame x={-900} y={-600} width={W + 1800} height={H + 1200} at={at} duration={dur} layout="none" origin="center"
    animate={[hold2("rotation", angle), { property: "offsetX", from: -(tot + W + 300) / 2 - 900, to: (tot + W + 300) / 2 + 900, at: 0, duration: dur, easing: "linear" }]}>
    {bw.map((w, i) => <rect x={(W + 1800) / 2 - tot / 2 + X[i]} y={0} width={w + 2} height={H + 1200} fill={cols[i % cols.length]} />)}
  </frame>;
}
// horizontal speed streaks (whips, fast motion)
export function SpeedLines({ at = 0, dur = 0.6, n = 14, seed = 5, cols = ["#FFFFFF"], dir = -1 }) {
  const R = rng(seed);
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={env(dur, 0.08, 0.2)}>
    {Array.from({ length: n }, (_, i) => { const y = R() * H, w = 300 + R() * 600, h = 4 + R() * 10, t = R() * dur * 0.4;
      return <rect x={dir < 0 ? W : -w} y={y} width={w} height={h} radius={h / 2} fill={cols[i % cols.length] + "C0"}
        animate={[{ property: "offsetX", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(t + 0.001), value: 0, easing: "linear" }, { at: f3(Math.min(dur, t + dur * 0.55)), value: dir * (W + w) }] }]} />; })}
  </frame>;
}
// expanding rings from a point (impact, sonic boom, "pop" of an idea)
export function Shockwave({ cx, cy, at = 0, dur = 1.2, n = 3, cols = ["#FF5C8D", "#FFD34D", "#3CCFB4"], r = 120, grow = 9, width = 14 }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    {Array.from({ length: n }, (_, i) => { const t = i * 0.16, d = dur - t;
      return <frame x={cx - r} y={cy - r} width={2 * r} height={2 * r} layout="none" origin="center" at={f3(t)} duration={f3(d)}
        animate={[{ property: "scale", from: 0.2, to: grow, at: 0, duration: d, easing: "ease-out" }, { property: "opacity", keyframes: [{ at: 0, value: 1 }, { at: f3(d), value: 0 }] }]}>
        <rect x={0} y={0} width={2 * r} height={2 * r} radius={r} fill="#00000000" strokeColor={cols[i % cols.length]} strokeWidth={width / (1 + i * 0.3)} />
      </frame>; })}
  </frame>;
}
// rotating sunburst rays behind a punchline (two alternating colours)
export function Burst({ cx = W / 2, cy = H / 2, n = 18, cols = ["#FF5C8D", "#7A3CC8"], dur = 3, spin = 25, r = 1500, a = "70" }) {
  const p = pen(0, 0, 1), rays = [[], []];
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 0.5) / n) * Math.PI * 2;
    rays[i % 2].push(p.poly([[r, r], [r + Math.cos(a0) * r, r + Math.sin(a0) * r], [r + Math.cos(a1) * r, r + Math.sin(a1) * r]])); }
  return <frame x={cx - r} y={cy - r} width={2 * r} height={2 * r} layout="none" origin="center" animate={[{ property: "rotation", from: 0, to: spin, at: 0, duration: dur, easing: "linear" }]}>
    {rays.map((l, k) => <path d={l.join(" ")} x={0} y={0} width={2 * r} height={2 * r} fill={cols[k % cols.length] + a} />)}
  </frame>;
}

// ------------------------------------------------------------------ depth
// Particles rushing past the camera from the centre outwards (out: from the edges inwards, for a
// pull-back). kind: cloud | dot | cell. Gives the zoom real depth.
export function Flyby({ at = 0, dur = 1.2, n = 16, seed = 3, cx = W / 2, cy = H / 2, kind = "cloud", cols = ["#FFFFFF"], out = false, a = "D0" }) {
  const R = rng(seed), p = pen(0, 0, 1);
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    {Array.from({ length: n }, (_, i) => {
      const ang = R() * Math.PI * 2, r0 = 40 + R() * 160, r1 = 900 + R() * 700, t = R() * dur * 0.45, life = f3(Math.min(dur - t, dur * (0.45 + R() * 0.25))), sz = kind === "cloud" ? 160 + R() * 120 : 30 + R() * 40;
      const c = cols[i % cols.length] + a;
      const shape = kind === "cloud" ? P([p.e(sz * 0.5, sz * 0.62, sz * 0.5, sz * 0.26), p.e(sz * 0.36, sz * 0.48, sz * 0.26), p.e(sz * 0.62, sz * 0.42, sz * 0.3)].join(" "), c)
        : kind === "cell" ? P(p.e(sz / 2, sz / 2, sz / 2), c) : P(p.e(sz / 2, sz / 2, sz / 2), c);
      const [ra, rb] = out ? [r1, r0] : [r0, r1], [sa, sb] = out ? [3.2, 0.3] : [0.3, 3.2];
      return <frame x={cx - sz / 2} y={cy - sz / 2} width={sz} height={sz} layout="none" origin="center" at={f3(t)} duration={life}
        animate={[{ property: "offsetX", from: f3(Math.cos(ang) * ra), to: f3(Math.cos(ang) * rb), at: 0, duration: life, easing: out ? "ease-out" : "ease-in" },
          { property: "offsetY", from: f3(Math.sin(ang) * ra), to: f3(Math.sin(ang) * rb), at: 0, duration: life, easing: out ? "ease-out" : "ease-in" },
          { property: "scale", from: sa, to: sb, at: 0, duration: life, easing: out ? "ease-out" : "ease-in" },
          { property: "opacity", keyframes: [{ at: 0, value: 0 }, { at: f3(life * 0.3), value: 1 }, { at: f3(life * 0.8), value: 1 }, { at: life, value: 0 }] }]}>{shape}</frame>;
    })}
  </frame>;
}
// Continuous zoom through a point. `outer` is the full-screen picture that holds the point f = [x, y];
// `inner` is the full-screen picture that lives inside that point at 1/S size, in a circle. `inner` may
// be a function (x, y) => frame, so it can be placed without an extra frame (higgsedit allows only 8
// levels of nesting).
// dir "in": the camera dives into f until `inner` fills the screen (end state = `inner` at scale 1).
// dir "out": starts with `inner` filling the screen and pulls back until `outer` is at scale 1.
// The scale is exponential (constant perceived speed) with smoothstep easing; f drifts to the centre.
// hide: the whole move disappears after `dur` (the scene's own copy takes over).
export function ZoomLink({ outer, inner, f, S = 12, dur = 1.2, dir = "in", bg = "#0B0726", halo = "#FFFFFF", n = 18, hide = true }) {
  const [fx, fy] = f, sk = [], xk = [], yk = [], ok = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, z = dir === "in" ? smoothstep(u) : 1 - smoothstep(u), at = f3(u * dur), sc = Math.pow(S, z);
    sk.push({ at, value: f3(sc), easing: "linear" });
    xk.push({ at, value: f3((fx - W / 2) * (1 - z - sc)), easing: "linear" });
    yk.push({ at, value: f3((fy - H / 2) * (1 - z - sc)), easing: "linear" });
    ok.push({ at, value: f3(Math.min(1, Math.max(0, (z - 0.12) / 0.3))), easing: "linear" });
  }
  const hr = (PR * 1.35) / S;
  const anim = [{ property: "scale", keyframes: sk }, { property: "offsetX", keyframes: xk }, { property: "offsetY", keyframes: yk }];
  if (hide) anim.push({ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "hold" }, { at: f3(dur), value: 0 }] });
  return <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={anim}>
    {outer}
    <rect x={fx - hr} y={fy - hr} width={2 * hr} height={2 * hr} radius={hr} fill={{ kind: "radial", stops: [{ offset: 0, color: halo, opacity: 0.9 }, { offset: 0.52, color: halo, opacity: 0.75 }, { offset: 0.7, color: halo, opacity: 0 }] }} animate={[{ property: "opacity", keyframes: ok }]} />
    <frame x={fx - PR} y={fy - PR} width={2 * PR} height={2 * PR} radius={PR} clip={true} layout="none" origin="center" animate={[hold2("scale", f3(1 / S)), { property: "opacity", keyframes: ok }]}>
      <rect x={0} y={0} width={2 * PR} height={2 * PR} fill={bg} />
      {typeof inner === "function" ? inner(PR - W / 2, PR - H / 2) : <frame x={PR - W / 2} y={PR - H / 2} width={W} height={H} layout="none">{inner}</frame>}
    </frame>
  </frame>;
}
