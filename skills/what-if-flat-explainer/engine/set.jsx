import { pen, P, L, C, W, H, rng } from "./lib.jsx";

export function Sky({ top = C.sky0, bottom = C.sky2, stars = 140, seed = 7 }) {
  const n = [<rect x={0} y={0} width={W} height={H} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: top }, { offset: 1, color: bottom }] }} />];
  const r = rng(seed), p = pen(0, 0, 1);
  let d = "";
  for (let i = 0; i < stars; i++) { const x = r() * W, y = r() * H * 0.6, s = 1 + r() * 2.6; d += p.e(x, y, s) + " "; }
  n.push(P(d, "#FFFFFFB0"));
  return n;
}

export function Moon({ cx, cy, r, seed = 21 }) {
  const p = pen(0, 0, 1), rnd = rng(seed);
  const n = [];
  // outer glow (two layers)
  n.push(<rect x={cx - r * 2.1} y={cy - r * 2.1} width={r * 4.2} height={r * 4.2} fill={{ kind: "radial", stops: [{ offset: 0, color: "#F6E7B8", opacity: 0.5 }, { offset: 0.3, color: "#F6E7B8", opacity: 0.22 }, { offset: 0.5, color: "#C9C4F0", opacity: 0.08 }, { offset: 0.7, color: "#C9C4F0", opacity: 0 }] }} />);
  // disc with limb darkening
  n.push(<rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={{ kind: "radial", stops: [{ offset: 0, color: "#FBF2D6" }, { offset: 0.75, color: "#F1E2B6" }, { offset: 1, color: "#E2CC98" }] }} mask={{ shape: "ellipse", x: 0, y: 0, width: r * 2, height: r * 2 }} />);
  // maria: soft irregular darker seas
  const blob = (x, y, w, h, c) => P(p.raw(["M", cx + (x - w) * r, cy + y * r,
    "C", cx + (x - w) * r, cy + (y - h * 0.9) * r, cx + (x - w * 0.2) * r, cy + (y - h * 1.1) * r, cx + (x + w * 0.3) * r, cy + (y - h * 0.8) * r,
    "C", cx + (x + w * 1.1) * r, cy + (y - h * 0.6) * r, cx + (x + w) * r, cy + (y + h * 0.4) * r, cx + (x + w * 0.6) * r, cy + (y + h * 0.8) * r,
    "C", cx + (x + w * 0.1) * r, cy + (y + h * 1.2) * r, cx + (x - w * 0.9) * r, cy + (y + h * 0.9) * r, cx + (x - w) * r, cy + y * r, "Z"]), c);
  n.push(blob(-0.25, -0.2, 0.32, 0.22, "#E3CF9E90"));
  n.push(blob(0.28, 0.05, 0.26, 0.3, "#E0C996A0"));
  n.push(blob(-0.05, 0.42, 0.3, 0.16, "#E3CF9E80"));
  n.push(blob(-0.5, 0.2, 0.14, 0.12, "#DCC490A0"));
  // big craters: rim highlight (up-left), floor, inner shadow (up-left wall), central peak
  const cr = [[-0.42, -0.32, 0.15], [0.28, -0.5, 0.1], [0.48, 0.12, 0.17], [-0.1, 0.36, 0.11], [-0.58, 0.32, 0.08], [0.06, -0.08, 0.07], [0.22, 0.58, 0.08], [-0.3, 0.02, 0.06], [0.62, -0.22, 0.06]];
  for (const [x, y, s] of cr) {
    const X = cx + x * r, Y = cy + y * r, R = s * r;
    n.push(P(p.e(X - R * 0.06, Y - R * 0.06, R * 1.12, R * 0.98), "#FFF7DE"));
    n.push(P(p.e(X + R * 0.08, Y + R * 0.08, R * 1.08, R * 0.95), "#CDB27C"));
    n.push(P(p.e(X, Y, R, R * 0.86), "#DCC48F"));
    n.push(P(p.e(X + R * 0.16, Y + R * 0.14, R * 0.8, R * 0.66), "#E6D3A3"));
    if (s > 0.12) n.push(P(p.e(X + R * 0.1, Y + R * 0.08, R * 0.14, R * 0.1), "#F4E6BF"));
  }
  // ray system from one young crater
  for (let k = 0; k < 9; k++) {
    const a = k * 0.7 + 0.3, len = r * (0.25 + rnd() * 0.3), X = cx + 0.48 * r, Y = cy + 0.12 * r;
    n.push(L(p.raw(["M", X, Y, "L", X + Math.cos(a) * len, Y + Math.sin(a) * len]), "#FFF8E240", 3 + rnd() * 3));
  }
  // small speckle craters
  let sp = "", sh = "";
  for (let i = 0; i < 70; i++) {
    const ang = rnd() * 6.283, rad = Math.sqrt(rnd()) * 0.92 * r, X = cx + Math.cos(ang) * rad, Y = cy + Math.sin(ang) * rad, R = 3 + rnd() * 9;
    sh += p.e(X + R * 0.2, Y + R * 0.2, R, R * 0.85) + " ";
    sp += p.e(X - R * 0.15, Y - R * 0.15, R * 0.7, R * 0.6) + " ";
  }
  n.push(P(sh, "#CDB27CB0"));
  n.push(P(sp, "#FFF7DEB0"));
  // terminator-ish shading lower-right + bright limb upper-left
  n.push(<rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={{ kind: "linear", angle: 135, stops: [{ offset: 0, color: "#FFFFFF", opacity: 0.18 }, { offset: 0.45, color: "#FFFFFF", opacity: 0 }, { offset: 0.7, color: "#8A6E45", opacity: 0 }, { offset: 1, color: "#8A6E45", opacity: 0.35 }] }} mask={{ shape: "ellipse", x: 0, y: 0, width: r * 2, height: r * 2 }} />);
  return n;
}

