// dusk.jsx - the "Dusk Anime" look (Higgsfield What-If style): anime-painted dusk, violet-navy sky to a
// peach horizon, clouds lit from below, city skylines over still water, lens-flare stars, meteors with
// burning trails, the Earth from orbit, fireballs and mushroom clouds. Text: huge cream serif numbers with
// a small monospaced caps label, thin callout lines, and karaoke captions (spoken words white, the key word gold).
import { pen, P, L, rng, W, H } from "./lib.jsx";
import { TA, TYL } from "./ui.jsx";
import { Stars, Skyline, smooth, blob, mixc } from "./violet.jsx";

export const D = {
  sky0: "#15143A", sky1: "#2B2560", sky2: "#5B4A86", sky3: "#B07A92", horizon: "#F0A47C", ink: "#110F2B",
  cream: "#F4E7C8", gold: "#F5A524", grey: "#8F8BA8", flare: "#FFF4D6", fire0: "#FFF1C2", fire1: "#FFC24A", fire2: "#F27A2E", fire3: "#C23B26",
  cloudLit: "#F3B08A", cloudMid: "#9C7495", cloudDark: "#4A3C6C", water0: "#2B2758", water1: "#1A1840",
  rock: "#8B8796", rockD: "#5E5A6E", rockL: "#B4B0BE", ocean: "#2C5FA8", oceanD: "#183E7A", land: "#4C8A5A", atmo: "#8FD0FF",
  city0: "#262350", city1: "#3E3A6E", win: "#FFD58A", smoke: "#7A5C4E", smokeL: "#A9806A",
};
// fonts: a Didone-like serif for numbers and a mono for labels (both in the Higgsfield sandbox), Kanit for Thai
export const DF = {};
export async function loadDuskFonts(p) {
  DF.serif = (await p.add("/usr/share/fonts/opentype/urw-base35/C059-Bold.otf")).id;
  DF.mono = (await p.add("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf")).id;
}
const TS = (s, w = 900) => (/[฀-๿]/.test(String(s)) ? TA(s, w) : { fontAssetId: DF.serif, script: "Latn", language: "en" });
const TM = (s) => (/[฀-๿]/.test(String(s)) ? TA(s, 700) : { fontAssetId: DF.mono, script: "Latn", language: "en" });
const f3 = (v) => +v.toFixed(3);
// one text node holds one script: split a mixed line ("EDGE OF SPACE · ขอบอวกาศ") into runs, laid out in a row
export const runs = (s) => String(s).match(/[\u0E00-\u0E7F][\u0E00-\u0E7F0-9 ,.\-/%]*|[^\u0E00-\u0E7F]+/g) ?? [];
export function MixText({ s, x, y, w, size, col, mono = true, justify = "center", weight = 700 }) {
  return <row x={x} y={y} width={w} justify={justify} gap={0} wrap={true}>
    {runs(s).map((r) => <text typography={mono ? TM(r) : TS(r, weight)} fontWeight={weight} fontSize={/[\u0E00-\u0E7F]/.test(r) ? size * 1.05 : size} color={col}>{r}</text>)}
  </row>;
}

const POP = [0.34, 1.56, 0.64, 1];
const blur2 = (b) => [{ property: "blur", keyframes: [{ at: 0, value: b }, { at: 0.05, value: b }] }];
const fadeIn = (at, d = 0.3) => [{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: f3(at + 0.001), value: 0, easing: "ease-out" }, { at: f3(at + d), value: 1 }] }];

