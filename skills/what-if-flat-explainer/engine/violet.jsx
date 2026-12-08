// violet.jsx - the "Violet Flat" look for the higgsedit engine.
// No outlines: shading is a darker tint of the base colour. Round-head characters, white bold text on
// small coloured chips with thin white leader lines, dark number boxes, lens/portal zooms, and a camera
// that never stops moving. Uses lib.jsx (pen/P/L/rng) and the fonts from ui.jsx.
import { pen, P, L, rng, W, H } from "./lib.jsx";
import { TA, TYL } from "./ui.jsx";
import { ZoomLink, Flyby, ColorWipe, Flash, SpeedLines } from "./fx.jsx";

export const V = {
  bg0: "#160D40", bg1: "#24175C", bg2: "#3A2C88", ink: "#1C1A3A", white: "#FFFFFF", cream: "#F3EAE9",
  wall0: "#2B2070", wall1: "#3A2E8C", trim: "#4B3FA8", trimL: "#5C50BE", floor0: "#261B62", floor1: "#1A1249",
  lav: "#9B8DE1", lavL: "#BDB3F2", pink: "#E4538A", hot: "#FF5C8D", rug: "#B0448E", rugL: "#C9559E",
  cellP: "#FB6CA7", cellPr: "#D9488A", cellPn: "#DC4F8F", cellV: "#9276FD", cellVr: "#6D4EC7", cellVn: "#7457E6",
  germ: "#8A4FD6", amber: "#F29A3A", gold: "#FFB547", goldL: "#FFE6A8",
  chipPink: "#E2456B", chipTeal: "#1F8A86", chipViolet: "#5B4BC4", chipNavy: "#1C1A3A", chipOrange: "#E06A2E",
  skin: "#E39A63", skinShade: "#C77B47", blush: "#F07A8A", hair: "#1E1A3E", mouth: "#5A1F35",
  pj: "#8F87EA", pjDark: "#7067D2", pjDot: "#D4CEFB", pjCollar: "#B4ACF4",
  hoodie: "#4A3FB8", hoodieDark: "#372E92", pants: "#2A2560", shoe: "#F3EAE9",
  sky: "#5CC3E0", skyL: "#A8E0F3", desk: "#F4F7FF", deskSide: "#5F7FE0", chair: "#E8467E",
};
export const POP = [0.34, 1.56, 0.64, 1];
const POPIN = [{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.12, easing: "ease-out" }, { property: "scale", from: 0.3, to: 1, at: 0, duration: 0.45, easing: POP }];
const f3 = (v) => +v.toFixed(3);
// mix two #rrggbb colours (t=0 -> a)
export function mixc(a, b, t) {
  const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t).toString(16).padStart(2, "0")).join("");
}
export const shade = (c, k = 0.18) => mixc(c, "#140A30", k);
// rough text width for Kanit bold (Thai combining marks take no width)
export const estW = (s, size) => { s = String(s); const th = /[฀-๿]/.test(s); return s.replace(/[ัิ-ฺ็-๎]/g, "").length * size * (th ? 0.56 : 0.6); };
// static blur on a frame for `d` seconds
export const blurA = (b, d) => [{ property: "blur", from: b, to: b, at: 0, duration: d }];

// smooth closed curve through points (Catmull-Rom -> cubic)
export function smooth(p, pts) {
  const n = pts.length, a = ["M", pts[0][0], pts[0][1]];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    a.push("C", p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  a.push("Z"); return p.raw(a);
}
// irregular round disc
export function blob(p, cx, cy, rx, ry, seed = 1, n = 9, amp = 0.05) {
  const R = rng(seed * 7 + 3), pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + (R() * 2 - 1) * amp; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return smooth(p, pts);
}
const dots = (p, list) => list.map(([x, y, r, ry]) => p.e(x, y, r, ry ?? r)).join(" ");

// ---------------------------------------------------------------- backgrounds
export const Grad = ({ x = 0, y = 0, w = W, h = H, top, bottom, angle = 180 }) =>
  <rect x={x} y={y} width={w} height={h} fill={{ kind: "linear", angle, stops: [{ offset: 0, color: top }, { offset: 1, color: bottom }] }} />;
// radial offsets run to the rect's corner, so the blob must be gone by 0.7 or the square's edges show
export const Glow = ({ cx, cy, r, color = "#FFFFFF", a = 0.35 }) =>
  <rect x={cx - 1.25 * r} y={cy - 1.25 * r} width={2.5 * r} height={2.5 * r} fill={{ kind: "radial", stops: [{ offset: 0, color, opacity: a }, { offset: 0.7, color, opacity: 0 }] }} />;
export function Stars({ n = 60, seed = 5, area = [0, 0, W, H], twinkle = true, dur = 10, color = "#FFFFFF" }) {
  const R = rng(seed), p = pen(0, 0, 1), [x0, y0, w, h] = area, sm = [], big = [];
  for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * h, r = 1.6 + R() * 2.4; (R() < 0.18 ? big : sm).push([x, y, r + 1.4]); }
  const tw = twinkle && dur >= 2.4 ? [{ property: "opacity", keyframes: [{ at: 0, value: 1 }, { at: 0.6, value: 0.3 }, { at: 1.2, value: 1 }], repeat: Math.max(2, Math.floor(dur / 1.2)) }] : [];
  return [P(dots(p, sm), color + "B0"), big.length ? <frame x={0} y={0} width={W} height={H} layout="none" animate={tw}>{P(dots(p, big), color)}</frame> : null];
}
// soft out-of-focus dots that drift up
export function Bokeh({ n = 22, seed = 2, cols = ["#FFFFFF"], a = "22", rmin = 8, rmax = 30, area = [0, 0, W, H], dur = 10, rise = 90, blur = 5 }) {
  const R = rng(seed), p = pen(0, 0, 1), by = cols.map(() => []);
  for (let i = 0; i < n; i++) by[Math.floor(R() * cols.length)].push([area[0] + R() * area[2], area[1] + R() * area[3], rmin + R() * (rmax - rmin)]);
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetY", from: 0, to: -rise, at: 0, duration: dur, easing: "linear" }, ...(blur ? blurA(blur, dur) : [])]}>
    {by.map((l, k) => (l.length ? P(dots(p, l), cols[k] + a) : null))}
  </frame>;
}
export function VioletBG({ top = V.bg1, bottom = V.bg0, dur = 10, seed = 3, bokeh = 22 }) {
  return [Grad({ top, bottom }), Glow({ cx: 260, cy: 520, r: 720, color: V.cellP, a: 0.16 }), Glow({ cx: 860, cy: 1420, r: 820, color: V.cellV, a: 0.2 }),
    bokeh ? Bokeh({ n: bokeh, seed, cols: ["#FFFFFF", V.cellP, V.lavL], dur }) : null];
}
export function VSpace({ dur = 10, seed = 4, n = 150 }) {
  return [Grad({ top: "#110A33", bottom: "#271B64" }), Glow({ cx: 540, cy: 960, r: 950, color: "#5B3FC4", a: 0.22 }),
    ...Stars({ n, seed, dur }), Bokeh({ n: 10, seed, cols: ["#FFFFFF"], a: "14", dur, rmin: 20, rmax: 50 })];
}
// city silhouette with lit windows (draw inside a clipped frame)
export function Skyline({ y, x0 = 0, x1 = W, seed = 7, col = "#231C5C", hmin = 120, hmax = 300, lit = 0.2, wins = ["#FFD58A", "#FFB86B", "#9FD8FF"] }) {
  const R = rng(seed), p = pen(0, 0, 1), b = [], wl = wins.map(() => []);
  let x = x0 - 20;
  while (x < x1) {
    const w = 60 + R() * 90, h = hmin + R() * (hmax - hmin);
    b.push(p.rr(x, y - h, w, h + 6, 2));
    for (let wy = y - h + 18; wy < y - 16; wy += 26) for (let wx = x + 12; wx < x + w - 14; wx += 22) if (R() < lit) wl[Math.floor(R() * wins.length)].push(p.rr(wx, wy, 9, 12, 1));
    x += w + 4 + R() * 8;
  }
  return [P(b.join(" "), col), ...wl.map((l, k) => (l.length ? P(l.join(" "), wins[k]) : null))];
}
// slow sway loop (needs dur >= 8)
const sway = (dur, dx = 7, per = 4) => (dur >= per * 2 ? [{ property: "offsetX", keyframes: [{ at: 0, value: 0, easing: "ease-in-out" }, { at: per / 2, value: dx, easing: "ease-in-out" }, { at: per, value: 0 }], repeat: Math.floor(dur / per) }] : []);
export function Bob({ dur, amp = 6, per = 2.4, children }) {
  const a = dur >= per * 2 ? [{ property: "offsetY", keyframes: [{ at: 0, value: 0, easing: "ease-in-out" }, { at: per / 2, value: -amp, easing: "ease-in-out" }, { at: per, value: 0 }], repeat: Math.floor(dur / per) }] : [];
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={a}>{children}</frame>;
}
// show items[i][1] from items[i][0] until the next item's time (scene-local seconds)
export function Swap({ items, dur }) {
  return items.map(([a, node], i) => <frame x={0} y={0} width={W} height={H} layout="none" at={a} duration={f3((i + 1 < items.length ? items[i + 1][0] : dur) - a)}>{node}</frame>);
}

