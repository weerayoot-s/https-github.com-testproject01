// Frames at exact times, side by side.  node tools/grab.js <outName> <w> <h> <t1> <t2> ...
// -> work/<story>/out/<outName>.jpg   (use 540x960 or 1080x1920 to inspect faces, hands and props at full size)
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), { open, dir } = require('./chrome.js');
(async () => {
  const [, , out, w, h, ...ts] = process.argv;
  if (!ts.length) { console.log('usage: node tools/grab.js outName w h t1 t2 ...'); process.exit(1); }
  const pv = dir('pv'), od = dir('out'); for (const f of fs.readdirSync(pv)) if (f.startsWith(out + '_')) fs.unlinkSync(path.join(pv, f));
  const { page, close, jpg } = await open({ w, h });
  let i = 0; for (const t of ts) jpg(path.join(pv, `${out}_${String(i++).padStart(3, '0')}.jpg`), await page.evaluate(`window.at(${+t},.9)`));
  await close();
  execFileSync('python3', [path.join(__dirname, 'montage.py'), path.join(pv, out), path.join(od, out + '.jpg'), String(Math.min(ts.length, 5))], { stdio: 'inherit' });
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
