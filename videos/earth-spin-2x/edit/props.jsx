import { pen, P, L, C, W, H, rng } from "./lib.jsx";
import { TY } from "./ui.jsx";

// Earth globe. Continents scroll for spin. opts: passes (spins during dur), bulge, storms, equator
export function Globe({ cx, cy, r, dur, passes = 1, bulge = null, storms = false, equator = false, seed = 5 }) {
  const n = [], p = pen(0, 0, 1);
  n.push(<rect x={cx - r * 1.9} y={cy - r * 1.9} width={r * 3.8} height={r * 3.8} fill={{ kind: "radial", stops: [{ offset: 0, color: "#7FB8FF", opacity: 0.4 }, { offset: 0.36, color: "#7FB8FF", opacity: 0.16 }, { offset: 0.62, color: "#7FB8FF", opacity: 0 }] }} />);
  if (bulge) {
    // ocean bulging out past the sphere at the equator
    n.push(<path d={p.e(cx, cy, r * 1.16, r * 0.34)} x={0} y={0} width={W} height={H} fill="#3D8BF0" stroke={{ width: 5, color: "#9FD0FF" }}
      animate={[{ property: "opacity", from: 0, to: 1, at: bulge.at, duration: 0.8, easing: "ease-out" }]} />);
  }
  const D = 2 * r, lp = pen(0, 0, 1), rnd = rng(seed);
  // continent strip: width 2D, drawn twice for wrap
  const blobs = [];
  const shapes = [[0.15, 0.3, 0.22, 0.18], [0.45, 0.55, 0.16, 0.26], [0.8, 0.35, 0.26, 0.2], [1.15, 0.62, 0.2, 0.16], [1.5, 0.28, 0.24, 0.2], [1.75, 0.66, 0.14, 0.2], [0.62, 0.18, 0.1, 0.08], [1.32, 0.42, 0.08, 0.1]];
  for (const [x, y, w, h] of shapes) {
    const X = x * D, Y = y * D, Wd = w * D, Hd = h * D;
    const d = lp.raw(["M", X - Wd, Y, "C", X - Wd, Y - Hd * 0.9, X - Wd * 0.1, Y - Hd * 1.2, X + Wd * 0.4, Y - Hd * 0.8,
      "C", X + Wd * 1.2, Y - Hd * 0.5, X + Wd * 0.9, Y + Hd * 0.6, X + Wd * 0.4, Y + Hd * 0.9,
      "C", X - Wd * 0.2, Y + Hd * 1.3, X - Wd * 0.9, Y + Hd * 0.8, X - Wd, Y, "Z"]);
    blobs.push(d);
  }
  const strip = (ox) => [
    <path d={blobs.join(" ")} x={ox} y={0} width={2 * D} height={D} fill="#5BBF6A" />,
    <path d={blobs.join(" ")} x={ox + 6} y={8} width={2 * D} height={D} fill="#3F9F5500" stroke={{ width: 0.1, color: "#00000000" }} />,
  ];
  const spin = [{ property: "offsetX", from: 0, to: -2 * D * passes, at: 0, duration: dur, easing: "linear" }];
  const strips = [];
  for (let k = 0; k <= passes + 1; k++) strips.push(...strip(k * 2 * D));
  n.push(
    <frame x={cx - r} y={cy - r} width={D} height={D} radius={r} clip={true} layout="none">
      <rect x={0} y={0} width={D} height={D} fill={{ kind: "radial", stops: [{ offset: 0, color: "#5AA2F5" }, { offset: 1, color: "#2756B0" }] }} />
      <frame x={0} y={0} width={2 * D * (passes + 2)} height={D} layout="none" animate={spin}>{strips}</frame>
      <path d={lp.e(r, 0, r * 0.7, r * 0.16)} x={0} y={0} width={D} height={D} fill="#F2F7FF" />
      <path d={lp.e(r, D, r * 0.7, r * 0.16)} x={0} y={0} width={D} height={D} fill="#F2F7FF" />
      {bulge ? <rect x={-10} y={r - r * 0.26} width={D + 20} height={r * 0.52} radius={r * 0.26} fill="#3D8BF0" strokeColor="#9FD0FF" strokeWidth={4}
        animate={[{ property: "opacity", from: 0, to: 0.95, at: bulge.at, duration: 0.8, easing: "ease-out" }]} /> : null}
      {equator ? <path d={lp.raw(["M", 0, r, "Q", r, r + r * 0.12, D, r])} x={0} y={0} width={D} height={D} stroke={{ width: 7, color: C.yellow, cap: "round" }} dash={[22, 16]} /> : null}
      {storms ? Storms(r, dur) : null}
      <path d={lp.e(r + r * 0.75, r, r * 1.05, r * 1.25)} x={0} y={0} width={D} height={D} fill="#0A1040A0" />
      <path d={lp.e(r - r * 0.3, r - r * 0.35, r * 0.5, r * 0.35)} x={0} y={0} width={D} height={D} fill="#FFFFFF18" />
    </frame>
  );
  n.push(<path d={p.e(cx, cy, r + 2, r + 2)} x={0} y={0} width={W} height={H} stroke={{ width: 5, color: "#A9D4FF90" }} />);
  return n;
}