// ---------------------------------------------------------------- sky, clouds, water, city
// gradient dusk sky (top -> horizon at y), stars in the upper part, a warm glow on the horizon at glowX
export function DuskSky({ y = 1100, seed = 3, stars = 90, dur = 10, glowX = 700, warm = 1 }) {
  return [<rect x={-700} y={-700} width={W + 1400} height={y + 700} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: D.sky0 }, { offset: 0.55, color: D.sky1 }, { offset: 0.82, color: D.sky2 }, { offset: 1, color: mixc(D.sky3, D.horizon, 0.35 * warm) }] }} />,
    ...Stars({ n: stars, seed, area: [0, 0, W, y * 0.6], dur }),
    <rect x={glowX - 700} y={y - 420} width={1400} height={840} fill={{ kind: "radial", stops: [{ offset: 0, color: D.horizon, opacity: 0.55 * warm }, { offset: 0.7, color: D.horizon, opacity: 0 }] }} />];
}
// long thin anime clouds: lit undersides, darker tops; rows = [[y, x0, x1], ...]
export function StreakClouds({ rows = [[620, 60, 520], [700, 420, 1040], [780, 0, 380]], seed = 4, lit = D.cloudLit, drift = 0, dur = 10 }) {
  const R = rng(seed), p = pen(0, 0, 1), top = [], mid = [], low = [];
  for (const [y, x0, x1] of rows) {
    let x = x0;
    while (x < x1) { const w = 90 + R() * 160, h = 16 + R() * 18, yy = y + (R() - 0.5) * 24;
      top.push(p.rr(x, yy - h * 0.7, w, h, h / 2)); mid.push(p.rr(x + 10, yy, w - 14, h * 0.7, h * 0.35)); low.push(p.rr(x + 24, yy + h * 0.45, w * 0.7, h * 0.45, h * 0.22)); x += w * (0.6 + R() * 0.3); }
  }
  const a = drift ? [{ property: "offsetX", from: 0, to: drift, at: 0, duration: dur, easing: "linear" }] : [];
  return <frame x={0} y={0} width={W} height={H} layout="none" animate={a}>{P(top.join(" "), D.cloudDark + "CC")}{P(mid.join(" "), D.cloudMid)}{P(low.join(" "), lit)}</frame>;
}
// a two-layer skyline standing on y (far blue-grey, near dark, warm lit windows)
export const DCity = ({ y = 1100, seed = 7, x0 = -200, x1 = W + 200 }) => [
  ...Skyline({ y, x0, x1, seed, col: D.city1, hmin: 220, hmax: 560, lit: 0.12, wins: [D.win, "#FFB86B"] }),
  ...Skyline({ y: y + 4, x0, x1, seed: seed + 3, col: D.city0, hmin: 120, hmax: 380, lit: 0.22, wins: [D.win, "#FFE2A8", "#9FD8FF"] })];
// still water below y with horizontal shimmer and a reflection column under (rx)
export function Water({ y = 1100, seed = 5, rx = null, col = D.water0 }) {
  const R = rng(seed), p = pen(0, 0, 1), s = [], r = [];
  for (let i = 0; i < 90; i++) { const yy = y + 10 + R() * (H - y), x = -100 + R() * (W + 200), w = 40 + R() * 220; s.push(p.rr(x, yy, w, 3 + R() * 3, 2)); }
  if (rx !== null) for (let i = 0; i < 40; i++) { const yy = y + 8 + i * ((H - y) / 40), w = 30 + R() * 140 * (1 - i / 60); r.push(p.rr(rx - w / 2 + (R() - 0.5) * 30, yy, w, 4, 2)); }
  return [<rect x={-700} y={y} width={W + 1400} height={H - y + 700} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: col }, { offset: 1, color: D.water1 }] }} />,
    P(s.join(" "), "#FFFFFF14"), r.length ? P(r.join(" "), D.flare + "AA") : null];
}

