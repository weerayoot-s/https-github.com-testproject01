// lb-thai.jsx - places in Thailand (สถานที่ในไทย). Props on the lb-kit standard (temple, chedi, prang, Thai house,
// spirit house, sala, tuk-tuk, longtail boat, songthaew, skytrain, flag; vehicles face left, flip = -1 faces right)
// and five Thai backdrops that take ({time, seed, dur}) like the ones in lb-scenes.jsx.
import { Put, polyl, mixc, shade, rng, W, H, pen, P, L } from "./lb-kit.jsx";
import { SkyFill, SkyLight, tint, grad, ridge, clouds, O, p0 } from "./lb-scenes.jsx";
import { Tree } from "./lb-nature.jsx";
import { Buffalo } from "./lb-animals.jsx";

const OR = "#E8682A", GR = "#2E8B57", GD = "#E8B83A", WH = "#F4EEE2";
// a gold hook (chofa at the ridge, hang hong at the eave ends); m = which way it curls
const hook = (p, k, x, y, m = 1, z = 1) => k.Ln(p.raw(["M", x, y, "C", x, y - 26 * z, x + 8 * m * z, y - 42 * z, x + 22 * m * z, y - 40 * z]), GD, 7 * z);
// stepped Thai roof seen from the front: main gable on base y, half-width w, height h, with lower tiers each side
function thaiRoof(p, k, y, w, h, tiers = 2, { roof = OR, rim = GR, gable = "#C8342A", z = 1 } = {}) {
  const n = [];
  for (let i = tiers; i >= 1; i--) {
    const yb = y + i * h * 0.16, wb = w * (1 + i * 0.24), yt = yb - h * 0.3, wt = w * (0.55 + i * 0.2);
    n.push(k.B(p.poly([[-wb, yb], [-wt, yt], [wt, yt], [wb, yb]]), roof), k.Ln(p.raw(["M", -wb, yb, "L", wb, yb]), rim, 9 * z),
      hook(p, k, -wb, yb, -1, 0.6 * z), hook(p, k, wb, yb, 1, 0.6 * z));
  }
  n.push(k.B(p.poly([[-w, y], [0, y - h], [w, y]]), roof), k.F(p.poly([[-w * 0.66, y - 8], [0, y - h * 0.7], [w * 0.66, y - 8]]), gable),
    k.F(p.e(0, y - h * 0.28, w * 0.13), GD), k.Ln(p.raw(["M", -w - 6, y + 4, "L", 0, y - h - 4, "L", w + 6, y + 4]), GD, 10 * z),
    hook(p, k, 0, y - h - 4, 1, z), hook(p, k, -w - 6, y + 4, -1, 0.7 * z), hook(p, k, w + 6, y + 4, 1, 0.7 * z));
  return n;
}
const arch = (p, x, y0, y1, hw) => p.raw(["M", x - hw, y1, "L", x - hw, y0 + hw, "C", x - hw, y0, x + hw, y0, x + hw, y0 + hw, "L", x + hw, y1, "Z"]);

