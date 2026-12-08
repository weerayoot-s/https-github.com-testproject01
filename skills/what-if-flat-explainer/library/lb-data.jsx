// lb-data.jsx - infographic and UI pieces: charts, gauges, arrows, marks, bubbles. lb-kit standard props.
// Charts animate their own build from `at` (bars rise, needle swings, bar fills).
import { Put, arcPts, polyl, mixc, shade, f3, W, H } from "./lb-kit.jsx";

const clipRise = (k, p, x, y, w, h, col, at, d = 0.5) => {
  const X = f3(Math.min(p.X(x), p.X(x + w))), Y = f3(p.Y(y)), Wd = f3(w * k.s), Hd = f3(h * k.s);
  return <frame x={X} y={Y} width={Wd} height={Hd} clip={true} layout="none">
    <rect x={0} y={0} width={Wd} height={Hd} radius={f3(8 * k.s)} fill={k.c(col)}
      animate={[{ property: "offsetY", keyframes: [{ at: 0, value: Hd, easing: "hold" }, { at: f3(at + 0.001), value: Hd, easing: "ease-out" }, { at: f3(at + 0.001 + d), value: 0 }] }]} /></frame>;
};
// bar chart: values 0..1, cols, labels
export const BarChart = (o) => Put(o, (p, k) => {
  const { values = [0.35, 0.6, 0.9], cols = ["#5BC0F2", "#FFC93C", "#FF6B9A", "#3CD07A"], labels = [], at = 0 } = o, n = values.length, bw = Math.min(80, 300 / n), gap = (340 - bw * n) / (n + 1);
  return [k.Ln(p.raw(["M", -180, 130, "L", 180, 130]), "#FFFFFF", 6),
    ...values.map((v, i) => clipRise(k, p, -170 + gap + i * (bw + gap), 124 - 250 * v, bw, 250 * v, cols[i % cols.length], at + 0.15 * i)),
    ...labels.map((t, i) => k.Tx(t, -170 + gap + i * (bw + gap) + bw / 2, 172, 30, "#FFFFFF", { w: bw + gap }))];
});
// pie chart: pct 0..1 slice, col, rest
export const PieChart = (o) => Put(o, (p, k) => {
  const { pct = 0.3, col = "#FF6B9A", rest = "#5B6EAE", label = "" } = o;
  return [k.B(p.e(0, 0, 130), rest), k.F(polyl(p, [[0, 0], ...arcPts(0, 0, 130, 130, 0, -90, -90 + 360 * pct, 40)], true), col), k.Ln(p.e(0, 0, 130), "#FFFFFF", 5),
    label ? k.Tx(label, 0, 0, 56, "#FFFFFF", { w: 240, weight: 900 }) : null];
});
// line chart: pts = values 0..1, col
export const LineChart = (o) => Put(o, (p, k) => {
  const { pts = [0.2, 0.35, 0.3, 0.6, 0.9], col = "#FFC93C" } = o, xy = pts.map((v, i) => [-160 + (i * 320) / (pts.length - 1), 120 - 240 * v]);
  return [k.Ln(p.raw(["M", -170, -140, "L", -170, 130, "L", 180, 130]), "#FFFFFF", 6), k.F(polyl(p, [[xy[0][0], 130], ...xy, [xy[xy.length - 1][0], 130]], true), col + "40"),
    k.Ln(polyl(p, xy), col, 10), k.F(xy.map(([x, y]) => p.e(x, y, 12)).join(" "), "#FFFFFF")];
});
// gauge: v 0..1, the needle swings to it at `at`
export const Gauge = (o) => Put(o, (p, k) => {
  const { v = 0.8, at = 0 } = o, seg = [["#3CD07A", 180, 240], ["#FFC93C", 240, 300], ["#FF4D4D", 300, 360]];
  const to = f3(-90 + 180 * v), an = [{ property: "rotation", keyframes: [{ at: 0, value: -90, easing: "hold" }, { at: f3(at + 0.001), value: -90, easing: [0.34, 1.3, 0.64, 1] }, { at: f3(at + 0.9), value: to }] }];
  return [...seg.map(([c, a0, a1]) => k.Ln(polyl(p, arcPts(0, 40, 140, 140, 0, a0 + 2, a1 - 2, 16)), c, 34)),
    <frame x={0} y={f3(40 * k.s)} width={W} height={H} layout="none" origin="center" animate={an}>
      {k.Ln(pen0(k).raw(["M", 0, 0, "L", 0, -118]), "#FFFFFF", 12)}</frame>, k.F(p.e(0, 40, 22), "#FFFFFF")];
});
const pen0 = (k) => ({ raw: (arr) => { let i = 0; return arr.map((t) => (typeof t === "string" ? t : (i++ % 2 === 0 ? f3(W / 2 + t * k.s) : f3(H / 2 + t * k.s)))).join(" "); } });
// progress bar: v 0..1, w, col, label; fills at `at`
export const Progress = (o) => Put(o, (p, k) => {
  const { v = 0.6, w = 340, col = "#3CD07A", label = "", at = 0 } = o, fw = w * v, X = f3(p.X(-w / 2)), Y = f3(p.Y(-22)), Wd = f3(fw * k.s), Hd = f3(44 * k.s);
  return [label ? k.Tx(label, 0, -60, 40, "#FFFFFF", { w }) : null, k.B(p.rr(-w / 2, -22, w, 44, 22), "#2B2F45"),
    <frame x={X} y={Y} width={Wd} height={Hd} clip={true} radius={f3(22 * k.s)} layout="none">
      <rect x={0} y={0} width={Wd} height={Hd} radius={f3(22 * k.s)} fill={k.c(col)}
        animate={[{ property: "offsetX", keyframes: [{ at: 0, value: -Wd, easing: "hold" }, { at: f3(at + 0.001), value: -Wd, easing: "ease-out" }, { at: f3(at + 0.8), value: 0 }] }]} /></frame>];
});
// arrow pointing right (use rot): len, curve (bend up), col, w
export const Arrow = (o) => Put(o, (p, k) => {
  const { len = 260, curve = 0, col = "#FFD34D", w = 26 } = o, A = [-len / 2, 0], B = [len / 2, 0], Cc = [0, -curve * 2];
  const ang = Math.atan2(B[1] - Cc[1], B[0] - Cc[0]), hl = w * 2.4, rot = (dx, dy) => [B[0] + dx * Math.cos(ang) - dy * Math.sin(ang), B[1] + dx * Math.sin(ang) + dy * Math.cos(ang)];
  return [k.Ln(p.raw(["M", A[0], A[1], "Q", Cc[0], Cc[1], ...rot(-hl * 0.6, 0)]), col, w), k.B(p.poly([rot(8, 0), rot(-hl, -hl * 0.7), rot(-hl, hl * 0.7)]), col)];
});
// check mark badge / cross badge
export const Check = (o) => Put(o, (p, k) => {
  const { col = "#3CD07A" } = o;
  return [k.ball(0, 0, 120, col), k.Ln(p.raw(["M", -56, 4, "L", -14, 46, "L", 60, -40]), "#FFFFFF", 30)];
});
export const Cross = (o) => Put(o, (p, k) => {
  const { col = "#FF4D4D" } = o;
  return [k.ball(0, 0, 120, col), k.Ln(p.raw(["M", -46, -46, "L", 46, 46, "M", 46, -46, "L", -46, 46]), "#FFFFFF", 30)];
});
// warning triangle
export const Warn = (o) => Put(o, (p, k) => {
  const { col = "#FFC93C" } = o;
  return [k.B(p.raw(["M", -18, -128, "Q", 0, -158, 18, -128, "L", 146, 98, "Q", 160, 124, 130, 124, "L", -130, 124, "Q", -160, 124, -146, 98, "Z"]), col),
    k.F(p.rr(-14, -66, 28, 118, 14), "#1C1A33"), k.F(p.e(0, 88, 17), "#1C1A33")];
});
// speech bubble: text, w, tail = left | right, col, ink
export const Bubble = (o) => Put(o, (p, k) => {
  const { text = "จริงเหรอ?", w = 380, tail = "left", col = "#FFFFFF", ink = "#1C1A33", size = 54 } = o, tx = tail === "left" ? -w / 2 + 60 : w / 2 - 60;
  return [k.B(p.rr(-w / 2, -84, w, 148, 46) + " " + p.poly([[tx - 28, 56], [tx + 28, 56], [tx - (tail === "left" ? 40 : -40), 130]]), col), k.Tx(text, 0, -10, size, ink, { w: w - 40 })];
});
// question mark badge
export const QMark = (o) => Put(o, (p, k) => {
  const { col = "#7A5CF0" } = o;
  return [k.ball(0, 0, 120, col), k.Tx("?", 0, 6, 190, "#FFFFFF", { w: 200, weight: 900 })];
});
// map pin; enter="drop" suits it
export const Pin = (o) => Put(o, (p, k) => {
  const { col = "#FF4D4D" } = o;
  return [k.F(p.e(0, 146, 40, 10), "#00000040"), k.B(p.raw(["M", 0, 140, "C", -20, 80, -100, 10, -100, -50, "C", -100, -112, -55, -150, 0, -150, "C", 55, -150, 100, -112, 100, -50, "C", 100, 10, 20, 80, 0, 140, "Z"]), col),
    k.F(p.raw(["M", 0, 140, "C", 20, 80, 100, 10, 100, -50, "C", 100, -90, 80, -120, 50, -138, "C", 70, -60, 40, 40, 0, 140, "Z"]), shade(col, 0.2)), k.F(p.e(0, -50, 40), "#FFFFFF")];
});
// hourglass
export const Hourglass = (o) => Put(o, (p, k) => {
  const { col = "#8A5A3C", sand = "#FFC93C" } = o;
  return [k.B(p.raw(["M", -90, -130, "L", 90, -130, "C", 90, -40, 14, -20, 14, 0, "C", 14, 20, 90, 40, 90, 130, "L", -90, 130, "C", -90, 40, -14, 20, -14, 0, "C", -14, -20, -90, -40, -90, -130, "Z"]), "#E8F4FF90"),
    k.F(p.raw(["M", -60, -80, "L", 60, -80, "C", 40, -40, 10, -26, 0, -12, "C", -10, -26, -40, -40, -60, -80, "Z"]), sand), k.Ln(p.raw(["M", 0, -12, "L", 0, 100]), sand, 5),
    k.F(p.raw(["M", -80, 124, "C", -60, 80, 60, 80, 80, 124, "Z"]), sand), k.B(p.rr(-112, -154, 224, 28, 10) + " " + p.rr(-112, 126, 224, 28, 10), col)];
});
