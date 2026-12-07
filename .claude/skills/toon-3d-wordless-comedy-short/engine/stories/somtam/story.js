// "ส้มตำยายจุก" (30 s): a huge cocky tough guy orders beyond the top chili level from a tiny deadpan som tam granny.
// World: cart at the origin (counter top y = .86), customer side +Z. Granny stands on a crate behind the cart (faces +Z),
// Suea stands in front of it (faces -Z). Key times live in T: shots and audio.py share them.
import * as THREE from 'three';
import { keyPose, mixPose, ease, V3, clamp, lerp, toon, idMat, tag, toonGrad } from '../../core/body.js';
import { mixFace } from '../../core/face.js';
import { canvasTex, tube } from '../../core/parts.js';
import { makeSet, COUNTER, MORTAR } from './set.js';
import { makeYai, makeSuea } from './cast.js';

export { makeSet };
export const BG = 0x2a1f3a;
export const makeCast = () => ({ yai: makeYai(), suea: makeSuea() });
export const HOME = { yai: { p: [.3, .3, -.58], yaw: 0 }, suea: { p: [.15, 0, .65], yaw: Math.PI } };
export const SHEET = { x: { yai: -.5, suea: .45 } };
export function sheetProps(cast) { const p = makePestle(); cast.yai.B.hdR.add(p); p.position.set(0, -.06 * 1.06, 0); p.visible = false; return { pestle: p }; }

