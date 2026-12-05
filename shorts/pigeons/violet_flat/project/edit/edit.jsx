import { W, H, C } from "./lib.jsx";
import { S1, S2, S3, S4, S5, S6 } from "./scenes1.jsx";
import { S7a, S7b, S7c, S7d, S8, S9, S10, S11, S12, Spiral } from "./scenes2.jsx";
import { PHR } from "./caps.js";
const END = 63.5;
// [start, end, scene, push-in scale, entrance]
const SC = [
  [0, 5.31, S1, 1.1, "none"], [5.31, 11.03, S2, 1.08, "zoom"], [11.03, 16.09, S3, 1.07, "whip"], [16.09, 19.45, S4, 1.08, "zoom"],
  [19.45, 26.57, S5, 1.08, "portal"], [26.57, 29.77, S6, 1.06, "zoom"], [29.77, 32.51, S7a, 1.05, "whip"], [32.51, 34.63, S7b, 1.08, "zoom"],
  [34.63, 36.75, S7c, 1.08, "whip"], [36.75, 39.25, S7d, 1.08, "whip"], [39.25, 42.29, S8, 1.07, "zoom"], [42.29, 45.75, S9, 1.06, "none"],
  [45.75, 51.17, S10, 1.06, "whip"], [51.17, 56.55, S11, 1.06, "zoom"], [56.55, END, S12, 1.1, "zoom"],
];
function Scene([t0, t1, F, push, ent], i) {
  const d = t1 - t0, crash = i === 3; // S4 ends with a crash zoom into the eye
  const out = i % 3 === 1; // every third scene pulls out instead of pushing in
  const big = 1 + (push - 1) * 2.2, dx = (i % 2 ? 1 : -1) * 26, dy = (i % 4 < 2 ? 1 : -1) * 18;
  const inner = [{ property: "scale", from: out ? big : 1.04, to: out ? 1.04 : big, at: 0, duration: crash ? d - 0.35 : d, easing: "ease-in-out" },
    { property: "offsetX", from: -dx, to: dx, at: 0, duration: d, easing: "ease-in-out" }, { property: "offsetY", from: -dy, to: dy, at: 0, duration: d, easing: "ease-in-out" }];
  if (crash) inner.push({ property: "scale", from: big, to: 7, at: d - 0.35, duration: 0.33, easing: "ease-in" });
  const outer = [];
  if (ent === "zoom") outer.push({ property: "scale", from: 1.25, to: 1, at: 0, duration: 0.3, easing: "ease-out" }, { property: "opacity", from: 0, to: 1, at: 0, duration: 0.12, easing: "linear" });
  if (ent === "whip") outer.push({ property: "offsetX", from: 900, to: 0, at: 0, duration: 0.22, easing: "ease-out" }, { property: "blur", from: 30, to: 0, at: 0, duration: 0.22, easing: "ease-out" });
  if (ent === "portal") outer.push({ property: "scale", from: 0.15, to: 1, at: 0, duration: 0.35, easing: "ease-out" });
  return <frame key={i} at={t0} duration={d} width={W} height={H} layout="none" origin="center" animate={outer.length ? outer : undefined}>
    <frame x={0} y={0} width={W} height={H} layout="none" origin="center" animate={inner}>{F(d)}</frame>
  </frame>;
}
function Caption(ph, i) {
  const d = ph.t1 - ph.t0;
  return <frame key={"c" + i} at={ph.t0} duration={d} width={W} height={H} layout="none">
    <row x={50} y={200} width={980} gap={22} rowGap={4} wrap={true} justify="center">
      {ph.w.map(([w, t, key], j) => {
        const lt = Math.max(t - ph.t0, 0.02);
        return <text key={j} fontFamily="Metropolis" fontWeight={800} fontSize={86} shadow={{ x: 0, y: 5, blur: 16, color: "#0d0628cc" }}
          animate={[{ property: "color", keyframes: [{ at: 0, value: "#B9AEDC", easing: "hold" }, { at: lt, value: key ? C.pink : "#FFFFFF", easing: "hold" }] }]}>{w}</text>;
      })}
    </row>
  </frame>;
}
const fade = { kind: "linear", angle: 180, stops: [{ offset: 0, color: "#120A38", opacity: 0.7 }, { offset: 1, color: "#120A38", opacity: 0 }] };
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: C.night0 });
  await p.add("/usr/share/fonts/truetype/higgsfield/Metropolis-ExtraBold.ttf");
  const voice = await p.add("../voice.mp3");
  p.compose(
    <frame width={W} height={H} layout="none">
      {SC.map(Scene)}
      <frame at={41.95} duration={0.7} width={W} height={H} layout="none">{Spiral(0.7)}</frame>
      <rect x={0} y={0} width={W} height={620} fill={fade} />
      {PHR.map(Caption)}
    </frame>, { at: 0, dur: END });
  p.cut(voice, { at: 0 });
};
