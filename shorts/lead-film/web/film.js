// The Man Who Couldn't Get the Lead Out of His Lab — 2D stickmen in a 3D world.
// Every frame is a pure function of t. Characters are flat code-drawn figures on planes that face the camera.
import * as THREE from 'three';

const W = 1080, H = 1920;
const out = document.getElementById('out');
const octx = out.getContext('2d');
const glCanvas = document.createElement('canvas'); glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const vlerp = (a, b, t) => a.clone().lerp(b, t);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const TH = new URLSearchParams(location.search).get('lang') === 'th'; // Thai version: ?lang=th
const tr = (en, th) => TH ? th : en;
const FONT = 'Inter, "Noto Sans Thai", "DejaVu Sans", sans-serif';
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; }
function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; }
function makePanel(pw, ph, worldW, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: opts.depthWrite ?? false, toneMapped: false, alphaTest: opts.alphaTest ?? 0 });
  const geo = new THREE.PlaneGeometry(worldW, worldW * ph / pw); if (opts.bottom) geo.translate(0, worldW * ph / pw / 2, 0);
  const mesh = new THREE.Mesh(geo, mat);
  let key = null;
  return { mesh, cv, tex, draw(k, fn) { if (k === key) return; key = k; const c = cv.getContext('2d'); c.clearRect(0, 0, pw, ph); fn(c, pw, ph); tex.needsUpdate = true; } };
}
function sunLight(scene, color, intensity, pos, size = 20) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.copy(pos); l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 200;
  scene.add(l); scene.add(l.target); return l;
}

