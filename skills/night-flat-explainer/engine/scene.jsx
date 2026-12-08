import { W, H } from "./lib.jsx";
import { Sky, Moon, Shophouses, Ground, PolesWires, StreetLamp, NoodleCart } from "./set.jsx";
import { Uncle } from "./chars.jsx";
import { T } from "./timemap.jsx";

// Ground line of the street set: characters stand at y = GY + 80..90.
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

// Local-time helper for a scene that starts at t0 (scene frames start 0.25 s early for the crossfade):
// const L0 = Lf(t0); <PopBig at={L0(12.3)} .../> puts the pop at absolute second 12.3 of the voice.
export const Lf = (t0) => (g) => +(T(g) - (t0 - 0.25)).toFixed(3);
