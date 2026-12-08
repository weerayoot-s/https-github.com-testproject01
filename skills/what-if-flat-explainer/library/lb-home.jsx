// lb-home.jsx - everyday objects: phone, laptop, food, money, light, battery... lb-kit standard props.
import { Put, arcPts, polyl, mixc, shade } from "./lb-kit.jsx";

// smartphone: screen colour, text on the screen
export const Phone = (o) => Put(o, (p, k) => {
  const { screen = "#5BC0F2", text = "", col = "#2B2F45" } = o;
  return [k.B(p.rr(-76, -142, 152, 284, 26), col), k.F(p.rr(-64, -126, 128, 252, 16), screen), k.F(p.rr(-24, -120, 48, 12, 6), col),
    k.F(p.poly([[-64, 40], [64, -60], [64, -20], [-64, 80]]), "#FFFFFF22"), text ? k.Tx(text, 0, 0, 40, "#FFFFFF", { w: 120 }) : null];
});
// laptop: screen colour
export const Laptop = (o) => Put(o, (p, k) => {
  const { screen = "#7FD8F5", col = "#3A4060" } = o;
  return [k.B(p.rr(-132, -132, 264, 172, 14), col), k.F(p.rr(-118, -120, 236, 148, 6), screen), k.F(p.poly([[-118, 10], [40, -120], [90, -120], [-70, 28]]), "#FFFFFF22"),
    k.B(p.poly([[-150, 40], [150, 40], [182, 74], [-182, 74]]), "#B8BFD0"), k.F(p.rr(-182, 70, 364, 10, 5), "#8E96AE"), k.F(p.rr(-36, 48, 72, 10, 4), "#9AA3BC")];
});
// mug with a hot drink: col, steam
export const Mug = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C", drink = "#6B3E26", steam = true } = o;
  return [steam ? k.Ln(p.raw(["M", -30, -100, "C", -50, -130, -10, -150, -30, -180, "M", 20, -100, "C", 0, -130, 40, -150, 20, -180]), "#FFFFFF90", 10) : null,
    k.Ln(polyl(p, arcPts(70, 4, 44, 50, 0, -80, 80)), shade(col, 0.1), 22), k.B(p.rr(-72, -80, 144, 160, 22), col), k.F(p.rr(30, -80, 42, 160, 20), shade(col, 0.18)),
    k.F(p.e(0, -78, 70, 15), drink)];
});
// closed book: col, title
export const Book = (o) => Put(o, (p, k) => {
  const { col = "#3C7BE0", title = "" } = o;
  return [k.F(p.rr(-96, -126, 200, 262, 10), "#F4EBD7"), k.B(p.rr(-104, -134, 196, 262, 10), col), k.F(p.rr(-104, -134, 30, 262, 8), shade(col, 0.25)),
    k.F(p.rr(-56, -90, 116, 64, 8), "#FFFFFFD0"), title ? k.Tx(title, 2, -58, 34, col, { w: 112 }) : k.Ln(p.raw(["M", -40, -70, "L", 44, -70, "M", -40, -46, "L", 20, -46]), col, 8)];
});
// alarm clock: col, time hands (h, m)
export const AlarmClock = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C", h = 3, m = 7 } = o, ha = ((h % 12) / 12 + m / 720) * Math.PI * 2, ma = (m / 60) * Math.PI * 2, cy = 14;
  return [k.Ln(p.raw(["M", -70, 100, "L", -96, 140, "M", 70, 100, "L", 96, 140]), shade(col, 0.3), 14), k.B([p.e(-74, -86, 40), p.e(74, -86, 40)].join(" "), shade(col, 0.1)),
    k.ball(0, cy, 118, col), k.F(p.e(0, cy, 94), "#FFFFFF"),
    k.Ln(p.raw(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return ["M", Math.sin(a) * 78, cy - Math.cos(a) * 78, "L", Math.sin(a) * 88, cy - Math.cos(a) * 88]; }).flat()), "#9AA3BC", 5),
    k.Ln(p.raw(["M", 0, cy, "L", Math.sin(ha) * 50, cy - Math.cos(ha) * 50]), "#1C1A33", 12), k.Ln(p.raw(["M", 0, cy, "L", Math.sin(ma) * 74, cy - Math.cos(ma) * 74]), "#1C1A33", 8), k.F(p.e(0, cy, 10), col)];
});
// light bulb: on
export const Bulb = (o) => Put(o, (p, k) => {
  const { on = true, col = on ? "#FFE27A" : "#E6E9F2" } = o;
  return [on ? k.glow(0, -40, 230, "#FFE27A", 0.55) : null, k.B(p.raw(["M", -40, 50, "C", -40, 10, -92, -10, -92, -66, "C", -92, -130, -48, -160, 0, -160, "C", 48, -160, 92, -130, 92, -66, "C", 92, -10, 40, 10, 40, 50, "Z"]), col),
    k.F(p.e(-38, -96, 18, 30), "#FFFFFF80"), k.Ln(p.raw(["M", -20, 40, "L", -20, -30, "L", -8, -50, "L", 4, -30, "L", 16, -50, "L", 20, -30, "L", 20, 40]), on ? "#FF9A2E" : "#9AA3BC", 6),
    k.F(p.rr(-42, 48, 84, 64, 12), "#9AA3BC"), k.Ln(p.raw(["M", -40, 70, "L", 40, 70, "M", -40, 92, "L", 40, 92]), "#6B7390", 6), k.F(p.e(0, 120, 20, 12), "#5B6380")];
});
// battery: v level 0..1
export const Battery = (o) => Put(o, (p, k) => {
  const { v = 0.7 } = o, col = v > 0.5 ? "#3CD07A" : v > 0.2 ? "#FFC93C" : "#FF4D4D", hh = 236 * Math.max(0.04, Math.min(1, v));
  return [k.F(p.rr(-26, -150, 52, 24, 6), "#5B6380"), k.B(p.rr(-66, -130, 132, 268, 22), "#2B2F45"), k.F(p.rr(-50, 122 - hh, 100, hh, 10), col),
    k.F(p.poly([[10, -60], [-26, 10], [0, 10], [-10, 70], [28, -6], [2, -6]]), "#FFFFFFD0")];
});
// stack of coins: n, symbol
export const Coins = (o) => Put(o, (p, k) => {
  const { n = 4, sym = "฿", col = "#FFC93C" } = o, top = 90 - (n - 1) * 34;
  const cs = Array.from({ length: n }, (_, i) => { const y = 90 - i * 34; return [k.B(p.rr(-96, y - 4, 192, 34, 6), shade(col, 0.2)), k.F(p.e(0, y + 30, 96, 26), shade(col, 0.2)), k.F(p.e(0, y - 4, 96, 26), col)]; }).flat();
  return [...cs, k.F(p.e(0, top - 4, 70, 18), shade(col, 0.1)), k.Tx(sym, 0, top - 2, 44, shade(col, 0.45), { w: 120, weight: 900 })];
});
// burger
export const Burger = (o) => Put(o, (p, k) => {
  return [k.B(p.rr(-130, 56, 260, 56, 26), "#E9A45B"), k.B(p.rr(-140, 6, 280, 52, 22), "#7A4A2E"),
    k.F(p.poly([[-140, 4], [140, 4], [110, 36], [60, 10], [10, 40], [-40, 10], [-90, 40]]), "#FFC93C"),
    k.F(p.raw(["M", -150, -6, "Q", -125, 22, -100, -4, "Q", -75, 22, -50, -4, "Q", -25, 22, 0, -4, "Q", 25, 22, 50, -4, "Q", 75, 22, 100, -4, "Q", 125, 22, 150, -6, "L", 140, -20, "L", -140, -20, "Z"]), "#5DBB4E"),
    k.B(p.raw(["M", -136, -12, "C", -136, -120, 136, -120, 136, -12, "Z"]), "#F2B465"), k.F([[-70, -60], [-20, -80], [30, -70], [80, -52], [0, -46], [-100, -34]].map(([x, y]) => p.e(x, y, 8, 5)).join(" "), "#FFF4D6")];
});
// water bottle: level 0..1
export const Bottle = (o) => Put(o, (p, k) => {
  const { level = 0.65, col = "#4FA8F0" } = o, wh = 220 * level;
  return [k.F(p.rr(-30, -150, 60, 34, 8), "#2E86DE"), k.B(p.rr(-58, -118, 116, 256, 34), "#DDF1FFB0"), k.F(p.rr(-50, 130 - wh, 100, wh, 26), col + "C0"),
    k.F(p.rr(-58, -20, 116, 56, 0), "#FFFFFFB0"), k.F(p.rr(-40, -100, 14, 200, 7), "#FFFFFF60")];
});
// ice cube
export const IceCube = (o) => Put(o, (p, k) => {
  return [k.B(p.poly([[0, -130], [120, -66], [0, -2], [-120, -66]]), "#E2F6FF"), k.B(p.poly([[-120, -66], [0, -2], [0, 130], [-120, 66]]), "#A9DDF5"),
    k.B(p.poly([[120, -66], [0, -2], [0, 130], [120, 66]]), "#7FC4E8"), k.Ln(p.raw(["M", -90, -60, "L", -30, -94, "M", -96, -20, "L", -96, 40]), "#FFFFFFC0", 8)];
});
// electric fan with turning blades
export const Fan = (o) => Put(o, (p, k) => {
  const { col = "#5BC0F2" } = o, blade = (q, a) => polyl(q, arcPts(Math.cos(a) * 52, Math.sin(a) * 52, 52, 24, (a * 180) / Math.PI, 0, 360, 20), true);
  return [k.F(p.e(0, 140, 90, 20), shade(col, 0.3)), k.F(p.rr(-14, 30, 28, 112, 8), "#9AA3BC"),
    k.spin(0, -50, 3, (q) => [k.F([0, 2.094, 4.189].map((a) => blade(q, a)).join(" "), col)]), k.Ln(p.e(0, -50, 120), "#9AA3BC", 8), k.F(p.e(0, -50, 22), "#5B6380")];
});
