// Set of "ส้มตำยายจุก": a som tam push-cart on a roadside pavement at dusk, string lights, market stalls, shophouses.
// World: cart centred at the origin, long axis X, customer side +Z (street), granny behind it at -Z.
import * as THREE from 'three';
import { toon, idMat, tag, V3, toonGrad, ell } from '../../core/body.js';
import { canvasTex, tube } from '../../core/parts.js';
import { makeFx } from '../../core/fx.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tm = (tex, o = {}) => new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad(), ...o });
function speckle(c, w, h, n, col, r0 = 1, r1 = 3, seed = 1) { for (let i = 0; i < n; i++) { c.fillStyle = col(i); const r = r0 + rnd(i + seed) * (r1 - r0); c.beginPath(); c.arc(rnd(i * 3.1 + seed) * w, rnd(i * 7.7 + seed) * h, r, 0, 7); c.fill(); } }
export const COUNTER = .86;          // counter top height
export const MORTAR = [.3, COUNTER, -.1];

export function makeSet(scene) {
  const E = {};
  const add = (m, id = null, sh = true) => { if (id) tag(m, id, sh); scene.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, id = null, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (id) tag(m, id); else { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m; };

  // ---------- dusk sky ----------
  const skyTex = canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c1745'); g.addColorStop(.25, '#3a2a6e'); g.addColorStop(.4, '#8a4a8a'); g.addColorStop(.47, '#e07a6a'); g.addColorStop(.5, '#f7b25a'); g.addColorStop(.53, '#4a3050'); g.addColorStop(1, '#201830');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd(i * 5.3) * h * .3; c.fillStyle = `rgba(255,240,255,${(.15 + rnd(i * 9) * .6) * (1 - y / (h * .3))})`; c.beginPath(); c.arc(rnd(i * 2.9) * w, y, .5 + rnd(i * 1.7) * .9, 0, 7); c.fill(); }
    for (let i = 0; i < 70; i++) { const x = rnd(i * 6.1) * w, y = h * (.3 + rnd(i * 3.3) * .17), rw = 50 + rnd(i * 8.8) * 140; const gr = c.createRadialGradient(x, y, 0, x, y, rw); gr.addColorStop(0, `rgba(${y > h * .4 ? '255,150,120' : '120,80,150'},.28)`); gr.addColorStop(1, 'rgba(120,80,150,0)'); c.fillStyle = gr; c.save(); c.translate(x, y); c.scale(1, .22); c.translate(-x, -y); c.fillRect(x - rw, y - rw, rw * 2, rw * 2); c.restore(); }
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })); sky.userData.noId = true; scene.add(sky); E.sky = sky;
  const sunTex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 8, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.12, 'rgba(255,200,120,.9)'); g.addColorStop(.4, 'rgba(255,140,90,.25)'); g.addColorStop(1, 'rgba(255,120,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); sun.userData.noId = true; sun.renderOrder = -5; scene.add(sun); E.sunDisc = sun;
  E.sunDir = V3(-.55, .06, -1).normalize();
  scene.fog = new THREE.FogExp2(0x5a3d6e, .018);

  // ---------- lights ----------
  const key = new THREE.DirectionalLight(0xffa860, 1.55); key.position.set(-9, 5.5, -10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 50; key.shadow.bias = -.002; key.shadow.normalBias = .03;
  scene.add(key, key.target); E.key = key;
  const hemi = new THREE.HemisphereLight(0x9a86d8, 0x3a2838, 1.05); scene.add(hemi); E.hemi = hemi;
  const fill = new THREE.DirectionalLight(0xb0b4ff, .55); fill.position.set(5, 6, 12); scene.add(fill); E.fill = fill;
  const bulbL = new THREE.PointLight(0xffc070, 4, 7, 1.7); bulbL.position.set(.4, 2.75, 1.6); scene.add(bulbL); E.bulbL = bulbL;
  const backL = new THREE.PointLight(0xffb070, 3, 6, 1.8); backL.position.set(.1, 2.5, -1.9); scene.add(backL); E.backL = backL;

  // ---------- ground: pavement (stall side) + road ----------
  const gTex = canvasTex(2048, 2048, (c, w, h) => {
    const s = w / 30, cx = w / 2, cz = h / 2, Z = (z) => cz + z * s; // 30 m square
    c.fillStyle = '#4a4458'; c.fillRect(0, 0, w, h); // road
    speckle(c, w, h, 9000, i => `rgba(${rnd(i) < .5 ? '25,20,35' : '130,120,150'},${.05 + rnd(i * 3) * .1})`, 1, 4);
    c.fillStyle = '#7d7488'; c.fillRect(0, 0, w, Z(1.85)); // pavement
    c.strokeStyle = 'rgba(50,42,62,.45)'; c.lineWidth = 2; for (let x = 0; x < w; x += s * .5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, Z(1.85)); c.stroke(); } for (let y = 0; y < Z(1.85); y += s * .5) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    speckle(c, w, Z(1.85), 4000, i => `rgba(40,30,50,${.05 + rnd(i * 2) * .08})`, 1, 5, 7);
    c.fillStyle = '#e9d66a'; for (let x = 0; x < w; x += s * 3) c.fillRect(x, Z(6.0), s * 1.8, 9); // centre line
    c.fillStyle = 'rgba(235,235,225,.8)'; c.fillRect(0, Z(10.0), w, 7);
    for (let i = 0; i < 20; i++) { const x = rnd(i * 4.4) * w, y = Z(2.2 + rnd(i * 9.1) * 8), r = 40 + rnd(i) * 120; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(20,15,30,.25)'); g.addColorStop(1, 'rgba(20,15,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  gTex.wrapS = gTex.wrapT = THREE.ClampToEdgeWrapping;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), tm(gTex)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const g2 = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon('#3c3548')); g2.rotation.x = -Math.PI / 2; g2.position.y = -.02; g2.receiveShadow = true; scene.add(g2);
  // red-white kerb
  const kerbTex = canvasTex(512, 16, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f1ede2' : '#d23a32'; c.fillRect(i * 32, 0, 32, h); } }); kerbTex.repeat.x = 6;
  const kerb = new THREE.Mesh(new THREE.BoxGeometry(30, .1, .18), tm(kerbTex)); kerb.position.set(0, .05, 1.9); kerb.receiveShadow = true; scene.add(kerb);

  // ---------- the cart ----------
  const cart = new THREE.Group(); scene.add(cart); E.cart = cart;
  const cI = idMat(), wood = toon('#c98a4e'), steel = toon('#b9bfcc'), dark = toon('#2a2430');
  const frontTex = canvasTex(1024, 384, (c, w, h) => {
    c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6342b'; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 34, w, 34);
    c.fillStyle = '#c42a24'; c.font = 'bold 170px Loma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ส้มตำ', w * .4, h * .5);
    c.fillStyle = '#2a1a12'; c.font = 'bold 74px Loma, sans-serif'; c.fillText('ยายจุก', w * .8, h * .62);
    const chili = (x, y, s, r) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = '#d6342b'; c.beginPath(); c.moveTo(-40 * s, 0); c.quadraticCurveTo(0, -26 * s, 44 * s, 8 * s); c.quadraticCurveTo(0, 6 * s, -40 * s, 12 * s); c.fill(); c.fillStyle = '#3d9a45'; c.fillRect(-52 * s, -2 * s, 16 * s, 10 * s); c.restore(); };
    chili(w * .8, h * .28, 1.3, -.2); chili(w * .07, h * .5, .9, 1.2);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, .66, .7), [toon('#e0a83a'), toon('#e0a83a'), wood, wood, tm(frontTex), toon('#b0762e')]); body.position.set(0, .48, 0); tag(body, cI); cart.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.72, .045, .8), toon('#e9e4d6')); top.position.set(0, COUNTER - .022, 0); tag(top, cI); cart.add(top);
  for (const x of [-.62, .62]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.12, .03, 8, 20), dark); wh.position.set(x, .13, .37); tag(wh, cI); cart.add(wh); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .06, 8), steel); hub.rotation.x = Math.PI / 2; hub.position.set(x, .13, .37); tag(hub, cI); cart.add(hub); }
  box(1.5, .04, .04, steel, 0, .16, .37, cI, cart); for (const x of [-.75, .75]) box(.04, .14, .04, steel, x, .08, -.3, cI, cart);
  // glass display case with ingredients
  const dI = idMat(); const disp = new THREE.Group(); disp.position.set(-.44, COUNTER, 0); cart.add(disp);
  for (const [x, z] of [[-.34, -.26], [.34, -.26], [-.34, .26], [.34, .26]]) box(.03, .46, .03, steel, x, .23, z, dI, disp);
  box(.71, .03, .55, steel, 0, .46, 0, dI, disp); box(.68, .02, .52, toon('#dfe6ee'), 0, .22, 0, dI, disp);
  const glass = new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide });
  for (const [w, h, d, x, y, z] of [[.68, .44, .005, 0, .23, .26], [.005, .44, .52, .34, .23, 0], [.005, .44, .52, -.34, .23, 0]]) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glass); g.position.set(x, y, z); g.userData.noId = true; disp.add(g); }
  const ingI = idMat();
  const papaya = new THREE.Mesh(new THREE.ConeGeometry(.12, .1, 12), toon('#bfe08a')); papaya.position.set(-.16, .27, 0); tag(papaya, ingI); disp.add(papaya);
  for (let k = 0; k < 7; k++) { const t = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8), toon('#e2402e')); t.position.set(.08 + (k % 4) * .06, .265, -.08 + Math.floor(k / 4) * .08); tag(t, ingI); disp.add(t); }
  for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), toon('#7cc244')); l.position.set(-.22 + (k % 3) * .06, .03, .1 + Math.floor(k / 3) * .06); tag(l, ingI); disp.add(l); }
  for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .5, 6), toon('#4f9a3a')); b.rotation.z = Math.PI / 2; b.rotation.y = .1 * k; b.position.set(.1, .03 + k * .012, -.05 + k * .015); tag(b, ingI); disp.add(b); }
  const shrimp = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .03, 12), toon('#f0904a')); shrimp.position.set(-.18, .245, -.16); tag(shrimp, ingI); disp.add(shrimp);
  // mortar (clay) - its own group so it can jump; contents disc inside
  const mortar = new THREE.Group(); mortar.position.set(...MORTAR); cart.add(mortar); E.mortar = mortar;
  const mI = idMat();
  const prof = [[0, 0], [.1, 0], [.115, .02], [.14, .12], [.152, .2], [.162, .215], [.15, .225], [.125, .21], [.1, .12], [.04, .08], [0, .08]].map(p => new THREE.Vector2(p[0], p[1]));
  const mm = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), toon('#b4603a', { side: THREE.DoubleSide })); tag(mm, mI); mortar.add(mm);
  const fp = new THREE.Group(), fpm = toon('#c8955a'); const fps = new THREE.CylinderGeometry(.028, .033, .38, 10); fps.translate(0, .19, 0); const fpa = new THREE.Mesh(fps, fpm); tag(fpa, mI); fp.add(fpa); const fpk = new THREE.Mesh(new THREE.SphereGeometry(.038, 12, 10), fpm); tag(fpk, mI); fp.add(fpk); fp.position.set(.02, .12, 0); fp.rotation.set(-.35, 0, -.35); mortar.add(fp); E.freePestle = fp;
  const stuff = new THREE.Mesh(new THREE.CylinderGeometry(.118, .1, .02, 20), toon('#a8c86a')); stuff.position.y = .15; tag(stuff, mI); mortar.add(stuff); E.mortarStuff = stuff;
  // chili-level chart (the "เผ็ด 1-5" board) at the right end of the counter, facing the customer
  const chartTex = canvasTex(256, 384, (c, w, h) => {
    c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d6342b'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = '#c42a24'; c.font = 'bold 50px Loma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('เผ็ด', w / 2, 40);
    for (let r = 0; r < 5; r++) { const n = 5 - r, y = 100 + r * 56; if (r === 0) { c.fillStyle = 'rgba(214,52,43,.18)'; c.fillRect(14, y - 26, w - 28, 52); } c.fillStyle = '#2a1a12'; c.font = 'bold 36px Loma, sans-serif'; c.fillText(String(n), 34, y + 2);
      for (let k = 0; k < n; k++) { c.save(); c.translate(70 + k * 36, y); c.rotate(-.5); c.fillStyle = '#d6342b'; c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, -11, 17, 4); c.quadraticCurveTo(0, 3, -15, 6); c.fill(); c.fillStyle = '#3d9a45'; c.fillRect(-20, -1, 7, 5); c.restore(); } }
  });
  const chart = new THREE.Group(); chart.position.set(.66, COUNTER, .2); chart.rotation.y = -.25; cart.add(chart); E.chart = chart;
  const chI = idMat(); const board = new THREE.Mesh(new THREE.BoxGeometry(.26, .39, .012), [wood, wood, wood, wood, tm(chartTex), wood]); board.position.set(0, .28, 0); board.rotation.x = -.12; tag(board, chI); chart.add(board);
  const leg = new THREE.Mesh(tube(V3(0, .1, -.03), V3(0, 0, -.12), .012), wood); tag(leg, chI); chart.add(leg); box(.2, .02, .08, wood, 0, .01, 0, chI, chart);
  // sticky-rice basket + chili jar on the counter
  const bI = idMat(); const weave = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#c9a060'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a34'; c.lineWidth = 2; for (let i = -h; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } });
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.07, .06, .16, 14), tm(weave)); bk.position.set(-.02, COUNTER + .08, .22); tag(bk, bI); cart.add(bk); const bl = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .03, 14), tm(weave)); bl.position.set(-.02, COUNTER + .175, .22); tag(bl, bI); cart.add(bl);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .14, 12), new THREE.MeshToonMaterial({ color: 0xd6342b, gradientMap: toonGrad() })); jar.position.set(.02, COUNTER + .07, -.22); tag(jar, bI); cart.add(jar);
  const jl = new THREE.Mesh(new THREE.CylinderGeometry(.053, .053, .025, 12), toon('#e8e2d0')); jl.position.set(.02, COUNTER + .152, -.22); tag(jl, bI); cart.add(jl);
  E.limes = []; for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), toon('#7cc244')); l.position.set(.55 + k * .06, COUNTER + .03, -.15 + k * .02); tag(l, ingI); cart.add(l); l.userData.home = l.position.clone(); E.limes.push(l); }
  // granny's step crate behind the cart
  const crate = box(.5, .3, .42, toon('#3a7ad0'), .3, .15, -.56, idMat()); E.crate = crate;

  // ---------- umbrella ----------
  const umb = new THREE.Group(); umb.position.set(-1.2, 0, -.8); scene.add(umb); E.umb = umb;
  const uI = idMat(); const upole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.5, 8), steel); upole.position.y = 1.25; tag(upole, uI); umb.add(upole);
  const stripe = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#d8342e'; c.fillRect(i * w / 12, 0, w / 12 + 1, h); } c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, h - 6, w, 6); });
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(.05, 1.6, .5, 24, 1, true), tm(stripe, { side: THREE.DoubleSide })); canopy.position.y = 2.42; tag(canopy, uI); umb.add(canopy); E.canopy = canopy;
  const valTex = canvasTex(512, 32, (c, w, h) => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#d8342e'; c.beginPath(); c.moveTo(i * w / 24, 0); c.lineTo((i + 1) * w / 24, 0); c.lineTo((i + .5) * w / 24, h); c.fill(); } });
  const val = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .12, 24, 1, true), tm(valTex, { side: THREE.DoubleSide, transparent: true, alphaTest: .5 })); val.position.y = 2.11; tag(val, uI); umb.add(val);

  // ---------- string lights ----------
  const bulbs = new THREE.Group(); scene.add(bulbs); E.bulbs = bulbs;
  const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, .8) }), bulbM2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, .9, .7) });
  const glowTex = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(.35, 'rgba(255,170,90,.3)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const glowM = new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const string = (a, b, sag, n) => {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); }
    const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .008, 4), new THREE.MeshBasicMaterial({ color: 0x15111c })); w.userData.noId = true; bulbs.add(w);
    for (let i = 1; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag + .05; const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), i % 3 ? bulbM : bulbM2); m.position.copy(p); m.userData.noId = true; bulbs.add(m); const s = new THREE.Sprite(glowM); s.position.copy(p); s.scale.setScalar(.32); s.userData.noId = true; bulbs.add(s); }
  };
  string(V3(-.0, 2.25, .2), V3(2.6, 2.75, .6), .3, 10); string(V3(-2.6, 2.3, -.4), V3(-5.2, 2.6, -.8), .25, 8); string(V3(2.6, 2.75, .6), V3(5.5, 2.5, 1.2), .35, 9);
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 2.8, 8), toon('#4a4458')); lp.position.set(2.6, 1.4, .6); tag(lp, uI); scene.add(lp);

  // ---------- stools ----------
  const sI = idMat();
  const stool = (x, z, col, ry = 0) => { const g = new THREE.Group(); const m = toon(col); const seat = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .05, 14), m); seat.position.y = .44; tag(seat, sI); g.add(seat); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; const l = new THREE.Mesh(tube(V3(Math.cos(a) * .13, .42, Math.sin(a) * .13), V3(Math.cos(a) * .2, 0, Math.sin(a) * .2), .02), m); tag(l, sI); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  E.stools = [stool(1.05, 1.2, '#d5392c'), stool(-.75, 1.15, '#2f6fd0', .5), stool(-1.3, 1.55, '#d5392c', .2)];

  // ---------- neighbour stalls ----------
  const stI = idMat();
  const stall = (x, z, tarp, items, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(1.8, .06, .8, toon('#a87a4a'), 0, .8, 0, stI, g); for (const [a, b] of [[-.85, -.35], [.85, -.35], [-.85, .35], [.85, .35]]) box(.05, .8, .05, steel, a, .4, b, stI, g);
    for (const [a, b] of [[-.95, -.5], [.95, -.5], [-.95, .5], [.95, .5]]) box(.04, 2.1, .04, steel, a, 1.05, b, stI, g);
    const t = box(2.2, .05, 1.4, toon(tarp), 0, 2.15, 0, stI, g); t.rotation.x = .16;
    items(g); return g;
  };
  stall(-3.9, -.3, '#2f6fd0', (g) => { const cols = ['#f0c040', '#e86a2a', '#7cc244', '#e0384a', '#f4e8b0']; for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.07 + rnd(k) * .04, 10, 8), toon(cols[k % 5])); m.position.set(-.75 + (k % 9) * .19, .9, -.15 + Math.floor(k / 9) * .25); tag(m, stI); g.add(m); } });
  stall(4.4, -.4, '#c8402e', (g) => { box(1.2, .12, .4, toon('#2a2430'), 0, .9, 0, stI, g); for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .36, 6), toon('#8a3a1e')); m.rotation.z = Math.PI / 2; m.position.set(-.45 + k * .1, .98, 0); tag(m, stI); g.add(m); } });
  // grill glow
  const grillL = new THREE.PointLight(0xff7a30, 4, 3, 2); grillL.position.set(4.4, 1.1, -.4); scene.add(grillL);

  // ---------- shophouses behind (-Z) and across the street (+Z) ----------
  const shopSigns = [['ร้านยา', '#2f8f5b', '#ffffff'], ['ข้าวแกง', '#f0b63a', '#3a1d10'], ['ตัดผม', '#2f6fd0', '#ffffff'], ['ร้านชำ', '#d9412f', '#fff3d8'], ['ซ่อมรถ', '#5a4a8a', '#f4f4e6']];
  const wallCols = ['#8a9a9a', '#b08a8a', '#9a9070', '#8a88a8', '#a08070'];
  const row = (zRow, face, seed) => {
    for (let i = 0; i < 6; i++) {
      const k = (i + seed) % 5;
      const tex = canvasTex(512, 1024, (c, w, h) => {
        c.fillStyle = wallCols[k]; c.fillRect(0, 0, w, h); speckle(c, w, h, 700, j => `rgba(40,30,50,${.04 + rnd(j) * .08})`, 3, 12, i * 40 + seed);
        c.fillStyle = 'rgba(40,30,55,.5)'; c.fillRect(0, 380, w, 12); c.fillRect(0, 716, w, 14);
        for (let f = 0; f < 2; f++) { const y0 = 80 + f * 320; for (let q = 0; q < 2; q++) { const x0 = 55 + q * 225, on = rnd(i * 7 + f * 3 + q + seed) > .45; c.fillStyle = on ? (rnd(i + q) > .5 ? '#ffd38a' : '#ffe2b0') : '#2a2440'; c.fillRect(x0, y0, 175, 200); c.strokeStyle = '#2a2235'; c.lineWidth = 9; c.strokeRect(x0, y0, 175, 200); c.beginPath(); c.moveTo(x0 + 87, y0); c.lineTo(x0 + 87, y0 + 200); c.stroke(); } }
        const open = rnd(i * 3 + seed) > .4; if (open) { c.fillStyle = '#f2c98a'; c.fillRect(40, 800, 432, 224); c.fillStyle = 'rgba(60,40,30,.5)'; for (let s = 0; s < 3; s++) c.fillRect(60 + s * 140, 860, 100, 160); c.fillStyle = '#6a6478'; c.fillRect(40, 760, 432, 46); }
        else { c.fillStyle = '#6a6478'; c.fillRect(40, 760, 432, 264); c.strokeStyle = 'rgba(30,25,45,.5)'; c.lineWidth = 3; for (let y = 764; y < 1024; y += 13) { c.beginPath(); c.moveTo(40, y); c.lineTo(472, y); c.stroke(); } }
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 10), tm(tex)); m.position.set(-12.5 + i * 5, 5, zRow); m.rotation.y = face; m.receiveShadow = true; scene.add(m);
      const [txt, bgc, fg] = shopSigns[k];
      const st = canvasTex(512, 128, (c, w, h) => { c.fillStyle = bgc; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = fg; c.font = 'bold 74px Loma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); });
      const dz = face === 0 ? .2 : -.2;
      const sb = new THREE.Mesh(new THREE.BoxGeometry(3.4, .75, .16), [toon(bgc), toon(bgc), toon(bgc), toon(bgc), new THREE.MeshBasicMaterial({ map: st, color: 0xc8c0d8 }), toon(bgc)]); sb.position.set(-12.5 + i * 5, 3.1, zRow + dz); sb.rotation.y = face; scene.add(sb);
      const aw = new THREE.Mesh(new THREE.BoxGeometry(4.6, .08, 1.4), toon(['#3f6fa0', '#a04a3f', '#4f8f6a', '#8a7f9f', '#b07a3a'][k])); aw.position.set(-12.5 + i * 5, 2.6, zRow + dz * 3.5); aw.rotation.x = face === 0 ? .22 : -.22; aw.castShadow = true; scene.add(aw);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(32, .3, 1.2), toon('#3e3650')); roof.position.set(0, 10.1, zRow - (face === 0 ? .4 : -.4)); scene.add(roof);
  };
  row(-7.5, 0, 0); row(12.5, Math.PI, 2);
  const shopL = new THREE.PointLight(0xffc070, 18, 10, 1.8); shopL.position.set(0, 1.8, -6.6); scene.add(shopL);
  // far silhouettes
  const farM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.13, .08, .2) });
  for (let i = 0; i < 16; i++) { const h = 9 + rnd(i * 3) * 22, w = 5 + rnd(i * 5) * 7; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 5), farM); b.position.set(-70 + i * 9 + rnd(i) * 4, h / 2, -38 - rnd(i * 7) * 30); scene.add(b); }
  for (let i = 0; i < 14; i++) { const h = 8 + rnd(i * 13) * 18, w = 5 + rnd(i * 15) * 7; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 5), farM); b.position.set(-65 + i * 10, h / 2, 40 + rnd(i * 17) * 25); scene.add(b); }
  // trees + poles + wires
  const leafM = [toon('#2c4a3a'), toon('#365a44'), toon('#25403a')], trunkM = toon('#3d3040');
  const tree = (x, z, s = 1) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.14 * s, .26 * s, 3.2 * s, 8), trunkM); t.position.set(x, 1.5 * s, z); t.castShadow = true; scene.add(t); for (let k = 0; k < 7; k++) { const r = (.9 + rnd(k + x) * .7) * s; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafM[k % 3]); b.position.set(x + (rnd(k * 3 + x) - .5) * 2.2 * s, 3.3 * s + rnd(k * 5 + z) * 1.4 * s, z + (rnd(k * 7 + z) - .5) * 2.2 * s); b.castShadow = true; scene.add(b); } };
  tree(-6.8, -3.5, 1.2); tree(7.2, -3.2, 1.1); tree(-8.5, 10, 1.3); tree(6.5, 10.5, 1.2);
  const pI = idMat(), conc = toon('#8a8496');
  const pole = (x, z, h = 8) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.11, .15, h, 10), conc); p.position.set(x, h / 2, z); tag(p, pI); scene.add(p); box(1.8, .1, .1, conc, x, h - .6, z, pI); box(1.3, .1, .1, conc, x, h - 1.3, z, pI); };
  pole(-6, 1.5); pole(6.5, 1.6, 8.4);
  const wire = (a, b, sag, r = .012) => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 4), new THREE.MeshBasicMaterial({ color: 0x120d18 })); m.userData.noId = true; scene.add(m); };
  for (let k = 0; k < 4; k++) { wire(V3(-6 + (k - 1.5) * .4, 7.4 - (k % 2) * .7, 1.5), V3(6.5 + (k - 1.5) * .4, 7.8 - (k % 2) * .7, 1.6), .6 + k * .2); wire(V3(-6 + (k - 1.5) * .4, 7.4 - (k % 2) * .7, 1.5), V3(-30, 7 - k * .2, 1.2), .9 + k * .2); wire(V3(6.5 + (k - 1.5) * .4, 7.8 - (k % 2) * .7, 1.6), V3(30, 7.2 - k * .2, 1.8), .8 + k * .2); }

  // ---------- FX kit ----------
  Object.assign(E, makeFx(scene, { dustCol: 0xb8a8b8, debrisCol: '#6a6070' }));

  // ---------- per-frame reset ----------
  const D = { hemi: hemi.intensity, key: key.intensity, fill: fill.intensity, bulbL: bulbL.intensity, backL: backL.intensity, fog: scene.fog.density };
  const tf = (o) => [o.position.clone(), o.rotation.clone()], back = (o, h) => { o.position.copy(h[0]); o.rotation.copy(h[1]); };
  const home = { cart: tf(cart), mortar: tf(mortar), umb: tf(umb), canopy: tf(canopy), bulbs: tf(bulbs), chart: tf(chart), stools: E.stools.map(tf) };
  E.reset = () => {
    hemi.intensity = D.hemi; key.intensity = D.key; fill.intensity = D.fill; bulbL.intensity = D.bulbL; backL.intensity = D.backL; scene.fog.density = D.fog;
    back(cart, home.cart); back(mortar, home.mortar); back(umb, home.umb); back(canopy, home.canopy); back(bulbs, home.bulbs); back(chart, home.chart); E.stools.forEach((s, i) => back(s, home.stools[i]));
    E.limes.forEach(l => { l.position.copy(l.userData.home); l.rotation.set(0, 0, 0); }); stuff.material.color.set('#a8c86a'); stuff.position.y = .15; fp.visible = true;
    E.resetFx();
  };
  E.follow = (cam, C) => {
    sky.position.copy(cam.position);
    const p = cam.position.clone().add(E.sunDir.clone().multiplyScalar(250)); sun.position.copy(p); sun.scale.setScalar(70); sun.quaternion.copy(cam.quaternion);
  };
  return E;
}
