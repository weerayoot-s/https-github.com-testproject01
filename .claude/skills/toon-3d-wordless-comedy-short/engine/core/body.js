// Procedural human character models: lofted, skinned bodies with IK posing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

// smooth curve through control points [[u,v],...] (Catmull-Rom style Hermite)
export function prof(pts) {
  const n = pts.length, m = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    m.push((b[1] - a[1]) / ((b[0] - a[0]) || 1));
  }
  return u => {
    if (u <= pts[0][0]) return pts[0][1];
    if (u >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 1; while (pts[i][0] < u) i++;
    const [a, va] = pts[i - 1], [b, vb] = pts[i], h = b - a, t = (u - a) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * va + (t3 - 2 * t2 + t) * h * m[i - 1] + (-2 * t3 + 3 * t2) * vb + (t3 - t2) * h * m[i];
  };
}

// toon gradient
let _grad = null;
export function toonGrad() {
  if (_grad) return _grad;
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
  return _grad;
}
export function toon(color, opts = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: toonGrad(), ...opts });
}
let _idc = 1;
export function idMat(outlined = true, opts = {}) {
  const id = _idc++;
  const c = outlined ? new THREE.Color(((id * 37) % 251 + 2) / 255, ((id * 91) % 241 + 2) / 255, 1) : new THREE.Color(0, 0, 0);
  return new THREE.MeshBasicMaterial({ color: c, ...opts });
}
export function tag(mesh, idm, shadow = true) { mesh.userData.idMat = idm; mesh.castShadow = shadow; mesh.receiveShadow = true; return mesh; }

// ---- loft: stack of horizontal super-ellipse rings, skinned ----
export function loft(rings, { seg = 24, capA = true, capB = true, keep = null } = {}) {
  const pos = [], uv = [], si = [], sw = [], idx = [];
  const nr = rings.length, row = seg + 1;
  for (let i = 0; i < nr; i++) {
    const R = rings[i];
    for (let j = 0; j <= seg; j++) {
      const th = -Math.PI / 2 + j / seg * 2 * Math.PI;
      const c = Math.cos(th), s = Math.sin(th), p = R.pw || 2;
      const k = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p);
      const m = R.mod ? R.mod(th) : 1;
      pos.push((R.cx || 0) + c * k * R.rx * m, R.y, (R.cz || 0) + s * k * R.rz * m);
      uv.push(j / seg, i / (nr - 1));
      const w = R.w; si.push(w[0][0], w[1] ? w[1][0] : 0, 0, 0); sw.push(w[0][1], w[1] ? w[1][1] : 0, 0, 0);
    }
  }
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < seg; j++) {
    if (keep) { const th = -Math.PI / 2 + (j + .5) / seg * 2 * Math.PI; if (!keep(th, (rings[i].y + rings[i + 1].y) / 2)) continue; }
    const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const cap = (ri, flip) => {
    const R = rings[ri], ci = pos.length / 3;
    pos.push(R.cx || 0, R.y, R.cz || 0); uv.push(.5, ri ? 1 : 0);
    si.push(R.w[0][0], R.w[1] ? R.w[1][0] : 0, 0, 0); sw.push(R.w[0][1], R.w[1] ? R.w[1][1] : 0, 0, 0);
    for (let j = 0; j < seg; j++) { const a = ri * row + j, b = a + 1; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); }
  };
  if (capA) cap(0, false);
  if (capB) cap(nr - 1, true);
  if (rings[nr - 1].y < rings[0].y) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal;
  for (let i = 0; i < nr; i++) { // seam fix
    const a = i * row, b = a + seg;
    const x = nrm.getX(a) + nrm.getX(b), y = nrm.getY(a) + nrm.getY(b), z = nrm.getZ(a) + nrm.getZ(b), l = Math.hypot(x, y, z) || 1;
    nrm.setXYZ(a, x / l, y / l, z / l); nrm.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}

