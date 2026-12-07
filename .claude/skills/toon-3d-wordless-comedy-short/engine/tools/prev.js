// Preview mosaic of film frames.  node tools/prev.js <t0> <t1> <step> <outName> [w h cols mb]
// -> work/<story>/out/<outName>.jpg   (270x480 tiles by default; use step 1/30 = .0333 to check fast action frame by frame)
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), { open, dir } = require('./chrome.js');
(async () => {
  const [, , t0, t1, step, out, w = '270', h = '480', cols = '8', mb = '0'] = process.argv;
  if (!out) { console.log('usage: node tools/prev.js t0 t1 step outName [w h cols mb]'); process.exit(1); }
  const pv = dir('pv'), od = dir('out'); for (const f of fs.readdirSync(pv)) if (f.startsWith(out + '_')) fs.unlinkSync(path.join(pv, f));
  const { page, close, jpg } = await open({ w, h });
  let i = 0; const T0 = Date.now();
  for (let t = +t0; t < +t1 - 1e-6; t += +step) {
    let d; try { d = await page.evaluate(`window.at(${t},.88,${mb})`); } catch (e) { console.log('EVAL ERROR at t =', t, e.message.slice(0, 600)); break; }
    jpg(path.join(pv, `${out}_${String(i++).padStart(3, '0')}.jpg`), d);
  }
  console.log(i, 'frames', ((Date.now() - T0) / Math.max(1, i) | 0), 'ms/frame');
  await close();
  if (i) execFileSync('python3', [path.join(__dirname, 'montage.py'), path.join(pv, out), path.join(od, out + '.jpg'), cols], { stdio: 'inherit' });
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
