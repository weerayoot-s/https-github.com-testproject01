import { W, H, C, tf, ellD, polyD, P, E, lin, rad, Glow } from "./lib.jsx";
const I = tf(0, 0, 1, 1);
// night city seen through a window (x,y,w,h)
function City({ x, y, w, h, seed = 5 }) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const o = [<rect x={x} y={y} width={w} height={h} fill={lin(180, [0, "#2A1A6E"], [1, "#5A3C9E"])} />];
  o.push(<Glow x={x + w * 0.7} y={y + h * 0.2} r={120} color="#F3D7A0" op={0.45} />);
  o.push(E(I, x + w * 0.7, y + h * 0.2, 46, 46, "#F1DDB0"));
  let bx = x - 10;
  while (bx < x + w) {
    const bw = 50 + r() * 70, bh = h * (0.25 + r() * 0.45);
    o.push(<rect x={bx} y={y + h - bh} width={bw} height={bh} fill="#1C1250" />);
    for (let wy = y + h - bh + 16; wy < y + h - 10; wy += 26)
      for (let wx = bx + 10; wx < bx + bw - 10; wx += 18)
        if (r() > 0.55) o.push(<rect x={wx} y={wy} width={8} height={11} fill={r() > 0.3 ? "#F6CF4E" : "#F29E5D"} opacity={0.9} />);
    bx += bw + 6;
  }
  return o;
}
// the Skinner box: (cx, by) = bottom centre, w = width. dialT = timer progress 0..1 (static), lit = feeder glow
export function SkinnerBox({ cx, by, w = 420, lit = 0, children }) {
  const h = w * 0.78, x = cx - w / 2, y = by - h;
  const o = [];
  o.push(<rect x={x - 14} y={by - 10} width={w + 28} height={22} radius={6} fill="#2B2370" />);
  o.push(<rect x={x} y={y} width={w} height={h} radius={16} fill={lin(180, [0, "#4D3BA6"], [1, "#2E2475"])} />);
  o.push(<rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} radius={10} fill={lin(180, [0, "#8A73EF"], [1, "#5B47B8"])} />);
  o.push(<Glow x={cx} y={y + 60} r={w * 0.55} color="#E9DDFF" op={0.35 + lit * 0.3} />);
  // feeder tray + hopper
  o.push(<rect x={x + w - 130} y={by - 60} width={86} height={24} radius={6} fill="#C9B9F2" />);
  o.push(<rect x={x + w - 104} y={y + 22} width={30} height={h - 120} fill="#6F5BC9" />);
  // glass glare
  o.push(P(polyD(I, [["M", x + 40, y + 22], ["L", x + 100, y + 22], ["L", x + 30, y + h - 22], ["L", x + 22, y + h - 22], ["L", x + 22, y + 70], ["Z"]]), "#FFFFFF", { opacity: 0.08 }));
  return o;
}
// round 15-second timer dial: (cx,cy,r), p = progress 0..1 of the sweep
export function TimerDial({ cx, cy, r = 90, p = 0.3, color = C.pink, hand = true }) {
  const o = [<Glow x={cx} y={cy} r={r * 1.9} color={color} op={0.35} />];
  o.push(E(I, cx, cy, r + 14, r + 14, "#2B2370"));
  o.push(E(I, cx, cy, r, r, "#F3E9F7"));
  // red top wedge = feed window
  o.push(P(polyD(I, [["M", cx, cy], ["L", cx - r * 0.26, cy - r * 0.96], ["Q", cx, cy - r * 1.03, cx + r * 0.26, cy - r * 0.96], ["Z"]]), color));
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2, r1 = r * 0.78, r2 = r * 0.9;
    o.push(P(`M ${cx + Math.sin(a) * r1} ${cy - Math.cos(a) * r1} L ${cx + Math.sin(a) * r2} ${cy - Math.cos(a) * r2}`, "#00000000", { stroke: { width: 6, color: "#3A2C88", cap: "round" } }));
  }
  if (!hand) { o.push(E(I, cx, cy, 12, 12, "#1B0F45")); return o; }
  const a = p * Math.PI * 2;
  o.push(P(`M ${cx} ${cy} L ${cx + Math.sin(a) * r * 0.82} ${cy - Math.cos(a) * r * 0.82}`, "#00000000", { stroke: { width: 10, color: "#1B0F45", cap: "round" } }));
  o.push(E(I, cx, cy, 12, 12, "#1B0F45"));
  return o;
}
// Skinner's lab at night: back wall, window, shelves, bench, rug
export function LabNight() {
  const o = [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, C.night1], [0.62, C.night2], [1, C.night0])} />];
  // window
  o.push(<rect x={150} y={260} width={600} height={520} radius={10} fill="#1A1048" />);
  o.push(City({ x: 170, y: 280, w: 560, h: 480 }));
  o.push(<rect x={444} y={280} width={12} height={480} fill="#2E2475" />);
  o.push(<rect x={170} y={515} width={560} height={12} fill="#2E2475" />);
  o.push(<rect x={120} y={230} width={90} height={620} radius={20} fill={lin(0, [0, "#4D3BA6"], [1, "#6E50BE"])} />);
  o.push(<rect x={690} y={230} width={90} height={620} radius={20} fill={lin(0, [0, "#6E50BE"], [1, "#4D3BA6"])} />);
  o.push(<rect x={130} y={780} width={640} height={24} radius={8} fill="#4D3BA6" />);
  // shelf with bottles on the right
  o.push(<rect x={820} y={600} width={300} height={18} radius={6} fill="#4D3BA6" />);
  [[850, 120, C.pink], [905, 90, C.cyan], [950, 140, C.lav], [1010, 100, C.yellow]].forEach(([bx, bh, col]) => {
    o.push(<rect x={bx} y={600 - bh} width={42} height={bh} radius={12} fill={col} opacity={0.85} />);
    o.push(<rect x={bx + 12} y={600 - bh - 22} width={18} height={26} radius={4} fill={col} />);
  });
  // wall lamp glow
  o.push(<Glow x={900} y={900} r={380} color="#F3D7A0" op={0.25} />);
  // floor + rug
  o.push(<rect x={-200} y={1380} width={W + 400} height={800} fill={lin(180, [0, "#2B2075"], [1, "#160C3F"])} />);
  o.push(E(I, 560, 1650, 440, 90, C.plum, { opacity: 0.9 }));
  o.push(E(I, 560, 1650, 360, 66, "#A64B92", { opacity: 0.7 }));
  // bench
  o.push(<rect x={420} y={1180} width={640} height={34} radius={10} fill="#5A44B4" />);
  o.push(<rect x={450} y={1214} width={26} height={200} fill="#3E2F92" />);
  o.push(<rect x={1004} y={1214} width={26} height={200} fill="#3E2F92" />);
  return o;
}
// inside-the-box world at pigeon scale
export function BoxInside() {
  const o = [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, "#5B47B8"], [0.7, "#8A73EF"], [1, "#6A55C8"])} />];
  o.push(<Glow x={540} y={300} r={700} color="#F3E9FF" op={0.35} />);
  // back-wall panel grid
  for (let gx = -40; gx < W + 80; gx += 180) o.push(<rect x={gx} y={0} width={6} height={1380} fill="#4D3BA6" opacity={0.6} />);
  // floor
  o.push(<rect x={-200} y={1380} width={W + 400} height={800} fill={lin(180, [0, "#3E2F92"], [1, "#24196A"])} />);
  // feeder tray (giant)
  o.push(<rect x={720} y={1330} width={420} height={80} radius={18} fill="#C9B9F2" />);
  o.push(<rect x={740} y={1346} width={380} height={30} radius={10} fill="#8A73EF" />);
  o.push(<rect x={860} y={-100} width={110} height={1300} fill={lin(0, [0, "#6F5BC9"], [1, "#4D3BA6"])} />);
  return o;
}