// ---------------------------------------------------------------- characters
// Round head, centre (x,y), radius 125*s. expr: open | wide | tired | closed | happy | sad | smile
export function VHead({ x, y, s = 1, expr = "open", look = [0, 0], mouth, flip = 1, band }) {
  const p = pen(x, y, s, flip), n = [], w = (v) => v * s;
  n.push(P(p.e(-127, 12, 26, 36), V.skin), P(p.e(127, 12, 26, 36), V.skin), P(p.e(-129, 14, 11, 18), V.skinShade + "AA"), P(p.e(129, 14, 11, 18), V.skinShade + "AA"));
  n.push(P(p.e(0, 0, 125, 127), V.skinShade), P(p.e(-5, -6, 121, 121), V.skin));
  // hair: tufted cap
  const R = rng(13), N = 7, a0 = Math.PI * 1.06, a1 = Math.PI * 1.97, pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r - 6];
  const s0 = pt(a0, 118), hp = ["M", s0[0], s0[1] + 30, "L", s0[0], s0[1]];
  for (let i = 0; i < N; i++) { const c = pt(a0 + ((a1 - a0) * (i + 0.5)) / N, 168 + R() * 18), e = pt(a0 + ((a1 - a0) * (i + 1)) / N, 120); hp.push("Q", c[0], c[1], e[0], e[1]); }
  const e1 = pt(a1, 118);
  hp.push("L", e1[0], e1[1] + 26, "Q", 104, -48, 62, -58, "Q", 40, -40, 18, -64, "Q", -30, -70, -62, -50, "Q", -100, -40, s0[0], s0[1] + 30, "Z");
  n.push(P(p.raw(hp), V.hair), L(p.raw(["M", -70, -112, "Q", -20, -138, 40, -120]), "#39346F", w(9)));
  if (band) n.push(L(p.raw(["M", -124, -50, "Q", 0, -112, 124, -50]), band, w(22)), P(p.e(-118, -40, 14, 22), band));
  // eyes
  const ey = 12, ex = 46, lx = look[0] * 8 * flip, ly = look[1] * 6;
  for (const sx of [-1, 1]) {
    const cx = sx * ex;
    if (expr === "closed") { n.push(L(p.raw(["M", cx - 20, ey, "Q", cx, ey + 13, cx + 20, ey]), V.ink, w(6))); continue; }
    if (expr === "happy") { n.push(L(p.raw(["M", cx - 20, ey + 6, "Q", cx, ey - 14, cx + 20, ey + 6]), V.ink, w(6))); continue; }
    const er = expr === "wide" ? 33 : 27;
    n.push(P(p.e(cx, ey, er, er * 1.08), "#FFFFFF"), P(p.e(cx + lx, ey + ly + 2, er * (expr === "wide" ? 0.42 : 0.55)), V.ink), P(p.e(cx + lx - 5, ey + ly - 5, 4.5), "#FFFFFF"));
    if (expr === "tired") {
      const cy = ey - er * 0.72, ry = er * 0.95;
      n.push(P(p.e(cx, cy, er * 1.3, ry), V.skin));
      n.push(L(p.raw(["M", cx - er, cy + ry * 0.64, "Q", cx, cy + ry * 1.36, cx + er, cy + ry * 0.64]), V.ink, w(5)));
      n.push(L(p.raw(["M", cx - er * 0.8, ey + er + 8, "Q", cx, ey + er + 16, cx + er * 0.8, ey + er + 8]), "#9B5FA8AA", w(5)));
    }
  }
  // brows
  for (const sx of [-1, 1]) {
    const cx = sx * ex;
    const d = expr === "tired" ? ["M", cx - 22, -26, "L", cx + 22, -28]
      : expr === "sad" ? ["M", sx * 22, -44, "L", sx * 66, -30]
      : expr === "wide" ? ["M", cx - 20, -44, "Q", cx, -58, cx + 20, -44]
      : ["M", cx - 20, -34, "Q", cx, -44, cx + 20, -34];
    n.push(L(p.raw(d), V.hair, w(7)));
  }
  n.push(P(p.e(-80, 56, 20, 12), V.blush + "88"), P(p.e(80, 56, 20, 12), V.blush + "88"));
  n.push(L(p.raw(["M", -2, 30, "Q", 9, 42, 0, 47]), V.skinShade, w(5)));
  const m = mouth ?? { open: "flat", wide: "o", tired: "frown", closed: "flat", happy: "open", sad: "frown", smile: "smile" }[expr] ?? "flat";
  if (m === "flat") n.push(L(p.raw(["M", -16, 80, "L", 16, 80]), V.ink, w(6)));
  else if (m === "smile") n.push(L(p.raw(["M", -26, 74, "Q", 0, 98, 26, 74]), V.ink, w(6)));
  else if (m === "frown") n.push(L(p.raw(["M", -18, 86, "Q", 0, 72, 18, 86]), V.ink, w(6)));
  else if (m === "o") n.push(P(p.e(0, 84, 14, 18), V.mouth));
  else n.push(P(p.raw(["M", -26, 72, "Q", 0, 78, 26, 72, "Q", 24, 106, 0, 106, "Q", -24, 106, -26, 72, "Z"]), V.mouth), P(p.e(0, 98, 12, 6), V.blush));
  return n;
}
// Body + head. (x,y) = neck point; head centre is 160*s above it. Waist-up by default (behind a desk,
// bed or table); legs:true adds trousers and shoes (feet at y + 740*s).
// pose: idle | head (hand on forehead) | wave | shrug | desk (forearms on a desk) | hold (hand at chest) | point
// outfit: pajama | hoodie (indigo, Violet) | mint (Night Flat ภูมิ: mint hoodie + red headband); hoodies carry `brand`
export function VHero({ x, y, s = 1, expr = "open", pose = "idle", outfit = "hoodie", legs = false, look = [0, 0], mouth, brand = "Mr.OodDog", flip = 1 }) {
  const p = pen(x, y, s, flip), n = [], hood = outfit !== "pajama", mint = outfit === "mint";
  const body = mint ? "#3CCFB4" : hood ? V.hoodie : V.pj, dark = mint ? "#27A891" : hood ? V.hoodieDark : V.pjDark;
  if (legs) n.push(L(p.raw(["M", -60, 430, "L", -66, 690]), V.pants, 84 * s), L(p.raw(["M", 60, 430, "L", 66, 690]), V.pants, 84 * s), P(p.e(-82, 714, 62, 28), V.shoe), P(p.e(82, 714, 62, 28), V.shoe));
  if (hood) n.push(P(p.rr(-125, -12, 250, 104, 52), dark));
  n.push(P(p.rr(-30, -45, 60, 95, 24), V.skinShade));
  n.push(P(p.rr(-155, 30, 310, 440, 120), dark), P(p.rr(-155, 30, 286, 440, 116), body));
  if (hood) {
    n.push(L(p.raw(["M", -38, 62, "L", -44, 190]), "#ECEAFF", 7 * s), L(p.raw(["M", 38, 62, "L", 44, 190]), "#ECEAFF", 7 * s), P(p.e(-44, 196, 7), "#ECEAFF"), P(p.e(44, 196, 7), "#ECEAFF"));
    n.push(P(p.rr(-100, 300, 200, 110, 34), dark));
    if (brand) n.push(<text x={Math.min(p.X(-110), p.X(110))} y={p.Y(222)} width={220 * s} align="center" typography={TYL(800)} fontWeight={800} fontSize={26 * s} color={mint ? "#0F4F45" : "#DCD8FF"}>{brand}</text>);
  } else {
    n.push(P(p.poly([[-78, 32], [0, 44], [-26, 104]]), V.pjCollar), P(p.poly([[78, 32], [0, 44], [26, 104]]), V.pjCollar));
    n.push(L(p.raw(["M", 0, 70, "L", 0, 460]), dark, 5 * s), P(dots(p, [[0, 140, 7], [0, 230, 7], [0, 320, 7]]), "#ECEAFF"));
    const R = rng(4), dl = [];
    for (let i = 0; i < 26; i++) dl.push([-130 + R() * 250, 110 + R() * 330, 7]);
    n.push(P(dots(p, dl), V.pjDot + "C0"));
  }
  n.push(...VHead({ x: p.X(0), y: p.Y(-160), s, expr, look, mouth, flip, band: mint ? "#EE4B4B" : undefined }));
  const arm = (pts, col, hand, hr = 34) => {
    const a = ["M", pts[0][0], pts[0][1]]; pts.slice(1).forEach((q) => a.push("L", q[0], q[1]));
    const out = [L(p.raw(a), col, 64 * s)];
    pts.slice(1, -1).forEach((q) => out.push(P(p.e(q[0], q[1], 32), col)));
    out.push(P(p.e(hand[0], hand[1], hr), V.skin));
    return out;
  };
  const F = { idle: [[[-140, 90], [-176, 320]], [-178, 352]], shrug: [[[-140, 90], [-232, 250], [-292, 140]], [-300, 118]], desk: [[[-140, 90], [-176, 300], [-84, 380]], [-62, 386]] };
  const N2 = {
    idle: [[[140, 90], [176, 320]], [178, 352]], head: [[[140, 95], [228, -60], [84, -200]], [66, -214], 40], wave: [[[140, 95], [252, -120]], [258, -152], 40],
    shrug: [[[140, 90], [232, 250], [292, 140]], [300, 118]], desk: [[[140, 90], [176, 300], [84, 380]], [62, 386]], hold: [[[140, 95], [218, 232], [124, 192]], [104, 186]],
    point: [[[140, 95], [300, 40]], [322, 30], 36],
  };
  const fa = F[pose] ?? F.idle, na = N2[pose] ?? N2.idle;
  n.push(...arm(fa[0], dark, fa[1]), ...arm(na[0], body, na[1], na[2] ?? 34));
  return n;
}
// lying in bed, head on the pillow (centre x,y), face turned up
export function Sleeper({ x, y, s = 0.55, expr = "open", outfit = "pajama" }) {
  const R = 125 * s * 1.6;
  return <frame x={x - R} y={y - R} width={2 * R} height={2 * R} layout="none" origin="center" animate={[{ property: "rotation", keyframes: [{ at: 0, value: -80 }, { at: 0.05, value: -80 }] }]}>{VHead({ x: R, y: R, s, expr, look: [1, -0.4] })}</frame>;
}

