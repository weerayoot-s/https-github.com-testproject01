import { pen, P, L, W, H, C } from "./lib.jsx";
import { GY } from "./scene.jsx";
import { Street } from "./scene.jsx";
import { Moon } from "./set.jsx";
import { Hero, Cat } from "./chars.jsx";
import { Globe } from "./props.jsx";
import { PopBig } from "./ui.jsx";
import { V, VScene, Lv, Title, Tag, NumBox, VSpace, Glow, Office, Chair, Desk, VHero, Swap, Stars, Grad } from "./violet.jsx";
import { Grade, NightSweep, Shockwave, Burst, SpeedLines } from "./fx.jsx";

export const END = 25.0;
// ---------- S1 hook: Night Flat street, graded "dusk" (pink/violet), Violet word titles + Night Flat big pop
const street = (expr, dur) => [...Street({ moon: false }), Moon({ cx: 880, cy: 640, r: 140 }), Hero({ x: 300, y: GY + 86, s: 1.05, expr, pose: expr === "shock" ? "shrug" : "idle" }), Cat({ x: 500, y: GY + 80, s: 0.9, expr: expr === "shock" ? "shock" : "happy" }), Grade({ mood: "dusk", dur, fadeIn: 0 })];
const titles1 = (still, d) => {
  const A = (t) => (still ? 0 : t), D = (t) => (still ? d : d - t);
  return [
    <Title words={["ถ้าวันหนึ่ง..."]} at={A(0.05)} dur={D(0.05)} y={120} size={80} x={60} justify="start" still={still} />,
    <Title words={["โลกหมุน", "เร็วขึ้น"]} at={A(1.2)} dur={D(1.2)} step={0.42} y={230} size={108} x={60} justify="start" still={still} />,
    <PopBig x={60} y={380} text={"2\u00a0เท่า"} at={A(2.08)} dur={D(2.08)} size={230} color={V.hot} />,
    <Title words={["ชีวิตเรา", "จะเปลี่ยนไป", "แค่ไหน?"]} at={A(3.04)} dur={D(3.04)} step={0.36} y={700} size={58} x={60} justify="start" still={still} />,
  ];
};
export function S1() {
  const t1 = 5.0, d = t1;
  return <VScene t0={0} t1={t1} first={true} push={0.05}>
    {Swap({ items: [[0, street("curious", 2.08)], [2.08, street("shock", d - 2.08)]], dur: d })}
    {titles1(false, d)}
  </VScene>;
}
// ---------- S2: pull back from the street to space (the street shrinks into Thailand on the globe)
const F2 = [600, 990];
const L2 = (pre) => ({ from: [...street("shock", pre), ...titles1(true, pre)], f: F2, S: 14, dur: pre, bg: "#3A2478", halo: "#FF9FD0", fly: { kind: "cloud", n: 14, cols: ["#FFFFFF", "#FFD6F0"] } });
const space2 = (d, still) => [VSpace({ dur: d, seed: 8 }), Glow({ cx: 540, cy: 1060, r: 640, color: V.cellV, a: 0.3 }), Globe({ cx: 540, cy: 1060, r: 340, dur: d, passes: still ? 0.4 : 3, seed: 5 }), Grade({ mood: "ice", dur: d, fadeIn: 0, k: 0.8 })];
export function S2() {
  const t0 = 5.0, t1 = 9.3, lk = L2(1.25), L0 = Lv(t0, "pullback", lk), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="pullback" link={lk} push={0.05}>
    {space2(d, false)}
    <Tag x={640} y={560} text="1 วัน" bg={V.chipTeal} to={[700, 850]} at={L0(6.4)} dur={d - L0(6.4)} size={46} />
    <NumBox cx={540} cy={330} values={["24", "22", "20", "18", "16", "14", "12"]} unit="ชม." step={0.1} at={L0(7.2)} dur={d - L0(7.2)} size={180} />
  </VScene>;
}
// ---------- S3: dive into Thailand -> warm breakfast; the terminator sweeps across: "อ้าว! มืดแล้ว"
function Bowl({ x, y, s = 1, dur }) {
  const p = pen(x, y, s), steam = [-40, 0, 40].map((dx) => p.raw(["M", dx, -40, "Q", dx - 20, -80, dx, -110, "Q", dx + 20, -140, dx, -170]));
  return [P(p.raw(["M", -120, 0, "C", -120, 80, -60, 112, 0, 112, "C", 60, 112, 120, 80, 120, 0, "Z"]), "#FFFFFF"),
    P(p.raw(["M", -116, 26, "C", -100, 60, 100, 60, 116, 26, "L", 112, 44, "C", 90, 76, -90, 76, -112, 44, "Z"]), V.pink),
    P(p.e(0, 0, 120, 26), "#FFF6E0"), P(p.e(30, -8, 40, 12), "#F6C35A"),
    <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0.9, easing: "ease-in-out" }, { at: 0.9, value: 0.3, easing: "ease-in-out" }, { at: 1.8, value: 0.9 }], repeat: Math.max(2, Math.floor(dur / 1.8)) }]}>{L(steam.join(" "), "#FFFFFFB0", 8 * s)}</frame>];
}
const L3 = (pre) => ({ from: [...space2(pre, true), <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "ease-in" }, { at: 0.3, value: 0 }] }]}><Tag x={640} y={560} text="1 วัน" bg={V.chipTeal} to={[700, 850]} at={0} dur={pre} size={46} still={true} /></frame>, <NumBox cx={540} cy={330} text="12" unit="ชม." at={0} dur={pre} size={180} still={true} />],
  f: F2, S: 12, dur: pre, bg: "#8ED6EC", halo: "#FFE08A", fly: { kind: "cloud", n: 18, cols: ["#FFFFFF", "#FFF3D6"] } });
