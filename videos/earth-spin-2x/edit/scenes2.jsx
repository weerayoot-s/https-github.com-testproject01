import { pen, P, L, C, W, H } from "./lib.jsx";
import { Sky, Moon, NoodleCart } from "./set.jsx";
import { Hero, Cat, Uncle } from "./chars.jsx";
import { Globe, Satellite, TV, Flood } from "./props.jsx";
import { PopBox, Show, PopChip, PopBig, BigL } from "./ui.jsx";
import { Scene, Street, Space, GY } from "./scenes1.jsx";

const Lf = (t0) => (g) => +(g - (t0 - 0.25)).toFixed(3);

function Arrow({ x, y, dir = 1 }) {
  const p = pen(0, 0, 1);
  return [L(p.raw(["M", x, y, "Q", x + 70, y + 60 * dir, x + 40, y + 140 * dir]), "#FFFFFF", 12),
    P(p.poly([[x + 12, y + 128 * dir], [x + 72, y + 120 * dir], [x + 38, y + 170 * dir]]), "#FFFFFF")];
}

// S6a oceans on globe 39.8 - 47.9
export function S6a() {
  const t0 = 39.8, t1 = 47.9, d = t1 - t0 + 0.25, L0 = Lf(t0);
  return <Scene t0={t0} t1={t1} push={0.05}>
    {Space({ seed: 9 })}
    {Globe({ cx: 540, cy: 1000, r: 360, dur: d, passes: 2, bulge: { at: L0(44.3) } })}
    <Show at={L0(42.2)} dur={d - L0(42.2)} fade={0.3}>
      {Arrow({ x: 380, y: 560, dir: 1 })}{Arrow({ x: 640, y: 560, dir: 1 })}
      {Arrow({ x: 380, y: 1440, dir: -1 })}{Arrow({ x: 640, y: 1440, dir: -1 })}
    </Show>
    <PopChip x={70} y={170} w={340} text="มหาสมุทร" at={L0(40.6)} dur={d - L0(40.6)} bg="#3D8BF0" color={C.white} />
    <PopBig x={60} y={250} text="+หลาย กม." at={L0(46.1)} dur={d - L0(46.1)} size={170} />
  </Scene>;
}

// S6b street flood 47.9 - 56.5
export function S6b() {
  const t0 = 47.9, t1 = 56.5, d = t1 - t0 + 0.25, L0 = Lf(t0);
  const rise = 3.6;
  const bob = [{ property: "offsetY", keyframes: [{ at: 0, value: 0, easing: "hold" }, { at: 0.4, value: 0, easing: "ease-out" }, { at: rise, value: -230 }] },
    { property: "rotation", keyframes: [{ at: 0, value: 0 }, { at: 1.1, value: -3 }, { at: 2.2, value: 2 }, { at: 3.3, value: 0 }], repeat: 2, easing: "ease-in-out" }];
  return <Scene t0={t0} t1={t1} push={0.04}>
    {Street({ cart: false, uncle: false })}
    {Hero({ x: 330, y: GY + 86, s: 1.05, expr: "shock", pose: "shrug" })}
    {Cat({ x: 130, y: GY + 80, s: 0.9, expr: "shock" })}
    <frame x={0} y={0} width={W} height={H} layout="none" animate={bob}>
      {Uncle({ x: 960, y: GY + 74, s: 0.78, flip: -1 })}
      {NoodleCart({ x: 700, y: GY + 70 })}
    </frame>
    {Flood({ top: 1250, from: 0.3, dur: d, rise: 520, riseDur: 3.4 })}
    <PopChip x={70} y={170} w={300} text="กรุงเทพฯ" at={0.2} dur={d - 0.2} />
    <PopBig x={60} y={250} text="จมทะเล?" at={L0(50.1)} dur={d - L0(50.1)} size={190} />
    <PopChip x={640} y={760} w={360} h={66} size={36} text="ก๋วยเตี๋ยวเรือ!" at={L0(52.3)} dur={d - L0(52.3)} bg={C.yellow} />
  </Scene>;
}