// ---------------------------------------------------------------- sets
// Night bedroom (the Violet Flat hook): window with city + moon, curtains, wall lamp, nightstand with a
// digital clock, bed with pink blanket, round rug. sleeper: expr string, or [[at, expr], ...] to change
// the face; skyMove: {at, dx} slides the stars and moon across the window (time speeding up).
export function Bedroom({ clock = "3:07", dur = 10, seed = 11, sleeper = "open", skyMove = null }) {
  const p = pen(0, 0, 1), wx = 250, wy = -40, ww = 600, wh = 640, n = [];
  n.push(Grad({ top: V.wall0, bottom: V.wall1 }));
  n.push(P(p.rr(wx - 26, wy - 26, ww + 52, wh + 52, 14), V.trim));
  const sky = skyMove ? [{ property: "offsetX", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: skyMove.at, value: 0, easing: "ease-in" }, { at: f3(dur - 0.01), value: skyMove.dx }] }] : [];
  n.push(<frame x={wx} y={wy} width={ww} height={wh} layout="none" clip={true}>
    {Grad({ w: ww, h: wh, top: "#140C3C", bottom: "#3A2C86" })}
    <frame x={0} y={0} width={W} height={H} layout="none" animate={sky}>
      {Stars({ n: 140, seed, area: [-ww, 0, ww * 4, wh * 0.55], dur })}
      {Glow({ cx: ww * 0.74, cy: 150, r: 170, color: "#FFF3C4", a: 0.35 })}
      <rect x={ww * 0.74 - 54} y={96} width={108} height={108} radius={54} fill="#FFF1C7" />
      <rect x={ww * 0.74 - 54 + ww * 1.8} y={96} width={108} height={108} radius={54} fill="#FFF1C7" />
    </frame>
    {Skyline({ y: wh - 30, x0: 0, x1: ww, seed: 7, col: "#221A5A", hmin: 140, hmax: 330, lit: 0.22 })}
    {Skyline({ y: wh + 10, x0: 0, x1: ww, seed: 8, col: "#2E2578", hmin: 90, hmax: 220, lit: 0.3 })}
  </frame>);
  n.push(P(p.rr(wx + ww / 2 - 9, wy, 18, wh, 0), V.trim), P(p.rr(wx, wy + wh * 0.42, ww, 16, 0), V.trim), P(p.rr(wx - 50, wy + wh + 14, ww + 100, 30, 10), V.trimL));
  for (const sx of [-1, 1]) {
    const bx = sx < 0 ? wx - 80 : wx + ww - 60;
    n.push(<frame x={0} y={0} width={W} height={H} layout="none" animate={sway(dur, 6 * sx)}>
      {P(p.rr(bx, -40, 140, wh + 120, 18), "#6A5BC8")}
      {P([0, 1, 2].map((k) => p.rr(bx + 20 + k * 40, -40, 14, wh + 120, 7)).join(" "), "#5546B0")}
      {P([0, 1].map((k) => p.rr(bx + 44 + k * 40, -40, 8, wh + 120, 4)).join(" "), "#7E70D8")}
    </frame>);
  }
  n.push(L(p.raw(["M", 300, 640, "L", 385, 640, "L", 385, 700]), V.trimL, 10), P(p.poly([[360, 700], [410, 700], [452, 790], [318, 790]]), "#A59AF0"), P(p.poly([[318, 790], [452, 790], [446, 778], [324, 778]]), "#8C80E0"), Glow({ cx: 385, cy: 860, r: 260, color: "#FFE6B0", a: 0.14 }));
  n.push(Grad({ x: 0, y: 1390, w: W, h: 530, top: V.floor0, bottom: V.floor1 }), P(p.rr(0, 1384, W, 10, 0), "#2F2478"));
  n.push(P(p.rr(-10, 1060, 290, 30, 8), "#4A3EA6"), P(p.rr(0, 1088, 270, 302, 6), "#33287F"), L(p.raw(["M", 10, 1230, "L", 260, 1230]), "#2A2070", 5), P(p.e(135, 1160, 9), V.trimL), P(p.e(135, 1300, 9), V.trimL));
  n.push(P(p.rr(20, 1018, 70, 22, 4), "#E9C8A0"), P(p.rr(26, 996, 60, 22, 4), "#4C7BD8"));
  n.push(Glow({ cx: 175, cy: 1010, r: 150, color: "#FF3B5C", a: 0.18 }), P(p.rr(100, 960, 160, 96, 12), "#1A1538"));
  n.push(<text x={100} y={968} width={160} align="center" typography={TYL(800)} fontWeight={800} fontSize={58} color="#FF4D6A" letterSpacing={4}>{clock}</text>);
  n.push(P(p.rr(290, 760, 60, 640, 26), "#5A51BD"), P(p.rr(330, 1200, 800, 130, 20), "#4F47AD"), P(p.rr(370, 1320, 40, 70, 8), "#3E3796"));
  n.push(P(p.rr(330, 1120, 800, 90, 30), "#CFC8F5"), P(p.rr(330, 1172, 800, 38, 18), "#B3AAEB"));
  n.push(P(p.rr(350, 1044, 210, 92, 44), "#D9D3FA"), P(p.rr(350, 1036, 206, 88, 44), "#F1EEFF"));
  if (sleeper) {
    const faces = typeof sleeper === "string" ? [[0, sleeper]] : sleeper;
    n.push(P(p.rr(520, 1000, 120, 120, 50), V.pj));
    n.push(...Swap({ items: faces.map(([a, e]) => [a, Sleeper({ x: 452, y: 1018, s: 0.56, expr: e })]), dur }));
  }
  n.push(P(p.rr(580, 1000, 600, 175, 42), "#C93A7A"), P(p.rr(580, 992, 600, 150, 42), "#E0468A"), P(p.rr(580, 992, 50, 176, 22), "#F3D9A8"));
  if (sleeper) n.push(L(p.raw(["M", 640, 1012, "L", 760, 996]), V.pj, 46), P(p.e(784, 994, 26), V.skin));
  n.push(P(p.e(560, 1640, 480, 78), V.rug), P(p.e(560, 1640, 370, 54), V.rugL), P(p.e(505, 1622, 46, 17), "#F7A6C8"), P(p.e(600, 1630, 46, 17), "#F7A6C8"));
  n.push(Bokeh({ n: 16, seed: seed + 1, cols: ["#FFFFFF"], a: "40", rmin: 3, rmax: 6, area: [0, 600, W, 1000], dur, blur: 0, rise: 60 }));
  return n;
}
// Daytime room (sky blue): window, sticky-note board, shelf, floor. Draw Chair, the character, then Desk.
export function Office({ seed = 12, night = false }) {
  const p = pen(0, 0, 1), R = rng(seed), notes = [[], [], []], nc = ["#FF9FB5", "#FFE08A", "#FFB3C7"];
  for (let k = 0; k < 6; k++) notes[Math.floor(R() * 3)].push(p.rr(668 + (k % 3) * 112, 214 + Math.floor(k / 3) * 120, 86, 92, 6));
  return [
    Grad({ top: "#53BDE0", bottom: "#8ED6EC" }),
    P(p.rr(50, 150, 520, 640, 12), "#E9F8FD"),
    <frame x={72} y={172} width={476} height={596} layout="none" clip={true}>
      {Grad({ w: 476, h: 596, top: "#9FDCF2", bottom: "#D7F2FA" })}
      <rect x={300} y={60} width={110} height={110} radius={55} fill="#FFF3B0" />
      {Skyline({ y: 610, x0: 0, x1: 476, seed: 3, col: "#86CFE6", hmin: 120, hmax: 300, lit: 0 })}
    </frame>,
    P(p.rr(305, 172, 10, 596, 0) + " " + p.rr(72, 450, 476, 10, 0), "#E9F8FD"),
    P(p.rr(640, 190, 380, 270, 14), "#F3D7B5"), ...notes.map((l, k) => (l.length ? P(l.join(" "), nc[k]) : null)),
    P(p.rr(640, 600, 380, 16, 4), "#3B6FB6"),
    P([0, 2].map((k) => p.rr(670 + k * 52, 470, 40, 130, 6)).join(" "), V.pink), P([1, 4].map((k) => p.rr(670 + k * 52, 490, 40, 110, 6)).join(" "), "#4E61B6"), P(p.rr(670 + 3 * 52, 480, 40, 120, 6), "#3B9BD6"),
    P(p.rr(930, 520, 70, 80, 14), "#E2678A"), P(p.e(965, 500, 40, 34), "#3FA37A"),
    Grad({ x: 0, y: 1470, w: W, h: 450, top: "#4E61B6", bottom: "#3A4A99" }),
  ];
}
export function Chair({ x = 540, y = 1000, s = 1, col = V.chair }) {
  const p = pen(x, y, s);
  return [P(p.rr(-185, -250, 370, 460, 70), shade(col, 0.2)), P(p.rr(-185, -250, 345, 440, 66), col)];
}
export function Desk({ y = 1330, x0 = 30, x1 = 1050, monitor = true, mx = 840 }) {
  const p = pen(0, 0, 1), n = [];
  if (monitor) n.push(P(p.rr(mx - 20, y - 70, 40, 72, 6), "#2E3A80"), P(p.rr(mx - 160, y - 300, 320, 236, 16), "#2E3A80"), P(p.rr(mx - 142, y - 284, 284, 200, 8), "#7FD8F5"),
    P([0, 1, 2, 3].map((k) => p.rr(mx - 100 + k * 50, y - 120 - (k * 23 + 20), 32, k * 23 + 20, 3)).join(" "), "#3B6FB6"));
  n.push(P(p.rr(x0, y + 34, x1 - x0, 560, 0), V.deskSide), P(p.rr(x0, y + 34, x1 - x0, 20, 0), shade(V.deskSide, 0.25)));
  n.push(L(p.raw(["M", x0 + 40, y + 200, "L", x1 - 40, y + 200]), shade(V.deskSide, 0.2), 5), P(p.rr(W / 2 - 50, y + 120, 100, 14, 7), "#E9F8FD"));
  n.push(P(p.rr(x0 - 10, y, x1 - x0 + 20, 40, 12), V.desk));
  return n;
}

