import { T } from "./timemap.jsx";
import { pen, P, L, C, W, H } from "./lib.jsx";
import { Sky, Moon, Shophouses, Ground, PolesWires, StreetLamp, NoodleCart } from "./set.jsx";
import { Hero, Cat, Uncle } from "./chars.jsx";
import { Globe, Clock, Scale, LCD } from "./props.jsx";
import { PopBox, Show, PopChip, PopBig, BigL, ChipL, TA } from "./ui.jsx";

export const GY = 1380;
export function Scene({ t0, t1, first = false, push = 0.05, children }) {
  const at = first ? t0 : t0 - 0.25, d = +(t1 - at).toFixed(3);
  const anim = [{ property: "scale", from: 1, to: 1 + push, at: 0, duration: d, easing: "linear" }];
  if (!first) anim.push({ property: "opacity", from: 0, to: 1, at: 0, duration: 0.25, easing: "ease-out" });
  return <frame at={at} duration={d} width={W} height={H} layout="none" origin="center" animate={anim}>{children}</frame>;
}
export function Street({ cart = true, uncle = true, moon = true }) {
  return [
    Sky({}),
    moon ? Moon({ cx: 300, cy: 300, r: 420 }) : null,
    Shophouses({ y: GY }), PolesWires({ y: GY }), Ground({ y: GY }), StreetLamp({ x: 690, y: GY + 40 }),
    cart ? NodeCart() : null,
    uncle ? Uncle({ x: 960, y: GY + 74, s: 0.78, flip: -1 }) : null,
  ];
}
const NodeCart = () => NoodleCart({ x: 700, y: GY + 70 });
export function Space({ seed = 3 }) { return Sky({ top: "#0B0F30", bottom: "#1A1F55", stars: 220, seed }); }

// S1 hook 0 - 5.4
export function S1() {
  const t0 = T(0), t1 = T(5.4), d = t1 - t0;
  return <Scene t0={t0} t1={t1} first={true}>
    {Street({})}
    {Cat({ x: 130, y: GY + 80, s: 0.9 })}
    <Show at={0} dur={T(1.5)} fade={0.01}>{Hero({ x: 330, y: GY + 86, s: 1.05, expr: "curious" })}</Show>
    <Show at={T(1.5)} dur={d - T(1.5)} fade={0.01}>{Hero({ x: 330, y: GY + 86, s: 1.05, expr: "shock", pose: "shrug" })}</Show>
    <PopChip x={70} y={340} w={420} text="ถ้าโลกหมุนเร็วขึ้น..." at={0.15} dur={d - 0.15} />
    <PopBig x={60} y={420} text="×2" at={T(1.7)} dur={d - T(1.7)} size={400} />
    <PopBox x={640} y={430} w={320} h={320} at={T(1.9)} dur={d - T(1.9)}>{Globe({ cx: 160, cy: 160, r: 130, dur: d - T(1.9), passes: 4 })}</PopBox>
  </Scene>;
}

// S2 day length 5.4 - 10.5
export function S2() {
  const t0 = T(5.4), t1 = T(10.5), d = t1 - t0 + 0.25, o = 0.25; // local = global - (t0-0.25)
  const L0 = (g) => +(T(g) - (t0 - 0.25)).toFixed(3);
  return <Scene t0={t0} t1={t1}>
    {Space({ seed: 21 })}
    <rect x={-20} y={1500} width={1120} height={500} fill="#262A58" />
    <rect x={-20} y={1500} width={1120} height={6} fill="#C9C4F080" />
    {Clock({ cx: 560, cy: 1000, r: 300, dur: d, turns: 30 })}
    {Hero({ x: 170, y: 1560, s: 0.8, expr: "shock" })}
    {Cat({ x: 940, y: 1556, s: 0.75, expr: "shock", flip: -1 })}
    <PopBox x={640} y={170} w={360} h={220} at={0.3} dur={d - 0.3}>
      <BigL text="24" size={190} color="#8C90C8" w={360} align="center" />
      <rect x={60} y={95} width={240} height={14} radius={7} fill={C.red} animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: L0(7.5) - 0.3, value: 1 }, { at: d - 0.31, value: 1 }] }]} />
    </PopBox>
    <PopBig x={60} y={150} text="12" at={L0(8.9)} dur={d - L0(8.9)} size={330} />
    <PopChip x={80} y={560} w={300} text="ชั่วโมง / วัน" at={L0(9.1)} dur={d - L0(9.1)} />
  </Scene>;
}

