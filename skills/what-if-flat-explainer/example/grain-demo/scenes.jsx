// Grain Primary demo: "ยาพารา 1 เม็ด ไปไหนบ้าง?" - follow-cam down the gullet -> stomach (coating melts)
// -> dive into the gut wall (villi, blood) -> pullback into a lens on the body map -> colour wipe to
// liver + kidneys -> end card. Times are seconds of the final video (no voice-over in this demo).
import { W, H, pen, P } from "./lib.jsx";
import { VScene, Lv, Swap, Lens } from "./violet.jsx";
import { G, GrainBG, Tube, HeadSide, Pill, Stomach, Villi, BloodFlow, BodyMap, Liver, Kidneys, GCap, GEnd, Cam, Move, Sparkles } from "./grain.jsx";
export const END = 19.0;
const f3 = (v) => +v.toFixed(3);
const dots = (list, r = 9) => { const p = pen(0, 0, 1); return [P(list.map(([x, y]) => p.e(x, y, r * 2.2)).join(" "), "#FFFFFF44"), P(list.map(([x, y]) => p.e(x, y, r)).join(" "), "#FFFFFF")]; };
// a little group of drug particles riding a path: keys [[t, x, y], ...] in absolute coords
const Ride = (keys, n = 5, seed = 1) => { const o = []; for (let i = 0; i < n; i++) o.push([Math.sin(i * 2.4 + seed) * 26, Math.cos(i * 1.7 + seed) * 22]);
  return <Move keys={keys.map(([t, x, y]) => [t, x, y])}>{dots(o, 8)}</Move>; };