// ---------- stickman (flat, code-drawn) ----------
// pose: { armL, armR (shoulder angles, 0 = down, + = outward/up), elbowL, elbowR, walk, expr, gaze, talk, hold, outfit, who }
function drawStick(c, w, h, p) {
  const sk = '#f2d3b0', ink = '#1d1f24';
  const cx = w / 2, headY = 165, R = 92;
  const outfit = p.outfit || 'coat';
  const sleeve = { coat: '#ffffff', clean: '#f4f7fb', parka: '#d8432f', suit: '#2c3550' }[outfit];
  // legs
  const legC = { coat: '#3b3f4a', clean: '#f4f7fb', parka: '#3b3f4a', suit: '#2c3550' }[outfit];
  const sw = Math.sin(p.walk || 0) * 0.35;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [s, a] of [[-1, sw], [1, -sw]]) {
    const hx = cx + s * 26, hy = 610, fx = hx + Math.sin(a) * 380, fy = hy + Math.cos(a) * 380;
    c.strokeStyle = ink; c.lineWidth = 40; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy - 20); c.stroke();
    c.strokeStyle = legC; c.lineWidth = 30; c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy - 20); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.ellipse(fx + s * 14, fy - 12, 40, 18, 0, 0, 7); c.fill();
  }
  // torso / outfit
  c.lineWidth = 8; c.strokeStyle = ink;
  if (outfit === 'coat') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 72, 285); c.lineTo(cx + 72, 285); c.lineTo(cx + 96, 660); c.lineTo(cx - 96, 660); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5b7fb0'; c.beginPath(); c.moveTo(cx - 26, 285); c.lineTo(cx + 26, 285); c.lineTo(cx, 360); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(cx, 360); c.lineTo(cx, 650); c.stroke(); c.fillStyle = '#c8d3e0'; c.fillRect(cx + 30, 330, 34, 46); }
  if (outfit === 'clean') { c.fillStyle = '#f4f7fb'; rrect(c, cx - 88, 275, 176, 380, 60); c.fill(); c.stroke(); c.strokeStyle = '#b9c6d8'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, 300); c.lineTo(cx, 640); c.stroke(); c.strokeStyle = ink; }
  if (outfit === 'parka') { c.fillStyle = '#d8432f'; rrect(c, cx - 98, 270, 196, 400, 70); c.fill(); c.stroke(); c.strokeStyle = '#9a2a1c'; c.lineWidth = 6; for (const y of [380, 480, 580]) { c.beginPath(); c.moveTo(cx - 90, y); c.lineTo(cx + 90, y); c.stroke(); } c.strokeStyle = ink; }
  if (outfit === 'suit') { c.fillStyle = '#2c3550'; c.beginPath(); c.moveTo(cx - 74, 285); c.lineTo(cx + 74, 285); c.lineTo(cx + 88, 650); c.lineTo(cx - 88, 650); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 30, 285); c.lineTo(cx + 30, 285); c.lineTo(cx, 420); c.closePath(); c.fill();
    c.fillStyle = '#7a1f2b'; c.beginPath(); c.moveTo(cx - 10, 300); c.lineTo(cx + 10, 300); c.lineTo(cx + 14, 410); c.lineTo(cx, 430); c.lineTo(cx - 14, 410); c.closePath(); c.fill(); }
  // arms (two segments)
  const arm = (s, a, el) => {
    const sx = cx + s * 70, sy = 305, L1 = 150, L2 = 140;
    const ex = sx + s * Math.sin(a) * L1, ey = sy + Math.cos(a) * L1;
    const a2 = a + (el || 0), hx = ex + s * Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    c.strokeStyle = ink; c.lineWidth = 42; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = sleeve; c.lineWidth = 32; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = outfit === 'clean' ? '#9fd3ff' : sk; c.beginPath(); c.arc(hx, hy, 22, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = ink; c.stroke();
    return [hx, hy];
  };
  const hl = arm(-1, p.armL ?? 0.25, p.elbowL ?? 0), hr = arm(1, p.armR ?? 0.25, p.elbowR ?? 0);
  // held items at the right hand
  const [hx, hy] = hr; c.lineWidth = 6; c.strokeStyle = ink;
  if (p.hold === 'jar') { c.fillStyle = 'rgba(200,230,255,0.9)'; rrect(c, hx - 34, hy - 100, 68, 90, 10); c.fill(); c.stroke(); c.fillStyle = '#777'; c.fillRect(hx - 38, hy - 112, 76, 16); }
  if (p.hold === 'bottle') { c.fillStyle = 'rgba(120,190,255,0.9)'; rrect(c, hx - 26, hy - 110, 52, 100, 12); c.fill(); c.stroke(); c.fillStyle = '#555'; c.fillRect(hx - 12, hy - 128, 24, 20); }
  if (p.hold === 'clipboard') { c.fillStyle = '#9a6b3d'; rrect(c, hx - 60, hy - 150, 120, 160, 8); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(hx - 48, hy - 134, 96, 130); c.strokeStyle = '#555'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(hx - 40, hy - 115 + i * 22); c.lineTo(hx + 40 - (i % 2) * 20, hy - 115 + i * 22); c.stroke(); } }
  if (p.hold === 'rock') { c.fillStyle = '#5a4f47'; c.beginPath(); c.moveTo(hx - 40, hy - 20); c.lineTo(hx - 10, hy - 70); c.lineTo(hx + 40, hy - 50); c.lineTo(hx + 34, hy); c.closePath(); c.fill(); c.stroke(); }
  // hood behind head
  if (outfit === 'clean') { c.fillStyle = '#f4f7fb'; c.beginPath(); c.arc(cx, headY + 6, R + 26, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = ink; c.stroke(); }
  if (outfit === 'parka') { c.fillStyle = '#efe6d6'; c.beginPath(); c.arc(cx, headY + 6, R + 30, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = ink; c.stroke(); }
  // head
  c.fillStyle = sk; c.beginPath(); c.arc(cx, headY, R, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = ink; c.stroke();
  if (outfit !== 'clean' && outfit !== 'parka') { // hair
    c.fillStyle = p.who === 'expert' ? '#9a9a9a' : '#3a2a20';
    c.beginPath(); c.arc(cx, headY - 8, R + 2, Math.PI * 1.05, Math.PI * 1.95); c.quadraticCurveTo(cx + 20, headY - 50, cx - 85, headY - 30); c.closePath(); c.fill();
  }
  if (outfit === 'clean') { c.fillStyle = '#dfe7f2'; rrect(c, cx - 62, headY + 30, 124, 56, 22); c.fill(); c.strokeStyle = '#9aa8bb'; c.lineWidth = 5; c.stroke(); }
  // face
  const e = p.expr || 'neutral', gz = (p.gaze || 0) * 7;
  const ey = headY - 6, exs = [cx - 34, cx + 34];
  const big = e === 'shocked';
  c.fillStyle = ink;
  for (const ex of exs) { c.beginPath(); c.ellipse(ex + gz, ey, big ? 13 : 10, big ? 16 : 12, 0, 0, 7); c.fill(); }
  if (p.who !== 'expert') { c.lineWidth = 6; c.strokeStyle = ink; for (const ex of exs) { c.beginPath(); c.arc(ex, ey, 27, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(cx - 7, ey); c.lineTo(cx + 7, ey); c.stroke(); }
  // brows
  c.lineWidth = 8; c.strokeStyle = ink;
  const brow = { neutral: [0, 0, 0], puzzled: [-0.25, 0.15, 6], shocked: [0, 0, 18], happy: [0.1, -0.1, 10], frustrated: [0.35, -0.35, -2], determined: [0.3, -0.3, -4], smug: [-0.1, -0.1, 2] }[e] || [0, 0, 0];
  for (let i = 0; i < 2; i++) { const ex = exs[i], tilt = i === 0 ? brow[0] : brow[1], by = ey - 42 - brow[2] - (e === 'puzzled' && i === 1 ? 10 : 0);
    c.beginPath(); c.moveTo(ex - 22, by + (i === 0 ? -tilt : tilt) * 20); c.lineTo(ex + 22, by + (i === 0 ? tilt : -tilt) * 20); c.stroke(); }
  // mouth
  const my = headY + 46; c.lineWidth = 7;
  if (p.outfit === 'clean') { /* mask hides mouth */ }
  else if (p.talk > 0.05 || e === 'shocked') { const o = e === 'shocked' ? 1 : p.talk; c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(cx, my, 18, 6 + 16 * o, 0, 0, 7); c.fill(); c.stroke(); }
  else if (e === 'happy') { c.beginPath(); c.arc(cx, my - 14, 30, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  else if (e === 'frustrated') { c.beginPath(); c.arc(cx, my + 22, 26, 1.2 * Math.PI, 1.8 * Math.PI); c.stroke(); }
  else if (e === 'puzzled') { c.beginPath(); c.moveTo(cx - 22, my + 4); c.quadraticCurveTo(cx, my - 8, cx + 22, my + 2); c.stroke(); }
  else if (e === 'smug') { c.beginPath(); c.moveTo(cx - 22, my); c.quadraticCurveTo(cx + 5, my + 10, cx + 26, my - 8); c.stroke(); }
  else { c.beginPath(); c.moveTo(cx - 20, my); c.lineTo(cx + 20, my); c.stroke(); }
}
function makeStick(scene, opts = {}) {
  const g = new THREE.Group(); scene.add(g);
  const panel = makePanel(832, 1088, 1.9 * 832 / 512, { bottom: true, depthWrite: true, alphaTest: 0.5 }); // wide margins so outstretched or raised arms never clip
  panel.mesh.material.transparent = false; g.add(panel.mesh);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; sh.scale.set(1, 0.55, 1); g.add(sh);
  const base = { outfit: 'coat', who: 'patterson', ...opts };
  return {
    group: g, set(pose, camPos) {
      const p = { ...base, ...pose };
      const key = JSON.stringify(p, (k, v) => typeof v === 'number' ? Math.round(v * 40) / 40 : v);
      panel.draw(key, (c) => { c.save(); c.translate(160, 64); drawStick(c, 512, 1024, p); c.restore(); });
      if (camPos) { const wp = g.getWorldPosition(new THREE.Vector3()); panel.mesh.rotation.y = Math.atan2(camPos.x - wp.x, camPos.z - wp.z) - (g.parent ? g.parent.rotation.y : 0); }
    }
  };
}
const talk = (t, a, b) => (t > a && t < b) ? Math.abs(Math.sin(t * 17)) * 0.8 : 0;

// ---------- timeline ----------
let WORDS = [];
const norm = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function A(line, word, n = 0) { const ws = WORDS.filter(o => o.line === line - 1 && norm(o.w) === norm(word)); if (!ws[n]) throw new Error('anchor ' + line + ' ' + word); return ws[n].s; }
const LS = l => WORDS.find(o => o.line === l - 1).s;
let T = {}, SHOTS = [], CAPS = [], END = 0;
const AT = (line, u) => { const o = WORDS.find(w => w.line === line - 1 && w.w === u); if (!o) throw new Error('anchor ' + line + ' ' + u); return o.s; };
function buildTimeline() {
  const lead = 0.12; END = WORDS[WORDS.length - 1].e + 1.8;
  if (TH) T = { cant: AT(1, 'แต่ทำไม่ได้'), his: AT(1, 'เพราะแล็บของเขา'), leadW: AT(1, 'ตะกั่ว'),
    l2: LS(2), clair: AT(2, 'แคลร์'), dates: AT(2, 'หาอายุของหิน'), but2: AT(2, 'แต่ทุกตัวอย่าง'),
    l3: LS(3), scrubbed: AT(3, 'ขัดถูจนสะอาด'), not3: AT(3, 'ไม่มีฝุ่น'),
    l4: LS(4), about4: AT(4, 'ราวสี่พันห้าร้อย'), caseW: AT(4, 'ปิดคดี...'), except: AT(4, 'แต่เรื่อง'),
    l5: LS(5), he5: AT(5, 'เขาตรวจน้ำทะเล'), mountain: AT(5, 'หิมะบนภูเขา'), ancient5: AT(5, 'แล้วก็น้ำแข็งโบราณ'),
    l6: LS(6), after: AT(6, 'แต่หลังทศวรรษ'), two: AT(6, 'มากกว่าสมัยโบราณ'),
    l7: LS(7), mostly: AT(7, 'ส่วนใหญ่มาจาก'), an7: AT(7, 'ผู้เชี่ยวชาญ'), patt7: AT(7, 'แต่แพตเตอร์สัน'),
    l8: LS(8), and8: AT(8, 'และตะกั่วในเลือด'),
    l9: LS(9), partly: AT(9, 'ส่วนหนึ่งก็เพราะ'), one9: AT(9, 'ชายคนหนึ่ง') };
  else T = { cant: A(1, "can't"), his: A(1, 'His'), leadW: A(1, 'lead'),
    l2: LS(2), clair: A(2, 'Clair'), dates: A(2, 'dates'), but2: A(2, 'But'),
    l3: LS(3), scrubbed: A(3, 'scrubbed'), not3: A(3, 'Not'),
    l4: LS(4), about4: A(4, 'about'), caseW: A(4, 'Case'), except: A(4, 'except'),
    l5: LS(5), he5: A(5, 'He'), mountain: A(5, 'mountain'), ancient5: A(5, 'ancient'),
    l6: LS(6), after: A(6, 'After'), two: A(6, 'two'),
    l7: LS(7), mostly: A(7, 'mostly'), an7: A(7, 'An'), patt7: A(7, 'Patterson'),
    l8: LS(8), and8: A(8, 'and'),
    l9: LS(9), partly: A(9, 'partly'), one9: A(9, 'one') };
  const cut = x => Math.max(0, x - lead);
  SHOTS = [['dirty', 0], ['clean', cut(T.l3)], ['field', cut(T.l5)], ['ice', cut(T.l6)], ['city', cut(T.l7)], ['phase', cut(T.l8)], ['sky', cut(T.l9)]]
    .map(([name, s], i, arr) => ({ name, s, e: i + 1 < arr.length ? cut(arr[i + 1][1] + lead) : END }));
  let cur = []; const flush = () => { if (cur.length) CAPS.push(cur); cur = []; };
  if (TH) { // one chunk per phrase; very short phrases join the next phrase on the same line
    const len = a => a.reduce((n, w) => n + w.w.length, 0);
    WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
      if (w.last && (!nx || nx.line !== w.line || len(cur) >= 12)) flush(); });
  } else for (const w of WORDS) { cur.push(w); if (/[.,?!:…]$/.test(w.w) || cur.length >= 5) flush(); }
  flush();
}

// ---------- shared particles: lead specks ----------
function makeSpecks(scene, n, seed, box3, color = 0x5d636e, size = 0.09) {
  const R = rng(seed), geo = new THREE.SphereGeometry(size, 8, 6), mat = new THREE.MeshStandardMaterial({ color, emissive: 0x000000, roughness: 0.5, metalness: 0.4 });
  const im = new THREE.InstancedMesh(geo, mat, n); scene.add(im);
  const base = []; for (let i = 0; i < n; i++) base.push([box3[0] + R() * (box3[1] - box3[0]), box3[2] + R() * (box3[3] - box3[2]), box3[4] + R() * (box3[5] - box3[4]), R() * 6.28, 0.3 + R()]);
  const m4 = new THREE.Matrix4();
  return { mesh: im, mat, update(t, vis = 1, fall = 0) {
    for (let i = 0; i < n; i++) { const [x, y, z, ph, sp] = base[i]; let yy = y + Math.sin(t * sp + ph) * 0.15 - fall * ((t * sp * 0.8 + ph) % 1) * (box3[3] - box3[2]);
      if (fall) yy = box3[3] - (((box3[3] - y) + t * sp * 1.5) % (box3[3] - box3[2]));
      m4.makeScale(vis, vis, vis).setPosition(x + Math.sin(t * 0.5 * sp + ph) * 0.2, yy, z); im.setMatrixAt(i, m4); }
    im.instanceMatrix.needsUpdate = true; im.visible = vis > 0.01; } };
}

// ---------- SET 1: the 1950s lab ----------
const dirty = new THREE.Scene(); dirty.background = new THREE.Color(0x2a2620);
dirty.add(new THREE.HemisphereLight(0xffe8c8, 0x3a3028, 0.9));
sunLight(dirty, 0xffd9a0, 2.2, v3(6, 12, 8), 14);
{ const f = box(30, 0.2, 30, std(0x7a5c40), 0, -0.1, 0, dirty); const wall = box(30, 12, 0.3, std(0xcfc3a0), 0, 6, -4, dirty); const wl = box(0.3, 12, 30, std(0xc2b692), -9, 6, 0, dirty);
  for (let i = 0; i < 3; i++) box(5, 0.15, 0.8, std(0x5a4632), -2 + i * 0.1, 4.2 + i * 1.4, -3.6, dirty); }
const bench = new THREE.Group(); dirty.add(bench); bench.position.set(1.2, 0, -1.6);
box(6, 0.25, 2.2, std(0x4a3626), 0, 2.2, 0, bench); for (const x of [-2.7, 2.7]) for (const z of [-0.9, 0.9]) box(0.2, 2.1, 0.2, std(0x2d241c), x, 1.05, z, bench);
const glassMat = new THREE.MeshStandardMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.45, roughness: 0.1 });
for (const [x, h] of [[-2.2, 0.8], [-1.7, 0.6], [-1.2, 1.0]]) cyl(0.17, 0.17, h, glassMat, x, 2.33 + h / 2, 0.3, bench);
const spec = box(2.2, 1.8, 1.4, std(0x6f7f6a, { roughness: 0.5 }), 1.4, 3.2, -0.2, bench);
const meter = makePanel(400, 300, 1.4, { depthWrite: true }); meter.mesh.position.set(1.4, 3.35, 0.51); bench.add(meter.mesh);
function drawMeter(v, red) { meter.draw(v.toFixed(2) + red, (c, w, h) => { c.fillStyle = '#f3ecd8'; rrect(c, 6, 6, w - 12, h - 12, 20); c.fill(); c.lineWidth = 8; c.strokeStyle = '#222'; c.stroke();
  c.lineWidth = 26; c.strokeStyle = '#7bb36a'; c.beginPath(); c.arc(w / 2, 240, 150, Math.PI * 1.1, Math.PI * 1.55); c.stroke(); c.strokeStyle = '#e04a3a'; c.beginPath(); c.arc(w / 2, 240, 150, Math.PI * 1.6, Math.PI * 1.9); c.stroke();
  const a = Math.PI * (1.1 + 0.8 * v); c.lineWidth = 8; c.strokeStyle = '#111'; c.beginPath(); c.moveTo(w / 2, 240); c.lineTo(w / 2 + Math.cos(a) * 165, 240 + Math.sin(a) * 165); c.stroke();
  c.fillStyle = '#111'; c.font = `800 40px ${FONT}`; c.textAlign = 'center'; c.fillText(tr('LEAD', 'ตะกั่ว'), w / 2, 280); }); }
const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), std(0x4a4038, { flatShading: true })); rock.position.set(-0.3, 2.6, 0.4); rock.castShadow = true; bench.add(rock);
const pat1 = makeStick(dirty, { outfit: 'coat' }); pat1.group.position.set(-2.4, 0, 0.6);
const specks1 = makeSpecks(dirty, 90, 3, [-6, 6, 0.5, 6.5, -3, 3]);
const pbTags = []; for (let i = 0; i < 4; i++) { const p = makePanel(160, 110, 0.55); p.draw('pb', (c, w, h) => { c.fillStyle = 'rgba(30,32,40,0.85)'; rrect(c, 4, 4, w - 8, h - 8, 20); c.fill(); c.fillStyle = '#ffffff'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.fillText('Pb', w / 2, 78); }); dirty.add(p.mesh); pbTags.push(p); }
function updateDirty(t, cam) {
  const shock = t > T.leadW - 0.1 && t < T.l2 + 0.6;
  let expr = t < T.cant ? 'neutral' : t < T.leadW ? 'puzzled' : shock ? 'shocked' : t < T.but2 ? 'neutral' : 'frustrated';
  const looking = t > T.dates - 0.2 && t < T.but2;
  pat1.set({ expr, gaze: looking ? 1 : t < T.cant ? 1 : 0, armR: looking ? 1.1 : 0.3, elbowR: looking ? 0.6 : 0.1, armL: shock ? 2.3 : 0.25, elbowL: shock ? 0.6 : 0, hold: looking ? 'rock' : null }, cam);
  const v = t < T.cant ? 0.35 + 0.05 * Math.sin(t * 3) : t < T.but2 ? 0.95 : 0.97 + 0.02 * Math.sin(t * 20);
  drawMeter(v, t > T.cant ? 'r' : '');
  rock.rotation.y = t * 0.6; rock.visible = !looking;
  const sv = sstep(T.his - 0.3, T.leadW, t); specks1.mat.emissive.setRGB(0.25 * sv, 0.27 * sv, 0.32 * sv); specks1.update(t, 0.4 + 0.8 * sv);
  pbTags.forEach((p, i) => { const on = sstep(T.leadW + i * 0.12, T.leadW + i * 0.12 + 0.3, t) * (1 - sstep(T.l2 + 0.5, T.l2 + 1, t)); p.mesh.visible = on > 0.01; p.mesh.scale.setScalar(on);
    p.mesh.position.set(-3 + i * 2.1, 3.2 + (i % 2) * 1.6 + Math.sin(t + i) * 0.15, 1.2); p.mesh.lookAt(cam); });
}
function camDirty(t) {
  const k = sstep(0, T.leadW, t), k2 = sstep(T.l2, T.dates, t), k3 = sstep(T.but2 - 0.3, T.but2 + 0.5, t);
  let pos = vlerp(v3(-0.4, 3.4, 15), v3(-0.8, 3.0, 11.5), k), tgt = v3(-0.6, 2.6, -0.6);
  pos = vlerp(pos, v3(-1.3, 3.2, 10.5), k2); tgt = vlerp(tgt, v3(-1.4, 2.6, -0.5), k2);
  pos = vlerp(pos, v3(2.4, 3.6, 7.5), k3); tgt = vlerp(tgt, v3(1.8, 3.0, -1.5), k3);
  return { pos, target: tgt, fov: 42 };
}

