// grain.jsx - the "Grain Primary" look (Higgsfield What-If style, medical / inside-the-body explainers).
// Flat primary colour fields (cobalt blue, warm yellow, red-orange) with a mottled print-grain texture,
// soft glowing red outlines, peach anatomy, white pills, rod and spiky bacteria, drifting white sparkles.
// The camera follows the subject (the pill) through the body; scenes change by cutting to the next
// colour field, by lens insets and by dives. White rounded captions with a navy stroke, key word yellow.
import { pen, P, L, rng, W, H } from "./lib.jsx";
import { TA } from "./ui.jsx";
import { smooth, blob, mixc } from "./violet.jsx";

export const G = {
  blue: "#2245B9", blueD: "#18318E", blueL: "#3A62D8", yellow: "#F6C230", yellowD: "#E9A81B", yellowL: "#FFD95A",
  red: "#EE4A2F", redD: "#C8341F", redL: "#FF7350", peach: "#F2A28C", peachD: "#DF8470", peachL: "#F8BCA9",
  flesh: "#E2705C", fleshD: "#B8402F", cream: "#F6E9CF", creamD: "#E2CFA8", white: "#FFFFFF", navy: "#1A2363",
  pill: "#FAFAF7", pillS: "#D9DCE3", cell: "#E5452F", cellD: "#B32818",
};
const f3 = (v) => +v.toFixed(3);
const POP = [0.34, 1.56, 0.64, 1];
const POPIN = [{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.12, easing: "ease-out" }, { property: "scale", from: 0.3, to: 1, at: 0, duration: 0.45, easing: POP }];
const ah = (k) => Math.round(Math.max(0, Math.min(1, k)) * 255).toString(16).padStart(2, "0");
// open smooth curve through points (Catmull-Rom -> cubic)
export function curve(p, pts) {
  const a = ["M", pts[0][0], pts[0][1]], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    a.push("C", p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  return p.raw(a);
}
// static blur: two equal keyframes (an animation must end inside its node, so no long from/to)
const blur2 = (b) => [{ property: "blur", keyframes: [{ at: 0, value: b }, { at: 0.05, value: b }] }];
const rot2 = (deg) => ({ property: "rotation", keyframes: [{ at: 0, value: deg }, { at: 0.05, value: deg }] });
// a node turned by `deg` around (cx, cy)
export const Turn = ({ cx, cy, deg = 0, children }) => <frame x={cx - 600} y={cy - 600} width={1200} height={1200} layout="none" origin="center" animate={[rot2(deg)]}>
  <frame x={600 - cx} y={600 - cy} width={W} height={H} layout="none">{children}</frame></frame>;

// ---------------------------------------------------------------- background
// flat colour field + mottled blotches + print grain (+ faint ghost shapes: "cells" | "rods" | null)
// `over`: the flat field reaches this far past the screen, so a zoom portal (ZoomLink) never shows its edge
export function GrainBG({ col = G.blue, seed = 3, ghosts = null, dur = 10, sparkle = 14, over = 700 }) {
  const R = rng(seed), p = pen(0, 0, 1), lite = mixc(col, "#FFFFFF", 0.16), dark = mixc(col, "#000020", 0.18);
  const blots = [];
  for (let i = 0; i < 22; i++) {
    const cx = R() * W, cy = R() * H, r = 160 + R() * 320, c = R() < 0.5 ? lite : dark;
    blots.push(<rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={{ kind: "radial", stops: [{ offset: 0, color: c, opacity: 0.8 }, { offset: 0.7, color: c, opacity: 0 }] }} />);
  }
  const gl = [], gd = [], sp = [];
  for (let i = 0; i < 1400; i++) gl.push(p.e(R() * W, R() * H, 1.2 + R() * 1.6));
  for (let i = 0; i < 900; i++) gd.push(p.e(R() * W, R() * H, 1 + R() * 1.4));
  for (let i = 0; i < 40; i++) sp.push(p.e(R() * W, R() * H, 2 + R() * 3, 1 + R() * 2));
  const gh = [];
  if (ghosts) for (let i = 0; i < 9; i++) {
    const cx = R() * W, cy = R() * H, r = 70 + R() * 60;
    gh.push(ghosts === "rods" ? p.rr(cx - r, cy - r * 0.4, 2 * r, r * 0.8, r * 0.4) : p.e(cx, cy, r, r * 0.8));
    gh.push(p.e(cx, cy, r * 0.55, r * 0.4));
  }
  return [<rect x={-over} y={-over} width={W + 2 * over} height={H + 2 * over} fill={col} />, ...blots,
    gh.length ? <path d={gh.join(" ")} x={0} y={0} width={W} height={H} fill="#00000000" stroke={{ width: 4, color: mixc(col, "#000000", 0.25) + "40" }} /> : null,
    P(gl.join(" "), "#FFFFFF1C"), P(gd.join(" "), "#0000002A"), P(sp.join(" "), lite + "AA"),
    sparkle ? Sparkles({ n: sparkle, seed: seed + 5, dur }) : null];
}
// white glowing specks drifting up and twinkling
export function Sparkles({ n = 14, seed = 9, dur = 10, area = [0, 0, W, H], col = "#FFFFFF" }) {
  const R = rng(seed), [x0, y0, w, h] = area, groups = [[], [], []];
  for (let i = 0; i < n; i++) groups[i % 3].push([x0 + R() * w, y0 + R() * h, 4 + R() * 6]);
  const p = pen(0, 0, 1);
  return groups.map((g, k) => <frame x={0} y={0} width={W} height={H} layout="none"
    animate={[{ property: "offsetY", from: 0, to: -40 - 30 * k, at: 0, duration: dur, easing: "linear" },
      ...(Math.floor(dur / (1.2 + 0.4 * k)) >= 2 ? [{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "ease-in-out" }, { at: 0.6 + 0.2 * k, value: 0.35, easing: "ease-in-out" }, { at: 1.2 + 0.4 * k, value: 1 }], repeat: Math.floor(dur / (1.2 + 0.4 * k)) }] : [])]}>
    {P(g.map(([x, y, r]) => p.e(x, y, r * 2.2)).join(" "), col + "33")}
    {P(g.map(([x, y, r]) => p.e(x, y, r)).join(" "), col)}
  </frame>);
}

