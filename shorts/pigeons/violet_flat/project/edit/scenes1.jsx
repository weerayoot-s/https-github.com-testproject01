import { W, H, C, tf, polyD, P, E, lin, Glow, Dust } from "./lib.jsx";
import { Pigeon, Skinner } from "./chars.jsx";
import { LabNight, BoxInside, SkinnerBox, TimerDial } from "./sets.jsx";
import { L, vis, showBetween, toggles, pop, fall, Grain, blinkKF, Live, Label, Ticker, count, Bokeh } from "./anim.jsx";
const I = tf(0, 0, 1, 1);
export const Hand = ({ cx, cy, r, deg0, rate, d }) =>
  <L px={cx} py={cy} anim={[{ property: "rotation", from: deg0, to: deg0 + rate * d, at: 0, duration: d, easing: "linear" }]}>
    {P(`M 540 960 L 540 ${960 - r * 0.82}`, "#00000000", { stroke: { width: Math.max(8, r * 0.07), color: "#1B0F45", cap: "round" } })}
    {E(I, 540, 960, r * 0.1, r * 0.1, "#1B0F45")}
  </L>;
// a living pigeon (breathes, blinks); `show` = optional opacity anim
export const LP = ({ ox, oy, s, fx = 1, mood = "neutral", peck = 0, d, seed = 1, show, amp = 0.025, more = [] }) =>
  <Live px={ox} py={oy} d={d} amp={amp} period={1.4 + (seed % 3) * 0.2} extra={[...(show ? [show] : []), ...more]}>
    <Pigeon ox={ox} oy={oy} s={s} fx={fx} mood={mood} peck={peck} blink={blinkKF(d, seed)} /></Live>;
