// Shared launcher for the tools: starts the local file server + headless Chrome and opens the film page.
// env: STORY (folder under stories/, default "badminton"), CHROME (path to Chrome/Chromium), GPU=1 (use the real GPU instead of SwiftShader; untested)
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core'), serve = require('../server.js');
const ROOT = path.join(__dirname, '..');
const STORY = process.env.STORY || 'badminton';
const WORK = process.env.WORK || path.join(ROOT, 'work', STORY);
function chromePath() {
  const c = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
  const p = c.find(x => fs.existsSync(x)); if (!p) throw new Error('Chrome not found. Install Google Chrome or set CHROME=/path/to/chrome'); return p;
}
const dir = (name) => { const d = path.join(WORK, name); fs.mkdirSync(d, { recursive: true }); return d; };
async function open({ w = 540, h = 960, port, quiet = false, timeout = 120000 } = {}) {
  if (!fs.existsSync(path.join(ROOT, 'stories', STORY, 'story.js'))) throw new Error(`stories/${STORY}/story.js not found (set STORY=<folder>)`);
  if (!fs.existsSync(path.join(ROOT, 'node_modules', 'three'))) throw new Error('run setup.sh first (node_modules missing)');
  port = port || 8200 + (process.pid % 700) + Math.floor(Math.random() * 60);
  const server = await serve(port);
  const sw = process.env.GPU ? ['--ignore-gpu-blocklist', '--enable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'];
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 600000, args: ['--no-sandbox', '--disable-dev-shm-usage', ...sw] });
  const page = await browser.newPage(); let failed = null;
  page.on('console', m => { const t = m.text(); if (!quiet && !/GPU stall|GL Driver|404/.test(t)) console.log('PAGE', t); });
  page.on('pageerror', e => { failed = e.message; console.log('PAGE ERROR', e.message); });
  const close = async () => { await browser.close(); server.close(); };
  await page.goto(`http://localhost:${port}/index.html?story=${encodeURIComponent(STORY)}&w=${w}&h=${h}`);
  try { await page.waitForFunction('window.ready===true', { timeout }); }
  catch (e) { await close(); throw new Error('page did not start' + (failed ? ': ' + failed : ' (see PAGE ERROR above)')); }
  const jpg = (file, dataUrl) => fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  return { page, close, jpg };
}
module.exports = { open, dir, ROOT, STORY, WORK };
