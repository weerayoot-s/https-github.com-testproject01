import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { loadDuskFonts } from "./dusk.jsx";
import { S1, S2, S3, S4, END } from "./scenes.jsx";
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#15143A" });
  await loadFonts(p, "../fonts"); await loadDuskFonts(p);
  p.compose(<frame width={W} height={H} layout="none"><S1 /><S2 /><S3 /><S4 /></frame>, { at: 0, dur: END });
};
