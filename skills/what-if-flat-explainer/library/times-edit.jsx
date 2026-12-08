// times-edit.jsx - a short usage sample (and the source of catalog/scenes-time.jpg): Backdrop with time, Use with tone.
import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { loadDuskFonts } from "./dusk.jsx";
import { Backdrop, Use } from "./lb-index.jsx";
const pg = (i, k) => <frame x={0} y={0} width={W} height={H} at={i} duration={1} layout="none">{k}</frame>;
export default async ({ project }) => {
  const p = await project({ dir: "./times", size: "1080x1920", fps: 30, background: "#000000" });
  await loadFonts(p, "../../fonts"); await loadDuskFonts(p);
  p.compose(<frame width={W} height={H} layout="none">
    {pg(0, [Backdrop({ k: "nature.ocean", time: "dusk", dur: 1 }), Use({ k: "city.boat", x: 540, y: 1100, s: 0.8, enter: "none", tone: "dusk" })])}
    {pg(1, [Backdrop({ k: "city.day", time: "night", dur: 1 }), Use({ k: "city.car", x: 540, y: 1450, s: 1, enter: "none", tone: "night" })])}
    {pg(2, [Backdrop({ k: "nature.forest", time: "dawn", dur: 1 })])}
    {pg(3, [Backdrop({ k: "indoor.classroom", board: "ถ้าโลกหยุดหมุน?" }), Use({ k: "data.qmark", x: 800, y: 1250, s: 0.8, enter: "none" })])}
  </frame>, { at: 0, dur: 4 });
};
