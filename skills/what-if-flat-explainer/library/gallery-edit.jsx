// gallery-edit.jsx - renders the library catalogue: one second per page.
// Pages: props in groups of 12 (3 x 4 grid, key under each), one page of tones, then every scene.
// The page list is printed by `node -e` in library/README.md; render frames at i + 0.95.
import { W, H } from "./lib.jsx";
import { loadFonts, TA } from "./ui.jsx";
import { loadDuskFonts } from "./dusk.jsx";
import { PROPS, SCENES, LIB } from "./lb-index.jsx";

const lbl = (t, x, y, w, size = 30, col = "#FFFFFF") => <text x={x} y={y} width={w} align="center" typography={TA(t, 800)} fontWeight={800} fontSize={size} color={col}>{t}</text>;
const page = (i, kids) => <frame x={0} y={0} width={W} height={H} at={i} duration={1} layout="none">{kids}</frame>;
export const PAGES = [];
const cats = [...new Set(PROPS.map((r) => r[0].split(".")[0]))];
for (const c of cats) {
  const rows = PROPS.filter((r) => r[0].startsWith(c + "."));
  for (let g = 0; g < rows.length; g += 12) PAGES.push({ kind: "props", name: `${c}-${g / 12 + 1}`, rows: rows.slice(g, g + 12) });
}
PAGES.push({ kind: "tones", name: "tones" });
for (const r of SCENES) PAGES.push({ kind: "scene", name: r[0], row: r });

const bg = <rect x={0} y={0} width={W} height={H} fill={{ kind: "linear", angle: 180, stops: [{ offset: 0, color: "#2A2F5C" }, { offset: 1, color: "#151833" }] }} />;
function propsPage(pg) {
  return [bg, lbl(pg.name.toUpperCase(), 0, 40, W, 56, "#FFD34D"), ...pg.rows.map(([k, C, th], i) => {
    const cx = 180 + (i % 3) * 360, cy = 330 + Math.floor(i / 3) * 420;
    return [C({ x: cx, y: cy, s: 0.72, enter: "none", dur: 1, seed: 3 }), lbl(k, cx - 175, cy + 150, 350, 28), lbl(th, cx - 175, cy + 190, 350, 26, "#C9C3E8")];
  }).flat()];
}
function tonesPage() {
  const tones = ["flat", "night", "violet", "grain", "dusk"], ks = ["space.rocket", "body.heart", "nature.tree", "city.car"];
  return [bg, lbl("TONES", 0, 40, W, 56, "#FFD34D"), ...tones.map((t, j) => lbl(t, 20 + j * 210, 150, 200, 34)),
    ...ks.map((k, i) => tones.map((t, j) => LIB[k].C({ x: 120 + j * 210, y: 380 + i * 400, s: 0.55, enter: "none", tone: t, dur: 1 }))).flat()];
}
function scenePage(pg) {
  const [k, C, th, styles] = pg.row;
  return [...[C({ dur: 1, seed: 3 })].flat(), <rect x={0} y={1720} width={W} height={200} fill="#000000A0" />, lbl(k + "  /  " + styles, 0, 1740, W, 44, "#FFD34D"), lbl(th, 0, 1810, W, 38)];
}
export default async ({ project }) => {
  const p = await project({ dir: ".", size: "1080x1920", fps: 30, background: "#000000" });
  await loadFonts(p, "../fonts"); await loadDuskFonts(p);
  p.compose(<frame width={W} height={H} layout="none">
    {PAGES.map((pg, i) => page(i, pg.kind === "props" ? propsPage(pg) : pg.kind === "tones" ? tonesPage() : scenePage(pg)))}
  </frame>, { at: 0, dur: PAGES.length });
};
