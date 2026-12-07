// Night soi (Thai alley) badminton court environment + FX
import * as THREE from 'three';
import { toon, idMat, tag, V3, toonGrad, mergeGeometries, ell } from '../../core/body.js';
import { canvasTex, tube } from '../../core/parts.js';
import { makeFx } from '../../core/fx.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tm = (tex, o = {}) => new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad(), ...o });
function noise(c, w, h, n, col, r0 = 1, r1 = 3, seed = 1) { for (let i = 0; i < n; i++) { c.fillStyle = col(i); const r = r0 + rnd(i + seed) * (r1 - r0); c.beginPath(); c.arc(rnd(i * 3.1 + seed) * w, rnd(i * 7.7 + seed) * h, r, 0, 7); c.fill(); } }

export function makeSet(scene) {
  const E = { fx: {} };
  const box = (w, h, d, mat, x, y, z, id = null, sh = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; if (id) m.userData.idMat = id; scene.add(m); return m; };
  // ---------- sky ----------
  const skyTex = canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#050a1f'); g.addColorStop(.45, '#0c1a45'); g.addColorStop(.5, '#16306a'); g.addColorStop(.56, '#1a2c55'); g.addColorStop(1, '#0a1026'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const y = rnd(i * 5.3) * h * .5; c.fillStyle = `rgba(${200 + rnd(i) * 55},${215 + rnd(i * 2) * 40},255,${.25 + rnd(i * 9) * .75})`; const r = rnd(i * 4.2) < .06 ? 1.8 : .5 + rnd(i * 1.7) * .7; c.beginPath(); c.arc(rnd(i * 2.9) * w, y, r, 0, 7); c.fill(); }
    // cloud bands
    for (let i = 0; i < 90; i++) { const x = rnd(i * 6.1) * w, y = h * (.22 + rnd(i * 3.3) * .27), rw = 40 + rnd(i * 8.8) * 120; const gr = c.createRadialGradient(x, y, 0, x, y, rw); gr.addColorStop(0, 'rgba(40,62,120,.22)'); gr.addColorStop(1, 'rgba(40,62,120,0)'); c.fillStyle = gr; c.save(); c.translate(x, y); c.scale(1, .28); c.translate(-x, -y); c.fillRect(x - rw, y - rw, rw * 2, rw * 2); c.restore(); }
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })); sky.userData.noId = true; scene.add(sky); E.sky = sky;
  const moonTex = canvasTex(256, 256, (c, w) => {
    const g = c.createRadialGradient(118, 112, 10, 128, 128, 126); g.addColorStop(0, '#ffffff'); g.addColorStop(.8, '#e9eefc'); g.addColorStop(1, '#c9d6f5'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
    for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(150,165,205,${.18 + rnd(i) * .25})`; c.beginPath(); c.ellipse(40 + rnd(i * 3) * 176, 40 + rnd(i * 5) * 176, 8 + rnd(i * 7) * 26, 6 + rnd(i * 9) * 20, rnd(i) * 3, 0, 7); c.fill(); }
  });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false, color: new THREE.Color(1.5, 1.5, 1.6) })); moon.userData.noId = true; moon.renderOrder = -5; scene.add(moon);
  const glowTex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(170,200,255,.55)'); g.addColorStop(.35, 'rgba(120,160,255,.16)'); g.addColorStop(1, 'rgba(100,140,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); glow.userData.noId = true; glow.renderOrder = -6; scene.add(glow);
  E.moon = moon; E.glow = glow;
  E.setMoon = (pos, size, cam) => { moon.position.copy(pos); moon.scale.setScalar(size); glow.position.copy(pos); glow.scale.setScalar(size * 7); moon.quaternion.copy(cam.quaternion); glow.quaternion.copy(cam.quaternion); };
  E.moonHome = V3(-55, 150, -230); E.moonSize = 17;
  scene.fog = new THREE.FogExp2(0x0b1638, .011);

  // ---------- lights ----------
  const moonL = new THREE.DirectionalLight(0xa9c6ff, 2.5); moonL.position.set(-7, 16, -12); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048);
  const sc = moonL.shadow.camera; sc.left = -11; sc.right = 11; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 60; moonL.shadow.bias = -.002; moonL.shadow.normalBias = .03;
  scene.add(moonL, moonL.target); E.moonL = moonL;
  const hemi = new THREE.HemisphereLight(0x5f7fd8, 0x1d1b2e, 1.55); scene.add(hemi); E.hemi = hemi;
  const lamp = new THREE.PointLight(0xffa858, 95, 22, 1.7); lamp.position.set(-3.6, 4.7, -.6); scene.add(lamp); E.lamp = lamp;
  const fill = new THREE.DirectionalLight(0x7f9cf0, .75); fill.position.set(6, 5, 12); scene.add(fill); E.fill = fill; // soft front fill so faces read

  // ---------- ground ----------
  const groundTex = canvasTex(2048, 2048, (c, w, h) => {
    c.fillStyle = '#4b5166'; c.fillRect(0, 0, w, h);
    noise(c, w, h, 9000, i => `rgba(${rnd(i) < .5 ? '20,24,40' : '120,128,150'},${.05 + rnd(i * 3) * .1})`, 1, 5);
    for (let i = 0; i < 26; i++) { const x = rnd(i * 4.4) * w, y = rnd(i * 9.1) * h, r = 60 + rnd(i) * 180; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(25,30,50,.28)'); g.addColorStop(1, 'rgba(25,30,50,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    // cracks
    c.strokeStyle = 'rgba(18,20,34,.32)'; c.lineWidth = 2;
    for (let i = 0; i < 16; i++) { let x = rnd(i * 2.2) * w, y = rnd(i * 6.6) * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd(i * 31 + k) - .5) * 70; y += (rnd(i * 17 + k) - .5) * 70; c.lineTo(x, y); } c.stroke(); }
    // court lines: texture spans 24m => 85.33 px/m ; court 5.6 x 11
    const s = w / 24, cx = w / 2, cy = h / 2; c.strokeStyle = 'rgba(232,230,214,.82)'; c.lineWidth = 7; c.setLineDash([]);
    const R = (x0, z0, x1, z1) => { c.beginPath(); c.moveTo(cx + x0 * s, cy + z0 * s); c.lineTo(cx + x1 * s, cy + z1 * s); c.stroke(); };
    R(-2.8, -5.5, 2.8, -5.5); R(-2.8, 5.5, 2.8, 5.5); R(-2.8, -5.5, -2.8, 5.5); R(2.8, -5.5, 2.8, 5.5); R(-2.8, -1.7, 2.8, -1.7); R(-2.8, 1.7, 2.8, 1.7); R(0, -5.5, 0, -1.7); R(0, 1.7, 0, 5.5); R(-2.8, -4.8, 2.8, -4.8); R(-2.8, 4.8, 2.8, 4.8);
    c.globalCompositeOperation = 'destination-out'; noise(c, w, h, 2600, () => 'rgba(0,0,0,.5)', 2, 7, 9); c.globalCompositeOperation = 'source-over';
    c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#4b5166'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
    // manhole + oil stain + yellow kerb marks
    c.fillStyle = 'rgba(30,32,44,.9)'; c.beginPath(); c.arc(cx + 4.4 * s, cy + 2.2 * s, 34, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,96,116,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(cx + 4.4 * s, cy + 2.2 * s, 28, 0, 7); c.stroke();
  });
  groundTex.wrapS = groundTex.wrapT = THREE.ClampToEdgeWrapping;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), tm(groundTex)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const g2 = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon('#3d4358')); g2.rotation.x = -Math.PI / 2; g2.position.y = -.02; g2.receiveShadow = true; scene.add(g2);
  E.ground = ground;

  // ---------- net ----------
  const netI = idMat(); const poleM = toon('#8e7a56'), canM = toon('#b3472e'), cem = toon('#8b8e98');
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, 1.75, 10), poleM); p.position.set(s * 3.05, .875, 0); tag(p, netI); scene.add(p);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .3, 14), canM); can.position.set(s * 3.05, .15, 0); tag(can, netI); scene.add(can);
    const ce = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .02, 14), cem); ce.position.set(s * 3.05, .305, 0); scene.add(ce);
  }
  const netTex = canvasTex(1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(30,34,48,1)'; c.lineWidth = 2.2; for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#eceadf'; c.fillRect(0, 0, w, 13); });
  const netGeo = new THREE.PlaneGeometry(6.1, .78, 24, 1); { const p = netGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 3.05; p.setY(i, p.getY(i) - .06 * (1 - x * x)); } }
  const net = new THREE.Mesh(netGeo, new THREE.MeshToonMaterial({ map: netTex, gradientMap: toonGrad(), transparent: true, alphaTest: .35, side: THREE.DoubleSide })); net.position.set(0, 1.3, 0); net.userData.noId = true; net.castShadow = false; scene.add(net); E.net = net;

  // ---------- shophouses (behind Lung, z=-10) ----------
  const signs = [['ร้านป้าศรี', '#d9412f', '#fff3d8'], ['ซัก อบ รีด', '#1f6fbf', '#ffffff'], ['ข้าวมันไก่', '#f0b63a', '#3a1d10'], ['อะไหล่ยนต์', '#2f8f5b', '#f4f4e6']];
  const wallCols = ['#7c8296', '#8a7f86', '#6f8088', '#857f72'];
  for (let i = 0; i < 5; i++) {
    const lit = [i % 2 === 0, i === 1 || i === 3];
    const tex = canvasTex(512, 1024, (c, w, h) => {
      c.fillStyle = wallCols[i % 4]; c.fillRect(0, 0, w, h);
      noise(c, w, h, 900, k => `rgba(30,30,50,${.04 + rnd(k) * .08})`, 3, 14, i * 50);
      for (let k = 0; k < 7; k++) { c.fillStyle = 'rgba(30,34,52,.16)'; c.fillRect(rnd(k + i * 9) * w, 0, 6 + rnd(k) * 16, h * (.2 + rnd(k * 3 + i) * .5)); }
      // floors (3 floors: ground shutter + 2 upper)
      c.fillStyle = '#3f4558'; c.fillRect(0, 380, w, 12); c.fillRect(0, 716, w, 14);
      for (let f = 0; f < 2; f++) { const y0 = 70 + f * 330; for (let k = 0; k < 2; k++) { const x0 = 50 + k * 230; const on = lit[f] && k === (i + f) % 2; c.fillStyle = on ? (i % 3 ? '#ffd98a' : '#9fd8ff') : '#1c2238'; c.fillRect(x0, y0, 180, 210); if (on) { c.fillStyle = 'rgba(60,40,30,.55)'; c.fillRect(x0 + 20, y0 + 90, 60, 120); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x0, y0, 180, 40); } c.strokeStyle = '#2a2f44'; c.lineWidth = 9; c.strokeRect(x0, y0, 180, 210); c.beginPath(); c.moveTo(x0 + 90, y0); c.lineTo(x0 + 90, y0 + 210); c.moveTo(x0, y0 + 80); c.lineTo(x0 + 180, y0 + 80); c.stroke(); c.fillStyle = '#4a5066'; for (let b = 0; b < 9; b++) c.fillRect(x0 - 12 + b * 26, y0 + 228, 8, 60); c.fillRect(x0 - 16, y0 + 222, 214, 9); c.fillRect(x0 - 16, y0 + 286, 214, 9); } }
      // ground floor: shutter or open shop
      if (i === 2) { c.fillStyle = '#f4c877'; c.fillRect(40, 760, 432, 264); c.fillStyle = '#b8823f'; for (let s = 0; s < 3; s++) c.fillRect(40, 800 + s * 70, 432, 10); for (let k = 0; k < 30; k++) { c.fillStyle = ['#d8412f', '#2f7fd0', '#f1e9d0', '#3aa35f', '#e88a2a'][k % 5]; c.fillRect(52 + (k % 10) * 42, 770 + Math.floor(k / 10) * 70, 30, 30); } c.fillStyle = 'rgba(40,20,10,.5)'; c.fillRect(40, 960, 432, 64); }
      else { c.fillStyle = '#596078'; c.fillRect(40, 760, 432, 264); c.strokeStyle = 'rgba(25,28,44,.55)'; c.lineWidth = 3; for (let y = 764; y < 1024; y += 13) { c.beginPath(); c.moveTo(40, y); c.lineTo(472, y); c.stroke(); } c.fillStyle = '#2d3246'; c.fillRect(246, 760, 8, 264); }
      c.strokeStyle = '#2a2f44'; c.lineWidth = 10; c.strokeRect(40, 760, 432, 270);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 10), tm(tex)); m.position.set(-10 + i * 5, 5, -10.5); m.receiveShadow = true; scene.add(m);
    // sign box + awning + AC
    const [txt, bgc, fg] = signs[i % 4];
    const st = canvasTex(512, 128, (c, w, h) => { c.fillStyle = bgc; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.font = 'bold 76px Loma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); });
    const sb = new THREE.Mesh(new THREE.BoxGeometry(3.6, .8, .18), [toon(bgc), toon(bgc), toon(bgc), toon(bgc), new THREE.MeshBasicMaterial({ map: st, color: i === 2 ? 0xffffff : 0x9aa3c0 }), toon(bgc)]); sb.position.set(-10 + i * 5, 3.15, -10.3); scene.add(sb);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(4.6, .08, 1.5), toon(['#3f6fa0', '#a04a3f', '#4f8f6a', '#8a8f9f'][i % 4])); aw.position.set(-10 + i * 5, 2.62, -9.75); aw.rotation.x = .22; aw.castShadow = true; scene.add(aw);
    box(.8, .5, .4, toon('#c9ccd4'), -8.6 + i * 5, 5.2, -10.2); box(.06, 2.2, .06, toon('#3a3f52'), -8.9 + i * 5, 6.4, -10.3);
  }
  // shop glow light
  const shopL = new THREE.PointLight(0xffc070, 30, 12, 1.8); shopL.position.set(0, 1.6, -9.2); scene.add(shopL);
  // roof line + water tanks
  box(26, .3, 1.2, toon('#4a4f63'), 0, 10.1, -10.6); for (const x of [-7, 2.5, 8]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.4, 14), toon('#7d8496')); t.position.set(x, 11, -11.2); scene.add(t); }
  // far silhouettes
  for (let i = 0; i < 14; i++) { const h = 8 + rnd(i * 3) * 22, w = 5 + rnd(i * 5) * 7; const b = box(w, h, 5, new THREE.MeshBasicMaterial({ color: new THREE.Color(.03, .055, .14) }), -60 + i * 9 + rnd(i) * 4, h / 2, -40 - rnd(i * 7) * 30, null, false); b.userData.noId = false; }
  for (let i = 0; i < 12; i++) { const h = 7 + rnd(i * 13) * 16, w = 5 + rnd(i * 15) * 7; box(w, h, 5, new THREE.MeshBasicMaterial({ color: new THREE.Color(.03, .055, .14) }), -55 + i * 10, h / 2, 42 + rnd(i * 17) * 25, null, false); }

  // ---------- city blocks (seen from the sky shots) ----------
  { const N = 420, geo = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGrad() }), N), d = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
    const lights = []; 
    for (let i = 0; i < 2600 && n < N; i++) { const gx = Math.floor(rnd(i * 1.7) * 30) - 15, gz = Math.floor(rnd(i * 2.9) * 30) - 15; const x = gx * 13 + (rnd(i * 4.3) - .5) * 4, z = gz * 13 + (rnd(i * 6.1) - .5) * 4; if (Math.abs(x) < 17 && z > -16 && z < 16) continue; if (z < -14 && z > -30 && Math.abs(x) < 30) continue; const w = 6 + rnd(i * 3.3) * 5, dp = 6 + rnd(i * 5.5) * 5, h = 4 + rnd(i * 7.7) * 6; d.position.set(x, h / 2, z); d.scale.set(w, h, dp); d.rotation.y = (rnd(i * 9.1) - .5) * .12; d.updateMatrix(); im.setMatrixAt(n, d.matrix); col.setHSL(.62 + rnd(i * 2.2) * .06, .22, .2 + rnd(i * 8.3) * .12); im.setColorAt(n, col); n++; if (rnd(i * 12.7) < .5) lights.push([x + (rnd(i) - .5) * (w + 2), z + dp / 2 + 1.2, rnd(i * 3.9)]); }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.receiveShadow = false; scene.add(im); E.city = im;
    const lt = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,230,170,1)'); g.addColorStop(.3, 'rgba(255,180,90,.5)'); g.addColorStop(1, 'rgba(255,160,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    const lm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: lt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), lights.length);
    lights.forEach((l, k) => { d.position.set(l[0], .15, l[1]); d.rotation.set(0, 0, 0); const s = 5 + l[2] * 5; d.scale.set(s, 1, s); d.updateMatrix(); lm.setMatrixAt(k, d.matrix); col.set(l[2] < .7 ? 0xffb060 : 0x9fd0ff); lm.setColorAt(k, col); }); lm.userData.noId = true; scene.add(lm); E.cityLights = lm; }

  // ---------- side walls ----------
  const wallTex = (seed, posters) => canvasTex(1024, 256, (c, w, h) => {
    c.fillStyle = '#6d7389'; c.fillRect(0, 0, w, h); noise(c, w, h, 1600, k => `rgba(25,28,48,${.05 + rnd(k + seed) * .1})`, 2, 12, seed);
    for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(28,32,52,.22)'; c.fillRect(rnd(k * 2 + seed) * w, 0, 5 + rnd(k) * 20, h * (.3 + rnd(k * 5 + seed) * .7)); }
    c.fillStyle = '#565c72'; c.fillRect(0, 0, w, 14); c.fillStyle = 'rgba(40,60,50,.35)'; c.fillRect(0, h - 26, w, 26);
    for (const [x, col] of posters) { c.save(); c.translate(x, 110); c.rotate((rnd(x) - .5) * .12); c.fillStyle = col; c.fillRect(-42, -56, 84, 112); c.fillStyle = 'rgba(20,20,30,.7)'; for (let l = 0; l < 4; l++) c.fillRect(-30, -40 + l * 22, 60 - l * 8, 9); c.restore(); }
  });
  const wl = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.3, 24), tm(wallTex(3, [[200, '#e8d9b0'], [520, '#d86a5a'], [610, '#e8e2d0'], [860, '#7fb0d8']]))); wl.position.set(-7.2, 1.15, 0); wl.castShadow = true; wl.receiveShadow = true; scene.add(wl);
  const wr = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.0, 24), tm(wallTex(8, [[300, '#e8e2d0'], [700, '#e3b84a']]))); wr.position.set(7.2, 1.0, 0); wr.castShadow = true; wr.receiveShadow = true; scene.add(wr);
  // corrugated roof house behind right wall, trees behind walls
  const leafM = [toon('#1f4a3c'), toon('#285a44'), toon('#1a3c36')], trunkM = toon('#3d3340');
  const tree = (x, z, s = 1) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.16 * s, .3 * s, 3.4 * s, 8), trunkM); t.position.set(x, 1.4 * s, z); t.castShadow = true; scene.add(t); const fl = new THREE.Mesh(new THREE.ConeGeometry(.5 * s, .5 * s, 8), trunkM); fl.position.set(x, .12, z); scene.add(fl); for (let k = 0; k < 7; k++) { const r = (1 + rnd(k + x) * .8) * s; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafM[k % 3]); b.position.set(x + (rnd(k * 3 + x) - .5) * 2.4 * s, 3.4 * s + rnd(k * 5 + z) * 1.6 * s, z + (rnd(k * 7 + z) - .5) * 2.4 * s); b.castShadow = true; scene.add(b); } };
  tree(-9.2, 3.5, 1.25); tree(-9.6, -4.5, 1.05); tree(9.4, 5, 1.3); tree(9.8, -2.5, 1); tree(-4.5, 12.5, 1.4); tree(5.5, 13, 1.2); tree(0.5, 14.5, 1.5);
  // back wall behind Ton (z=+10) with gate
  const bw = new THREE.Mesh(new THREE.BoxGeometry(24, 2.4, .25), tm(wallTex(15, [[150, '#d8d0b8'], [420, '#d86a5a'], [900, '#8ac0a0']]))); bw.position.set(0, 1.2, 10.2); bw.castShadow = true; scene.add(bw);
  // house right side with lit window
  const hs = box(6, 5.5, 8, toon('#727a90'), 11, 2.75, -3); const hw = box(.05, 1.3, 1.6, new THREE.MeshBasicMaterial({ color: 0xffd58a }), 7.98, 3.4, -3, null, false); hw.userData.noId = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7, .2, 9), toon('#4b5368')); roof.position.set(11, 5.6, -3); roof.rotation.z = -.12; scene.add(roof);
  box(6, 4.6, 7, toon('#6b6f84'), -11, 2.3, 5); const roof2 = new THREE.Mesh(new THREE.BoxGeometry(7, .2, 8), toon('#5a4a48')); roof2.position.set(-11, 4.7, 5); roof2.rotation.z = .12; scene.add(roof2);
  const hw2 = box(.05, 1.1, 1.4, new THREE.MeshBasicMaterial({ color: 0x9fd0ff }), -7.98, 3.2, 5.5, null, false); hw2.userData.noId = true;

  // ---------- poles, lamp, wires ----------
  const conc = toon('#8d92a2'), dark = toon('#22242e'), pI = idMat();
  const pole = (x, z, h = 8) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.11, .15, h, 10), conc); p.position.set(x, h / 2, z); tag(p, pI); scene.add(p); const a = box(1.8, .1, .1, conc, x, h - .6, z, pI); box(1.3, .1, .1, conc, x, h - 1.3, z, pI); const tr = box(.5, .7, .45, toon('#5f6678'), x + .32, h - 2.2, z, pI); return p; };
  pole(-5.6, -6.5); pole(5.8, 6.8, 8.4); pole(-6.2, 8.5, 7.6);
  const wire = (a, b, sag, r = .012) => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 4), new THREE.MeshBasicMaterial({ color: 0x060810 })); m.userData.noId = true; scene.add(m); };
  for (let k = 0; k < 4; k++) { wire(V3(-5.6 + (k - 1.5) * .4, 7.4 - (k % 2) * .7, -6.5), V3(5.8 + (k - 1.5) * .4, 7.8 - (k % 2) * .7, 6.8), .7 + k * .22); wire(V3(-5.6 + (k - 1.5) * .4, 7.4 - (k % 2) * .7, -6.5), V3(-30, 7 - k * .2, -9), .9 + k * .2); wire(V3(5.8 + (k - 1.5) * .4, 7.8 - (k % 2) * .7, 6.8), V3(-6.2, 7 - (k % 2) * .6, 8.5), .5 + k * .15); }
  wire(V3(-5.6, 6, -6.5), V3(-2.5, 6.4, -10.4), .5, .02); wire(V3(-5.6, 6.2, -6.5), V3(3, 7.2, -10.4), .8, .016);
  // street lamp (on its own pole near net, left)
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 5.2, 10), toon('#5d6478')); lp.position.set(-4.6, 2.6, -.9); tag(lp, pI); scene.add(lp);
  const arm = new THREE.Mesh(tube(V3(-4.6, 5.1, -.9), V3(-3.7, 5.0, -.65), .04), toon('#5d6478')); tag(arm, pI); scene.add(arm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.55, .12, .26), toon('#3a3f50')); head.position.set(-3.6, 4.98, -.62); head.rotation.y = -.27; tag(head, pI); scene.add(head);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(.42, .05, .18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1.1) })); bulb.position.set(-3.6, 4.9, -.62); bulb.rotation.y = -.27; bulb.userData.noId = true; scene.add(bulb);
  const coneTex = canvasTex(128, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,190,110,.5)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(56, 0); c.lineTo(72, 0); c.lineTo(128, 256); c.lineTo(0, 256); c.fill(); });
  for (const ry of [0, Math.PI / 2]) { const cn = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5), new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: .32 })); cn.position.set(-3.6, 2.4, -.62); cn.rotation.y = ry; cn.userData.noId = true; scene.add(cn); }
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,220,160,1)'); g.addColorStop(.3, 'rgba(255,170,90,.35)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lg.position.set(-3.6, 4.88, -.62); lg.userData.noId = true; scene.add(lg); E.lampGlow = lg; E.lampPost = lp;

  // ---------- props ----------
  const stoolI = idMat();
  const stool = (x, z, col = '#d5392c', ry = 0) => { const g = new THREE.Group(); const m = toon(col); const seat = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .05, 14), m); seat.position.y = .44; tag(seat, stoolI); g.add(seat); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; const l = new THREE.Mesh(tube(V3(Math.cos(a) * .13, .42, Math.sin(a) * .13), V3(Math.cos(a) * .2, 0, Math.sin(a) * .2), .02), m); tag(l, stoolI); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  E.stools = [stool(-5.6, 2.1), stool(-5.9, 1.3, '#2f6fd0', .5)];
  // water cooler jug on stool + towel
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .34, 14), toon('#e9a23a')); jug.position.set(-5.6, .64, 2.1); tag(jug, stoolI); scene.add(jug); const lid = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .05, 14), toon('#f1efe8')); lid.position.set(-5.6, .83, 2.1); tag(lid, stoolI); scene.add(lid); E.jug = [jug, lid];
  // scoreboard (small chalkboard on easel)
  const sbC = document.createElement('canvas'); sbC.width = 512; sbC.height = 320; const sbT = new THREE.CanvasTexture(sbC); sbT.colorSpace = THREE.SRGBColorSpace;
  E.drawScore = (a, b, shake = 0) => { const c = sbC.getContext('2d'); c.fillStyle = '#243a32'; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#b08a54'; c.lineWidth = 22; c.strokeRect(0, 0, 512, 320); c.fillStyle = '#f0efe6'; c.font = 'bold 64px Loma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ต้น', 140, 82); c.fillText('ลุงมั่น', 372, 82); c.fillRect(252, 40, 8, 240); c.fillRect(40, 128, 432, 6); c.font = 'bold 140px Loma, sans-serif'; c.fillText(String(a), 140, 214); c.fillText(String(b), 372, 214); sbT.needsUpdate = true; };
  E.drawScore(0, 0);
  const board = new THREE.Group(); const bm = new THREE.Mesh(new THREE.BoxGeometry(1.0, .64, .04), [toon('#8a6a40'), toon('#8a6a40'), toon('#8a6a40'), toon('#8a6a40'), new THREE.MeshToonMaterial({ map: sbT, gradientMap: toonGrad() }), toon('#8a6a40')]); bm.position.y = 1.05; bm.rotation.x = -.14; tag(bm, stoolI); board.add(bm);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(tube(V3(s * .38, 1.36, -.05), V3(s * .46, 0, .16), .022), toon('#8a6a40')); tag(l, stoolI); board.add(l); } const l3 = new THREE.Mesh(tube(V3(0, 1.3, -.07), V3(0, 0, -.5), .022), toon('#8a6a40')); tag(l3, stoolI); board.add(l3);
  board.position.set(4.3, 0, .0); board.rotation.y = -Math.PI / 2 + .0; scene.add(board); E.board = board;
  // potted plants along walls
  const potI = idMat();
  const pot = (x, z, s = 1) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.2 * s, .15 * s, .32 * s, 12), toon('#a0553a')); p.position.set(x, .16 * s, z); tag(p, potI); scene.add(p); for (let k = 0; k < 7; k++) { const a = k * .9 + x; const lf = new THREE.Mesh(new THREE.ConeGeometry(.07 * s, (.5 + rnd(k + x) * .5) * s, 5), leafM[k % 3]); lf.position.set(x + Math.cos(a) * .1 * s, (.5 + rnd(k) * .12) * s, z + Math.sin(a) * .1 * s); lf.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); tag(lf, potI); scene.add(lf); } };
  pot(-6.7, -2.5, 1.2); pot(-6.7, -3.4, .9); pot(6.7, 3.2, 1.3); pot(6.6, 4.1, 1); pot(-6.6, 6.5, 1.1); pot(6.7, -6, 1.1); pot(-3.2, -9.3, 1); pot(3.4, -9.3, 1.2);
  // motorbike (simple) parked right-back
  const mbI = idMat(); const mb = new THREE.Group(); const mk = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); tag(m, mbI); mb.add(m); return m; };
  const tyre = toon('#15161c'), red = toon('#c8342c'), grey = toon('#9aa0ae');
  mk(new THREE.TorusGeometry(.26, .07, 8, 20), tyre, 0, .33, .62, 0, Math.PI / 2); mk(new THREE.TorusGeometry(.26, .07, 8, 20), tyre, 0, .33, -.62, 0, Math.PI / 2);
  mk(new THREE.BoxGeometry(.24, .3, .95), red, 0, .62, -.12); mk(new THREE.BoxGeometry(.3, .1, .62), toon('#1c1d24'), 0, .84, -.3); mk(new THREE.BoxGeometry(.22, .5, .16), red, 0, .74, .42, -.35); mk(new THREE.CylinderGeometry(.02, .02, .6, 6), grey, 0, 1.02, .5, 0, 0, Math.PI / 2); mk(new THREE.CylinderGeometry(.025, .025, .5, 6), grey, 0, .62, .56, -.4); mk(new THREE.BoxGeometry(.3, .2, .1), toon('#e9e6dc'), 0, .98, .56); mk(new THREE.BoxGeometry(.36, .28, .34), toon('#d8d3c4'), 0, 1.02, -.62);
  mb.position.set(5.9, 0, -3.6); mb.rotation.set(0, .5, -.12); scene.add(mb); E.bike = mb;
  // laundry line (right side) with clothes
  const lI = idMat();
  wire(V3(6.9, 2.5, 1.2), V3(6.9, 2.6, 5.6), .12, .008);
  E.laundry = [];
  ['#e8e4d8', '#e36a5a', '#4a8fd0', '#f0c84a', '#e8e4d8'].forEach((col, k) => { const g = new THREE.PlaneGeometry(.55, .62, 4, 4); const m = new THREE.Mesh(g, toon(col, { side: THREE.DoubleSide })); m.position.set(6.9, 2.18, 1.8 + k * .8); m.rotation.y = Math.PI / 2; tag(m, lI); m.userData.home = m.position.clone(); scene.add(m); E.laundry.push(m); });
  // cat on left wall
  const catI = idMat(), cm = toon('#e8a04a'), cat = new THREE.Group();
  const cb = new THREE.Mesh(ell(.13, .12, .2), cm); cb.position.y = .12; tag(cb, catI); cat.add(cb);
  const ch = new THREE.Group(); ch.position.set(0, .3, .16); cat.add(ch); const chm = new THREE.Mesh(ell(.1, .09, .09), cm); tag(chm, catI); ch.add(chm);
  for (const s of [-1, 1]) { const er = new THREE.Mesh(new THREE.ConeGeometry(.035, .07, 4), cm); er.position.set(s * .055, .09, 0); tag(er, catI); ch.add(er); const ey = new THREE.Mesh(new THREE.SphereGeometry(.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8ff70 })); ey.position.set(s * .04, .015, .08); ey.userData.noId = true; ch.add(ey); const pu = new THREE.Mesh(new THREE.SphereGeometry(.008, 6, 4), new THREE.MeshBasicMaterial({ color: 0x101010 })); pu.position.set(s * .04, .015, .094); pu.userData.noId = true; ch.add(pu); }
  const tail = new THREE.Mesh(tube(V3(0, .08, -.18), V3(.12, .26, -.3), .022), cm); tag(tail, catI); cat.add(tail);
  cat.position.set(-7.2, 2.3, 1.6); cat.rotation.y = Math.PI / 2; scene.add(cat); E.cat = cat; E.catHead = ch;

  // ---------- FX kit (dust, cracks, debris, shock ring, fire trail, speed streaks) ----------
  Object.assign(E, makeFx(scene));

  // ---------- per-frame defaults: the engine calls E.reset() before every shot function ----------
  const D = { hemi: hemi.intensity, moonL: moonL.intensity, lamp: lamp.intensity, fill: fill.intensity, fog: scene.fog.density, moonLp: moonL.position.clone(), lampP: lamp.position.clone() };
  const tf = (o) => [o.position.clone(), o.rotation.clone()], back = (o, h) => { o.position.copy(h[0]); o.rotation.copy(h[1]); };
  const home = { stools: E.stools.map(tf), jug: E.jug.map(s => s.position.clone()), bike: tf(E.bike), board: tf(E.board), net: tf(E.net), cat: tf(E.cat) };
  E.reset = () => {
    hemi.intensity = D.hemi; moonL.intensity = D.moonL; lamp.intensity = D.lamp; fill.intensity = D.fill; scene.fog.density = D.fog; moonL.position.copy(D.moonLp); lamp.position.copy(D.lampP); moonL.target.position.set(0, 0, 0);
    E.stools.forEach((s, i) => back(s, home.stools[i])); E.jug.forEach((s, i) => { s.position.copy(home.jug[i]); s.rotation.set(0, 0, 0); });
    back(E.bike, home.bike); back(E.board, home.board); back(E.net, home.net); back(E.cat, home.cat); E.catHead.rotation.set(0, 0, 0);
    E.laundry.forEach(m => { m.rotation.set(0, Math.PI / 2, 0); m.position.copy(m.userData.home); });
    E.resetFx();
  };
  // ---------- camera-attached things: the engine calls E.follow(cam, C) after the camera is set ----------
  E.follow = (cam, C) => {
    sky.position.copy(cam.position);
    const mp = C.moon ? C.moon.p : E.moonHome.clone().add(V3(cam.position.x * .9, cam.position.y * .9, cam.position.z * .9)); E.setMoon(mp, C.moon ? C.moon.s : E.moonSize, cam);
  };
  return E;
}
