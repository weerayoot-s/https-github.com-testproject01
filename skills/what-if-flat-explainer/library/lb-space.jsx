// lb-space.jsx - space props. All follow the lb-kit standard ({x, y, s, at, dur, enter, idle, tone, rot, flip}).
import { Put, arcPts, polyl, mixc, shade } from "./lb-kit.jsx";

// planet with optional ring and bands: col, ring, ringCol, bands
export const Planet = (o) => Put(o, (p, k) => {
  const { col = "#E8A25A", ring = true, ringCol = "#F3D9A4", bands = true } = o, r = 105;
  const back = polyl(p, arcPts(0, 0, r * 1.75, r * 0.42, -18, 180, 360)), front = polyl(p, arcPts(0, 0, r * 1.75, r * 0.42, -18, 0, 180));
  const bandF = (q, Q) => [Q(q.rr(-r - 10, -r * 0.42, 2 * r + 20, r * 0.18, r * 0.09), shade(col, 0.16)),
    Q(q.rr(-r - 10, -r * 0.02, 2 * r + 20, r * 0.26, r * 0.13), mixc(col, "#FFFFFF", 0.28)), Q(q.rr(-r - 10, r * 0.46, 2 * r + 20, r * 0.16, r * 0.08), shade(col, 0.16))];
  return [ring ? k.Ln(back, ringCol, 22) : null, k.ball(0, 0, r, col, bands ? bandF : null),
    ring ? k.Ln(front, ringCol, 22) : null, ring ? k.Ln(front, "#FFFFFF50", 6) : null];
});
// sun with turning rays
export const Sun = (o) => Put(o, (p, k) => {
  const { col = "#FFC93C", rayCol = "#FFAE2E", n = 12 } = o, r = 92;
  const rays = (q) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, b = 0.15;
    return q.poly([[Math.cos(a + b) * (r + 16), Math.sin(a + b) * (r + 16)], [Math.cos(a) * (r + 62), Math.sin(a) * (r + 62)], [Math.cos(a - b) * (r + 16), Math.sin(a - b) * (r + 16)]]); }).join(" ");
  return [k.glow(0, 0, 240, "#FFD76A", 0.55), k.spin(0, 0, 0.15, (q) => [k.F(rays(q), rayCol)]), k.ball(0, 0, r, col)];
});
// rocket, nose up (use rot to tilt): col, flame
export const Rocket = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C", flame = true } = o;
  const body = p.raw(["M", 0, -150, "C", 45, -120, 58, -60, 55, 20, "L", 50, 90, "L", -50, 90, "L", -55, 20, "C", -58, -60, -45, -120, 0, -150, "Z"]);
  const side = p.raw(["M", 0, -150, "C", 45, -120, 58, -60, 55, 20, "L", 50, 90, "L", 20, 90, "L", 24, 20, "C", 26, -60, 18, -120, 0, -150, "Z"]);
  const nose = p.raw(["M", 0, -150, "C", 28, -132, 40, -112, 46, -96, "L", -46, -96, "C", -40, -112, -28, -132, 0, -150, "Z"]);
  const fl = (m) => p.raw(["M", -30 * m, 108, "C", -32 * m, 165, -8 * m, 200, 0, 108 + 135 * m, "C", 8 * m, 200, 32 * m, 165, 30 * m, 108, "Z"]);
  return [flame ? k.glow(0, 190, 120, "#FFB347", 0.5) : null, flame ? k.F(fl(1), "#FF7A2E") : null, flame ? k.F(fl(0.6), "#FFD84A") : null,
    k.B(p.poly([[-50, 20], [-98, 96], [-94, 122], [-50, 92]]), col), k.B(p.poly([[50, 20], [98, 96], [94, 122], [50, 92]]), shade(col, 0.2)),
    k.F(p.rr(-34, 86, 68, 24, 6), "#5B6380"), k.B(body, "#F2F4FA"), k.F(side, "#C9CFE3"), k.F(nose, col),
    k.F(p.e(0, -30, 34), "#8A93B8"), k.ball(0, -30, 25, "#5BC0F2"), k.F(p.rr(-4, 30, 8, 50, 4), "#C9CFE3")];
});
// comet flying to the upper right
export const Comet = (o) => Put(o, (p, k) => {
  const { col = "#CFF3FF", tail = "#9FE3FF" } = o, h = [70, -70];
  const tl = (w, len) => p.poly([[h[0] + 0.707 * w, h[1] + 0.707 * w], [h[0] - 0.707 * len, h[1] + 0.707 * len], [h[0] - 0.707 * w, h[1] - 0.707 * w]]);
  return [k.glow(70, -70, 120, col, 0.5), k.F(tl(46, 300), tail + "60"), k.F(tl(26, 220), "#FFFFFFA0"), k.ball(70, -70, 40, col)];
});
// flying saucer: beam
export const UFO = (o) => Put(o, (p, k) => {
  const { col = "#B8C0D8", beam = false } = o;
  return [beam ? k.F(p.poly([[-60, 30], [60, 30], [140, 270], [-140, 270]]), "#FFF6A055") : null,
    k.B(p.e(0, -22, 58, 52), "#9FE8FFC0"), k.F(p.e(-18, -44, 16, 12), "#FFFFFF90"),
    k.B(p.e(0, 14, 145, 40), col), k.F(p.e(0, 28, 112, 22), shade(col, 0.3)),
    k.F([-100, -50, 0, 50, 100].map((x) => p.e(x, 14, 9)).join(" "), "#FFE36A")];
});
// black hole with a tilted glowing disk
export const BlackHole = (o) => Put(o, (p, k) => {
  const { col = "#FF9A3C" } = o, back = polyl(p, arcPts(0, 0, 190, 44, -8, 180, 360)), front = polyl(p, arcPts(0, 0, 190, 44, -8, 0, 180));
  return [k.glow(0, 0, 260, col, 0.45), k.Ln(back, col, 34), k.Ln(back, "#FFE0A8", 8), k.F(p.e(0, 0, 86), "#FFD9A0"), k.F(p.e(0, 0, 80), "#050208"),
    k.Ln(front, mixc(col, "#FFFFFF", 0.2), 36), k.Ln(front, "#FFF1C2", 9)];
});
// a 4-point twinkle star
export const Twinkle = (o) => Put(o, (p, k) => {
  const { col = "#FFF4C2" } = o, st = (m) => p.raw(["M", 0, -90 * m, "Q", 8 * m, -8 * m, 90 * m, 0, "Q", 8 * m, 8 * m, 0, 90 * m, "Q", -8 * m, 8 * m, -90 * m, 0, "Q", -8 * m, -8 * m, 0, -90 * m, "Z"]);
  return [k.glow(0, 0, 110, col, 0.55), k.F(st(1), col), k.F(st(0.45), "#FFFFFF")];
});
