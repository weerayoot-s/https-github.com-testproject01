import { W, H } from "./lib.jsx";
import { FONTS } from "./ui.jsx";
import { S1, S2, S3, S4, S5 } from "./scenes1.jsx";
import { S6a, S6b, S7, S8a, S8b, S9, END } from "./scenes2.jsx";
import { Captions } from "./captions.jsx";

export const TOTAL = END;
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#141A45" });
  FONTS[700] = (await p.add("/home/user/.local/share/fonts/Kanit-Bold.ttf")).id;
  FONTS[800] = (await p.add("/home/user/.local/share/fonts/Kanit-ExtraBold.ttf")).id;
  FONTS[900] = (await p.add("/home/user/.local/share/fonts/Kanit-Black.ttf")).id;
  const voice = await p.add("../audio/voice_tight.wav");
  p.compose(
    <frame width={W} height={H} layout="none">
      <S1 /><S2 /><S3 /><S4 /><S5 /><S6a /><S6b /><S7 /><S8a /><S8b /><S9 />
      <Captions total={TOTAL} />
    </frame>,
    { at: 0, dur: TOTAL }
  );
  p.cut(voice, { at: 0 });
};