export const Spinner = ({ ox, oy, s, d, t0, t1, step = 0.16, mood = "focused" }) => {
  const [a, b] = toggles(t0, t1, step, d);
  return [<LP ox={ox} oy={oy} s={s} mood={mood} d={d} seed={3} show={a} />, <LP ox={ox} oy={oy} s={s} fx={-1} mood={mood} d={d} seed={3} show={b} />];
};
// 1 hook 0–5.31
export function S1(d) {
  const drops = [[0.35, 300, 520, 30], [0.8, 760, 380, 24], [1.3, 180, 900, 22], [1.75, 620, 700, 34], [2.2, 900, 1300, 22],
    [2.6, 420, 300, 26], [3.0, 980, 1290, 26], [3.4, 250, 600, 20], [3.9, 700, 450, 28], [4.4, 520, 820, 24], [4.8, 330, 1180, 22]];
  return [<BoxInside />,
    ...drops.map(([t, x, y, r]) => <L anim={fall(t, 1600, 0.5)}>{Grain(x, y + 500, r)}</L>),
    ...Spinner({ ox: 470, oy: 1520, s: 2.2, d, t0: 3.6, t1: d - 0.05 }),
    <Dust n={30} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={4} />];
}
// 2 lab 5.31–11.03
export function S2(d) {
  const lt = (t) => t - 5.31;
  return [<LabNight />,
    <SkinnerBox cx={760} by={1180} w={460} lit={0.5} />,
    <LP ox={720} oy={1150} s={0.85} mood="shock" d={d} seed={5} show={vis([[0, 0], [lt(10.25) - 0.35, 1]])} more={[{ property: "offsetY", from: -500, to: 0, at: lt(10.25) - 0.35, duration: 0.35, easing: "ease-in" }]} />,
    <TimerDial cx={760} cy={720} r={88} p={0} hand={false} />,
    <Hand cx={760} cy={720} r={88} deg0={200} rate={24} d={d} />,
    <Live px={290} py={1560} d={d} amp={0.012} period={2.2}><Skinner ox={290} oy={1560} s={1.0} mood="neutral" look={1} blink={blinkKF(d, 9)} /></Live>,
    <Ticker x={600} y={1240} w={300} pairs={count(1900, 1948, lt(5.55), 0.7)} d={d} size={76} color={C.vio} />,
    ...Label({ x: 50, y: 470, text: "B. F. Skinner", t: lt(7.9), d, color: C.pink2, size: 40, to: [290, 700] }),
    ...Label({ x: 540, y: 520, text: "hungry pigeon", t: lt(9.3), d, color: C.orange, size: 36, to: [720, 1000] }),
    <Dust n={24} color="#F3D7A0" dur={d} />, <Bokeh d={d} seed={7} dir={-1} />];
}
// 3 box + timer 11.03–16.09
export function S3(d) {
  const lt = (t) => t - 11.03, dropT = lt(11.86), rate = 24, deg0 = 360 - dropT * rate;
  const secs = []; for (let k = 0; k * 1 < d; k++) { const tt = dropT - 1 + k; if (tt >= 0 && tt < d - 0.05) secs.push([tt, `${(((k - 1) % 15) + 15) % 15} s`]); }
  return [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, C.night1], [1, C.night0])} />,
    <Glow x={540} y={700} r={700} color={C.lav2} op={0.3} />,
    <SkinnerBox cx={540} by={1640} w={880} lit={0.6} />,
    <LP ox={430} oy={1580} s={1.25} mood="neutral" d={d} seed={2} />,
    <L anim={fall(dropT + 0.5, 700, 0.35)}>{Grain(880, 1560, 18)}{Grain(910, 1562, 16)}{Grain(850, 1564, 15)}</L>,
    <TimerDial cx={540} cy={640} r={210} p={0} hand={false} />,
    <Hand cx={540} cy={640} r={210} deg0={deg0} rate={rate} d={d} />,
    <Ticker x={110} y={430} w={190} pairs={[[0.05, "14 s"], ...secs]} d={d} size={48} color={C.night2} />,
    ...Label({ x: 640, y: 860, text: "every 15 s", t: lt(12.2), d, color: C.pink2, size: 44, to: [640, 440] }),
    ...Label({ x: 60, y: 1080, text: "no buttons", t: lt(14.15), d, color: C.vio, size: 40 }),
    ...Label({ x: 420, y: 1180, text: "nothing to learn", t: lt(14.96), d, color: C.plum, size: 40 }),
    <Dust n={18} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={11} />];
}
// 4 close-up wait / it doesn't 16.09–19.45 — eye centred for the crash zoom
export function S4(d) {
  const lt = (t) => t - 16.09, s = 3.2, ox = 540 - 88 * s, oy = 960 + 211 * s + 80, sw = lt(18.3);
  return [<BoxInside />,
    <LP ox={ox} oy={oy} s={s} mood="neutral" d={d} seed={6} show={showBetween(0, sw, d)} amp={0.012} />,
    <L anim={[showBetween(sw, d, d), { property: "offsetX", keyframes: [{ at: 0, value: 0 }, { at: sw, value: 0 }, { at: sw + 0.06, value: 22 }, { at: sw + 0.12, value: -18 }, { at: sw + 0.18, value: 12 }, { at: sw + 0.24, value: 0 }, { at: d - 0.02, value: 0 }] }]}>
      <Pigeon ox={ox} oy={oy} s={s} mood="shock" /></L>,
    ...Label({ x: 700, y: 1480, text: "?!", t: sw, d, color: C.pink2, size: 90 }),
    <Dust n={20} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={13} dir={-1} />];
}
// 5 the accident loop 19.45–26.57
export function S5(d) {
  const lt = (t) => t - 19.45, ox = 420, oy = 1560, s = 1.9, t1 = lt(20.85), t2 = lt(22.3), t3 = lt(24.8);
  return [<BoxInside />,
    <LP ox={ox} oy={oy} s={s} mood="neutral" d={d} seed={8} show={vis([[0, 1], [t1, 0], [t2, 1], [t3, 0]])} />,
    <LP ox={ox} oy={oy} s={s} fx={-1} mood="focused" d={d} seed={8} show={vis([[0, 0], [t1, 1], [t2, 0]])} />,
    <LP ox={ox} oy={oy} s={s} mood="happy" peck={0.5} d={d} seed={8} show={vis([[0, 0], [t3, 1]])} />,
    <L anim={fall(lt(21.15), 1500, 0.4)}>{Grain(900, 1330, 26)}{Grain(960, 1334, 22)}</L>,
    <L anim={fall(lt(24.75), 1500, 0.4)}>{Grain(1010, 1330, 24)}{Grain(850, 1334, 22)}{Grain(940, 1326, 20)}</L>,
    <Ticker x={70} y={620} w={300} pairs={[[t1, "turns: 1"], [t2, "turns: 2"]]} d={d} size={44} color={C.vio} />,
    <Ticker x={600} y={640} w={260} pairs={count(0, 15, lt(23.36), 1.3, (v) => `+${v} s`, 15)} d={d} size={52} color={C.orange} />,
    <frame x={240} y={880} width={600} height={150} layout="none" origin="center" animate={[...pop(lt(25.72), 2.2), { property: "rotation", from: -8, to: -8, at: 0, duration: 0.1 }]}>
      <rect x={0} y={0} width={600} height={150} radius={18} fill={C.pink2} shadow={{ x: 0, y: 10, blur: 24, color: "#0d062877" }} />
      <text x={0} y={20} width={600} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={110} color="#FFFFFF">PROOF!</text></frame>,
    <Dust n={24} color="#FFFFFF" dur={d} />, <Bokeh d={d} seed={15} />];
}
// 6 loop diagram 26.57–29.77
export function S6(d) {
  const lt = (t) => t - 26.57, cx = 540, cy = 1020, R = 330;
  const ring = [];
  for (let i = 0; i < 3; i++) {
    const a0 = i * 120 + 15, a1 = a0 + 90, pts = [];
    for (let a = a0; a <= a1; a += 10) { const r = (a * Math.PI) / 180; pts.push([540 + Math.sin(r) * R, 960 - Math.cos(r) * R]); }
    ring.push(P("M " + pts.map((p) => p.join(" ")).join(" L "), "#00000000", { stroke: { width: 26, color: C.pink, cap: "round" } }));
    const r = (a1 * Math.PI) / 180, ex = 540 + Math.sin(r) * R, ey = 960 - Math.cos(r) * R, tx = Math.cos(r), ty = Math.sin(r);
    ring.push(P(`M ${ex + tx * 46} ${ey + ty * 46} L ${ex - ty * 40} ${ey + tx * 40} L ${ex - tx * 46} ${ey - ty * 46} Z`, C.pink));
  }
  return [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, C.night0], [1, C.night1])} />,
    <Glow x={cx} y={cy} r={620} color={C.vio} op={0.5} />,
    <L px={cx} py={cy} anim={[{ property: "rotation", from: 0, to: 160, at: 0, duration: d, easing: "linear" }]}>{ring}</L>,
    <TimerDial cx={cx} cy={cy} r={150} p={0} hand={false} />,
    <Hand cx={cx} cy={cy} r={150} deg0={0} rate={110} d={d} />,
    ...Label({ x: 430, y: 560, text: "MOVE", t: 0.05, d, color: C.vio, size: 50 }),
    ...Label({ x: 760, y: 1300, text: "FOOD", t: 0.35, d, color: C.orange, size: 50 }),
    ...Label({ x: 90, y: 1300, text: "AGAIN", t: 0.65, d, color: C.pink2, size: 50 }),
    <rect x={190} y={1600} width={700} height={50} radius={25} fill={C.night2} />,
    ...Array.from({ length: 10 }, (_, i) => <rect x={196 + i * 69} y={1606} width={62} height={38} radius={19} fill={i < 2 ? C.pink : (i < 6 ? C.pink3 : C.yellow)}
      animate={i < 2 ? [] : [vis([[0, 0], [lt(28.3) + (i - 2) * 0.1, 1]])]} />),
    <Ticker x={390} y={1680} w={300} pairs={count(20, 100, lt(28.2), 0.85, (v) => `${v}%`, 16)} d={d} size={46} color={C.pink2} />,
    <Dust n={24} color="#F76BA6" dur={d} />, <Bokeh d={d} seed={17} dir={-1} />];
}
