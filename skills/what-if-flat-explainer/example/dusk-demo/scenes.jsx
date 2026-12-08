// Dusk Anime demo: "ถ้าดวงจันทร์หายไป" (what if the Moon disappeared). Music + SFX, no voice yet.
// S1 dusk city, the Moon flashes out -> S2 pull back to the Earth from orbit, the empty orbit ->
// S3 dive into the sea: tides about a third as strong -> S4 a moonless night, punch line.
import { W, H, pen, L, P } from "./lib.jsx";
import { VScene, Lv, Swap } from "./violet.jsx";
import { Flash, Grade } from "./fx.jsx";
import { D, DuskSky, StreakClouds, DCity, Water, Flare, EarthLimb, Moon, BigNum, Callout, DCap, SpeedBurst } from "./dusk.jsx";
export const END = 16.6;
const NB = " ";
const CITY = (d, moon) => [DuskSky({ y: 1150, dur: d, glowX: 300 }), StreakClouds({ rows: [[640, 40, 560], [720, 460, 1080], [800, -40, 420]], drift: d > 1 ? -40 : 0, dur: d }),
  moon ? Moon({ cx: 760, cy: 500, r: 105 }) : null, ...DCity({ y: 1150 }), ...Water({ y: 1150, rx: moon ? 760 : null })];
export function S1() {
  const d = 4.2, gone = 2.5;
  return <VScene t0={0} t1={d} first={true} push={0.06}>
    <Swap dur={d} items={[[0, CITY(gone, true)], [gone, CITY(d - gone, false)]]} />
    <Flash at={gone - 0.05} dur={0.5} color={D.cream} peak={0.7} />
    {Grade({ mood: "dusk", dur: d, fadeIn: 0, k: 0.5 })}
    <DCap words={[["ถ้าคืนนี้...", 0.2], ["ดวงจันทร์", 1.4], ["หายไป", 2.4]]} hi={[2]} dur={d} />
  </VScene>;
}
const EARTH = (d) => [<rect x={-700} y={-700} width={W + 1400} height={H + 1400} fill={D.sky0} />, ...DuskSky({ y: 700, dur: d, stars: 120, warm: 0.4 }), ...EarthLimb({ cx: 540, cy: 2600, r: 1700, seed: 7 })];
export function S2() {
  const t0 = 4.2, t1 = 8.4, lk = { from: CITY(1.2, false), f: [620, 1060], S: 12, dur: 1.2, bg: D.sky1, halo: D.horizon, fly: { kind: "dot", n: 12, cols: ["#FFFFFF"] } };
  const L0 = Lv(t0, "pullback", lk), d = L0(t1), p = pen(0, 0, 1);
  return <VScene t0={t0} t1={t1} enter="pullback" link={lk} push={0.04}>
    {EARTH(d)}
    <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "opacity", from: 0, to: 1, at: L0(5.4), duration: 0.4 }]}>
      {L(p.e(540, 2600, 2350, 2350), D.cream + "55", 3, { dash: [14, 18] })}
      {P(p.e(830, 268, 46), "#00000000", { stroke: { width: 3, color: D.cream } })}
    </frame>
    <Callout pts={[[830, 320], [720, 520], [380, 520]]} label="MOON · ว่างเปล่า" sub="ไม่มีอะไรโคจรอยู่ตรงนี้แล้ว" at={L0(5.6)} dur={d - L0(5.6)} />
    <BigNum text="384,400" unit="กม." sub="ระยะทางเฉลี่ยถึงดวงจันทร์" y={150} size={150} at={L0(6.4)} dur={d - L0(6.4)} />
    <DCap words={[["วงโคจรที่เคยมี", L0(5.4)], ["ดวงจันทร์", L0(6.3)], ["ว่างเปล่า", L0(7.2)]]} hi={[2]} at={0} dur={d} />
  </VScene>;
}
export function S3() {
  const t0 = 8.4, t1 = 12.4, lk = { from: EARTH(1.2), f: [300, 1300], S: 10, dur: 1.2, bg: D.water0, halo: D.atmo, fly: { kind: "cloud", n: 12, cols: ["#FFFFFF", D.cloudLit] } };
  const L0 = Lv(t0, "dive", lk), d = L0(t1), p = pen(0, 0, 1), low = L0(10.0);
  return <VScene t0={t0} t1={t1} enter="dive" link={lk} push={0.05}>
    {DuskSky({ y: 1000, dur: d, glowX: 540, warm: 1.2 })}{StreakClouds({ rows: [[600, 0, 600], [690, 500, 1080]], seed: 12, drift: 30, dur: d })}
    <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetY", keyframes: [{ at: 0, value: -120, easing: "hold" }, { at: low, value: -120, easing: "ease-in-out" }, { at: f3(low + 1.2), value: 0 }] }]}>{Water({ y: 1000, rx: 540 })}</frame>
    {L(p.raw(["M", 60, 880, "L", 1020, 880]), D.cream + "AA", 3, { dash: [16, 14] })}
    <Callout pts={[[900, 880], [900, 760], [600, 760]]} label="น้ำขึ้นสูงสุด · เดิม" at={L0(9.6)} dur={d - L0(9.6)} size={30} />
    <BigNum text="1/3" sub="TIDES · แรงน้ำขึ้นน้ำลงเหลือราว" y={210} at={L0(10.6)} dur={d - L0(10.6)} />
    <DCap words={[["น้ำขึ้นน้ำลง", L0(9.0)], ["จะอ่อนลง", L0(9.9)], ["เหลือราว", L0(10.6)], ["1" + NB + "ใน" + NB + "3", L0(11.1)]]} hi={[3]} at={0} dur={d} />
  </VScene>;
}
const f3 = (v) => +v.toFixed(3);
export function S4() {
  const t0 = 12.4, t1 = END, lk = { color: D.cream }, L0 = Lv(t0, "punch", lk), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="punch" link={lk} push={0.05}>
    <rect x={-700} y={-700} width={W + 1400} height={H + 1400} fill={D.ink} />
    {DuskSky({ y: 1150, dur: d, stars: 220, warm: 0.15, glowX: 540 })}{DCity({ y: 1150, seed: 9 })}{Water({ y: 1150 })}
    {Flare({ cx: 300, cy: 380, s: 0.35, dur: d })}{Flare({ cx: 820, cy: 240, s: 0.25, dur: d })}
    {Grade({ mood: "ice", dur: d, fadeIn: 0, k: 0.6 })}
    <BigNum text="0" sub="FULL MOON · คืนเดือนเพ็ญ" y={420} at={L0(13.4)} dur={d - L0(13.4)} />
    <DCap words={[["คืนเดือนเพ็ญ", L0(12.6)], ["จะไม่มี", L0(13.5)], ["อีกแล้ว", L0(14.2)]]} hi={[2]} at={0} dur={d} />
  </VScene>;
}