// ---------------------------------------------------------------- light
// lens-flare star: soft glow + long thin horizontal/vertical rays + short diagonals; twinkle when dur given
export function Flare({ cx, cy, s = 1, col = D.flare, glow = D.fire1, dur = 0, at = 0 }) {
  const p = pen(cx, cy, s), ray = (len, w, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), si = Math.sin(a);
    return p.poly([[-c * len, -si * len], [-si * w, c * w], [c * len, si * len], [si * w, -c * w]]); };
  const tw = dur >= 1.2 ? [{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "ease-in-out" }, { at: 0.3, value: 0.75, easing: "ease-in-out" }, { at: 0.6, value: 1 }], repeat: Math.floor(dur / 0.6) }] : [];
  return <frame x={0} y={0} width={W} height={H} at={at} layout="none" animate={tw}>
    <rect x={cx - 220 * s} y={cy - 220 * s} width={440 * s} height={440 * s} fill={{ kind: "radial", stops: [{ offset: 0, color: glow, opacity: 0.6 }, { offset: 0.7, color: glow, opacity: 0 }] }} />
    {P(ray(420, 5, 0) + " " + ray(300, 5, 90), col + "DD")}
    {P(ray(110, 4, 35) + " " + ray(110, 4, -35), col + "99")}
    {P(p.e(0, 0, 22), col)}{P(p.e(0, 0, 10), "#FFFFFF")}
  </frame>;
}
// radial speed lines around (cx, cy) rushing outwards
export function SpeedBurst({ cx = W / 2, cy = H / 2, n = 60, seed = 3, dur = 1.5, col = "#C9C3E8" }) {
  const R = rng(seed), p = pen(cx, cy, 1), w = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + R() * 0.05, r0 = 260 + R() * 300, r1 = r0 + 600 + R() * 900, t = 0.012 + R() * 0.02;
    w.push(p.poly([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a - t) * r1, Math.sin(a - t) * r1], [Math.cos(a + t) * r1, Math.sin(a + t) * r1]])); }
  return <frame x={cx - 1200} y={cy - 1200} width={2400} height={2400} layout="none" origin="center" animate={[{ property: "scale", from: 0.85, to: 1.25, at: 0, duration: dur, easing: "linear" }]}>
    <frame x={1200 - cx} y={1200 - cy} width={W} height={H} layout="none">{P(w.join(" "), col + "88")}</frame></frame>;
}

