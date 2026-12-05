import { W, H, C, tf, polyD, P, E, lin, Glow, Dust } from "./lib.jsx";
import { Pigeon, Skinner } from "./chars.jsx";
import { LabNight, BoxInside, SkinnerBox, TimerDial } from "./sets.jsx";
import { L, vis, showBetween, toggles, pop, fall, PopChip, Grain } from "./anim.jsx";
const I = tf(0, 0, 1, 1);
// rotating clock hand: deg0 at local 0, deg/s rate
const Hand = ({ cx, cy, r, deg0, rate, d }) =>
  <L px={cx} py={cy} anim={[{ property: "rotation", from: deg0, to: deg0 + rate * d, at: 0, duration: d, easing: "linear" }]}>
    {P(`M 540 960 L 540 ${960 - r * 0.82}`, "#00000000", { stroke: { width: Math.max(8, r * 0.07), color: "#1B0F45", cap: "round" } })}
    {E(I, 540, 960, r * 0.1, r * 0.1, "#1B0F45")}
  </L>;
// a pigeon that flips direction (spins) between t0 and t1
const Spinner = ({ ox, oy, s, d, t0, t1, step = 0.16, mood = "focused" }) => {
  const [a, b] = toggles(t0, t1, step, d);
  return [<L anim={[a]}><Pigeon ox={ox} oy={oy} s={s} fx={1} mood={mood} /></L>,
          <L anim={[b]}><Pigeon ox={ox} oy={oy} s={s} fx={-1} mood={mood} /></L>];
};
// 1 hook 0–5.31
export function S1(d) {
  const drops = [[0.35, 300, 520, 30], [0.8, 760, 380, 24], [1.3, 180, 900, 22], [1.75, 620, 700, 34], [2.2, 900, 1300, 22],
    [2.6, 420, 300, 26], [3.0, 980, 1290, 26], [3.4, 250, 600, 20], [3.9, 700, 450, 28], [4.4, 520, 820, 24], [4.8, 330, 1180, 22]];
  return [<BoxInside />,
    ...drops.map(([t, x, y, r]) => <L anim={fall(t, 1600, 0.5)}>{Grain(x, y + 500, r)}</L>),
    ...Spinner({ ox: 470, oy: 1520, s: 2.2, d, t0: 3.6, t1: d - 0.05 }),
    <Dust n={24} color="#FFFFFF" dur={d} />];
}
// 2 lab 5.31–11.03 (local)
export function S2(d) {
  const lt = (t) => t - 5.31;
  return [<LabNight />,
    <SkinnerBox cx={760} by={1180} w={460} lit={0.5} />,
    <L anim={fall(lt(10.25), 500, 0.35)}><Pigeon ox={720} oy={1150} s={0.85} mood="shock" /></L>,
    <TimerDial cx={760} cy={720} r={88} p={0} hand={false} />,
    <Hand cx={760} cy={720} r={88} deg0={200} rate={24} d={d} />,
    <Skinner ox={290} oy={1560} s={1.0} mood="smile" look={1} />,
    <PopChip x={620} y={1240} text="1948" t={lt(5.6)} color={C.vio} size={80} />,
    <PopChip x={60} y={480} text="B. F. Skinner" t={lt(7.9)} color={C.pink2} size={40} />,
    <PopChip x={560} y={560} text="hungry pigeon" t={lt(9.3)} color={C.orange} size={36} />,
    <Dust n={20} color="#F3D7A0" dur={d} />];
}
// 3 box + timer 11.03–16.09
export function S3(d) {
  const lt = (t) => t - 11.03, dropT = lt(11.86);
  const rate = 24, deg0 = 360 - dropT * rate;
  return [<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={lin(180, [0, C.night1], [1, C.night0])} />,
    <Glow x={540} y={700} r={700} color={C.lav2} op={0.3} />,
    <SkinnerBox cx={540} by={1640} w={880} lit={0.6} />,
    <Pigeon ox={430} oy={1580} s={1.25} mood="neutral" />,
    <L anim={fall(dropT + 0.5, 700, 0.35)}>{Grain(880, 1560, 18)}{Grain(910, 1562, 16)}{Grain(850, 1564, 15)}</L>,
    <TimerDial cx={540} cy={640} r={210} p={0} hand={false} />,
    <Hand cx={540} cy={640} r={210} deg0={deg0} rate={rate} d={d} />,
    <PopChip x={660} y={850} text="every 15 s" t={lt(12.2)} color={C.pink2} size={44} />,
    <PopChip x={60} y={1080} text="no buttons" t={lt(14.15)} color={C.vio} size={40} />,
    <PopChip x={420} y={1180} text="nothing to learn" t={lt(14.96)} color={C.plum} size={40} />];
}
// 4 close-up wait / it doesn't 16.09–19.45 — eye centred for the crash zoom
export function S4(d) {
  const lt = (t) => t - 16.09, s = 3.2, ox = 540 - 88 * s, oy = 960 + 211 * s + 80;
  const sw = lt(18.3);
  return [<BoxInside />,
    <L anim={[showBetween(0, sw, d)]}><Pigeon ox={ox} oy={oy} s={s} mood="neutral" /></L>,
    <L anim={[showBetween(sw, d, d), { property: "offsetX", keyframes: [{ at: 0, value: 0 }, { at: sw, value: 0 }, { at: sw + 0.06, value: 22 }, { at: sw + 0.12, value: -18 }, { at: sw + 0.18, value: 12 }, { at: sw + 0.24, value: 0 }, { at: d - 0.02, value: 0 }] }]}>
      <Pigeon ox={ox} oy={oy} s={s} mood="shock" /></L>,
    <PopChip x={680} y={1500} text="?!" t={sw} color={C.pink2} size={90} />];
}
// 5 the accident loop 19.45–26.57
export function S5(d) {
  const lt = (t) => t - 19.45, ox = 420, oy = 1560, s = 1.9;
  const t1 = lt(20.85), t2 = lt(22.3), t3 = lt(24.8);
  const A = vis([[0, 1], [t1, 0], [t2, 1], [t3, 0]]), B = vis([[0, 0], [t1, 1], [t2, 0]]), Hp = vis([[0, 0], [t3, 1]]);
  return [<BoxInside />,
    <L anim={[A]}><Pigeon ox={ox} oy={oy} s={s} mood="neutral" /></L>,
    <L anim={[B]}><Pigeon ox={ox} oy={oy} s={s} fx={-1} mood="focused" /></L>,
    <L anim={[Hp]}><Pigeon ox={ox} oy={oy} s={s} mood="happy" peck={0.5} /></L>,
    <L anim={fall(lt(21.15), 1500, 0.4)}>{Grain(900, 1330, 26)}{Grain(960, 1334, 22)}</L>,
    <L anim={fall(lt(24.75), 1500, 0.4)}>{Grain(1010, 1330, 24)}{Grain(850, 1334, 22)}{Grain(940, 1326, 20)}</L>,
    <PopChip x={90} y={620} text="turn #1" t={t1} color={C.vio} size={40} />,
    <PopChip x={90} y={720} text="turn #2" t={t2} color={C.vio} size={40} />,
    <PopChip x={560} y={680} text="+15 s" t={lt(23.4)} color={C.orange} size={52} />,
    <PopChip x={240} y={880} text="PROOF!" t={lt(25.72)} color={C.pink2} size={110} rot={-8} />];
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
    <L px={cx} py={cy} anim={[{ property: "rotation", from: 0, to: 140, at: 0, duration: d, easing: "linear" }]}>{ring}</L>,
    <TimerDial cx={cx} cy={cy} r={150} p={0} hand={false} />,
    <Hand cx={cx} cy={cy} r={150} deg0={0} rate={110} d={d} />,
    <PopChip x={430} y={560} text="MOVE" t={0.05} color={C.vio} size={50} />,
    <PopChip x={760} y={1300} text="FOOD" t={0.35} color={C.orange} size={50} />,
    <PopChip x={90} y={1300} text="AGAIN" t={0.65} color={C.pink2} size={50} />,
    <rect x={190} y={1600} width={700} height={50} radius={25} fill={C.night2} />,
    ...Array.from({ length: 10 }, (_, i) => <rect x={196 + i * 69} y={1606} width={62} height={38} radius={19} fill={i < 2 ? C.pink : (i < 6 ? C.pink3 : C.yellow)}
      animate={i < 2 ? [] : [vis([[0, 0], [lt(28.3) + (i - 2) * 0.1, 1]])]} />),
    <text x={190} y={1680} width={700} align="center" fontFamily="Metropolis" fontWeight={800} fontSize={40} color={C.cream}>habit strength</text>];
}
