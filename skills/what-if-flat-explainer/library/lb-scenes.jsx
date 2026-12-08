// lb-scenes.jsx - ready-made full-screen backdrops. Every scene takes ({dur = 10, seed, time}) and returns nodes
// drawn 700 px past every screen edge, so push-ins and dive/pullback portals never show an edge.
// time = day | dawn | dusk | night recolours sky, light and ground. Put props and characters on top.
import { W, H, rng, mixc, shade, smooth, f3, polyl, pen, P, L, Glow } from "./lb-kit.jsx";
import { TA } from "./ui.jsx";
import { Stars, Skyline, VSpace } from "./violet.jsx";
import { DuskSky, StreakClouds, DCity, Water, EarthLimb, D, Moon as DMoon } from "./dusk.jsx";
import { Cloud, Tree, Cactus, Fish } from "./lb-nature.jsx";
import { Building } from "./lb-city.jsx";
import { Sun } from "./lb-space.jsx";
import { Iceberg } from "./lb-disaster.jsx";
import { Flask, TestTube, Microscope } from "./lb-science.jsx";
import { Mug } from "./lb-home.jsx";
import { Office, Chair, Desk } from "./violet.jsx";
import { Clock } from "./props.jsx";

export const O = 700, p0 = pen(0, 0, 1);
export const SKY = { day: ["#3A86DA", "#78C0F2", "#D2EEFF"], dawn: ["#3B4C9E", "#E79BB0", "#FFD9A8"], dusk: [D.sky0, D.sky2, D.horizon], night: ["#141A45", "#2B3278", "#4A4F9E"] };
const TINT = { dawn: ["#FFB08A", 0.12], dusk: ["#3A2D63", 0.32], night: ["#1B2160", 0.48] };
export const tint = (col, time) => (TINT[time] ? mixc(col, TINT[time][0], TINT[time][1]) : col);
export const grad = (x, y, w, h, cols, stops = [0, 0.6, 1]) => <rect x={x} y={y} width={w} height={h} fill={{ kind: "linear", angle: 180, stops: cols.map((c, i) => ({ offset: stops[i], color: c })) }} />;
export const full = (col) => <rect x={-O} y={-O} width={W + 2 * O} height={H + 2 * O} fill={col} />;
export const ridge = (y, amp, seed, n = 9, x0 = -O, x1 = W + O, bottom = H + O) => {
  const R = rng(seed), pts = [];
  for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y + (R() - 0.5) * 2 * amp]);
  const a = ["M", x0, bottom, "L", pts[0][0], pts[0][1]];
  for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i]; a.push("C", px + (qx - px) / 2, py, px + (qx - px) / 2, qy, qx, qy); }
  return p0.raw(a.concat(["L", x1, bottom, "Z"]));
};
// sky gradient (+ stars at dusk and night) down to y
export function SkyFill({ time = "day", y = H + O, seed = 3, dur = 10 }) {
  const c = SKY[time] ?? SKY.day;
  return [grad(-O, -O, W + 2 * O, y + O + 40, c), time === "night" || time === "dusk" ? Stars({ n: time === "night" ? 110 : 50, seed, area: [-O, -O, W + 2 * O, (y + O) * 0.55], dur }) : null];
}
// the sun, the moon or a horizon glow for the time of day
export function SkyLight({ time = "day", x = 790, y = 420, s = 0.8 }) {
  if (time === "night") return DMoon({ cx: x, cy: y, r: 95 * s * 1.2, halo: 0.35 });
  if (time === "dusk") return Glow({ cx: x, cy: y + 300, r: 520, color: D.horizon, a: 0.45 });
  return Sun({ x, y, s, enter: "none", col: time === "dawn" ? "#FFB45A" : "#FFD24A" });
}
export const clouds = (time, seed, ys = [260, 520, 760]) => {
  if (time === "dusk") return StreakClouds({ rows: [[ys[1], -80, 560], [ys[1] + 90, 420, 900], [ys[2], 80, 420]], seed });
  const R = rng(seed + 5), col = time === "night" ? "#5A64A8" : time === "dawn" ? "#FFE3D6" : "#FFFFFF";
  return ys.map((y, i) => Cloud({ x: [220, 830, 500][i % 3] + (R() - 0.5) * 180, y, s: 0.7 + R() * 0.6, enter: "none", col, a: time === "night" ? 0.6 : 0.95 }));
};

