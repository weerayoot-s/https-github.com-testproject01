// lb-city.jsx - buildings, vehicles and street things. lb-kit standard props.
import { Put, mixc, shade } from "./lb-kit.jsx";

// office building: floors, w, col, lit (share of lit windows), night (dark windows unless lit)
export const Building = (o) => Put(o, (p, k) => {
  const { floors = 7, w = 170, col = "#5A6FB0", lit = 0.45, win = "#FFD58A", off = "#3C4A80" } = o, h = floors * 40 + 30, x0 = -w / 2, y0 = -h / 2;
  const cols = Math.max(2, Math.floor((w - 20) / 38)), gap = (w - 20) / cols, on = [], dark = [];
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) (k.R() < lit ? on : dark).push(p.rr(x0 + 14 + c * gap, y0 + 26 + f * 40, gap - 12, 24, 3));
  return [k.B(p.rr(x0, y0, w, h, 6), col), k.F(p.rr(x0 + w - 26, y0, 26, h, 6), shade(col, 0.2)), k.F(p.rr(x0 - 6, y0 - 8, w + 12, 16, 4), shade(col, 0.3)),
    dark.length ? k.F(dark.join(" "), off) : null, on.length ? k.F(on.join(" "), win) : null];
});
// house with a pitched roof: wall, roof
export const House = (o) => Put(o, (p, k) => {
  const { wall = "#F2D7A6", roof = "#D9534F", lit = false } = o, wc = lit ? "#FFD58A" : "#BFE6FF";
  return [k.F(p.rr(52, -118, 30, 70, 4), shade(roof, 0.2)), k.B(p.rr(-112, -20, 224, 150, 6), wall), k.F(p.rr(60, -20, 52, 150, 6), shade(wall, 0.12)),
    k.B(p.poly([[-138, -8], [0, -132], [138, -8]]), roof), k.F(p.rr(-26, 48, 52, 82, 6), "#8A5A3C"), k.F(p.e(14, 92, 5), "#FFD84A"),
    k.F([p.rr(-92, 10, 50, 46, 5), p.rr(46, 10, 50, 46, 5)].join(" "), wc), k.Ln(p.raw(["M", -67, 10, "L", -67, 56, "M", -92, 33, "L", -42, 33, "M", 71, 10, "L", 71, 56, "M", 46, 33, "L", 96, 33]), "#FFFFFF", 4)];
});
// tall tower with a spire
export const Tower = (o) => Put(o, (p, k) => {
  const { col = "#7D8FC4" } = o;
  return [k.Ln(p.raw(["M", 0, -128, "L", 0, -196]), "#C9D2EA", 8), k.F(p.e(0, -198, 8), "#FF6B6B"),
    k.B(p.poly([[-62, 160], [-40, -118], [40, -118], [62, 160]]), col), k.F(p.poly([[10, -118], [40, -118], [62, 160], [20, 160]]), shade(col, 0.2)),
    k.F(p.rr(-46, -136, 92, 22, 6), shade(col, 0.3)), k.Ln(p.raw(Array.from({ length: 9 }, (_, i) => ["M", -40 - i * 2, -90 + i * 28, "L", 40 + i * 2, -90 + i * 28]).flat()), "#BFE6FF80", 5)];
});
// car facing right: col
export const Car = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C" } = o, wh = (x) => [k.F(p.e(x, 58, 37), "#2B2B3A"), k.F(p.e(x, 58, 16), "#B8BFD0")];
  return [k.B(p.raw(["M", -88, -8, "L", -54, -74, "L", 52, -74, "L", 96, -8, "Z"]), mixc(col, "#FFFFFF", 0.1)),
    k.F(p.poly([[-72, -12], [-44, -62], [-4, -62], [-4, -12]]), "#BFE6FF"), k.F(p.poly([[8, -12], [8, -62], [46, -62], [78, -12]]), "#BFE6FF"),
    k.B(p.rr(-152, -14, 304, 76, 30), col), k.F(p.rr(-152, 30, 304, 32, 16), shade(col, 0.2)),
    k.F(p.e(140, 10, 12, 10), "#FFE36A"), k.F(p.rr(-154, 0, 16, 18, 5), "#FF6B6B"), ...wh(-88), ...wh(90)];
});
// city bus facing right
export const Bus = (o) => Put(o, (p, k) => {
  const { col = "#FFC93C" } = o, wh = (x) => [k.F(p.e(x, 74, 34), "#2B2B3A"), k.F(p.e(x, 74, 14), "#B8BFD0")];
  return [k.B(p.rr(-172, -104, 344, 176, 24), col), k.F(p.rr(-172, 30, 344, 42, 14), shade(col, 0.2)),
    k.F(Array.from({ length: 4 }, (_, i) => p.rr(-150 + i * 66, -84, 52, 58, 8)).join(" ") + " " + p.rr(118, -84, 42, 90, 8), "#BFE6FF"),
    k.F(p.rr(-172, -6, 344, 14, 0), "#E74C3C"), k.F(p.e(160, 42, 8), "#FFFFFF"), ...wh(-110), ...wh(104)];
});
// bullet train facing right
export const Train = (o) => Put(o, (p, k) => {
  const { col = "#F2F4FA", stripe = "#2E86DE" } = o;
  return [k.B(p.raw(["M", -190, -62, "L", 96, -62, "C", 160, -62, 196, -14, 196, 30, "L", 196, 52, "L", -190, 52, "Z"]), col),
    k.F(p.rr(-190, 14, 386, 16, 0), stripe), k.F(p.raw(["M", 96, -56, "C", 140, -54, 168, -28, 176, -6, "L", 120, -6, "Z"]), "#2B3560"),
    k.F(Array.from({ length: 4 }, (_, i) => p.rr(-172 + i * 64, -42, 44, 34, 8)).join(" "), "#5BC0F2"), k.F(p.rr(-190, 40, 386, 12, 0), shade(col, 0.25)),
    k.F(Array.from({ length: 4 }, (_, i) => p.rr(-170 + i * 96, 52, 56, 16, 6)).join(" "), "#3A4060")];
});
// airliner facing right
export const Plane = (o) => Put(o, (p, k) => {
  const { col = "#F2F4FA", tail = "#2E86DE" } = o;
  return [k.B(p.poly([[-40, -6], [70, -6], [-60, -96], [-96, -96]]), shade(col, 0.15)), k.B(p.poly([[-150, -18], [-184, -98], [-138, -98], [-96, -18]]), tail),
    k.B(p.raw(["M", -170, -24, "L", 120, -24, "C", 170, -24, 190, -4, 190, 0, "C", 190, 8, 170, 26, 120, 26, "L", -150, 26, "C", -168, 26, -176, 10, -170, -24, "Z"]), col),
    k.F(p.raw(["M", 150, -20, "C", 170, -18, 184, -8, 186, -2, "L", 150, -2, "Z"]), "#2B3560"),
    k.F(Array.from({ length: 9 }, (_, i) => p.e(-110 + i * 26, -6, 6)).join(" "), "#5BC0F2"), k.F(p.rr(-170, 12, 340, 14, 7), shade(col, 0.12)),
    k.B(p.poly([[-30, 10], [70, 10], [-40, 110], [-86, 110]]), shade(col, 0.08)), k.F(p.rr(-20, 46, 70, 30, 15), "#B8BFD0")];
});
// ship / ferry facing right
export const Boat = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C" } = o;
  return [k.F(p.rr(20, -120, 34, 70, 4), "#3A4060"), k.F(p.rr(20, -120, 34, 14, 4), col), k.B(p.rr(-90, -60, 170, 76, 8), "#F2F4FA"),
    k.F(Array.from({ length: 4 }, (_, i) => p.e(-64 + i * 40, -24, 10)).join(" "), "#5BC0F2"),
    k.B(p.poly([[-180, 10], [180, 10], [136, 96], [-150, 96]]), col), k.F(p.poly([[-180, 10], [180, 10], [172, 26], [-172, 26]]), "#F2F4FA"), k.F(p.poly([[-160, 70], [146, 70], [136, 96], [-150, 96]]), shade(col, 0.25))];
});
// traffic light: on = red | yellow | green
export const TrafficLight = (o) => Put(o, (p, k) => {
  const { on = "red" } = o, L = [["red", "#FF4D4D", -100], ["yellow", "#FFC93C", -30], ["green", "#3CD07A", 40]];
  return [k.F(p.rr(-10, 70, 20, 110, 6), "#5B6380"), k.B(p.rr(-48, -150, 96, 222, 22), "#2E3550"),
    ...L.map(([n, col, y]) => (n === on ? [k.glow(0, y, 90, col, 0.5), k.F(p.e(0, y, 28), col), k.F(p.e(-8, y - 9, 9), "#FFFFFF90")] : k.F(p.e(0, y, 28), shade(col, 0.6)))).flat()];
});
// road sign with a short text: text, col
export const RoadSign = (o) => Put(o, (p, k) => {
  const { text = "กรุงเทพฯ", col = "#2E9E5B" } = o;
  return [k.F(p.rr(-10, -40, 20, 200, 6), "#9AA3BC"), k.B(p.rr(-130, -150, 260, 120, 16), col), k.Ln(p.rr(-118, -138, 236, 96, 10), "#FFFFFF", 5),
    k.Tx(text, 0, -88, 50, "#FFFFFF", { w: 236 })];
});
