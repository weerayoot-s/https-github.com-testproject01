import { W, H, C, tf, polyD, P, E, lin, Glow, Dust } from "./lib.jsx";
import { Pigeon, Skinner } from "./chars.jsx";
import { LabNight, BoxInside, SkinnerBox, TimerDial } from "./sets.jsx";
import { Person, Sock, BowlingAlley, Hall } from "./people.jsx";
import { L, vis, showBetween, toggles, pop, fall, Grain, Stars, blinkKF, Live, Label, Ticker, count, Bokeh } from "./anim.jsx";
import { Hand, LP } from "./scenes1.jsx";
const I = tf(0, 0, 1, 1);
const night = () => <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, C.night0], [1, C.night1])} />;
const LPerson = (p, d, seed, amp = 0.015) => <Live px={p.ox} py={p.oy} d={d} amp={amp} period={1.9 + (seed % 3) * 0.2}><Person {...p} blink={blinkKF(d, seed)} /></Live>;
// 7a eight boxes 29.77–32.51
export function S7a(d) {
  const lt = (t) => t - 29.77, rit = [0, 1, 2, 4, 5, 7];
  const o = [night()];
  [0, 1].forEach((row) => [0, 1, 2, 3].forEach((c) => {
    const cx = 165 + c * 250, by = 980 + row * 520, i = row * 4 + c, k = rit.indexOf(i);
    const t = lt(31.25) + Math.max(k, 0) * 0.12;
    o.push(<SkinnerBox cx={cx} by={by} w={220} lit={0} />);
    o.push(<LP ox={cx - 10} oy={by - 22} s={0.42} fx={i % 2 ? -1 : 1} d={d} seed={20 + i} show={k >= 0 ? vis([[0, 1], [t, 0]]) : undefined} />);
    if (k >= 0) {
      o.push(<L anim={[vis([[0, 0], [t, 1]])]}>
        {P(polyD(I, [["M", cx - 40, by - 520], ["L", cx + 40, by - 520], ["L", cx + 150, by + 10], ["L", cx - 150, by + 10], ["Z"]]), { kind: "linear", angle: 180, stops: [{ offset: 0, color: "#F3D7A0", opacity: 0.5 }, { offset: 1, color: "#F3D7A0", opacity: 0.08 }] })}</L>);
      o.push(<LP ox={cx - 10} oy={by - 22} s={0.42} fx={i % 2 ? 1 : -1} mood="focused" d={d} seed={30 + i} show={vis([[0, 0], [t, 1]])} />);
    }
  }));
  o.push(<Ticker x={350} y={1600} w={380} pairs={[[lt(30.45), "0 of 8"], ...[0, 1, 2, 3, 4, 5].map((k) => [lt(31.25) + k * 0.12, `${k + 1} of 8`])]} d={d} size={64} color={C.pink2} />);
  o.push(<Dust n={24} color="#F3D7A0" dur={d} />);
  return o;
}
function Ritual(d, label, labelT, kind) {
  const ox = 520, oy = 1520, s = 1.9;
  const o = [<BoxInside />];
  if (kind === "spin") {
    const [a, b] = toggles(0.2, d - 0.1, 0.13, d);
    o.push(<LP ox={ox} oy={oy} s={s} mood="focused" d={d} seed={41} show={a} />);
    o.push(<LP ox={ox} oy={oy} s={s} fx={-1} mood="focused" d={d} seed={41} show={b} />);
    const pts = []; for (let a2 = 300; a2 >= 60; a2 -= 12) { const r = (a2 * Math.PI) / 180; pts.push([ox + Math.sin(r) * 330, 1500 + Math.cos(r) * 70]); }
    o.push(<L px={ox} py={1500} anim={[{ property: "offsetY", keyframes: [{ at: 0, value: 0 }, { at: 0.3, value: -10 }, { at: 0.6, value: 0 }], repeat: Math.floor((d - 0.05) / 0.6) }]}>
      {P("M " + pts.map((p) => `${p[0] - ox + 540} ${p[1] - 1500 + 960}`).join(" L "), "#00000000", { stroke: { width: 18, color: C.pink, cap: "round" } })}</L>);
    o.push(...Label({ x: 250, y: 1700, text: label, t: labelT, d, color: C.pink2, size: 52, to: [330, 1560] }));
  } else if (kind === "corner") {
    o.push(<Glow x={1010} y={300} r={330} color={C.yellow} op={0.8} />);
    o.push(<L px={ox} py={oy} anim={[{ property: "rotation", keyframes: [{ at: 0, value: 0 }, { at: 0.25, value: -24 }, { at: 0.5, value: 0 }], repeat: Math.max(2, Math.floor((d - 0.05) / 0.5)) }]}>
      <Pigeon ox={540} oy={960} s={s} mood="focused" blink={blinkKF(d, 43)} /></L>);
    o.push(...Label({ x: 90, y: 1700, text: label, t: labelT, d, color: C.pink2, size: 52, to: [1000, 300] }));
  } else {
    o.push(<L px={ox} py={oy} anim={[{ property: "rotation", keyframes: [{ at: 0, value: -14 }, { at: 0.45, value: 14, easing: "ease-in-out" }, { at: 0.9, value: -14, easing: "ease-in-out" }], repeat: Math.max(2, Math.floor((d - 0.05) / 0.9)) }]}>
      <Pigeon ox={540} oy={960} s={s} mood="happy" /></L>);
    o.push(...Label({ x: 250, y: 1700, text: label, t: labelT, d, color: C.pink2, size: 52, to: [520, 1150] }));
  }
  o.push(<Dust n={20} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={kind.length * 3} />);
  return o;
}
export const S7b = (d) => Ritual(d, "anticlockwise", 33.3 - 32.51, "spin");
export const S7c = (d) => Ritual(d, "head in the corner", 35.9 - 34.63, "corner");
export const S7d = (d) => Ritual(d, "pendulum", 38.0 - 36.75, "pendulum");
// 8 bored timer 39.25–42.29
export function S8(d) {
  const cx = 540, cy = 860, r = 300, o = [night(), <Glow x={cx} y={cy} r={700} color={C.vio} op={0.45} />];
  o.push(<Live px={cx} py={cy + r} d={d} amp={0.02} period={1.6}>
    <TimerDial cx={cx} cy={cy} r={r} p={0} hand={false} />
    {P(polyD(I, [["M", cx - 130, cy - 40], ["L", cx - 60, cy - 40]]), "#00000000", { stroke: { width: 16, color: "#1B0F45", cap: "round" } })}
    {P(polyD(I, [["M", cx + 60, cy - 40], ["L", cx + 130, cy - 40]]), "#00000000", { stroke: { width: 16, color: "#1B0F45", cap: "round" } })}
    {E(I, cx - 95, cy - 28, 18, 10, "#1B0F45")}{E(I, cx + 95, cy - 28, 18, 10, "#1B0F45")}
    {P(polyD(I, [["M", cx - 60, cy + 120], ["L", cx + 60, cy + 120]]), "#00000000", { stroke: { width: 14, color: "#1B0F45", cap: "round" } })}
  </Live>);
  o.push(<Hand cx={cx} cy={cy} r={r} deg0={90} rate={24} d={d} />);
  [[200, 0], [540, 0.2], [880, 0.4]].forEach(([x, off], j) => {
    const [a, b] = toggles(0.1 + off, d - 0.1, 0.22, d);
    const hop = { property: "offsetY", keyframes: [{ at: 0, value: 0 }, { at: 0.2, value: -40 }, { at: 0.4, value: 0 }], repeat: Math.floor((d - 0.05) / 0.4) };
    o.push(<L anim={[a, hop]}><Pigeon ox={x} oy={1640} s={0.95} mood="happy" /></L>);
    o.push(<L anim={[b, hop]}><Pigeon ox={x} oy={1640} s={0.95} fx={-1} mood="happy" /></L>);
  });
  o.push(...Label({ x: 640, y: 1220, text: "zero interest", t: 0.6, d, color: C.vio, size: 40, to: [700, 1000] }));
  o.push(<Dust n={24} color="#F76BA6" dur={d} />, <Bokeh d={d} seed={23} dir={-1} />);
  return o;
}
// 9 superstition 42.29–45.75
export function S9(d) {
  const lt = (t) => t - 42.29;
  return [<LabNight />,
    <Live px={330} py={1640} d={d} amp={0.012} period={2.0}><Skinner ox={330} oy={1640} s={1.05} mood="smile" look={1} /></Live>,
    ...Label({ x: 420, y: 860, text: "SUPERSTITION", t: lt(43.2), d, color: C.pink2, size: 60, to: [400, 820] }),
    <L anim={[vis([[0, 0], [lt(44.6), 1]]), { property: "offsetY", from: 300, to: 0, at: lt(44.6), duration: 0.3, easing: "ease-out" }]}>
      {LPerson({ ox: 700, oy: 1820, s: 0.5, body: C.orange, mood: "shock" }, d, 51, 0.03)}
      {LPerson({ ox: 870, oy: 1840, s: 0.5, body: C.cyan, hair: "#5A3C1E", mood: "neutral" }, d, 52, 0.03)}
      {LPerson({ ox: 1010, oy: 1830, s: 0.5, body: C.pink, mood: "wince" }, d, 53, 0.03)}
    </L>,
    ...Label({ x: 720, y: 1230, text: "us", t: lt(44.7), d, color: C.orange, size: 50, to: [860, 1440] }),
    <Dust n={20} color="#F3D7A0" dur={d} />, <Bokeh d={d} seed={29} />];
}
// 10 bowler + socks 45.75–51.17 (day palette)
export function S10(d) {
  const lt = (t) => t - 45.75, ts = lt(48.85);
  return [<BowlingAlley />,
    <L px={540} py={900} anim={[{ property: "offsetY", from: 600, to: -360, at: 0.1, duration: 2.6, easing: "ease-out" }, { property: "scale", from: 1, to: 0.25, at: 0.1, duration: 2.6, easing: "ease-out" }, { property: "rotation", from: 0, to: 720, at: 0.1, duration: 2.6, easing: "ease-out" }]}>
      {E(I, 540, 960, 70, 70, "#2B2370")}{E(I, 520, 930, 10, 10, "#120A33")}{E(I, 560, 925, 10, 10, "#120A33")}{E(I, 542, 965, 10, 10, "#120A33")}</L>,
    <L px={540} py={1880} anim={[{ property: "rotation", keyframes: [{ at: 0, value: 0 }, { at: lt(46.5), value: 0 }, { at: lt(46.8), value: -16, easing: "ease-in-out" }, { at: lt(47.2), value: 12, easing: "ease-in-out" }, { at: lt(47.6), value: -20, easing: "ease-in-out" }, { at: lt(48.2), value: -8 }] }]}>
      <Person ox={540} oy={960} s={1.0} body={C.pink2} mood="wince" arm={1} /></L>,
    ...Label({ x: 520, y: 1150, text: "ball already gone", t: lt(47.5), d, color: C.vio, size: 36, to: [560, 640], hide: ts }),
    <L anim={[{ property: "offsetX", keyframes: [{ at: 0, value: 1300, easing: "hold" }, { at: ts, value: 1300 }, { at: ts + 0.3, value: 0, easing: "ease-out" }] }]}>
      <rect x={0} y={0} width={W} height={H} fill={lin(180, [0, "#F6CF4E"], [1, "#F29E5D"])} />
      <Glow x={540} y={900} r={600} color="#FFFFFF" op={0.5} />
      <L px={330} py={600} anim={[{ property: "rotation", keyframes: [{ at: 0, value: -6 }, { at: 0.5, value: 6, easing: "ease-in-out" }, { at: 1, value: -6, easing: "ease-in-out" }], repeat: Math.floor((d - 0.05) / 1) }]}><Sock x={540} y={960} s={1.3} col={C.pink2} stripe={C.cyan} /></L>
      <L px={700} py={640} anim={[{ property: "rotation", keyframes: [{ at: 0, value: 6 }, { at: 0.5, value: -6, easing: "ease-in-out" }, { at: 1, value: 6, easing: "ease-in-out" }], repeat: Math.floor((d - 0.05) / 1) }]}><Sock x={540} y={960} s={1.3} col={C.pink2} stripe={C.cyan} /></L>
    </L>,
    ...Label({ x: 330, y: 1460, text: "LUCKY!", t: ts + 0.35, d, color: C.vio, size: 70, to: [560, 1100] }),
    <Dust n={20} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={31} cols={["#FFFFFF", "#3CD9FE", "#F6CF4E"]} />];
}
// 11 debate 51.17–56.55
export function S11(d) {
  const lt = (t) => t - 51.17;
  const bub = (x, y, txt, t0, t1) => <L anim={[showBetween(t0, t1, d)]}>
    <rect x={x} y={y} width={220} height={140} radius={40} fill="#FFFFFF" />
    {P(polyD(I, [["M", x + 80, y + 130], ["L", x + 60, y + 190], ["L", x + 130, y + 130], ["Z"]]), "#FFFFFF")}
    <text x={x} y={y + 30} width={220} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={80} color={C.pink2}>{txt}</text></L>;
  return [<Hall />,
    LPerson({ ox: 270, oy: 1760, s: 0.95, body: C.vio, mood: "angry", arm: 1, hat: "#2B2370" }, d, 61, 0.025),
    LPerson({ ox: 810, oy: 1760, s: 0.95, fx: -1, body: C.plum, hair: "#E8E0F0", mood: "angry", arm: 1 }, d, 62, 0.025),
    <Ticker x={150} y={520} w={240} pairs={count(1948, 1971, lt(51.3), 0.6)} d={d} size={70} color={C.pink2} />,
    ...Label({ x: 410, y: 540, text: "Staddon & Simmelhag", t: lt(51.9), d, color: C.vio2, size: 36 }),
    bub(180, 820, "?!", lt(51.6), lt(53.4)), bub(680, 820, "!!", lt(52.5), lt(54.3)), bub(180, 820, "no!", lt(53.6), d), bub(680, 820, "yes!", lt(54.4), d),
    <Dust n={20} color="#F3D7A0" dur={d} />, <Bokeh d={d} seed={37} dir={-1} />];
}
// 12 ending 56.55–63.5
export function S12(d) {
  const lt = (t) => t - 56.55;
  const [a, b] = toggles(0.5, d - 0.1, 0.2, d);
  return [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, "#120A38"], [1, C.night1])} />, <Stars n={90} D={d} />,
    <L px={540} py={1000} anim={[{ property: "scale", keyframes: [{ at: 0, value: 1 }, { at: 0.8, value: 1.12, easing: "ease-in-out" }, { at: 1.6, value: 1, easing: "ease-in-out" }], repeat: Math.floor((d - 0.05) / 1.6) }]}><Glow x={540} y={960} r={560} color={C.pink} op={0.45} /></L>,
    <TimerDial cx={540} cy={1000} r={220} p={0} hand={false} />,
    <Hand cx={540} cy={1000} r={220} deg0={300} rate={24} d={d} />,
    <LP ox={540} oy={1700} s={1.1} mood="happy" d={d} seed={71} show={a} />, <LP ox={540} oy={1700} s={1.1} fx={-1} mood="happy" d={d} seed={71} show={b} />,
    <frame x={0} y={540} width={W} height={160} layout="none" origin="center" animate={pop(lt(62.0), 0.6)}>
      <text x={0} y={0} width={W} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={130} color="#FFFFFF" shadow={{ x: 0, y: 6, blur: 30, color: C.pink2 }}>What if...?</text></frame>,
    <Bokeh d={d} seed={41} />];
}
export function Spiral(d) {
  const rings = [];
  [C.pink2, C.vio, C.pink, C.night1].forEach((col, i) => rings.push(
    <L px={540} py={960} anim={[{ property: "scale", keyframes: [{ at: 0, value: 0.01 }, { at: d * 0.5, value: 1.3 - i * 0.12 }, { at: d - 0.02, value: 0.01 }] }, { property: "rotation", from: 0, to: 220, at: 0, duration: d - 0.02, easing: "linear" }]}>
      {E(I, 540 + i * 30, 960, 1300 - i * 230, 1300 - i * 230, col)}</L>));
  return rings;
}