// ---------------------------------------------------------------- outlines and tubes
// thick glowing tube along pts (gullet, intestine, vessel): glow, red edge, fill, specks
export function Tube({ pts, w = 150, fill = G.yellow, edge = G.red, glow = true, specks = true, seed = 2 }) {
  const p = pen(0, 0, 1), d = curve(p, pts), R = rng(seed), sp = [];
  if (specks) for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 5; k++) {
    const t = R(), a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * t + (R() - 0.5) * w * 0.5, y = a[1] + (b[1] - a[1]) * t + (R() - 0.5) * w * 0.5;
    sp.push(p.e(x, y, 3 + R() * 6, 2 + R() * 4));
  }
  return [glow ? L(d, edge + "55", w + 70, { animate: blur2(18) }) : null, L(d, edge, w + 26), L(d, fill, w),
    sp.length ? P(sp.join(" "), "#FFFFFF66") : null];
}
// a shape with the style's soft glowing outline: give a path string
export const Glowing = ({ d, fill, edge = G.redD, w = 10, glow = 0.45 }) => [
  <path d={d} x={0} y={0} width={W} height={H} fill="#00000000" stroke={{ width: w * 5, color: edge + ah(glow) }} animate={blur2(16)} />,
  <path d={d} x={0} y={0} width={W} height={H} fill={fill} stroke={{ width: w, color: edge }} />];

