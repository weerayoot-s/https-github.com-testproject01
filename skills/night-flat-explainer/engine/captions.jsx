import { W, H } from "./lib.jsx";
import { Caption } from "./ui.jsx";

// Thai length without combining marks: used to share a time span between phrases by their spoken length.
const thaiLen = (s) => s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\s]/g, "").length;
// split(a, b, [[words...], [words...]]) -> caption rows sharing the span a..b
export function split(a, b, phrases) {
  const tot = phrases.reduce((x, p) => x + thaiLen(p.map(q => q[0]).join("")), 0);
  let t = a; return phrases.map(p => { const dt = (b - a) * thaiLen(p.map(q => q[0]).join("")) / tot; const r = [+t.toFixed(2), +(t + dt).toFixed(2), p]; t += dt; return r; });
}
// caps: [[start, end, [[text, accent], ...]], ...]  accent=1 -> yellow word. Use \u00A0 inside a word that must not wrap.
export function Captions({ total, caps, y = 1610, size = 62 }) {
  return <frame at={0} duration={total} width={W} height={H} layout="none">
    <rect x={0} y={1420} width={W} height={500} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: "#0A0C2A", opacity: 0 }, { offset: 0.5, color: "#0A0C2A", opacity: 0.55 }, { offset: 1, color: "#0A0C2A", opacity: 0.7 }] }} />
    {caps.map(([a, b, words], i) => {
      const next = i + 1 < caps.length ? caps[i + 1][0] : total;
      const end = next - b < 1.0 ? next : Math.min(b + 0.35, total);
      const dur = +(end - a).toFixed(3);
      return <frame at={a} duration={dur} width={W} height={H} layout="none"
        animate={[{ property: "opacity", from: 0, to: 1, at: 0, duration: 0.1 }, { property: "offsetY", from: 18, to: 0, at: 0, duration: 0.2, easing: "ease-out" }]}>
        <Caption y={y} words={words} size={size} />
      </frame>;
    })}
  </frame>;
}
