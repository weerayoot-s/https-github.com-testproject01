// Full build: render all frames (parallel workers) -> 2-pass H.264 -> synth audio -> two files (music / no music).
// node tools/build.js [--name <output base name>] [--jobs 3] [--w 1080 --h 1920] [--kbps 2550] [--clean]
// env STORY=<folder under stories/>.  Output: work/<story>/out/<name>_มีเพลง.mp4 and <name>_ไม่มีเพลง.mp4
const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process'), { dir, ROOT, STORY } = require('./chrome.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const run = (cmd, args, opt = {}) => new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: 'inherit', ...opt }); p.on('exit', c => c === 0 ? res() : rej(new Error(`${cmd} exited with ${c}`))); });
(async () => {
  const name = arg('name', STORY + '_60s'), jobs = +arg('jobs', 3), w = arg('w', '1080'), h = arg('h', '1920'), kbps = arg('kbps', '2550');
  const fr = dir('fr'), out = dir('out'), bd = dir('build');
  if (process.argv.includes('--clean')) for (const f of fs.readdirSync(fr)) fs.unlinkSync(path.join(fr, f));
  const info = JSON.parse(execFileSync('node', [path.join(__dirname, 'render.js'), 'info'], { env: process.env }).toString().trim().split('\n').pop());
  const N = info.frames; console.log(`story ${STORY}: ${info.dur}s, ${N} frames, ${info.shots.length} shots, ${jobs} workers`);
  // 1. frames (each worker takes one contiguous chunk; a second pass picks up anything a crashed worker left behind)
  const missing = () => { const m = []; for (let f = 0; f < N; f++) if (!fs.existsSync(path.join(fr, `f_${String(f).padStart(5, '0')}.jpg`))) m.push(f); return m; };
  for (let pass = 0; pass < 3 && missing().length; pass++) {
    const m = missing(), per = Math.ceil(m.length / jobs), ws = [];
    for (let j = 0; j < jobs && j * per < m.length; j++) { const a = m[j * per], b = m[Math.min(m.length, (j + 1) * per) - 1] + 1; ws.push(run('node', [path.join(__dirname, 'render.js'), a, b, w, h]).catch(e => console.log('worker failed:', e.message))); }
    await Promise.all(ws);
  }
  if (missing().length) throw new Error(missing().length + ' frames are still missing; see the errors above');
  // 2. video (2-pass, bt709)
  const v = path.join(bd, 'video.mp4'), common = ['-y', '-framerate', '30', '-i', path.join(fr, 'f_%05d.jpg'), '-frames:v', String(N), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-b:v', kbps + 'k', '-passlogfile', path.join(bd, 'p'), '-an'];
  await run('ffmpeg', ['-loglevel', 'error', ...common, '-pass', '1', '-f', 'mp4', process.platform === 'win32' ? 'NUL' : '/dev/null']);
  await run('ffmpeg', ['-loglevel', 'error', ...common, '-pass', '2', v]);
  // 3. audio: stories/<story>/audio.py writes mix_music.wav + mix_nomusic.wav into the build folder
  await run('python3', [path.join(ROOT, 'stories', STORY, 'audio.py'), bd], { env: { ...process.env, PYTHONPATH: path.join(ROOT, 'tools') } });
  // 4. mux
  for (const [wav, tag] of [['mix_music.wav', 'มีเพลง'], ['mix_nomusic.wav', 'ไม่มีเพลง']]) {
    const o = path.join(out, `${name}_${tag}.mp4`);
    await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', v, '-i', path.join(bd, wav), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', o]);
    console.log(o, (fs.statSync(o).size / 1e6).toFixed(1) + ' MB');
  }
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
