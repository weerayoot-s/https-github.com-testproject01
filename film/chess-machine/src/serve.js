// Serve project files to a Playwright page through request interception (no local server).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.woff2': 'font/woff2', '.png': 'image/png', '.css': 'text/css' };
async function attach(page) {
  await page.route('http://film.local/**', route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f),
      headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
}
module.exports = { attach, BASE: 'http://film.local' };