function ell(rx, ry, rz, cx = 0, cy = 0, cz = 0, ws = 16, hs = 12) {
  const g = new THREE.SphereGeometry(1, ws, hs); g.scale(rx, ry, rz); g.translate(cx, cy, cz); return g;
}
function cyl(r1, r2, h, cx = 0, cy = 0, cz = 0, rs = 12) { const g = new THREE.CylinderGeometry(r1, r2, h, rs); g.translate(cx, cy, cz); return g; }
function capsule(r, len, seg = 8) { // along -Y from origin
  const g = new THREE.CapsuleGeometry(r, len, 4, seg); g.translate(0, -len / 2, 0); return g;
}

// head surface deformation; unit sphere dir -> point
function headDeform(S) {
  const H = S.head;
  return (v) => {
    let { x, y, z } = v;
    // y in [-1,1]
    const lower = Math.max(0, -y), upper = Math.max(0, y);
    let wx = 1 - H.jawTaper * Math.pow(lower, H.jawPow) , wz = 1 - H.jawTaperZ * Math.pow(lower, 1.6);
    wx *= 1 - H.topTaper * upper * upper;
    x *= H.w * wx; z *= H.d * wz; y *= (y > 0 ? H.hTop : H.hBot);
    // flatten face & push chin forward
    if (z > 0) z *= 1 - H.flat * (1 - Math.abs(v.x)) * .5;
    z += H.chinFwd * lower * lower * (v.z > 0 ? 1 : .3);
    // cheeks
    const ch = Math.exp(-Math.pow((v.y + .35) / .3, 2)) * Math.max(0, v.z) * H.cheek;
    x *= 1 + ch;
    // brow ridge
    const br = Math.exp(-Math.pow((v.y - .28) / .12, 2)) * Math.pow(Math.max(0, v.z), 3) * H.brow;
    z += br;
    return v.set(x, y, z);
  };
}

