import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { D, loadDuskFonts, DuskSky, StreakClouds, DCity, Water, Flare, SpeedBurst, Asteroid, Trail, BowShock, EarthLimb, Fireball, Mushroom, BigNum, Callout, DCap } from "./dusk.jsx";
const B = (at, kids) => <frame x={0} y={0} width={W} height={H} at={at} duration={1} layout="none">{kids}</frame>;
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#000000" });
  await loadFonts(p, "../fonts"); await loadDuskFonts(p);
  p.compose(<frame width={W} height={H} layout="none">
    {B(0, [DuskSky({ y: 1100, dur: 1 }), StreakClouds({}), DCity({ y: 1100 }), Water({ y: 1100, rx: 700 }), Trail({ hx: 300, hy: 330 }), Flare({ cx: 300, cy: 330, s: 0.6 }), <BigNum text="1" unit="กม." sub="DIAMETER · หินอวกาศ" y={1180} dur={1} />, <DCap words={[["ถ้า", 0], ["หิน", 0], ["1 กม.", 0], ["พุ่งชน", 0.5], ["กรุงเทพฯ?", 0.6]]} hi={[2]} dur={1} />])}
    {B(1, [<rect x={0} y={0} width={W} height={H} fill={D.sky0} />, SpeedBurst({ dur: 1 }), Asteroid({ cx: 540, cy: 900, r: 120 }), <BigNum text="17" unit="กม./วินาที" y={240} dur={1} />])}
    {B(2, [<rect x={0} y={0} width={W} height={H} fill={D.sky1} />, BowShock({ cx: 500, cy: 700, r: 330, deg: 60 }), Asteroid({ cx: 500, cy: 700, r: 320, seed: 8 }), Flare({ cx: 560, cy: 1000, s: 1.2 }), <Callout pts={[[560, 1010], [480, 1230], [100, 1230]]} label="AIR, CRUSHED INTO PLASMA" sub="อากาศถูกอัดจนลุกเป็นไฟ" dur={1} />])}
    {B(3, [DuskSky({ y: 900, dur: 1 }), EarthLimb({ cx: 540, cy: 2500, r: 1700 }), <BigNum text="100" unit="กม." sub="EDGE OF SPACE · ขอบอวกาศ" y={240} dur={1} />])}
    {B(4, [DuskSky({ y: 1150, dur: 1, warm: 1.4 }), StreakClouds({ rows: [[560, 0, 500], [640, 500, 1080]], seed: 9 }), Water({ y: 1150, rx: 540 }), Mushroom({ cx: 540, by: 1150, s: 0.9 }), Mushroom({ cx: 280, by: 1160, s: 0.5, seed: 6 }), Mushroom({ cx: 820, by: 1160, s: 0.55, seed: 7 }), <BigNum text="×1,000" y={220} dur={1} />])}
    {B(5, [<rect x={0} y={0} width={W} height={H} fill={D.smoke} />, Fireball({ cx: 540, cy: 900, r: 300 }), <BigNum text="24" unit="กม." sub="FIREBALL DIAMETER" y={220} dur={1} />])}
  </frame>, { at: 0, dur: 6 });
};