// ---------- SET 2: the clean lab ----------
const clean = new THREE.Scene(); clean.background = new THREE.Color(0xe9eef4);
clean.add(new THREE.HemisphereLight(0xffffff, 0xb8c4d4, 1.6));
sunLight(clean, 0xffffff, 1.6, v3(-5, 14, 10), 14);
{ box(30, 0.2, 30, std(0xdfe5ec, { roughness: 0.4 }), 0, -0.1, 0, clean); box(30, 12, 0.3, std(0xf6f8fb), 0, 6, -4, clean); box(0.3, 12, 30, std(0xeef2f7), -9, 6, 0, clean);
  for (let i = -2; i <= 2; i++) { const l = box(2.5, 0.08, 0.6, new THREE.MeshBasicMaterial({ color: 0xffffff }), i * 3.5, 9, -1); }
  const steel = std(0xc9d0d8, { metalness: 0.6, roughness: 0.3 }); box(6, 0.2, 2.2, steel, 1.2, 2.2, -1.6, clean); box(5.8, 2.0, 2.0, std(0xdde3ea), 1.2, 1.05, -1.6, clean);
  box(2.2, 1.8, 1.4, std(0xe8edf2, { roughness: 0.4 }), 2.6, 3.2, -1.8, clean);
  box(3, 0.02, 1.6, std(0x4aa0e0), -2.8, 0.01, 2.2, clean); }