// 1. open sky (sky.open)
export const OpenSky = ({ time = "day", seed = 3, dur = 10 }) => [...SkyFill({ time, seed, dur }), SkyLight({ time }), ...[clouds(time, seed)].flat()];
// 2. city street by day or night (city.day)
export function CityDay({ time = "day", seed = 4, dur = 10, gy = 1320 }) {
  const R = rng(seed), b = [], cols = ["#5A6FB0", "#7A8CC8", "#4E8FB8", "#8A79C0", "#5D9C9A"];
  for (let x = -120; x < W + 160; x += 150 + R() * 40) {
    const floors = 5 + Math.floor(R() * 9), h = floors * 40 + 30, w = 130 + R() * 60;
    b.push(Building({ x, y: gy - h / 2, floors, w, col: tint(cols[Math.floor(R() * cols.length)], time), lit: time === "night" || time === "dusk" ? 0.5 : 0, win: "#FFD58A",
      off: time === "day" || time === "dawn" ? "#BFE3F7" : "#2E3770", enter: "none", seed: seed + x }));
  }
  return [...SkyFill({ time, y: gy, seed, dur }), SkyLight({ time, y: 330 }), ...[clouds(time, seed, [220, 420, 600])].flat(),
    ...[Skyline({ y: gy - 120, x0: -O, x1: W + O, seed: seed + 3, col: tint("#9DB3E0", time), lit: time === "night" ? 0.25 : 0 })].flat(), ...b,
    <rect x={-O} y={gy} width={W + 2 * O} height={H + O - gy} fill={tint("#4A4F6B", time)} />, <rect x={-O} y={gy} width={W + 2 * O} height={40} fill={tint("#9AA3BC", time)} />,
    L(p0.raw(Array.from({ length: 12 }, (_, i) => ["M", -O + i * 220, gy + 260, "L", -O + i * 220 + 110, gy + 260]).flat()), tint("#F2F4FA", time), 14)];
}
// 3. open sea (nature.ocean)
export function Ocean({ time = "day", seed = 5, dur = 10, hy = 1050 }) {
  const R = rng(seed), w = [];
  for (let i = 0; i < 26; i++) { const x = -O + R() * (W + 2 * O), y = hy + 40 + R() * (H + O - hy); w.push("M", x, y, "Q", x + 30, y - 12, x + 60, y); }
  const refl = Array.from({ length: 12 }, (_, i) => p0.rr(790 - 70 + (i % 3) * 20, hy + 30 + i * 46, 100 - (i % 3) * 30, 10, 5)).join(" ");
  return [...SkyFill({ time, y: hy, seed, dur }), SkyLight({ time, y: hy - 330 }), ...[clouds(time, seed, [260, 480, 700])].flat(),
    grad(-O, hy, W + 2 * O, H + O - hy, [tint("#3A97E8", time), tint("#1F64B4", time), tint("#13457E", time)], [0, 0.4, 1]),
    P(refl, time === "night" ? "#F6EBD060" : "#FFF1C270"), L(p0.raw(w), "#FFFFFF60", 6)];
}
// 4. beach with a palm (nature.beach)
export function Beach({ time = "day", seed = 6, dur = 10 }) {
  return [...Ocean({ time, seed, dur, hy: 900 }),
    P(p0.raw(["M", -O, 1260, "C", 200, 1200, 600, 1300, W + O, 1230, "L", W + O, H + O, "L", -O, H + O, "Z"]), tint("#F2D49B", time)),
    L(p0.raw(["M", -O, 1250, "C", 200, 1190, 600, 1290, W + O, 1220]), "#FFFFFFB0", 16),
    Tree({ kind: "palm", x: 170, y: 1160, s: 1.7, enter: "none" }), Tree({ kind: "palm", x: 980, y: 1300, s: 1.2, flip: -1, enter: "none" })];
}
// 5. forest of pines on rolling hills (nature.forest)
export function Forest({ time = "day", seed = 7, dur = 10 }) {
  const R = rng(seed), layers = [[1150, "#8CC79A", 0.45], [1330, "#4E9B66", 0.7], [1560, "#2F7A4E", 1.05]], n = [...SkyFill({ time, y: 1250, seed, dur }), SkyLight({ time }), ...[clouds(time, seed)].flat()];
  for (const [y, col, s] of layers) {
    for (let x = -120; x < W + 120; x += 150 * s + R() * 60 * s) n.push(Tree({ kind: "pine", x, y: y - 120 * s, s, enter: "none", col: tint(shade(col, 0.15), time) }));
    n.push(P(ridge(y, 26, seed + y), tint(col, time)));
  }
  return n;
}
// 6. desert dunes (nature.desert)
export function Desert({ time = "day", seed = 8, dur = 10 }) {
  return [...SkyFill({ time, y: 1200, seed, dur }), SkyLight({ time, x: 300, y: 560, s: 1.2 }),
    P(ridge(1180, 50, seed, 5), tint("#F5CF8E", time)), Cactus({ x: 820, y: 1170, s: 0.7, enter: "none" }),
    P(ridge(1380, 60, seed + 1, 4), tint("#E8B26A", time)), Cactus({ x: 200, y: 1420, s: 1.1, enter: "none", flip: -1 }), P(ridge(1640, 50, seed + 2, 4), tint("#D2924E", time))];
}
// 7. mountain range (nature.mountains)
export function Mountains({ time = "day", seed = 9, dur = 10 }) {
  const peaks = (y, n, h, sd) => { const R = rng(sd), pts = [[-O, H + O]]; for (let i = 0; i <= n; i++) { const x = -O + ((W + 2 * O) * i) / n; pts.push([x - 60, y + R() * 80], [x + 40, y - h * (0.6 + R() * 0.5)]); } pts.push([W + O, y], [W + O, H + O]); return p0.poly(pts); };
  return [...SkyFill({ time, y: 1300, seed, dur }), SkyLight({ time, x: 300, y: 420 }), ...[clouds(time, seed, [300, 560, 820])].flat(),
    P(peaks(1050, 7, 420, seed), tint("#B5C4E6", time)), P(peaks(1250, 6, 380, seed + 1), tint("#6E7FB0", time)), P(ridge(1500, 40, seed + 2, 6), tint("#5E9B6E", time))];
}
// 8. polar sea and ice (nature.polar)
export function Polar({ time = "day", seed = 10, dur = 10 }) {
  return [...SkyFill({ time, y: 1120, seed, dur }), SkyLight({ time, y: 520 }), grad(-O, 1120, W + 2 * O, 400, [tint("#2F6FB8", time), tint("#1E4F8E", time), tint("#173E73", time)]),
    Iceberg({ x: 260, y: 1150, s: 1, enter: "none" }), Iceberg({ x: 860, y: 1170, s: 0.6, enter: "none", flip: -1 }),
    P(ridge(1420, 40, seed, 6), tint("#F2FAFF", time)), P(ridge(1560, 30, seed + 1, 5), tint("#D5ECF8", time))];
}
// 9. underwater (nature.underwater)
export function Underwater({ seed = 11, dur = 10, fish = true }) {
  const R = rng(seed), rays = Array.from({ length: 6 }, (_, i) => { const x = -100 + i * 230; return p0.poly([[x, -O], [x + 90, -O], [x + 300, 1500], [x + 120, 1500]]); }).join(" ");
  const bub = Array.from({ length: 24 }, () => p0.e(R() * W, 200 + R() * 1400, 6 + R() * 16)).join(" "), weed = [];
  for (let i = 0; i < 9; i++) { const x = -40 + i * 140 + R() * 40; weed.push("M", x, H + 100, "C", x - 40, 1500, x + 40, 1400, x, 1200 + R() * 200); }
  return [grad(-O, -O, W + 2 * O, H + 2 * O, ["#47B8E8", "#1F78B8", "#0B3A6E"], [0, 0.45, 1]), P(rays, "#FFFFFF14"), L(p0.raw(weed), "#2FA36A", 26),
    P(ridge(1680, 30, seed, 5), "#C9A86A"), <path d={bub} x={0} y={0} width={W} height={H} stroke={{ width: 4, color: "#FFFFFF80" }} />,
    fish ? Fish({ x: 300, y: 700, s: 0.6, enter: "none" }) : null, fish ? Fish({ x: 780, y: 1050, s: 0.45, enter: "none", col: "#FFD84A" }) : null];
}
// 10. kitchen (indoor.kitchen)
export function Kitchen({ time = "day" }) {
  const win = SKY[time] ?? SKY.day, wood = "#C98B4E", door = "#E0A866";
  const pot = [L(p0.raw(["M", 610, 1080, "C", 590, 1040, 630, 1010, 610, 970, "M", 670, 1080, "C", 650, 1040, 690, 1010, 670, 970]), "#FFFFFF90", 10),
    P(p0.rr(548, 1112, 24, 14, 6) + " " + p0.rr(748, 1112, 24, 14, 6), "#3A3A4A"), P(p0.rr(560, 1100, 200, 140, 26), "#D84A3A"), P(p0.rr(560, 1100, 200, 24, 10), "#B83A2E"),
    P(p0.e(660, 1098, 108, 16), "#E8E2D6"), P(p0.e(660, 1080, 16, 9), "#3A3A4A")];
  const jars = [[830, "#F2C14E", 70], [900, "#E8682A", 56], [966, "#7CB342", 64]].map(([x, col, h]) => [P(p0.rr(x - 26, 640 - h, 52, h, 12), "#FFFFFFB0"),
    P(p0.rr(x - 22, 640 - h * 0.7, 44, h * 0.7 - 4, 10), col), P(p0.rr(x - 28, 632 - h, 56, 14, 5), "#8A5A3C")]).flat();
  return [full("#F6E3C4"), P(p0.rr(-O, 0, W + 2 * O, 420, 0), "#EDD3AA"),
    // upper cabinets: a row of doors with knobs and a shadow line under them
    P(p0.rr(-O, -O, W + 2 * O, O + 360, 0), wood), P(Array.from({ length: 6 }, (_, i) => p0.rr(14 + i * 178, 20, 164, 310, 14)).join(" "), door),
    L(p0.raw(Array.from({ length: 6 }, (_, i) => ["M", 40 + i * 178, 46, "L", 40 + i * 178, 300]).flat()), "#F2C48A", 8),
    P(Array.from({ length: 6 }, (_, i) => p0.e(i % 2 ? 30 + i * 178 : 160 + i * 178, 290, 9)).join(" "), "#6B4A33"), P(p0.rr(-O, 360, W + 2 * O, 18, 0), "#D9B98C"),
    P(p0.rr(330, 420, 420, 380, 16), "#8A5A3C"), grad(350, 440, 380, 340, win), L(p0.raw(["M", 540, 440, "L", 540, 780, "M", 350, 610, "L", 730, 610]), "#8A5A3C", 14),
    ...jars, P(p0.rr(790, 640, 270, 18, 6), "#8A5A3C"), P(p0.rr(800, 658, 16, 40, 4) + " " + p0.rr(1030, 658, 16, 40, 4), "#6B4A33"),
    L(p0.raw(Array.from({ length: 14 }, (_, i) => ["M", -O, 880 + i * 60, "L", W + O, 880 + i * 60]).flat()), "#E5CBA0", 4),
    ...pot, P(p0.rr(300, 1180, 160, 60, 10), "#E9C08A"), P(p0.e(340, 1176, 22, 10) + " " + p0.e(400, 1178, 26, 11), "#7CB342"),
    P(p0.rr(-O, 1240, W + 2 * O, 40, 0), "#6B4A33"), P(p0.rr(-O, 1280, W + 2 * O, 640 + O, 0), wood),
    P(Array.from({ length: 6 }, (_, i) => p0.rr(20 + i * 180, 1330, 160, 300, 12)).join(" "), "#B87A40"), P(Array.from({ length: 6 }, (_, i) => p0.rr(80 + i * 180, 1360, 40, 10, 5)).join(" "), "#F2E2C4"),
    P(p0.rr(-60, 560, 280, 760, 24), "#E9EEF6"), P(p0.rr(-60, 830, 280, 12, 0), "#B8C0D2"), P(p0.rr(170, 640, 14, 120, 7) + " " + p0.rr(170, 900, 14, 160, 7), "#9AA3BC")];
}
// 10b. office, furnished (indoor.office): the violet Office room + wall clock, poster, plant, chair and desk.
// who = nodes drawn between the chair and the desk (a seated character); chair = false leaves it out.
export function OfficeFull({ seed = 12, dur = 10, chair = true, who = null, monitor = true, mx = 800 }) {
  const leaf = [[-40, -150, 30, 70], [40, -150, 30, 70], [-70, -90, 26, 60], [70, -90, 26, 60], [0, -190, 30, 74]].map(([x, y, rx, ry]) => p0.e(90 + x, 1200 + y, rx, ry)).join(" ");
  return [...[Office({ seed })].flat(),
    P(p0.rr(712, 692, 236, 176, 12), "#3B6FB6"), P(p0.rr(724, 704, 212, 152, 6), "#FFFFFF"),
    P([0, 1, 2, 3].map((i) => p0.rr(750 + i * 44, 830 - (i + 1) * 26, 30, (i + 1) * 26, 4)).join(" "), "#E2678A"),
    Clock({ cx: 262, cy: 960, r: 66, dur, turns: 0 }),
    P(leaf, "#3FA37A"), L(p0.raw(["M", 90, 1220, "L", 90, 1030, "M", 90, 1180, "L", 40, 1080, "M", 90, 1180, "L", 140, 1080]), "#2E8B57", 8), P(p0.rr(40, 1200, 100, 140, 16), "#E2678A"),
    chair ? Chair({ x: 540, y: 1080, s: 0.9 }) : null, who,
    ...[Desk({ y: 1330, monitor, mx })].flat(), Mug({ x: 300, y: 1282, s: 0.32, enter: "none", col: "#4E61B6", steam: false })];
}
// 11. science lab (indoor.lab)
export function Lab({ seed = 12 }) {
  return [full("#DDEBF2"), P(p0.rr(-O, 1300, W + 2 * O, 620 + O, 0), "#B8C9D6"), P(p0.rr(-O, 560, W + 2 * O, 24, 0), "#9AB0C2"),
    Flask({ x: 200, y: 470, s: 0.55, enter: "none", liquid: "#FF6B9A" }), TestTube({ x: 400, y: 470, s: 0.5, enter: "none" }), Flask({ x: 620, y: 470, s: 0.55, enter: "none", liquid: "#FFC93C" }), TestTube({ x: 820, y: 470, s: 0.5, enter: "none", liquid: "#3CCFB4" }),
    P(p0.rr(-O, 1180, W + 2 * O, 60, 0), "#3A4A66"), P(p0.rr(-O, 1240, W + 2 * O, 460, 0), "#5A6E8C"),
    Microscope({ x: 760, y: 1070, s: 0.75, enter: "none" }), Flask({ x: 260, y: 1100, s: 0.6, enter: "none" })];
}
// 12. classroom with a chalkboard: board (text, chalk)
export function Classroom({ board = "", size = 92 }) {
  return [full("#E8E2D0"), P(p0.rr(40, 300, 1000, 640, 20), "#8A5A3C"), P(p0.rr(64, 324, 952, 592, 10), "#2F5C4A"), P(p0.rr(40, 930, 1000, 30, 8), "#6B4A33"),
    board ? <text x={100} y={420} width={880} align="center" typography={TA(board, 800)} fontWeight={800} fontSize={size} color="#F4F1E6" lineHeight={1.35}>{board}</text> : null,
    P(p0.rr(-O, 1340, W + 2 * O, 580 + O, 0), "#C9A06A"), P(p0.rr(620, 1180, 420, 60, 10), "#8A5A3C"), P(p0.rr(640, 1240, 380, 260, 8), "#A0703F")];
}
// 13. studio backdrop for data and infographics: col
export function Studio({ col = "#22305E", seed = 13 }) {
  const g = []; for (let i = -6; i < 20; i++) g.push("M", i * 90, -O, "L", i * 90, H + O); for (let j = -8; j < 30; j++) g.push("M", -O, j * 90, "L", W + O, j * 90);
  return [full(shade(col, 0.3)), <rect x={-O} y={-O} width={W + 2 * O} height={H + 2 * O} fill={{ kind: "radial", stops: [{ offset: 0, color: mixc(col, "#FFFFFF", 0.18) }, { offset: 0.55, color: col }, { offset: 0.7, color: shade(col, 0.3) }] }} />,
    L(p0.raw(g), "#FFFFFF10", 2), P(p0.e(540, 1500, 520, 90), "#FFFFFF12")];
}
// 14. Earth from orbit (space.orbit)
export const Orbit = ({ seed = 4, dur = 10 }) => [VSpace({ dur, seed }), ...[EarthLimb({ cx: 540, cy: 2500, r: 1600, seed })].flat()];
// 15. dusk city over still water (city.dusk)
export const DuskCity = ({ seed = 3, dur = 10, y = 1100 }) => [...[DuskSky({ y, seed, dur })].flat(), ...[StreakClouds({ seed, dur })].flat(), ...[DCity({ y, seed })].flat(), ...[Water({ y, seed, rx: 700 })].flat()];
