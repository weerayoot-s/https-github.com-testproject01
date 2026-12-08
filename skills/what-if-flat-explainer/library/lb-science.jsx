// lb-science.jsx - lab and science props. lb-kit standard props.
import { Put, arcPts, polyl, mixc, shade } from "./lb-kit.jsx";

// atom: three orbits and electrons
export const Atom = (o) => Put(o, (p, k) => {
  const { col = "#7FD8F5", nucleus = "#E8505B" } = o, orb = [0, 60, 120];
  return [...orb.map((d) => k.Ln(polyl(p, arcPts(0, 0, 150, 52, d, 0, 360, 40), true), col, 7)),
    ...orb.map((d, i) => k.F(p.e(...arcPts(0, 0, 150, 52, d, 40 + i * 110, 40 + i * 110, 1)[0], 14), "#FFFFFF")), k.ball(0, 0, 34, nucleus)];
});
// conical flask: liquid colour
export const Flask = (o) => Put(o, (p, k) => {
  const { liquid = "#3CCFB4" } = o, glass = p.raw(["M", -30, -140, "L", 30, -140, "L", 30, -50, "L", 110, 110, "C", 120, 130, 110, 140, 90, 140, "L", -90, 140, "C", -110, 140, -120, 130, -110, 110, "L", -30, -50, "Z"]);
  return [k.B(glass, "#E8F4FF70"), k.F(p.raw(["M", -75, 40, "L", 75, 40, "L", 110, 110, "C", 120, 130, 110, 140, 90, 140, "L", -90, 140, "C", -110, 140, -120, 130, -110, 110, "Z"]), liquid),
    k.F([p.e(-20, 80, 10), p.e(30, 100, 7), p.e(10, 60, 6)].join(" "), "#FFFFFF90"), k.Ln(glass, "#FFFFFF", 6), k.F(p.rr(-42, -152, 84, 18, 6), "#D8E6F5")];
});
// test tube: liquid colour
export const TestTube = (o) => Put(o, (p, k) => {
  const { liquid = "#FF6B9A" } = o;
  return [k.B(p.rr(-32, -150, 64, 296, 32), "#E8F4FF70"), k.F(p.rr(-32, 10, 64, 136, 32), liquid), k.Ln(p.rr(-32, -150, 64, 296, 32), "#FFFFFF", 6), k.F(p.rr(-42, -160, 84, 18, 6), "#D8E6F5"),
    k.F(p.rr(-18, -130, 10, 240, 5), "#FFFFFF60")];
});
// horseshoe magnet with field lines
export const Magnet = (o) => Put(o, (p, k) => {
  const { col = "#E74C3C", field = true } = o;
  return [field ? k.Ln(p.raw(["M", -80, -150, "C", -80, -230, 80, -230, 80, -150, "M", -80, -150, "C", -90, -300, 90, -300, 80, -150]), "#FFD84A90", 6, { dash: [14, 12] }) : null,
    k.B(p.raw(["M", -110, -100, "L", -110, 20, "C", -110, 140, 110, 140, 110, 20, "L", 110, -100, "L", 50, -100, "L", 50, 20, "C", 50, 70, -50, 70, -50, 20, "L", -50, -100, "Z"]), col),
    k.F(p.rr(-110, -140, 60, 44, 6) + " " + p.rr(50, -140, 60, 44, 6), "#D8DEEA")];
});
// microscope
export const Microscope = (o) => Put(o, (p, k) => {
  const { col = "#5B6EAE" } = o;
  return [k.B(p.rr(-112, 118, 224, 32, 10), shade(col, 0.2)), k.Ln(p.raw(["M", 60, 124, "C", 100, 60, 90, -60, -10, -90]), col, 34),
    k.F(p.rr(-104, 36, 170, 16, 4), "#3A4060"), k.B(p.rr(-62, -152, 44, 150, 10), "#E8ECF5"), k.F(p.rr(-70, -172, 60, 28, 6), "#3A4060"),
    k.F(p.rr(-52, -6, 24, 34, 4), "#9AA3BC"), k.ball(64, -6, 20, "#9AA3BC")];
});
// magnifying glass
export const Magnifier = (o) => Put(o, (p, k) => {
  const { col = "#3A4060" } = o;
  return [k.Ln(p.raw(["M", 40, 40, "L", 132, 132]), "#8A5A3C", 36), k.F(p.e(-20, -20, 84), "#BFE6FF60"), k.Ln(p.e(-20, -20, 88), col, 22),
    k.Ln(polyl(p, arcPts(-20, -20, 60, 60, 0, 200, 250)), "#FFFFFFC0", 10)];
});
// gear: teeth, col; idle="spin" to turn it
export const Gear = (o) => Put(o, (p, k) => {
  const { col = "#9AA3BC", teeth = 10 } = o, pts = [];
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2, w = Math.PI / teeth;
    for (const [aa, r] of [[a - w * 0.5, 92], [a - w * 0.3, 124], [a + w * 0.3, 124], [a + w * 0.5, 92]]) pts.push([Math.cos(aa) * r, Math.sin(aa) * r]); }
  return [k.B(polyl(p, pts, true) + " " + k.eR(0, 0, 36), col), k.F(p.e(0, 0, 70) + " " + k.eR(0, 0, 36), shade(col, 0.15))];
});
// telescope on a tripod
export const Telescope = (o) => Put(o, (p, k) => {
  const { col = "#5B6EAE" } = o;
  return [k.Ln(p.raw(["M", 0, 10, "L", -80, 150, "M", 0, 10, "L", 80, 150, "M", 0, 10, "L", 0, 150]), "#6B7390", 12),
    k.Ln(p.raw(["M", -120, 50, "L", 110, -90]), col, 58), k.Ln(p.raw(["M", 96, -82, "L", 130, -103]), shade(col, 0.3), 70), k.Ln(p.raw(["M", -150, 68, "L", -124, 52]), "#3A4060", 30), k.F(p.e(0, 10, 18), "#3A4060")];
});
