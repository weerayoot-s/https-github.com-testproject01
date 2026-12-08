import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { V, Bedroom, Title, CellField, MicroBG, NumBox, Bracket, Tag, Office, Chair, Desk, VHero, Lens, Brain, VSpace, EndCard, Germ, Plaque, FluidStreaks, VioletBG, Calendar } from "./violet.jsx";

const A = () => <frame at={0} duration={3} width={W} height={H} layout="none">
  {Bedroom({ dur: 3, sleeper: "open" })}
  <Title words={["ถ้าวันหนึ่ง...", "โลกหมุน", "เร็วขึ้น", "2 เท่า"]} hi={[3]} at={0} dur={3} y={190} size={92} />
</frame>;
const B = () => <frame at={3} duration={3} width={W} height={H} layout="none">
  {MicroBG({ dur: 3 })}
  {CellField({ r: 120, cols: 5, rows: 9, x0: -20, y0: 60, dur: 3 })}
  {FluidStreaks({ dur: 3, n: 14 })}
  {Germ({ cx: 930, cy: 380, r: 34 })}
  {Plaque({ cx: 300, cy: 1200, n: 12 })}
  <NumBox cx={540} cy={640} text="+0%" at={0} dur={3} size={140} />
  <Bracket x0={430} x1={650} y={840} at={0} dur={3} />
  <Tag x={560} y={300} text="เซลล์สมอง" to={[700, 470]} at={0} dur={3} />
</frame>;
const C2 = () => <frame at={6} duration={3} width={W} height={H} layout="none">
  {Office({})}
  {Chair({ x: 540, y: 1160 })}
  {VHero({ x: 540, y: 1000, s: 1, expr: "tired", pose: "desk", outfit: "hoodie" })}
  {Desk({ y: 1360 })}
  <Lens cx={540} cy={470} r={250} at={0} dur={3}>{Brain({ cx: 250, cy: 270, s: 0.62 })}</Lens>
  <Tag x={60} y={250} text="Day 2" bg={V.chipOrange} at={0} dur={3} />
  <Tag x={620} y={820} text="หลับใน 2–10 วิ" bg={V.chipPink} at={0} dur={3} />
</frame>;
const D2 = () => <frame at={9} duration={3} width={W} height={H} layout="none">
  {VSpace({ dur: 3 })}
  {Brain({ cx: 540, cy: 1250, s: 0.7, style: "glow", dur: 3 })}
  <EndCard title="ถ้า...?" sub={[["โลก", 0], ["หมุนเร็วขึ้น", 1]]} at={0} dur={3} y={440} />
</frame>;
const E = () => <frame at={12} duration={3} width={W} height={H} layout="none">
  {VioletBG({ dur: 3 })}
  {VHero({ x: 330, y: 760, s: 0.95, expr: "tired", pose: "head", outfit: "pajama", legs: true })}
  {VHero({ x: 800, y: 760, s: 0.95, expr: "wide", pose: "wave", outfit: "hoodie", legs: true, flip: -1 })}
  {Calendar({ x: 830, y: 260, s: 1, top: "1964", big: "11", small: "DAY" })}
  <Tag x={60} y={200} text="Impairment" bg={V.chipNavy} size={34} at={0} dur={3} />
</frame>;
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#160D40" });
  await loadFonts(p, "../fonts");
  p.compose(<frame width={W} height={H} layout="none"><A /><B /><C2 /><D2 /><E /></frame>, { at: 0, dur: 15 });
};