const cleanReadout = makePanel(500, 260, 1.6, { depthWrite: true }); cleanReadout.mesh.position.set(2.6, 3.35, -1.09); clean.add(cleanReadout.mesh);
const globe = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#2f6fb3'; c.fillRect(0, 0, 512, 256); const R = rng(11); c.fillStyle = '#4f9a4a'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(R() * 512, 40 + R() * 176, 20 + R() * 50, 12 + R() * 30, R() * 3, 0, 7); c.fill(); } const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }); })());
globe.position.set(0.2, 2.9, -1.4); globe.castShadow = true; clean.add(globe);
const pat2 = makeStick(clean, { outfit: 'clean' }); pat2.group.position.set(-1.3, 0, 0.6);
const sparkles = []; for (let i = 0; i < 14; i++) { const p = makePanel(128, 128, 0.5); p.draw('s', (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = k % 2 ? 18 : 60; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.closePath(); c.fill(); }); clean.add(p.mesh); sparkles.push(p); }
const lone = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), std(0x50565f, { metalness: 0.5 })); clean.add(lone);
const loneTag = makePanel(160, 110, 0.5); loneTag.draw('pb', (c, w, h) => { c.fillStyle = 'rgba(30,32,40,0.9)'; rrect(c, 4, 4, w - 8, h - 8, 20); c.fill(); c.fillStyle = '#fff'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.fillText('Pb', w / 2, 78); }); clean.add(loneTag.mesh);
function updateClean(t, cam) {
  const happy = t > T.about4 && t < T.except;
  const expr = t < T.scrubbed ? 'determined' : t < T.about4 ? 'neutral' : happy ? 'happy' : 'puzzled';
  pat2.set({ expr, armL: happy && t < T.caseW ? 2.6 : 0.3, armR: happy && t < T.caseW ? 2.6 : 0.3, elbowL: happy ? 0.3 : 0, elbowR: happy ? 0.3 : 0, gaze: t > T.except ? -1 : 0.6 }, cam);
  sparkles.forEach((p, i) => { const ph = (t * 0.8 + i * 0.37) % 1; const on = sstep(T.scrubbed - 0.2, T.scrubbed + 0.3, t) * (1 - sstep(T.l4 - 0.4, T.l4, t)) * Math.sin(ph * Math.PI);
    p.mesh.visible = on > 0.02; p.mesh.scale.setScalar(on); const R = rng(100 + i); p.mesh.position.set(-5 + R() * 10, 1 + R() * 6, -2 + R() * 3); p.mesh.lookAt(cam); });
  const res = t > T.about4 - 0.2;
  cleanReadout.draw(res ? 'res' : 'wait' + Math.floor(t * 4) % 4, (c, w, h) => { c.fillStyle = '#0d1a14'; rrect(c, 6, 6, w - 12, h - 12, 18); c.fill(); c.textAlign = 'center';
    c.fillStyle = '#7dffb0'; c.font = `700 56px "JetBrains Mono", monospace`; c.fillText(res ? '4.55' : '.'.repeat(1 + Math.floor(t * 4) % 4), w / 2, 130); c.font = `600 34px ${FONT}`; c.fillText(res ? 'billion years' : 'measuring', w / 2, 200); });
  globe.rotation.y = t * 0.5; globe.visible = t > T.l4 - 0.2;
  const k = sstep(T.except - 0.3, T.except + 0.9, t);
  lone.visible = loneTag.mesh.visible = k > 0.001;
  lone.position.set(lerp(4, -0.6, k), 3.4 + Math.sin(t * 2) * 0.1, 1.5); loneTag.mesh.position.copy(lone.position).add(v3(0, 0.45, 0)); loneTag.mesh.lookAt(cam);
}
function camClean(t) {
  const k = sstep(T.l3 - 0.2, T.scrubbed, t), k2 = sstep(T.l4, T.about4 + 0.3, t), k3 = sstep(T.except - 0.4, T.except + 0.6, t);
  let pos = vlerp(v3(-0.6, 4, 20), v3(-0.6, 3.4, 13), k), tgt = v3(-0.3, 2.8, -0.8);
  pos = vlerp(pos, v3(-0.4, 3.2, 10.5), k2); tgt = vlerp(tgt, v3(-0.5, 2.7, -0.8), k2);
  pos = vlerp(pos, v3(-0.4, 3.4, 9.5), k3); tgt = vlerp(tgt, v3(-0.8, 2.9, 0), k3);
  return { pos, target: tgt, fov: 42 };
}

