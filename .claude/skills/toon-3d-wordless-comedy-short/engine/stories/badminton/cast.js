// Cast + props of the example story. Original characters: "Ton" (skinny young player) and "Lung Man" (huge calm uncle)
import * as THREE from 'three';
import { makeCharacter, toon, idMat, tag, V3, toonGrad } from '../../core/body.js';
import { canvasTex, tube, maskSphere, basePose } from '../../core/parts.js';

export function makeTon() {
  const skin = '#e9b58f';
  const jerseyTex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#12a59a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0c7f78'; c.fillRect(0, h - 26, w, 26); // hem (v=0 = canvas bottom)
    c.fillStyle = '#f4f0e2'; c.fillRect(0, 20, w, 12);
    c.fillStyle = '#f7d046'; c.fillRect(118, 0, 14, h); c.fillRect(380, 0, 14, h);
    c.fillStyle = '#f4f0e2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const num = (x, sz) => { c.save(); c.translate(x, 138); c.scale(-1, 1); c.font = `900 ${sz}px Inter, Arial`; c.fillText('7', 0, 0); c.restore(); };
    num(256, 120); num(0, 90); num(512, 90);
  }, 1);
  const M = { skin: toon(skin), shirt: new THREE.MeshToonMaterial({ map: jerseyTex, gradientMap: toonGrad(), side: THREE.DoubleSide }), shorts: toon('#f1ede4', { side: THREE.DoubleSide }), hair: toon('#1d1a26'), shoe: toon('#f3f1ec'), sole: toon('#d8402f'), band: toon('#e2382f') };
  const I = { skin: idMat(), shirt: idMat(true, { side: THREE.DoubleSide }), shorts: idMat(true, { side: THREE.DoubleSide }), hair: idMat(), shoe: idMat(), band: idMat() };
  const S = {
    name: 'ton', th: .42, sn: .40, ankle: .075, t1: .13, t2: .14, t3: .20, shDrop: .035, neck: .07, shW: .165, hipW: .085, ua: .27, fa: .25, handScale: 1.08,
    torso: { crotch: .09, hipW: .135, hipD: .098, waistW: .112, waistD: .084, chestUp: .05, chestW: .15, chestD: .098, shW: .135, shD: .08, neckW: .042 },
    arm: { pts: [[0, .047], [.05, .048], [.14, .04], [.27, .034], [.34, .038], [.52, .026]], flatX: .94, bw: .07, cz: [[0, 0], [.14, .004], [.27, 0], [.52, 0]] },
    leg: { pts: [[0, .076], [.1, .073], [.3, .058], [.42, .048], [.52, .052], [.7, .037], [.82, .033]], deep: 1.05, bw: .07, cz: [[0, 0], [.42, .004], [.54, -.012], [.82, 0]] },
    head: { r: .158, w: .97, d: .98, hTop: 1.0, hBot: 1.05, jawTaper: .40, jawPow: 1.8, jawTaperZ: .22, topTaper: .05, flat: .12, chinFwd: .05, cheek: .12, brow: 0, cy: .14 },
    mats: M, ids: I,
    clothes({ skinned, loft, torsoRings, armRings, legRings, ySp, neckBase, hipH, S }) {
      skinned(loft(torsoRings(.013, ySp - .05, neckBase - .012, 30), { seg: 32, capA: false, capB: false }), M.shirt, I.shirt);
      for (const sg of [1, -1]) {
        skinned(loft(armRings(sg, .009, -S.arm.pts[0][1] * .98, .125, 16, .008), { seg: 18, capB: false }), M.shirt, I.shirt);
        skinned(loft(legRings(sg, .016, -S.leg.pts[0][1] * .9, .21, 14, .016), { seg: 18, capB: false }), M.shorts, I.shorts);
      }
      skinned(loft(torsoRings(.02, hipH - S.torso.crotch - .012, ySp - .01, 26), { seg: 32, capB: false }), M.shorts, I.shorts);
    },
    foot({ g, ell, tag, mergeGeometries }) {
      const a = new THREE.Mesh(mergeGeometries([ell(.05, .046, .112, 0, -.03, .048), ell(.045, .04, .05, 0, -.005, -.005)]), M.shoe); tag(a, I.shoe); g.add(a);
      const s = new THREE.Mesh(ell(.053, .016, .12, 0, -.063, .048), M.sole); tag(s, I.shoe); g.add(s);
    },
    headExtras({ hg, surf, ell, tag, R, deformGeo, mergeGeometries }) {
      const n = surf(Math.PI / 2, 1.78); const nose = new THREE.Mesh(ell(.014, .014, .02, n.x, n.y, n.z + .002), M.skin); tag(nose, I.skin); hg.add(nose);
      for (const s of [1, -1]) { const p = surf(s > 0 ? Math.PI - .02 : .02, 1.62); const ear = new THREE.Mesh(ell(.016, .036, .026, p.x * .99, p.y, p.z - .01), M.skin); tag(ear, I.skin); hg.add(ear); }
      // hair: scalp shell + spikes
      const shell = deformGeo(maskSphere(40, 30, v => v.y > (v.z > .25 ? .5 : (v.z < -.3 ? -.42 : -.12))), 1.04);
      const parts = [shell];
      const v = V3();
      let k = 0;
      for (let i = 0; i < 46; i++) {
        const u = (i * 0.61803) % 1, w = (i * 0.754877 + .13) % 1;
        const th = .1 + w * 1.25, ph = u * Math.PI * 2;
        v.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
        if (v.z > .25 && v.y < .62) continue; // keep face clear
        const p = surf(ph, th, 1.0);
        const len = R * (.42 + ((i * 7) % 5) * .07), rad = R * (.2 + ((i * 3) % 4) * .03);
        const c = new THREE.ConeGeometry(rad, len, 5); c.translate(0, len * .42, 0);
        const dir = v.clone().add(V3(0, .55, v.z > 0 ? .35 : -.25)).add(V3(Math.sin(i * 2.4) * .3, 0, 0)).normalize();
        c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir)); c.translate(p.x, p.y, p.z);
        parts.push(c);
      }
      const geos = parts.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a); return n; });
      const hair = new THREE.Mesh(mergeGeometries(geos), M.hair); tag(hair, I.hair); hg.add(hair);
      const band = new THREE.TorusGeometry(R * .86, .019, 8, 40); band.rotateX(Math.PI / 2); band.scale(.97, 1.5, 1.0); band.rotateX(-.2); band.translate(0, R * .56, -R * .03);
      const bm = new THREE.Mesh(band, M.band); tag(bm, I.band); hg.add(bm);
    },
    basePose: basePose(),
    faceCfg: { eyeY: 236, eyeDX: 86, eyeRX: 46, eyeRY: 54, pupilR: 17, eyeLine: 6, browY: -74, browLen: 84, browW: 16, browArc: 7, noseY: 322, nose: null, mouthY: 388, mouthW: 78, mouthH: 50, skin, lid: 0 },
  };
  const c = makeCharacter(S); c.cfg = S.faceCfg; return c;
}