// S1 0-3.4: the swallow. The camera rides the pill down the gullet.
const GUL = [[150, 700], [420, 760], [560, 900], [600, 1200], [600, 1700], [600, 2800]];
export function S1() {
  const t0 = 0, t1 = 3.4, d = t1;
  return <VScene t0={t0} t1={t1} first={true} push={0}>
    <Cam keys={[[0, 1, 540, 960], [1.0, 1.35, 420, 820], [2.4, 1.6, 600, 1300], [3.4, 1.6, 600, 1950]]}>
      {GrainBG({ col: G.blue, dur: d, seed: 2 })}{HeadSide({ x: 0, y: 700 })}{Tube({ pts: GUL, w: 130 })}
      <Move keys={[[0, 0, 0], [0.9, 270, 60], [1.5, 410, 200], [2.4, 450, 600], [3.4, 450, 1300]]}>{Pill({ cx: 150, cy: 700, r: 46, ring: true })}</Move>
    </Cam>
    <GCap words={[["กินยาพารา", 0.15], ["1", 0.6], ["เม็ด", 0.75]]} hi={[1]} dur={1.7} />
    <GCap words={[["แล้วมัน", 1.75], ["ไปไหน?", 2.15]]} hi={[1]} at={0} dur={d} />
  </VScene>;
}
// S2 3.4-6.6: into the stomach, the coating melts and the medicine breaks free
const STOM = (d, still) => [GrainBG({ col: G.yellow, dur: d, seed: 4 }), Stomach({ cx: 560, cy: 980 })];
export function S2() {
  const t0 = 3.4, t1 = 6.6, L0 = Lv(t0, "cut"), d = L0(t1), melt = L0(5.2);
  return <VScene t0={t0} t1={t1} enter="cut" push={0.05}>
    {STOM(d)}
    <Swap dur={d} items={[[0, <Move keys={[[0, 0, 0], [0.5, -100, 620], [1.2, -370, 1030]]}>{Pill({ cx: 820, cy: 80, r: 40 })}</Move>],
      [melt, [<Move keys={[[0, 0, 0], [0.05, 0, 0]]}>{dots([[450, 1110], [420, 1090], [480, 1100], [440, 1140], [470, 1130], [405, 1125]], 9)}</Move>,
        Sparkles({ n: 18, seed: 31, dur: d - melt, area: [330, 980, 260, 220] })]]]} />
    <GCap words={[["ในกระเพาะ", 0.15], ["เคลือบยา", melt], ["ละลาย", melt + 0.35]]} hi={[2]} at={0} dur={d} />
  </VScene>;
}
// S3 6.6-9.8: dive into the gut wall: the medicine slips through the villi into the blood
const GUT = (d) => [GrainBG({ col: G.blue, dur: d, seed: 6 }), <rect x={-700} y={-700} width={W + 1400} height={1420} fill={G.red} />, Villi({ y: 640 }), BloodFlow({ dur: d, n: 28, area: [-600, 840, W + 1200, 1500] })];
const L3 = (pre) => ({ from: [...STOM(pre), ...dots([[450, 1110], [420, 1090], [480, 1100], [440, 1140], [470, 1130], [405, 1125]], 9)], f: [450, 1115], S: 11, dur: pre, bg: G.red, halo: G.yellowL, fly: { kind: "dot", n: 14, cols: ["#FFFFFF", G.yellowL] } });
export function S3() {
  const t0 = 6.6, t1 = 9.8, lk = L3(1.2), L0 = Lv(t0, "dive", lk), d = L0(t1), a = L0(6.8);
  return <VScene t0={t0} t1={t1} enter="dive" link={lk} push={0}>
    <Cam keys={[[0, 1.25, 540, 600], [L0(7.4), 1.25, 540, 640], [L0(9.0), 1.15, 540, 1080], [d, 1.15, 540, 1100]]}>
      {GUT(d)}
      {Ride([[0, 300, 380], [a, 300, 380], [L0(8.0), 310, 760], [L0(9.4), 140, 1000], [d, 80, 1010]], 5, 1)}
      {Ride([[0, 760, 330], [a + 0.2, 760, 330], [L0(8.2), 770, 760], [L0(9.5), 560, 1080], [d, 500, 1090]], 5, 4)}
    </Cam>
    <GCap words={[["ซึมผ่านลำไส้", L0(7.0)], ["เข้ากระแสเลือด", L0(8.2)]]} hi={[1]} at={0} dur={d} />
  </VScene>;
}
// S4 9.8-12.8: pull back out of the blood into a lens on the body: it reaches everywhere in 30-60 min
const LENS = [330, 1000], LR = 190;
const L4 = (pre) => ({ from: GUT(pre), f: LENS, S: 1080 / (2 * LR) * 1.1, dur: pre, bg: G.blue, halo: G.peachL, fly: { kind: "dot", n: 10, cols: ["#FFFFFF"] } });
export function S4() {
  const t0 = 9.8, t1 = 12.8, lk = L4(1.2), L0 = Lv(t0, "pullback", lk), d = L0(t1), a = L0(10.2);
  const routes = [[[580, 760], [700, 820], [800, 1080]], [[580, 760], [380, 820], [290, 1080]], [[580, 760], [620, 1150], [650, 1560]], [[580, 760], [470, 1150], [440, 1560]], [[580, 760], [560, 600], [540, 470]]];
  return <VScene t0={t0} t1={t1} enter="pullback" link={lk} push={0.04}>
    {GrainBG({ col: G.blue, dur: d, seed: 8 })}{BodyMap({ cx: 540, cy: 860 })}
    {routes.map((r, i) => Ride([[0, r[0][0], r[0][1]], [a + i * 0.08, r[0][0], r[0][1]], [L0(11.2), r[1][0], r[1][1]], [L0(12.2), r[2][0], r[2][1]], [d, r[2][0], r[2][1]]], 3, i))}
    <Lens cx={LENS[0]} cy={LENS[1]} r={LR} dur={d} bg={G.blue} ring={G.peachL}>{BloodFlow({ dur: d, area: [0, 0, 2 * LR, 2 * LR], n: 9 })}</Lens>
    <GCap words={[["ไปถึงทั่วร่างกาย", L0(10.3)], ["ใน", L0(11.3)], ["30-60 นาที", L0(11.5)]]} hi={[2]} y={1600} at={0} dur={d} />
  </VScene>;
}
// S5 12.8-15.8: colour wipe to the liver and kidneys: the liver breaks it down, the kidneys flush it out
export function S5() {
  const t0 = 12.8, t1 = 15.8, lk = { cols: [G.red, G.yellow, G.blue] }, L0 = Lv(t0, "wipe", lk), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="wipe" link={lk} push={0.05}>
    {GrainBG({ col: G.yellow, dur: d, seed: 10 })}{Liver({ cx: 540, cy: 560 })}{Kidneys({ cx: 540, cy: 980, s: 0.95 })}
    {Ride([[0, 540, 560], [L0(14.0), 540, 560], [L0(14.5), 380, 960], [L0(15.3), 520, 1540], [d, 540, 1550]], 4, 2)}
    {Ride([[0, 700, 540], [L0(14.1), 700, 540], [L0(14.6), 700, 960], [L0(15.4), 560, 1550], [d, 560, 1560]], 4, 5)}
    <GCap words={[["ตับ", L0(13.0)], ["ย่อยยา", L0(13.3)], ["ไต", L0(14.4)], ["ขับออก", L0(14.7)]]} hi={[1, 3]} y={1250} at={0} dur={d} />
  </VScene>;
}
// S6 15.8-19: end card
export function S6() {
  const t0 = 15.8, t1 = END, L0 = Lv(t0, "dissolve"), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="dissolve" push={0.03}>
    {GrainBG({ col: G.yellow, dur: d, seed: 12, sparkle: 8 })}{Pill({ cx: 540, cy: 560, r: 64 })}
    <GEnd lines={[["ผู้ใหญ่ กินยาพารา", G.navy], ["ไม่เกิน 4,000 มก./วัน", G.red]]} at={L0(16.1)} dur={d - L0(16.1)} y={760} size={88} step={0.6} />
  </VScene>;
}