// ---------- SET 3: field trips (sea -> mountain snow -> Greenland ice) ----------
const field = new THREE.Scene(); field.background = new THREE.Color(0x8fc2ee); field.fog = new THREE.Fog(0xbfdcf3, 40, 140);
field.add(new THREE.HemisphereLight(0xeaf4ff, 0x667788, 1.3));
const fsun = sunLight(field, 0xffffff, 2.0, v3(10, 30, 20), 70);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 60, 140, 120), new THREE.MeshStandardMaterial({ color: 0x2f7fc0, roughness: 0.35, metalness: 0.1, flatShading: true }));
sea.rotation.x = -Math.PI / 2; sea.position.set(-45, 0, 0); sea.receiveShadow = true; field.add(sea);
const seaBase = Float32Array.from(sea.geometry.attributes.position.array);
const boat = new THREE.Group(); field.add(boat); boat.position.set(-45, 0, 2);
box(4.2, 0.9, 1.8, std(0xb0452f), 0, 0.3, 0, boat); box(3.8, 0.2, 1.5, std(0xe7d8b8), 0, 0.78, 0, boat);
const pat3a = makeStick(boat, { outfit: 'coat' }); pat3a.group.position.set(0.4, 0.85, 0);
const land = box(40, 2, 60, std(0xe6edf3), 2, -1, 0, field);
const mtn = new THREE.Mesh(new THREE.ConeGeometry(11, 13, 7, 1), std(0x7c8590, { flatShading: true })); mtn.position.set(4, 6.5, -12); mtn.castShadow = true; field.add(mtn);
const cap = new THREE.Mesh(new THREE.ConeGeometry(5.5, 6.6, 7, 1), std(0xffffff, { flatShading: true })); cap.position.set(4, 9.7, -12); field.add(cap);
const slope = box(16, 1.2, 10, std(0xf4f7fa), 2, 0.6, 2, field); slope.rotation.z = 0.08;
const pat3b = makeStick(field, { outfit: 'parka' }); pat3b.group.position.set(1, 1.2, 3);
const ice = box(50, 2, 60, std(0xeaf3fb, { roughness: 0.3 }), 50, -0.4, 0, field);
const drill = new THREE.Group(); drill.position.set(46, 0.6, 1); field.add(drill);
for (const x of [-0.9, 0.9]) cyl(0.07, 0.07, 3.6, std(0x444a55), x, 1.8, 0, drill); box(2.0, 0.15, 0.15, std(0x444a55), 0, 3.6, 0, drill); cyl(0.05, 0.05, 1.2, std(0x888888), 0, 3.0, 0, drill);
const core = cyl(0.25, 0.25, 2.5, new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.8, roughness: 0.2 }), 0, 1.3, 0, drill);
const pat3c = makeStick(field, { outfit: 'parka' }); pat3c.group.position.set(43.3, 0.6, 2);
const stopLabels = tr(['SEAWATER', 'MOUNTAIN SNOW', 'GREENLAND ICE'], ['น้ำทะเล', 'หิมะบนภูเขา', 'น้ำแข็งกรีนแลนด์']).map((s, i) => { const p = makePanel(700, 150, 5); p.draw(s, (c, w, h) => { c.fillStyle = 'rgba(10,20,40,0.82)'; rrect(c, 4, 4, w - 8, h - 8, 40); c.fill(); c.fillStyle = '#ffffff'; c.font = `800 72px ${FONT}`; c.textAlign = 'center'; c.fillText(s, w / 2, 102); }); field.add(p.mesh); return p; });
stopLabels[0].mesh.position.set(-45, 7.2, 0); stopLabels[1].mesh.position.set(1.5, 8.5, 1); stopLabels[2].mesh.position.set(45, 7.8, 0);
function updateField(t, cam) {
  const a = sea.geometry.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) { const x = seaBase[i], y = seaBase[i + 1]; a[i + 2] = Math.sin(x * 0.6 + t * 1.6) * 0.18 + Math.cos(y * 0.5 + t * 1.1) * 0.14; }
  sea.geometry.attributes.position.needsUpdate = true; sea.geometry.computeVertexNormals();
  boat.position.y = Math.sin(t * 1.6) * 0.12; boat.rotation.z = Math.sin(t * 1.3) * 0.05;
  pat3a.set({ expr: t < T.he5 ? 'puzzled' : 'determined', hold: 'bottle', armR: 1.2, elbowR: 0.5, gaze: 1 }, cam);
  pat3b.set({ expr: 'determined', hold: 'jar', armR: 1.0, elbowR: 0.8, walk: t * 4 }, cam);
  pat3c.set({ expr: t > T.ancient5 + 0.8 ? 'puzzled' : 'determined', armR: 1.6, elbowR: 0.4, armL: 1.2, elbowL: 0.6, gaze: 1 }, cam);
  stopLabels.forEach((p, i) => { const s = [T.he5, T.mountain, T.ancient5][i]; const on = sstep(s - 0.2, s + 0.3, t); p.mesh.material.opacity = on; p.mesh.lookAt(cam); });
}
function camField(t) {
  const k1 = sstep(T.mountain - 0.9, T.mountain - 0.1, t), k2 = sstep(Math.max(T.ancient5 - 0.7, T.mountain + 0.45), Math.max(T.ancient5 + 0.05, T.mountain + 1.2), t); // always hold on the mountain a moment
  const seaCam = v3(-41, 4.5, 15), mtnCam = v3(2, 4.2, 15), iceCam = v3(46, 4, 14);
  const start = v3(-44, 10, 24);
  let pos = vlerp(start, seaCam, sstep(T.l5, T.he5, t)); pos = vlerp(pos, mtnCam, k1); pos = vlerp(pos, iceCam, k2);
  let tgt = vlerp(v3(-45, 2, 0), v3(-44, 2.6, 1), sstep(T.l5, T.he5, t)); tgt = vlerp(tgt, v3(2, 3.6, 0), k1); tgt = vlerp(tgt, v3(45, 2.6, 0.5), k2);
  return { pos, target: tgt, fov: 44 };
}