export const T = {
  slap: 1.5, tap: [4.18, 4.43], air: [4.78, 4.98], chiliUp: 5.5, wave: 6.95, thump: [7.62, 7.9], ten: 8.12,
  glint: 9.85, sackUp: 11.32, pour0: 11.6, pour1: 12.5, gulp: 13.15, P: [14.05, 14.55, 15.0, 15.95], big: 16.95,
  slide: 18.0, bite: 20.62, chew: [20.8, 20.98, 21.16], flip: 21.55, fire: 22.75, fireEnd: 24.95, burst: 25.02,
  cough: 26.5, palm: 27.0, snack: 28.15, crunch: [28.42, 28.68, 28.94], happy: 29.2,
};
const YH = .82, YA = .07, SH = .985, SA = .085; // hip height / ankle height in each character's own units
const keyFace = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return mixFace(a[1], b[1], (ease[b[2] || 'io'])((t - a[0]) / (b[0] - a[0]))); } return keys[keys.length - 1][1]; };
const u01 = (t, a, b, e = 'io') => ease[e](clamp((t - a) / (b - a), 0, 1));
const bump = (a, d) => a > 0 && a < d ? Math.sin(Math.PI * a / d) : 0;
const ring = (a, f = 18, k = 6) => a > 0 ? Math.exp(-k * a) * Math.sin(f * a) : 0;
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ---------------- props ----------------
function makePestle() {
  const g = new THREE.Group(), I = idMat(), m = toon('#c8955a');
  const s = new THREE.CylinderGeometry(.034, .04, .46, 10); s.rotateX(Math.PI / 2); s.translate(0, 0, .09);
  const a = new THREE.Mesh(s, m); tag(a, I); g.add(a);
  const k = new THREE.Mesh(new THREE.SphereGeometry(.046, 12, 10), m); k.position.z = .31; tag(k, I); g.add(k);
  return g;
}
function chiliGeo(s = 1) {
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(Math.max(.001, .016 * s * Math.pow(1 - u, .7) * (1 + .3 * Math.sin(u * 3))), u * .09 * s)); }
  const g = new THREE.LatheGeometry(pts, 8); g.rotateX(-Math.PI / 2); // points along -Z... flip so the tip is +Z
  g.rotateY(Math.PI); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) - 2.4 * z * z / s); } g.computeVertexNormals(); return g;
}
function makeChili(s = 1) {
  const g = new THREE.Group(), I = idMat();
  const b = new THREE.Mesh(chiliGeo(s), toon('#d8302a')); tag(b, I); g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.006 * s, .012 * s, .022 * s, 6), toon('#3d9a45')); st.rotation.x = Math.PI / 2; st.position.z = -.008 * s; tag(st, I); g.add(st);
  return g;
}
function makeSack() {
  const g = new THREE.Group(), I = idMat(true, { side: THREE.DoubleSide });
  const tex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#b8925a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,60,30,.35)'; c.lineWidth = 2; for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.save(); c.translate(w * .5, h * .5); c.rotate(.5); c.scale(-1, 1); c.fillStyle = '#d6342b'; c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(0, -48, 80, 14); c.quadraticCurveTo(0, 10, -70, 22); c.fill(); c.fillStyle = '#3d9a45'; c.fillRect(-92, -4, 26, 18); c.restore();
  });
  const mat = new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad(), side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), mat); body.scale.set(.26, .34, .23); body.position.y = -.36; tag(body, I); g.add(body);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), mat); knot.scale.set(1.3, 1, 1); knot.position.y = -.03; tag(knot, I); g.add(knot);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, .16, 16, 1, true), mat); neck.position.y = -.76; tag(neck, I); g.add(neck);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(.13, 16), toon('#c42a24', { side: THREE.DoubleSide })); fill.rotation.x = Math.PI / 2; fill.position.y = -.84; tag(fill, I); g.add(fill);
  g.userData.mouth = V3(0, -.86, 0); g.scale.setScalar(1.15);
  return g;
}
function makePlate() {
  const g = new THREE.Group(), I = idMat();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .025, 24), toon('#f3f1ea')); p.position.y = .0125; tag(p, I); g.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.155, .01, 6, 28), toon('#3a8acb')); rim.rotation.x = Math.PI / 2; rim.position.y = .026; tag(rim, I); g.add(rim);
  const shred = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#d8482a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = ['#f08a4a', '#a82418', '#ffb070', '#c7d870'][i % 4]; c.lineWidth = 2 + (i % 3); const x = (i * 37) % w, y = (i * 53) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 20); c.stroke(); } });
  const mound = new THREE.Mesh(new THREE.ConeGeometry(.12, .1, 18), new THREE.MeshToonMaterial({ map: shred, gradientMap: toonGrad() })); mound.position.y = .07; mound.scale.y = .9; tag(mound, I); g.add(mound);
  for (const [x, z] of [[.07, .05], [-.06, .07], [.02, -.08]]) { const t = new THREE.Mesh(new THREE.SphereGeometry(.026, 8, 6, 0, Math.PI), toon('#e8402e')); t.position.set(x, .05, z); t.rotation.set(-.5, x * 9, 0); tag(t, I); g.add(t); }
  for (let k = 0; k < 3; k++) { const ch = makeChili(.8); ch.position.set(-.05 + k * .045, .11 - k * .012, .02 - k * .03); ch.rotation.set(.3, k * 2.1, .2); g.add(ch); }
  return g;
}
function makeFork() {
  const g = new THREE.Group(), I = idMat(), m = toon('#d6dbe4');
  const h = new THREE.Mesh(new THREE.BoxGeometry(.012, .005, .16), m); h.position.z = .02; tag(h, I); g.add(h);
  for (const x of [-.012, 0, .012]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.004, .004, .05), m); t.position.set(x, 0, .12); tag(t, I); g.add(t); }
  const bit = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 8), toon('#d8482a')); bit.scale.set(1.2, .8, 1); bit.position.z = .13; tag(bit, I); g.add(bit); g.userData.bit = bit;
  return g;
}
const glowTex = (r, g, b) => canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, `rgba(255,255,235,1)`); gr.addColorStop(.25, `rgba(${r},${g},${b},.85)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });

// chili-shaped firework: outline points in a unit 2D frame (x right, y up)
const CHILI_PTS = (() => {
  const out = [], c = (s) => [-1 + 2.1 * s, .25 + .3 * s - .95 * s * s], w = (s) => .36 * (1 - Math.pow(s, 1.6)) + .03;
  for (let i = 0; i <= 20; i++) { const s = i / 20, p = c(s), q = c(Math.min(1, s + .01)), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; out.push([p[0] + nx * w(s), p[1] + ny * w(s), 0]); if (i < 20) out.push([p[0] - nx * w(s), p[1] - ny * w(s), 0]); }
  for (let i = 0; i < 7; i++) out.push([-1.05 - i * .06, .25 + i * .07 + i * i * .004, 1]);
  for (let i = 0; i < 4; i++) out.push([-1.0 - (i - 1.5) * .07, .3 + .1 * Math.abs(i - 1.5), 1]);
  return out;
})();

// ---------------- story hooks ----------------
export function setup(C) {
  const { yai, suea, scene } = C;
  const pestle = makePestle(); yai.B.hdR.add(pestle); pestle.position.set(0, -.06 * 1.06, 0);
  const chili = makeChili(1.1); yai.B.hdL.add(chili); chili.position.set(0, -.15, .03);
  const sack = makeSack(); scene.add(sack);
  const stream = []; for (let i = 0; i < 46; i++) { const c = makeChili(.9 + (i % 3) * .15); c.visible = false; scene.add(c); stream.push(c); }
  const plate = makePlate(); scene.add(plate);
  const fork = makeFork(); suea.B.hdR.add(fork); fork.position.set(0, -.06 * 1.55, 0);
  const sparkM = [glowTex(255, 70, 40), glowTex(110, 255, 90)].map(t => new THREE.SpriteMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const sparks = CHILI_PTS.map(p => { const s = new THREE.Sprite(sparkM[p[2]].clone()); s.visible = false; s.userData.noId = true; scene.add(s); return s; });
  const plateGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(255, 60, 30), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); plateGlow.userData.noId = true; scene.add(plateGlow);
  // Suea's head gets its own skin material so it can turn red (heat) or grey (soot)
  const skinM = suea.S.mats.skin, headM = skinM.clone(); suea.hg.traverse(o => { if (o.isMesh && o.material === skinM) o.material = headM; });
  Object.assign(C, { pestle, chili, sack, stream, plate, fork, sparks, plateGlow, headM, skin0: skinM.color.clone() });
  C.Y = (p, f) => C.act('yai', p, f); C.S = (p, f) => C.act('suea', p, f);
  C.mouthS = () => suea.hg.localToWorld(V3(0, -.08, .125));
  C.mouthY = () => yai.hg.localToWorld(V3(0, -.085, .14));
}
export function reset(C) {
  C.pestle.visible = false; C.chili.visible = false; C.chili.scale.setScalar(1); C.sack.visible = false; C.stream.forEach(s => { s.visible = false; });
  C.plate.visible = false; C.plateGlow.visible = false; C.fork.visible = false; C.fork.userData.bit.visible = true; C.sparks.forEach(s => { s.visible = false; });
  C.headM.color.copy(C.skin0); C.suea.hawk.scale.set(1, 1, 1); C.suea.hawk.rotation.set(0, 0, 0); C.suea.hawk.position.set(0, 0, 0); C.suea.hawk.material.color.set('#d8332b');
  C.sackK = null; C.pourK = -1; C.heat = 0; C.soot = 0; C.chiliAim = null; C.chili.position.set(0, -.15, .03); C.chili.rotation.set(0, 0, 0);
}
export function afterPose(C, t, pre) {
  if (C.sackK !== null) { // the sack hangs from granny's left hand, swinging a little
    const h = C.handPos('yai', 'R'), s = C.sack; s.visible = true; // the sack's belly rests on her raised palm
    s.rotation.set(-C.sackK.tip + .06 * Math.sin(t * 9) * C.sackK.sw, 0, .08 * Math.sin(t * 7.3) * C.sackK.sw);
    const bc = V3(0, -.36 * s.scale.y, 0).applyEuler(s.rotation); s.position.copy(h).add(V3(0, .3, 0)).sub(bc);
    s.updateMatrixWorld(true);
    if (C.pourK >= 0) { // chilies pour from the sack mouth into the mortar: a pure function of t
      const m = s.localToWorld(s.userData.mouth.clone()), top = MORTAR[1] + .17;
      C.stream.forEach((c, i) => { const per = .34, ph = ((t * 1.0 + i * per / C.stream.length * 2.7) % per) / per; const y = m.y - (m.y - top) * ph * ph; if (y < top + .005 || C.pourK > 1) { c.visible = false; return; }
        c.visible = true; c.position.set(lerp(m.x, MORTAR[0], ph) + Math.sin(i * 2.3) * .05 * (1 - ph * .5), y, lerp(m.z, MORTAR[2], ph) + Math.cos(i * 1.7) * .05 * (1 - ph * .5)); c.rotation.set(i + t * 7, i * 1.3, t * 5 + i); });
    }
  }
  if (C.chiliAim) { // the chili's stem stays in her fingers and its tip points at her mouth
    const ch = C.chili, h = C.handPos('yai', 'L'), m = C.chiliAim.p || h.clone().add(V3(...C.chiliAim.dir)); ch.parent.updateMatrixWorld(true);
    ch.position.copy(ch.parent.worldToLocal(h.clone().lerp(m, C.chiliAim.k || 0))); ch.lookAt(m);
  }
  if (C.plate.visible) { C.plateGlow.visible = true; C.plateGlow.position.copy(C.plate.position).add(V3(0, .09, 0)); const k = .5 + .1 * Math.sin(t * 13); C.plateGlow.scale.setScalar(.55 * k + .1); C.plateGlow.material.opacity = .55; }
  if (C.heat > 0) C.headM.color.copy(C.skin0).lerp(new THREE.Color('#e8261c'), C.heat);
  if (C.soot > 0) C.headM.color.copy(C.skin0).lerp(new THREE.Color('#4a3a3e'), C.soot * .55);
}

// ---------------- shots ----------------
export function buildShots(C) {
  const { E } = C, yb = C.yai.base, sb = C.suea.base, { fxL, glowS, twinkle } = C;
  const KY = (keys, t) => keyPose(keys, t, yb), KS = (keys, t) => keyPose(keys, t, sb);
  const shots = [], S = (t0, t1, name, fn) => shots.push({ t0, t1, name, fn });

  // ---------- pose library: granny (her own units; she stands on the crate) ----------
  const ML = [.18, .97, .46];                 // left hand steadying the mortar rim
  const yRest = (t, o = {}) => { const b = Math.sin(t * 1.9) * .006; return { pel: [0, YH - .025 + b * .4, -.01], pelR: [0, .06, 0], sp: [0, .22 + b, 0], hd: [0, -.12, 0], hL: [.15, .73, .3], eL: [.8, -.3, -.5], gL: [.5, 0, .2], wL: [0, 0, 0], hR: [-.15, .73, .3], eR: [-.8, -.3, -.5], gR: [.5, 0, .2], ...o }; };
  const DEAD = { lid: .06 }, SER = { serious: 1, glint: 1, bl: .35, br: .35, ms: -.1 };
  const pound = (t, hits, top = 1.52, bot = 1.21) => { let y = bot, k = 0; for (const h of hits) { if (t < h - .4 || t > h + .1) continue; y = lerp(bot, top, u01(t, h - .4, h - .14, 'o')) - (top - bot) * u01(t, h - .14, h, 'i'); k = u01(t, h - .14, h, 'i') * (1 - u01(t, h, h + .1)); } return { y, k }; };
  const yPound = (t, hits, top, bot) => { const { y, k } = pound(t, hits, top, bot), b = Math.sin(t * 1.9) * .006; return yRest(t, { hR: [-.03, y, .44], rkR: [0, -1, .03], eR: [-1, -.3, -.2], gR: [.95, 0, 0], hL: ML, eL: [1, -.2, -.3], gL: [.8, 0, 0], sp: [0, .26 + .1 * k + b, 0], hd: [0, -.2 + .05 * k, 0], pel: [0, YH - .025 - .02 * k, -.01] }); };

  // ---------- pose library: Suea ----------
  const sIdle = (t, o = {}) => { const b = Math.sin(t * 1.6) * .008; return { pel: [.02, SH - .02 + b * .4, 0], pelR: [.04, -.04, .02], sp: [0, -.07 + b, 0], hd: [0, .04, 0], hL: [.33, 1.06, .02], hR: [-.33, 1.06, .02], eL: [1, 0, -.4], eR: [-1, 0, -.4], gL: [.85, 0, 0], gR: [.85, 0, 0], fL: [.16, SA, .03], fR: [-.17, SA, -.02], fLr: [.25, 0, 0], fRr: [-.25, 0, 0], ...o }; };
  const CROSS = (t) => sIdle(t, { hL: [-.14, 1.3, .34], hR: [.14, 1.25, .36], eL: [1, -.5, -.2], eR: [-1, -.5, -.2], gL: [.8, 0, 0], gR: [.8, 0, 0], hd: [0, .08, 0], sp: [0, -.1, 0] });
  const COCKY = { ms: .55, bl: .25, br: -.15, bh: .2, lid: .12 };
  const SLAP0 = { pelR: [.04, .12, .02], sp: [-.1, .32, 0], hR: [-.3, 1.32, .3], eR: [-1, -.2, .2], gR: [.1, 0, .5] };
  const SLAP1 = { pelR: [.04, .16, .02], sp: [-.12, .42, 0], hR: [-.27, .86, .4], eR: [-1, -.4, .3], gR: [.05, 0, .6], wR: [.3, 0, 0] };

  // ===== 1. establish (0-2.4): dusk stall, tiny granny, the big guy slaps the counter =====
  S(0, 2.4, 'establish', (lt) => {
    const P = KS([[0, sIdle(C.t, { hd: [.35, .06, 0] })], [.6, sIdle(C.t, { hd: [-.25, .02, 0] }), 'io'], [1.15, sIdle(C.t, { ...SLAP0, hd: [0, .15, 0] }), 'io'], [T.slap, sIdle(C.t, { ...SLAP1, hd: [0, .2, 0] }), 'i'], [2.4, sIdle(C.t, { ...SLAP1, hd: [0, .18, 0] })]], lt);
    C.S(P, COCKY);
    const a = C.t - T.slap; E.mortar.position.y = MORTAR[1] + .025 * bump(a, .14); E.limes.forEach((l, i) => { l.position.y = l.userData.home.y + .03 * bump(a - i * .02, .18); });
    C.Y(yRest(C.t), DEAD);
    const u = u01(lt, 0, 2.4, 'lin');
    C.camera({ p: [lerp(3.3, 3.05, u), lerp(1.55, 1.48, u), lerp(3.05, 2.8, u)], t: [-.12, 1.3, -.25], fov: 43, ap: 1.4, focus: 4.0, shake: a > 0 && a < .12 ? .12 : 0 });
    C.postO.fade = clamp(lt / .5, 0, 1);
  });
  // ===== 2. cocky (2.4-3.9): low angle, neck crack, thumb to chest =====
  S(2.4, 3.9, 'cocky', (lt) => {
    const nk = (x) => sIdle(C.t, { hd: [0, .1, x] });
    const THUMB = sIdle(C.t, { hR: [-.12, 1.5, .3], eR: [-1, -.5, -.2], gR: [.9, 0, 0], wR: [0, 0, -.6], hd: [.1, .12, -.05] });
    C.S(KS([[0, nk(0)], [.25, nk(.3), 'o'], [.45, nk(.28)], [.65, nk(-.3), 'o'], [.85, nk(-.28)], [1.1, THUMB, 'back'], [1.5, THUMB]], lt), keyFace([[0, COCKY], [.25, { ...COCKY, eoL: .2 }], [.6, COCKY], [1.1, { ms: .75, bl: .4, br: -.2, bh: .35, teeth: 1, lid: .1 }]], lt));
    C.Y(yRest(C.t), DEAD);
    C.camera({ p: [1.12, 1.15, -.68 - .04 * lt], t: [.15, 1.88, .62], fov: 32, ap: 2.2 });
  });
  // ===== 3. the chili chart (3.9-5.0): taps level 5, then taps the air above it =====
  S(3.9, 5.0, 'chart', (lt) => {
    const top5 = { hR: [-.43, 1.13, .32], eR: [-1, -.4, .1], gR: [1, 1, 0], wR: [0, 0, 0] }, up = (y) => ({ hR: [-.42, 1.13 + y, .32], eR: [-1, -.4, .1], gR: [1, 1, 0] }), sp = { sp: [-.15, .14, 0], hd: [-.2, .25, 0] };
    const tk = (t0) => [[t0 - 3.9 - .1, sIdle(C.t, { ...sp, ...up(.06) }), 'io'], [t0 - 3.9, sIdle(C.t, { ...sp, ...top5 }), 'i']];
    C.S(KS([[0, sIdle(C.t, { ...sp, ...up(.25) })], ...tk(T.tap[0]), ...tk(T.tap[1]), [T.air[0] - 3.9 - .12, sIdle(C.t, { ...sp, ...up(.36) }), 'io'], [T.air[0] - 3.9, sIdle(C.t, { ...sp, ...up(.27) }), 'i'], [T.air[1] - 3.9 - .08, sIdle(C.t, { ...sp, ...up(.34) }), 'io'], [T.air[1] - 3.9, sIdle(C.t, { ...sp, ...up(.27) }), 'i'], [1.1, sIdle(C.t, { ...sp, ...up(.29) })]], lt), COCKY);
    C.Y(yRest(C.t), DEAD);
    const a = Math.max(C.t - T.tap[0], 0), b = Math.max(C.t - T.tap[1], 0); E.chart.rotation.x = .05 * ring(a, 30, 9) + .05 * ring(b, 30, 9);
    C.camera({ p: [1.15, 1.2, 1.12], t: [.6, 1.14, .2], fov: 40, ap: 2.4, focus: 1.05 });
  });
  // ===== 4. granny offers ONE chili (5.0-6.5) =====
  const CHILI = { hL: [.38, 1.3, .3], eL: [1, -.6, -.1], gL: [.72, 0, 0], wL: [0, -.4, .3] };
  S(5.0, 6.5, 'one-chili', (lt) => {
    C.chili.visible = lt > .25; C.chiliAim = { dir: [-.25, 1, .15] };
    C.Y(KY([[0, yRest(C.t)], [.3, yRest(C.t, { hL: [.2, .9, .3] })], [T.chiliUp - 5.0, yRest(C.t, CHILI), 'back'], [1.5, yRest(C.t, { ...CHILI, hL: [.38, 1.32, .3] })]], lt), keyFace([[0, DEAD], [.9, DEAD], [1.0, { lid: .06, eo: .1 }], [1.12, DEAD]], lt));
    C.S(sIdle(C.t), COCKY);
    C.camera({ look: 'yai', off: [.1, -.03, 0], rel: [.28, .02, 1.12 - .05 * lt], fov: 40, ap: 2.6 });
  });
  // ===== 5. he laughs, thumps his chest twice, ten fingers (6.5-8.3) =====
  S(6.5, 8.3, 'laugh', (lt) => {
    const L = (o) => sIdle(C.t, { hd: [0, -.28, 0], sp: [0, -.16, 0], ...o });
    const wv = (k) => L({ hR: [-.32 + .12 * k, 1.42, .38], eR: [-1, -.4, -.1], gR: [0, 0, .5], wR: [0, 0, .3 * k] });
    const TH = L({ hR: [-.1, 1.38, .3], eR: [-1, -.3, -.3], gR: [1, 0, 0], hd: [0, -.05, 0], sp: [0, -.12, 0] }), TH0 = { ...TH, hR: [-.22, 1.46, .44] };
    const TEN = L({ hL: [.6, 2.08, .14], hR: [-.6, 2.08, .14], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [0, 0, 1], gR: [0, 0, 1], hd: [0, .02, 0], sp: [0, -.12, 0] });
    C.S(KS([[0, sIdle(C.t)], [.25, wv(0), 'o'], [.38, wv(1)], [.5, wv(-1)], [.62, wv(1)], [.74, wv(-1)], [T.thump[0] - 6.5 - .14, TH0, 'io'], [T.thump[0] - 6.5, TH, 'i'], [T.thump[1] - 6.5 - .12, TH0, 'o'], [T.thump[1] - 6.5, TH, 'i'], [T.ten - 6.5 + .12, TEN, 'back'], [1.8, TEN]], lt),
      keyFace([[0, COCKY], [.2, { happy: 1, mo: 1.1, mw: 1.05, bh: .5, teeth: 1 }], [1.0, { happy: 1, mo: 1.2, mw: 1.05, bh: .5, teeth: 1 }], [1.1, { ms: .8, bl: .5, br: .5, teeth: 1, bh: .1 }], [1.8, { ms: .8, bl: .5, br: .5, teeth: 1, bh: .1 }]], lt));
    C.Y(yRest(C.t, CHILI), DEAD); C.chili.visible = true; C.chiliAim = { dir: [-.25, 1, .15] };
    C.camera({ p: [.5, 1.72, -1.05], t: [.13, 1.82, .6], fov: 36, ap: 2.6, focus: 1.75 });
  });
  // ===== 6. over his shoulder: granny slowly lowers the chili (8.3-9.7) =====
  const TENh = sIdle(0, { hL: [.6, 2.08, .14], hR: [-.6, 2.08, .14], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [0, 0, 1], gR: [0, 0, 1], hd: [0, .02, 0], sp: [0, -.12, 0] });
  S(8.3, 9.7, 'ots', (lt) => {
    C.S(KS([[0, TENh], [.35, CROSS(C.t), 'io']], lt), { ms: .7, bl: .4, br: .1, bh: .2, lid: .2 });
    const low = u01(lt, .2, 1.0); C.chili.visible = true; C.chiliAim = { dir: [-.25, 1, .15] };
    C.Y(yRest(C.t, { hL: L3(CHILI.hL, [.2, .86, .3], low), eL: CHILI.eL, gL: CHILI.gL, wL: CHILI.wL, hd: [0, -.12 + .12 * low, 0] }), DEAD);
    C.camera({ p: [.98, 2.22, 1.55], t: [.3, 1.5, -.5], fov: 26, ap: 3.6, focus: lerp(1.1, 2.3, u01(lt, .1, .5)) });
  });
  // ===== 7. THE SWITCH (9.7-11.0): glasses flash, crash push-in, music dies =====
  S(9.7, 11.0, 'switch', (lt) => {
    const sw = C.t >= T.glint, pu = u01(C.t, T.glint, T.glint + .12, 'snap');
    C.Y(yRest(C.t, { hd: [0, -.02 - .04 * pu, 0], sp: [0, .2 - .04 * pu, 0] }), sw ? SER : DEAD);
    C.S(CROSS(C.t), { ms: .7, bl: .4, br: .1, bh: .2, lid: .2 });
    C.camera({ look: 'yai', off: [0, .01, 0], rel: [.03, .03, lerp(1.05, .7, pu) - .03 * u01(lt, .3, 1.3)], fov: 28, ap: 2.6, shake: sw && C.t < T.glint + .13 ? .28 : 0, hand: sw ? 1.4 : .7 });
    C.postO.expo = sw ? lerp(1, .9, pu) : 1;
  });
  // ===== 8. ONE hand hoists a sack bigger than her and pours it all in (11.0-12.6) =====
  S(11.0, 12.6, 'sack', (lt) => {
    const up = { hR: [-.12, 1.9, .16], eR: [-1, -.3, -.2], gR: [.35, 0, .5], wR: [0, 0, 0] };
    C.Y(KY([[0, yRest(C.t, { hR: [-.3, .98, .2], eR: [-1, -.3, -.4], gR: [.35, 0, .5], hL: ML, eL: [1, -.2, -.3] })], [T.sackUp - 11.0, yRest(C.t, { ...up, hL: ML, eL: [1, -.2, -.3], sp: [.12, .1, 0], hd: [.42, -.08, 0] }), 'back'], [1.6, yRest(C.t, { ...up, hL: ML, eL: [1, -.2, -.3], sp: [.12, .12, 0], hd: [.42, -.08, 0] })]], lt), SER);
    C.sackK = { sw: 1 - .6 * u01(lt, .5, .9), tip: lerp(.75, 1.15, u01(C.t, T.pour0 - .15, T.pour0 + .1, 'o')) };
    C.pourK = C.t >= T.pour0 ? (C.t - T.pour0) / (T.pour1 - T.pour0) : -1;
    const fillK = u01(C.t, T.pour0, T.pour1, 'lin'); E.mortarStuff.material.color.set('#a8c86a').lerp(new THREE.Color('#c0201a'), fillK); E.mortarStuff.position.y = .15 + .03 * fillK;
    C.S(sIdle(C.t, { hL: [.42, 1.6, .2], hR: [-.42, 1.6, .2], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [.3, 0, .6], gR: [.3, 0, .6] }), { mo: .5, mw: .7, eo: 1.2, ps: .7, bh: .6 });
    C.camera({ p: [2.2, 1.35, .45], t: [.24, 1.62, -.3], fov: 46, ap: 1.6, focus: 2.1 });
  });
  // ===== 9. his grin cracks (12.6-13.6) =====
  S(12.6, 13.6, 'sweat', (lt) => {
    E.mortarStuff.material.color.set('#c0201a'); E.mortarStuff.position.y = .18;
    const g = bump(C.t - T.gulp + .05, .22);
    C.S(sIdle(C.t, { hL: [.4, 1.3, .2], hR: [-.4, 1.3, .2], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [.5, 0, .3], gR: [.5, 0, .3], hd: [0, .14 + .05 * g, 0] }),
      keyFace([[0, { ms: .5, bl: .2, br: -.1, bh: .2, sweat: .3 }], [.3, { ms: .25, bl: -.1, br: -.2, bh: .4, sweat: 1, px: .5, py: .4 }], [.5, { ms: .15, bl: -.25, br: -.25, bh: .5, sweat: 1.2, px: -.4, py: .3 }], [T.gulp - 12.6, { ms: 0, mo: .08, bl: -.3, br: -.3, bh: .6, sweat: 1.4, eo: 1.15, ps: .8 }], [1.0, { ms: .1, bl: -.3, br: -.3, bh: .6, sweat: 1.5, eo: 1.15, ps: .8 }]], lt));
    C.Y(yRest(C.t, { hL: ML, eL: [1, -.2, -.3], gL: [.8, 0, 0] }), SER);
    C.camera({ look: 'suea', off: [0, -.02, 0], rel: [.22, .0, -.82], fov: 27, ap: 2.8, hand: 1.2 });
  });
  // ---------- pound FX shared by the pound shots ----------
  const hitFx = (t) => {
    let jolt = 0; for (const [i, h] of T.P.entries()) { const a = t - h; if (a < 0) continue; const s = [.5, .7, 1, 1.3][i]; jolt += s * bump(a, .16); if (a < .9) E.dust(i * 8, 8, V3(MORTAR[0], COUNTER - .1, MORTAR[2] + .2), a, { speed: .5 * s, up: .3, size: .12 * s, life: .55, seed: 3 + i, grow: .5 }); }
    E.mortar.position.y = MORTAR[1] + .018 * jolt; E.cart.position.y = .012 * jolt; E.limes.forEach((l, i) => { l.position.y = l.userData.home.y + .05 * jolt * (1 + i * .3); l.position.x = l.userData.home.x + .02 * Math.max(0, t - T.P[0]) * (i - 1); });
    E.chart.rotation.z = .04 * jolt; E.mortarStuff.material.color.set('#c0201a'); E.mortarStuff.position.y = .18; C.pestle.visible = true; E.freePestle.visible = false;
    return jolt;
  };
  // ===== 10. pound, pound, pound (13.6-15.4) =====
  S(13.6, 15.4, 'pound', (lt) => {
    const j = hitFx(C.t);
    C.Y(yPound(C.t, T.P.slice(0, 3)), SER);
    C.S(sIdle(C.t, { hL: [.4, 1.3, .2], hR: [-.4, 1.3, .2], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [.5, 0, .3], gR: [.5, 0, .3], pel: [.02, SH - .02 - .01 * j, 0] }), { ms: .1, bl: -.3, br: -.3, bh: .6, sweat: 1.5, eo: 1.15, ps: .8, px: .3 });
    C.camera({ p: [1.9, 1.45, .28], t: [.28, 1.3, -.38], fov: 40, ap: 1.8, focus: 1.75, shake: .6 * j });
  });
  // ===== 11. top-down into the mortar (15.4-16.5) =====
  S(15.4, 16.5, 'topdown', (lt) => {
    const j = hitFx(C.t);
    C.Y(yPound(C.t, [T.P[3]], 1.62), SER);
    C.S(sIdle(C.t), { bl: -.3, br: -.3, sweat: 1.5 });
    const a = C.t - T.P[3]; if (a > 0) E.dust(40, 14, V3(MORTAR[0], MORTAR[1] + .2, MORTAR[2]), a, { speed: .7, up: .5, size: .06, life: .5, seed: 9, col: 0xd8301e, grow: .3 });
    C.camera({ p: [MORTAR[0] + .05, 2.55, MORTAR[2] + .06], t: [MORTAR[0], MORTAR[1], MORTAR[2]], up: [0, 0, -1], fov: 40, ap: 1.4, focus: 1.5, shake: .5 * j });
  });
  // ===== 12. the MEGA pound (16.5-17.9): hit-stop, shock ring, cracks, his mohawk flattens =====
  S(16.5, 17.9, 'mega', (lt0) => {
    const hs = T.big - 16.5, lt = lt0 < hs ? lt0 : lt0 < hs + .1 ? hs : lt0 - .1, t = 16.5 + lt, a = lt0 - hs, a2 = lt0 - hs - .1;
    const { y } = pound(t, [T.big], 1.82, 1.21);
    C.Y(yRest(t, { hR: [-.03, y, .44 - .1 * (y - 1.21)], rkR: [0, -1, .03], eR: [-1, -.3, -.2], gR: [.95, 0, 0], hL: ML, eL: [1, -.2, -.3], gL: [.8, 0, 0], sp: [0, a > 0 ? .34 : .14, 0], hd: [0, a > 0 ? -.2 : -.3, 0], pel: [0, YH - .025 - (a > 0 ? .03 : 0), -.01] }), SER);
    C.pestle.visible = true; E.freePestle.visible = false;
    const blow = a > 0 ? u01(a2, 0, .12, 'o') : 0;
    C.S(sIdle(t, { pelR: [.04, -.04 - .2 * blow, .02], sp: [0, -.07 - .25 * blow, 0], hd: [0, .04 - .3 * blow, 0], hL: [.35, 1.35 + .35 * blow, .3], hR: [-.35, 1.35 + .35 * blow, .3], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [.2, 0, .6], gR: [.2, 0, .6] }), blow > .3 ? { eo: .05, mo: .6, teeth: 1, bl: -.3, br: -.3, sweat: 2 } : { bl: -.3, br: -.3, sweat: 1.5, eo: 1.15, ps: .8 });
    if (blow > 0) { C.suea.hawk.rotation.x = -.5 * blow; C.suea.hawk.scale.set(1, 1 - .45 * blow, 1); }
    if (a > 0) {
      E.mortar.position.y = MORTAR[1] + .03 * bump(a2, .2); E.cart.position.y = .05 * bump(a2, .25); E.mortarStuff.material.color.set('#c0201a'); E.mortarStuff.position.y = .18;
      E.crack.visible = true; E.crack.position.set(.2, .012, .1); const cs = 4.2 * u01(a, 0, .1, 'snap'); E.crack.scale.set(cs, cs, 1);
      if (a2 > 0 && a2 < .8) { E.ring.visible = true; E.ring.position.set(.2, .06, 0); const s = 1 + 18 * a2; E.ring.scale.set(s, s, 1); E.ring.material.opacity = 1 - a2 / .8; }
      if (a2 > 0) E.dust(0, 40, V3(.2, 0, .1), a2, { speed: 3.2, up: .6, size: .45, life: 1.2, seed: 17, ring: .9, grow: .5 });
      const w = ring(a2, 14, 3); E.bulbs.rotation.x = .05 * w; E.canopy.rotation.z = .08 * w; E.umb.rotation.x = .03 * w;
      E.stools.forEach((s, i) => { s.position.y = .12 * bump(a2 - i * .03, .3); s.rotation.z = .2 * bump(a2 - i * .03, .3) * (i % 2 ? 1 : -1); });
      E.limes.forEach((l, i) => { l.position.y = l.userData.home.y + .2 * bump(a2 - i * .02, .4); l.position.x = l.userData.home.x + .15 * u01(a2, 0, .4) * (i - 1); });
      E.chart.rotation.x = -.2 * u01(a2, 0, .15) + .06 * ring(a2, 20, 5);
    }
    C.camera({ p: [3.4, .5, .27], t: [.2, 1.2, .27], fov: 52, ap: 1.4, focus: 3.3, shake: a > 0 && a < .3 ? .9 * Math.exp(-6 * Math.max(0, a2)) : 0 });
    if (a > 0 && a < .2) C.postO.expo = 1.15 - .75 * a;
  });
  // ---------- the plate (slides in at 18.0, stays) ----------
  const plateAt = (t) => { const u = u01(t, T.slide, T.slide + .38, 'o'); return V3(.28, COUNTER, lerp(-.06, .26, u)); };
  const steam = (t, p) => { for (let k = 0; k < 6; k++) E.dust(60 + k * 2, 2, p.clone().add(V3(0, .1, 0)), ((t * .55 + k / 6) % 1) * 1.4, { speed: .05, up: .55, size: .035, life: 1.4, seed: 70 + k, col: 0xf2eaf0, grow: .7 }); };
  const PUSH = (t) => { const p = plateAt(t); return { hL: [-.0, (COUNTER + .06 - .3) / .82, (p.z - .16 + .58) / .82], eL: [1, -.4, -.3], gL: [.3, 0, .2], wL: [0, 0, 0] }; };
  // ===== 13. SILENT BEAT (17.9-20.1): the glowing plate slides in; he stares =====
  S(17.9, 20.1, 'plate', (lt) => {
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t)); steam(C.t, C.plate.position);
    const pu = u01(C.t, T.slide - .05, T.slide + .38), back = u01(C.t, T.slide + .45, T.slide + .8);
    C.Y(yRest(C.t, mixPose(PUSH(C.t), { hL: [.15, .73, .3] }, back, yb)), { lid: .1 });
    C.S(sIdle(C.t * .5, { hL: [.36, 1.1, .1], hR: [-.36, 1.1, .1], hd: [0, .32, 0], sp: [0, .05, 0] }), keyFace([[0, { bl: -.3, br: -.3, bh: .5, sweat: 1, eo: 1.1, ps: .8, py: .6 }], [1.3, { bl: -.3, br: -.3, bh: .5, sweat: 1.4, eo: 1.15, ps: .7, py: .7 }], [2.2, { bl: -.35, br: -.35, bh: .6, sweat: 1.8, eo: 1.2, ps: .65, py: .7, ms: -.1 }]], lt));
    C.camera({ p: [2.3, 1.3, .48], t: [.22, 1.36, .4], fov: 46, ap: 2.2, focus: lerp(2.05, 2.2, u01(lt, 1.05, 1.5)), hand: .35 });
  });
  // ===== 14. bravado: one forkful (20.1-21.5) =====
  const FORK0 = { hR: [-.14, .98, .4], eR: [-1, -.4, .2], gR: [.95, 0, 0], rkR: [.1, -.6, .8] };
  const FORK1 = { hR: [-.14, 1.56, .3], eR: [-1, -.6, 0], gR: [.95, 0, 0], rkR: [.15, .55, -.82] };
  const bt = T.bite - 20.1;
  const bf = (lt, chew) => lt < bt ? keyFace([[0, { ms: .45, bl: .3, br: -.2, bh: .3, sweat: 1, lid: .15 }], [.3, { ms: .45, bl: .3, br: -.2, bh: .3, sweat: 1, lid: .15 }], [bt - .12, { mo: .9, mw: .9, teeth: 1, bl: .3, br: .3, sweat: 1 }], [bt, { mo: .05, ms: .3, bl: .3, br: .2, sweat: 1 }]], lt)
    : lt < 1.1 ? { mo: .28 * chew, ms: .3, bl: .25, br: .15, sweat: 1 } : keyFace([[1.1, { ms: .3, bl: .25, br: .15, sweat: 1 }], [1.22, { ms: 0, eo: 1.2, ps: .6, bh: .3, sweat: 1.2 }], [1.4, { ms: -.1, eo: 1.25, ps: .5, bh: .4, sweat: 1.3 }]], lt);
  S(20.1, 21.5, 'bite', (lt) => {
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t)); steam(C.t, C.plate.position); C.fork.visible = true; C.fork.userData.bit.visible = C.t < T.bite + .03;
    const B = (o, x = 0) => sIdle(C.t, { hd: [0, .1 + x, 0], sp: [0, .05, 0], hL: [.33, 1.06, .02], ...o });
    const chew = T.chew.reduce((s, h) => s + bump(C.t - h + .09, .18), 0);
    C.S(KS([[0, B(FORK0, .15)], [.3, B(FORK0, .2)], [T.bite - 20.1 - .05, B(FORK1, -.06), 'io'], [T.bite - 20.1 + .1, B(FORK1, -.1)], [T.bite - 20.1 + .4, B({ ...FORK0, hR: [-.25, 1.1, .3] }), 'io'], [1.4, B({ ...FORK0, hR: [-.25, 1.1, .3] })]], lt),
      bf(lt, chew));
    C.Y(yRest(C.t), { lid: .1 });
    C.camera({ look: 'suea', off: [.03, -.1, -.12], rel: [.75, .0, -.85], fov: 44, ap: 2.4 });
  });
  // ===== 15. the face flip (21.5-22.5): red head, eyes pop, steam from the ears =====
  S(21.5, 22.5, 'flip', (lt) => {
    const f = u01(C.t, T.flip, T.flip + .12, 'snap'), sh = Math.sin(C.t * 47) * .012 * f;
    C.heat = u01(C.t, T.flip - .02, T.flip + .25);
    C.S(sIdle(C.t, { hd: [sh, .1 - .06 * f, sh], hL: [.36, 1.2, .2], hR: [-.36, 1.2, .2], eL: [1, -.6, -.3], eR: [-1, -.6, -.3], gL: [.1, 0, 1], gR: [.1, 0, 1] }), C.t < T.flip ? { mo: 0, ms: -.1, eo: 1.25, ps: .5, bh: .4, sweat: 1.3 } : { eo: 1.35, ps: .38, bh: 1, shock: 1, sweat: 2.5, tear: .5 + .3 * f, mo: .55, mw: .9, teeth: 2, nb: 1 });
    if (C.t > T.flip) { const e = C.suea.hg; for (const s of [1, -1]) { const p = e.localToWorld(V3(s * .14, .0, -.01)); for (let k = 0; k < 4; k++) E.dust(70 + (s > 0 ? 0 : 8) + k * 2, 2, p, ((C.t - T.flip) * 1.6 + k / 4) % .5, { speed: .12, up: .3, size: .06, life: .5, seed: 80 + k + s, col: 0xffffff, grow: 2 }); } }
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t)); C.Y(yRest(C.t), { lid: .1 });
    C.camera({ look: 'suea', off: [0, -.02, 0], rel: [.05, .02, -lerp(.95, .52, f)], fov: 28, ap: 2.6, shake: f > 0 && f < 1 ? .25 : .06, hand: 1.6 });
  });
  // ===== 16. FIRE (22.5-24.6): head back, a column of fire into the sky; granny does not react =====
  const fireOn = (t) => t >= T.fire && t < T.fireEnd;
  S(22.5, 24.6, 'fire', (lt) => {
    const hb = u01(C.t, 22.5, T.fire, 'o'), a = C.t - T.fire, sink = a > 0 ? .1 * u01(a, 0, .1, 'o') - .03 * u01(a, .2, .8) : 0;
    C.heat = 1;
    C.S(sIdle(C.t, { pel: [.02, SH - .02 - sink, 0], pelR: [.04, -.12 * hb, .02], sp: [0, -.07 - .25 * hb, 0], hd: [0, -1.0 * hb, 0], hL: [.55, 1.05, .2], hR: [-.55, 1.05, .2], eL: [1, -.3, -.3], eR: [-1, -.3, -.3], gL: [.05, 0, 1], gR: [.05, 0, 1], fL: [.24, SA, .05], fR: [-.24, SA, -.02], kL: [.6, 0, 1], kR: [-.6, 0, 1] }), { eo: .05, mo: 1.5, mw: 1.0, teeth: 1, bl: .5, br: .5, sweat: 1, tear: .8, nb: 1 });
    C.Y(yRest(C.t), { lid: .12, glint: a > 0 ? .55 : 0 });
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t));
    if (a > 0) { E.crack.visible = true; E.crack.position.set(.15, .012, .7); E.crack.scale.set(2.2, 2.2, 1); E.dust(0, 24, V3(.15, 0, .7), a, { speed: 1.8, up: .4, size: .35, life: .9, seed: 31, ring: .3, grow: .5 });
      const w = ring(a, 12, 2.5); E.bulbs.rotation.x = .06 * w; E.canopy.rotation.z = .1 * w; }
    C.after = () => { if (!fireOn(C.t)) return; const m = C.mouthS(), up = V3(0, 1, 0), fl = 1 + .12 * Math.sin(C.t * 41) + .08 * Math.sin(C.t * 67);
      C.trail(E.fire, m, up, .42 * fl, Math.min(16, 60 * a), .9); C.trail(E.fire2, m, up, .75 * fl, Math.min(5, 30 * a), .4); C.bill(glowS, m.clone().add(V3(0, .06, 0)), .6 * fl, .9);
      fxL.position.copy(m).add(V3(.2, .6, -.6)); fxL.distance = 9; fxL.intensity = 30 * fl; };
    C.camera({ p: [2.5, .6, -.1], t: [.2, 2.1, .55], fov: 58, ap: 1.2, focus: 2.6, shake: a > 0 && a < .4 ? .35 * Math.exp(-4 * a) + .05 : .04 });
  });
  // ===== 17. it bursts into a CHILI-shaped firework (24.6-25.7) =====
  const BURST = V3(.4, 21, .2);
  S(24.6, 25.7, 'firework', (lt) => {
    const a = C.t - T.burst, rise = u01(C.t, 24.6, T.burst, 'o'), ball = V3(lerp(.2, BURST.x, rise), lerp(7, BURST.y, rise), lerp(.65, BURST.z, rise));
    C.heat = 1; C.S(sIdle(C.t, { hd: [0, -1.0, 0], sp: [0, -.32, 0] }), { eo: .05, mo: 1.2, teeth: 1, nb: 1 });
    C.Y(yRest(C.t), { lid: .12 });
    C.camera({ p: [1.25, 1.1, 4.6], t: [.4, 17.5, .3], fov: 50, ap: .4, focus: 22, hand: .6 });
    E.key.intensity = 1.6; E.hemi.intensity = 1.2;
    C.after = () => {
      if (a < 0) { C.trail(E.fire, ball, V3(0, -1, 0), .7, 7, .95); C.bill(glowS, ball, 2.2, 1); return; }
      const R = 3.3 * (1 - Math.exp(-a * 6)), right = V3(1, 0, 0).applyQuaternion(C.cam.quaternion), upv = V3(0, 1, 0).applyQuaternion(C.cam.quaternion);
      C.sparks.forEach((s, i) => { const p = CHILI_PTS[i]; s.visible = true; s.position.copy(BURST).addScaledVector(right, (p[0] + .12) * R).addScaledVector(upv, (p[1] + .05) * R - .9 * a * a); s.scale.setScalar(1.5 + .4 * Math.sin(i * 1.7 + C.t * 30)); s.material.opacity = Math.min(1, a * 10) * (1 - u01(a, .45, .7)); });
      if (a < .2) C.bill(glowS, BURST, 6 * (1 - a / .2) + 1, 1);
      fxL.position.copy(BURST).add(V3(0, -8, 3)); fxL.distance = 60; fxL.intensity = 400 * Math.exp(-4 * a);
    };
  });
  // ===== 18. aftermath (25.7-27.7): he sits in smoke; granny holds out her palm =====
  const SIT = { pel: [0, .5, -.05], pelR: [0, .1, 0], sp: [0, .55, 0], hd: [0, .3, 0], fL: [.24, SA, .42], fR: [-.24, SA, .4], fLr: [.25, 0, 0], fRr: [-.25, 0, 0], kL: [.4, .5, 1], kR: [-.4, .5, 1], hL: [.24, .64, .44], hR: [-.24, .64, .44], eL: [1, -.3, 0], eR: [-1, -.3, 0], gL: [.25, 0, .1], gR: [.25, 0, .1] };
  const PALM = { hL: [.34, .9, .52], eL: [1, -.6, -.2], gL: [.05, 0, .3], wL: [-1.5, 0, 0] };
  S(25.7, 27.7, 'aftermath', (lt) => {
    C.place('suea', [1.05, 0, 1.25], -.6); C.soot = 1; C.suea.hawk.material.color.set('#262026'); C.suea.hawk.scale.set(1.25, .5, 1.15); C.suea.hawk.rotation.x = -.15;
    const c = C.t - T.cough, ck = bump(c + .05, .25), br = Math.sin(C.t * 1.3) * .01;
    C.S({ ...SIT, sp: [0, .55 - .25 * ck + br, 0], hd: [0, .3 - .35 * ck, 0] }, { eo: .85, lid: .45, ps: .7, mo: .3 + .5 * ck, mw: .6, tear: .9, gloom: 1, sweat: .5, nb: 1 });
    const hs = C.suea.hg.localToWorld(V3(0, .14, -.02)), m = C.mouthS();
    for (let k = 0; k < 6; k++) E.dust(k * 3, 3, hs, ((C.t * .5 + k / 6) % 1) * 1.6, { speed: .08, up: .8, size: .12, life: 1.6, seed: 40 + k, col: 0x6a6070, grow: 1.4 });
    if (c > 0) E.dust(30, 6, m, c, { speed: .25, up: .25, size: .1, life: .8, seed: 55, col: 0x3a3438, grow: 1.6 });
    C.Y(KY([[0, yRest(C.t)], [T.palm - 25.7 - .3, yRest(C.t), 'io'], [T.palm - 25.7, yRest(C.t, { ...PALM, sp: [0, .3, 0], hd: [.25, -.12, 0] }), 'back'], [2, yRest(C.t, { ...PALM, sp: [0, .3, 0], hd: [.25, -.12, 0] })]], lt), { lid: .1 });
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t));
    E.crack.visible = true; E.crack.position.set(.2, .012, .1); E.crack.scale.set(4.2, 4.2, 1);
    C.after = () => { if (c > .1 && c < 1.2) { const k = c - .1; E.ring.visible = true; E.ring.quaternion.copy(C.cam.quaternion); E.ring.position.copy(m).add(V3(.05 * k, .45 * k, .1 * k)); const s = .1 + .22 * k; E.ring.scale.set(s, s, 1); E.ring.material.opacity = .7 * (1 - k / 1.1); E.ring.material.color.setHex(0x9a90a0); } };
    C.camera({ p: [.55, 1.35, 4.4], t: [.62, 1.2, .5], fov: 40, ap: 1.6, focus: 3.2, hand: .5 });
  });
  // ===== 19. button: she snacks on a raw chili, happy (27.7-30.0) =====
  const EAT0 = { hL: [.22, 1.15, .32], eL: [1, -.6, -.2], gL: [.72, 0, 0], wL: [0, -.4, .3] }, EAT1 = { hL: [.14, 1.3, .4], eL: [1, -.7, 0], gL: [.72, 0, 0], wL: [-.5, -.6, .9] };
  S(27.7, 30.0, 'button', (lt) => {
    const inMouth = C.t > T.snack, gone = C.t > T.crunch[1];
    C.chili.visible = !gone; C.chili.scale.set(1, 1, inMouth ? .55 : 1); C.chiliAim = { p: C.mouthY(), k: .45 * u01(C.t, T.snack - .2, T.snack) };
    const chew = T.crunch.reduce((s, h) => s + bump(C.t - h + .08, .2), 0);
    C.Y(KY([[0, yRest(C.t, EAT0)], [T.snack - 27.7, yRest(C.t, { ...EAT1, hd: [.1, -.2, 0] }), 'io'], [T.crunch[0] - 27.7, yRest(C.t, { ...EAT1, hd: [.1, -.2, 0] })], [T.crunch[1] - 27.7 + .2, yRest(C.t, { hL: [.15, .73, .3] }), 'io'], [2.3, yRest(C.t, { hL: [.15, .73, .3], hd: [0, -.15, 0] })]], lt),
      C.t < T.snack - .1 ? { lid: .1 } : C.t < T.happy ? { lid: .1, mo: inMouth && !gone ? .35 : .22 * chew, mw: .8 } : { happy: 1, ms: .55, blush: .9, mo: .2 * chew });
    C.S({ ...SIT, sp: [0, .55, 0] }, { eo: .85, lid: .45 }); C.place('suea', [1.05, 0, 1.25], -.6); C.soot = 1;
    C.plate.visible = true; C.plate.position.copy(plateAt(C.t));
    C.camera({ look: 'yai', off: [.04, -.03, 0], rel: [-.36, .0, .74 - .04 * lt], fov: 44, ap: 2.4, hand: .4 });
    C.postO.fade = 1 - u01(lt, 1.95, 2.3);
  });
  return shots;
}