// ---------------------------------------------------------------- micro world
const CK = { p: [V.cellP, V.cellPr, V.cellPn], v: [V.cellV, V.cellVr, V.cellVn] };
function cellLayers(p, c) {
  const { cx, cy, r, k, seed } = c, R = rng(seed * 31 + 7), [base, rim, nucc] = CK[k];
  const nx = cx + (R() - 0.5) * r * 0.3, ny = cy + (R() - 0.5) * r * 0.3, rn = r * (0.28 + R() * 0.06), dl = [];
  for (let i = 0; i < 6; i++) { const a = R() * 6.283, d = (0.5 + R() * 0.3) * r; dl.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.055]); }
  [[-0.32, -0.15], [0.26, -0.22], [0.02, 0.3]].forEach(([a, b]) => dl.push([nx + a * rn, ny + b * rn, rn * 0.17]));
  return {
    sh: blob(p, cx + r * 0.08, cy + r * 0.12, r * 1.02, r, seed), rim: blob(p, cx, cy, r, r * 0.97, seed), body: blob(p, cx - r * 0.05, cy - r * 0.06, r * 0.9, r * 0.87, seed),
    hl: p.e(cx - r * 0.18, cy - r * 0.42, r * 0.4, r * 0.18), nuc: p.e(nx, ny, rn, rn * 0.93), dots: dots(p, dl), k,
  };
}
const cellNodes = (ls) => {
  const out = [P(ls.map((l) => l.sh).join(" "), "#12083A80")];
  for (const k of ["p", "v"]) { const g = ls.filter((l) => l.k === k); if (g.length) out.push(P(g.map((l) => l.rim).join(" "), CK[k][1]), P(g.map((l) => l.body).join(" "), CK[k][0]), P(g.map((l) => l.nuc).join(" "), CK[k][2])); }
  out.push(P(ls.map((l) => l.hl).join(" "), "#FFFFFF16"), P(ls.map((l) => l.dots).join(" "), "#FFFFFFD8"));
  return out;
};
// Honeycomb of pink + lavender cells. mix = share of pink. spread:{at, dur, k} pushes the cells apart
// (each cell moves k x its distance from the centre). blur/dim make an out-of-focus back layer.
export function CellField({ seed = 9, r = 95, gap = 1.12, x0 = -40, y0 = -40, cols = 7, rows = 13, mix = 0.55, spread = null, dur = 10, blur = 0, dim = 0, cx0 = W / 2, cy0 = H / 2 }) {
  const R = rng(seed), p = pen(0, 0, 1), dx = 2 * r * gap, dy = dx * 0.87, cells = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
    cells.push({ cx: x0 + i * dx + (j % 2 ? dx / 2 : 0) + (R() - 0.5) * 18, cy: y0 + j * dy + (R() - 0.5) * 18, r: r * (0.9 + R() * 0.14), k: R() < mix ? "p" : "v", seed: i * 31 + j * 7 + seed });
  const ls = cells.map((c) => cellLayers(p, c));
  const kids = !spread ? cellNodes(ls) : cells.map((c, i) => <frame x={0} y={0} width={W} height={H} layout="none"
    animate={[{ property: "offsetX", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: spread.at, value: 0, easing: "ease-in-out" }, { at: f3(spread.at + spread.dur), value: f3((c.cx - cx0) * spread.k) }] },
      { property: "offsetY", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: spread.at, value: 0, easing: "ease-in-out" }, { at: f3(spread.at + spread.dur), value: f3((c.cy - cy0) * spread.k) }] }]}>{cellNodes([ls[i]])}</frame>);
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={blur ? blurA(blur, dur) : []}>
    {kids}{dim ? <rect x={0} y={0} width={W} height={H} fill={V.bg0 + Math.round(dim * 255).toString(16).padStart(2, "0")} /> : null}
  </frame>;
}
// the deep-violet micro world: blurred big cells behind, bokeh in front of them
export function MicroBG({ dur = 10, seed = 21 }) {
  return [Grad({ top: "#2A1660", bottom: "#1B0E45" }), CellField({ seed, r: 150, gap: 1.25, cols: 5, rows: 9, x0: -120, y0: -100, blur: 16, dim: 0.55, dur }),
    Bokeh({ n: 18, seed, cols: ["#FFFFFF", V.cellP], a: "1C", rmin: 12, rmax: 40, dur })];
}
// spiky germ / protein clump
export function Germ({ cx, cy, r = 30, col = V.germ, seed = 1, spikes = 9 }) {
  const p = pen(0, 0, 1), pts = [];
  for (let k = 0; k < spikes * 2; k++) { const a = (k * Math.PI) / spikes + seed, rr = r * (k % 2 ? 0.66 : 1); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return [P(p.poly(pts), col), P(p.e(cx, cy, r * 0.55), shade(col, 0.22)), P(p.e(cx - r * 0.16, cy - r * 0.2, r * 0.15), "#FFFFFF60")];
}
export function Plaque({ cx, cy, n = 14, seed = 3, spread = 90 }) {
  const R = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push(...Germ({ cx: cx + (R() - 0.5) * spread * 2, cy: cy + (R() - 0.5) * spread * 1.6, r: 14 + R() * 14, col: R() < 0.6 ? V.amber : V.germ, seed: i, spikes: 8 }));
  return out;
}
// white wavy fluid streaks drifting right
export function FluidStreaks({ n = 22, seed = 4, dur = 10, area = [0, 0, W, H], dx = 180 }) {
  const R = rng(seed), p = pen(0, 0, 1), d = [];
  for (let i = 0; i < n; i++) { const x = area[0] + R() * area[2], y = area[1] + R() * area[3]; d.push(p.raw(["M", x, y, "C", x + 30, y - 18, x + 60, y + 18, x + 95, y])); }
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetX", from: 0, to: dx, at: 0, duration: dur, easing: "linear" }]}>{L(d.join(" "), "#E9F4FFB8", 6)}</frame>;
}
// side-view brain at (cx,cy), ~600*s wide. style: pink | glow (dark with pulsing gold channels)
export function Brain({ cx, cy, s = 1, style = "pink", dur = 10, seed = 2 }) {
  const p = pen(cx, cy, s), n = [], glow = style === "glow";
  const base = glow ? "#3A2A72" : "#F08AA2", dark = glow ? "#2A1D5A" : "#C95D82";
  const pts = (k) => { const o = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, rr = 1 + 0.045 * Math.sin(a * 9 + seed) + 0.03 * Math.sin(a * 17); o.push([Math.cos(a) * 300 * rr * k, Math.sin(a) * 215 * rr * k * (Math.sin(a) < 0 ? 1.08 : 0.92) - 30]); } return o; };
  n.push(P(p.rr(40, 110, 66, 190, 30), dark), P(p.e(150, 150, 114, 72), dark), P(p.e(146, 144, 104, 62), base));
  n.push(L([0, 1, 2, 3].map((k) => p.raw(["M", 70, 118 + k * 22, "Q", 150, 108 + k * 26, 236, 128 + k * 18])).join(" "), dark, 6 * s));
  n.push(P(smooth(p, pts(1)), dark), P(smooth(p, pts(0.95)), base));
  // folds: wavy broken contours of the outline at shrinking scales (+ a few cross links)
  const R = rng(seed), g = [];
  for (const k of [0.8, 0.62, 0.44, 0.27]) {
    const o = pts(k), m = o.length; let i = Math.floor(R() * m), done = 0;
    while (done < m) {
      const len = 3 + Math.floor(R() * 4), seg = ["M", o[i % m][0], o[i % m][1]];
      for (let j = 1; j <= len; j++) {
        const a = o[(i + j - 1) % m], b = o[(i + j) % m], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, w = (R() - 0.5) * 34;
        seg.push("Q", mx - (dy / dl) * w, my + (dx / dl) * w, b[0], b[1]);
      }
      g.push(p.raw(seg));
      if (R() < 0.45) { const a = o[(i + len) % m], c = [a[0] * 0.8, (a[1] + 30) * 0.8 - 30]; g.push(p.raw(["M", a[0], a[1], "Q", (a[0] + c[0]) / 2 + (R() - 0.5) * 20, (a[1] + c[1]) / 2, c[0], c[1]])); }
      const gap = 1 + Math.floor(R() * 2); i += len + gap; done += len + gap;
    }
  }
  g.push(p.raw(["M", -150, 40, "Q", -40, 10, 40, 60, "Q", 90, 80, 140, 40]));
  if (!glow) n.push(L(g.join(" "), dark, 10 * s));
  else {
    const pulse = dur >= 3.2 ? [{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "ease-in-out" }, { at: 0.8, value: 0.55, easing: "ease-in-out" }, { at: 1.6, value: 1 }], repeat: Math.floor(dur / 1.6) }] : [];
    n.push(L(g.join(" "), "#FF9A3A40", 26 * s), <frame x={0} y={0} width={W} height={H} layout="none" animate={pulse}>{L(g.join(" "), V.gold + "C0", 12 * s)}{L(g.join(" "), V.goldL, 4 * s)}</frame>);
  }
  return n;
}