// ---------------------------------------------------------------- anatomy
// side view of a head and neck facing left; mouth at (x, y)
export function HeadSide({ x = 0, y = 700, s = 1, col = G.peach }) {
  const p = pen(x, y, s);
  const d = curve(p, [[1800, -900], [520, -700], [330, -420], [300, -200], [250, -120], [190, -70], [175, -30], [230, 0], [205, 40], [240, 90], [250, 170], [330, 260], [420, 300], [430, 700], [430, 2400], [1800, 2400]]) + " Z";
  return Glowing({ d, fill: col, edge: G.peachD, w: 8, glow: 0.3 });
}
// stomach (J-shaped bag) with gastric lines, an acid layer and bubbles; centre (cx, cy)
export function Stomach({ cx = 540, cy = 980, s = 1, acid = true, seed = 4 }) {
  const p = pen(cx, cy, s), R = rng(seed);
  const pts = [[-480, -60], [-380, -240], [-180, -320], [40, -300], [140, -260], [210, -150], [330, -40], [470, 60], [520, 160], [420, 250], [120, 260], [-220, 250], [-440, 160]];
  const d = smooth(p, pts);
  const lines = [0, 1, 2, 3].map((i) => curve(p, [[-440, -120 + i * 70], [-200, -200 + i * 80], [80, -150 + i * 85], [320, 0 + i * 60]])).join(" ");
  const bub = []; for (let i = 0; i < 18; i++) bub.push(p.e(-430 + i * 52 + R() * 20, 120 + (R() - 0.5) * 20, 6 + R() * 16));
  return [<frame x={0} y={0} width={W} height={H} layout="none">{L(curve(p, [[160, -280], [190, -520], [260, -900]]), G.flesh, 120 * s)}{L(curve(p, [[160, -280], [190, -520], [260, -900]]), "#FFFFFF55", 4, { dash: [40, 30] })}</frame>,
    ...Glowing({ d, fill: G.flesh, edge: G.fleshD, w: 9 }),
    L(lines, "#FFFFFFAA", 3),
    acid ? P(p.raw(["M", -470, 120, "C", -200, 100, 200, 140, 500, 130, "L", 500, 200, "C", 400, 250, 100, 260, -220, 250, "C", -380, 230, -460, 170, -470, 120, "Z"]), G.redD + "CC") : null,
    acid ? P(bub.join(" "), G.yellowL) : null];
}
// intestine wall seen from inside: villi fingers rising from a membrane at y
export function Villi({ y = 1100, n = 7, col = G.yellow, wall = G.peach, seed = 6, x0 = -620, x1 = W + 620 }) {
  const p = pen(0, 0, 1), R = rng(seed), f = [], m = Math.round(n * (x1 - x0) / W);
  for (let i = 0; i < m; i++) { const w = (x1 - x0) / m, x = x0 + i * w + w * 0.18, h = 380 + R() * 140; f.push(p.rr(x, y - h, w * 0.64, h + 40, w * 0.32)); }
  return [P(f.join(" "), col, { stroke: { width: 8, color: G.yellowD } }), <rect x={x0} y={y} width={x1 - x0} height={90} fill={wall} />, <rect x={x0} y={y + 80} width={x1 - x0} height={14} fill={G.peachD} />];
}
// red blood cell (doughnut disc)
export const BloodCell = ({ cx, cy, r = 34, rot = 0 }) => {
  const p = pen(cx, cy, 1), ry = r * (0.55 + 0.45 * Math.abs(Math.cos(rot)));
  return [P(p.e(0, 0, r, ry), G.cell), P(p.e(0, 0, r * 0.5, ry * 0.45), G.cellD)];
};
export function BloodFlow({ n = 14, seed = 8, dur = 6, dx = -260, area = [0, 900, W, 1020] }) {
  const R = rng(seed), [x0, y0, w, h] = area, cells = [], streaks = [], p = pen(0, 0, 1);
  for (let i = 0; i < n; i++) cells.push(BloodCell({ cx: x0 + R() * w, cy: y0 + R() * h, r: 22 + R() * 22, rot: R() * 3 }));
  for (let i = 0; i < 16; i++) { const x = x0 + R() * w, y = y0 + R() * h; streaks.push(p.raw(["M", x, y, "L", x + 80 + R() * 80, y - 6])); }
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetX", from: 0, to: dx, at: 0, duration: dur, easing: "linear" }]}>
    {L(streaks.join(" "), "#FFFFFF55", 3)}{cells.flat()}</frame>;
}
// gingerbread body silhouette with vessels and a heart; centre of chest at (cx, cy)
export function BodyMap({ cx = 540, cy = 900, s = 1, vessels = true }) {
  const p = pen(cx, cy, s);
  const d = p.e(0, -300, 95, 105) + " " + p.raw(["M", -40, -200, "L", 40, -200, "L", 50, -170, "C", 150, -160, 210, -120, 230, -40, "L", 300, 260, "C", 310, 300, 250, 320, 235, 280,
    "L", 170, 20, "L", 160, 300, "L", 175, 720, "C", 178, 770, 90, 780, 85, 720, "L", 20, 340, "L", -20, 340, "L", -85, 720, "C", -90, 780, -178, 770, -175, 720,
    "L", -160, 300, "L", -170, 20, "L", -235, 280, "C", -250, 320, -310, 300, -300, 260, "L", -230, -40, "C", -210, -120, -150, -160, -50, -170, "Z"]);
  const v = [curve(p, [[20, -150], [20, 300]]), curve(p, [[20, -100], [150, -60], [230, 180], [270, 260]]), curve(p, [[20, -100], [-150, -60], [-230, 180], [-270, 260]]),
    curve(p, [[20, 300], [110, 340], [130, 720]]), curve(p, [[20, 300], [-110, 340], [-130, 720]]), curve(p, [[10, -150], [0, -260], [-40, -330]]), curve(p, [[10, -150], [40, -300], [30, -360]])].join(" ");
  return [...Glowing({ d, fill: G.peach, edge: G.peachD, w: 8, glow: 0.35 }),
    vessels ? L(v, G.red, 14 * s) : null, vessels ? L(v, "#FFFFFF99", 3, { dash: [16, 40] }) : null,
    vessels ? P(blob(p, 40, -60, 55, 50, 3, 8, 0.12), G.red) : null];
}
export function Liver({ cx = 540, cy = 700, s = 1, col = G.flesh }) {
  const p = pen(cx, cy, s);
  const d = smooth(p, [[-420, -40], [-300, -130], [0, -150], [300, -120], [460, -60], [420, 20], [200, 90], [-100, 120], [-380, 70]]);
  return [...Glowing({ d, fill: col, edge: G.fleshD, w: 8 }), L(curve(p, [[-300, -20], [0, -50], [300, -20]]), "#FFFFFF66", 3)];
}
export function Kidneys({ cx = 540, cy = 1150, s = 1 }) {
  const p = pen(cx, cy, s), k = (dx, fl) => {
    const q = pen(cx + dx * s, cy, s, fl);
    return q.raw(["M", 0, -110, "C", 80, -120, 110, -40, 100, 20, "C", 90, 100, 30, 130, -20, 110, "C", -60, 90, -40, 40, -10, 20, "C", 15, 0, 15, -30, -15, -50, "C", -50, -70, -50, -105, 0, -110, "Z"]);
  };
  const tubes = curve(p, [[-150, 30], [-120, 300], [-60, 520]]) + " " + curve(p, [[150, 30], [120, 300], [60, 520]]);
  return [L(tubes, G.flesh, 16), ...Glowing({ d: k(-170, -1) + " " + k(170, 1), fill: G.flesh, edge: G.fleshD, w: 8 }),
    ...Glowing({ d: p.e(0, 600, 120, 90), fill: G.flesh, edge: G.fleshD, w: 8 }), P(p.e(0, 600, 70, 50), G.peachL + "55")];
}