// S3 day/night 10.5 - 16.3
export function S3() {
  const t0 = T(10.5), t1 = T(16.3), d = t1 - t0 + 0.25;
  const L0 = (g) => +(T(g) - (t0 - 0.25)).toFixed(3);
  const dark = L0(14.6);
  const skyKF = [{ at: 0, value: 0 }, { at: 0.8, value: 1 }, { at: dark - 0.9, value: 1 }, { at: dark, value: 0 }, { at: d - 0.01, value: 0 }];
  return <Scene t0={t0} t1={t1}>
    {Sky({})}
    <rect x={0} y={0} width={W} height={H} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: "#5DB6F0" }, { offset: 0.7, color: "#BFE6FF" }] }} animate={[{ property: "opacity", keyframes: skyKF, easing: "ease-in-out" }]} />
    <frame x={-170} y={880} width={260} height={260} layout="none"
      animate={[{ property: "offsetX", from: 0, to: 1340, at: 0.2, duration: dark - 0.1, easing: "linear" }, { property: "offsetY", keyframes: [{ at: 0.2, value: 0, easing: "ease-out" }, { at: 0.2 + (dark - 0.1) / 2, value: -700, easing: "ease-in" }, { at: dark + 0.1, value: 0 }] }]}>
      <rect x={0} y={0} width={260} height={260} fill={{ kind: "radial", stops: [{ offset: 0, color: "#FFE680", opacity: 0.9 }, { offset: 0.3, color: "#FFD34D", opacity: 0.4 }, { offset: 0.65, color: "#FFD34D", opacity: 0 }] }} />
      <path d={pen(0, 0, 1).e(130, 130, 62)} x={0} y={0} width={260} height={260} fill="#FFD34D" />
    </frame>
    <Show at={dark} dur={d - dark} fade={0.5}>{Moon({ cx: 820, cy: 360, r: 200, seed: 8 })}</Show>
    {Shophouses({ y: GY })}{PolesWires({ y: GY })}{Ground({ y: GY })}
    <rect x={0} y={0} width={W} height={H} fill="#FFE2A8" blendMode="soft-light" animate={[{ property: "opacity", keyframes: skyKF }]} />
    {StreetLamp({ x: 690, y: GY + 40 })}
    <Show at={0} dur={dark} fade={0.01}>{Hero({ x: 420, y: GY + 86, s: 1.05, expr: "happy", pose: "wave" })}</Show>
    <Show at={dark} dur={d - dark} fade={0.01}>{Hero({ x: 420, y: GY + 86, s: 1.05, expr: "shock", pose: "shrug" })}</Show>
    {Cat({ x: 170, y: GY + 80, s: 0.9 })}
    <PopBig x={620} y={420} text="6" at={L0(11.5)} dur={d - L0(11.5)} size={360} w={400} align="center" />
    <PopChip x={620} y={860} w={400} text="ชั่วโมงกลางวัน" at={L0(11.7)} dur={d - L0(11.7)} />
  </Scene>;
}

