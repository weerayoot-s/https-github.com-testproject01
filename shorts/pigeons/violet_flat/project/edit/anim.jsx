import { W, H, C, tf, polyD, P, E, rad } from "./lib.jsx";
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
// ---------- v002: life, labels, counters, parallax ----------
export function blinkKF(d, seed = 1) {
  let s = seed * 7919 + 13; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const k = [{ at: 0, value: 0, easing: "hold" }];
  let t = 0.4 + r() * 1.4;
  while (t + 0.14 < d - 0.03) { k.push({ at: t, value: 1, easing: "hold" }); k.push({ at: t + 0.11, value: 0, easing: "hold" }); t += 1.8 + r() * 1.8; }
  if (k.length < 2) k.push({ at: Math.max(d - 0.03, 0.05), value: 0, easing: "hold" });
  return { property: "opacity", keyframes: k };
}
// breathing wrapper: children in GLOBAL coords; scales gently around (px,py) (feet)
export const Live = ({ px, py, d, amp = 0.022, period = 1.7, phase = 0, extra = [], children }) => {
  let per = period; if (d / per < 2.05) per = (d - 0.05) / 2;
  const rep = Math.max(2, Math.floor((d - 0.05) / per));
  const anim = [{ property: "scale", keyframes: [{ at: 0, value: 1 }, { at: per / 2, value: 1 + amp, easing: "ease-in-out" }, { at: per, value: 1, easing: "ease-in-out" }], repeat: rep }, ...extra];
  return <frame x={px - W / 2} y={py - H / 2} width={W} height={H} layout="none" origin="center" animate={anim}>
    <frame x={-(px - W / 2)} y={-(py - H / 2)} width={W} height={H} layout="none">{children}</frame></frame>;
};
const floatAnim = (d, amp = 8, per = 2.2) => (d - 0.1 < 2 * per) ? [] : [{ property: "offsetY", keyframes: [{ at: 0, value: 0 }, { at: per / 2, value: -amp, easing: "ease-in-out" }, { at: per, value: 0, easing: "ease-in-out" }], repeat: Math.floor((d - 0.1) / per) }];
// label: chip pops, words appear one by one, leader line grows to target `to`, then floats
export const Label = ({ x, y, text, t, d, color = C.pink2, size = 40, to, hide }) => {
  const words = text.split(" ");
  const width = Math.round(text.length * size * 0.62 + 52), h = size + 32;
  const out = [];
  const life = hide ? [{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: Math.max(t, 0.01), value: 1, easing: "hold" }, { at: hide, value: 0 }] }] : null;
  if (to) {
    const [tx, ty] = to;
    const ax = tx < x ? x + 10 : tx > x + width ? x + width - 10 : x + width / 2;
    const ay = ty < y ? y + 4 : ty > y + h ? y + h - 4 : y + h / 2;
    const lx = 540 + tx - ax, ly = 960 + ty - ay;
    out.push(<L px={ax} py={ay} anim={life ? [life[0], { property: "scale", from: 0.01, to: 1, at: t + 0.12, duration: 0.3, easing: "ease-out" }] : pop(t + 0.12, 0.01)}>
      {P(`M 540 960 L ${lx} ${ly}`, "#00000000", { stroke: { width: 5, color: "#FFFFFF", cap: "round" } })}
      {E(tf(0, 0, 1, 1), lx, ly, 11, 11, "#FFFFFF")}</L>);
  }
  const anim = [...(life || pop(t, 0.6).slice(0, 1)), { property: "scale", from: 0.6, to: 1, at: t, duration: 0.28, easing: [0.34, 1.56, 0.64, 1] }, ...floatAnim(d - t > 0 ? d : 0)];
  out.push(<frame x={x} y={y} width={width} height={h} layout="none" origin="center" animate={anim}>
    <rect x={0} y={0} width={width} height={h} radius={14} fill={color} shadow={{ x: 0, y: 8, blur: 20, color: "#0d062866" }} />
    <row x={0} y={16} width={width} gap={Math.round(size * 0.26)} justify="center">
      {words.map((w, i) => <text key={i} fontFamily="Metropolis" fontWeight={800} fontSize={size} color="#ffffff"
        animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: Math.max(t + 0.06 + i * 0.09, 0.02), value: 1 }] },
                  { property: "offsetY", from: 14, to: 0, at: t + 0.06 + i * 0.09, duration: 0.18, easing: "ease-out" }]}>{w}</text>)}
    </row></frame>);
  return out;
};
// counter: list of [time, string]; chip appears at first time
export const Ticker = ({ x, y, w, pairs, d, size = 56, color = C.vio, txt = "#FFFFFF" }) => {
  const h = size + 34;
  return <frame x={x} y={y} width={w} height={h} layout="none" origin="center" animate={pop(pairs[0][0], 0.6)}>
    <rect x={0} y={0} width={w} height={h} radius={16} fill={color} shadow={{ x: 0, y: 8, blur: 20, color: "#0d062866" }} />
    {pairs.map(([t0, s], i) => {
      const t1 = i + 1 < pairs.length ? pairs[i + 1][0] : d;
      const kf = [{ at: 0, value: 0, easing: "hold" }, { at: Math.max(t0, 0.01), value: 1, easing: "hold" }];
      if (t1 < d - 0.02) kf.push({ at: t1, value: 0, easing: "hold" });
      return <text key={i} x={0} y={17} width={w} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={size} color={txt} animate={[{ property: "opacity", keyframes: kf }]}>{s}</text>;
    })}
  </frame>;
};
export const count = (a, b, t, dur, fmt = (v) => String(v), steps) => {
  const n = steps ?? Math.min(Math.abs(b - a), 24); const o = [];
  for (let i = 0; i <= n; i++) o.push([t + (dur * i) / n, fmt(Math.round(a + ((b - a) * i) / n))]);
  return o;
};
// soft out-of-focus foreground blobs drifting across (parallax)
export function Bokeh({ d, seed = 2, dir = 1, cols = ["#F76BA6", "#9B8DE1", "#ED91C8"] }) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const o = [];
  for (let i = 0; i < 4; i++) {
    const x = r() * W, y = (i % 2 ? 0.75 : 0.12) * H + r() * 300, rr = 130 + r() * 140;
    o.push(<rect x={x - rr} y={y - rr} width={2 * rr} height={2 * rr} fill={rad([0, cols[i % cols.length], 0.24], [0.35, cols[i % cols.length], 0.14], [0.68, cols[i % cols.length], 0])} />);
  }
  return <L anim={[{ property: "offsetX", from: -160 * dir, to: 160 * dir, at: 0, duration: d, easing: "linear" }, { property: "offsetY", from: 40, to: -40, at: 0, duration: d, easing: "linear" }]}>{o}</L>;
}