export function makeLung() {
  const skin = '#c98d63';
  const plaid = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#b3262b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(250,245,235,.92)'; c.fillRect(i * 64 + 8, 0, 20, h); c.fillRect(0, i * 64 + 8, w, 20); }
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(20,30,90,.8)'; c.fillRect(i * 64 + 42, 0, 9, h); c.fillRect(0, i * 64 + 42, w, 9); }
  });
  plaid.repeat.set(2, 1);
  const tank = canvasTex(512, 512, (c, w, h) => { // alpha map: tank-top cut (u: 0 back, .25 left, .5 front, .75 right; v up)
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#000';
    const cut = (u, ru, rv) => { c.beginPath(); c.ellipse(u * w, 0, ru * w, rv * h, 0, 0, 7); c.fill(); };
    cut(.25, .115, .40); cut(.75, .115, .40); cut(.5, .082, .34); cut(0, .078, .17); cut(1, .078, .17);
  });
  tank.colorSpace = THREE.NoColorSpace; tank.wrapT = THREE.ClampToEdgeWrapping;
  const M = { skin: toon(skin), shirt: toon('#f2f0ea', { side: THREE.DoubleSide, alphaMap: tank, alphaTest: .5 }), shorts: new THREE.MeshToonMaterial({ map: plaid, gradientMap: toonGrad(), side: THREE.DoubleSide }), hair: toon('#8d8c92'), sole: toon('#2f6fd0'), strap: toon('#18356e') };
  const I = { skin: idMat(), shirt: idMat(true, { side: THREE.DoubleSide, alphaMap: tank, alphaTest: .5 }), shorts: idMat(true, { side: THREE.DoubleSide }), hair: idMat(), shoe: idMat() };
  const S = {
    name: 'lung', th: .43, sn: .41, ankle: .08, t1: .16, t2: .19, t3: .27, shDrop: .055, neck: .05, shW: .325, hipW: .125, ua: .34, fa: .31, handScale: 1.5,
    torso: {
      crotch: .1, hipW: .205, hipD: .155, waistW: .212, waistD: .178, chestUp: .1, chestW: .325, chestD: .2, shW: .3, shD: .15, neckW: .078,
      mod: (th, y, L) => {
        const f = Math.PI / 2, g = (x, s) => Math.exp(-(x / s) * (x / s));
        return 1 + .11 * g(y - (L.yCh + .1), .075) * (g(th - f - .52, .4) + g(th - f + .52, .4)) + .1 * g(y - (L.ySp + .0), .11) * g(th - f, .9);
      },
    },
    arm: { pts: [[0, .108], [.08, .12], [.2, .108], [.34, .072], [.44, .088], [.65, .052]], flatX: .96, bw: .085, cz: [[0, 0], [.2, .012], [.34, 0], [.65, 0]] },
    leg: { pts: [[0, .118], [.12, .122], [.32, .086], [.43, .07], [.54, .084], [.74, .052], [.84, .046]], deep: 1.05, bw: .08, cz: [[0, 0], [.43, .005], [.56, -.018], [.84, 0]] },
    head: { r: .136, w: 1.0, d: 1.0, hTop: .96, hBot: 1.12, jawTaper: .1, jawPow: 2.4, jawTaperZ: .1, topTaper: .14, flat: .15, chinFwd: .1, cheek: .08, brow: .05, cy: .128 },
    mats: M, ids: I,
    clothes({ skinned, loft, torsoRings, legRings, ySp, yCh, shY, neckBase, hipH, S }) {
      skinned(loft(torsoRings(.012, ySp - .07, shY + .02, 44), { seg: 40, capA: false, capB: false }), M.shirt, I.shirt);
      for (const sg of [1, -1]) skinned(loft(legRings(sg, .02, -S.leg.pts[0][1] * .9, .27, 16, .03), { seg: 18, capB: false }), M.shorts, I.shorts);
      skinned(loft(torsoRings(.024, hipH - S.torso.crotch - .014, ySp - .03, 26), { seg: 32, capB: false }), M.shorts, I.shorts);
    },
    foot({ g, sg, ell, tag, mergeGeometries }) {
      const a = new THREE.Mesh(mergeGeometries([ell(.056, .036, .125, 0, -.036, .06), ell(.05, .05, .05, 0, -.01, 0)]), M.skin); tag(a, I.skin); g.add(a);
      const s = new THREE.Mesh(ell(.066, .013, .145, 0, -.07, .06), M.sole); tag(s, I.shoe); g.add(s);
      const st = new THREE.Mesh(mergeGeometries([tube(V3(sg * -.012, -.012, .125), V3(.058, -.045, .04), .009), tube(V3(sg * -.012, -.012, .125), V3(-.058, -.045, .04), .009), tube(V3(sg * -.012, -.012, .125), V3(sg * -.012, -.065, .13), .008)]), M.strap); tag(st, I.shoe); g.add(st);
    },
    headExtras({ hg, surf, ell, tag, R, deformGeo }) {
      const n = surf(Math.PI / 2, 1.74); const nose = new THREE.Mesh(ell(.03, .026, .03, n.x, n.y, n.z + .002), M.skin); tag(nose, I.skin); hg.add(nose);
      for (const s of [1, -1]) { const p = surf(s > 0 ? Math.PI - .02 : .02, 1.6); const ear = new THREE.Mesh(ell(.016, .04, .028, p.x * .99, p.y, p.z - .012), M.skin); tag(ear, I.skin); hg.add(ear); }
      const side = deformGeo(maskSphere(40, 30, v => v.y > -.5 && v.y < .3 + .1 * Math.sin(Math.atan2(v.x, v.z) * 9) && v.z < .1 && !(v.z > -.2 && Math.abs(v.x) < .55)), 1.035);
      const hm = new THREE.Mesh(side, M.hair); tag(hm, I.hair); hg.add(hm);
    },
    basePose: basePose(),
    faceCfg: { eyeY: 232, eyeDX: 78, eyeRX: 34, eyeRY: 27, pupilR: 11, eyeLine: 5, browY: -52, browLen: 96, browW: 25, browArc: 2, nose: null, noseY: 296, mouthY: 404, mouthW: 52, mouthH: 40, mustache: '#2b2624', bags: true, wrinkle: true, lid: .34, skin },
  };
  const c = makeCharacter(S); c.cfg = S.faceCfg; c.root.scale.setScalar(1.13); return c;
}