export function makeCharacter(S) {
  const root = new THREE.Group(); root.name = S.name;
  const B = {}, list = [];
  const mk = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); (parent ? B[parent] : root).add(b); B[name] = b; b.userData.i = list.length; list.push(b); return b; };
  const hipH = S.th + S.sn + S.ankle + 0.02;
  const neckBase = hipH + S.t1 + S.t2 + S.t3, shY = neckBase - S.shDrop;
  mk('pelvis', null, 0, hipH, 0); mk('spine', 'pelvis', 0, S.t1, 0); mk('chest', 'spine', 0, S.t2, 0); mk('neck', 'chest', 0, S.t3, 0); mk('head', 'neck', 0, S.neck, 0);
  for (const [sd, sg] of [['L', 1], ['R', -1]]) {
    mk('ua' + sd, 'chest', sg * S.shW, S.t3 - S.shDrop, 0); mk('fa' + sd, 'ua' + sd, 0, -S.ua, 0); mk('hd' + sd, 'fa' + sd, 0, -S.fa, 0);
    mk('th' + sd, 'pelvis', sg * S.hipW, -0.02, 0); mk('sn' + sd, 'th' + sd, 0, -S.th, 0); mk('ft' + sd, 'sn' + sd, 0, -S.sn, 0);
  }
  root.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list);
  const bi = n => B[n].userData.i;
  const M = S.mats, I = S.ids;
  const skinned = (geo, mat, idm) => { const m = new THREE.SkinnedMesh(geo, mat); root.add(m); m.bind(skel); m.frustumCulled = false; tag(m, idm); return m; };

  // ---- torso ----
  const ySp = hipH + S.t1, yCh = ySp + S.t2;
  const tw = (y) => { // weights pelvis/spine/chest/neck
    const a = smooth(ySp - .07, ySp + .05, y), b = smooth(yCh - .06, yCh + .06, y), c = smooth(neckBase - .02, neckBase + .04, y);
    const w = [[bi('pelvis'), (1 - a)], [bi('spine'), a * (1 - b)], [bi('chest'), b * (1 - c)], [bi('neck'), c]].sort((p, q) => q[1] - p[1]).slice(0, 2);
    const s = w[0][1] + w[1][1]; return [[w[0][0], w[0][1] / s], [w[1][0], w[1][1] / s]];
  };
  const T = S.torso; // control points relative: [y, halfW, halfD, pw]
  const yb = hipH - T.crotch, yt = neckBase + S.neck * .9;
  const cps = [[yb, .02, .02], [yb + .035, T.hipW * .72, T.hipD * .8], [hipH + .01, T.hipW, T.hipD], [ySp + .03, T.waistW, T.waistD], [yCh + T.chestUp, T.chestW, T.chestD], [shY - .0, T.shW, T.shD], [neckBase - .005, T.neckW * 1.25, T.neckW * 1.15], [neckBase + .03, T.neckW, T.neckW], [yt, T.neckW * .95, T.neckW * .95]];
  const pw_ = prof(cps.map(c => [c[0], c[1]])), pd_ = prof(cps.map(c => [c[0], c[2]]));
  const torsoRings = (grow = 0, y0 = yb, y1 = yt, n = 44, extra = null) => {
    const r = [];
    for (let i = 0; i < n; i++) {
      const y = lerp(y0, y1, i / (n - 1));
      const g = extra ? extra(y) : grow;
      const R = { y, rx: Math.max(.004, pw_(y)) + g, rz: Math.max(.004, pd_(y)) + g, pw: lerp(2.5, 2.0, smooth(shY - .05, neckBase, y)), w: tw(y) };
      if (T.mod) R.mod = (th) => T.mod(th, y, { ySp, yCh, shY, hipH });
      if (T.cz) R.cz = T.cz(y, { ySp, yCh, shY, hipH });
      r.push(R);
    }
    return r;
  };
  const meshes = {};
  meshes.torso = skinned(loft(torsoRings(), { seg: 32 }), M.skin, I.skin);

  // ---- arms ----
  const armRings = (sg, grow = 0, s0 = null, s1 = null, n = 34, flare = 0) => {
    const A = S.arm, L = S.ua + S.fa, r0 = A.pts[0][1];
    const pr = prof(A.pts), pz = prof(A.cz || [[0, 0], [L, 0]]);
    const a = s0 === null ? -r0 * .98 : s0, b = s1 === null ? L + .01 : s1, out = [];
    for (let i = 0; i < n; i++) {
      const s = lerp(a, b, i / (n - 1));
      let r = s < 0 ? r0 * Math.sqrt(Math.max(0.0004, 1 - (s / r0) * (s / r0))) : pr(s);
      r += grow + flare * smooth(a, b, s);
      const f = smooth(S.ua - A.bw, S.ua + A.bw, s);
      const w = f < .5 ? [[bi('ua' + (sg > 0 ? 'L' : 'R')), 1 - f], [bi('fa' + (sg > 0 ? 'L' : 'R')), f]] : [[bi('fa' + (sg > 0 ? 'L' : 'R')), f], [bi('ua' + (sg > 0 ? 'L' : 'R')), 1 - f]];
      out.push({ y: shY - s, cx: sg * S.shW, cz: pz(Math.max(0, s)), rx: r * A.flatX, rz: r, w });
    }
    return out;
  };
  const legRings = (sg, grow = 0, s0 = null, s1 = null, n = 34, flare = 0) => {
    const Lg = S.leg, L = S.th + S.sn, r0 = Lg.pts[0][1], yh = hipH - .02;
    const pr = prof(Lg.pts), pz = prof(Lg.cz || [[0, 0], [L, 0]]);
    const a = s0 === null ? -r0 * .9 : s0, b = s1 === null ? L + .02 : s1, out = [];
    const sd = sg > 0 ? 'L' : 'R';
    for (let i = 0; i < n; i++) {
      const s = lerp(a, b, i / (n - 1));
      let r = s < 0 ? r0 * Math.sqrt(Math.max(0.0004, 1 - (s / r0) * (s / r0))) : pr(s);
      r += grow + flare * smooth(a, b, s);
      const f = smooth(S.th - Lg.bw, S.th + Lg.bw, s);
      // top of thigh blends into pelvis
      const p = 1 - smooth(-r0, .06, s);
      let w;
      if (p > 0.01) { w = [[bi('th' + sd), 1 - p * .6], [bi('pelvis'), p * .6]]; }
      else w = f < .5 ? [[bi('th' + sd), 1 - f], [bi('sn' + sd), f]] : [[bi('sn' + sd), f], [bi('th' + sd), 1 - f]];
      out.push({ y: yh - s, cx: sg * S.hipW, cz: pz(Math.max(0, s)), rx: r, rz: r * Lg.deep, w });
    }
    return out;
  };
  for (const [sd, sg] of [['L', 1], ['R', -1]]) {
    meshes['arm' + sd] = skinned(loft(armRings(sg), { seg: 18 }), M.skin, I.skin);
    meshes['leg' + sd] = skinned(loft(legRings(sg), { seg: 18 }), M.skin, I.skin);
  }
  // ---- clothes ----
  if (S.clothes) S.clothes({ S, skinned, loft, torsoRings, armRings, legRings, M, I, meshes, hipH, ySp, yCh, shY, neckBase, root, B });

  // ---- hands ----
  const hands = {};
  for (const [sd, sg] of [['L', 1], ['R', -1]]) {
    const g = new THREE.Group(); g.scale.setScalar(S.handScale); B['hd' + sd].add(g);
    // left hand: palm faces -X (inward), thumb forward +Z; mirrored for right
    const palm = new THREE.Mesh(mergeGeometries([ell(.017, .048, .04, 0, -.045, 0, 12, 10)]), M.skin); tag(palm, I.skin); g.add(palm);
    const fingers = [];
    const fz = [.028, .01, -.009, -.027], fl = [.036, .04, .037, .03];
    for (let k = 0; k < 4; k++) {
      const p1 = new THREE.Group(); p1.position.set(0, -.086, fz[k]); g.add(p1);
      const m1 = new THREE.Mesh(capsule(.0105, fl[k], 6), M.skin); tag(m1, I.skin); p1.add(m1);
      const p2 = new THREE.Group(); p2.position.set(0, -fl[k], 0); p1.add(p2);
      const m2 = new THREE.Mesh(capsule(.0098, fl[k] * .85, 6), M.skin); tag(m2, I.skin); p2.add(m2);
      fingers.push([p1, p2]);
    }
    const t1 = new THREE.Group(); t1.position.set(-sg * .004, -.03, .034); g.add(t1);
    const tm1 = new THREE.Mesh(capsule(.0125, .032, 6), M.skin); tag(tm1, I.skin); t1.add(tm1);
    const t2 = new THREE.Group(); t2.position.set(0, -.032, 0); t1.add(t2);
    const tm2 = new THREE.Mesh(capsule(.0115, .026, 6), M.skin); tag(tm2, I.skin); t2.add(tm2);
    hands[sd] = { g, fingers, t1, t2, sg };
  }
  const setHand = (sd, curl, point = 0, spread = 0) => {
    const h = hands[sd], sg = h.sg;
    for (let k = 0; k < 4; k++) {
      const c = (k === 0 ? curl * (1 - point) : curl);
      h.fingers[k][0].rotation.set((k - 1.5) * spread * .22, 0, -sg * c * 1.45);
      h.fingers[k][1].rotation.z = -sg * c * 1.6;
    }
    h.t1.rotation.set(-0.75 + curl * .25, 0, -sg * (curl * .9 - .15)); h.t2.rotation.z = -sg * curl * .8;
  };
  setHand('L', .25); setHand('R', .25);

  // ---- feet ----
  for (const [sd, sg] of [['L', 1], ['R', -1]]) {
    const g = new THREE.Group(); B['ft' + sd].add(g); S.foot({ g, sg, M, I, ell, cyl, tag, S, mergeGeometries });
  }

  // ---- head ----
  const hg = new THREE.Group(); hg.position.set(0, S.head.cy, S.head.cz || 0); B.head.add(hg);
  const def = headDeform(S), R = S.head.r;
  const deformGeo = (g, scale = 1) => { const p = g.attributes.position, v = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); def(v).multiplyScalar(R * scale); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  const skull = new THREE.Mesh(deformGeo(new THREE.SphereGeometry(1, 48, 36)), M.skin); tag(skull, I.skin); hg.add(skull);
  // fix sphere seam normals not needed (smooth enough)
  // face decal patch
  const FP = S.head.patch || { phi: 1.05, th0: .62, th1: 2.62 };
  const pg = deformGeo(new THREE.SphereGeometry(1, 40, 40, Math.PI / 2 - FP.phi, FP.phi * 2, FP.th0, FP.th1 - FP.th0), 1.004);
  const fc = document.createElement('canvas'); fc.width = fc.height = 1024; fc.getContext('2d').scale(2, 2);
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 4;
  const fmat = new THREE.MeshToonMaterial({ map: ftex, gradientMap: toonGrad(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const fmesh = new THREE.Mesh(pg, fmat); fmesh.userData.noId = true; fmesh.renderOrder = 2; fmesh.receiveShadow = true; hg.add(fmesh);
  // surface point helper for attaching nose/ears
  const surf = (phi, th, s = 1) => def(V3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th))).multiplyScalar(R * s);
  if (S.headExtras) S.headExtras({ hg, surf, M, I, ell, cyl, tag, R, deformGeo, S, mergeGeometries, capsule });

  const meas = { hipH, shY, neckBase, shW: S.shW, hipW: S.hipW, ua: S.ua, fa: S.fa, th: S.th, sn: S.sn, armL: S.ua + S.fa, legL: S.th + S.sn, ankle: S.ankle, headY: neckBase + S.neck + S.head.cy, R };

  // ---------- posing ----------
  const q = () => new THREE.Quaternion(), e = new THREE.Euler();
  const qYPR = (yaw, pitch, roll) => q().setFromEuler(e.set(pitch, yaw, roll, 'YXZ'));
  const basis = (X, Y, Z) => q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const base = S.basePose(meas);
  const cur = {};
  function ik2(Sv, Tv, a, b, pole) {
    const d = Tv.clone().sub(Sv); let L = d.length(); const mx = (a + b) * .999, mn = Math.abs(a - b) * 1.05 + .01;
    if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < mn) { d.multiplyScalar(mn / (L || 1)); L = mn; }
    const dir = d.clone().normalize();
    const perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
    if (perp.lengthSq() < 1e-6) perp.set(0, 0, -1).sub(dir.clone().multiplyScalar(-dir.z));
    perp.normalize();
    const cosA = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const E = Sv.clone().add(dir.clone().multiplyScalar(a * cosA)).add(perp.clone().multiplyScalar(a * sinA));
    const Tt = Sv.clone().add(d);
    return { E, T: Tt, N: dir.clone().cross(perp).normalize() };
  }
  function setPose(P) {
    const g = (k) => P[k] !== undefined ? P[k] : base[k];
    const pel = g('pel'), pr = g('pelR'), sp = g('sp'), hd = g('hd');
    const Qp = qYPR(pr[0], pr[1], pr[2]);
    B.pelvis.position.set(pel[0], pel[1], pel[2]); B.pelvis.quaternion.copy(Qp);
    const qs = qYPR(sp[0] * .5, sp[1] * .5, sp[2] * .5);
    B.spine.quaternion.copy(qs); B.chest.quaternion.copy(qs);
    B.neck.quaternion.copy(qYPR(hd[0] * .35, hd[1] * .35, hd[2] * .35)); B.head.quaternion.copy(qYPR(hd[0] * .65, hd[1] * .65, hd[2] * .65));
    const Qs = Qp.clone().multiply(qs), Qc = Qs.clone().multiply(qs);
    const pP = V3(pel[0], pel[1], pel[2]);
    const pS = pP.clone().add(V3(0, S.t1, 0).applyQuaternion(Qp)), pC = pS.clone().add(V3(0, S.t2, 0).applyQuaternion(Qs));
    for (const [sd, sg] of [['L', 1], ['R', -1]]) {
      // arm
      const Sv = pC.clone().add(V3(sg * S.shW, S.t3 - S.shDrop, 0).applyQuaternion(Qc));
      const ht = g('h' + sd), ep = g('e' + sd);
      const r = ik2(Sv, V3(ht[0], ht[1], ht[2]), S.ua, S.fa, V3(ep[0], ep[1], ep[2]));
      const Y1 = Sv.clone().sub(r.E).normalize(), X1 = r.N.clone(), Z1 = X1.clone().cross(Y1).normalize(); X1.copy(Y1.clone().cross(Z1));
      const Q1 = basis(X1, Y1, Z1);
      const Y2 = r.E.clone().sub(r.T).normalize(), X2 = r.N.clone(), Z2 = X2.clone().cross(Y2).normalize(); X2.copy(Y2.clone().cross(Z2));
      const Q2 = basis(X2, Y2, Z2);
      B['ua' + sd].quaternion.copy(Qc.clone().invert().multiply(Q1));
      B['fa' + sd].quaternion.copy(Q1.clone().invert().multiply(Q2));
      const rk = P['rk' + sd];
      let Q3;
      if (rk) { // aim hand +Z along rk (racket axis), keep Y close to forearm
        const Zh = V3(rk[0], rk[1], rk[2]).normalize(); let Yh = Y2.clone().sub(Zh.clone().multiplyScalar(Y2.dot(Zh)));
        if (Yh.lengthSq() < 1e-4) Yh = X2.clone(); Yh.normalize(); const Xh = Yh.clone().cross(Zh);
        Q3 = basis(Xh, Yh, Zh);
      } else { const w = g('w' + sd); Q3 = Q2.clone().multiply(q().setFromEuler(e.set(w[0], w[1], w[2], 'XYZ'))); }
      B['hd' + sd].quaternion.copy(Q2.clone().invert().multiply(Q3));
      const gr = g('g' + sd); setHand(sd, gr[0], gr[1] || 0, gr[2] || 0);
      // leg
      const Hv = pP.clone().add(V3(sg * S.hipW, -0.02, 0).applyQuaternion(Qp));
      const ft = g('f' + sd), fr = g('f' + sd + 'r'), kp = g('k' + sd);
      const Qf = qYPR(fr[0], fr[1], fr[2] || 0);
      const k = ik2(Hv, V3(ft[0], ft[1], ft[2]), S.th, S.sn, V3(kp[0], kp[1], kp[2]));
      const Yt = Hv.clone().sub(k.E).normalize(), Xt = k.N.clone().negate(), Zt = Xt.clone().cross(Yt).normalize(); Xt.copy(Yt.clone().cross(Zt));
      const Qt = basis(Xt, Yt, Zt);
      const Yn = k.E.clone().sub(k.T).normalize(), Xn = k.N.clone().negate(), Zn = Xn.clone().cross(Yn).normalize(); Xn.copy(Yn.clone().cross(Zn));
      const Qn = basis(Xn, Yn, Zn);
      B['th' + sd].quaternion.copy(Qp.clone().invert().multiply(Qt));
      B['sn' + sd].quaternion.copy(Qt.clone().invert().multiply(Qn));
      B['ft' + sd].quaternion.copy(Qn.clone().invert().multiply(Qf));
    }
    Object.assign(cur, P);
  }
  setPose(base);
  return { root, B, S, meas, base, setPose, setHand, hands, face: { canvas: fc, tex: ftex, mesh: fmesh }, hg, meshes, surf };
}

