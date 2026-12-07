// Character-sheet stills.  node tools/still.js <specs.js> <outName> [w h]
// -> work/<story>/out/<outName>_NN.jpg + a mosaic work/<story>/out/<outName>.jpg.  Spec format: see core/main.js window.still
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { open, dir } = require('./chrome.js');
(async () => {
  const [, , specFile, out = 'sheet', w = '540', h = '960', cols = '4'] = process.argv;
  const specs = fs.readFileSync(specFile, 'utf8'), od = dir('out');
  const { page, close, jpg } = await open({ w, h });
  const n = await page.evaluate(`(${specs}).length`);
  for (let i = 0; i < n; i++) jpg(path.join(od, `${out}_${String(i).padStart(2, '0')}.jpg`), await page.evaluate(`(()=>{const L=(${specs});return window.still(L[${i}]);})()`));
  await close();
  execFileSync('python3', [path.join(__dirname, 'montage.py'), path.join(od, out), path.join(od, out + '.jpg'), cols], { stdio: 'inherit' });
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
