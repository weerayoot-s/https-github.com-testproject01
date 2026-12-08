// lb-nature.jsx - nature props: trees, clouds, weather, terrain, animals. lb-kit standard props.
import { Put, arcPts, polyl, mixc, shade, blob, smooth } from "./lb-kit.jsx";

// tree: kind round | pine | palm, col (leaves)
export const Tree = (o) => Put(o, (p, k) => {
  const { kind = "round", col = kind === "pine" ? "#2F8F5B" : "#4CAF6A", trunk = "#8A5A3C" } = o;
  if (kind === "pine") {
    const tri = [[[0, -165], [72, -62], [-72, -62]], [[0, -112], [96, 12], [-96, 12]], [[0, -52], [122, 96], [-122, 96]]];
    return [k.F(p.rr(-14, 88, 28, 62, 6), trunk), ...tri.map((t) => k.B(p.poly(t), col)),
      ...tri.map((t) => k.F(p.poly([t[0], t[1], [t[0][0], t[1][1]]]), shade(col, 0.22)))];
  }
  if (kind === "palm") {
    const top = [12, -88], leaf = (deg, len) => { const a = (deg * Math.PI) / 180, ex = top[0] + Math.cos(a) * len, ey = top[1] + Math.sin(a) * len, mx = (top[0] + ex) / 2, my = (top[1] + ey) / 2, nx = -Math.sin(a) * 34, ny = Math.cos(a) * 34;
      return p.raw(["M", top[0], top[1], "Q", mx + nx, my + ny - 22, ex, ey, "Q", mx - nx * 0.3, my - ny * 0.3 + 10, top[0], top[1], "Z"]); };
    return [k.Ln(p.raw(["M", -10, 150, "Q", 34, 40, 12, -88]), trunk, 28), k.Ln(p.raw(["M", -10, 150, "Q", 34, 40, 12, -88]), shade(trunk, 0.25), 8, { dash: [10, 22] }),
      ...[[-170, 150], [-130, 140], [-60, 125], [-15, 150], [20, 135]].map(([d, l]) => k.B(leaf(d, l), col)),
      k.F([p.e(0, -74, 14), p.e(24, -72, 14)].join(" "), "#7A4E2A")];
  }
  return [k.F(p.rr(-17, 10, 34, 142, 8), trunk), k.F(p.rr(4, 10, 13, 142, 6), shade(trunk, 0.25)),
    k.B([p.e(0, -62, 96), p.e(-72, -8, 66), p.e(72, -8, 66), p.e(0, 10, 80, 50)].join(" "), col),
    k.F([p.e(48, 12, 62, 40), p.e(80, -14, 40)].join(" "), shade(col, 0.2)), k.F(p.e(-34, -100, 30, 18), mixc(col, "#FFFFFF", 0.3))];
});
// puffy cloud: col; RainCloud adds rain
const cloudD = (p) => [p.e(-82, 12, 62, 46), p.e(0, -18, 78, 64), p.e(84, 12, 60, 46), p.rr(-144, 8, 288, 54, 27)].join(" ");
export const Cloud = (o) => Put(o, (p, k) => {
  const { col = "#FFFFFF" } = o;
  return [k.B(cloudD(p), col), k.F(p.rr(-136, 36, 272, 26, 13), shade(col, 0.12) + "90"), k.F(p.e(-20, -46, 34, 18), "#FFFFFF70")];
});
export const RainCloud = (o) => Put(o, (p, k) => {
  const { col = "#9AA6BF", rain = "#8FC8FF" } = o;
  return [...[-100, -55, -10, 35, 80].map((x, i) => k.Ln(p.raw(["M", x, 80 + (i % 2) * 18, "L", x - 18, 140 + (i % 2) * 18]), rain, 7)),
    k.B(cloudD(p), col), k.F(p.rr(-136, 36, 272, 26, 13), shade(col, 0.2) + "90")];
});
// lightning bolt
export const Bolt = (o) => Put(o, (p, k) => {
  const { col = "#FFD84A" } = o;
  return [k.glow(0, 0, 200, col, 0.4), k.B(p.poly([[24, -150], [-62, 12], [-6, 12], [-38, 152], [74, -32], [14, -32], [56, -150]]), col),
    k.F(p.poly([[24, -150], [-62, 12], [-40, 12], [36, -150]]), "#FFFFFF80")];
});
// mountain with snow cap: col, snow
export const Mountain = (o) => Put(o, (p, k) => {
  const { col = "#6E7FB0", snow = true } = o;
  return [k.B(p.poly([[40, 120], [112, -48], [205, 120]]), shade(col, 0.15)), k.B(p.poly([[-170, 120], [-10, -130], [160, 120]]), col),
    k.F(p.poly([[-10, -130], [160, 120], [30, 120]]), shade(col, 0.22)),
    snow ? k.F(p.poly([[-10, -130], [-52, -64], [-30, -76], [-12, -58], [10, -78], [38, -60]]), "#F4F8FF") : null];
});
// flower: col (petals)
export const Flower = (o) => Put(o, (p, k) => {
  const { col = "#FF6B9A" } = o;
  return [k.Ln(p.raw(["M", 0, 150, "Q", -14, 60, 0, -40]), "#3E9B5A", 12), k.B(p.raw(["M", -4, 80, "Q", -70, 40, -90, 70, "Q", -50, 100, -4, 80, "Z"]), "#4CAF6A"),
    k.B(Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return p.e(Math.cos(a) * 42, -60 + Math.sin(a) * 42, 34); }).join(" "), col),
    k.ball(0, -60, 28, "#FFD84A")];
});
// rock / boulder
export const Rock = (o) => Put(o, (p, k) => {
  const { col = "#8B8FA6", seed = 3 } = o;
  return [k.B(blob(p, 0, 20, 150, 100, seed, 9, 0.1), col), k.F(blob(p, 40, 50, 100, 60, seed + 1, 8, 0.1), shade(col, 0.22)), k.F(p.e(-50, -30, 40, 18), "#FFFFFF40")];
});
// cactus
export const Cactus = (o) => Put(o, (p, k) => {
  const { col = "#3FA65A" } = o, d = [p.rr(-32, -130, 64, 270, 32), p.rr(-96, -76, 38, 96, 19), p.rr(-96, -8, 90, 36, 18), p.rr(58, -104, 38, 90, 19), p.rr(10, -40, 86, 36, 18)].join(" ");
  return [k.B(d, col), k.Ln(p.raw(["M", 0, -110, "L", 0, 130]), shade(col, 0.25), 6), k.Ln(p.raw(["M", -16, -100, "L", -16, 130, "M", 16, -100, "L", 16, 130]), shade(col, 0.15), 4),
    k.F(p.e(0, -128, 14), "#FF7AA8")];
});
// fish facing left: col
export const Fish = (o) => Put(o, (p, k) => {
  const { col = "#FF8A3D" } = o;
  return [k.B(p.poly([[70, 0], [150, -58], [138, 0], [150, 58]]), shade(col, 0.15)), k.B(p.e(-10, 0, 100, 58), col),
    k.F(p.poly([[-10, -54], [40, -90], [50, -46]]), shade(col, 0.15)), k.F([p.rr(-6, -52, 18, 104, 9), p.rr(36, -44, 14, 88, 7)].join(" "), "#FFFFFFB0"),
    k.F(p.e(-62, -14, 16), "#FFFFFF"), k.F(p.e(-66, -14, 8), "#1C1A33")];
});
// bird flying to the left: col
export const Bird = (o) => Put(o, (p, k) => {
  const { col = "#4FA3E0" } = o;
  return [k.B(p.poly([[80, 4], [140, -26], [140, 34]]), shade(col, 0.15)), k.B(p.e(10, 10, 80, 46), col), k.B(p.e(-62, -18, 38), col),
    k.F(p.poly([[-96, -22], [-138, -10], [-96, -2]]), "#FFA53D"), k.F(p.e(20, 26, 50, 22), "#FFFFFF60"),
    k.B(p.raw(["M", -10, 0, "Q", 20, -120, 90, -110, "Q", 50, -40, 40, 6, "Z"]), shade(col, 0.2)), k.F(p.e(-70, -26, 7), "#1C1A33")];
});
// curling wave
export const Wave = (o) => Put(o, (p, k) => {
  const { col = "#2E86DE" } = o;
  return [k.B(p.raw(["M", -180, 110, "C", -130, -20, -30, -130, 60, -110, "C", 140, -94, 170, -20, 120, 14, "C", 92, -26, 40, -36, 18, 4, "C", -2, 46, 26, 90, 70, 110, "Z"]), col),
    k.F(p.raw(["M", -150, 110, "C", -100, 10, -40, -50, 0, -40, "C", -30, 10, -10, 70, 40, 110, "Z"]), mixc(col, "#FFFFFF", 0.22)),
    k.Ln(p.raw(["M", -60, -78, "C", 0, -118, 100, -110, 128, -30]), "#FFFFFF", 14)];
});
// snowflake
export const Snowflake = (o) => Put(o, (p, k) => {
  const { col = "#EAF6FF" } = o, d = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), at = (r, w) => [c * r - s * w, s * r + c * w];
    d.push("M", 0, 0, "L", c * 130, s * 130, "M", ...at(70, 0), "L", ...at(100, 30), "M", ...at(70, 0), "L", ...at(100, -30)); }
  return [k.glow(0, 0, 170, "#9FD8FF", 0.4), k.Ln(p.raw(d), col, 14), k.F(p.e(0, 0, 18), col)];
});
