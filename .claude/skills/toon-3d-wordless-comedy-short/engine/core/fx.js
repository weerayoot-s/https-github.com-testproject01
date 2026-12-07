// Reusable comedy FX kit. Everything is deterministic: call each helper every frame with an age in seconds.
import * as THREE from 'three';
import { toon, idMat, tag, V3 } from './body.js';
import { canvasTex } from './parts.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// makeFx(scene) -> { dust, clearDust, crack, crack2, debris, setDebris, ring, fire, fire2, streaks, resetFx }
export function makeFx(scene, { dustCol = 0x8f96ad, debrisCol = '#565c72' } = {}) {
  const E = {};
  const puffTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const puffs = [];
  for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: dustCol, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.userData.noId = true; scene.add(s); puffs.push(s); }
  // dust burst: deterministic particles; call each frame with age (s)
  E.dust = (slot, n, origin, age, { speed = 2.2, up = 1.2, size = .5, life = 1.3, seed = 1, col = dustCol, ring = 0, grow = 1.8 } = {}) => {
    for (let i = 0; i < n; i++) {
      const s = puffs[slot + i]; if (!s) break; const k = seed * 100 + i;
      if (age < 0 || age > life * (1 + rnd(k) * .4)) { s.visible = false; continue; }
      const a = rnd(k * 1.3) * Math.PI * 2, sp = speed * (.45 + rnd(k * 2.1) * .8), d = 1 - Math.exp(-age * 2.4);
      const r0 = ring;
      s.position.set(origin.x + Math.cos(a) * (r0 + sp * d), origin.y + .1 + up * rnd(k * 3.7) * d - .25 * age * age * 0, origin.z + Math.sin(a) * (r0 + sp * d));
      const sz = size * (.6 + rnd(k * 5.9) * .9) * (1 + age * grow); s.scale.set(sz, sz, 1);
      s.material.color.setHex(col); s.material.opacity = Math.min(1, age * 12) * Math.max(0, 1 - age / (life * (1 + rnd(k) * .4))) * .85; s.visible = true;
    }
  };
  E.clearDust = () => { for (const s of puffs) s.visible = false; };
  // crack decal
  const crackTex = canvasTex(512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.strokeStyle = 'rgba(8,9,16,.95)'; c.lineCap = 'round'; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + rnd(i) * .3, x = 256, y = 256, w = 6.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (rnd(i * 9 + k) - .5) * .7; const l = 22 + rnd(i * 5 + k) * 26; x += Math.cos(a) * l; y += Math.sin(a) * l; c.lineWidth = w; c.lineTo(x, y); c.stroke(); c.beginPath(); c.moveTo(x, y); w *= .78; if (k === 2 || k === 4) { const a2 = a + (rnd(i + k) > .5 ? 1 : -1) * .8; c.lineWidth = w * .7; c.lineTo(x + Math.cos(a2) * 40, y + Math.sin(a2) * 40); c.stroke(); c.beginPath(); c.moveTo(x, y); } } } c.fillStyle = 'rgba(8,9,16,.9)'; c.beginPath(); c.arc(256, 256, 17, 0, 7); c.fill(); });
  const mkCrack = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.visible = false; m.userData.noId = true; scene.add(m); return m; };
  E.crack = mkCrack(); E.crack2 = mkCrack();
  // crater rim + debris chunks
  const crI = idMat(); E.debris = [];
  for (let i = 0; i < 26; i++) { const s = .08 + rnd(i * 3) * .22; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * .45, s * (.7 + rnd(i))), toon(debrisCol)); tag(m, crI); m.visible = false; scene.add(m); E.debris.push(m); }
  E.setDebris = (origin, age, landed = true) => { E.debris.forEach((m, i) => { if (age < 0) { m.visible = false; return; } m.visible = true; const a = i / 26 * 6.283 + rnd(i) * .5, sp = 2.2 + rnd(i * 7) * 4.2, vy = 3.5 + rnd(i * 11) * 5; let t = age; const tl = 2 * vy / 9.8; const y = vy * Math.min(t, tl) - 4.9 * Math.min(t, tl) ** 2; const tt = Math.min(t, tl) + Math.max(0, Math.min(t - tl, .25)) * .3; m.position.set(origin.x + Math.cos(a) * (.6 + sp * tt), Math.max(.03, y + .03), origin.z + Math.sin(a) * (.6 + sp * tt)); const sp2 = t < tl ? t : tl; m.rotation.set(sp2 * (3 + rnd(i) * 5), a, sp2 * (2 + rnd(i * 2) * 4)); }); };
  // shockwave ring
  const ringTex = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 84, 128, 128, 126); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xbfd0ff })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; ring.visible = false; ring.userData.noId = true; scene.add(ring); E.ring = ring;
  // fire / comet trail (billboard stretched) + speed streaks
  const fireTex = canvasTex(128, 256, (c) => { const g = c.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,190,80,.95)'); g.addColorStop(.5, 'rgba(255,100,30,.55)'); g.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 256); c.bezierCurveTo(140, 230, 110, 80, 64, 0); c.bezierCurveTo(18, 80, -12, 230, 64, 256); c.fill(); });
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); fire.visible = false; fire.userData.noId = true; scene.add(fire); E.fire = fire;
  const fire2 = fire.clone(); fire2.material = fire.material; scene.add(fire2); E.fire2 = fire2;
  // streak lines (speed lines in sky shots)
  const stk = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.03, 1), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.visible = false; m.userData.noId = true; scene.add(m); stk.push(m); }
  E.streaks = (center, t, on, len = 6, rad = 3.5) => { stk.forEach((m, i) => { if (!on) { m.visible = false; return; } m.visible = true; const a = rnd(i * 3.3) * 6.283, r = rad * (.35 + rnd(i * 5.1)); const ph = (t * (1.4 + rnd(i) * 1.2) + rnd(i * 7)) % 1; m.position.set(center.x + Math.cos(a) * r, center.y + (ph - .5) * 28, center.z + Math.sin(a) * r); m.scale.set(1 + rnd(i) * 2, len * (.5 + rnd(i * 9)), 1); m.rotation.y = a; m.material.opacity = .35 * Math.sin(ph * Math.PI); }); };
  E.resetFx = () => { E.clearDust(); E.crack.visible = false; E.crack2.visible = false; E.setDebris(V3(), -1); ring.visible = false; fire.visible = false; fire2.visible = false; E.streaks(V3(), 0, false); ring.rotation.set(-Math.PI / 2, 0, 0); ring.material.opacity = 1; };
  return E;
}
