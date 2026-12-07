// Small building helpers shared by every story: canvas textures, tubes, masked spheres, the neutral base pose
import * as THREE from 'three';
import { V3 } from './body.js';

export function canvasTex(w, h, draw, repeatX = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = repeatX; t.anisotropy = 4; return t;
}
export function tube(p1, p2, r) { const d = p2.clone().sub(p1), g = new THREE.CylinderGeometry(r, r, d.length(), 8); g.translate(0, d.length() / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); g.applyQuaternion(q); g.translate(p1.x, p1.y, p1.z); return g; }
export function maskSphere(ws, hs, keep) { // unit sphere with faces filtered by keep(dir)
  const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position, idx = g.index.array, out = [], v = V3();
  const ok = i => keep(v.fromBufferAttribute(p, i));
  for (let i = 0; i < idx.length; i += 3) if (ok(idx[i]) && ok(idx[i + 1]) && ok(idx[i + 2])) out.push(idx[i], idx[i + 1], idx[i + 2]);
  g.setIndex(out); return g;
}
export const basePose = (extra = {}) => (m) => ({
  pel: [0, m.hipH - .015, 0], pelR: [0, 0, 0], sp: [0, 0, 0], hd: [0, 0, 0],
  hL: [m.shW + .07, m.shY - m.armL * .94, .03], hR: [-m.shW - .07, m.shY - m.armL * .94, .03],
  eL: [.5, -.2, -1], eR: [-.5, -.2, -1], wL: [0, 0, 0], wR: [0, 0, 0], gL: [.3, 0, 0], gR: [.3, 0, 0],
  fL: [m.hipW + .035, m.ankle, 0], fR: [-m.hipW - .035, m.ankle, 0], fLr: [.14, 0, 0], fRr: [-.14, 0, 0], kL: [.2, 0, 1], kR: [-.2, 0, 1], ...extra,
});