// ---- racket & shuttle ----
export function makeRacket(col = '#e33b2e', scale = 1) {
  const g = new THREE.Group(); const I = idMat();
  const m1 = toon('#22222a'), m2 = toon(col), m3 = toon('#e9e6dd');
  // axis +Z, grip centred at origin
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); tag(m, I); g.add(m); return m; };
  const grip = new THREE.CylinderGeometry(.016, .018, .2, 10); grip.rotateX(Math.PI / 2); grip.translate(0, 0, .03); mk(grip, m1);
  const shaft = new THREE.CylinderGeometry(.006, .006, .26, 8); shaft.rotateX(Math.PI / 2); shaft.translate(0, 0, .26); mk(shaft, m3);
  const ring = new THREE.TorusGeometry(.105, .008, 8, 36); ring.scale(1.22, 1, 1); ring.rotateY(Math.PI / 2); ring.translate(0, 0, .39 + .128);
  mk(ring, m2);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.6; for (let i = 6; i < 128; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sg = new THREE.CircleGeometry(.1, 28); sg.scale(1.22, 1, 1); sg.rotateY(Math.PI / 2); sg.translate(0, 0, .39 + .128);
  const sm = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, opacity: .75, depthWrite: false })); sm.userData.noId = true; g.add(sm);
  g.scale.setScalar(scale);
  return g;
}
export function makeShuttle(scale = 1) {
  const g = new THREE.Group(); const I = idMat(true, { side: THREE.DoubleSide });
  // points along +Z (cork forward)
  const cork = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 10), toon('#f2e9d0')); cork.scale.z = 1.1; tag(cork, I); g.add(cork);
  const sk = new THREE.CylinderGeometry(.016, .04, .07, 14, 1, true); sk.rotateX(-Math.PI / 2); sk.translate(0, 0, -.045);
  const skirt = new THREE.Mesh(sk, toon('#ffffff', { side: THREE.DoubleSide })); tag(skirt, I); g.add(skirt);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.0185, .0185, .008, 12).rotateX(Math.PI / 2).translate(0, 0, -.012), toon('#2a9a5a')); tag(band, I); g.add(band);
  g.scale.setScalar(scale);
  return g;
}