// ---------- SET 4: the ice core record ----------
const iceS = new THREE.Scene(); iceS.background = new THREE.Color(0x0e1a2b);
iceS.add(new THREE.HemisphereLight(0xcfe6ff, 0x1a2333, 1.2)); sunLight(iceS, 0xffffff, 1.8, v3(5, 16, 12), 20);
box(80, 0.2, 40, std(0x1a2840), 0, -0.1, 0, iceS);
const coreTex = (() => { const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#d6ecfb'; c.fillRect(0, 0, 2048, 128); const R = rng(4);
  for (let x = 0; x < 2048; x += 6 + R() * 18) { c.fillStyle = `rgba(150,190,220,${0.25 + R() * 0.4})`; c.fillRect(x, 0, 2 + R() * 3, 128); }
  for (let x = 1500; x < 2048; x += 4) { c.fillStyle = `rgba(80,80,90,${(x - 1500) / 548 * 0.55})`; c.fillRect(x, 0, 3, 128); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const iceCore = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 22, 48, 1), new THREE.MeshStandardMaterial({ map: coreTex, roughness: 0.25, transparent: true, opacity: 0.95 }));
iceCore.rotation.z = Math.PI / 2; iceCore.position.set(0, 1.1, 0); iceCore.castShadow = true; iceS.add(iceCore);
coreTex.center.set(0.5, 0.5); coreTex.rotation = Math.PI / 2;
const eraTags = [[tr('ANCIENT', 'โบราณ'), -9.5], ['1800s', 1.5], ['1940s', 5.0], ['1960s', 9.5]].map(([s, x]) => { const p = makePanel(420, 120, 2.4); p.draw(s, (c, w, h) => { c.fillStyle = '#ffffff'; c.font = `800 74px ${FONT}`; c.textAlign = 'center'; c.fillText(s, w / 2, 90); }); p.mesh.position.set(x, 0.25, 1.4); p.mesh.rotation.x = -0.9; iceS.add(p.mesh); return p; });
// lead bars: tiny for ancient ice, then a sharp rise (approximate shape of the published record; ~200x at the end)
const BAR_X = [], BAR_H = [];
for (let i = 0; i < 22; i++) { const x = -10.5 + i; BAR_X.push(x); const f = i < 16 ? 0.04 + i * 0.004 : i < 18 ? 0.12 + (i - 15) * 0.25 : 1.2 + (i - 17) * 1.75; BAR_H.push(f); }
const bars = BAR_X.map((x, i) => box(0.7, 1, 0.7, std(i > 17 ? 0xe0533a : 0x8a94a6), x, 0, -2.2, iceS));
const pat4 = makeStick(iceS, { outfit: 'parka' }); pat4.group.position.set(-6, 0, 2.6);
function updateIce(t, cam) {
  const grow = sstep(T.l6 + 0.2, T.after, t), spike = sstep(T.after, T.two + 0.4, t);
  bars.forEach((b, i) => { const h = i <= 17 ? BAR_H[i] * grow : BAR_H[i] * spike; b.scale.y = Math.max(0.02, h * 1.1); b.position.y = Math.max(0.02, h * 1.1) / 2; });
  const x = lerp(-6, 6.5, sstep(T.l6, T.two, t));
  pat4.group.position.x = x;
  pat4.set({ expr: t < T.after ? 'neutral' : 'shocked', walk: t < T.after ? t * 5 : 0, gaze: 1, armL: t > T.after ? 2.3 : 0.25, elbowL: t > T.after ? 0.7 : 0 }, cam);
}
function camIce(t) {
  const k = sstep(T.l6, T.after, t), k2 = sstep(T.after, T.two + 0.8, t);
  let pos = vlerp(v3(-8, 3.4, 13), v3(2, 3.6, 14), k); let tgt = vlerp(v3(-7, 1.6, 0), v3(2, 2, 0), k);
  pos = vlerp(pos, v3(5, 4.5, 30), k2); tgt = vlerp(tgt, v3(5, 3, -2), k2);
  return { pos, target: tgt, fov: 46 };
}

// ---------- SET 5: city traffic, the source ----------
const city = new THREE.Scene(); city.background = new THREE.Color(0xb7aa95); city.fog = new THREE.Fog(0xb7aa95, 25, 90);
city.add(new THREE.HemisphereLight(0xf0e2c8, 0x504840, 1.2)); sunLight(city, 0xffe6c0, 1.6, v3(-8, 20, 12), 30);
box(120, 0.2, 60, std(0x8f8a80), 0, -0.1, 0, city); box(120, 0.05, 8, std(0x3c3f45), 0, 0.03, 0, city);
for (let x = -60; x < 60; x += 4) box(2, 0.06, 0.25, std(0xf2f2f2), x, 0.07, 0, city);
{ const R = rng(21), mats = [0xc9b79a, 0xa9a39a, 0xd6cdb9, 0x9c8f7f].map(c => std(c));
  for (let x = -50; x < 50; x += 5.5) for (const z of [-9, -16]) { const h = 4 + R() * 12; box(4.5, h, 5, mats[Math.floor(R() * 4)], x + R(), h / 2, z, city); } }
const cars = []; { const R = rng(8); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const col = [0x3a6ea5, 0xc23b22, 0xe0b23a, 0x2e8b57, 0x6a4c93][i % 5];
  box(3.2, 0.9, 1.6, std(col, { roughness: 0.4 }), 0, 0.75, 0, g); box(1.8, 0.7, 1.4, std(col, { roughness: 0.4 }), -0.2, 1.5, 0, g);
  for (const x of [-1, 1]) for (const z of [-0.8, 0.8]) { const w = cyl(0.35, 0.35, 0.25, std(0x111111), x, 0.35, z, g); w.rotation.x = Math.PI / 2; }
  g.userData = { lane: i % 2 ? 2 : -2, off: R() * 100, sp: 5 + R() * 3, dir: i % 2 ? -1 : 1 }; city.add(g); cars.push(g); } }