// ---------------------------------------------------------------- medicine and bugs
// white tablet with a score line; ring: yellow disc + red ring around it (the hero shot in the gullet)
export function Pill({ cx, cy, r = 48, ring = false, deg = -20 }) {
  const p = pen(cx, cy, 1), a = (deg * Math.PI) / 180, dx = Math.cos(a) * r * 0.5, dy = Math.sin(a) * r * 0.5;
  return [ring ? P(p.e(0, 0, r * 1.75), G.red) : null, ring ? P(p.e(0, 0, r * 1.45), G.yellow) : null,
    P(p.e(0, 0, r * 1.25), "#FFFFFF30"), P(p.e(0, 0, r), G.pill, { shadow: { x: 0, y: 6, blur: 0, color: "#00000030" } }),
    P(p.e(r * 0.12, r * 0.16, r * 0.82), G.pillS + "88"), P(p.e(-r * 0.08, -r * 0.1, r * 0.8), G.pill),
    L(p.raw(["M", -dx, -dy, "L", dx, dy]), "#9AA0AE", Math.max(3, r * 0.06))];
}
// rod bacterium (capsule) with white contour lines; col red | blue | peach
export function Rod({ cx, cy, len = 220, w = 110, deg = 0, col = G.red }) {
  const p = pen(0, 0, 1), x = cx - len / 2, y = cy - w / 2;
  const c = [0.72, 0.46].map((k) => p.rr(cx - len * k / 2, cy - w * k / 2, len * k, w * k, w * k / 2)).join(" ");
  return <Turn cx={cx} cy={cy} deg={deg}>
    {P(p.rr(x - 10, y - 10, len + 20, w + 20, w / 2 + 10), "#FFFFFF")}
    {P(p.rr(x, y, len, w, w / 2), col)}
    {L(c, "#FFFFFFCC", 3)}
    {P(p.e(cx + len * 0.28, cy - w * 0.18, 6) + " " + p.e(cx - len * 0.3, cy + w * 0.15, 5), "#FFFFFF")}
  </Turn>;
}
// spiky germ (star) with nested star lines and an orange glow
export function Spiky({ cx, cy, r = 110, col = G.blue, n = 10, glow = G.yellowD, seed = 2 }) {
  const p = pen(cx, cy, 1), star = (k) => p.poly(Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2, rr = (i % 2 ? 0.72 : 1) * r * k; return [Math.cos(a) * rr, Math.sin(a) * rr];
  }));
  return [glow ? <path d={star(1.08)} x={0} y={0} width={W} height={H} fill={glow + "88"} animate={blur2(14)} /> : null,
    P(star(1), col, { stroke: { width: 6, color: mixc(col, "#FFFFFF", 0.35) } }),
    <path d={star(0.66) + " " + star(0.36)} x={0} y={0} width={W} height={H} fill="#00000000" stroke={{ width: 3, color: "#FFFFFF88" }} />];
}
// blister pack: cols x rows tablets; `gone` lists the indices already taken (shown as empty dashed circles)
export function Blister({ x = 140, y = 760, cols = 7, rows = 2, gone = [], cell = 110 }) {
  const p = pen(0, 0, 1), w = cols * cell + 60, h = rows * cell + 50, items = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, cx = x + 30 + cell * (c + 0.5), cy = y + 25 + cell * (r + 0.5);
    items.push(gone.includes(i) ? <path d={p.e(cx, cy, cell * 0.36)} x={0} y={0} width={W} height={H} fill="#00000000" stroke={{ width: 3, color: G.creamD }} dash={[10, 8]} /> : Pill({ cx, cy, r: cell * 0.33 }));
  }
  return [<rect x={x} y={y} width={w} height={h} radius={34} fill={G.cream} shadow={{ x: 0, y: 12, blur: 0, color: "#00000030" }} />, ...items.flat()];
}

