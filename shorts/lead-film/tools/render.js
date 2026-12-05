// Render the film headless: node tools/render.js <outDir> [--stills t1,t2,...] [--from s --to e] [--workers n] [--fps 30] [--lang th]
// Serves the project folder locally, drives Chromium (WebGL via SwiftShader), pipes JPEG frames into ffmpeg.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2); const outDir = path.resolve(args[0] || 'renders/test');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const FPS = +(opt('fps') || 30), WORKERS = +(opt('workers') || 3);
fs.mkdirSync(outDir, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/web/index.html${opt('lang') ? '?lang=' + opt('lang') : ''}`);
  const info = await page.evaluate(() => window.ready);
  return { page, info };
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const first = await openPage(browser, port);
  fs.writeFileSync(path.join(outDir, 'timeline.json'), JSON.stringify(first.info, null, 1));
  const stills = opt('stills');
  if (stills) {
    for (const t of stills.split(',').map(Number)) {
      const url = await first.page.evaluate(t => window.frameJPEG(t, 0.9), t);
      fs.writeFileSync(path.join(outDir, `still_${t.toFixed(2)}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log('stills done'); await browser.close(); server.close(); return;
  }
  const from = +(opt('from') || 0), to = +(opt('to') || first.info.END);
  const f0 = Math.round(from * FPS), f1 = Math.ceil(to * FPS);
  const per = Math.ceil((f1 - f0) / WORKERS); const t0 = Date.now(); let done = 0;
  const pages = [first.page]; for (let i = 1; i < WORKERS; i++) pages.push((await openPage(browser, port)).page);
  await Promise.all(pages.map(async (page, wi) => {
    const a = f0 + wi * per, b = Math.min(f1, a + per); if (a >= b) return;
    const seg = path.join(outDir, `seg_${wi}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) {
      const url = await page.evaluate(t => window.frameJPEG(t, 0.93), f / FPS);
      const buf = Buffer.from(url.split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++; if (done % 60 === 0) console.log(`${done}/${f1 - f0} frames, ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  const list = pages.map((_, i) => `file 'seg_${i}.mp4'`).filter((_, i) => fs.existsSync(path.join(outDir, `seg_${i}.mp4`))).join('\n');
  fs.writeFileSync(path.join(outDir, 'segs.txt'), list);
  await new Promise(r => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(outDir, 'segs.txt'), '-c', 'copy', path.join(outDir, 'video_only.mp4')], { stdio: 'inherit' }).on('close', r));
  console.log('video done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
