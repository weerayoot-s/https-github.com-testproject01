import { C, W, H } from "./lib.jsx";
export const FONT = "Kanit";
export const FONTS = {};
// Register the bundled Kanit fonts (full Thai+Latin). Text must use typography={TA(text, weight)}.
export async function loadFonts(p, dir = "../fonts") {
  FONTS[700] = (await p.add(`${dir}/Kanit-Bold.ttf`)).id;
  FONTS[800] = (await p.add(`${dir}/Kanit-ExtraBold.ttf`)).id;
  FONTS[900] = (await p.add(`${dir}/Kanit-Black.ttf`)).id;
}
export const TYL = (w) => ({ fontAssetId: FONTS[w], script: "Latn", language: "en" });
export const TY = (w) => ({ fontAssetId: FONTS[w], script: "Thai", language: "th" });
export const TA = (s, w) => (/[฀-๿]/.test(String(s)) ? TY(w) : TYL(w));
const POP = [0.34, 1.56, 0.64, 1];

// a box that pops in at `at` (parent-local seconds) and stays `dur`
export function PopBox({ x, y, w, h, at, dur, children, from = 0.4 }) {
  return <frame x={x} y={y} width={w} height={h} at={at} duration={dur} layout="none" origin="center"
    animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.12, easing: "ease-out" }, { property: "scale", from, to: 1, at: 0, duration: 0.45, easing: POP }]}>{children}</frame>;
}
export function Show({ at, dur, fade = 0.15, children }) {
  return <frame x={0} y={0} width={W} height={H} at={at} duration={dur} layout="none"
    animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: fade, easing: "ease-out" }]}>{children}</frame>;
}
export function ChipL({ w, h = 60, text, bg = C.cream, color = C.ink, size = 34 }) {
  return [
    <rect x={0} y={0} width={w} height={h} radius={h / 2} fill={bg} shadow={{ x: 0, y: 5, blur: 0, color: "#00000066" }} />,
    <text x={0} y={h * 0.1} width={w} align="center" typography={TA(text, 800)} fontWeight={800} fontSize={size} color={color}>{text}</text>,
  ];
}
export function Chip({ x, y, w, h = 56, text, bg = C.cream, color = C.ink, size = 32 }) {
  return [
    <rect x={x} y={y} width={w} height={h} radius={h / 2} fill={bg} shadow={{ x: 0, y: 4, blur: 0, color: "#00000055" }} />,
    <text x={x} y={y + h * 0.1} width={w} align="center" typography={TA(text, 800)} fontWeight={800} fontSize={size} color={color}>{text}</text>,
  ];
}
export function PopChip({ x, y, w, h = 60, text, at, dur, bg, color, size }) {
  return <PopBox x={x} y={y} w={w} h={h + 10} at={at} dur={dur}>{ChipL({ w, h, text, bg, color, size })}</PopBox>;
}
export function BigL({ text, size = 300, color = C.red, w = 1000, align = "left" }) {
  return <text x={0} y={0} width={w} align={align} typography={TA(text, 900)} fontWeight={900} fontSize={size} color={color} lineHeight={1} shadow={{ x: 0, y: 10, blur: 0, color: "#1C1A3399" }}>{text}</text>;
}
export function PopBig({ x, y, text, at, dur, size = 300, color = C.red, w = 960, align = "left" }) {
  return <PopBox x={x} y={y} w={w} h={size * 1.25} at={at} dur={dur}><BigL text={text} size={size} color={color} w={w} align={align} /></PopBox>;
}
export function BigNum({ x, y, text, size = 300, color = C.red, w = 1000, align = "left" }) {
  return <text x={x} y={y} width={w} align={align} typography={TA(text, 900)} fontWeight={900} fontSize={size} color={color} lineHeight={1} shadow={{ x: 0, y: 10, blur: 0, color: "#1C1A3399" }}>{text}</text>;
}
export function Caption({ y, words, size = 60 }) {
  return (
    <row x={60} y={y} width={960} gap={14} rowGap={4} wrap={true} justify="center">
      {words.map(([t, a]) => <text typography={TA(t, 800)} fontWeight={800} fontSize={size} color={a ? C.yellow : C.white} strokeColor={C.ink} strokeWidth={7} shadow={{ x: 0, y: 5, blur: 0, color: "#000000AA" }}>{t}</text>)}
    </row>
  );
}