// ---------------------------------------------------------------- text
// caption: white Kanit 900 with a navy stroke, words appear on their syllable; hi = indices in yellow
// words: [[text, at], ...] in scene-local seconds (or plain strings + step)
export function GCap({ words, at = 0, dur, y = 1180, size = 78, hi = [], hiCol = G.yellowL, step = 0.28, w = 900 }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    <row x={(W - w) / 2} y={y} width={w} wrap={true} justify="center" gap={Math.round(size * 0.24)} rowGap={0}>
      {words.map((t, i) => {
        const [s, ta] = Array.isArray(t) ? t : [t, i * step];
        return <text typography={TA(s, 900)} fontWeight={900} fontSize={size} color={hi.includes(i) ? hiCol : "#FFFFFF"} strokeColor={G.navy} strokeWidth={Math.round(size * 0.13)} lineHeight={1.25}
          animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(ta + 0.01), value: 0, easing: "ease-out" }, { at: f3(ta + 0.08), value: 1 }] }]}>{s}</text>;
      })}
    </row>
  </frame>;
}
// end card: lines of big bold text [[text, colour], ...] popping in one by one (on yellow)
export function GEnd({ lines, at = 0, dur, y = 760, size = 96, step = 0.35 }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    {lines.map(([t, c], i) => <text x={40} y={y + i * size * 1.25} width={1000} align="center" typography={TA(t, 900)} fontWeight={900} fontSize={size} color={c ?? G.navy} lineHeight={1.2}
      animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(i * step + 0.01), value: 0, easing: "ease-out" }, { at: f3(i * step + 0.12), value: 1 }] },
        { property: "offsetY", keyframes: [{ at: 0, value: 30, easing: "hold" }, { at: f3(i * step + 0.01), value: 30, easing: POP }, { at: f3(i * step + 0.4), value: 0 }] }]}>{t}</text>)}
  </frame>;
}
// pop a group in (badges, bugs, pills)
export const GPop = ({ at = 0, dur, cx = W / 2, cy = H / 2, children }) => <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
  <frame x={cx - 600} y={cy - 600} width={1200} height={1200} layout="none" origin="center" animate={POPIN}><frame x={600 - cx} y={600 - cy} width={W} height={H} layout="none">{children}</frame></frame></frame>;

