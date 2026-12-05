import { W, H, C, tf, polyD, P, E } from "./lib.jsx";
const I = tf(0, 0, 1, 1);
// full-canvas layer; with px,py the frame is centred on that pivot so rotation/scale happen around it.
// Children of a pivoted layer are drawn in local coords: pivot = (540, 960).
export const L = ({ anim = [], px, py, children }) =>
  <frame x={px == null ? 0 : px - W / 2} y={py == null ? 0 : py - H / 2} width={W} height={H} layout="none" origin="center" animate={anim}>{children}</frame>;
// opacity schedule: list of [time, value] (held)
export const vis = (pairs) => ({ property: "opacity", keyframes: pairs.map(([at, value]) => ({ at, value, easing: "hold" })) });
// show from t0 to t1 (inside a node of length d)
export const showBetween = (t0, t1, d) => {
  const p = [];
  if (t0 > 0) p.push([0, 0]);
  p.push([Math.max(t0, 0), 1]);
  if (t1 < d - 0.01) p.push([t1, 0]);
  if (p.length === 1) p.push([d - 0.01, 1]);
  return vis(p);
};
// alternate two layers every `step` between t0 and t1; returns [animA, animB]
export function toggles(t0, t1, step, d, startA = true) {
  const a = [[0, startA ? 1 : 0]], b = [[0, startA ? 0 : 1]];
  let on = startA, t = t0;
  while (t < t1 - 0.001) { on = !on; a.push([t, on ? 1 : 0]); b.push([t, on ? 0 : 1]); t += step; }
  if (on !== startA) { a.push([t1, startA ? 1 : 0]); b.push([t1, startA ? 0 : 1]); }
  const fix = (arr) => { const o = []; arr.forEach(([t, v]) => { if (t < d - 0.005 && (!o.length || t > o[o.length - 1][0] + 0.001)) o.push([t, v]); }); if (o.length < 2) o.push([d - 0.01, o[0][1]]); return vis(o); };
  return [fix(a), fix(b)];
}
// pop in at time t (opacity + scale), for nodes with origin center
export const pop = (t, s0 = 0.5) => [
  { property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: Math.max(t, 0.01), value: 1 }] },
  { property: "scale", from: s0, to: 1, at: t, duration: 0.28, easing: [0.34, 1.56, 0.64, 1] },
];
// fall from above: lands at time t
export const fall = (t, dist = 1400, dur = 0.4) => [
  { property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: Math.max(t - dur, 0.01), value: 1 }] },
  { property: "offsetY", from: -dist, to: 0, at: Math.max(t - dur, 0), duration: dur, easing: "ease-in" },
];
export const PopChip = ({ x, y, text, t, color = C.pink2, size = 44, w, rot = 0 }) => {
  const width = w ?? Math.round(text.length * size * 0.64 + 50);
  const anim = [...pop(t)];
  if (rot) anim.push({ property: "rotation", from: rot, to: rot, at: 0, duration: 0.1 });
  return <frame x={x} y={y} width={width} height={size + 34} layout="none" origin="center" animate={anim}>
    <rect x={0} y={0} width={width} height={size + 34} radius={14} fill={color} shadow={{ x: 0, y: 8, blur: 20, color: "#0d062866" }} />
    <text x={0} y={17} width={width} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={size} color="#ffffff">{text}</text>
  </frame>;
};
export const Grain = (x, y, r = 26) => [E(I, x, y, r, r * 0.66, "#F6CF4E"), E(I, x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.2, "#FFF1B8")];
// stars
export function Stars({ n = 70, seed = 11, D = 6 }) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const o = [];
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, z = 2 + r() * 5, d = 0.6 + r() * 0.6, rep = Math.max(2, Math.floor((D - 0.05) / (2 * d)));
    o.push(<rect x={x} y={y} width={z} height={z} radius={z / 2} fill="#FFFFFF"
      animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0.3 }, { at: d, value: 0.9 }, { at: 2 * d, value: 0.3 }], repeat: rep }]} />);
  }
  return o;
}
