const { chromium } = require('playwright');
const { attach, BASE } = require('./serve');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await attach(p);
  await p.goto(BASE + '/src/speedtest.html');
  await p.waitForFunction('window.ready');
  console.log(await p.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2');
    const d = g.getExtension('WEBGL_debug_renderer_info');
    return g.getParameter(d.UNMASKED_RENDERER_WEBGL);
  }));
  const t0 = Date.now();
  for (let i = 0; i < 20; i++) {
    await p.evaluate(t => window.renderAt(t), i / 30);
    await p.screenshot({ path: '/tmp/claude-0/s/164262072018/scratchpad/f.jpg', type: 'jpeg', quality: 92 });
  }
  console.log('ms/frame', (Date.now() - t0) / 20);
  await b.close();
})();
