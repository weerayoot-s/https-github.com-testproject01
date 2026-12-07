// Film engine: one scene, random-access frames (every frame is rebuilt from time t, nothing is simulated).
// A story module (stories/<name>/story.js) supplies the set, the cast, the props and the shot list; see SKILL.md "Story contract".
import * as THREE from 'three';
import { drawFace } from './face.js';
import { V3 } from './body.js';

export function makeFilm(G, story) {
  const { post, W, H } = G;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(story.BG ?? 0x060a1c);
  const E = story.makeSet(scene);
  const cast = story.makeCast(), names = Object.keys(cast);
  for (const n of names) scene.add(cast[n].root);
  const C = { E, cast, ...cast, scene, V3, THREE, W, H };
  if (story.setup) story.setup(C); // props, story-specific helpers on C
  const fxL = new THREE.PointLight(0xff8a3a, 0, 30, 1.6); scene.add(fxL);
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 900);
  const mkTex = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const spr = (tex, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.userData.noId = true; m.visible = false; scene.add(m); return m; };
  const twinkle = spr(mkTex(128, (c, n) => { c.translate(64, 64); const g = c.createRadialGradient(0, 0, 0, 0, 0, 20); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); c.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(14, 0, 62, 0); c.quadraticCurveTo(14, 0, 0, 5); c.fill(); } }));
  const glowS = spr(mkTex(128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.25, 'rgba(255,190,90,.8)'); g.addColorStop(.6, 'rgba(255,100,30,.25)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  Object.assign(C, { fxL, cam, twinkle, glowS });
  const HOME = story.HOME || {};

  function reset() {
    for (const n of names) { const h = HOME[n] || {}, r = cast[n].root, p = h.p || [0, 0, 0]; r.position.set(p[0], p[1], p[2]); r.rotation.set(0, h.yaw || 0, 0); r.visible = true; }
    fxL.intensity = 0; fxL.distance = 30; twinkle.visible = false; glowS.visible = false;
    if (E.reset) E.reset();
    C.after = null; C.camS = null; C.postO = {}; C.pose = {}; C.face = {}; for (const n of names) { C.pose[n] = {}; C.face[n] = {}; }
    if (story.reset) story.reset(C);
  }
  // ---- API used by shots ----
  C.act = (who, pose, face) => { C.pose[who] = pose; if (face) C.face[who] = face; };
  C.place = (who, p, yaw = 0, pitch = 0, roll = 0) => { const r = cast[who].root; r.position.set(p[0], p[1], p[2]); r.rotation.set(pitch, yaw, roll, 'YXZ'); };
  C.camera = (o) => { C.camS = o; };
  // pose a character outside the timeline and measure something (used by pre-passes)
  C.probe = (who, pose, fn) => { const c = cast[who]; c.setPose({ ...c.base, ...pose }); c.root.updateMatrixWorld(true); return fn(); };
  // stretched billboard (fire trail): base at pos, extends along dirBack, faces camera
  C.trail = (m, pos, dirBack, width, length, op = 1) => { m.visible = true; const Y = dirBack.clone().normalize(), Zc = cam.position.clone().sub(pos); let X = Y.clone().cross(Zc).normalize(); if (X.lengthSq() < .5) X = V3(1, 0, 0); const Z = X.clone().cross(Y); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); m.position.copy(pos); m.scale.set(width, length, 1); m.material.opacity = op; };
  C.bill = (m, pos, size, op = 1) => { m.visible = true; m.position.copy(pos); m.quaternion.copy(cam.quaternion); m.scale.set(size, size, 1); m.material.opacity = op; };
  C.handPos = (who, sd) => cast[who].B['hd' + sd].localToWorld(V3(0, -.09, 0));
  C.headPos = (who) => cast[who].hg.localToWorld(V3(0, 0, 0));

  const shots = story.buildShots(C);
  const shotAt = (t) => shots.find(s => t >= s.t0 - 1e-6 && t < s.t1 - 1e-6) || shots[shots.length - 1];
  const dur = shots[shots.length - 1].t1;
  const fcache = {};
  // blink times: story.BLINKS[name] or an automatic deterministic pattern
  const autoBlink = (k) => { const out = []; let t = 1.1 + k * .9; let i = 0; while (t < dur) { out.push(+t.toFixed(2)); t += 2.6 + ((Math.sin((i++ + k * 7) * 12.9898) * 43758.5453) % 1 + 1) % 1 * 2.4; } return out; };
  const blinkT = {}; names.forEach((n, k) => { blinkT[n] = (story.BLINKS && story.BLINKS[n]) || autoBlink(k); });
  const hn = (t, s) => Math.sin(t * 1.31 + s) * .55 + Math.sin(t * 2.87 + s * 2.3) * .3 + Math.sin(t * 5.3 + s * 4.1) * .15;
  const rn = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function apply(t, pre = false) {
    reset();
    const s = shotAt(t); C.t = t; C.lt = t - s.t0; C.dur = s.t1 - s.t0; C.pre = pre; C.shot = s;
    s.fn(C.lt, C);
    for (const who of names) {
      const c = cast[who]; c.setPose({ ...c.base, ...C.pose[who] });
      const f = { ...C.face[who] };
      // automatic blinks, skipped on special eyes (serious / swirl / happy), on closed eyes, or with nb:1
      if (!f.serious && !f.swirl && !f.happy && !f.nb && (f.eo ?? 1) > .5) { for (const b of blinkT[who]) { const d = t - b; if (d >= 0 && d < .2) f.eo = (f.eo ?? 1) * (d < .045 ? .45 : d < .11 ? .04 : d < .16 ? .5 : .85); } }
      const key = JSON.stringify(f); if (key !== fcache[who]) { drawFace(c.face.canvas.getContext('2d'), c.cfg, f); c.face.tex.needsUpdate = true; fcache[who] = key; }
    }
    scene.updateMatrixWorld(true);
    if (story.afterPose) story.afterPose(C, t, pre); // props that follow the posed characters
    // camera: { p, t, fov, focus, ap, hand, shake, roll, up, near, look, off, rel }
    const o = C.camS || { p: [0, 2, 9], t: [0, 1, 0] };
    const hand = o.hand ?? 1, shk = o.shake ?? 0, fr = Math.round(t * 30);
    let P, Tg;
    if (o.look) { Tg = (typeof o.look === 'string' ? C.headPos(o.look) : o.look.clone()).add(V3(...(o.off || [0, 0, 0]))); P = o.rel ? Tg.clone().add(V3(...o.rel)) : V3(o.p[0], o.p[1], o.p[2]); }
    else { P = V3(o.p[0], o.p[1], o.p[2]); Tg = V3(o.t[0], o.t[1], o.t[2]); }
    const dist = P.distanceTo(Tg), a = .012 * hand * Math.min(1.6, .4 + dist * .15);
    P.add(V3(hn(t, 1) * a, hn(t, 2) * a, hn(t, 3) * a * .5)); Tg.add(V3(hn(t, 4) * a * 1.4, hn(t, 5) * a * 1.4, 0).multiplyScalar(dist / 3));
    if (shk > 0) { P.add(V3((rn(fr * 3.1) - .5), (rn(fr * 5.7) - .5), (rn(fr * 7.9) - .5)).multiplyScalar(shk * .12)); Tg.add(V3((rn(fr * 2.3) - .5), (rn(fr * 4.1) - .5), 0).multiplyScalar(shk * .12 * Math.max(1, dist / 3))); }
    cam.position.copy(P); cam.up.set(...(o.up || [0, 1, 0])); cam.fov = o.fov || 40; cam.near = o.near || .1; cam.far = 900; cam.updateProjectionMatrix(); cam.lookAt(Tg);
    if (o.roll) cam.rotateZ(o.roll + hn(t, 6) * .004 * hand); else cam.rotateZ(hn(t, 6) * .004 * hand);
    cam.updateMatrixWorld(true);
    if (E.follow) E.follow(cam, C); // sky dome, moon, anything glued to the camera
    C.focusD = o.focus ?? dist; C.ap = o.ap ?? 2.2;
    if (C.after && !pre) C.after();
    return s;
  }
  if (story.prepass) story.prepass(C, apply); // e.g. measure where a prop must be at given times
  function render(t, seed) {
    apply(t);
    const o = C.postO;
    post.render(scene, cam, { focus: C.focusD, aperture: C.ap, seed: seed ?? Math.round(t * 30), expo: o.expo ?? 1, fade: o.fade ?? 1, flash: o.flash ?? 0, sat: o.sat ?? 1.08 });
  }
  return { apply, render, shots, C, dur, story };
}
