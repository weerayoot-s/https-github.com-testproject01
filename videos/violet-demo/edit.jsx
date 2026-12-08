import { W, H } from "./lib.jsx";
import { loadFonts } from "./ui.jsx";
import { S1, S2, S3, END } from "./scenes.jsx";

export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#160D40" });
  await loadFonts(p, "../fonts");
  const voice = await p.add("../audio/voice_tight.wav");
  p.compose(<frame width={W} height={H} layout="none"><S1 /><S2 /><S3 /></frame>, { at: 0, dur: END });
  p.cut(voice, { at: 0 });
};
