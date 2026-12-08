import { pen, P, L, W, H } from "./lib.jsx";
import { Globe } from "./props.jsx";
import { V, VScene, Lv, Bedroom, Title, VSpace, Glow, Tag, NumBox, Office, Chair, Desk, VHero, Swap, Stars, Grad } from "./violet.jsx";

export const END = 14.3;
// S1 hook: night bedroom, eyes open at 3:07, sky starts racing at "หมุนเร็วขึ้น"
export function S1() {
  const t0 = 0, t1 = 4.6, d = t1;
  return <VScene t0={t0} t1={t1} first={true} push={0.05}>
    {Bedroom({ clock: "3:07", dur: d, sleeper: [[0, "open"], [2.1, "wide"]], skyMove: { at: 1.5, dx: -1100 } })}
    <Title words={["ถ้าวันหนึ่ง..."]} at={0.05} dur={d - 0.05} y={130} size={84} />
    <Title words={["โลกหมุน", "เร็วขึ้น", "2 เท่า"]} hi={[2]} at={1.2} dur={d - 1.2} step={0.42} y={250} size={124} />
    <Title words={["ชีวิตเรา", "จะเปลี่ยนไป", "แค่ไหน?"]} at={3.0} dur={d - 3.0} step={0.36} y={580} size={62} />
  </VScene>;
}
// S2: through a portal into space; one day shrinks 24 -> 12 h
const P2 = { cx: 770, cy: 800, r: 150, hold: 0.45, bg: "#160E3E" };
export function S2() {
  const t0 = 4.6, t1 = 9.0, L0 = Lv(t0, "portal", P2), d = L0(t1);
  return <VScene t0={t0} t1={t1} enter="portal" portal={P2} push={0.07}>
    {VSpace({ dur: d, seed: 8 })}
    {Glow({ cx: 540, cy: 1120, r: 640, color: V.cellV, a: 0.3 })}
    {Globe({ cx: 540, cy: 1120, r: 330, dur: d, passes: 3, seed: 5 })}
    <Tag x={640} y={600} text="1 วัน" bg={V.chipTeal} to={[690, 860]} at={L0(6.4)} dur={d - L0(6.4)} size={46} />
    <NumBox cx={540} cy={330} values={["24", "22", "20", "18", "16", "14", "12"]} unit="ชม." step={0.1} at={L0(7.2)} dur={d - L0(7.2)} size={180} />
    <Tag x={330} y={470} text="เหลือครึ่งเดียว" bg={V.chipPink} at={L0(8.0)} dur={d - L0(8.0)} size={42} />
  </VScene>;
}
function Bowl({ x, y, s = 1, dur }) {
  const p = pen(x, y, s), steam = [-40, 0, 40].map((dx) => p.raw(["M", dx, -40, "Q", dx - 20, -80, dx, -110, "Q", dx + 20, -140, dx, -170]));
  return [P(p.raw(["M", -120, 0, "C", -120, 80, -60, 112, 0, 112, "C", 60, 112, 120, 80, 120, 0, "Z"]), "#FFFFFF"),
    P(p.raw(["M", -116, 26, "C", -100, 60, 100, 60, 116, 26, "L", 112, 44, "C", 90, 76, -90, 76, -112, 44, "Z"]), V.pink),
    P(p.e(0, 0, 120, 26), "#FFF6E0"), P(p.e(30, -8, 40, 12), "#F6C35A"),
    <frame x={0} y={0} width={W} height={H} layout="none" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0.9, easing: "ease-in-out" }, { at: 0.9, value: 0.3, easing: "ease-in-out" }, { at: 1.8, value: 0.9 }], repeat: Math.max(2, Math.floor(dur / 1.8)) }]}>{L(steam.join(" "), "#FFFFFFB0", 8 * s)}</frame>];
}
// S3: breakfast in a sunny room; 6 h of daylight; then "อ้าว! มืดแล้ว"
export function S3() {
  const t0 = 9.0, t1 = END, L0 = Lv(t0, "whip"), d = L0(t1), dark = L0(12.1);
  const hero = (expr, mouth) => [Chair({ x: 520, y: 1330, s: 1.15 }), VHero({ x: 520, y: 1150, s: 1.15, expr, mouth, pose: "hold", outfit: "hoodie" })];
  return <VScene t0={t0} t1={t1} enter="whip" push={0.06} pan={[0, -30]}>
    {Office({})}
    {Swap({ items: [[0, hero("open")], [L0(10.66), hero("happy")], [dark, hero("wide", "o")]], dur: d })}
    {Desk({ y: 1520, monitor: false })}
    {Bowl({ x: 800, y: 1470, s: 1.05, dur: d })}
    <rect x={0} y={0} width={W} height={H} fill="#1B1050C8" blendMode="multiply" at={dark} duration={d - dark} animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.35 }]} />
    <frame x={72} y={172} width={476} height={596} layout="none" clip={true} at={dark} duration={d - dark} animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.35 }]}>
      {Grad({ w: 476, h: 596, top: "#140C3C", bottom: "#3A2C86" })}
      {Stars({ n: 40, seed: 4, area: [0, 0, 476, 400], dur: d - dark })}
      <rect x={300} y={60} width={110} height={110} radius={55} fill="#FFF1C7" />
    </frame>
    <Tag x={60} y={200} text="กลางวัน" bg={V.chipTeal} at={L0(9.06)} dur={d - L0(9.06)} size={46} />
    <NumBox cx={300} cy={420} values={["12", "10", "8", "6"]} unit="ชม." step={0.1} at={L0(9.5)} dur={d - L0(9.5)} size={160} />
    <Tag x={760} y={760} text="ข้าวเช้า" bg={V.chipOrange} to={[830, 1430]} at={L0(10.9)} dur={d - L0(10.9)} size={40} />
    <Tag x={560} y={330} text="อ้าว! มืดแล้ว" bg={V.chipPink} at={L0(12.15)} dur={d - L0(12.15)} size={58} />
  </VScene>;
}