// ---------------------------------------------------------------- UI
// small chip, white bold text, optional leader line to `to` = [x, y]. (x, y) = chip top-left.
export function Tag({ x, y, text, at, dur, bg = V.chipPink, size = 40, to, w, color = "#FFFFFF", still = false }) {
  const h = Math.round(size * 1.6), ww = w ?? Math.round(estW(text, size) + size * 1.0), p = pen(0, 0, 1);
  let lead = null;
  if (to) {
    const [tx, ty] = to; let ax = Math.max(x + 16, Math.min(x + ww - 16, tx)), ay = ty >= y + h ? y + h : ty <= y ? y : y + h / 2;
    if (ty > y && ty < y + h) ax = tx < x ? x : x + ww;
    lead = [<path d={p.raw(["M", ax, ay, "L", tx, ty])} morphTo={p.raw(["M", ax, ay, "L", ax, ay])} x={0} y={0} width={W} height={H} stroke={{ width: 4, color: "#FFFFFFE6", cap: "round" }}
      animate={still ? [] : [{ property: "morphProgress", from: 1, to: 0, at: 0.1, duration: 0.35, easing: "ease-out" }]} />,
      <frame x={tx - 10} y={ty - 10} width={20} height={20} layout="none" origin="center" animate={still ? [] : [{ property: "scale", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: 0.4, value: 0, easing: POP }, { at: 0.7, value: 1 }] }]}><rect x={0} y={0} width={20} height={20} radius={10} fill="#FFFFFF" /></frame>];
  }
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    {lead}
    <frame x={x} y={y} width={ww} height={h + 8} layout="none" origin="center" animate={still ? [] : POPIN}>
      <rect x={0} y={0} width={ww} height={h} radius={8} fill={bg} shadow={{ x: 0, y: 6, blur: 0, color: "#0A052A40" }} />
      <text x={0} y={(h - size * 1.45) / 2} width={ww} align="center" typography={TA(text, 800)} fontWeight={800} fontSize={size} color={color}>{text}</text>
    </frame>
  </frame>;
}
// dark box with a big white number (and an optional smaller unit), centred at (cx, cy)
export function NumBox({ cx, cy, text, unit, at, dur, size = 150, bg = V.ink, color = "#FFFFFF", values, step = 0.1, still = false }) {
  const vals = values ?? [text], tw = Math.max(...vals.map((v) => estW(v, size))), us = size * 0.4, uw = unit ? estW(unit, us) + size * 0.18 : 0;
  const bw = Math.round(tw + uw + size * 0.7), bh = Math.round(size * 1.3), tx = size * 0.35, ty = (bh - size * 1.45) / 2;
  const num = (v) => <text x={tx} y={ty} width={tw + 8} align={unit ? "right" : "center"} typography={TA(v, 900)} fontWeight={900} fontSize={size} color={color}>{v}</text>;
  return <frame x={cx - bw / 2} y={cy - bh / 2} width={bw} height={bh} at={at} duration={dur} layout="none" origin="center" animate={still ? [] : POPIN}>
    <rect x={0} y={0} width={bw} height={bh} radius={14} fill={bg + "E6"} />
    {vals.length === 1 || still ? num(vals[vals.length - 1]) : vals.map((v, i) => <frame x={0} y={0} width={bw} height={bh} layout="none" at={f3(i * step)} duration={f3(i === vals.length - 1 ? Math.max(0.1, dur - i * step) : step)}>{num(v)}</frame>)}
    {unit ? <text x={tx + tw + size * 0.18} y={ty + size * 0.52} width={uw + 20} typography={TA(unit, 800)} fontWeight={800} fontSize={us} color={color}>{unit}</text> : null}
  </frame>;
}
// white measurement bracket |---.---| from x0 to x1 at y
export function Bracket({ x0, x1, y, at, dur, h = 70 }) {
  const p = pen(0, 0, 1);
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.2 }]}>
    {L(p.raw(["M", x0, y - h / 2, "L", x0, y + h / 2, "M", x1, y - h / 2, "L", x1, y + h / 2, "M", x0, y, "L", x1, y]), "#FFFFFFEE", 5)}
    {P(p.e((x0 + x1) / 2, y, 7), "#FFFFFF")}
  </frame>;
}
// big headline, words pop in one by one (Thai: pass words already split). hi = indexes in pink.
export function Title({ words, at = 0, dur, y = 200, size = 96, hi = [], hiCol = V.hot, step = 0.22, x = 50, w = 980, justify = "center", still = false }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none">
    <row x={x} y={y} width={w} wrap={true} justify={justify} gap={Math.round(size * 0.22)} rowGap={0}>
      {words.map((t, i) => <text typography={TA(t, 900)} fontWeight={900} fontSize={size} color={hi.includes(i) ? hiCol : "#FFFFFF"} lineHeight={1.2} shadow={{ x: 0, y: 6, blur: 0, color: "#140A3A66" }}
        animate={still ? [] : [{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(i * step + 0.01), value: 0, easing: "ease-out" }, { at: f3(i * step + 0.13), value: 1 }] },
          { property: "offsetY", keyframes: [{ at: 0, value: 28, easing: "hold" }, { at: f3(i * step + 0.01), value: 28, easing: POP }, { at: f3(i * step + 0.4), value: 0 }] }]}>{t}</text>)}
    </row>
  </frame>;
}
// closing card: big title, pink underline, small grey line with highlighted words: sub = [[text, hi], ...]
export function EndCard({ title = "ถ้า...?", sub = [], at, dur, y = 520, size = 170 }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.4 }]}>
    <text x={40} y={y} width={1000} align="center" typography={TA(title, 900)} fontWeight={900} fontSize={size} color="#FFFFFF" lineHeight={1.2}>{title}</text>
    <rect x={W / 2 - 70} y={y + size * 1.3} width={140} height={12} radius={6} fill={V.hot} />
    <row x={60} y={y + size * 1.3 + 40} width={960} justify="center" gap={12}>
      {sub.map(([t, h]) => <text typography={TA(t, 800)} fontWeight={800} fontSize={46} color={h ? V.hot : "#B9B3D9"}>{t}</text>)}
    </row>
  </frame>;
}
// circular inset ("x-ray lens"). Children use lens-local coords: centre = (r, r).
export function Lens({ cx, cy, r, at = 0, dur, ring = "#FFFFFF", bg = "#2A1C5C", children }) {
  return <frame x={cx - r} y={cy - r} width={2 * r} height={2 * r} at={at} duration={dur} layout="none" origin="center" animate={POPIN}>
    <rect x={0} y={0} width={2 * r} height={2 * r} radius={r} fill={bg} shadow={{ x: 0, y: 14, blur: 0, color: "#0A052A55" }} />
    <frame x={0} y={0} width={2 * r} height={2 * r} radius={r} clip={true} layout="none">{children}</frame>
    <rect x={0} y={0} width={2 * r} height={2 * r} radius={r} fill="#00000000" strokeColor={ring} strokeWidth={Math.max(6, Math.round(r * 0.05))} />
  </frame>;
}
export function Calendar({ x, y, s = 1, top, big, small, topCol = "#E2385A" }) {
  const p = pen(x, y, s);
  return [P(p.rr(-110, -120, 220, 250, 18), "#FFFFFF"), P(p.rr(-110, -120, 220, 64, 18) + " " + p.rr(-110, -80, 220, 24, 0), topCol),
    <text x={p.X(-110)} y={p.Y(-118)} width={220 * s} align="center" typography={TA(top, 800)} fontWeight={800} fontSize={34 * s} color="#FFFFFF">{top}</text>,
    <text x={p.X(-110)} y={p.Y(-60)} width={220 * s} align="center" typography={TA(big, 900)} fontWeight={900} fontSize={120 * s} color={V.ink}>{big}</text>,
    small ? <text x={p.X(-110)} y={p.Y(78)} width={220 * s} align="center" typography={TA(small, 800)} fontWeight={800} fontSize={28 * s} color={topCol}>{small}</text> : null];
}