// Thai shophouse row (ตึกแถว). baseline y = ground top
export function Shophouses({ y, x0 = -40, count = 5, unit = 250, seed = 3 }) {
  const p = pen(0, 0, 1), r = rng(seed), n = [];
  for (let i = 0; i < count; i++) {
    const x = x0 + i * unit, h = 520 + (i % 2) * 60, top = y - h;
    const col = i % 2 ? C.house : "#454B95";
    n.push(P(p.rr(x, top, unit - 6, h, 4), col));
    n.push(P(p.rr(x - 6, top - 18, unit + 6, 26, 4), C.roof));
    n.push(P(p.rr(x - 6, top - 18, unit + 6, 5, 2), "#C9C4F0A0"));
    n.push(P(p.rr(x, top + 8, 10, h - 8, 0), "#B9B6F040"));
    n.push(P(p.rr(x + unit - 34, top + 8, 28, h - 8, 0), "#10123A50"));
    // upper windows
    for (const fy of [top + 50, top + 200]) {
      for (const fx of [x + 30, x + 135]) {
        const lit = r() > 0.35;
        if (lit) n.push(<rect x={fx - 60} y={fy - 50} width={196} height={204} fill={{ kind: "radial", stops: [{ offset: 0, color: "#FFD25A", opacity: 0.35 }, { offset: 0.6, color: "#FFD25A", opacity: 0 }] }} />);
        n.push(P(p.rr(fx, fy, 76, 104, 6), C.houseDark));
        n.push(P(p.rr(fx - 6, fy + 104, 88, 10, 3), "#2A2E66"));
        n.push(P(p.rr(fx - 6, fy + 104, 88, 3, 2), "#B9B6F080"));
        n.push(P(p.rr(fx + 6, fy + 6, 64, 92, 4), lit ? C.win : "#5B61AE"));
        if (lit) { n.push(P(p.rr(fx + 6, fy + 52, 64, 46, 2), C.winWarm)); n.push(P(p.poly([[fx + 10, fy + 10], [fx + 30, fy + 10], [fx + 10, fy + 40]]), "#FFF3C080")); }
        n.push(L(p.raw(["M", fx + 38, fy + 6, "L", fx + 38, fy + 98, "M", fx + 6, fy + 50, "L", fx + 70, fy + 50]), C.houseDark, 5));
      }
    }
    // balcony rail
    n.push(P(p.rr(x + 10, top + 330, unit - 26, 10, 4), C.roof));
    // ground floor shutter
    const sh = top + 370;
    n.push(P(p.rr(x + 18, sh, unit - 42, y - sh, 4), i === 2 ? C.winWarm : "#5E64A8"));
    if (i !== 2) for (let k = sh + 14; k < y; k += 16) n.push(L(p.raw(["M", x + 22, k, "L", x + unit - 28, k]), "#4C5296", 3));
    // awning
    n.push(P(p.poly([[x + 4, sh - 4], [x + unit - 10, sh - 4], [x + unit + 4, sh + 34], [x - 10, sh + 34]]), i % 2 ? C.red : "#3CA6CF"));
  }
  return n;
}