// ---------------------------------------------------------------- camera
// follow-cam: keys = [[t, scale, focusX, focusY], ...] (scene-local s). Keeps (fx, fy) at screen centre
// scaled by `scale`, so the camera can ride along a tube with the pill.
export function Cam({ keys, children, ease = "ease-in-out" }) {
  const sk = [], xk = [], yk = [];
  keys.forEach(([t, s, fx, fy], i) => {
    const e = i < keys.length - 1 ? ease : undefined;
    sk.push({ at: f3(t), value: s, easing: e }); xk.push({ at: f3(t), value: f3((W / 2 - fx) * s), easing: e }); yk.push({ at: f3(t), value: f3((H / 2 - fy) * s), easing: e });
  });
  if (sk.length === 1) { const k = keys[0]; sk.push({ at: f3(k[0] + 0.05), value: sk[0].value }); xk.push({ at: f3(k[0] + 0.05), value: xk[0].value }); yk.push({ at: f3(k[0] + 0.05), value: yk[0].value }); }
  return <frame x={0} y={0} width={W} height={H} layout="none" origin="center"
    animate={[{ property: "scale", keyframes: sk }, { property: "offsetX", keyframes: xk }, { property: "offsetY", keyframes: yk }]}>{children}</frame>;
}
// move a group along a list of points: keys = [[t, x, y], ...] relative to where it is drawn
export function Move({ keys, children, ease = "ease-in-out" }) {
  const xk = keys.map(([t, x], i) => ({ at: f3(t), value: x, easing: i < keys.length - 1 ? ease : undefined }));
  const yk = keys.map(([t, , y], i) => ({ at: f3(t), value: y, easing: i < keys.length - 1 ? ease : undefined }));
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetX", keyframes: xk }, { property: "offsetY", keyframes: yk }]}>{children}</frame>;
}