// ---------------------------------------------------------------- scenes
// One scene; the camera always moves (push + optional pan). Works for both styles. enter:
//   dissolve (default, 0.3 s) | whip (slides in from the right + speed lines, 0.35 s) | zoom (scales down into place) |
//   portal (grows out of a circle at portal={cx, cy, r, hold, bg}: pops in, holds `hold` s, then fills the screen;
//     bg fills the circle around the 9:16 picture while it is small - use the new scene's darkest colour) |
//   dive (link={from, f:[x,y], S=12, dur=1.2, bg, halo, fly}: the camera dives into point f of `from` - a still
//     copy of the previous scene - and comes out in this scene) |
//   pullback (link={from, f, S, dur, ...}: starts inside `from`, which shrinks into point f of this scene) |
//   wipe (link={dur=0.7, cols}: diagonal colour bands sweep over the cut) | punch (white/colour flash + 1.3 -> 1 zoom,
//     link={color}) | cut
// `fly` adds Flyby particles to dive/pullback: {kind: "cloud"|"dot"|"cell", cols, n}.
// The frame starts `pre` seconds before t0 so the entrance is complete at t0. Times inside are
// scene-local: use Lv(t0, enter, portalOrLink) to convert voice seconds.
const PR = 1106;
export const prePortal = (hold = 0.5) => 0.35 + hold + 0.65;
export const vpre = (enter = "dissolve", o) => (enter === "portal" ? prePortal(o?.hold ?? 0.5) : enter === "cut" ? 0 : enter === "whip" ? 0.35
  : enter === "dive" || enter === "pullback" ? (o?.dur ?? 1.2) : enter === "wipe" ? (o?.dur ?? 0.7) / 2 : enter === "punch" ? 0.1 : 0.3);