// โบสถ์ (ubosot): roof, wall
export const Temple = (o) => Put(o, (p, k) => {
  const { roof = OR, wall = WH } = o;
  return [k.B(p.rr(-176, 120, 352, 34, 6), "#E6DCC8"), k.B(p.rr(-156, 100, 312, 24, 6), "#D8CCB4"),
    k.B(p.rr(-134, -20, 268, 124, 0), wall), k.F([-104, -62, 50, 92].map((x) => p.rr(x, -10, 12, 112, 4)).join(" "), shade(wall, 0.1)),
    k.F(arch(p, 0, 4, 102, 28), GD), k.Ln(p.raw(["M", 0, 12, "L", 0, 100]), "#B8862A", 4), k.F([arch(p, -80, 26, 74, 12), arch(p, 80, 26, 74, 12)].join(" "), "#B83A2A"),
    ...thaiRoof(p, k, -10, 124, 196, 2, { roof })];
});
// เจดีย์ (bell-shaped chedi): col
export const Chedi = (o) => Put(o, (p, k) => {
  const { col = GD } = o, d = shade(col, 0.22), l = mixc(col, "#FFFFFF", 0.4);
  const rings = Array.from({ length: 6 }, (_, i) => p.rr(-24 + i * 3, -118 - i * 16, 48 - i * 6, 13, 6));
  return [k.B(p.rr(-130, 126, 260, 30, 4), shade(col, 0.08)), k.B(p.rr(-108, 100, 216, 28, 4), col), k.B(p.rr(-88, 76, 176, 26, 4), d),
    k.B(p.raw(["M", -92, 78, "C", -92, -2, -58, -60, 0, -64, "C", 58, -60, 92, -2, 92, 78, "Z"]), col),
    k.F(p.raw(["M", 30, -56, "C", 68, -38, 86, 10, 88, 78, "L", 58, 78, "C", 56, 24, 46, -18, 22, -48, "Z"]), d),
    k.F(p.raw(["M", -40, -50, "C", -66, -30, -76, 10, -78, 60, "L", -62, 60, "C", -60, 16, -52, -20, -32, -44, "Z"]), l),
    k.B(p.rr(-30, -100, 60, 36, 4), col), k.F(p.rr(-30, -86, 60, 6, 0), d),
    k.B(rings.join(" "), col), k.F(rings.filter((_, i) => i % 2).join(" "), d),
    k.B(p.poly([[-8, -204], [0, -296], [8, -204]]), col), k.F(p.e(0, -298, 7), l)];
});
// ปรางค์ (corncob tower, like the one on the riverside): col
export const Prang = (o) => Put(o, (p, k) => {
  const { col = "#E9DFC8" } = o, d = shade(col, 0.25), ac = ["#E8682A", "#3B9BD6", "#5DBB4E", "#F2C14E"], bands = [], dots = [[], [], [], []];
  for (let i = 0; i < 7; i++) {
    const y = -16 - i * 30, t = (-10 - y) / 222, hw = 66 * Math.pow(Math.cos((t * Math.PI) / 2), 0.7);
    bands.push("M", -hw, y, "L", hw, y);
    for (let j = -2; j <= 2; j++) dots[(i + j + 4) % 4].push(p.e((j * hw) / 2.6, y - 12, 4));
  }
  return [k.B(p.rr(-132, 100, 264, 40, 4), d), k.B(p.rr(-104, 70, 208, 34, 4), col),
    k.B(p.raw(["M", -66, 72, "L", -66, -10, "C", -66, -120, -30, -206, 0, -232, "C", 30, -206, 66, -120, 66, -10, "L", 66, 72, "Z"]), col),
    k.Ln(p.raw(["M", -34, 70, "L", -34, -10, "C", -34, -110, -16, -190, 0, -226, "M", 34, 70, "L", 34, -10, "C", 34, -110, 16, -190, 0, -226]), d, 4),
    k.Ln(p.raw(bands), d, 5), ...dots.map((l, i) => k.F(l.join(" "), ac[i])), k.F(arch(p, 0, 6, 70, 22), shade(col, 0.5)),
    k.Ln(p.raw(["M", 0, -232, "L", 0, -304, "M", -14, -284, "L", 14, -284]), d, 7), k.F(p.e(0, -306, 6), GD)];
});
// เรือนไทย (Thai house on stilts): col, roof
export const ThaiHouse = (o) => Put(o, (p, k) => {
  const { col = "#A0673A", roof = "#7A3E22" } = o, d = shade(col, 0.32), rd = shade(roof, 0.3), gl = [];
  for (const x of [-72, -36, 0, 36, 72]) gl.push("M", x, -76, "L", x, -204 + Math.abs(x) * 1.18);
  return [k.F([-122, -42, 42, 122].map((x) => p.rr(x - 9, 30, 18, 124, 4)).join(" "), d),
    k.Ln(p.raw(["M", -150, 34, "L", -196, 154, "M", -128, 34, "L", -174, 154, "M", -160, 64, "L", -138, 64, "M", -172, 96, "L", -150, 96, "M", -184, 128, "L", -162, 128]), d, 6),
    k.B(p.rr(-154, 18, 308, 20, 4), d), k.B(p.poly([[-112, -72], [112, -72], [126, 22], [-126, 22]]), col),
    k.Ln(p.raw([-80, -40, 0, 40, 80].flatMap((x) => ["M", x, -68, "L", x * 1.1, 18])), d, 4), k.F([p.rr(-96, -48, 44, 52, 4), p.rr(52, -48, 44, 52, 4)].join(" "), "#3A2418"),
    k.B(p.poly([[-150, -66], [0, -244], [150, -66]]), roof), k.F(p.poly([[-114, -76], [0, -210], [114, -76]]), mixc(col, "#FFFFFF", 0.12)), k.Ln(p.raw(gl), d, 4),
    k.Ln(p.raw(["M", -158, -52, "L", 0, -248, "L", 158, -52]), rd, 14),
    k.Ln(p.raw(["M", -158, -52, "C", -172, -40, -156, -24, -146, -38, "M", 158, -52, "C", 172, -40, 156, -24, 146, -38]), rd, 9)];
});
// ศาลพระภูมิ (spirit house) with a garland and a glass of red drink
export const SpiritHouse = (o) => Put(o, (p, k) => {
  const g = Array.from({ length: 11 }, (_, i) => { const x = -84 + i * 16.8; return [x, 40 + 14 * Math.sin((i / 10) * Math.PI)]; });
  return [k.B(p.rr(-14, 30, 28, 136, 4), "#E8E2D6"), k.B(p.rr(-48, 156, 96, 16, 4), "#D0C8B8"), k.B(p.rr(-98, 12, 196, 22, 6), "#C9963A"),
    k.B(p.rr(-64, -60, 128, 76, 0), "#F4E6C8"), k.F(arch(p, 0, -40, 14, 18), GD),
    k.F(g.filter((_, i) => i % 2).map(([x, y]) => p.e(x, y, 9)).join(" "), "#F06292"), k.F(g.filter((_, i) => !(i % 2)).map(([x, y]) => p.e(x, y, 9)).join(" "), "#FFA726"),
    k.F(p.rr(66, -14, 16, 28, 3), "#E53935"), k.Ln(p.raw(["M", 76, -14, "L", 84, -34]), "#FFFFFF", 3),
    ...thaiRoof(p, k, -58, 78, 128, 2, { z: 0.6 })];
});
// ศาลาไทย (open pavilion)
export const Sala = (o) => Put(o, (p, k) => [k.B(p.rr(-172, 86, 344, 30, 6), "#E6DCC8"), k.B(p.rr(-152, 68, 304, 22, 4), "#D8CCB4"),
  k.B([-130, -62, 48, 116].map((x) => p.rr(x, -14, 14, 86, 3)).join(" "), WH), k.F(p.rr(-130, 34, 260, 8, 2), shade(WH, 0.15)),
  ...thaiRoof(p, k, -14, 112, 156, 2)]);
