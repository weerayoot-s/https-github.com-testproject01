import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { Lens } from "./violet.jsx";
import { G, GrainBG, Tube, HeadSide, Pill, Stomach, Villi, BloodFlow, BodyMap, Liver, Kidneys, Rod, Spiky, Blister, GCap, GEnd, Cam } from "./grain.jsx";
const B = (at, kids) => <frame x={0} y={0} width={W} height={H} at={at} duration={1} layout="none">{kids}</frame>;
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#000000" });
  await loadFonts(p, "../fonts");
  const gul = [[150, 700], [420, 760], [560, 900], [600, 1200], [600, 1700], [600, 2100]];
  p.compose(<frame width={W} height={H} layout="none">
    {B(0, [GrainBG({ col: G.blue, dur: 1 }), HeadSide({ x: 0, y: 700 }), Tube({ pts: gul, w: 130 }), Pill({ cx: 560, cy: 900, r: 50, ring: true }), <GCap words={["กินยา", "1", "เม็ด"]} hi={[1]} dur={1} step={0} />])}
    {B(1, [GrainBG({ col: G.yellow, dur: 1 }), Stomach({ cx: 560, cy: 980 }), Pill({ cx: 420, cy: 1100, r: 40 }), <GCap words={["ในกระเพาะ"]} dur={1} step={0} />])}
    {B(2, [GrainBG({ col: G.blue, dur: 1 }), <rect x={0} y={0} width={W} height={760} fill={G.red} />, Villi({ y: 680 }), BloodFlow({ dur: 1 })])}
    {B(3, [GrainBG({ col: G.blue, dur: 1 }), BodyMap({ cx: 540, cy: 860 }), <Lens cx={330} cy={1000} r={190} dur={1} bg={G.blue} ring={G.peachL}>{BloodFlow({ dur: 1, area: [0, 0, 380, 380], n: 8 })}</Lens>])}
    {B(4, [GrainBG({ col: G.yellow, ghosts: "rods", dur: 1 }), Rod({ cx: 300, cy: 700, deg: -30, col: G.blue }), Rod({ cx: 760, cy: 1100, deg: 20 }), Spiky({ cx: 540, cy: 420 }), Spiky({ cx: 800, cy: 1500, r: 80, col: G.red, glow: null })])}
    {B(5, [GrainBG({ col: G.yellow, dur: 1 }), Liver({ cx: 540, cy: 600 }), Kidneys({ cx: 540, cy: 1000 })])}
    {B(6, [GrainBG({ col: G.blue, dur: 1 }), Blister({ gone: [0, 1, 2] }), <GCap words={["กินให้ครบ", "ตามที่หมอสั่ง"]} hi={[1]} dur={1} step={0} />])}
    {B(7, [GrainBG({ col: G.yellow, dur: 1, sparkle: 0 }), Pill({ cx: 540, cy: 600, r: 60 }), <GEnd lines={[["ยาพารา", G.navy], ["ไม่เกิน 4,000 มก./วัน", G.red]]} dur={1} step={0} />])}
  </frame>, { at: 0, dur: 8 });
};