// ---------------------------------------------------------------- space rocks
export function Asteroid({ cx, cy, r = 160, seed = 3 }) {
  const p = pen(cx, cy, 1), R = rng(seed + 11), cr = [];
  for (let i = 0; i < 7; i++) { const a = R() * 6.28, d = R() * r * 0.6, rr = r * (0.08 + R() * 0.12); cr.push([Math.cos(a) * d, Math.sin(a) * d * 0.8, rr]); }
  return [P(blob(p, 0, 0, r, r * 0.82, seed, 10, 0.12), D.rock, { stroke: { width: 4, color: D.ink + "AA" } }),
    P(blob(p, r * 0.18, r * 0.16, r * 0.86, r * 0.66, seed, 10, 0.1), D.rockD + "88"),
    P(cr.map(([x, y, q]) => p.e(x, y, q, q * 0.85)).join(" "), D.rockD, { stroke: { width: 3, color: D.rockL + "AA" } })];
}
// burning trail behind a meteor: from the head (hx, hy) back towards angle `deg` (screen degrees)
export function Trail({ hx, hy, deg = -135, len = 700, w = 60 }) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), p = pen(hx, hy, 1);
  const tri = (k, ww) => p.poly([[-s * ww, c * ww], [c * len * k, s * len * k], [s * ww, -c * ww]]);
  return [<path d={tri(1, w * 1.4)} x={0} y={0} width={W} height={H} fill={D.fire2 + "66"} animate={blur2(14)} />, P(tri(0.85, w), D.fire1 + "CC"), P(tri(0.6, w * 0.45), D.fire0)];
}
// plasma bow shock wrapped round the front of a rock heading towards `deg`; the camera looks at (cx, cy)
export function BowShock({ cx, cy, r = 300, deg = 60 }) {
  const p = pen(0, 0, 1), arc = (rr, open = 2.1) => { const a0 = (deg * Math.PI) / 180, pts = [];
    for (let i = 0; i <= 16; i++) { const t = a0 - open + (2 * open * i) / 16; pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
    const back = (deg + 180) * Math.PI / 180, ext = 900; pts.unshift([pts[0][0] + Math.cos(back) * ext, pts[0][1] + Math.sin(back) * ext]); pts.push([pts[pts.length - 1][0] + Math.cos(back) * ext, pts[pts.length - 1][1] + Math.sin(back) * ext]);
    const a = ["M", pts[0][0], pts[0][1]]; for (let i = 1; i < pts.length; i++) a.push("L", pts[i][0], pts[i][1]); return p.raw(a); };
  return [<path d={arc(r * 1.18)} x={0} y={0} width={W} height={H} stroke={{ width: 90, color: D.fire2 + "99" }} fill="#00000000" animate={blur2(22)} />,
    L(arc(r * 1.12), D.fire2, 34), L(arc(r * 1.08), D.fire1, 18), L(arc(r * 1.05), D.fire0, 7)];
}

// ---------------------------------------------------------------- planet and blasts
// the Earth seen from orbit: a huge disc centred below/at (cx, cy) with oceans, land, clouds, atmosphere
export function EarthLimb({ cx = 540, cy = 2300, r = 1500, seed = 5, lights = true }) {
  const p = pen(cx, cy, 1), R = rng(seed), land = [], cl = [], li = [];
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.2, d = r * (0.55 + R() * 0.35); land.push(blob(p, Math.cos(a) * d, Math.sin(a) * d, 70 + R() * 110, 40 + R() * 60, i + seed, 9, 0.3)); }
  for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.5, d = r * (0.6 + R() * 0.38); cl.push(p.rr(Math.cos(a) * d - 120, Math.sin(a) * d, 120 + R() * 200, 16 + R() * 14, 10)); }
  if (lights) for (let i = 0; i < 80; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.1, d = r * (0.62 + R() * 0.34); li.push(p.e(Math.cos(a) * d, Math.sin(a) * d, 2 + R() * 2.5)); }
  return [<rect x={cx - r * 1.12} y={cy - r * 1.12} width={r * 2.24} height={r * 2.24} radius={r * 1.12} fill="#00000000" strokeColor={D.atmo + "55"} strokeWidth={r * 0.07} animate={blur2(16)} />,
    P(p.e(0, 0, r), D.ocean), P(p.e(r * 0.08, r * 0.1, r * 0.98), D.oceanD + "88"),
    P(land.join(" "), D.land + "DD"), li.length ? P(li.join(" "), D.win + "CC") : null, P(cl.join(" "), "#FFFFFFAA"),
    <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} radius={r} fill="#00000000" strokeColor={D.atmo} strokeWidth={6} />];
}
export function Fireball({ cx, cy, r = 260, seed = 2 }) {
  const p = pen(cx, cy, 1);
  return [<rect x={cx - r * 2} y={cy - r * 2} width={r * 4} height={r * 4} fill={{ kind: "radial", stops: [{ offset: 0, color: D.fire1, opacity: 0.5 }, { offset: 0.7, color: D.fire2, opacity: 0 }] }} />,
    P(blob(p, 0, 0, r, r, seed, 14, 0.07), D.fire3), P(blob(p, 0, 0, r * 0.8, r * 0.8, seed + 1, 14, 0.07), D.fire2),
    P(blob(p, 0, 0, r * 0.58, r * 0.58, seed + 2, 12, 0.06), D.fire1), P(blob(p, 0, 0, r * 0.32, r * 0.32, seed + 3, 10, 0.06), D.fire0),
    Flare({ cx, cy, s: r / 260 })];
}
// mushroom cloud standing on (cx, by); s = scale (cap about 520*s wide)
export function Mushroom({ cx, by, s = 1, seed = 4 }) {
  const p = pen(cx, by, s), cap = [], R = rng(seed);
  for (let i = 0; i < 9; i++) cap.push(p.e(-200 + i * 50 + (R() - 0.5) * 30, -560 + (R() - 0.5) * 60, 80 + R() * 40, 60 + R() * 25));
  return [P(p.raw(["M", -50, 0, "C", -40, -200, -60, -380, -40, -480, "L", 40, -480, "C", 60, -380, 40, -200, 50, 0, "Z"]), D.smoke),
    P(p.e(0, -20, 120, 26), D.fire2), P(p.e(0, -540, 240, 110), D.smoke), P(cap.join(" "), D.smokeL), P(p.e(0, -470, 220, 45), D.smoke),
    P(p.e(0, -500, 210, 40), D.fire2 + "AA"), P(p.e(0, -620, 150, 40), D.smokeL + "AA")];
}