const wheel = (p, k, x, y, r) => [k.F(p.e(x, y, r), "#2B2B3A"), k.F(p.e(x, y, r * 0.45), "#C8CCD8")];
// ตุ๊กตุ๊ก: col, roof
export const TukTuk = (o) => Put(o, (p, k) => {
  const { col = "#1E88E5", roof = "#FFC107" } = o, d = shade(col, 0.25), fr = [];
  for (let i = 0; i < 15; i++) fr.push(p.poly([[-130 + i * 19, -90], [-120 + i * 19, -74], [-111 + i * 19, -90]]));
  return [k.F(p.rr(0, -30, 124, 28, 8), "#C62828"), k.B(p.rr(-30, -6, 182, 82, 22), col),
    k.B(p.poly([[-170, 66], [-160, 10], [-120, -4], [-40, -4], [-40, 66]]), col), k.F(p.rr(-160, 40, 300, 10, 5), d),
    k.Ln(p.raw(["M", -150, 6, "L", -128, -100, "M", -36, -4, "L", -36, -100, "M", 140, -6, "L", 140, -100]), "#3A3A4A", 8),
    k.F(p.poly([[-146, 2], [-126, -92], [-96, -92], [-104, 2]]), "#BDE6FA"),
    k.B(p.raw(["M", -144, -96, "C", -130, -130, 122, -130, 154, -110, "L", 154, -90, "L", -144, -88, "Z"]), roof), k.F(fr.join(" "), shade(roof, 0.15)),
    k.F(p.e(-166, 30, 7, 10), "#FFF3B0"), ...wheel(p, k, -120, 76, 30), ...wheel(p, k, 102, 76, 32)];
});
// เรือหางยาว (longtail boat): col, canopy
export const LongtailBoat = (o) => Put(o, (p, k) => {
  const { col = "#8A5A3C", canopy = true } = o, d = shade(col, 0.3);
  return [k.Ln(p.raw(["M", 140, -18, "L", 250, 40]), "#6A6E7E", 6), k.F(p.poly([[242, 28], [262, 28], [258, 60], [246, 60]]), "#9AA3BC"),
    ...(canopy ? [k.Ln(p.raw(["M", -60, -4, "L", -60, -64, "M", 70, -4, "L", 70, -64]), "#5A3A26", 5), k.F(p.rr(-82, -78, 176, 16, 6), "#2E7BD6")] : []),
    k.B(p.raw(["M", -196, -86, "C", -176, -20, -140, 30, -96, 36, "L", 136, 36, "C", 152, 30, 160, 14, 160, -4, "L", -150, -4, "C", -168, -24, -182, -54, -196, -86, "Z"]), col),
    k.Ln(p.raw(["M", -196, -86, "C", -182, -54, -168, -24, -150, -4, "L", 160, -4]), d, 8), k.F(p.rr(-130, 14, 266, 8, 4), mixc(col, "#FFFFFF", 0.25)),
    k.B(p.rr(116, -42, 50, 34, 8), "#5A5E6E"),
    k.Ln(p.raw(["M", -194, -80, "C", -206, -64, -204, -48, -214, -36]), "#F06292", 6), k.Ln(p.raw(["M", -192, -76, "C", -198, -60, -192, -46, -198, -32]), "#FFC107", 6),
    k.Ln(p.raw(["M", -190, -72, "C", -188, -58, -180, -46, -182, -32]), "#5DBB4E", 6), k.F(p.e(-196, -88, 9), "#FFA726")];
});
// สองแถว (songthaew): col
export const Songthaew = (o) => Put(o, (p, k) => {
  const { col = "#D63A3A" } = o, d = shade(col, 0.25);
  return [k.B(p.rr(-40, -96, 210, 166, 12), col), k.F(p.rr(-50, -110, 232, 22, 8), d),
    k.F([0, 56, 112].map((x) => p.rr(x - 14, -76, 44, 54, 8)).join(" "), "#FDE7C8"),
    k.B(p.raw(["M", -36, 70, "L", -36, -64, "L", -104, -64, "C", -120, -64, -128, -40, -132, -10, "L", -176, 2, "C", -186, 6, -188, 30, -188, 70, "Z"]), col),
    k.F(p.poly([[-46, -54], [-100, -54], [-118, -14], [-46, -14]]), "#BDE6FA"), k.F(p.rr(-188, 40, 370, 10, 4), d), k.F(p.e(-182, 22, 6, 9), "#FFF3B0"),
    ...wheel(p, k, -124, 74, 30), ...wheel(p, k, 118, 74, 30)];
});
// รถไฟฟ้า (elevated train on its track, no branding): col (stripe)
export const Skytrain = (o) => Put(o, (p, k) => {
  const { col = "#2E9E5B" } = o, b = "#F4F6FA";
  return [k.B(p.rr(-36, 62, 72, 110, 4), "#B8BCC8"), k.B(p.rr(-184, 40, 368, 26, 4), "#9AA0B0"),
    k.B(p.raw(["M", -170, 36, "L", -170, -40, "C", -170, -70, -150, -82, -118, -82, "L", 172, -82, "L", 172, 36, "Z"]), b),
    k.F(p.rr(-170, 6, 342, 14, 0), col), k.F(p.poly([[-168, -18], [-160, -60], [-132, -72], [-122, -72], [-122, -18]]), "#2B3A5E"),
    k.F([-96, -40, 40, 96].map((x) => p.rr(x, -64, 40, 40, 8)).join(" "), "#7FB8E0"), k.F([p.rr(-8, -66, 28, 98, 4), p.rr(146, -66, 22, 98, 4)].join(" "), shade(b, 0.14))];
});
// ธงชาติไทย (waving flag on a pole): wave
export const ThaiFlag = (o) => Put(o, (p, k) => {
  const { wave = 14 } = o, x0 = -90, x1 = 150, y0 = -160, hh = 150, cols = ["#E53935", "#FFFFFF", "#2B3A8C", "#FFFFFF", "#E53935"];
  const strip = (a, b) => p.raw(["M", x0, a, "C", x0 + 80, a - wave, x0 + 160, a + wave, x1, a, "L", x1, b, "C", x0 + 160, b + wave, x0 + 80, b - wave, x0, b, "Z"]);
  const n = [k.Ln(p.raw(["M", -100, -176, "L", -100, 170]), "#9AA3BC", 10), k.F(p.e(-100, -182, 12), GD), k.B(strip(y0, y0 + hh), cols[0])];
  let y = y0;
  [1, 1, 2, 1, 1].forEach((h, i) => { const b = y + (hh * h) / 6; n.push(k.F(strip(y, b), cols[i])); y = b; });
  return n;
});

