// TEMPLATE STORY (6 s): copy this folder to stories/<your-story>/ and replace everything.
// It shows the whole story contract in the smallest form: set, cast, home marks, one prop, three shots.
// Run:  STORY=_template node tools/prev.js 0 6 0.25 all        (mosaic in work/_template/out/all.jpg)
import * as THREE from 'three';
import { keyPose, ease, V3, clamp, lerp, toon, idMat, tag } from '../../core/body.js';
import { mixFace } from '../../core/face.js';
import { quickCharacter } from '../../core/quick.js';
import { makeFx } from '../../core/fx.js';

export const BG = 0x8fc7e8;

// ---------- set: lights + ground + backdrop + FX kit. Must return E; E.reset() runs before every frame ----------
export function makeSet(scene) {
  const E = {};
  scene.fog = new THREE.FogExp2(0xbfe0f0, .012);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-1, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 1; sc.far = 40; sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x6b7a55, 1.5); scene.add(sun, sun.target, hemi); E.sun = sun; E.hemi = hemi;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon('#7fb36a')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 2.2, .3), toon('#e8dcc4')); wall.position.set(0, 1.1, -3.5); wall.castShadow = true; wall.receiveShadow = true; tag(wall, idMat()); scene.add(wall);
  Object.assign(E, makeFx(scene, { dustCol: 0xd9d2bf }));
  const D = { sun: sun.intensity, hemi: hemi.intensity };
  E.reset = () => { sun.intensity = D.sun; hemi.intensity = D.hemi; E.resetFx(); };
  return E;
}

// ---------- cast: name -> character. Two contrasting silhouettes read best ----------
export const makeCast = () => ({
  a: quickCharacter({ name: 'a', build: 'slim', shirt: '#e8563a', pants: '#2f3e6b', hair: '#2a2230' }),
  b: quickCharacter({ name: 'b', build: 'big', scale: 1.1, skin: '#c98d63', shirt: '#f2f0ea', pants: '#3f7a5a', hairStyle: 'ring', hair: '#8d8c92', face: { mustache: '#2b2624', bags: true } }),
});
// where each character stands at the start of every frame (shots may move them with C.place)
export const HOME = { a: { p: [-.9, 0, 0], yaw: Math.PI / 2 }, b: { p: [.9, 0, 0], yaw: -Math.PI / 2 } };
export const SHEET = { x: { a: -.6, b: .55 } };

// ---------- props + helpers (once) ----------
export function setup(C) {
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 14), toon('#f4d23c')); tag(ball, idMat()); C.scene.add(ball); C.ball = ball;
}
export function reset(C) { C.ball.visible = true; C.ball.position.set(-.9, .11, .35); }

const keyFace = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return mixFace(a[1], b[1], (ease[b[2] || 'io'])((t - a[0]) / (b[0] - a[0]))); } return keys[keys.length - 1][1]; };
const u01 = (t, a, b, e = 'io') => ease[e](clamp((t - a) / (b - a), 0, 1));

export function buildShots(C) {
  const { E, a, b } = C, am = a.meas, bm = b.meas;
  const shots = [], S = (t0, t1, name, fn) => shots.push({ t0, t1, name, fn });
  const breathe = (m, t) => ({ pel: [0, m.hipH - .02 + Math.sin(t * 2.2) * .005, 0], sp: [0, .02 + Math.sin(t * 2.2) * .01, 0] });
  const KICK_T = 3.1;                                    // global time of the kick: shots and audio.py share these numbers
  const windup = { pel: [0, am.hipH - .06, -.05], pelR: [0, .1, 0], sp: [0, .15, 0], fR: [-.1, am.ankle + .25, -.45], fRr: [0, 1.0, 0], hL: [.3, 1.2, .25], hR: [-.35, 1.0, -.2] };
  const kick = { pel: [0, am.hipH - .03, .08], pelR: [0, -.15, 0], sp: [0, -.2, 0], fR: [-.06, am.ankle + .55, .6], fRr: [0, -1.1, 0], hL: [.4, 1.3, -.2], hR: [-.4, 1.25, .1] };
  const ballAt = (t) => { const u = t - KICK_T; if (u < 0) return V3(-.9, .11, .35); const p = V3(-.55 + 5.5 * u, .11 + 3.2 * u - 4.9 * u * u, .35 - .25 * u); if (p.x > .55) { const v = (p.x - .55) / 5.5; p.set(.55 - 1.2 * v, Math.max(.11, 1.2 - 2.5 * v * v * 9), .2); } return p; };

  // 1. wide: who and where (0-2 s)
  S(0, 2.0, 'wide', (lt) => {
    C.act('a', { ...breathe(am, C.t), hd: [-.2, 0, 0] }, { ms: .6, bl: .3, br: .3 });
    C.act('b', { ...breathe(bm, C.t), hd: [.1, .05, 0] }, { lid: .3 });
    C.camera({ p: [0, 1.5, lerp(6.4, 5.9, u01(lt, 0, 2, 'lin'))], t: [0, 1.0, 0], fov: 38, ap: 1.5 });
    C.postO.fade = clamp(lt / .4, 0, 1);
  });
  // 2. the kick, side view, cut on the hit (2-3.4 s)
  S(2.0, 3.4, 'kick', (lt) => {
    const P = keyPose([[0, {}], [.5, windup, 'io'], [.95, windup], [1.1, kick, 'i'], [1.4, kick]], lt, a.base);
    C.act('a', P, keyFace([[0, { ms: .6 }], [.5, { bl: .6, br: .6, mo: .3, teeth: 1 }], [1.1, { bl: .6, br: .6, mo: .9, teeth: 1 }]], lt));
    C.act('b', breathe(bm, C.t), { lid: .3 });
    C.ball.position.copy(ballAt(C.t));
    const hit = C.t - KICK_T; if (hit >= 0) E.dust(0, 10, V3(-.6, 0, .35), hit, { speed: 1.2, size: .22, life: .6, grow: .4 });
    C.camera({ p: [-1.1, .7, 3.2], t: [-.7, .75, 0], fov: 34, ap: 2.4, shake: hit >= 0 && hit < .12 ? .25 : 0 });
  });
  // 3. reaction close-up: it bounces off the big one, who does not move (3.4-6 s)
  S(3.4, 6.0, 'deadpan', (lt) => {
    C.ball.position.copy(ballAt(C.t));
    C.act('a', { ...breathe(am, C.t), hd: [-.2, 0, 0] }, { eo: 1.2, ps: .5, bh: .9, mo: .6, sweat: 1 });
    C.act('b', { ...breathe(bm, C.t), hd: [0, .05 - u01(lt, .9, 1.2) * .12, 0] }, keyFace([[0, { lid: .3 }], [.9, { lid: .3 }], [1.2, { serious: 1 }]], lt));
    const push = u01(lt, .9, 1.25, 'snap');                 // crash push-in on the face flip
    C.camera({ look: 'b', rel: [-lerp(2.3, 1.3, push), .02, .45], fov: 30, ap: 3, hand: .6, shake: lt > .9 && lt < 1.05 ? .2 : 0 });
    C.postO.fade = 1 - u01(lt, 2.3, 2.58);
  });
  return shots;
}
