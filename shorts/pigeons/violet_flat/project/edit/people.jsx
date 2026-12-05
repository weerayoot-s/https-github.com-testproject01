import { W, H, C, tf, polyD, P, E, lin, Glow } from "./lib.jsx";
const ink = "#1B0F45";
// generic round-head person, feet at (ox,oy). ~720 px tall at s=1
export function Person({ ox, oy, s = 1, fx = 1, body = C.vio, legs = "#2B2370", hair = "#2A1E5C", mood = "neutral", arm = 0, hat, blink }) {
  const T = tf(ox, oy, s, fx), o = [];
  const st = (d, w, col) => P(polyD(T, d), "#00000000", { stroke: { width: w * s, color: col, cap: "round" } });
  o.push(E(T, 0, 4, 150, 20, "#2A1D6E"));
  o.push(st([["M", -40, -240], ["L", -50, -10]], 46, legs));
  o.push(st([["M", 40, -240], ["L", 52, -10]], 46, legs));
  o.push(E(T, -60, -8, 42, 16, ink)); o.push(E(T, 62, -8, 42, 16, ink));
  // arms (arm: 0 down, 1 raised)
  const ay = -330 - arm * 160;
  o.push(st([["M", -95, -420], ["Q", -150, -330, -140 - arm * 20, ay]], 34, body));
  o.push(st([["M", 95, -420], ["Q", 150, -330 - arm * 60, 150 + arm * 30, ay - arm * 40]], 34, body));
  o.push(E(T, -140 - arm * 20, ay, 24, 24, C.skin)); o.push(E(T, 150 + arm * 30, ay - arm * 40, 24, 24, C.skin));
  // torso
  o.push(P(polyD(T, [["M", -100, -470], ["C", -120, -380, -115, -300, -95, -220], ["L", 95, -220], ["C", 115, -300, 120, -380, 100, -470], ["C", 40, -500, -40, -500, -100, -470], ["Z"]]), body));
  // head
  o.push(E(T, 0, -600, 108, 108, C.skin));
  o.push(E(T, -104, -594, 18, 26, C.skinS)); o.push(E(T, 104, -594, 18, 26, C.skinS));
  o.push(P(polyD(T, [["M", -110, -610], ["C", -112, -700, -40, -728, 10, -722], ["C", 70, -716, 116, -680, 110, -612], ["C", 70, -660, 0, -672, -110, -610], ["Z"]]), hair));
  if (hat) {
    o.push(E(T, 0, -690, 150, 24, hat));
    o.push(P(polyD(T, [["M", -90, -690], ["L", -80, -780], ["C", -30, -800, 30, -800, 80, -780], ["L", 90, -690], ["Z"]]), hat));
  }
  const ey = -600;
  if (mood === "shock") { o.push(E(T, -38, ey, 15, 18, ink)); o.push(E(T, 38, ey, 15, 18, ink)); o.push(E(T, 0, -540, 22, 26, "#7A1F45")); }
  else if (mood === "angry") {
    o.push(E(T, -38, ey, 11, 11, ink)); o.push(E(T, 38, ey, 11, 11, ink));
    o.push(st([["M", -62, -636], ["L", -18, -622]], 9, ink)); o.push(st([["M", 62, -636], ["L", 18, -622]], 9, ink));
    o.push(P(polyD(T, [["M", -36, -536], ["Q", 0, -566, 36, -536], ["Q", 0, -548, -36, -536], ["Z"]]), "#7A1F45"));
    o.push(E(T, 0, -546, 34, 16, "#7A1F45"));
  } else if (mood === "wince") {
    o.push(st([["M", -54, -604], ["L", -24, -596]], 9, ink)); o.push(st([["M", 54, -604], ["L", 24, -596]], 9, ink));
    o.push(st([["M", -30, -548], ["L", 30, -548]], 9, ink));
  } else { o.push(E(T, -38, ey, 12, 14, ink)); o.push(E(T, 38, ey, 12, 14, ink));
    o.push(P(polyD(T, [["M", -40, -556], ["Q", 0, -510, 40, -556], ["Z"]]), "#7A1F45")); }
  if (blink && mood !== "wince") { o.push(E(T, -38, -600, 21, 23, C.skin, { animate: [blink] })); o.push(E(T, 38, -600, 21, 23, C.skin, { animate: [blink] })); }
  return o;
}
// striped lucky sock, top at (x,y)
export function Sock({ x, y, s = 1, fx = 1, col = C.pink, stripe = C.yellow }) {
  const T = tf(x, y, s, fx), o = [];
  o.push(P(polyD(T, [["M", -60, 0], ["L", 60, 0], ["L", 60, 260], ["C", 60, 300, 90, 310, 150, 320], ["C", 200, 330, 210, 420, 150, 420],
    ["L", -10, 420], ["C", -60, 420, -60, 380, -60, 340], ["Z"]]), col));
  [30, 90, 150].forEach((sy) => o.push(P(polyD(T, [["M", -60, sy], ["L", 60, sy], ["L", 60, sy + 26], ["L", -60, sy + 26], ["Z"]]), stripe)));
  o.push(P(polyD(T, [["M", -70, -20], ["L", 70, -20], ["L", 70, 14], ["L", -70, 14], ["Z"]]), "#FFFFFF"));
  return o;
}
// bowling lane in perspective, day palette
export function BowlingAlley() {
  const o = [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, "#3CD9FE"], [0.55, "#8A73EF"], [1, "#6244B1"])} />];
  o.push(<Glow x={540} y={420} r={600} color="#FFFFFF" op={0.4} />);
  const I = tf(0, 0, 1, 1);
  o.push(P(polyD(I, [["M", 400, 520], ["L", 680, 520], ["L", 1120, 2000], ["L", -40, 2000], ["Z"]]), lin(180, [0, "#F6CF4E"], [1, "#F29E5D"])));
  [0.25, 0.5, 0.75].forEach((f) => o.push(P(polyD(I, [["M", 400 + 280 * f, 520], ["L", -40 + 1160 * f, 2000]]), "#00000000", { stroke: { width: 4, color: "#E08A45" } })));
  o.push(P(polyD(I, [["M", 400, 520], ["L", 380, 520], ["L", -200, 2000], ["L", -40, 2000], ["Z"]]), "#4C47AC"));
  o.push(P(polyD(I, [["M", 680, 520], ["L", 700, 520], ["L", 1280, 2000], ["L", 1120, 2000], ["Z"]]), "#4C47AC"));
  // pins
  [[540, 520], [510, 500], [570, 500], [480, 482], [540, 482], [600, 482]].forEach(([px, py]) => {
    o.push(E(I, px, py, 15, 34, "#FFFFFF")); o.push(E(I, px, py - 40, 10, 12, "#FFFFFF"));
    o.push(<rect x={px - 13} y={py - 24} width={26} height={6} fill={C.pink2} />);
  });
  return o;
}
// wood-and-violet lecture hall
export function Hall() {
  const o = [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, "#3A2C88"], [1, "#180E45"])} />];
  for (let x = -200; x < W + 200; x += 120) o.push(<rect x={x} y={0} width={110} height={1100} radius={8} fill="#4C3A8E" opacity={0.6} />);
  o.push(<rect x={140} y={180} width={800} height={480} radius={18} fill="#1F5A55" />);
  o.push(<rect x={160} y={200} width={760} height={440} radius={12} fill="#2A7A6F" />);
  o.push(<Glow x={540} y={300} r={520} color="#F3D7A0" op={0.25} />);
  o.push(<rect x={-200} y={1300} width={W + 400} height={900} fill={lin(180, [0, "#5A3C9E"], [1, "#2E2475"])} />);
  o.push(<rect x={330} y={1180} width={420} height={260} radius={14} fill="#863974" />);
  o.push(<rect x={310} y={1160} width={460} height={40} radius={10} fill="#CB4B8A" />);
  return o;
}
