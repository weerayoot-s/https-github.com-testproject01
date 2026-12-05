// Render frames of src/film.html deterministically by frame number.
// usage: node src/render.js <outDir> [--frames a-b] [--stills t1,t2,...] [--workers n]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { attach, BASE } = require('./serve');

const args = process.argv.slice(2);
const outDir = path.resolve(args[0]);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const FPS = 30;

async function page(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('PAGE ERROR', e.message));
  p.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await attach(p);
  await p.goto(BASE + '/src/film.html');
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  return p;
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  if (opt('--stills')) {
    const p = await page(browser);
    for (const s of opt('--stills').split(',')) {
      const t = parseFloat(s);
      await p.evaluate(t => window.renderAt(t), t);
      await p.screenshot({ path: path.join(outDir, `still_${t.toFixed(2)}.jpg`), type: 'jpeg', quality: 90 });
    }
    await browser.close(); return;
  }
  const p0 = await page(browser);
  const dur = await p0.evaluate(() => window.DUR);
  const total = Math.round(dur * FPS);
  let [a, b] = (opt('--frames') || `0-${total - 1}`).split('-').map(Number);
  const nW = parseInt(opt('--workers') || '1', 10);
  const pages = [p0]; for (let i = 1; i < nW; i++) pages.push(await page(browser));
  let next = a; const t0 = Date.now();
  await Promise.all(pages.map(async p => {
    while (true) {
      const f = next++; if (f > b) break;
      await p.evaluate(t => window.renderAt(t), f / FPS);
      await p.screenshot({ path: path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
      if (f % 150 === 0) console.log('frame', f, '/', b, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
  }));
  console.log('done', a, b, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  await browser.close();
})();
