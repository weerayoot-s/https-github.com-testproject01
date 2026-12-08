// lb-body.jsx - body and medical props. lb-kit standard props. (More anatomy: grain.jsx and violet.jsx.)
import { Put, arcPts, polyl, mixc, shade } from "./lb-kit.jsx";

// heart (symbol shape): col; idle="pulse" for a beat
export const Heart = (o) => Put(o, (p, k) => {
  const { col = "#E8505B" } = o;
  return [k.B(p.raw(["M", 0, -40, "C", 0, -112, -132, -112, -132, -20, "C", -132, 50, -40, 92, 0, 142, "C", 40, 92, 132, 50, 132, -20, "C", 132, -112, 0, -112, 0, -40, "Z"]), col),
    k.F(p.raw(["M", 0, 142, "C", 40, 92, 132, 50, 132, -20, "C", 132, -70, 100, -96, 70, -98, "C", 96, -60, 90, 40, 0, 142, "Z"]), shade(col, 0.2)), k.F(p.e(-74, -50, 28, 18), "#FFFFFF60")];
});
// lungs
export const Lungs = (o) => Put(o, (p, k) => {
  const { col = "#F28B9B" } = o, lobe = (m) => p.raw(["M", -20 * m, -64, "C", -60 * m, -116, -142 * m, -64, -142 * m, 40, "C", -142 * m, 112, -100 * m, 132, -60 * m, 122, "C", -24 * m, 112, -20 * m, 80, -20 * m, 40, "Z"]);
  return [k.B(lobe(1), col), k.B(lobe(-1), col), k.F(p.e(-90, 70, 34, 40) + " " + p.e(90, 70, 34, 40), shade(col, 0.15)),
    k.Ln(p.raw(["M", 0, -150, "L", 0, -60, "M", 0, -60, "L", -46, -24, "M", 0, -60, "L", 46, -24]), "#F6D5DA", 20)];
});
// bone
export const Bone = (o) => Put(o, (p, k) => {
  const { col = "#F4EBD7" } = o;
  return [k.B([p.rr(-96, -20, 192, 40, 20), p.e(-100, -24, 30), p.e(-100, 24, 30), p.e(100, -24, 30), p.e(100, 24, 30)].join(" "), col), k.F(p.rr(-90, 6, 180, 12, 6), shade(col, 0.12))];
});
// tooth (molar)
export const Tooth = (o) => Put(o, (p, k) => {
  const { col = "#FFFFFF" } = o;
  return [k.B(p.raw(["M", -80, -90, "C", -80, -132, -30, -122, 0, -106, "C", 30, -122, 80, -132, 80, -90, "C", 86, -20, 60, 20, 50, 90, "C", 45, 122, 20, 122, 15, 90, "L", 5, 30, "L", -5, 30, "L", -15, 90, "C", -20, 122, -45, 122, -50, 90, "C", -60, 20, -86, -20, -80, -90, "Z"]), col),
    k.F(p.raw(["M", 40, -110, "C", 70, -118, 82, -100, 80, -80, "C", 82, -20, 60, 20, 50, 90, "C", 46, 110, 30, 116, 22, 100, "C", 40, 40, 52, -30, 40, -110, "Z"]), "#DCE3F0"), k.F(p.e(-44, -80, 16, 10), "#FFFFFF")];
});
// eye: iris colour
export const Eye = (o) => Put(o, (p, k) => {
  const { iris = "#4A90D9" } = o;
  return [k.B(p.raw(["M", -150, 0, "Q", 0, -124, 150, 0, "Q", 0, 124, -150, 0, "Z"]), "#FFFFFF"), k.ball(0, 0, 56, iris), k.F(p.e(0, 0, 25), "#1C1A33"), k.F(p.e(-18, -20, 12), "#FFFFFF"),
    k.Ln(p.raw(["M", -150, 0, "Q", 0, -124, 150, 0]), "#1C1A33", 7)];
});
// DNA double helix (vertical)
export const DNA = (o) => Put(o, (p, k) => {
  const { c1 = "#FF6B9A", c2 = "#5BC0F2" } = o, A = [], B = [], rungs = [];
  for (let i = 0; i <= 40; i++) { const y = -150 + i * 7.5, a = (i / 40) * Math.PI * 3; A.push([Math.sin(a) * 70, y]); B.push([-Math.sin(a) * 70, y]); }
  for (let i = 2; i < 40; i += 4) rungs.push(["M", A[i][0], A[i][1], "L", B[i][0], B[i][1]]);
  return [k.Ln(p.raw(rungs.flat()), "#E6E9F2", 8), k.Ln(polyl(p, A), c1, 16), k.Ln(polyl(p, B), c2, 16)];
});
// syringe pointing right (use rot)
export const Syringe = (o) => Put(o, (p, k) => {
  const { liquid = "#5BC0F2" } = o;
  return [k.F(p.rr(-176, -8, 74, 16, 6), "#9AA3BC"), k.F(p.rr(-186, -38, 14, 76, 6), "#6B7390"), k.F(p.rr(-114, -46, 10, 92, 4), "#9AA3BC"),
    k.B(p.rr(-106, -30, 200, 60, 12), "#E8F4FFC0"), k.F(p.rr(-40, -22, 126, 44, 8), liquid), k.Ln(p.raw(Array.from({ length: 6 }, (_, i) => ["M", -80 + i * 28, -30, "L", -80 + i * 28, -14]).flat()), "#6B7390", 4),
    k.F(p.rr(92, -12, 24, 24, 4), "#9AA3BC"), k.Ln(p.raw(["M", 116, 0, "L", 190, 0]), "#B8BFD0", 5)];
});
// generic cell with nucleus
export const Cell = (o) => Put(o, (p, k) => {
  const { col = "#F6A5C0", nucleus = "#8E5BC8" } = o;
  return [k.ball(0, 0, 124, col, (q, Q) => [Q([q.e(60, 50, 16, 10), q.e(-60, 60, 12, 18), q.e(50, -70, 14, 9), q.e(-80, -30, 10, 14)].join(" "), shade(col, 0.2))]),
    k.ball(-16, -6, 46, nucleus)];
});
// thermometer: v level 0..1
export const Thermo = (o) => Put(o, (p, k) => {
  const { v = 0.75, col = "#FF4D4D" } = o, top = 70 - 200 * v;
  return [k.B(p.rr(-26, -152, 52, 250, 26), "#F4F7FF"), k.B(p.e(0, 112, 46), col), k.F(p.rr(-11, top, 22, 112 - top, 11), col),
    k.Ln(p.raw(Array.from({ length: 6 }, (_, i) => ["M", 30, -120 + i * 36, "L", 50, -120 + i * 36]).flat()), "#9AA3BC", 5), k.F(p.e(-14, 98, 12, 16), "#FFFFFF70")];
});
// virus with knobbed spikes
export const Virus = (o) => Put(o, (p, k) => {
  const { col = "#7BC96F", knob = "#E8505B" } = o, sp = [], kn = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; sp.push("M", Math.cos(a) * 80, Math.sin(a) * 80, "L", Math.cos(a) * 124, Math.sin(a) * 124); kn.push(p.e(Math.cos(a) * 128, Math.sin(a) * 128, 15)); }
  return [k.Ln(p.raw(sp), shade(col, 0.2), 12), k.B(kn.join(" "), knob), k.ball(0, 0, 92, col, (q, Q) => [Q([q.e(-30, 20, 14), q.e(30, -20, 12), q.e(20, 40, 10), q.e(-40, -40, 9)].join(" "), shade(col, 0.2))])];
});
// adhesive bandage (use rot)
export const Bandage = (o) => Put(o, (p, k) => {
  const { col = "#F2C9A0" } = o;
  return [k.B(p.rr(-160, -46, 320, 92, 46), col), k.F(p.rr(-52, -40, 104, 80, 10), "#FBE3CC"),
    k.F([-110, -90, 90, 110].flatMap((x) => [p.e(x, -14, 5), p.e(x, 14, 5)]).join(" "), shade(col, 0.2))];
});
