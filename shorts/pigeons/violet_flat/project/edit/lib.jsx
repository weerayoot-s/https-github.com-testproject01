// shared drawing helpers: everything is drawn on full-canvas path boxes in absolute pixels
export const W = 1080, H = 1920;
export const C = {
  night0: "#180E45", night1: "#271860", night2: "#3A2C88", vio: "#6244B1", vio2: "#4C47AC",
  lav: "#9B8DE1", lav2: "#8A73EF", pink: "#F76BA6", pink2: "#DA478A", pink3: "#ED91C8", plum: "#863974",
  cream: "#DFC7E1", cyan: "#3CD9FE", teal: "#2A9D8F", orange: "#F29E5D", yellow: "#F6CF4E",
  skin: "#E8935E", skinS: "#C9744A", grey: "#B9AEDC",
};
const k = 0.5523;
const f = (n) => Math.round(n * 10) / 10;
// transform: origin ox,oy, scale s, flip fx (1 or -1)
export const tf = (ox, oy, s = 1, fx = 1) => (x, y) => `${f(ox + fx * s * x)} ${f(oy + s * y)}`;
export function ellD(T, cx, cy, rx, ry) {
  return `M ${T(cx + rx, cy)} C ${T(cx + rx, cy + k * ry)} ${T(cx + k * rx, cy + ry)} ${T(cx, cy + ry)} ` +
    `C ${T(cx - k * rx, cy + ry)} ${T(cx - rx, cy + k * ry)} ${T(cx - rx, cy)} ` +
    `C ${T(cx - rx, cy - k * ry)} ${T(cx - k * rx, cy - ry)} ${T(cx, cy - ry)} ` +
    `C ${T(cx + k * rx, cy - ry)} ${T(cx + rx, cy - k * ry)} ${T(cx + rx, cy)} Z`;
}
// poly/curve from a list: ["M",x,y],["L",x,y],["C",x1,y1,x2,y2,x,y],["Q",..],["Z"]
export function polyD(T, cmds) {
  return cmds.map((c) => {
    const [op, ...a] = c;
    if (op === "Z") return "Z";
    const pts = [];
    for (let i = 0; i < a.length; i += 2) pts.push(T(a[i], a[i + 1]));
    return `${op} ${pts.join(" ")}`;
  }).join(" ");
}
export const P = (d, fill, extra = {}) => <path d={d} x={0} y={0} width={W} height={H} fill={fill} {...extra} />;
export const E = (T, cx, cy, rx, ry, fill, extra) => P(ellD(T, cx, cy, rx, ry), fill, extra);
export const lin = (angle, ...stops) => ({ kind: "linear", angle, stops: stops.map(([o, c]) => ({ offset: o, color: c })) });
export const rad = (...stops) => ({ kind: "radial", stops: stops.map(([o, c, op]) => ({ offset: o, color: c, opacity: op ?? 1 })) });
// soft glow disc
export const Glow = ({ x, y, r, color, op = 0.55 }) =>
  <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={rad([0, color, op], [0.68, color, 0])} />;
// little dust specks that drift
export function Dust({ n = 26, seed = 3, color = "#ffffff", dur = 4 }) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, sz = 3 + r() * 6, dy = 20 + r() * 50;
    out.push(<rect key={i} x={x} y={y} width={sz} height={sz} radius={sz / 2} fill={color}
      animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0.15 + r() * 0.5 }, { at: dur, value: 0.1 }] },
                { property: "offsetY", from: 0, to: -dy, at: 0, duration: dur, easing: "linear" }]} />);
  }
  return out;
}
// label chip with leader line
export const Chip = ({ x, y, text, color = C.pink2, size = 40, w }) => {
  const width = w ?? Math.round(text.length * size * 0.62 + 44);
  return <frame x={x} y={y} width={width} height={size + 30} layout="none">
    <rect x={0} y={0} width={width} height={size + 30} radius={12} fill={color} shadow={{ x: 0, y: 6, blur: 18, color: "#0d062855" }} />
    <text x={0} y={15} width={width} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={size} color="#ffffff">{text}</text>
  </frame>;
};