export const Lv = (t0, enter, o, T = (g) => g) => (g) => f3(T(g) - (t0 - vpre(enter, o)));
const showFrom = (t) => [{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(t), value: 1 }] }];
export function VScene({ t0, t1, first = false, enter = "dissolve", portal, link, push = 0.06, pan = [0, 0], children }) {
  const pre = first ? 0 : vpre(enter, enter === "portal" ? portal : link), at = f3(t0 - pre), d = f3(t1 - at);
  const cam = [{ property: "scale", from: 1, to: 1 + push, at: 0, duration: d, easing: "linear" }];
  if (pan[0]) cam.push({ property: "offsetX", from: 0, to: pan[0], at: 0, duration: d, easing: "ease-in-out" });
  if (pan[1]) cam.push({ property: "offsetY", from: 0, to: pan[1], at: 0, duration: d, easing: "ease-in-out" });
  const body = <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={cam}>{children}</frame>;
  if (!first && (enter === "dive" || enter === "pullback")) {
    const dv = enter === "dive", lk = link, mk = (x, y) => <frame x={x} y={y} width={W} height={H} layout="none" origin="center" animate={cam}>{children}</frame>;
    return <frame at={at} duration={d} x={0} y={0} width={W} height={H} layout="none">
      {ZoomLink({ outer: dv ? lk.from : mk(0, 0), inner: dv ? mk : lk.from, f: lk.f, S: lk.S ?? 12, dur: pre, dir: dv ? "in" : "out", bg: lk.bg, halo: lk.halo })}
      {lk.fly ? Flyby({ ...lk.fly, at: 0, dur: pre, out: !dv }) : null}
      <frame x={0} y={0} width={W} height={H} layout="none" animate={showFrom(pre)}>{body}</frame>
    </frame>;
  }
  if (!first && enter === "wipe") return <frame at={at} duration={d} x={0} y={0} width={W} height={H} layout="none">
    <frame x={0} y={0} width={W} height={H} layout="none" animate={showFrom(pre)}>{body}</frame>
    {ColorWipe({ at: 0, dur: 2 * pre, cols: link?.cols })}
  </frame>;
  if (!first && enter === "punch") return <frame at={at} duration={d} x={0} y={0} width={W} height={H} layout="none">
    <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={[...showFrom(pre), { property: "scale", keyframes: [{ at: 0, value: 1.3, easing: "hold" }, { at: pre, value: 1.3, easing: "ease-out" }, { at: f3(pre + 0.45), value: 1 }] }]}>{body}</frame>
    {Flash({ at: 0, dur: 0.5, color: link?.color ?? "#FFFFFF" })}
  </frame>;
  if (enter === "portal" && !first) {
    const { cx, cy, r } = portal, hold = portal.hold ?? 0.5, k = r / PR, z0 = 0.35 + hold, z1 = z0 + 0.65;
    const kf = (v0, v1) => [{ at: 0, value: v0, easing: "hold" }, { at: z0, value: v0, easing: "ease-in-out" }, { at: z1, value: v1 }];
    return <frame at={at} duration={d} x={W / 2 - PR} y={H / 2 - PR} width={2 * PR} height={2 * PR} radius={PR} clip={true} layout="none" origin="center"
      animate={[{ property: "scale", keyframes: [{ at: 0, value: 0.01, easing: POP }, { at: 0.35, value: k, easing: "hold" }, { at: z0, value: k, easing: "ease-in-out" }, { at: z1, value: 1 }] },
        { property: "offsetX", keyframes: kf(cx - W / 2, 0) }, { property: "offsetY", keyframes: kf(cy - H / 2, 0) }]}>
      <rect x={0} y={0} width={2 * PR} height={2 * PR} fill={portal.bg ?? V.bg0} />
      <frame x={PR - W / 2} y={PR - H / 2} width={W} height={H} layout="none" origin="center" animate={cam}>{children}</frame>
      <rect x={0} y={0} width={2 * PR} height={2 * PR} radius={PR} fill="#00000000" strokeColor="#FFFFFF" strokeWidth={Math.round(16 / k)}
        animate={[{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "hold" }, { at: z0, value: 1, easing: "ease-in" }, { at: f3(z0 + 0.3), value: 0 }] }]} />
    </frame>;
  }
  const ent = first || enter === "cut" ? [] : enter === "whip" ? [{ property: "offsetX", from: W, to: 0, at: 0, duration: 0.35, easing: "ease-out" }]
    : enter === "zoom" ? [{ property: "scale", from: 1.35, to: 1, at: 0, duration: 0.4, easing: "ease-out" }, { property: "opacity", from: 0, to: 1, at: 0, duration: 0.25 }]
    : [{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.3, easing: "ease-out" }];
  return <frame at={at} duration={d} x={0} y={0} width={W} height={H} layout="none">
    <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={ent} motionBlur={enter === "whip"}>{body}</frame>
    {enter === "whip" && !first ? SpeedLines({ at: 0, dur: 0.6, cols: ["#FFFFFF", "#FF5C8D", "#FFD34D"] }) : null}
  </frame>;
}