// ---------------------------------------------------------------- Thai backdrops
const tn = (t) => ({ dusk: "dusk", night: "night" })[t] ?? "flat";
// ต้นตาล (sugar palm): straight trunk, round fan crown
const sugarPalm = (x, y, h, time) => {
  const c = tint("#3E7D3A", time), r = 74, lv = [], tips = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI, ex = x + Math.cos(a) * r, ey = y - h + Math.sin(a) * r * 0.85; lv.push("M", x, y - h, "L", ex, ey); tips.push(p0.e(ex, ey, 20, 16)); }
  return [L(p0.raw(["M", x, y, "L", x, y - h]), tint("#6B4A33", time), 14), L(p0.raw(lv), c, 14), P(tips.join(" "), c), P(p0.e(x, y - h, 30), shade(c, 0.2))];
};
// 1. temple courtyard (thai.temple)
export function ThaiTemple({ time = "day", seed = 22, dur = 10 }) {
  const tone = tn(time);
  return [...SkyFill({ time, y: 1250, seed, dur }), SkyLight({ time, x: 840, y: 340, s: 0.7 }), ...[clouds(time, seed, [230, 420, 600])].flat(),
    P(ridge(1130, 30, seed, 10), tint("#4E8F5A", time)), Tree({ x: 40, y: 1040, s: 1.4, enter: "none", tone }), Tree({ x: 1050, y: 1060, s: 1.2, enter: "none", tone }),
    Chedi({ x: 150, y: 975, s: 1.0, enter: "none", tone }), Chedi({ x: 940, y: 1010, s: 0.8, enter: "none", tone }),
    Temple({ x: 540, y: 1000, s: 1.8, enter: "none", tone }),
    P(p0.rr(-O, 1262, W + 2 * O, H + O - 1262, 0), tint("#E9DFCC", time)), P(p0.poly([[460, 1262], [620, 1262], [800, H + O], [280, H + O]]), tint("#F6F0E2", time)),
    L(p0.raw([1340, 1450, 1600, 1790].flatMap((y) => ["M", -O, y, "L", W + O, y])), tint("#D6C9B0", time), 4)];
}
// 2. rice paddies with sugar palms and a field hut (thai.ricefield)
export function RiceField({ time = "day", seed = 21, dur = 10, buffalo = true }) {
  const bands = [[1090, "#A8D45A"], [1190, "#8CC63F"], [1310, "#B5DB6A"], [1450, "#7DB83A"], [1620, "#9CCB4A"], [1800, "#86C03E"]], tuft = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const x = -20 + i * 82 + (j % 2) * 40, y = 1700 + j * 70; tuft.push("M", x, y, "L", x - 10, y - 34, "M", x, y, "L", x + 10, y - 34, "M", x, y, "L", x, y - 40); }
  const hut = [L(p0.raw(["M", 650, 1180, "L", 650, 1110, "M", 750, 1180, "L", 750, 1110]), tint("#6B4A33", time), 8), P(p0.rr(636, 1104, 128, 12, 4), tint("#8A5A3C", time)),
    P(p0.poly([[620, 1110], [700, 1040], [780, 1110]]), tint("#C9A56A", time))];
  const n = [...SkyFill({ time, y: 1060, seed, dur }), SkyLight({ time, x: 780, y: 500 }), ...[clouds(time, seed, [240, 460, 660])].flat(),
    P(ridge(960, 70, seed, 6), tint("#9DB4DE", time)), P(ridge(1050, 24, seed + 1, 12), tint("#4E8F5A", time)),
    ...sugarPalm(160, 1120, 440, time), ...sugarPalm(262, 1110, 360, time), ...sugarPalm(930, 1120, 400, time)];
  bands.forEach(([y, col], i) => {
    n.push(P(ridge(y, 10, seed + 10 + i, 5), tint(col, time)), L(ridge(y, 10, seed + 10 + i, 5), tint("#C9B07A", time), 7));
    if (i === 1) n.push(...hut);
    if (i === 3 && buffalo) n.push(Buffalo({ x: 380, y: 1470, s: 0.7, enter: "none", tone: tn(time) }));
  });
  return [...n, L(p0.raw(tuft), tint("#5E9B2E", time), 6)];
}
// แม่ค้าพายเรือ: a vendor boat with fruit and a straw ngob hat
const vendorBoat = (x, y, m, time, seed) => {
  const q = pen(x, y, m), c = (col) => tint(col, time), R = rng(seed), fr = ["#FFC107", "#E53935", "#7CB342", "#FF8A3D", "#8E5BD6"];
  return [L(q.raw(["M", 40, -40, "L", 150, 46]), c("#6B4A33"), 6), P(q.rr(-20, -92, 40, 72, 14), c("#3B4A8A")), P(q.e(0, -102, 16), c("#E8B48A")),
    P(q.poly([[-56, -98], [0, -136], [56, -98]]), c("#E0C080")), L(q.raw(["M", -56, -98, "L", 56, -98]), c("#B8964E"), 4),
    ...Array.from({ length: 8 }, (_, i) => P(q.e(-120 + i * 22 + (i > 3 ? 60 : 0), -12 - R() * 10, 13), c(fr[i % 5]))),
    P(q.raw(["M", -156, -12, "C", -120, 34, 120, 34, 156, -12, "Z"]), c("#5A3A26")), L(q.raw(["M", -156, -12, "L", 156, -12]), c("#3A2418"), 6)];
};
// 3. floating market canal (thai.floatingmarket)
export function FloatingMarket({ time = "day", seed = 23, dur = 10 }) {
  const tone = tn(time), wy = 1120, R = rng(seed), rip = [];
  for (let i = 0; i < 22; i++) { const x = -100 + R() * (W + 200), y = wy + 40 + R() * 760; rip.push("M", x, y, "Q", x + 30, y - 10, x + 60, y); }
  return [...SkyFill({ time, y: 1000, seed, dur }), SkyLight({ time, x: 540, y: 360, s: 0.6 }), ...[clouds(time, seed, [220, 420, 600])].flat(),
    P(ridge(960, 34, seed, 10), tint("#4E8F5A", time)), Tree({ kind: "palm", x: 420, y: 820, s: 1.1, enter: "none", tone }), Tree({ x: 680, y: 880, s: 1.0, enter: "none", tone }),
    ThaiHouse({ x: 150, y: 960, s: 1.1, enter: "none", tone }), ThaiHouse({ x: 950, y: 980, s: 1.0, flip: -1, enter: "none", tone, col: "#8A5A3C" }),
    grad(-O, wy, W + 2 * O, H + O - wy, [tint("#86A866", time), tint("#5E8048", time), tint("#46633A", time)]), L(p0.raw(rip), "#FFFFFF50", 5),
    ...vendorBoat(390, 1320, 0.9, time, seed), ...vendorBoat(760, 1540, 1.1, time, seed + 1), ...vendorBoat(270, 1790, 1.35, time, seed + 2)];
}
// 4. the big river at dusk with prangs on the far bank (thai.river)
export function River({ time = "dusk", seed = 24, dur = 10 }) {
  const tone = tn(time), hy = 1100, R = rng(seed), gl = [];
  for (let i = 0; i < 14; i++) gl.push(p0.rr(300 - 60 + R() * 120 - (i % 3) * 20, hy + 26 + i * 44, 90 - (i % 3) * 24, 9, 4));
  return [...SkyFill({ time, y: hy, seed, dur }), SkyLight({ time, x: 300, y: hy - 300 }), ...[clouds(time, seed, [260, 480, 700])].flat(),
    P(ridge(1030, 26, seed, 12), tint("#3E6B4A", time)),
    Prang({ x: 430, y: 960, s: 0.6, enter: "none", tone }), Prang({ x: 860, y: 960, s: 0.6, enter: "none", tone }), Prang({ x: 650, y: 840, s: 1.25, enter: "none", tone }),
    P(p0.rr(-O, 1050, W + 2 * O, 56, 0), tint("#8A7A5A", time)),
    grad(-O, hy, W + 2 * O, H + O - hy, [tint("#4A86B8", time), tint("#2C5E8E", time), tint("#1E4570", time)], [0, 0.4, 1]), P(gl.join(" "), time === "day" ? "#FFFFFF50" : "#FFE2B070"),
    LongtailBoat({ x: 860, y: 1200, s: 0.5, flip: -1, enter: "none", tone }), LongtailBoat({ x: 430, y: 1400, s: 1.1, enter: "none", tone })];
}
// limestone karst island
const karst = (x, y, w, h, rock, green) => [P(p0.raw(["M", x - w, y, "C", x - w * 1.05, y - h * 0.6, x - w * 0.7, y - h, x - w * 0.1, y - h, "C", x + w * 0.6, y - h, x + w * 0.95, y - h * 0.7, x + w, y, "Z"]), rock),
  L(p0.raw([-0.5, -0.1, 0.3, 0.6].flatMap((f) => ["M", x + f * w, y - h * 0.7, "L", x + f * w * 1.1, y - h * 0.2])), shade(rock, 0.15), 6),
  P([p0.e(x - w * 0.12, y - h * 0.9, w * 0.58, h * 0.11), p0.e(x + w * 0.38, y - h * 0.8, w * 0.42, h * 0.1), p0.e(x - w * 0.6, y - h * 0.66, w * 0.3, h * 0.08)].join(" "), green)];