// S7 storms 56.5 - 64.8
export function S7() {
  const t0 = 56.5, t1 = 64.8, d = t1 - t0 + 0.25, L0 = Lf(t0);
  return <Scene t0={t0} t1={t1} push={0.05}>
    {Space({ seed: 13 })}
    {Globe({ cx: 540, cy: 1020, r: 380, dur: d, passes: 2, storms: true })}
    {[0, 1, 2, 3, 4, 5].map(i => <rect x={-320} y={640 + i * 140} width={300 - i * 20} height={10} radius={5} fill="#FFFFFF70"
      animate={[{ property: "offsetX", keyframes: [{ at: 0, value: 0 }, { at: 0.7 + i * 0.05, value: 1600, easing: "hold" }, { at: 0.72 + i * 0.05, value: 0 }], repeat: Math.floor((d - 0.3) / (0.72 + i * 0.05)), easing: "linear" }]} />)}
    <PopChip x={70} y={170} w={280} text="ลมแรงขึ้น" at={L0(57.2)} dur={d - L0(57.2)} />
    <PopBig x={60} y={250} text="×2" at={L0(60.3)} dur={d - L0(60.3)} size={300} />
    <PopChip x={380} y={360} w={360} text="แรงหมุนของพายุ" at={L0(60.5)} dur={d - L0(60.5)} bg={C.red} color={C.white} />
  </Scene>;
}

// S8a satellite 64.8 - 71.6
export function S8a() {
  const t0 = 64.8, t1 = 71.6, d = t1 - t0 + 0.25, L0 = Lf(t0);
  const go = L0(68.6);
  const p = pen(0, 0, 1);
  return <Scene t0={t0} t1={t1} push={0.03}>
    {Space({ seed: 17 })}
    {Globe({ cx: 540, cy: 2050, r: 820, dur: d, passes: 1 })}
    <Show at={0.3} dur={go - 0.3} fade={0.2}>
      {[0, 1, 2].map(i => <path d={p.raw(["M", 440 - i * 40, 860 + i * 70, "Q", 540, 900 + i * 80, 640 + i * 40, 860 + i * 70])} x={0} y={0} width={W} height={H}
        stroke={{ width: 8, color: "#FFD34D", cap: "round" }} animate={[{ property: "opacity", keyframes: [{ at: 0, value: 0 }, { at: 0.3 + i * 0.15, value: 1 }, { at: 0.9 + i * 0.15, value: 0 }, { at: 1.5, value: 0 }], repeat: Math.max(2, Math.floor((go - 0.3) / 1.5)) }]} />)}
    </Show>
    <Satellite x={540} y={720} s={1.4} at={go} dur={d} drift={[760, -520]} spin={160} />
    <PopChip x={70} y={170} w={400} text="ดาวเทียมทีวี" at={L0(65.5)} dur={d - L0(65.5)} />
    <PopChip x={560} y={260} w={420} h={66} size={36} text="หลุดตำแหน่ง!" at={L0(70.0)} dur={d - L0(70.0)} bg={C.red} color={C.white} />
  </Scene>;
}

// S8b TV static 71.6 - 75.0
export function S8b() {
  const t0 = 71.6, t1 = 75.0, d = t1 - t0 + 0.25, L0 = Lf(t0);
  return <Scene t0={t0} t1={t1} push={0.04}>
    {Street({})}
    {TV({ x: 690, y: GY - 230, w: 240, staticAt: L0(73.2), dur: d })}
    {Hero({ x: 330, y: GY + 86, s: 1.05, expr: "shock", pose: "shrug" })}
    {Cat({ x: 130, y: GY + 80, s: 0.9, expr: "shock" })}
    <PopBig x={60} y={250} text="จอซ่า!" at={L0(73.2)} dur={d - L0(73.2)} size={220} />
    <PopChip x={70} y={170} w={300} text="ละครหลังข่าว" at={0.3} dur={d - 0.3} />
  </Scene>;
}

// S9 ending 75.0 - 82.0
export function S9() {
  const t0 = 75.0, t1 = 82.0, d = t1 - t0 + 0.25, L0 = Lf(t0);
  const end = L0(80.0);
  return <Scene t0={t0} t1={t1} push={0.04}>
    {Street({})}
    {Hero({ x: 380, y: GY + 86, s: 1.1, expr: "happy", pose: "shrug" })}
    {Cat({ x: 150, y: GY + 80, s: 0.9 })}
    <PopChip x={60} y={300} w={560} h={70} size={38} text="หมุนแบบเดิม = ดีที่สุด" at={L0(76.6)} dur={end - L0(76.6)} bg="#3CCFB4" />
    <Show at={end} dur={d - end} fade={0.35}>
      <rect x={0} y={0} width={W} height={H} fill="#0B0F30E0" />
      {Globe({ cx: 540, cy: 760, r: 230, dur: d - end, passes: 0 })}
    </Show>
    <PopChip x={340} y={1060} w={400} text="ตอนหน้า" at={end + 0.2} dur={d - end - 0.2} />
    <PopBig x={40} y={1150} text="ถ้าโลกหยุดหมุน?" at={end + 0.4} dur={d - end - 0.4} size={130} w={1000} align="center" />
  </Scene>;
}
