const K = 0.5523;
export const W = 1080, H = 1920;
// pen maps local coords -> canvas
export function pen(ox, oy, s, flip = 1) {
  const X = (x) => +(ox + x * s * flip).toFixed(1);
  const Y = (y) => +(oy + y * s).toFixed(1);
  const raw = (arr) => {
    let out = [], i = 0, isX = true;
    for (const t of arr) {
      if (typeof t === "string") { out.push(t); isX = true; continue; }
      out.push(isX ? X(t) : Y(t)); isX = !isX;
    }
    return out.join(" ");
  };
  const e = (cx, cy, rx, ry = rx) => raw(["M", cx - rx, cy, "C", cx - rx, cy - ry * K, cx - rx * K, cy - ry, cx, cy - ry,
    "C", cx + rx * K, cy - ry, cx + rx, cy - ry * K, cx + rx, cy,
    "C", cx + rx, cy + ry * K, cx + rx * K, cy + ry, cx, cy + ry,
    "C", cx - rx * K, cy + ry, cx - rx, cy + ry * K, cx - rx, cy, "Z"]);
  const rr = (x, y, w, h, r) => raw(["M", x + r, y, "L", x + w - r, y, "Q", x + w, y, x + w, y + r, "L", x + w, y + h - r,
    "Q", x + w, y + h, x + w - r, y + h, "L", x + r, y + h, "Q", x, y + h, x, y + h - r, "L", x, y + r, "Q", x, y, x + r, y, "Z"]);
  const poly = (pts) => raw(pts.flatMap((p, i) => [i ? "L" : "M", p[0], p[1]]).concat(["Z"]));
  return { X, Y, raw, e, rr, poly, s };
}
export const P = (d, fill, more = {}) => <path d={d} x={0} y={0} width={W} height={H} fill={fill} {...more} />;
export const L = (d, color, w, more = {}) => <path d={d} x={0} y={0} width={W} height={H} stroke={{ width: w, color, cap: "round" }} {...more} />;
// seeded random
export function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
export const C = {
  sky0: "#141A45", sky1: "#2B3278", sky2: "#4A4F9E", moon: "#F3E6BF", crater: "#E0CB98",
  house: "#3E4489", houseDark: "#2E3370", roof: "#272B62", win: "#FFD25A", winWarm: "#FFB347",
  ground: "#2F5A4A", groundDark: "#24483B", road: "#262A58", red: "#EE4B4B", yellow: "#FFD34D",
  cream: "#F6EBCB", ink: "#1C1A33", white: "#FFFFFF",
  skin: "#F6C9A0", skinShade: "#E8AE82", hair: "#1E1B2E", hoodie: "#3CCFB4", hoodieDark: "#27A891",
  jeans: "#2B4C9B", shoe: "#FF7A3D", band: "#EE4B4B",
  cat: "#F29A38", catDark: "#D9792A", catBelly: "#FBE3BE",
  uncleShirt: "#F4F1EA", apron: "#3A6FD8", uncleSkin: "#D9A274",
};
