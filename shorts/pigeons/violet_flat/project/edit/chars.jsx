import { C, tf, ellD, polyD, P, E, lin, rad } from "./lib.jsx";
// Flat pigeon, side view facing right. (ox,oy) = point between the feet on the ground; s = scale (1 => ~300px tall)
// mood: "neutral" | "happy" | "focused" | "shock"
export function Pigeon({ ox, oy, s = 1, fx = 1, mood = "neutral", peck = 0, blink }) {
  const T = tf(ox, oy, s, fx);
  const hx = 70 + peck * 40, hy = -205 + peck * 150; // head centre
  const out = [];
  // shadow
  out.push(E(T, 0, 2, 120, 16, "#2A1D6E"));
  // legs
  out.push(P(polyD(T, [["M", -22, -40], ["L", -28, 0], ["L", -14, 0], ["L", -10, -40], ["Z"]]), "#F07C9E"));
  out.push(P(polyD(T, [["M", 18, -40], ["L", 14, 0], ["L", 28, 0], ["L", 30, -40], ["Z"]]), "#E06A8E"));
  out.push(P(polyD(T, [["M", -44, 0], ["L", 6, 0], ["L", 4, 6], ["L", -42, 6], ["Z"]]), "#F07C9E"));
  out.push(P(polyD(T, [["M", -4, 0], ["L", 48, 0], ["L", 46, 6], ["L", -2, 6], ["Z"]]), "#E06A8E"));
  // tail
  out.push(P(polyD(T, [["M", -110, -110], ["L", -205, -80], ["L", -200, -40], ["L", -100, -70], ["Z"]]), "#4E3F9C"));
  // body
  out.push(P(ellD(T, -10, -105, 125, 82), lin(90, [0, "#B4A9EC"], [1, "#7E6CCB"])));
  // neck (iridescent)
  out.push(P(polyD(T, [["M", 30, -170], ["C", hx - 20, hy + 10, hx + 10, hy + 30, hx + 20, hy + 60],
    ["C", 120, -110, 90, -60, 40, -60], ["C", 10, -80, 10, -140, 30, -170], ["Z"]]), lin(120, [0, "#2FB9A8"], [0.55, "#7C5BD6"], [1, "#E0609E"])));
  // wing
  out.push(P(polyD(T, [["M", -100, -130], ["C", -40, -175, 50, -150, 60, -105], ["C", 20, -60, -60, -55, -125, -85], ["Z"]]), lin(90, [0, "#6A58BE"], [1, "#4E3F9C"])));
  out.push(P(polyD(T, [["M", -70, -112], ["L", 10, -118]]), "#00000000", { stroke: { width: 9 * s, color: "#3B2E86", cap: "round" } }));
  out.push(P(polyD(T, [["M", -60, -92], ["L", 0, -96]]), "#00000000", { stroke: { width: 9 * s, color: "#3B2E86", cap: "round" } }));
  // head
  out.push(P(ellD(T, hx, hy, 52, 48), "#5B4BB0"));
  // beak
  out.push(P(polyD(T, [["M", hx + 44, hy - 6], ["L", hx + 92, hy + 8], ["L", hx + 44, hy + 18], ["Z"]]), "#F6CF4E"));
  out.push(E(T, hx + 46, hy - 6, 10, 6, "#F3E9F7"));
  // eye
  if (mood === "happy") {
    out.push(P(polyD(T, [["M", hx - 4, hy - 4], ["Q", hx + 14, hy - 24, hx + 30, hy - 4]]), "#00000000", { stroke: { width: 8 * s, color: "#1B0F45", cap: "round" } }));
  } else {
    const er = mood === "shock" ? 22 : 18;
    out.push(E(T, hx + 14, hy - 8, er + 5, er + 5, "#F29E5D"));
    out.push(E(T, hx + 14, hy - 8, er, er, "#FFFFFF"));
    out.push(E(T, hx + 18, hy - 6, mood === "shock" ? 7 : 10, mood === "shock" ? 7 : 10, "#1B0F45"));
    out.push(E(T, hx + 21, hy - 10, 3.5, 3.5, "#FFFFFF"));
    if (blink) out.push(E(T, hx + 14, hy - 8, er + 6, er + 6, "#5B4BB0", { animate: [blink] }));
    if (mood === "focused") out.push(P(polyD(T, [["M", hx - 8, hy - 34], ["L", hx + 36, hy - 24]]), "#00000000", { stroke: { width: 8 * s, color: "#1B0F45", cap: "round" } }));
  }
  return out;
}
// Skinner: round-head flat figure, standing. (ox,oy) = feet centre; s ~1 => 900px tall
export function Skinner({ ox, oy, s = 1, mood = "neutral", look = 0, blink }) {
  const T = tf(ox, oy, s, 1);
  const o = [];
  o.push(E(T, 0, 4, 190, 24, "#2A1D6E"));
  // legs + shoes
  o.push(P(polyD(T, [["M", -70, -330], ["L", -78, -20], ["L", -18, -20], ["L", -10, -330], ["Z"]]), "#2B2370"));
  o.push(P(polyD(T, [["M", 10, -330], ["L", 18, -20], ["L", 78, -20], ["L", 70, -330], ["Z"]]), "#2B2370"));
  o.push(P(polyD(T, [["M", -95, -24], ["L", -12, -24], ["L", -12, 0], ["L", -100, 0], ["Z"]]), "#1B1247"));
  o.push(P(polyD(T, [["M", 12, -24], ["L", 95, -24], ["L", 100, 0], ["L", 12, 0], ["Z"]]), "#1B1247"));
  // lab coat
  o.push(P(polyD(T, [["M", -150, -640], ["C", -170, -500, -175, -380, -160, -250], ["L", 160, -250],
    ["C", 175, -380, 170, -500, 150, -640], ["C", 60, -690, -60, -690, -150, -640], ["Z"]]), lin(90, [0, "#EFE3F4"], [1, "#C8B5DE"])));
  o.push(P(polyD(T, [["M", 0, -660], ["L", 0, -250]]), "#00000000", { stroke: { width: 5 * s, color: "#B09CCF" } }));
  // shirt + tie
  o.push(P(polyD(T, [["M", -45, -668], ["L", 0, -560], ["L", 45, -668], ["Z"]]), "#9B8DE1"));
  o.push(P(polyD(T, [["M", -12, -640], ["L", 12, -640], ["L", 18, -560], ["L", 0, -540], ["L", -18, -560], ["Z"]]), C.pink2));
  // lapels
  o.push(P(polyD(T, [["M", -60, -670], ["L", -10, -560], ["L", -70, -600], ["Z"]]), "#D7C6E8"));
  o.push(P(polyD(T, [["M", 60, -670], ["L", 10, -560], ["L", 70, -600], ["Z"]]), "#D7C6E8"));
  // pocket + pen
  o.push(P(polyD(T, [["M", 70, -560], ["L", 120, -560], ["L", 120, -520], ["L", 70, -520], ["Z"]]), "#D7C6E8"));
  o.push(P(polyD(T, [["M", 84, -585], ["L", 92, -585], ["L", 92, -545], ["L", 84, -545], ["Z"]]), C.pink));
  // arms (sleeves) + hands
  o.push(P(polyD(T, [["M", -150, -630], ["C", -200, -560, -210, -460, -190, -380], ["L", -150, -380], ["C", -150, -460, -140, -540, -110, -600], ["Z"]]), "#E3D3EE"));
  o.push(E(T, -170, -362, 30, 30, C.skin));
  o.push(P(polyD(T, [["M", 150, -630], ["C", 200, -560, 210, -460, 190, -380], ["L", 150, -380], ["C", 150, -460, 140, -540, 110, -600], ["Z"]]), "#E3D3EE"));
  o.push(E(T, 170, -362, 30, 30, C.skin));
  // neck + head
  o.push(P(polyD(T, [["M", -26, -700], ["L", 26, -700], ["L", 22, -660], ["L", -22, -660], ["Z"]]), C.skinS));
  const hx = look * 10;
  o.push(E(T, -118 + hx, -800, 24, 32, C.skinS));
  o.push(E(T, 118 + hx, -800, 24, 32, C.skinS));
  o.push(E(T, hx, -800, 118, 128, C.skin));
  o.push(P(ellD(T, hx + 30, -830, 70, 60), "#F2A777", { opacity: 0.5 }));
  // hair (side-parted, receding)
  o.push(P(polyD(T, [["M", hx - 120, -810], ["C", hx - 130, -900, hx - 60, -945, hx + 10, -935], ["C", hx + 90, -930, hx + 130, -880, hx + 120, -810],
    ["C", hx + 100, -860, hx + 40, -880, hx - 20, -880], ["C", hx - 60, -878, hx - 100, -850, hx - 120, -810], ["Z"]]), "#2A1E5C"));
  // glasses
  for (const gx of [-45, 45]) o.push(P(ellD(T, hx + gx, -800, 34, 30), "#00000000", { stroke: { width: 7 * s, color: "#1B0F45" } }));
  o.push(P(polyD(T, [["M", hx - 11, -802], ["L", hx + 11, -802]]), "#00000000", { stroke: { width: 6 * s, color: "#1B0F45" } }));
  // eyes
  for (const gx of [-45, 45]) {
    if (mood === "smile") o.push(P(polyD(T, [["M", hx + gx - 13, -796], ["Q", hx + gx, -812, hx + gx + 13, -796]]), "#00000000", { stroke: { width: 7 * s, color: "#1B0F45", cap: "round" } }));
    else o.push(E(T, hx + gx + look * 6, -798, 9, mood === "shock" ? 13 : 11, "#1B0F45"));
  }
  if (blink && mood !== "smile") for (const gx of [-45, 45]) o.push(E(T, hx + gx, -800, 29, 25, C.skin, { animate: [blink] }));
  // brows
  const by = mood === "skeptic" ? -846 : -842;
  o.push(P(polyD(T, [["M", hx - 70, by + (mood === "skeptic" ? 8 : 0)], ["L", hx - 22, by]]), "#00000000", { stroke: { width: 8 * s, color: "#2A1E5C", cap: "round" } }));
  o.push(P(polyD(T, [["M", hx + 22, by - (mood === "skeptic" ? 10 : 0)], ["L", hx + 70, by]]), "#00000000", { stroke: { width: 8 * s, color: "#2A1E5C", cap: "round" } }));
  // nose + mouth
  o.push(P(polyD(T, [["M", hx + 2, -790], ["Q", hx + 16, -756, hx - 4, -752]]), "#00000000", { stroke: { width: 6 * s, color: C.skinS, cap: "round" } }));
  if (mood === "smile") o.push(P(polyD(T, [["M", hx - 38, -728], ["Q", hx, -690, hx + 38, -728], ["Z"]]), "#7A1F45"));
  else if (mood === "shock") o.push(E(T, hx, -716, 20, 24, "#7A1F45"));
  else o.push(P(polyD(T, [["M", hx - 26, -722], ["Q", hx, -712, hx + 26, -722]]), "#00000000", { stroke: { width: 7 * s, color: "#7A1F45", cap: "round" } }));
  return o;
}
