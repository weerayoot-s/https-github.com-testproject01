// lb-kit.jsx - the standard every library prop follows (see library/README.md).
//   <Rocket x={540} y={900} s={1} at={0.4} dur={d} enter="pop" tone="dusk" idle="bob" rot={-20} flip={-1} />
// x, y   the prop's visual centre on the 1080x1920 canvas
// s      scale; s = 1 is about 300 px across
// at     entrance time (parent-local seconds); dur = time left in the parent, needed only for idle loops
// enter  pop | fade | rise | drop | grow | none
// idle   bob | sway | pulse | flicker | spin  (needs dur)
// tone   flat | night | violet | grain | dusk  (shifts colours to the style; grain adds a dark edge + glow)
// rot    static rotation in degrees; flip = -1 mirrors; a = final opacity
import { pen, P, L, rng, W, H } from "./lib.jsx";
import { mixc, shade, POP, smooth, blob, Glow } from "./violet.jsx";
import { TA } from "./ui.jsx";
export { W, H, rng, smooth, blob, mixc, shade, Glow, pen, P, L };

export const f3 = (v) => +(+v).toFixed(3);
const K = 0.5523;
export const TONES = {
  flat: { to: null, k: 0, edge: 0 },
  night: { to: "#2B3278", k: 0.12, edge: 0 },
  violet: { to: "#5B3FB0", k: 0.1, edge: 0 },
  grain: { to: null, k: 0, edge: 5, glow: 16 },
  dusk: { to: "#3A2D63", k: 0.26, edge: 0 },
};
const blur2 = (b) => [{ property: "blur", keyframes: [{ at: 0, value: f3(b) }, { at: 0.05, value: f3(b) }] }];
const kf = (prop, v0, at, v1, d, easing = "ease-out") => ({ property: prop, keyframes: [{ at: 0, value: v0, easing: "hold" }, { at: f3(at + 0.001), value: v0, easing }, { at: f3(at + 0.001 + d), value: v1 }] });

export function enterA(enter, at = 0, a = 1) {
  if (enter === "pop") return [kf("opacity", 0, at, a, 0.12), kf("scale", 0.3, at, 1, 0.45, POP)];
  if (enter === "fade") return [kf("opacity", 0, at, a, 0.35)];
  if (enter === "rise") return [kf("opacity", 0, at, a, 0.3), kf("offsetY", 90, at, 0, 0.5)];
  if (enter === "grow") return [kf("opacity", 0, at, a, 0.1), kf("scale", 0.02, at, 1, 0.6)];
  if (enter === "drop") return [kf("opacity", 0, at, a, 0.1), { property: "offsetY", keyframes: [{ at: 0, value: -800, easing: "hold" }, { at: f3(at + 0.001), value: -800, easing: "ease-in" },
    { at: f3(at + 0.36), value: 0, easing: "ease-out" }, { at: f3(at + 0.48), value: -36, easing: "ease-in" }, { at: f3(at + 0.6), value: 0 }] }];
  return a < 1 ? [{ property: "opacity", keyframes: [{ at: 0, value: a }, { at: 0.05, value: a }] }] : [];
}
function idleA(idle, dur, rot = 0) {
  const loop = (prop, per, vals) => {
    const n = Math.floor(dur / per);
    if (!dur || n < 2) return null;
    return { property: prop, keyframes: vals.map((v, i) => ({ at: f3((per * i) / (vals.length - 1)), value: v, easing: "ease-in-out" })), repeat: n };
  };
  const out = [];
  if (idle === "bob") out.push(loop("offsetY", 2.4, [0, -14, 0]));
  if (idle === "pulse") out.push(loop("scale", 1.2, [1, 1.07, 1]));
  if (idle === "flicker") out.push(loop("opacity", 0.4, [1, 0.78, 1]));
  if (idle === "sway") out.push(loop("rotation", 2.6, [rot, rot + 5, rot, rot - 5, rot]));
  if (idle === "spin" && dur) out.push({ property: "rotation", from: rot, to: rot + 360 * Math.max(1, Math.round(dur / 4)), at: 0, duration: dur, easing: "linear" });
  const hasRot = out.some((x) => x && x.property === "rotation");
  if (rot && !hasRot) out.push({ property: "rotation", keyframes: [{ at: 0, value: rot }, { at: 0.05, value: rot }] });
  return out.filter(Boolean);
}
// points on a tilted ellipse arc (degrees), and a polyline through points
export const arcPts = (cx, cy, rx, ry, deg, a0, a1, n = 28) => {
  const t = (deg * Math.PI) / 180, out = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    out.push([cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)]);
  }
  return out;
};
export const polyl = (p, pts, close = false) => p.raw(pts.flatMap((q, i) => [i ? "L" : "M", q[0], q[1]]).concat(close ? ["Z"] : []));
// an ellipse wound the other way: append it to a path to cut a hole
export const eR = (p, cx, cy, rx, ry = rx) => p.raw(["M", cx - rx, cy, "C", cx - rx, cy + ry * K, cx - rx * K, cy + ry, cx, cy + ry, "C", cx + rx * K, cy + ry, cx + rx, cy + ry * K, cx + rx, cy,
  "C", cx + rx, cy - ry * K, cx + rx * K, cy - ry, cx, cy - ry, "C", cx - rx * K, cy - ry, cx - rx, cy - ry * K, cx - rx, cy, "Z"]);

