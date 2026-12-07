// Cast of "ส้มตำยายจุก": Yai Juk (tiny deadpan som tam granny with round glasses and a bun) and Suea (huge cocky mohawk tough guy)
import * as THREE from 'three';
import { makeCharacter, toon, idMat, tag, V3, toonGrad } from '../../core/body.js';
import { canvasTex, tube, maskSphere, basePose } from '../../core/parts.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tm = (tex, o = {}) => new THREE.MeshToonMaterial({ map: tex, gradientMap: toonGrad(), ...o });

// ---------------- Yai Juk ----------------
export function makeYai() {
  const skin = '#d9a27c';
  const blouse = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#f2c4cc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) {
      const x = rnd(i * 3.1) * w, y = 18 + rnd(i * 7.3) * (h - 18), r = 5 + rnd(i) * 4;
      c.fillStyle = ['#d9536f', '#ffffff', '#ef8f3a'][i % 3];
      for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; c.beginPath(); c.arc(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .52, 0, 7); c.fill(); }
      c.fillStyle = '#f7d046'; c.beginPath(); c.arc(x, y, r * .35, 0, 7); c.fill();
    }
    c.fillStyle = '#fbf3ea'; c.fillRect(0, 0, w, 12); for (let x = 0; x < w; x += 14) { c.beginPath(); c.arc(x + 7, 12, 7, 0, Math.PI); c.fill(); } // lace collar (canvas top = neck)
  });
  const skirt = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#6b2343'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) for (let k = 0; k < 14; k++) { const x = k * w / 14 + (r % 2) * 18, y = 40 + r * 52; c.fillStyle = '#c99a3c'; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 10, y); c.lineTo(x, y + 14); c.lineTo(x - 10, y); c.fill(); c.fillStyle = '#3d1328'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    c.fillStyle = '#c99a3c'; c.fillRect(0, h - 46, w, 10); c.fillRect(0, h - 26, w, 6); // hem border (canvas bottom = hem)
    // apron over the front (u .5 = front)
    const x0 = w * .34, x1 = w * .66; c.fillStyle = '#2f7a58'; c.fillRect(x0, 0, x1 - x0, h * .56);
    c.fillStyle = '#f3efe2'; c.fillRect(x0, h * .56 - 8, x1 - x0, 8); c.fillRect(x0, 0, 6, h * .56); c.fillRect(x1 - 6, 0, 6, h * .56);
    c.fillStyle = '#28684b'; c.fillRect(w * .42, h * .22, w * .16, h * .14); c.fillStyle = '#f3efe2'; c.fillRect(w * .42, h * .22, w * .16, 5);
    c.fillStyle = '#e84a3a'; c.beginPath(); c.ellipse(w * .5, h * .12, 22, 9, -.4, 0, 7); c.fill(); c.fillStyle = '#3f9a4a'; c.fillRect(w * .5 + 16, h * .12 - 16, 5, 12); // chili badge
  });
  const M = { skin: toon(skin), shirt: tm(blouse, { side: THREE.DoubleSide }), skirt: tm(skirt, { side: THREE.DoubleSide }), hair: toon('#e4e0d8'), shoe: toon('#3a2a2e'), pin: toon('#8a5a2a'), flower: toon('#e0384a'), fcen: toon('#f7d046') };
  const I = { skin: idMat(), shirt: idMat(true, { side: THREE.DoubleSide }), skirt: idMat(true, { side: THREE.DoubleSide }), hair: idMat(), shoe: idMat(), pin: idMat() };
  const S = {
    name: 'yai', th: .38, sn: .35, ankle: .07, t1: .13, t2: .13, t3: .19, shDrop: .035, neck: .06, shW: .15, hipW: .09, ua: .25, fa: .23, handScale: 1.06,
    torso: { crotch: .09, hipW: .155, hipD: .115, waistW: .14, waistD: .115, chestUp: .04, chestW: .15, chestD: .115, shW: .125, shD: .085, neckW: .04 },
    arm: { pts: [[0, .046], [.05, .047], [.13, .04], [.25, .033], [.31, .035], [.48, .025]], flatX: .94, bw: .07, cz: [[0, 0], [.13, .004], [.25, 0], [.48, 0]] },
    leg: { pts: [[0, .075], [.1, .072], [.28, .058], [.38, .047], [.47, .05], [.64, .036], [.73, .032]], deep: 1.05, bw: .07, cz: [[0, 0], [.38, .004], [.5, -.01], [.73, 0]] },
    head: { r: .165, w: .98, d: .98, hTop: 1.0, hBot: 1.0, jawTaper: .26, jawPow: 1.8, jawTaperZ: .16, topTaper: .06, flat: .12, chinFwd: .03, cheek: .17, brow: 0, cy: .14 },
    mats: M, ids: I,
    clothes({ skinned, loft, torsoRings, armRings, ySp, neckBase, hipH, S, B }) {
      skinned(loft(torsoRings(.014, ySp - .07, neckBase - .012, 30), { seg: 32, capA: false, capB: false }), M.shirt, I.shirt);
      for (const sg of [1, -1]) skinned(loft(armRings(sg, .011, -S.arm.pts[0][1] * .98, .1, 12, .014), { seg: 18, capB: false }), M.shirt, I.shirt);
      // wrap skirt (pha thung) + apron: one tube from ankle height to the waist, all on the pelvis bone
      const pi = B.pelvis.userData.i, y0 = S.ankle + .13, y1 = ySp + .005, rings = [];
      for (let i = 0; i < 16; i++) { const u = i / 15, y = y0 + (y1 - y0) * u, k = Math.pow(u, 4); rings.push({ y, rx: .205 - .058 * k, rz: .178 - .052 * k, pw: 2.2, w: [[pi, 1]] }); }
      skinned(loft(rings, { seg: 32, capA: false, capB: false }), M.skirt, I.skirt);
    },
    foot({ g, ell, tag, mergeGeometries }) {
      const a = new THREE.Mesh(mergeGeometries([ell(.044, .036, .1, 0, -.03, .045), ell(.04, .034, .045, 0, -.008, -.005)]), M.shoe); tag(a, I.shoe); g.add(a);
    },
    headExtras({ hg, surf, ell, tag, R, deformGeo, mergeGeometries }) {
      const n = surf(Math.PI / 2, 1.8); const nose = new THREE.Mesh(ell(.02, .018, .02, n.x, n.y, n.z + .003), M.skin); tag(nose, I.skin); hg.add(nose);
      for (const s of [1, -1]) { const p = surf(s > 0 ? Math.PI - .02 : .02, 1.62); const ear = new THREE.Mesh(ell(.016, .036, .026, p.x * .99, p.y, p.z - .01), M.skin); tag(ear, I.skin); hg.add(ear); }
      const shell = deformGeo(maskSphere(40, 30, v => v.y > (v.z > .3 ? .46 : (v.z < -.2 ? -.42 : .02 + .2 * v.z))), 1.03);
      const hair = new THREE.Mesh(shell, M.hair); tag(hair, I.hair); hg.add(hair);
      const bc = surf(-Math.PI / 2, .82, 1.12); const bun = new THREE.Mesh(ell(R * .5, R * .46, R * .46, bc.x, bc.y, bc.z), M.hair); tag(bun, I.hair); hg.add(bun);
      const pin = new THREE.Mesh(tube(V3(-R * .62, bc.y + R * .28, bc.z + R * .05), V3(R * .62, bc.y - R * .12, bc.z - R * .1), .008), M.pin); tag(pin, I.pin); hg.add(pin);
      const fc = V3(R * .38, bc.y + R * .18, bc.z + R * .22); const pet = [];
      for (let k = 0; k < 5; k++) { const a = k * 1.2566; pet.push(ell(.018, .018, .01, fc.x + Math.cos(a) * .02, fc.y + Math.sin(a) * .02, fc.z)); }
      const fl = new THREE.Mesh(mergeGeometries(pet), M.flower); fl.lookAt(V3(1, .3, .6)); tag(fl, I.pin); hg.add(fl);
      const ce = new THREE.Mesh(ell(.012, .012, .012, fc.x, fc.y, fc.z + .006), M.fcen); tag(ce, I.pin); hg.add(ce);
    },
    // slight old-lady hunch in the rest pose
    basePose: (m) => ({ ...basePose()(m), pel: [0, m.hipH - .025, -.01], pelR: [0, .05, 0], sp: [0, .2, 0], hd: [0, -.16, 0], hL: [m.shW + .05, m.shY - m.armL * .88, .17], hR: [-m.shW - .05, m.shY - m.armL * .88, .17], fL: [m.hipW + .03, m.ankle, 0], fR: [-m.hipW - .03, m.ankle, 0] }),
    faceCfg: { eyeY: 248, eyeDX: 72, eyeRX: 25, eyeRY: 21, pupilR: 10, eyeLine: 5, browY: -60, browLen: 58, browW: 11, browArc: 5, browCol: '#9a948c', nose: null, noseY: 318, mouthY: 384, mouthW: 38, mouthH: 34, skin, lid: .32, wrinkle: true, glasses: { r: 50, w: 7, col: '#3b2618' } },
  };
  const c = makeCharacter(S); c.cfg = S.faceCfg; c.root.scale.setScalar(.82); return c;
}