// blend poses (field-wise lerp of arrays)
export function mixPose(A, Bp, t, base) {
  const o = {}; const keys = new Set([...Object.keys(A), ...Object.keys(Bp)]);
  for (const k of keys) {
    const a = A[k] !== undefined ? A[k] : base[k], b = Bp[k] !== undefined ? Bp[k] : base[k];
    if (a === undefined || b === undefined) { o[k] = t < .5 ? a : b; if (o[k] === undefined) delete o[k]; continue; }
    o[k] = a.map((v, i) => v + ((b[i] !== undefined ? b[i] : v) - v) * t);
  }
  return o;
}
export const ease = {
  lin: t => t, io: t => t * t * (3 - 2 * t), i: t => t * t * t, o: t => 1 - Math.pow(1 - t, 3),
  back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  el: t => t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin((t * 8 - .75) * (2 * Math.PI) / 3) + 1,
  hold: t => t < 1 ? 0 : 1, snap: t => 1 - Math.pow(1 - t, 5),
};
// keys: [[time, pose, easeName], ...] -> pose at t
// Always returns a fresh object, so a shot may tweak the result (P.pel = ...) without touching the key poses.
export function keyPose(keys, t, base) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i]; const u = (t - a[0]) / (b[0] - a[0]);
    return mixPose(a[1], b[1], (ease[b[2] || 'io'])(u), base);
  }
  return { ...keys[keys.length - 1][1] };
}
export { mergeGeometries, ell, cyl, capsule };
// build 95beax79w4
