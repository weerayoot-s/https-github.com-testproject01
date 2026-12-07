// Render a frame range.  node tools/render.js <f0> <f1> [w h]   -> work/<story>/fr/f_%05d.jpg  (skips frames that already exist)
// node tools/render.js info  -> prints {dur, frames, shots} as JSON.   Normally started by tools/build.js (several workers in parallel).
const path = require('path'), fs = require('fs'), { open, dir } = require('./chrome.js');
(async () => {
  const [, , f0, f1, w = '1080', h = '1920'] = process.argv;
  if (f0 === 'info') { const { page, close } = await open({ w: 135, h: 240, quiet: true }); console.log(JSON.stringify(await page.evaluate('window.info()'))); await close(); return; }
  const fr = dir('fr'), { page, close, jpg } = await open({ w, h, quiet: true, port: 8300 + Math.floor(+f0 / 50) % 400 + (process.pid % 40) });
  const T0 = Date.now();
  for (let f = +f0; f < +f1; f++) {
    const fn = path.join(fr, `f_${String(f).padStart(5, '0')}.jpg`); if (fs.existsSync(fn)) continue;
    jpg(fn + '.tmp', await page.evaluate(`window.frame(${f},.95)`)); fs.renameSync(fn + '.tmp', fn);
    if ((f - f0) % 50 === 0) console.log('frame', f, ((Date.now() - T0) / 1000 | 0) + 's');
  }
  console.log('DONE', f0, f1); await close();
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
