import { W, H, C, tf, polyD, P, E, lin, rad, Glow, Dust, Chip } from "./lib.jsx";
import { Pigeon, Skinner } from "./chars.jsx";
import { LabNight, BoxInside, SkinnerBox, TimerDial } from "./sets.jsx";
const I = tf(0, 0, 1, 1);
const Cap = ({ words, y = 250, size = 84 }) =>
  <row x={60} y={y} width={960} gap={22} rowGap={4} wrap={true} justify="center">
    {words.map(([w, col], i) => <text key={i} fontFamily="Metropolis" fontWeight={800} fontSize={size} color={col}
      shadow={{ x: 0, y: 4, blur: 14, color: "#0d062899" }}>{w}</text>)}
  </row>;
const Grain = ({ x, y, r = 26, rot = 0 }) => [E(I, x, y, r, r * 0.66, "#F6CF4E", { rotation: rot }), E(I, x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.2, "#FFF1B8")];
const Scene = ({ at, d, children }) => <frame at={at} duration={d} width={W} height={H} layout="none">{children}</frame>;
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: C.night0 });
  await p.add("/usr/share/fonts/truetype/higgsfield/Metropolis-ExtraBold.ttf");
  p.compose(
    <frame width={W} height={H} layout="none">
      <Scene at={0} d={2}>
        <BoxInside />
        {Grain({ x: 300, y: 380 })}{Grain({ x: 520, y: 220, r: 34 })}{Grain({ x: 780, y: 520, r: 22 })}{Grain({ x: 900, y: 1290 })}{Grain({ x: 1000, y: 1300, r: 20 })}
        <Pigeon ox={470} oy={1420} s={2.2} mood="focused" />
        <Dust n={24} color="#FFFFFF" dur={2} />
        <Cap words={[["What", "#FFFFFF"], ["if", "#FFFFFF"], ["food", "#FFFFFF"], ["fell", C.pink], ["from", C.grey], ["the", C.grey], ["sky?", C.grey]]} />
      </Scene>
      <Scene at={2} d={2}>
        <LabNight />
        <SkinnerBox cx={760} by={1180} w={460} lit={0.5} />
        <Pigeon ox={720} oy={1150} s={0.85} mood="neutral" />
        <TimerDial cx={760} cy={720} r={88} p={0.62} />
        <Skinner ox={290} oy={1560} s={1.0} mood="neutral" look={1} />
        <Chip x={560} y={560} text="Feeds every 15 s" color={C.pink2} size={36} />
        <Chip x={70} y={480} text="1948" color={C.vio} size={44} />
        <Dust n={20} color="#F3D7A0" dur={2} />
        <Cap words={[["It's", "#FFFFFF"], ["1948.", C.pink]]} y={150} />
      </Scene>
      <Scene at={4} d={2}>
        <rect x={0} y={0} width={W} height={H} fill={lin(180, [0, C.night0], [1, C.night1])} />
        {[0, 1].map((row) => [0, 1, 2, 3].map((c) => {
          const cx = 165 + c * 250, by = 900 + row * 520, i = row * 4 + c;
          const rit = [0, 1, 2, 4, 5, 7].includes(i);
          return [<Glow x={cx} y={by - 200} r={260} color={rit ? "#F3D7A0" : "#8A73EF"} op={rit ? 0.35 : 0.15} />,
            <SkinnerBox cx={cx} by={by} w={220} lit={rit ? 0.8 : 0} />,
            <Pigeon ox={cx - 10} oy={by - 22} s={0.42} fx={i % 2 ? -1 : 1} mood={rit ? "focused" : "neutral"} peck={i === 7 ? 0.6 : 0} />];
        }))}
        <Chip x={360} y={1500} text="6 of 8" color={C.pink2} size={56} />
        <Cap words={[["Six", "#FFFFFF"], ["birds", "#FFFFFF"], ["invent", "#FFFFFF"], ["a", "#FFFFFF"], ["ritual.", C.pink]]} y={190} />
      </Scene>
    </frame>, { at: 0, dur: 6 });
};