export function S3() {
  const t0 = 9.3, t1 = 13.75, lk = L3(1.3), L0 = Lv(t0, "dive", lk), d = L0(t1), dark = L0(12.1);
  const hero = (expr, mouth) => [Chair({ x: 520, y: 1330, s: 1.15 }), VHero({ x: 520, y: 1150, s: 1.15, expr, mouth, pose: "hold", outfit: "mint" })];
  return <VScene t0={t0} t1={t1} enter="dive" link={lk} push={0.06} pan={[0, -30]}>
    {Office({})}
    {Swap({ items: [[0, hero("open")], [L0(10.66), hero("happy")], [dark, hero("wide", "o")]], dur: d })}
    {Desk({ y: 1520, monitor: false })}
    {Bowl({ x: 800, y: 1470, s: 1.05, dur: d })}
    {Grade({ mood: "gold", dur: dark + 0.5, fadeIn: 0, fadeOut: 0.5, k: 1.3 })}
    <NightSweep at={dark} dur={d - dark} sweep={0.7} />
    {Grade({ mood: "dusk", at: dark + 0.3, dur: d - dark - 0.3, fadeIn: 0.6 })}
    <frame x={72} y={172} width={476} height={596} layout="none" clip={true} at={dark + 0.2} duration={d - dark - 0.2} animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.4 }]}>
      {Grad({ w: 476, h: 596, top: "#140C3C", bottom: "#3A2C86" })}
      {Stars({ n: 40, seed: 4, area: [0, 0, 476, 400], dur: d - dark - 0.2 })}
      <rect x={300} y={60} width={110} height={110} radius={55} fill="#FFF1C7" />
    </frame>
    <Tag x={60} y={200} text="กลางวัน" bg={V.chipTeal} at={L0(9.3)} dur={d - L0(9.3)} size={46} />
    <NumBox cx={300} cy={420} values={["12", "10", "8", "6"]} unit="ชม." step={0.1} at={L0(9.5)} dur={d - L0(9.5)} size={160} />
    <Tag x={760} y={760} text="ข้าวเช้า" bg={V.chipOrange} to={[830, 1430]} at={L0(10.9)} dur={d - L0(10.9)} size={40} />
    <Tag x={560} y={330} text="อ้าว! มืดแล้ว" bg={V.chipPink} at={L0(12.2)} dur={d - L0(12.2)} size={58} />
  </VScene>;
}
// ---------- S4: colour-band wipe -> the equator's speed; at "2 เท่า" the grade turns neon
function Plane({ x, y, s = 1, col = "#FFFFFF" }) {
  const p = pen(x, y, s);
  return [P(p.rr(-120, -16, 240, 32, 16), col), P(p.poly([[-20, 0], [40, 0], [-40, -110], [-70, -110]]), col), P(p.poly([[-20, 0], [40, 0], [-40, 110], [-70, 110]]), col + "D0"),
    P(p.poly([[-120, 0], [-90, 0], [-120, -60], [-140, -60]]), col), P(p.e(80, -4, 18, 8), "#7FD8F5")];
}
export function S4() {
  const t0 = 13.75, t1 = 22.3, lk = { dur: 0.7, cols: [V.hot, "#FFD34D", "#3CCFB4"] }, L0 = Lv(t0, "wipe", lk), d = L0(t1), sw = L0(18.9);
  return <VScene t0={t0} t1={t1} enter="wipe" link={lk} push={0.08}>
    {VSpace({ dur: d, seed: 4 })}
    {Glow({ cx: 540, cy: 1080, r: 680, color: "#3FA9F5", a: 0.28 })}
    <frame x={0} y={0} width={W} height={H} layout="none" duration={sw}>{Globe({ cx: 540, cy: 1080, r: 380, dur: sw, passes: 1, equator: true })}</frame>
    <frame x={0} y={0} width={W} height={H} layout="none" at={sw} duration={d - sw}>{Globe({ cx: 540, cy: 1080, r: 380, dur: d - sw, passes: 7, equator: true })}</frame>
    <frame x={0} y={0} width={W} height={H} layout="none" at={L0(16.1)} duration={d - L0(16.1)} animate={[{ property: "offsetX", from: -1300, to: 300, at: 0, duration: 3.2, easing: "ease-out" }]}>{Plane({ x: 540, y: 640, s: 0.9 })}</frame>
    {Grade({ mood: "ice", dur: sw + 0.5, fadeIn: 0, fadeOut: 0.5, k: 0.8 })}
    {Grade({ mood: "neon", at: sw, dur: d - sw, fadeIn: 0.5 })}
    {SpeedLines({ at: sw, dur: d - sw, n: 22, cols: ["#FFFFFF", V.hot, "#7FE8FF"] })}
    <NumBox cx={540} cy={320} text="1,670" unit="กม./ชม." at={L0(14.8)} dur={L0(19.9) - L0(14.8)} size={150} />
    <NumBox cx={540} cy={320} values={["1,670", "2,100", "2,500", "2,900", "3,300"]} unit="กม./ชม." step={0.1} at={L0(19.9)} dur={d - L0(19.9)} size={150} bg="#5A1446" />
    <Tag x={60} y={470} text="เร็วกว่าเครื่องบิน" bg={V.chipTeal} at={L0(16.4)} dur={sw - L0(16.4)} size={44} />
    <Tag x={60} y={470} text="หมุนเร็วขึ้น 2 เท่า" bg={V.chipPink} at={sw} dur={d - sw} size={44} />
  </VScene>;
}
// ---------- S5: punch-cut into the sonic boom: burst, shock rings, big gold number
export function S5() {
  const t0 = 22.3, t1 = END, lk = { color: V.hot }, L0 = Lv(t0, "punch", lk), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="punch" link={lk} push={0.1}>
    {Grad({ top: "#3A0F6A", bottom: "#12062E" })}
    <Burst cx={540} cy={1100} cols={[V.hot, "#7A3CC8"]} dur={d} spin={30} a="66" />
    {Glow({ cx: 540, cy: 1100, r: 520, color: "#FFD34D", a: 0.35 })}
    <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "offsetX", keyframes: [{ at: 0, value: -6 }, { at: 0.05, value: 6 }, { at: 0.1, value: -6 }], repeat: Math.floor(d / 0.1) }]}>{Plane({ x: 540, y: 1100, s: 1.6 })}</frame>
    <Shockwave cx={540} cy={1100} at={0.05} dur={1.4} />
    <Shockwave cx={540} cy={1100} at={L0(23.2)} dur={1.4} cols={["#FFD34D", "#3CCFB4", "#FF5C8D"]} />
    {Grade({ mood: "neon", dur: d, fadeIn: 0, k: 0.7 })}
    <Title words={["เร็วกว่าเสียง"]} at={L0(22.3)} dur={d - L0(22.3)} y={240} size={112} />
    <PopBig x={60} y={420} text="เกือบ 3 เท่า!" at={L0(23.04)} dur={d - L0(23.04)} size={190} color="#FFD34D" w={960} align="center" />
  </VScene>;
}