function Spiral(s) {
  // spiral arms in a 2s x 2s box centred at (s,s)
  const pts = [];
  for (let a = 0; a < 3 * Math.PI; a += 0.35) { const rr = s * (0.12 + a / (3 * Math.PI) * 0.85); pts.push([s + Math.cos(a) * rr, s + Math.sin(a) * rr]); }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  let d2 = "";
  for (let i = 0; i < pts.length; i++) d2 += `${i ? " L" : "M"} ${(2 * s - pts[i][0]).toFixed(1)} ${(2 * s - pts[i][1]).toFixed(1)}`;
  return d + " " + d2;
}
function Storms(r, dur) {
  const list = [[0.55, 0.62, 0.3], [1.2, 0.72, 0.24], [0.9, 1.32, 0.26], [1.45, 1.25, 0.2]];
  return list.map(([x, y, s]) => {
    const S = s * r;
    return <path d={Spiral(S)} x={x * r - S} y={y * r - S} width={2 * S} height={2 * S} stroke={{ width: Math.max(5, S * 0.09), color: "#FFFFFFD0", cap: "round" }}
      animate={[{ property: "rotation", from: 0, to: -900, at: 0, duration: dur, easing: "linear" }]} />;
  });
}

export function Clock({ cx, cy, r, dur, turns = 6 }) {
  const p = pen(0, 0, 1), n = [];
  n.push(P(p.e(cx + 6, cy + 10, r + 14), "#0A0C2A60"));
  n.push(P(p.e(cx, cy, r + 14), C.ink));
  n.push(P(p.e(cx, cy, r), C.cream));
  n.push(P(p.e(cx - r * 0.2, cy - r * 0.25, r * 0.7, r * 0.6), "#FFFFFF40"));
  let ticks = "";
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2, l = i % 5 ? 0.06 : 0.14;
    ticks += p.raw(["M", cx + Math.sin(a) * r * 0.9, cy - Math.cos(a) * r * 0.9, "L", cx + Math.sin(a) * r * (0.9 - l), cy - Math.cos(a) * r * (0.9 - l)]) + " ";
  }
  n.push(L(ticks, C.ink, 4));
  const hand = (len, w, col, deg) => {
    const B = len * 2;
    return <frame x={cx - len} y={cy - len} width={B} height={B} layout="none" origin="center"
      animate={[{ property: "rotation", from: 0, to: deg, at: 0, duration: dur, easing: "linear" }]}>
      <path d={`M ${len} ${len} L ${len} ${len - len * 0.98}`} x={0} y={0} width={B} height={B} stroke={{ width: w, color: col, cap: "round" }} />
    </frame>;
  };
  n.push(hand(r * 0.55, 14, C.ink, 360 * turns / 12));
  n.push(hand(r * 0.78, 9, C.red, 360 * turns));
  n.push(P(p.e(cx, cy, 14), C.red));
  return n;
}

// Bathroom scale with LCD, top surface at y
export function Scale({ cx, y, w = 360 }) {
  const p = pen(0, 0, 1);
  return [
    P(p.e(cx + 20, y + 70, w * 0.62, 16), "#0A0C2A55"),
    P(p.rr(cx - w / 2, y, w, 64, 26), "#E9EEF5"),
    P(p.rr(cx - w / 2, y, w, 14, 7), "#FFFFFF"),
    P(p.rr(cx - w / 2 + w * 0.7, y + 8, w * 0.3, 54, 20), "#C3CBD8"),
  ];
}
export function LCD({ x, y, w = 260, h = 110 }) {
  const p = pen(0, 0, 1);
  return [P(p.rr(x - 10, y - 10, w + 20, h + 20, 22), "#1C1F4A"), P(p.rr(x, y, w, h, 14), "#9FE0B8")];
}