export function Ground({ y }) {
  const p = pen(0, 0, 1);
  return [
    P(p.rr(-20, y, W + 40, 90, 0), "#6A6FA8"), // sidewalk
    P(p.rr(-20, y + 90, W + 40, 14, 0), "#4D5290"),
    P(p.rr(-20, y + 88, W + 40, 4, 0), "#C9C4F080"),
    L(Array.from({ length: 12 }, (_, i) => p.raw(["M", i * 100 - 10, y, "L", i * 100 - 30, y + 88])).join(" "), "#5A5F9A", 3),
    L(p.raw(["M", -20, y + 44, "L", W + 20, y + 44]), "#5A5F9A", 3),
    P(p.poly([[480, y], [710, y], [790, y + 92], [420, y + 92]]), { kind: "linear", angle: 180, stops: [{ offset: 0, color: "#FFB347", opacity: 0.45 }, { offset: 1, color: "#FFB347", opacity: 0.05 }] }),
    P(p.rr(-20, y + 104, W + 40, H - y, 0), C.road),
    P(p.raw(["M", 40, y + 260, "L", 200, y + 260, "M", 360, y + 260, "L", 520, y + 260, "M", 680, y + 260, "L", 840, y + 260, "M", 1000, y + 260, "L", 1160, y + 260]), "#00000000", { stroke: { width: 10, color: "#F6EBCB66", cap: "round" } }),
  ];
}

export function PolesWires({ y }) {
  const p = pen(0, 0, 1);
  return [
    P(p.rr(860, y - 760, 22, 760, 6), "#22265A"),
    P(p.rr(820, y - 720, 104, 14, 4), "#22265A"),
    L(p.raw(["M", -20, y - 690, "Q", 420, y - 600, 870, y - 712, "Q", 1000, y - 740, 1100, y - 700]), "#1A1D48", 4),
    L(p.raw(["M", -20, y - 650, "Q", 420, y - 560, 830, y - 712]), "#1A1D48", 4),
    L(p.raw(["M", 910, y - 712, "Q", 1000, y - 680, 1100, y - 668]), "#1A1D48", 4),
  ];
}

export function StreetLamp({ x, y }) {
  const p = pen(0, 0, 1);
  return [
    <rect x={x - 260} y={y - 560} width={520} height={620} fill={{ kind: "radial", stops: [{ offset: 0, color: "#FFE39A", opacity: 0.35 }, { offset: 0.65, color: "#FFE39A", opacity: 0 }] }} />,
    P(p.poly([[x + 44, y - 430], [x + 76, y - 430], [x + 250, y + 40], [x - 130, y + 40]]), { kind: "linear", angle: 180, stops: [{ offset: 0, color: "#FFE39A", opacity: 0.32 }, { offset: 1, color: "#FFE39A", opacity: 0.04 }] }),
    P(p.e(x + 60, y + 30, 230, 40), { kind: "radial", stops: [{ offset: 0, color: "#FFE39A", opacity: 0.4 }, { offset: 0.7, color: "#FFE39A", opacity: 0 }] }),
    P(p.rr(x - 8, y - 420, 16, 420, 6), "#22265A"),
    P(p.rr(x - 8, y - 420, 4, 420, 2), "#C9C4F080"),
    L(p.raw(["M", x, y - 410, "Q", x, y - 450, x + 50, y - 450]), "#22265A", 12),
    P(p.rr(x + 30, y - 456, 60, 18, 8), "#22265A"),
    P(p.e(x + 60, y - 434, 22, 8), "#FFF1C2"),
  ];
}

export function NoodleCart({ x, y }) {
  const p = pen(0, 0, 1);
  return [
    P(p.e(x + 110, y, 140, 12), "#00000040"),
    P(p.rr(x, y - 200, 220, 150, 10), "#E9E4D8"),
    P(p.rr(x + 12, y - 188, 196, 70, 6), "#BFE3F2"),
    P(p.rr(x + 30, y - 170, 50, 46, 6), "#F2C14E"), P(p.rr(x + 90, y - 170, 50, 46, 6), "#F28B4E"), P(p.rr(x + 150, y - 170, 44, 46, 6), "#9ED36A"),
    P(p.rr(x - 10, y - 214, 240, 16, 6), C.red),
    P(p.rr(x + 6, y - 330, 10, 120, 4), "#8C8FB8"), P(p.rr(x + 204, y - 330, 10, 120, 4), "#8C8FB8"),
    P(p.rr(x - 14, y - 350, 248, 30, 10), C.red),
    P(p.rr(x - 14, y - 350, 248, 7, 4), "#FFB0A0"),
    P(p.rr(x - 10, y - 214, 240, 5, 3), "#FFB0A0"),
    P(p.rr(x + 150, y - 200, 70, 150, 10), "#3B3F7A30"),
    P(p.rr(x, y - 200, 8, 150, 4), "#FFF3C8C0"),
    P(p.e(x + 30, y - 160, 8, 5), "#FFFFFFA0"),
    P(p.e(x + 40, y - 30, 26), "#2A2A3A"), P(p.e(x + 40, y - 30, 10), "#8C8FB8"),
    P(p.e(x + 180, y - 30, 26), "#2A2A3A"), P(p.e(x + 180, y - 30, 10), "#8C8FB8"),
  ];
}
