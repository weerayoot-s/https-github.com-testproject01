// quickCharacter(): a plain stand-in character in one call, for blocking a new story before the real cast is designed.
// For the finished clip, design each character in stories/<name>/cast.js (copy the example's cast.js and change proportions, hair, clothes, face).
import * as THREE from 'three';
import { makeCharacter, toon, idMat, tag, V3 } from './body.js';
import { maskSphere, basePose } from './parts.js';

const BUILDS = {
  slim: {
    th: .42, sn: .40, ankle: .075, t1: .13, t2: .14, t3: .20, shDrop: .035, neck: .07, shW: .165, hipW: .085, ua: .27, fa: .25, handScale: 1.08,
    torso: { crotch: .09, hipW: .135, hipD: .098, waistW: .112, waistD: .084, chestUp: .05, chestW: .15, chestD: .098, shW: .135, shD: .08, neckW: .042 },
    arm: { pts: [[0, .047], [.05, .048], [.14, .04], [.27, .034], [.34, .038], [.52, .026]], flatX: .94, bw: .07, cz: [[0, 0], [.14, .004], [.27, 0], [.52, 0]] },
    leg: { pts: [[0, .076], [.1, .073], [.3, .058], [.42, .048], [.52, .052], [.7, .037], [.82, .033]], deep: 1.05, bw: .07, cz: [[0, 0], [.42, .004], [.54, -.012], [.82, 0]] },
    head: { r: .158, w: .97, d: .98, hTop: 1.0, hBot: 1.05, jawTaper: .40, jawPow: 1.8, jawTaperZ: .22, topTaper: .05, flat: .12, chinFwd: .05, cheek: .12, brow: 0, cy: .14 },
    face: { eyeY: 236, eyeDX: 86, eyeRX: 46, eyeRY: 54, pupilR: 17, eyeLine: 6, browY: -74, browLen: 84, browW: 16, browArc: 7, noseY: 322, nose: null, mouthY: 388, mouthW: 78, mouthH: 50, lid: 0 },
    sleeve: .125, short: .21, nose: [.014, .014, .02, 1.78], shoe: [.05, .046, .112],
  },
  big: {
    th: .43, sn: .41, ankle: .08, t1: .16, t2: .19, t3: .27, shDrop: .055, neck: .05, shW: .325, hipW: .125, ua: .34, fa: .31, handScale: 1.5,
    torso: { crotch: .1, hipW: .205, hipD: .155, waistW: .212, waistD: .178, chestUp: .1, chestW: .325, chestD: .2, shW: .3, shD: .15, neckW: .078 },
    arm: { pts: [[0, .108], [.08, .12], [.2, .108], [.34, .072], [.44, .088], [.65, .052]], flatX: .96, bw: .085, cz: [[0, 0], [.2, .012], [.34, 0], [.65, 0]] },
    leg: { pts: [[0, .118], [.12, .122], [.32, .086], [.43, .07], [.54, .084], [.74, .052], [.84, .046]], deep: 1.05, bw: .08, cz: [[0, 0], [.43, .005], [.56, -.018], [.84, 0]] },
    head: { r: .136, w: 1.0, d: 1.0, hTop: .96, hBot: 1.12, jawTaper: .1, jawPow: 2.4, jawTaperZ: .1, topTaper: .14, flat: .15, chinFwd: .1, cheek: .08, brow: .05, cy: .128 },
    face: { eyeY: 232, eyeDX: 78, eyeRX: 34, eyeRY: 27, pupilR: 11, eyeLine: 5, browY: -52, browLen: 96, browW: 25, browArc: 2, nose: null, noseY: 296, mouthY: 404, mouthW: 52, mouthH: 40, lid: .2 },
    sleeve: .2, short: .27, nose: [.03, .026, .03, 1.74], shoe: [.06, .05, .13],
  },
};
// o: { name, build:'slim'|'big', scale, skin, shirt, pants, hair, hairStyle:'cap'|'ring'|'bald', shoe, face:{...faceCfg overrides, e.g. mustache:'#222', bags:true, wrinkle:true} }
export function quickCharacter(o = {}) {
  const b = BUILDS[o.build || 'slim'], skin = o.skin || '#e9b58f';
  const two = { side: THREE.DoubleSide };
  const M = { skin: toon(skin), shirt: toon(o.shirt || '#e8b23a', two), pants: toon(o.pants || '#3b4a78', two), hair: toon(o.hair || '#2a2230'), shoe: toon(o.shoe || '#f3f1ec') };
  const I = { skin: idMat(), shirt: idMat(true, two), pants: idMat(true, two), hair: idMat(), shoe: idMat() };
  const S = {
    ...b, name: o.name || 'actor', mats: M, ids: I,
    clothes({ skinned, loft, torsoRings, armRings, legRings, ySp, neckBase, hipH, S }) {
      skinned(loft(torsoRings(.013, ySp - .05, neckBase - .012, 30), { seg: 32, capA: false, capB: false }), M.shirt, I.shirt);
      for (const sg of [1, -1]) {
        skinned(loft(armRings(sg, .009, -S.arm.pts[0][1] * .98, b.sleeve, 16, .008), { seg: 18, capB: false }), M.shirt, I.shirt);
        skinned(loft(legRings(sg, .016, -S.leg.pts[0][1] * .9, b.short, 14, .016), { seg: 18, capB: false }), M.pants, I.pants);
      }
      skinned(loft(torsoRings(.02, hipH - S.torso.crotch - .012, ySp - .01, 26), { seg: 32, capB: false }), M.pants, I.pants);
    },
    foot({ g, ell, tag, mergeGeometries }) {
      const [w, h, l] = b.shoe; const a = new THREE.Mesh(mergeGeometries([ell(w, h, l, 0, -.03, .048), ell(w * .9, h * .87, .05, 0, -.005, -.005)]), M.shoe); tag(a, I.shoe); g.add(a);
    },
    headExtras({ hg, surf, ell, tag, deformGeo }) {
      const n = surf(Math.PI / 2, b.nose[3]); const nose = new THREE.Mesh(ell(b.nose[0], b.nose[1], b.nose[2], n.x, n.y, n.z + .002), M.skin); tag(nose, I.skin); hg.add(nose);
      for (const s of [1, -1]) { const p = surf(s > 0 ? Math.PI - .02 : .02, 1.61); const ear = new THREE.Mesh(ell(.016, .038, .027, p.x * .99, p.y, p.z - .011), M.skin); tag(ear, I.skin); hg.add(ear); }
      const st = o.hairStyle || 'cap'; if (st === 'bald') return;
      const keep = st === 'ring' ? (v => v.y > -.5 && v.y < .3 && v.z < .1 && !(v.z > -.2 && Math.abs(v.x) < .55)) : (v => v.y > (v.z > .25 ? .5 : (v.z < -.3 ? -.42 : -.12)));
      const hair = new THREE.Mesh(deformGeo(maskSphere(40, 30, keep), 1.04), M.hair); tag(hair, I.hair); hg.add(hair);
    },
    basePose: basePose(),
    faceCfg: { ...b.face, skin, ...(o.face || {}) },
  };
  const c = makeCharacter(S); c.cfg = S.faceCfg; if (o.scale) c.root.scale.setScalar(o.scale); return c;
}