// Put(o, draw): the wrapper every prop uses. draw(p, k) returns nodes drawn around (0, 0) with pen p.
// k: c(col) tone colour | B(d, col) body shape (gets the grain edge/glow) | F(d, col) detail | Ln(d, col, w) line |
//    Tx(text, cx, cy, size, col, {w, weight}) | ball(cx, cy, r, col, extra) shaded sphere | spin(bx, by, turns, q => nodes) |
//    glow(cx, cy, r, col, a) | eR(cx, cy, rx, ry) hole | R() seeded random | o the props | s scale
export function Put(o, draw) {
  const { x = W / 2, y = H / 2, s = 1, at = 0, dur, enter = "pop", tone = "flat", flip = 1, idle, rot = 0, a = 1, seed = 3 } = o;
  const T = TONES[tone] ?? TONES.flat, p = pen(W / 2, H / 2, s, flip), sil = [];
  const c = (col) => (!T.to || !col || col.length < 7 ? col : mixc(col.slice(0, 7), T.to, T.k) + col.slice(7));
  const PP = (d, fill, more = {}) => <path d={d} x={0} y={0} width={W} height={H} fill={fill} {...more} />;
  const k = {
    o, s, p, c, PP, R: rng(seed * 13 + 7),
    F: (d, col, more = {}) => PP(d, c(col), more),
    B: (d, col, more = {}) => { sil.push([d, col]); return PP(d, c(col), more); },
    Ln: (d, col, w, more = {}) => <path d={d} x={0} y={0} width={W} height={H} stroke={{ width: f3(w * s), color: c(col), cap: "round" }} {...more} />,
    Tx: (str, cx, cy, size, col, { w = 420, weight = 800 } = {}) => <text x={f3(p.X(cx) - (w * s) / 2)} y={f3(p.Y(cy) - size * s * 0.78)} width={f3(w * s)} align="center"
      typography={TA(String(str), weight)} fontWeight={weight} fontSize={f3(size * s)} color={c(col)}>{String(str)}</text>,
    eR: (cx, cy, rx, ry) => eR(p, cx, cy, rx, ry),
    glow: (cx, cy, r, col = "#FFFFFF", ga = 0.35) => Glow({ cx: p.X(cx), cy: p.Y(cy), r: f3(r * s), color: col, a: ga }),
    ball: (cx, cy, r, col, extra = null) => {
      const Rr = f3(r * s), q = pen(Rr, Rr, s, flip), Q = (d, cl) => <path d={d} x={0} y={0} width={f3(2 * Rr)} height={f3(2 * Rr)} fill={c(cl)} />;
      sil.push([p.e(cx, cy, r), col]);
      return [<frame x={f3(p.X(cx) - Rr)} y={f3(p.Y(cy) - Rr)} width={f3(2 * Rr)} height={f3(2 * Rr)} radius={Rr} clip={true} layout="none">
          {Q(q.e(0, 0, r + 4), col)}{extra ? extra(q, Q) : null}
          {Q(q.e(0, 0, r + 6) + " " + eR(q, -r * 0.16, -r * 0.18, r * 0.95), "#140A3050")}
          {Q(q.e(-r * 0.42, -r * 0.46, r * 0.22, r * 0.14), "#FFFFFF55")}
        </frame>];
    },
    spin: (bx, by, turns, fn) => {
      const q = pen(W / 2, H / 2, s, flip), an = dur && turns ? [{ property: "rotation", from: 0, to: f3(360 * turns * flip), at: 0, duration: dur, easing: "linear" }] : [];
      return <frame x={f3(bx * s * flip)} y={f3(by * s)} width={W} height={H} layout="none" origin="center" animate={an}>{fn(q)}</frame>;
    },
  };
  const body = draw(p, k);
  // grain: a soft glow, then one dark outline around the whole silhouette (drawn behind, so inner seams stay hidden)
  const glow = T.glow && sil.length ? <frame x={0} y={0} width={W} height={H} layout="none" animate={blur2(T.glow * s)}>
    {sil.map(([d, col]) => PP(d, mixc(col.slice(0, 7), "#FFFFFF", 0.3) + "A0", { stroke: { width: f3(14 * s), color: mixc(col.slice(0, 7), "#FFFFFF", 0.3) + "A0" } }))}</frame> : null;
  const rim = T.edge && sil.length ? sil.map(([d, col]) => PP(d, shade(col.slice(0, 7), 0.5), { stroke: { width: f3(2 * T.edge * s), color: shade(col.slice(0, 7), 0.5) } })) : null;
  return <frame x={f3(x - W / 2)} y={f3(y - H / 2)} width={W} height={H} layout="none" origin="center" animate={enterA(enter, at, a)}>
    <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={idleA(idle, dur, rot)}>{glow}{rim}{body}</frame>
  </frame>;
}
// Wrap an engine component that draws in canvas coordinates: fn(cx, cy, s) draws it centred on (cx, cy).
export const Wrap = (o, fn) => Put({ ...o, s: 1 }, () => fn(W / 2, H / 2, o.s ?? 1));