// ---------------- Suea ----------------
export function makeSuea() {
  const skin = '#b5784f';
  const shirt = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#1a171f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const x = (i + .5) / 24 * w, fh = 70 + rnd(i * 3) * 80, fw = 18 + rnd(i * 5) * 12;
      for (const [col, s] of [['#d93a24', 1], ['#f28a2a', .7], ['#fbd75a', .42]]) {
        c.fillStyle = col; c.beginPath(); c.moveTo(x - fw * s, h); c.bezierCurveTo(x - fw * s, h - fh * s * .5, x + fw * .3 * s, h - fh * s * .6, x + (rnd(i * 7) - .5) * 24 * s, h - fh * s);
        c.bezierCurveTo(x + fw * .2 * s, h - fh * s * .45, x + fw * s, h - fh * s * .35, x + fw * s, h); c.fill();
      }
    }
    // three claw slashes across the chest (front = u .5)
    c.strokeStyle = '#f28a2a'; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.lineWidth = 11 - k * 2; c.beginPath(); c.moveTo(214 + k * 26, 40); c.quadraticCurveTo(236 + k * 26, 80, 230 + k * 26, 118); c.stroke(); }
  });
  const M = { skin: toon(skin), shirt: tm(shirt, { side: THREE.DoubleSide }), jeans: toon('#34528c', { side: THREE.DoubleSide }), belt: toon('#4a2f1e'), gold: toon('#f0c03e'), boot: toon('#1e1c22'), sole: toon('#5a5560'), band: toon('#141216'), hair: toon('#d8332b'), buzz: toon('#5b4036') };
  const I = { skin: idMat(), shirt: idMat(true, { side: THREE.DoubleSide }), jeans: idMat(true, { side: THREE.DoubleSide }), belt: idMat(), gold: idMat(), boot: idMat(), hair: idMat(), buzz: idMat() };
  const S = {
    name: 'suea', th: .45, sn: .43, ankle: .085, t1: .15, t2: .19, t3: .27, shDrop: .05, neck: .06, shW: .33, hipW: .12, ua: .35, fa: .32, handScale: 1.55,
    torso: {
      crotch: .1, hipW: .19, hipD: .15, waistW: .185, waistD: .155, chestUp: .11, chestW: .34, chestD: .2, shW: .32, shD: .16, neckW: .085,
      mod: (th, y, L) => { const f = Math.PI / 2, g = (x, s) => Math.exp(-(x / s) * (x / s)); return 1 + .12 * g(y - (L.yCh + .1), .075) * (g(th - f - .5, .4) + g(th - f + .5, .4)); },
    },
    arm: { pts: [[0, .115], [.08, .13], [.2, .116], [.35, .076], [.45, .094], [.67, .056]], flatX: .95, bw: .085, cz: [[0, 0], [.2, .012], [.35, 0], [.67, 0]] },
    leg: { pts: [[0, .12], [.12, .122], [.33, .09], [.45, .072], [.56, .085], [.77, .055], [.88, .05]], deep: 1.05, bw: .08, cz: [[0, 0], [.45, .005], [.58, -.018], [.88, 0]] },
    head: { r: .13, w: 1.0, d: 1.0, hTop: .98, hBot: 1.15, jawTaper: .04, jawPow: 2.4, jawTaperZ: .08, topTaper: .12, flat: .15, chinFwd: .12, cheek: .06, brow: .06, cy: .125 },
    mats: M, ids: I,
    clothes({ skinned, loft, torsoRings, legRings, ySp, shY, neckBase, hipH, S, B }) {
      skinned(loft(torsoRings(.016, ySp - .045, neckBase - .014, 40), { seg: 40, capA: false, capB: false }), M.shirt, I.shirt);
      skinned(loft(torsoRings(.03, ySp - .08, ySp - .04, 4), { seg: 32, capA: false, capB: false }), M.belt, I.belt);
      for (const sg of [1, -1]) skinned(loft(legRings(sg, .02, -S.leg.pts[0][1] * .9, S.th + S.sn - .04, 30, .012), { seg: 18, capB: false }), M.jeans, I.jeans);
      skinned(loft(torsoRings(.024, hipH - S.torso.crotch - .014, ySp - .05, 26), { seg: 32, capB: false }), M.jeans, I.jeans);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(.075, .05, .016), M.gold); bk.position.set(0, S.t1 - .06, .19); tag(bk, I.gold); B.pelvis.add(bk);
      const ch = new THREE.Mesh(new THREE.TorusGeometry(.105, .011, 6, 28), M.gold); ch.scale.set(1, 1.15, 1); ch.rotation.x = Math.PI / 2 - .55; ch.position.set(0, S.t3 - .04, .05); tag(ch, I.gold); B.chest.add(ch);
      for (const sd of ['L', 'R']) { const b = new THREE.Mesh(new THREE.TorusGeometry(.066, .02, 6, 18), M.band); b.rotation.x = Math.PI / 2; b.position.set(0, -S.fa * .84, 0); tag(b, I.belt); B['fa' + sd].add(b); }
    },
    foot({ g, ell, cyl, tag, mergeGeometries }) {
      const a = new THREE.Mesh(mergeGeometries([ell(.062, .05, .135, 0, -.03, .05), ell(.06, .06, .06, 0, -.002, -.005), cyl(.06, .066, .13, 0, .055, 0, 14)]), M.boot); tag(a, I.boot); g.add(a);
      const s = new THREE.Mesh(ell(.07, .017, .15, 0, -.072, .05), M.sole); tag(s, I.boot); g.add(s);
    },
    headExtras({ hg, surf, ell, tag, R, deformGeo, mergeGeometries }) {
      const n = surf(Math.PI / 2, 1.72); const nose = new THREE.Mesh(ell(.028, .024, .03, n.x, n.y, n.z + .003), M.skin); tag(nose, I.skin); hg.add(nose);
      for (const s of [1, -1]) { const p = surf(s > 0 ? Math.PI - .02 : .02, 1.6); const ear = new THREE.Mesh(ell(.016, .038, .027, p.x * .99, p.y, p.z - .012), M.skin); tag(ear, I.skin); hg.add(ear); }
      const buzz = new THREE.Mesh(deformGeo(maskSphere(40, 30, v => v.y > (v.z > .3 ? .5 : -.25)), 1.012), M.buzz); tag(buzz, I.buzz); hg.add(buzz);
      const fins = [];
      for (let i = 0; i < 16; i++) {
        const u = i / 15, a = -.62 + 2.75 * u; const p = a < 0 ? surf(Math.PI / 2, -a, .99) : surf(-Math.PI / 2, a, .99);
        const nrm = p.clone().normalize(), len = R * (.5 + .55 * Math.sin(Math.min(1, u * 1.25) * Math.PI * .8)), rad = R * .2;
        const cg = new THREE.ConeGeometry(rad, len, 4); cg.scale(.42, 1, 1); cg.translate(0, len * .45, 0);
        const dir = nrm.clone().add(V3(0, .25, -.35)).normalize(); cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir)); cg.translate(p.x, p.y, p.z);
        const ng = cg.toNonIndexed(); for (const k of Object.keys(ng.attributes)) if (!['position', 'normal', 'uv'].includes(k)) ng.deleteAttribute(k); fins.push(ng);
      }
      const hawk = new THREE.Mesh(mergeGeometries(fins), M.hair); tag(hawk, I.hair); hg.add(hawk); hg.userData.hawk = hawk;
    },
    basePose: basePose(),
    faceCfg: { eyeY: 238, eyeDX: 80, eyeRX: 36, eyeRY: 32, pupilR: 13, eyeLine: 6, browY: -56, browLen: 96, browW: 27, browArc: 3, nose: null, noseY: 300, mouthY: 396, mouthW: 64, mouthH: 46, skin, lid: .1 },
  };
  const c = makeCharacter(S); c.cfg = S.faceCfg; c.root.scale.setScalar(1.08); c.hawk = c.hg.userData.hawk; return c;
}