// 5. Andaman sea: karst islands, turquoise water, a longtail boat (thai.andaman)
export function Andaman({ time = "day", seed = 25, dur = 10 }) {
  const tone = tn(time), hy = 1060, R = rng(seed), wv = [];
  for (let i = 0; i < 20; i++) { const x = -100 + R() * (W + 200), y = hy + 40 + R() * 500; wv.push("M", x, y, "Q", x + 30, y - 10, x + 60, y); }
  return [...SkyFill({ time, y: hy, seed, dur }), SkyLight({ time, x: 220, y: 420, s: 0.8 }), ...[clouds(time, seed, [250, 460, 680])].flat(),
    ...karst(560, hy + 10, 90, 230, tint("#9FB2CC", time), tint("#8FB4A8", time)), ...karst(130, hy + 10, 90, 260, tint("#A39A86", time), tint("#4E8F5A", time)),
    ...karst(330, hy + 14, 140, 430, tint("#A39A86", time), tint("#4E8F5A", time)), ...karst(870, hy + 20, 210, 690, tint("#948A76", time), tint("#3E7D4A", time)),
    grad(-O, hy, W + 2 * O, H + O - hy, [tint("#4FD6D2", time), tint("#22A8C8", time), tint("#167FA8", time)], [0, 0.35, 1]), L(p0.raw(wv), "#FFFFFF60", 5),
    LongtailBoat({ x: 560, y: 1330, s: 1.0, enter: "none", tone }),
    P(p0.raw(["M", -O, 1640, "C", 300, 1580, 700, 1660, W + O, 1600, "L", W + O, H + O, "L", -O, H + O, "Z"]), tint("#F2D9A6", time)),
    L(p0.raw(["M", -O, 1632, "C", 300, 1572, 700, 1652, W + O, 1592]), "#FFFFFFB0", 14), Tree({ kind: "palm", x: 130, y: 1590, s: 1.5, flip: -1, enter: "none", tone })];
}