// S4 speed 16.3 - 27.6
export function S4() {
  const t0 = T(16.3), t1 = T(27.6), d = t1 - t0 + 0.25;
  const L0 = (g) => +(T(g) - (t0 - 0.25)).toFixed(3);
  const sw = L0(20.86);
  return <Scene t0={t0} t1={t1} push={0.04}>
    {Space({ seed: 4 })}
    <Show at={0} dur={sw} fade={0.01}>{Globe({ cx: 540, cy: 1020, r: 360, dur: sw, passes: 1, equator: true })}</Show>
    <Show at={sw} dur={d - sw} fade={0.01}>{Globe({ cx: 540, cy: 1020, r: 360, dur: d - sw, passes: 7, equator: true })}</Show>
    <Show at={sw} dur={d - sw} fade={0.2}>
      {[0, 1, 2, 3, 4].map(i => <rect x={-300} y={760 + i * 120} width={260} height={8} radius={4} fill="#FFFFFF60"
        animate={[{ property: "offsetX", keyframes: [{ at: 0, value: 0 }, { at: 0.5 + i * 0.07, value: 1500, easing: "hold" }, { at: 0.52 + i * 0.07, value: 0 }], repeat: Math.max(2, Math.floor((d - sw - 0.2) / (0.52 + i * 0.07))), easing: "linear" }]} />)}
    </Show>
    <PopBox x={60} y={150} w={960} h={330} at={L0(17.0)} dur={sw - L0(17.0)}><BigL text="1,670" size={240} color={C.cream} w={960} /></PopBox>
    <PopChip x={70} y={430} w={340} text="กม./ชม. (ตอนนี้)" at={L0(17.3)} dur={sw - L0(17.3)} />
    <PopChip x={440} y={430} w={360} text="เร็วกว่าเครื่องบิน" at={L0(19.3)} dur={sw - L0(19.3)} bg="#3CA6CF" color={C.white} />
    <PopBig x={60} y={150} text="3,300" at={L0(22.8)} dur={d - L0(22.8)} size={260} />
    <PopChip x={70} y={460} w={220} text="กม./ชม." at={L0(23.0)} dur={d - L0(23.0)} />
    <PopChip x={310} y={460} w={500} text="เร็วกว่าเสียงเกือบ 3 เท่า!" at={L0(25.3)} dur={d - L0(25.3)} bg={C.yellow} />
  </Scene>;
}

// S5 weight 27.6 - 39.8
export function S5() {
  const t0 = T(27.6), t1 = T(39.8), d = t1 - t0 + 0.25;
  const L0 = (g) => +(T(g) - (t0 - 0.25)).toFixed(3);
  const bad = L0(32.0), res = L0(37.6), num = L0(35.6);
  return <Scene t0={t0} t1={t1} push={0.04}>
    {Street({ cart: false, uncle: false })}
    {Scale({ cx: 470, y: GY + 20, w: 380 })}
    <Show at={0} dur={bad} fade={0.01}>{Hero({ x: 470, y: GY + 30, s: 1.1, expr: "happy", pose: "wave" })}</Show>
    <Show at={bad} dur={res - bad} fade={0.01}>{Hero({ x: 470, y: GY + 30, s: 1.1, expr: "curious" })}</Show>
    <Show at={res} dur={d - res} fade={0.01}>{Hero({ x: 470, y: GY + 30, s: 1.1, expr: "sad" })}</Show>
    {Cat({ x: 880, y: GY + 80, s: 0.9, flip: -1 })}
    <PopBox x={640} y={640} w={340} h={180} at={0.4} dur={d - 0.4}>
      {LCD({ x: 20, y: 20, w: 300, h: 120 })}
      <text x={20} y={28} width={300} align="center" typography={TA("50.0", 900)} fontWeight={900} fontSize={88} color="#1C3A2A" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 1, easing: "hold" }, { at: num - 0.4, value: 0 }, { at: d - 0.41, value: 0 }] }]}>50.0</text>
      <text x={20} y={28} width={300} align="center" typography={TA("49.3", 900)} fontWeight={900} fontSize={88} color="#B0172E" animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: num - 0.4, value: 1 }, { at: d - 0.41, value: 1 }] }]}>49.3</text>
    </PopBox>
    <PopChip x={680} y={850} w={260} text="กิโลกรัม" at={0.6} dur={d - 0.6} />
    <PopChip x={70} y={350} w={300} h={70} size={40} text="ข่าวดี!" at={L0(28.3)} dur={bad - L0(28.3)} bg="#3CCFB4" />
    <PopChip x={70} y={350} w={300} h={70} size={40} text="ข่าวร้าย..." at={bad} dur={d - bad} bg={C.red} color={C.white} />
    <PopBig x={60} y={440} text="−1.4%" at={L0(33.3)} dur={d - L0(33.3)} size={210} />
  </Scene>;
}
