// lb-disaster.jsx - disasters and extreme weather. lb-kit standard props. (Also: dusk.jsx Fireball, Mushroom; props.jsx Flood.)
import { Put, arcPts, polyl, mixc, shade, blob } from "./lb-kit.jsx";
import { Asteroid, Trail } from "./dusk.jsx";

// flame; idle="flicker"
export const Flame = (o) => Put(o, (p, k) => {
  const fl = (m, dy = 0) => p.raw(["M", 0, -160 * m + dy, "C", 30 * m, -100 * m + dy, 104 * m, -60 * m + dy, 100 * m, 36 * m + dy, "C", 96 * m, 112 * m + dy, 44 * m, 150 * m + dy, 0, 150 * m + dy,
    "C", -44 * m, 150 * m + dy, -100 * m, 112 * m + dy, -100 * m, 40 * m + dy, "C", -100 * m, -20 * m + dy, -56 * m, -50 * m + dy, -40 * m, -110 * m + dy, "C", -20 * m, -70 * m + dy, -6 * m, -80 * m + dy, 0, -160 * m + dy, "Z"]);
  return [k.glow(0, 20, 230, "#FF9A3C", 0.5), k.B(fl(1), "#FF5A2E"), k.F(fl(0.72, 36), "#FF9A2E"), k.F(fl(0.42, 74), "#FFE27A")];
});
// tornado funnel
export const Tornado = (o) => Put(o, (p, k) => {
  const { col = "#8A93AE" } = o, n = [];
  for (let i = 0; i < 8; i++) { const y = -140 + i * 38, rx = 160 - i * 18, cx = Math.sin(i * 0.8) * 22; n.push(k.B(p.e(cx, y, rx, 26), i % 2 ? mixc(col, "#FFFFFF", 0.2) : col)); }
  return [...n, k.F([p.e(-90, 150, 10), p.e(70, 140, 8), p.e(-50, 120, 6), p.e(110, 110, 7)].join(" "), "#6B5A4A")];
});
// erupting volcano
export const Volcano = (o) => Put(o, (p, k) => {
  const { col = "#7A4E3A", lava = "#FF6A2E" } = o;
  return [k.glow(0, -70, 160, "#FF9A3C", 0.5), k.F([p.e(-30, -140, 44), p.e(26, -170, 52), p.e(-10, -210, 40)].join(" "), "#8C8FA6"),
    k.B(p.poly([[-190, 140], [-48, -62], [48, -62], [190, 140]]), col), k.F(p.poly([[10, -62], [48, -62], [190, 140], [70, 140]]), shade(col, 0.22)),
    k.F(p.e(0, -62, 48, 12), "#3A1A14"), k.F(p.raw(["M", -30, -62, "C", -40, -10, -70, 20, -60, 80, "L", -44, 80, "C", -50, 20, -20, -20, -10, -62, "Z"]), lava),
    k.F(p.raw(["M", 20, -62, "C", 30, -20, 60, 0, 70, 50, "L", 84, 46, "C", 70, -10, 46, -30, 34, -62, "Z"]), lava),
    k.F([p.e(-40, -100, 10), p.e(30, -110, 8), p.e(0, -130, 9)].join(" "), "#FFC93C")];
});
// ground crack (lay it over any ground)
export const Crack = (o) => Put(o, (p, k) => {
  const { col = "#1C1A33" } = o;
  return [k.F(p.e(0, 10, 190, 60), "#00000030"), k.Ln(p.raw(["M", -200, 0, "L", -120, 14, "L", -80, -10, "L", -20, 20, "L", 30, -6, "L", 90, 18, "L", 140, -4, "L", 200, 8]), col, 16),
    k.Ln(p.raw(["M", -80, -10, "L", -60, -50, "M", 30, -6, "L", 50, 40, "L", 70, 56, "M", 140, -4, "L", 160, -40]), col, 8)];
});
// meteor with a burning trail (dusk.jsx Asteroid + Trail); deg = travel direction of the tail
export const Meteor = (o) => Put(o, (p, k) => {
  const { deg = -135, len = 520, seed = 3 } = o, s = k.s;
  return [Trail({ hx: p.X(0), hy: p.Y(0), deg, len: len * s, w: 46 * s }), k.glow(0, 0, 150, "#FFC24A", 0.45), Asteroid({ cx: p.X(0), cy: p.Y(0), r: 70 * s, seed })];
});
// iceberg: tip above the water line, the big part below
export const Iceberg = (o) => Put(o, (p, k) => {
  const { water = true } = o;
  return [k.F(p.poly([[-150, 10], [-60, 170], [90, 190], [170, 40], [120, 10]]), "#7FC4E890"), water ? k.Ln(p.raw(["M", -200, 10, "L", 200, 10]), "#FFFFFF90", 6) : null,
    k.B(p.poly([[-110, 10], [-60, -80], [-20, -60], [20, -140], [80, -40], [110, 10]]), "#F2FAFF"), k.F(p.poly([[20, -140], [80, -40], [110, 10], [40, 10]]), "#BFE3F5")];
});
// smoke / dust puff
export const Smoke = (o) => Put(o, (p, k) => {
  const { col = "#8C8FA6", seed = 4 } = o;
  return [k.B([blob(p, -70, 30, 80, 66, seed), blob(p, 40, -10, 104, 90, seed + 1), blob(p, 100, 50, 70, 56, seed + 2)].join(" "), col),
    k.F([p.e(20, -50, 60, 34), p.e(-80, 0, 40, 24)].join(" "), mixc(col, "#FFFFFF", 0.25))];
});
// water drop
export const Drop = (o) => Put(o, (p, k) => {
  const { col = "#4FA8F0" } = o;
  return [k.B(p.raw(["M", 0, -134, "C", 40, -62, 92, -12, 92, 40, "C", 92, 102, 50, 140, 0, 140, "C", -50, 140, -92, 102, -92, 40, "C", -92, -12, -40, -62, 0, -134, "Z"]), col),
    k.F(p.raw(["M", 20, 120, "C", 60, 110, 84, 80, 84, 40, "C", 70, 90, 40, 110, 20, 120, "Z"]), shade(col, 0.2)), k.F(p.e(-40, 40, 16, 34), "#FFFFFF80")];
});