export function Satellite({ x, y, s = 1, at = 0, dur, drift = [0, 0], spin = 0 }) {
  const B = 300 * s, c = B / 2, lp = pen(c, c, s);
  return <frame x={x - c} y={y - c} width={B} height={B} layout="none" origin="center"
    animate={[{ property: "offsetX", from: 0, to: drift[0], at, duration: dur - at, easing: "ease-in" }, { property: "offsetY", from: 0, to: drift[1], at, duration: dur - at, easing: "ease-in" }, { property: "rotation", from: 0, to: spin, at, duration: dur - at, easing: "ease-in" }]}>
    <path d={lp.rr(-130, -30, 90, 60, 6)} x={0} y={0} width={B} height={B} fill="#3A5BD8" stroke={{ width: 3 * s, color: "#C9D6FF" }} />
    <path d={lp.rr(40, -30, 90, 60, 6)} x={0} y={0} width={B} height={B} fill="#3A5BD8" stroke={{ width: 3 * s, color: "#C9D6FF" }} />
    <path d={lp.raw(["M", -100, -30, "L", -100, 30, "M", -70, -30, "L", -70, 30, "M", 70, -30, "L", 70, 30, "M", 100, -30, "L", 100, 30])} x={0} y={0} width={B} height={B} stroke={{ width: 2 * s, color: "#C9D6FF" }} />
    <path d={lp.rr(-40, -8, 80, 16, 4)} x={0} y={0} width={B} height={B} fill="#8C8FB8" />
    <path d={lp.rr(-34, -44, 68, 88, 12)} x={0} y={0} width={B} height={B} fill="#E9E4D8" />
    <path d={lp.rr(-34, -44, 14, 88, 7)} x={0} y={0} width={B} height={B} fill="#FFFFFF" />
    <path d={lp.e(0, -62, 26, 10)} x={0} y={0} width={B} height={B} fill="#F2C14E" />
    <path d={lp.raw(["M", 0, -52, "L", 0, -44])} x={0} y={0} width={B} height={B} stroke={{ width: 4 * s, color: "#8C8FB8" }} />
  </frame>;
}

// small TV on a stand; static noise toggles when staticAt reached
export function TV({ x, y, w = 240, staticAt = 0, dur }) {
  const p = pen(0, 0, 1), h = w * 0.72, n = [];
  n.push(P(p.rr(x - 8, y - 8, w + 16, h + 16, 18), "#2A2A3A"));
  n.push(P(p.rr(x, y, w, h, 12), "#6FB7E8"));
  // normal picture: a little drama scene (two heads)
  n.push(P(p.e(x + w * 0.35, y + h * 0.55, w * 0.1), "#F6C9A0"));
  n.push(P(p.e(x + w * 0.65, y + h * 0.55, w * 0.1), "#E8AE82"));
  n.push(P(p.rr(x, y + h * 0.75, w, h * 0.25, 0), "#3A6FD8"));
  // static frames
  const r = rng(99);
  const frames = [0, 1, 2].map(k => {
    let d = "";
    for (let i = 0; i < 90; i++) { const sx = x + r() * (w - 10), sy = y + r() * (h - 6); d += p.rr(sx, sy, 6 + r() * 14, 3 + r() * 4, 1) + " "; }
    return d;
  });
  const st = Math.max(0.01, staticAt), fr = 0.09;
  n.push(<rect x={x} y={y} width={w} height={h} radius={12} fill="#8A8A99" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: st, value: 1 }, { at: dur - 0.01, value: 1 }] }]} />);
  frames.forEach((d, k) => {
    const kf = [{ at: 0, value: 0, easing: "hold" }];
    let t = st + k * fr, on = true;
    while (t < dur - 0.05) { kf.push({ at: +t.toFixed(3), value: on ? 1 : 0, easing: "hold" }); t += on ? fr : 2 * fr; on = !on; }
    kf.push({ at: dur - 0.01, value: 0 });
    n.push(<path d={d} x={0} y={0} width={W} height={H} fill={k === 1 ? "#1C1A33" : "#F4F4F8"} animate={[{ property: "opacity", keyframes: kf }]} />);
  });
  n.push(P(p.rr(x + w * 0.4, y + h + 8, w * 0.2, 26, 4), "#2A2A3A"));
  return n;
}

// rising flood water across bottom of frame
export function Flood({ top, from = 0, dur, rise = 300, riseDur = 0 }) {
  const p = pen(0, 0, 1);
  const wave = (yy, amp, ph) => {
    let d = `M -40 ${yy}`;
    for (let x = -40; x <= W + 120; x += 120) d += ` Q ${x + 30} ${yy - amp * ph} ${x + 60} ${yy} Q ${x + 90} ${yy + amp * ph} ${x + 120} ${yy}`;
    return d + ` L ${W + 120} ${H + 400} L -40 ${H + 400} Z`;
  };
  const anim = (dx) => [{ property: "offsetY", from: rise, to: 0, at: from, duration: riseDur || dur - from, easing: "ease-out" }, { property: "offsetX", keyframes: [{ at: 0, value: 0 }, { at: 1.2, value: dx }, { at: 2.4, value: 0 }], repeat: Math.max(2, Math.floor(dur / 2.4)), easing: "ease-in-out" }];
  return [
    <path d={wave(top - 18, 14, 1)} x={0} y={0} width={W} height={H} fill="#5FA8F0B0" animate={anim(-50)} />,
    <path d={wave(top, 18, -1)} x={0} y={0} width={W} height={H} fill="#2F6FD0D0" animate={anim(60)} />,
    <path d={p.raw(["M", 0, top + 40, "L", W, top + 40])} x={0} y={0} width={W} height={H} stroke={{ width: 4, color: "#BFE3FF80" }} dash={[40, 60]} animate={anim(80)} />,
  ];
}