// ---------------------------------------------------------------- text
// huge cream serif number (+ Thai unit in Kanit) with a small mono caps label under it
export function BigNum({ text, unit = "", sub = "", y = 220, size = 190, at = 0, dur, x = W / 2 }) {
  const sh = { x: 0, y: 8, blur: 0, color: "#0A0820AA" };
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.25 }, { property: "offsetY", from: 26, to: 0, at: 0, duration: 0.5, easing: POP }]}>
    <row x={x - 520} y={y} width={1040} justify="center" gap={18}>
      <text typography={TS(text)} fontWeight={700} fontSize={size} color={D.cream} shadow={sh} lineHeight={1.1}>{text}</text>
      {unit ? <text typography={TS(unit, 800)} fontWeight={800} fontSize={size * 0.42} color={D.cream} shadow={sh} lineHeight={2.4}>{unit}</text> : null}
    </row>
    {sub ? <MixText s={sub} x={x - 520} y={y + size * 1.15} w={1040} size={30} col={D.cream + "CC"} /> : null}
  </frame>;
}
// thin callout: a polyline from the thing (pts[0]) to a label; label in mono caps, sub in smaller grey
export function Callout({ pts, label, sub = "", at = 0, dur, size = 34, col = D.cream }) {
  const p = pen(0, 0, 1), d = p.raw(pts.flatMap(([x, y], i) => [i ? "L" : "M", x, y])), [lx, ly] = pts[pts.length - 1];
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.3 }]}>
    {L(d, col + "CC", 3)}{P(p.e(pts[0][0], pts[0][1], 7), col)}
    <MixText s={label} x={lx} y={ly + 12} w={W - lx - 30} size={size} col={col} justify="start" />
    {sub ? <MixText s={sub} x={lx} y={ly + 16 + size * 1.4} w={W - lx - 30} size={size * 0.75} col={D.grey} justify="start" /> : null}
  </frame>;
}
// karaoke caption: every word visible in grey, each turns white at its time (gold if its index is in hi)
export function DCap({ words, at = 0, dur, y = 1440, size = 64, hi = [], w = 920 }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.2 }]}>
    <row x={(W - w) / 2} y={y} width={w} wrap={true} justify="center" gap={Math.round(size * 0.24)} rowGap={0}>
      {words.map(([s, t], i) => <text typography={TA(s, 800)} fontWeight={800} fontSize={size} lineHeight={1.25} color={D.grey} shadow={{ x: 0, y: 4, blur: 0, color: "#0A082088" }}
        animate={[{ property: "color", keyframes: [{ at: 0, value: D.grey, easing: "hold" }, { at: f3(Math.max(0.01, t)), value: hi.includes(i) ? D.gold : "#FFFFFF" }] }]}>{s}</text>)}
    </row>
  </frame>;
}

// the Moon: cream disc, soft craters, a halo; `phase` > 0 darkens the right side (0..1)
export function Moon({ cx, cy, r = 110, seed = 2, halo = 0.5 }) {
  const p = pen(cx, cy, 1), R = rng(seed), cr = [];
  for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = R() * r * 0.7, q = r * (0.06 + R() * 0.14); cr.push(p.e(Math.cos(a) * d, Math.sin(a) * d, q, q * 0.9)); }
  return [<rect x={cx - r * 3} y={cy - r * 3} width={r * 6} height={r * 6} fill={{ kind: "radial", stops: [{ offset: 0, color: D.cream, opacity: halo }, { offset: 0.7, color: D.cream, opacity: 0 }] }} />,
    P(p.e(0, 0, r), "#F6EBD0"), P(p.e(r * 0.1, r * 0.08, r * 0.9), "#E5D6B4AA"), P(cr.join(" "), "#CDBE9C")];
}