const puffs = []; { for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a8580, transparent: true, opacity: 0.5, depthWrite: false })); city.add(m); puffs.push(m); } }
const specksCity = makeSpecks(city, 140, 31, [-14, 14, 0.2, 16, -6, 8], 0x4a4f58, 0.11);
const pat5 = makeStick(city, { outfit: 'coat' }); pat5.group.position.set(-1.5, 0, 5.2);
const expert = makeStick(city, { outfit: 'suit', who: 'expert' }); expert.group.position.set(1.6, 0, 5.2);
const bubble = makePanel(560, 300, 2.6); bubble.draw('b', (c, w, h) => { c.fillStyle = '#ffffff'; rrect(c, 10, 10, w - 20, h - 90, 50); c.fill(); c.beginPath(); c.moveTo(w * 0.62, h - 82); c.lineTo(w * 0.72, h - 10); c.lineTo(w * 0.78, h - 82); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1d1f24'; rrect(c, 10, 10, w - 20, h - 90, 50); c.stroke(); c.fillStyle = '#1d1f24'; c.font = `800 70px ${FONT}`; c.textAlign = 'center'; fitFont(c, tr("It's natural.", 'เป็นเรื่องธรรมชาติ'), 800, 70, w - 70); c.fillText(tr("It's natural.", 'เป็นเรื่องธรรมชาติ'), w / 2, 132); });
city.add(bubble.mesh);
const carPos = (g, t) => { const u = g.userData; return ((u.off + t * u.sp * u.dir) % 80 + 120) % 80 - 40; };
function updateCity(t, cam) {
  cars.forEach(g => { g.position.set(carPos(g, t), 0, g.userData.lane); g.rotation.y = g.userData.dir > 0 ? 0 : Math.PI; });
  puffs.forEach((p, i) => { const g = cars[i % cars.length]; const age = ((t * 0.9 + i * 0.137) % 2.2); const x0 = carPos(g, t - age) - g.userData.dir * 1.8;
    p.position.set(x0, 0.5 + age * age * 1.8, g.userData.lane + Math.sin(i) * 0.4); p.scale.setScalar(0.6 + age * 1.3); p.material.opacity = 0.45 * (1 - age / 2.2); });
  specksCity.update(t, sstep(T.l7 - 0.2, T.l7 + 0.6, t), 1);
  pat5.set({ expr: t < T.an7 ? 'neutral' : t < T.patt7 ? 'frustrated' : 'determined', hold: t > T.patt7 - 0.2 ? 'clipboard' : null, armR: t > T.patt7 - 0.2 ? 0.9 : 0.3, elbowR: 1.0, gaze: t > T.an7 ? 1 : 0 }, cam);
  const eOn = sstep(T.an7 - 0.3, T.an7 + 0.2, t);
  expert.group.visible = eOn > 0.01; expert.set({ expr: 'smug', talk: talk(t, T.an7 + 0.3, T.patt7 - 0.3), gaze: -1, armR: 0.9, elbowR: 1.2 }, cam);
  bubble.mesh.visible = t > T.an7 + 0.2 && t < T.patt7 + 0.6; bubble.mesh.position.set(1.0, 5.4, 5.4); bubble.mesh.lookAt(cam);
}
function camCity(t) {
  const k = sstep(T.l7, T.mostly + 0.5, t), k2 = sstep(T.an7 - 0.5, T.an7 + 0.4, t);
  let pos = vlerp(v3(0, 14, 30), v3(-1, 6, 22), k), tgt = vlerp(v3(0, 9, 0), v3(-1.2, 2.6, 4), k);
  pos = vlerp(pos, v3(0.3, 3.6, 18.5), k2); tgt = vlerp(tgt, v3(0.3, 2.8, 5), k2);
  return { pos, target: tgt, fov: 44 };
}

// ---------- SET 6: the phase-out ----------
const phase = new THREE.Scene(); phase.background = new THREE.Color(0x1a2233);
phase.add(new THREE.HemisphereLight(0xdde8ff, 0x22283a, 1.2)); sunLight(phase, 0xffffff, 1.8, v3(6, 16, 10), 16);
box(60, 0.2, 40, std(0x2a3348), 0, -0.1, 0, phase);
const pump = new THREE.Group(); pump.position.set(-2.3, 0, 0); phase.add(pump);
box(1.8, 4, 1.2, std(0xd8d8d8, { roughness: 0.4 }), 0, 2, 0, pump); box(2.0, 0.5, 1.4, std(0xc23b22), 0, 4.2, 0, pump);
const pumpLabel = makePanel(400, 180, 1.6, { depthWrite: true }); pumpLabel.mesh.position.set(0, 2.9, 0.61); pump.add(pumpLabel.mesh);
const bar1 = box(1.3, 1, 1.3, std(0x8a94a6), 0.6, 0.5, 0, phase), bar2 = box(1.3, 1, 1.3, std(0x3dbb6a), 2.5, 0.5, 0, phase);
const barTags = [['1976–80', 0.6], ['1988–91', 2.5]].map(([s, x]) => { const p = makePanel(360, 110, 1.7, { depthWrite: true }); p.draw(s, (c, w, h) => { c.fillStyle = '#ffffff'; c.font = `700 62px ${FONT}`; c.textAlign = 'center'; c.fillText(s, w / 2, 80); }); p.mesh.position.set(x, 0.3, 1.2); p.mesh.rotation.x = -0.6; phase.add(p.mesh); return p; });
const valTags = [0, 1].map(() => { const p = makePanel(300, 120, 1.7); phase.add(p.mesh); return p; });
function updatePhase(t, cam) {
  const off = sstep(T.l8 + 0.6, T.l8 + 1.4, t);
  pumpLabel.draw(off > 0.5 ? 'x' : 'l', (c, w, h) => { c.fillStyle = '#fff8e8'; rrect(c, 6, 6, w - 12, h - 12, 16); c.fill(); c.fillStyle = '#1d1f24'; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; fitFont(c, tr('LEADED', 'ผสมตะกั่ว'), 900, 70, w - 40); c.fillText(tr('LEADED', 'ผสมตะกั่ว'), w / 2, 118);
    if (off > 0.5) { c.strokeStyle = '#e03030'; c.lineWidth = 16; c.beginPath(); c.moveTo(30, 40); c.lineTo(w - 30, h - 40); c.moveTo(w - 30, 40); c.lineTo(30, h - 40); c.stroke(); } });
  const h1 = 12.8 * 0.42, h2 = lerp(12.8, 2.8, sstep(T.and8, T.and8 + 1.6, t)) * 0.42;
  bar1.scale.y = h1; bar1.position.y = h1 / 2; bar2.scale.y = h2; bar2.position.y = h2 / 2;
  [[0.6, h1, '12.8'], [2.5, h2, h2 < 1.4 ? '2.8' : (h2 / 0.42).toFixed(1)]].forEach(([x, h, s], i) => { valTags[i].draw(s, (c, w, hh) => { c.fillStyle = '#ffffff'; c.font = `800 70px ${FONT}`; c.textAlign = 'center'; c.fillText(s, w / 2, 70); c.font = `600 34px ${FONT}`; c.fillText('μg/dL', w / 2, 112); });
    valTags[i].mesh.position.set(x, h + 0.8, 0.3); valTags[i].mesh.lookAt(cam); });
}
function camPhase(t) { const k = sstep(T.l8, T.and8 + 1.5, t); return { pos: vlerp(v3(-0.6, 4.0, 17), v3(0.1, 4.4, 19), k), target: vlerp(v3(-0.6, 2.4, 0), v3(0.1, 2.6, 0), k), fov: 46 }; }

// ---------- SET 7: open sky ----------
const sky = new THREE.Scene(); sky.background = new THREE.Color(0x5fa8ec); sky.fog = new THREE.Fog(0xa8d2f5, 40, 160);
sky.add(new THREE.HemisphereLight(0xeaf5ff, 0x4b7a3a, 1.4)); sunLight(sky, 0xfff2d8, 2.2, v3(10, 25, 15), 30);
box(200, 0.2, 200, std(0x6cae4f), 0, -0.1, 0, sky);
{ const R = rng(17); for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 80, z = -8 - R() * 50; const s = 1 + R() * 1.6; cyl(0.25 * s, 0.3 * s, 2 * s, std(0x6b4a2b), x, s, z, sky, 8); const top = new THREE.Mesh(new THREE.ConeGeometry(1.6 * s, 3.6 * s, 10), std(0x2f7d3a, { flatShading: true })); top.position.set(x, 2 * s + 1.6 * s, z); top.castShadow = true; sky.add(top); } }
const clouds = []; { const R = rng(23); for (let i = 0; i < 10; i++) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(2 + R() * 2, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); m.position.set(k * 2.4 - 5, R() * 1.2, R() * 1.5); g.add(m); } g.position.set((R() - 0.5) * 120, 30 + R() * 20, -40 - R() * 40); sky.add(g); clouds.push(g); } }
const pat7 = makeStick(sky, { outfit: 'coat' }); pat7.group.position.set(0, 0, 4);
const earthBall = new THREE.Mesh(new THREE.SphereGeometry(3.2, 48, 32), globe.material); earthBall.position.set(0, 26, -14); sky.add(earthBall);
function updateSky(t, cam) {
  clouds.forEach((g, i) => { g.position.x += 0; g.position.x = ((g.position.x + 60 + t * 0.6) % 120 + 120) % 120 - 60; });
  pat7.set({ expr: 'happy', gaze: 0, armL: 0.5, armR: 0.5 }, cam);
  earthBall.rotation.y = t * 0.3; earthBall.visible = t > T.one9 - 0.6;
  earthBall.scale.setScalar(sstep(T.one9 - 0.6, T.one9 + 0.4, t));
}
function camSky(t) { const k = sstep(T.partly - 0.3, END - 1.5, t); return { pos: vlerp(v3(0, 2.6, 13), v3(0, 6, 15), k), target: vlerp(v3(0, 2.6, 2), v3(0, 22, -12), k), fov: 46 }; }

// ---------- dispatch ----------
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 400);
const SCENES = { dirty: [dirty, updateDirty, camDirty], clean: [clean, updateClean, camClean], field: [field, updateField, camField], ice: [iceS, updateIce, camIce], city: [city, updateCity, camCity], phase: [phase, updatePhase, camPhase], sky: [sky, updateSky, camSky] };

// ---------- 2D overlay ----------
function fitFont(c, txt, wt, size, maxW) { c.font = `${wt} ${size}px ${FONT}`; const m = c.measureText(txt).width; if (m > maxW) c.font = `${wt} ${Math.floor(size * maxW / m)}px ${FONT}`; }
function card(c, { y, title, big, color, alpha, small }) {
  if (alpha <= 0.01) return; c.save(); c.globalAlpha = alpha;
  const w = 900, x = (W - w) / 2, h = small ? 270 : 230;
  c.fillStyle = 'rgba(8,12,26,0.82)'; rrect(c, x, y, w, h, 34); c.fill(); c.strokeStyle = color; c.lineWidth = 6; c.stroke();
  c.textAlign = 'center'; c.fillStyle = color; fitFont(c, title, 800, 44, w - 70); c.fillText(title, W / 2, y + 70);
  c.fillStyle = '#ffffff'; fitFont(c, big, 900, 78, w - 70); c.fillText(big, W / 2, y + 160);
  if (small) { c.fillStyle = '#c8d2ea'; fitFont(c, small, 600, 38, w - 70); c.fillText(small, W / 2, y + 225); }
  c.restore();
}
const win = (t, a, b, f = 0.25) => sstep(a, a + f, t) * (1 - sstep(b - f, b, t));
function overlays(c, t) {
  const Y = 210;
  card(c, { y: Y, title: tr('EARLY 1950s', 'ต้นทศวรรษ 1950'), big: tr('Clair Patterson, geochemist', 'แคลร์ แพตเตอร์สัน นักธรณีเคมี'), color: '#ffcf6a', alpha: win(t, T.l2, T.but2 - 0.1) });
  card(c, { y: Y, title: tr('EVERY SAMPLE', 'ทุกตัวอย่าง'), big: tr('too much lead', 'ตะกั่วมากเกินไป'), color: '#ff6a5a', alpha: win(t, T.but2, T.l3 - 0.15) });
  card(c, { y: Y, title: tr('ONE OF THE FIRST ULTRA-CLEAN LABS', 'ห้องแล็บสะอาดพิเศษยุคแรก ๆ'), big: tr('not a speck of dust', 'ไม่มีฝุ่นแม้แต่เม็ดเดียว'), color: '#7fd0ff', alpha: win(t, T.scrubbed, T.l4 - 0.1) });
  card(c, { y: Y, title: tr('AGE OF THE EARTH', 'อายุของโลก'), big: tr('≈ 4.55 billion years', '≈ 4,550 ล้านปี'), color: '#3dff7a', alpha: win(t, T.about4 + 0.1, T.except - 0.1), small: tr('published 1956', 'ตีพิมพ์ปี 1956') });
  card(c, { y: Y, title: tr('BUT WHERE IS ALL THAT LEAD', 'แต่ตะกั่วทั้งหมดนั้น'), big: tr('coming from?', 'มาจากไหน?'), color: '#ffcf6a', alpha: win(t, T.l5, T.he5 - 0.1) });
  card(c, { y: Y, title: tr('GREENLAND ICE: LEAD AFTER THE 1940s', 'น้ำแข็งกรีนแลนด์: ตะกั่วหลังทศวรรษ 1940'), big: tr('≈ 200× ancient levels', '≈ 200 เท่าของสมัยโบราณ'), color: '#ff6a5a', alpha: win(t, T.two - 0.1, T.l7 - 0.1), small: 'Murozumi, Chow & Patterson, 1969' });
  card(c, { y: Y, title: tr('FALLING FROM THE SKY', 'ตกลงมาจากท้องฟ้า'), big: tr('mostly leaded gasoline', 'ส่วนใหญ่จากน้ำมันผสมตะกั่ว'), color: '#ffb52e', alpha: win(t, T.mostly, T.an7 - 0.1) });
  card(c, { y: Y, title: tr('AVERAGE BLOOD LEAD, UNITED STATES', 'ตะกั่วในเลือดเฉลี่ย สหรัฐอเมริกา'), big: tr('down 78%', 'ลดลง 78%'), color: '#3dff7a', alpha: win(t, T.and8 + 0.3, T.l9 - 0.1), small: '1976–80 → 1988–91 (NHANES)' });
  for (const s of SHOTS) { const d = t - s.s; if (s.s > 0 && d >= 0 && d < 0.18) { c.save(); c.globalAlpha = 0.35 * (1 - d / 0.18); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.restore(); } }
  const le = WORDS[WORDS.length - 1].e, e = sstep(le + 0.3, le + 0.9, t);
  if (e > 0) { c.save(); c.globalAlpha = e * 0.72; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalAlpha = e; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `900 84px ${FONT}`; tr(["The Man Who Couldn't", 'Get the Lead Out', 'of His Lab'], ['ชายผู้ไล่ตะกั่ว', 'ออกจากแล็บ', 'ไม่ได้']).forEach((s, i) => c.fillText(s, W / 2, 820 + i * 105)); c.restore(); }
}
function captions(c, t) {
  const lastE = WORDS[WORDS.length - 1].e; if (t > lastE + 0.3) return;
  let chunk = null;
  for (let i = 0; i < CAPS.length; i++) { const s = CAPS[i][0].s - 0.08, e = i + 1 < CAPS.length ? CAPS[i + 1][0].s - 0.08 : lastE + 0.3; if (t >= s && t < e) { chunk = CAPS[i]; break; } }
  if (!chunk) return;
  c.save(); c.font = `800 66px ${FONT}`; c.textAlign = 'left'; c.lineJoin = 'round';
  const words = chunk.map(w => w.w); const maxW = 820; const lines = [[]]; let lw = 0; const sp = c.measureText(' ').width, gap = i => TH ? (chunk[i].last && i < chunk.length - 1 ? sp : 0) : sp;
  words.forEach((w, i) => { const ww = c.measureText(w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += ww + gap(i); });
  lines.forEach((L, li) => { const tw = L.reduce((a, i, k) => a + c.measureText(words[i]).width + (k < L.length - 1 ? gap(i) : 0), 0); let x = (W - tw) / 2; const y = 1330 + li * (TH ? 96 : 84);
    for (const i of L) { const active = t >= chunk[i].s - 0.03 && t <= chunk[i].e + 0.05; c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,0.9)'; c.strokeText(words[i], x, y); c.fillStyle = active ? '#ffd24a' : '#ffffff'; c.fillText(words[i], x, y); x += c.measureText(words[i]).width + gap(i); } });
  c.restore();
}

window.renderAt = function (t) {
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const [scene, update, camf] = SCENES[shot.name];
  const cm = camf(t);
  camera.position.copy(cm.pos); camera.fov = cm.fov; camera.updateProjectionMatrix(); camera.lookAt(cm.target);
  update(t, cm.pos);
  scene.updateMatrixWorld(true);
  renderer.render(scene, camera);
  octx.drawImage(glCanvas, 0, 0); overlays(octx, t); captions(octx, t);
  return shot.name;
};
window.frameJPEG = function (t, q = 0.93) { window.renderAt(t); return out.toDataURL('image/jpeg', q); };
window.ready = (async () => {
  WORDS = await (await fetch(TH ? '/audio/th/words_final_th.json' : '/audio/words_final.json')).json();
  buildTimeline();
  await document.fonts.load(`800 66px Inter`); if (TH) await document.fonts.load(`800 66px "Noto Sans Thai"`, 'ก'); await document.fonts.load(`700 80px "JetBrains Mono"`);
  return { END, T, shots: SHOTS.map(s => [s.name, +s.s.toFixed(3), +s.e.toFixed(3)]) };
})();
