// Example story "ตีแบดซอยลุงมั่น" (60 s): cast, props, hooks and the shot list + choreography.
// World: net on X axis at z=0, Ton at z=+3.2 (faces -Z), Lung at z=-3.2 (faces +Z)
import { mixPose, keyPose, ease, V3, clamp, lerp, smooth } from '../../core/body.js';
import { mixFace } from '../../core/face.js';
import { makeSet } from './set.js';
import { makeTon, makeLung, makeRacket, makeShuttle } from './cast.js';

// ================= story contract (read by core/film.js and core/main.js) =================
export { makeSet };
export const BG = 0x060a1c;
export const makeCast = () => ({ ton: makeTon(), lung: makeLung() });
export const HOME = { ton: { p: [0, 0, 3.2], yaw: Math.PI }, lung: { p: [0, 0, -3.2], yaw: 0 } };
export const BLINKS = { ton: [1.3, 4.1, 6.2, 9.1, 12.9, 17.6, 22.3, 27.9, 34.4, 35.3, 43.0, 58.1], lung: [2.2, 6.4, 8.9, 12.4, 15.6, 19.0, 23.7, 34.0, 49.4, 51.5, 57.9, 58.3] };
export const SHEET = { x: { ton: -.55, lung: .5 } };
export function sheetProps(cast) { const rk = makeRacket(); cast.ton.B.hdR.add(rk); rk.position.set(0, -.06 * 1.08, 0); rk.visible = false; return { racket: rk }; }

export const TIMES = { toss: 9.75, launch: 28.6, smash: 39.9, impact: 44.3 };
export const HITS = [
  { t: 10.2, by: 'ton', h: 1.2 }, { t: 11.8, by: 'lung', h: 1.7 }, { t: 13.3, by: 'ton', h: 2.3 }, { t: 14.8, by: 'lung', h: 1.5 },
  { t: 16.0, by: 'ton', h: 2.5 }, { t: 17.0, by: 'lung', h: 1.3 }, { t: 18.0, p: [-1.1, .9, 2.9], h: 2.0 }, { t: 18.9, p: [.5, 1.6, -2.7], h: 1.7 }, { t: 20.2, by: 'ton' },
];
const TA = .075, TH = .915, LA = .08, LH = .94;
const keyFace = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return mixFace(a[1], b[1], (ease[b[2] || 'io'])((t - a[0]) / (b[0] - a[0]))); } return keys[keys.length - 1][1]; };
const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const u01 = (t, a, b, e = 'io') => ease[e](clamp((t - a) / (b - a), 0, 1));

export function buildShots(C) {
  const { E } = C; const tb = C.ton.base, lb = C.lung.base;
  const KT = (keys, t) => keyPose(keys, t, tb), KL = (keys, t) => keyPose(keys, t, lb);
  const shots = []; const S = (t0, t1, name, fn) => shots.push({ t0, t1, name, fn });

  // ---------- pose library ----------
  const tBounce = (t) => { const sw = Math.sin(t * Math.PI * 2.1), b = Math.abs(sw); return { pel: [.02 * sw, TH - .11 + .05 * b, 0], pelR: [0, .12, .03 * sw], sp: [.06 * sw, .2, -.04 * sw], hd: [0, -.2, 0], fL: [.2, TA, .04], fR: [-.2, TA, -.04], fLr: [.25, 0, 0], fRr: [-.25, 0, 0], hR: [-.3, 1.02 + .035 * b, .3], rkR: [.15, .8, .55], gR: [.95, 0, 0], hL: [.3, .98 + .035 * b, .28], eL: [1, -.3, -.3], eR: [-1, -.3, -.3], gL: [.6, 0, 0] }; };
  const lIdle = (t, o = {}) => { const br = Math.sin(t * 1.6), sc = Math.sin(t * 9); return { pel: [.03, LH - .02, 0], pelR: [0, -.03, .02], sp: [0, -.04 + .012 * br, .02], hd: [0, .06, 0], hR: [-.43, .86, .06], rkR: [-.1, -.9, .42], gR: [.95, 0, 0], eR: [-.6, -.2, -1], hL: [.14 + .03 * sc, 1.02 + .02 * Math.cos(t * 9), .27], eL: [1, -.5, -.1], gL: [.55, 0, .3], ...o }; };
  const tFeet = { fL: [.16, TA, .06], fR: [-.14, TA, -.06] };
  const tA = { pel: [.04, TH - .02, 0], pelR: [.1, 0, .05], sp: [-.1, -.05, -.04], hd: [.05, -.08, .08], ...tFeet, hR: [-.2, 1.4, .02], rkR: [-.25, .55, -.8], eR: [-1, -.6, .1], gR: [.95, 0, 0], hL: [.21, .99, .03], eL: [1, -.1, -.5], gL: [.8, 0, 0] };
  const tB = { pel: [0, TH - .06, .05], pelR: [.25, .1, 0], sp: [.2, .12, 0], hd: [-.35, -.05, 0], ...tFeet, hR: [-.3, 1.14, .46], rkR: [-.12, .22, 1], eR: [-1, -.5, -.2], gR: [.95, 0, 0], hL: [.22, .99, 0], eL: [1, -.1, -.5], gL: [.8, 0, 0] };
  const tC = { ...tA, hd: [.1, -.22, .06], sp: [-.1, -.1, -.04] };
  // Ton puffs himself up by 3 cm in the last 0.3 s of his close-up (frames 147-155) and stays that tall in the next shot
  const puff = (t) => { let s = 0; for (let f = 147; f <= Math.min(155, Math.round(t * 30)); f++) s += Math.sin(f / 30 * 3) * .006; return s; };

  // ---------- 1. establishing: moon -> soi court ----------
  S(0, 3.0, 'establish', (lt) => {
    const u = u01(lt, .25, 2.4), p = [1.3, lerp(2.7, 1.75, u), lerp(9.5, 8.7, u)];
    const md = E.moonHome.clone().normalize(), t0 = [p[0] + md.x * 20, p[1] + md.y * 20 - 2.2, p[2] + md.z * 20];
    C.camera({ p, t: L3(t0, [-.1, 1.25, 0], u), fov: 44, focus: lerp(60, 6.5, u), ap: 1.6 });
    C.T(tBounce(C.t)); C.L(lIdle(C.t), { lid: .25 });
    C.postO.fade = clamp(lt / .5, 0, 1);
  });
  // ---------- 2. Ton cocky ----------
  S(3.0, 5.2, 'ton-cocky', (lt) => {
    const br = Math.sin(C.t * 3) * .006;
    const tA1 = lt > 0 ? { ...tA, pel: [tA.pel[0], tA.pel[1] + Math.sin(9) * .006, tA.pel[2]] } : tA;
    const P = KT([[0, tA1], [.45, tA1], [.72, tB, 'back'], [1.45, { ...tB, hR: [-.3, 1.15, .48] }], [1.9, tC, 'io']], lt); P.pel = [P.pel[0], P.pel[1] + (lt > 1.9 ? puff(C.t) : br), P.pel[2]];
    C.T(P, keyFace([[0, { bl: .5, br: -.15, bh: .25, ms: .55, lid: .3 }], [.45, { bl: .5, br: -.15, bh: .25, ms: .55, lid: .3 }], [.7, { bl: .45, br: .45, ms: .75, teeth: 1 }], [1.5, { bl: .45, br: .45, ms: .75, teeth: 1 }], [1.8, { ms: .9, happy: 1, bh: .3 }]], lt));
    C.L(lIdle(C.t));
    const u = u01(lt, 0, 2.2, 'lin');
    C.camera({ p: [lerp(.5, .42, u), 1.3, lerp(1.25, 1.5, u)], t: [0, 1.36, 3.2], fov: 31, focus: 1.85, ap: 2.6 });
  });
  // ---------- 3. over-shoulder rack focus to Lung ----------
  S(5.2, 7.4, 'lung-reveal', (lt) => {
    C.T({ ...tC, pel: [tC.pel[0], tC.pel[1] + puff(9) + Math.sin(C.t * 3) * .006, 0] }, { ms: .9, happy: 1 });
    C.L(lIdle(C.t), { lid: .3 });
    const u = u01(lt, 0, 2.2, 'lin'), r = u01(lt, .65, 1.15);
    C.camera({ p: [-.3, 1.63, lerp(4.4, 4.22, u)], t: [.3, 1.5, -3.2], fov: 28, focus: lerp(1.15, 7.6, r), ap: 5 });
  });
  // ---------- 4. Lung yawns ----------
  S(7.4, 8.8, 'lung-yawn', (lt) => {
    const y = u01(lt, .2, .6) * (1 - u01(lt, .95, 1.2));
    C.L(lIdle(C.t, { hd: [0, .06 - .3 * y, .05 * y] }), keyFace([[0, { lid: .3 }], [.2, { lid: .3 }], [.6, { eo: .05, mo: 1.6, mw: 1.05, bh: .8 }], [.95, { eo: .05, mo: 1.7, mw: 1.05, bh: .8 }], [1.2, { lid: .5, ms: -.15 }], [1.4, { lid: .35 }]], lt));
    C.T(tBounce(C.t));
    C.camera({ p: [.3, 2.0, -1.8 - .05 * lt], t: [0, 1.96, -3.2], fov: 26, ap: 3 });
  });
  // ---------- 5. Ton serves ----------
  const sF = { fL: [.1, TA, .22], fR: [-.12, TA, -.22] };
  const W0 = { pel: [0, TH - .03, 0], pelR: [-.3, 0, 0], sp: [-.15, 0, 0], hd: [.35, -.05, 0], ...sF, fRr: [-.9, 0, 0], hR: [-.36, .95, -.1], rkR: [-.3, -.5, -.8], eR: [-1, -.2, -.6], gR: [.95, 0, 0], hL: [.14, 1.2, .4], eL: [.8, -.6, 0], gL: [.7, 0, 0] };
  const W1 = { pel: [0, TH - .05, -.03], pelR: [-.5, -.08, 0], sp: [-.4, -.25, 0], hd: [.5, -.25, 0], ...sF, fRr: [-.9, 0, 0], hR: [-.5, 1.42, -.32], rkR: [-.25, .9, -.35], gR: [.95, 0, 0], eR: [-1, -.5, -.5], hL: [.12, 1.5, .42], eL: [.8, -.6, 0], gL: [.7, 0, 0] };
  const W1b = { ...W1, pel: [0, TH - .08, -.03], hL: [.12, 1.72, .4], gL: [.1, 0, .6] };
  const W2 = { pel: [0, TH - .03, .02], pelR: [-.15, 0, 0], sp: [-.1, -.15, 0], hd: [.2, -.3, 0], ...sF, fRr: [-.7, 0, 0], hR: [-.3, 1.72, -.1], rkR: [-.1, -.6, -.8], eR: [-.6, .8, .3], gR: [.95, 0, 0], hL: [.26, 1.25, .3], eL: [1, -.4, -.2], gL: [.3, 0, .5] };
  const WH = { pel: [0, TH - .0, .06], pelR: [.25, .1, 0], sp: [.3, .15, 0], hd: [-.3, -.2, 0], ...sF, fRr: [-.5, 0, 0], hR: [-.2, 1.85, .28], rkR: [0, .9, .45], eR: [-1, 0, -.3], gR: [.95, 0, 0], hL: [.3, 1.05, .15], eL: [1, -.3, -.4], gL: [.4, 0, 0] };
  const WF = { pel: [0, TH - .1, .1], pelR: [.5, .25, 0], sp: [.45, .35, 0], hd: [-.6, -.2, 0], ...sF, fRr: [-.3, 0, 0], hR: [.12, .95, .5], rkR: [.7, -.55, .45], eR: [-.4, -.8, -.3], gR: [.95, 0, 0], hL: [.38, 1.0, -.1], eL: [1, -.2, -.6], gL: [.4, 0, 0] };
  S(8.8, 10.45, 'ton-serve', (lt) => {
    C.T(KT([[0, W0], [.5, W1, 'io'], [.95, W1b, 'io'], [1.28, W2, 'i'], [1.4, WH, 'lin'], [1.58, WF, 'o'], [1.9, { ...WF, pel: [0, TH - .12, .1] }]], lt),
      keyFace([[0, { bl: .3, br: .3, ms: .5 }], [.9, { bl: .35, br: .35, ms: .2, py: -.5 }], [1.3, { bl: .5, br: .5, mo: .8, teeth: 1, py: -.4 }], [1.6, { bl: .5, br: .5, mo: .6, teeth: 1 }]], lt));
    C.L(lIdle(C.t));
    const u = u01(lt, 0, 1.65, 'lin');
    C.camera({ p: [lerp(2.7, 2.5, u), 1.2, lerp(.8, 1.0, u)], t: [.05, 1.32, 3.1], fov: 42, ap: 2.2, shake: lt > 1.4 && lt < 1.5 ? .25 : 0 });
  });
  // ---------- 6. Lung returns without looking ----------
  const lEar = { hL: [.37, 1.63, .0], eL: [1, -.7, -.1], gL: [.85, 1, 0], hd: [.1, .05, .14] };
  const lF0 = { ...lEar, pel: [.03, LH - .02, 0], pelR: [0, -.03, .02], sp: [0, -.04, .02], hR: [-.45, .9, .1], rkR: [-.1, -.8, .5], gR: [.95, 0, 0], eR: [-.6, -.2, -1] };
  const lF1 = { ...lF0, hR: [-.52, 1.15, .12], rkR: [-.3, .25, -.6], eR: [-.8, -.3, -.6] };
  const lF2 = { ...lF0, hR: [-.5, 1.3, .4], rkR: [0, .75, .65], eR: [-.8, -.5, -.4] };
  const lF3 = { ...lF0, hR: [-.46, 1.26, .46], rkR: [.1, .3, .95], eR: [-.8, -.5, -.4] };
  const lFlick = (lt, th) => { const w = Math.sin(C.t * 11) * .012; const P = KL([[th - .5, lF0], [th - .2, lF1, 'io'], [th, lF2, 'i'], [th + .14, lF3, 'o'], [th + .6, lF0, 'io']], lt); P.hL = [P.hL[0] + w, P.hL[1] + w * .5, P.hL[2]]; return P; };
  S(10.45, 12.2, 'lung-return', (lt) => {
    C.L(lFlick(lt, 1.35), { lid: .35 }); C.T(tBounce(C.t), { bl: .3, br: .3, ms: .4, teeth: 1 });
    C.camera({ p: [-1.15, .8, -5.7], t: [.35, 1.6, 0], fov: 40, focus: 4.5, ap: 1.4 });
  });
  // ---------- 7. Ton lunges ----------
  const tReady = { pel: [0, TH - .16, 0], pelR: [0, .18, 0], sp: [0, .25, 0], hd: [0, -.3, 0], fL: [.24, TA, .05], fR: [-.24, TA, -.05], hR: [-.28, 1.0, .36], rkR: [.1, .75, .6], gR: [.95, 0, 0], hL: [.3, .95, .3], eL: [1, -.3, -.3], eR: [-1, -.3, -.3], gL: [.2, 0, .6] };
  const lg = { fL: [.26, TA + .05, -.1], fLr: [.5, .7, 0], kL: [.4, -.2, 1] };
  const LG1 = { ...tReady, pel: [.06, TH - .22, 0], pelR: [-.15, .2, 0], sp: [-.2, .25, 0], hd: [-.4, -.25, 0] };
  const LG2 = { pel: [-.2, TH - .25, .1], pelR: [-.3, .3, .05], sp: [-.2, .3, .1], hd: [-.5, -.35, 0], fL: [.24, TA + .02, 0], fLr: [.3, .3, 0], fR: [-.62, TA + .16, .3], fRr: [-.5, -.2, 0], hR: [-.55, 1.0, -.1], rkR: [-.6, .2, -.6], eR: [-1, -.3, -.5], gR: [.95, 0, 0], hL: [.5, 1.05, .1], eL: [1, -.2, -.5], gL: [.1, 0, 1] };
  const LG3 = { pel: [-.42, TH - .38, .2], pelR: [-.35, .45, .1], sp: [-.25, .3, .15], hd: [-.5, -.45, 0], ...lg, fR: [-1.0, TA, .5], fRr: [-.6, 0, 0], hR: [-.85, .62, .2], rkR: [-.7, -.5, .2], eR: [-.5, -1, -.4], gR: [.95, 0, 0], hL: [.5, 1.0, -.3], eL: [1, -.2, -.5], gL: [.1, 0, 1] };
  const LG4 = { ...LG3, pel: [-.46, TH - .43, .22], hR: [-1.15, .52, .72], rkR: [-.5, .08, .86], sp: [-.35, .35, .18] };
  const LG5 = { ...LG4, hR: [-1.0, .98, .8], rkR: [-.2, .85, .5], sp: [-.3, .28, .15], hd: [-.5, -.6, 0] };
  S(12.2, 13.7, 'ton-lunge', (lt) => {
    C.T(KT([[0, tReady], [.38, LG1, 'io'], [.62, LG2, 'i'], [.84, LG3, 'o'], [1.1, LG4, 'i'], [1.26, LG5, 'o'], [1.5, { ...LG5, pel: [-.44, TH - .4, .22] }]], lt),
      keyFace([[0, { bl: .3, br: .3, eo: 1.1, py: -.4 }], [.5, { mo: .5, teeth: 1, bl: .5, br: .5, sweat: .4, eo: 1.15 }], [1.1, { mo: .9, teeth: 1, bl: .55, br: .55, sweat: 1, eo: 1.15 }], [1.5, { mo: .7, teeth: 1, bl: .5, br: .5, sweat: 1 }]], lt));
    C.L(lIdle(C.t, lEar));
    const u = u01(lt, .3, 1.2);
    C.camera({ p: [lerp(-.9, -.7, u), .32, 1.05], t: [lerp(.2, .85, u), lerp(.95, .7, u), 3.0], fov: 46, ap: 1.8, shake: lt > .84 && lt < .95 ? .2 : 0 });
    if (lt > .84) E.dust(0, 8, V3(1.0, 0, 2.7), lt - .84, { speed: .8, up: .4, size: .22, life: .7, seed: 3 });
  });
  // ---------- 8. Lung flicks again, bored ----------
  S(13.7, 15.1, 'lung-flick2', (lt) => {
    C.L(lFlick(lt, 1.1), keyFace([[0, { lid: .4, px: .5 }], [.8, { lid: .4, px: .5 }], [1.0, { lid: .45, px: -.3 }], [1.4, { lid: .4, px: .3 }]], lt)); C.T(tBounce(C.t));
    C.camera({ p: [1.05, 1.5, -.75 - .06 * lt], t: [-.12, 1.62, -3.2], fov: 35, ap: 2.4 });
  });
  // ---------- 9. Ton dives the other way ----------
  const DV = (y, o = {}) => ({ pel: [0, y, 0], pelR: [0, 1.32, 0], sp: [0, .12, 0], hd: [0, -1.1, 0], hR: [-.14, y + .08, .98], rkR: [-.1, .12, 1], eR: [-1, -.3, 0], gR: [.95, 0, 0], hL: [.2, y + .02, .8], eL: [1, -.3, 0], gL: [.1, 0, 1], fL: [.13, y + .1, -.9], fR: [-.13, y + .16, -.82], fLr: [0, 1.4, 0], fRr: [0, 1.4, 0], kL: [.1, -1, .1], kR: [-.1, -1, .1], ...o });
  S(15.1, 16.3, 'ton-dive', (lt) => {
    const s = 2.5 * (1 - Math.pow(1 - clamp(lt / 1.2, 0, 1), 2.2)), x = .75 - s;
    C.place('ton', [x, 0, 3.25], -Math.PI / 2 + .12);
    C.T(KT([[0, DV(.72, { pelR: [0, 1.0, 0], hR: [-.2, .95, .8], rkR: [-.3, .5, .8], fL: [.13, .5, -.8], fR: [-.13, .75, -.6] })], [.35, DV(.6), 'io'], [.9, DV(.3, { hR: [-.12, .2, 1.0], rkR: [-.2, .18, 1] }), 'io'], [1.0, DV(.14, { hR: [-.1, .3, .98], rkR: [0, .7, .7], fL: [.14, .12, -.9], fR: [-.14, .12, -.88] }), 'i'], [1.2, DV(.14, { hR: [-.1, .12, .98], rkR: [-.2, .1, 1], fL: [.14, .1, -.9], fR: [-.14, .25, -.86], hd: [0, -.8, 0] }), 'o']], lt),
      keyFace([[0, { mo: 1, teeth: 1, bl: .5, br: .5, sweat: 1, eo: 1.2 }], [.9, { mo: 1.1, teeth: 1, bl: .5, br: .5, sweat: 1, eo: 1.2 }], [1.05, { eo: .05, mo: .3, teeth: 1, bl: .6, br: .6, sweat: 1 }]], lt));
    C.L(lIdle(C.t, lEar));
    C.camera({ p: [lerp(.3, -.5, u01(lt, 0, 1.2)), .28, 1.0], t: [x - .25, .45, 3.25], fov: 44, ap: 1.8, shake: lt > 1.0 && lt < 1.1 ? .3 : 0 });
    if (lt > 1.0) E.dust(0, 12, V3(x - .4, 0, 3.25), lt - 1.0, { speed: .9, up: .35, size: .25, life: .6, seed: 5 });
  });
  // ---------- 10. Lung's wrist only ----------
  S(16.3, 17.3, 'lung-wrist', (lt) => {
    C.L(lFlick(lt, .7), { lid: .4 }); C.T(tReady);
    C.camera({ p: [.5, 1.42, -1.55], t: [-.5, 1.62, -2.75], fov: 36, ap: 2.6 });
  });
  // ---------- 11. Ton face, panicking ----------
  S(17.3, 18.4, 'ton-face', (lt) => {
    const j = u01(lt, .55, .7, 'i') * (1 - u01(lt, .7, 1.0, 'o'));
    C.T({ ...tReady, sp: [-.5 * j, .25, 0], hd: [.35 * j + Math.sin(C.t * 31) * .012, -.3 + .1 * j, 0], pel: [0, TH - .16 - .04 * j + Math.abs(Math.sin(C.t * 9)) * .012, 0] },
      keyFace([[0, { bl: -.35, br: -.35, bh: .4, sweat: 1, eo: 1.2, ps: .7, px: -.6, py: -.5, mo: .35, teeth: 1 }], [.5, { bl: -.35, br: -.35, bh: .4, sweat: 1.4, eo: 1.25, ps: .6, px: .3, py: -.2, mo: .4, teeth: 1 }], [.7, { bl: .6, br: .6, sweat: 2, eo: .1, mo: 1, teeth: 1 }], [1.0, { bl: -.4, br: -.4, bh: .6, sweat: 2.4, eo: 1.25, ps: .55, px: .5, py: -.7, mo: .7, teeth: 1 }]], lt));
    C.L(lIdle(C.t, lEar));
    C.camera({ look: 'ton', off: [0, .0, 0], rel: [.14, -.03, -1.05 + .05 * lt], fov: 24, ap: 3, hand: 1.6 });
  });
  // ---------- 12. Lung face, nothing ----------
  S(18.4, 19.4, 'lung-face', (lt) => {
    const j = u01(lt, .4, .5) * (1 - u01(lt, .5, .7));
    C.L(lIdle(C.t, { sp: [0, -.04, .02 + .03 * j] }), keyFace([[0, { lid: .42, px: -.5, py: -.3 }], [.45, { lid: .42, px: .1, py: 0 }], [.9, { lid: .42, px: .5, py: -.4 }]], lt));
    C.T(tReady);
    C.camera({ look: 'lung', off: [0, -.01, 0], rel: [.2, .02, 1.25 - .04 * lt], fov: 24, ap: 3, hand: .5 });
  });
  // ---------- 13. Ton's desperate jump lob ----------
  const lift = (P, dy) => { const o = { ...P }; for (const k of ['pel', 'hL', 'hR', 'fL', 'fR']) if (o[k]) o[k] = [o[k][0], o[k][1] + dy, o[k][2]]; return o; };
  const jF = { fL: [.22, TA, .08], fR: [-.22, TA, -.08] };
  const J0 = { pel: [0, TH - .38, -.02], pelR: [-.3, .35, 0], sp: [-.3, .3, 0], hd: [.3, -.5, 0], ...jF, hR: [-.42, .55, -.2], rkR: [-.5, -.5, -.6], eR: [-1, 0, -.5], gR: [.95, 0, 0], hL: [-.3, .62, -.1], eL: [.5, -.8, .2], gL: [.9, 0, 0] };
  const J1 = { pel: [0, TH - .02, 0], pelR: [0, 0, 0], sp: [0, -.1, 0], hd: [0, -.5, 0], ...jF, fLr: [.14, .5, 0], fRr: [-.14, .5, 0], hR: [-.3, 1.2, .2], rkR: [-.2, -.3, .9], eR: [-1, -.3, -.3], gR: [.95, 0, 0], hL: [-.18, 1.25, .22], eL: [.8, -.6, 0], gL: [.9, 0, 0] };
  const J2 = { pel: [0, TH, .05], pelR: [.2, -.15, 0], sp: [.2, -.3, 0], hd: [-.1, -.6, 0], fL: [.15, TA + .25, -.15], fR: [-.15, TA + .1, .1], fLr: [0, .8, 0], fRr: [0, .5, 0], hR: [-.12, 1.85, .2], rkR: [.1, .95, .2], eR: [-1, 0, -.3], gR: [.95, 0, 0], hL: [-.02, 1.8, .24], eL: [1, -.2, 0], gL: [.9, 0, 0] };
  const J3 = { pel: [0, TH, 0], pelR: [.1, -.35, 0], sp: [.1, -.4, 0], hd: [0, -.5, 0], fL: [.2, TA + .3, .3], fR: [-.2, TA + .2, .38], fLr: [0, -.2, 0], fRr: [0, -.2, 0], hR: [.02, 1.8, -.1], rkR: [.2, .6, -.7], eR: [-1, 0, -.3], gR: [.95, 0, 0], hL: [.3, 1.7, .0], eL: [1, -.2, 0], gL: [.1, 0, 1] };
  const J4 = { pel: [0, TH - .28, -.15], pelR: [0, -.3, 0], sp: [0, -.15, 0], hd: [0, .2, 0], fL: [.2, TA, .25], fR: [-.2, TA, .32], fLr: [.2, -.35, 0], fRr: [-.2, -.35, 0], hR: [-.55, 1.15, .15], rkR: [-.5, .6, .5], eR: [-1, -.3, -.3], gR: [.95, 0, 0], hL: [.55, 1.15, .15], eL: [1, -.3, -.3], gL: [.1, 0, 1] };
  const J5 = { pel: [0, .2, -.45], pelR: [0, -.8, 0], sp: [0, .35, 0], hd: [0, .25, 0], fL: [.22, TA, .3], fR: [-.2, TA, .36], fLr: [.25, -.5, 0], fRr: [-.25, -.5, 0], kL: [.2, 1, .3], kR: [-.2, 1, .3], hL: [.3, .05, -.95], hR: [-.3, .05, -.95], eL: [.6, 0, -1], eR: [-.6, 0, -1], rkR: [-.75, .06, -.6], gR: [.95, 0, 0], gL: [.1, 0, 1] };
  const J6 = { ...J5, pel: [0, .17, -.45], sp: [0, .25, 0], hd: [0, -.55, 0] };
  const tSit = (t) => { const b = Math.sin(t * 7) * .012; return { ...J6, sp: [0, .25 + b, 0], pel: [0, .17 + b * .3, -.45] }; };
  S(19.4, 21.4, 'ton-lob', (lt) => {
    const jy = lt > .55 && lt < 1.15 ? .62 * (1 - Math.pow((lt - .85) / .3, 2)) : 0;
    let P = lift(KT([[0, J0], [.42, { ...J0, pel: [0, TH - .44, -.02] }, 'io'], [.55, J1, 'i'], [.8, J2, 'lin'], [.95, J3, 'o'], [1.15, J4, 'lin'], [1.45, J5, 'i'], [1.6, { ...J5, pel: [0, .15, -.45] }, 'o'], [1.9, J6, 'io']], lt), jy);
    if (lt > 1.9) P = tSit(C.t);
    C.T(P, keyFace([[0, { bl: .6, br: .6, sweat: 2, mo: .2, teeth: 1, eo: 1.1, py: -.6 }], [.55, { bl: .6, br: .6, sweat: 2, mo: .5, teeth: 1, py: -.6 }], [.8, { bl: .6, br: .6, sweat: 2.5, eo: .05, mo: 1.4, teeth: 1, tongue: 1 }], [1.1, { bh: .8, sweat: 2.5, eo: 1.3, ps: .5, mo: 1, mw: .8 }], [1.45, { bh: .2, sweat: 2.5, eo: .05, mo: .6, teeth: 1, bl: .4, br: .4 }], [1.9, { bh: .6, sweat: 2, eo: 1.15, mo: .7, mw: .8, py: -.7, tongue: 1 }]], lt));
    C.L(lIdle(C.t, lEar));
    const u = u01(lt, .5, .9);
    C.camera({ p: [1.55, .3, 1.15], t: [0, lerp(1.0, 1.75, u) - .9 * u01(lt, 1.1, 1.6), 3.3], fov: 50, ap: 1.6, shake: (lt > .8 && lt < .9) || (lt > 1.45 && lt < 1.6) ? .3 : 0 });
    if (lt > 1.45) E.dust(0, 10, V3(0, 0, 3.7), lt - 1.45, { speed: .9, up: .35, size: .25, life: .7, seed: 7 });
  });
  const IMP = V3(.25, 0, 2.0), LP = V3(0, 0, -3.2), { scene, sh, fxL, twinkle, glowS } = C;
  const lungGone = () => { C.lung.root.visible = false; };
  const launchScar = (age = 9) => { E.crack2.visible = true; E.crack2.position.set(0, .012, -3.2); E.crack2.scale.set(4.6, 4.6, 1); E.setDebris(LP, age); };
  // ---------- 14. shuttle climbs, court shrinks ----------
  S(21.4, 23.2, 'shuttle-rise', (lt) => {
    const u = clamp(lt / 1.8, 0, 1), h = 14 + 52 * (1 - Math.pow(1 - u, 2.2));
    const sp = V3(.3 + .2 * u, h, 1.2 - .5 * u);
    C.shuttle(sp, V3(.04, 1, .03)); sh.rotateZ(C.t * 5);
    C.T({ ...tSit(C.t), hd: [0, -.85, 0] }, { bh: .7, eo: 1.2, mo: .7, mw: .7, py: -.5, sweat: 1, tongue: 1 }); C.L(lIdle(C.t, { hd: [0, -.3, 0] }));
    C.camera({ p: [sp.x + .1, sp.y + 1.35, sp.z + .14], t: [.15, 0, .5], up: [0, 0, -1], fov: 52, focus: 1.4, ap: 1.1, hand: .5, shake: .03 });
    scene.fog.density = .0045; E.streaks(sp, C.t * 1.4, true, 5, 2.4);
  });
  // ---------- 15. Lung looks up: the switch flips ----------
  S(23.2, 25.2, 'lung-serious', (lt) => {
    const up = u01(lt, .15, .9), sn = lt >= 1.15, pu = u01(lt, 1.15, 1.3, 'snap'), k = lerp(1, .52, pu) - .03 * u01(lt, 1.3, 2);
    C.L(lIdle(C.t, { hd: [0, .06 - .82 * up, 0], hL: lb.hL, eL: lb.eL, gL: [.3 + .7 * pu, 0, 0] }), sn ? { serious: 1, py: -.3 } : { lid: lerp(.42, .25, up), py: -.7 * up });
    C.T(tSit(C.t));
    C.camera({ look: 'lung', off: [0, -.02, .03], rel: [.2 * k, 1.5 * k, 1.05 * k], fov: 30, ap: 2.6, shake: sn && lt < 1.5 ? .22 : 0, hand: sn ? 1.6 : .8 });
  });
  // ---------- 16. Lung powers up ----------
  const lSt = { pel: [0, LH - .02, 0], hR: [-.43, .86, .06], rkR: [-.1, -.9, .42], gR: [.95, 0, 0], eR: [-.6, -.2, -1], hd: [0, -.55, 0], gL: [1, 0, 0] };
  const C1 = { ...lSt, pel: [.1, LH - .1, 0], fL: [.42, LA + .12, .03], fLr: [.4, 0, 0] };
  const C2 = { ...lSt, pel: [.12, LH - .13, 0], fL: [.46, LA, .05], fLr: [.5, 0, 0] };
  const C3 = { ...C2, pel: [-.02, LH - .14, 0], fR: [-.42, LA + .12, .03], fRr: [-.4, 0, 0] };
  const C4 = { ...C2, pel: [0, LH - .17, 0], fR: [-.46, LA, .05], fRr: [-.5, 0, 0] };
  const C5 = { pel: [0, LH - .5, -.12], pelR: [0, .35, 0], sp: [0, .45, 0], hd: [0, -.85, 0], fL: [.46, LA, .05], fR: [-.46, LA, .05], fLr: [.5, 0, 0], fRr: [-.5, 0, 0], kL: [.8, 0, 1], kR: [-.8, 0, 1], hL: [.52, .38, .2], hR: [-.52, .38, .2], rkR: [-.6, -.2, -.75], eL: [1, .2, -.6], eR: [-1, .2, -.6], gL: [1, 0, 0], gR: [1, 0, 0] };
  const lCharge = (t) => { const j = Math.sin(t * 47) * .006, j2 = Math.sin(t * 39) * .005; return { ...C5, pel: [j, LH - .5 + j2, -.12], hL: [.52 + j2, .38 + j, .2], hR: [-.52 + j, .38 + j2, .2] }; };
  const pebbles = (a) => { E.debris.forEach((m, i) => { if (i > 15 || a < 0) return; const an = i * 2.4, r = (.75 + (i % 5) * .3) * 1.1; m.visible = true; m.position.set(Math.cos(an) * r, .03 + Math.max(0, a - (i % 4) * .06) * (.45 + (i % 3) * .3), -3.2 + Math.sin(an) * r); m.rotation.set(a * (1 + i % 3), an, a * 1.3); }); };
  S(25.2, 27.2, 'lung-charge', (lt) => {
    let P = KL([[0, lSt], [.3, lSt], [.42, C1, 'io'], [.5, C2, 'i'], [.7, C2], [.8, C3, 'io'], [.88, C4, 'i'], [1.05, C4], [1.45, C5, 'io']], lt); if (lt > 1.45) P = lCharge(C.t);
    C.L(P, { serious: 1, py: -.3 }); C.T(tSit(C.t));
    if (lt > .5) { E.dust(0, 8, V3(.52, 0, -3.15), lt - .5, { speed: 1.0, up: .4, size: .3, life: .7, seed: 21 }); E.crack.visible = true; E.crack.position.set(.52, .011, -3.15); E.crack.scale.set(1.3, 1.3, 1); }
    if (lt > .88) E.dust(8, 8, V3(-.52, 0, -3.15), lt - .88, { speed: 1.0, up: .4, size: .3, life: .7, seed: 22 });
    if (lt > 1.4) { const g = u01(lt, 1.4, 1.52, 'snap'); E.crack2.visible = true; E.crack2.position.set(0, .012, -3.2); E.crack2.scale.set(3.4 * g, 3.4 * g, 1); E.dust(16, 26, LP, lt - 1.4, { speed: 2.6, up: .5, size: .4, life: 1.0, seed: 23, ring: .6 }); pebbles(lt - 1.5); }
    const sk = u01(lt, 1.0, 1.5);
    C.camera({ p: [1.25, .28, -.45 - .12 * sk], t: [0, lerp(1.3, .95, sk), -3.2], fov: 44, ap: 1.8, shake: ((lt > .5 && lt < .6) || (lt > .88 && lt < .98) ? .3 : 0) + .05 * sk + .2 * u01(lt, 1.4, 2) });
  });
  // ---------- 17. Ton sees it ----------
  S(27.2, 28.2, 'ton-shock', (lt) => {
    const tr = Math.sin(C.t * 40) * .008;
    C.T({ ...tSit(C.t), hd: [0, -.3 + tr, 0], sp: [0, .2 + tr, 0] }, { mo: 1.3, mw: .8, eo: 1.3, ps: .42, bh: 1, shock: 1, sweat: 1, teeth: 1, tongue: 1 });
    C.L(lCharge(C.t), { serious: 1 }); launchScar(-1); E.crack2.scale.set(3.4, 3.4, 1); pebbles(1.7 + lt);
    C.camera({ look: 'ton', off: [0, -.03, 0], rel: [-.3, .32, -1.6 + .12 * lt], fov: 32, ap: 2.6, shake: .12, hand: 1.5 });
  });
  // ---------- 18. launch ----------
  const rocket = { pel: [0, LH, 0], hd: [0, -.5, 0], sp: [0, -.1, 0], hL: [.42, .95, -.08], hR: [-.42, .95, -.08], eL: [.6, 0, -1], eR: [-.6, 0, -1], gL: [1, 0, 0], gR: [1, 0, 0], rkR: [-.1, -.95, -.2], fL: [.1, LA - .04, 0], fR: [-.1, LA - .04, 0], fLr: [.05, .9, 0], fRr: [-.05, .9, 0] };
  const blast = (a) => { // everything the launch does to the court
    E.dust(0, 60, LP, a, { speed: 4.6, up: 2.2, size: .85, life: 1.9, seed: 11, ring: .3 }); E.crack.visible = true; E.crack.position.set(.52, .011, -3.15); E.crack.scale.set(1.3, 1.3, 1);
    E.crack2.visible = true; E.crack2.position.set(0, .012, -3.2); E.crack2.scale.set(4.6, 4.6, 1); E.setDebris(LP, a);
    if (a < .7) { E.ring.visible = true; E.ring.position.set(0, .06, -3.2); const s = 1 + 26 * a; E.ring.scale.set(s, s, 1); E.ring.material.opacity = 1 - a / .7; }
    const w = Math.exp(-2.2 * a) * Math.sin(13 * a); E.net.rotation.x = .28 * w; E.net.position.z = .12 * w; E.bike.rotation.z = -.12 + .1 * Math.exp(-3 * a) * Math.sin(20 * a);
  };
  S(28.2, 29.6, 'launch', (lt) => {
    const a = lt - .4, y = a > 0 ? 9 * a + 70 * a * a : 0;
    C.place('lung', [0, y, -3.2], 0);
    let P = lt < .25 ? lCharge(C.t) : KL([[.25, C5], [.4, { ...C5, pel: [0, LH - .58, -.12], sp: [0, .55, 0] }, 'io'], [.5, rocket, 'o']], lt);
    C.L(P, { serious: 1 }); C.T(tSit(C.t), { mo: 1.3, mw: .8, eo: 1.3, ps: .42, bh: 1, shock: 1 });
    if (a > 0) { blast(a); C.postO.flash = .16 * Math.exp(-a * 16); } else { E.crack2.visible = true; E.crack2.position.set(0, .012, -3.2); E.crack2.scale.set(3.4, 3.4, 1); pebbles(2.7 + lt); }
    const ty = 1.0 + Math.min(y * .85, 9 + 30 * Math.max(0, a - .25));
    C.camera({ p: [5.0, 1.0, -.3], t: [0, ty, -3.2], fov: 48, ap: 1.4, shake: a > 0 ? 1.1 * Math.exp(-3.5 * a) : .25 });
  });
  // ---------- 19. up past the camera, into the moon ----------
  S(29.6, 33.6, 'ascent', (lt) => {
    const Pc = V3(1.6, 46, 1.2), tp = 1.25, D = V3(-.12, 1, -.42).normalize(); const a = Math.max(0, lt - tp);
    const path = (aa) => V3(0, 46.5, -3.2).add(D.clone().multiplyScalar(27.6 * aa + 75 * aa * aa)).add(V3(.62 * Math.pow(aa, 5), 0, 0));
    const P = lt < tp ? V3(0, lerp(12, 46.5, lt / tp), -3.2) : path(a), tl = u01(a, 0, .4);
    C.place('lung', [P.x, P.y, P.z], 0, -.4 * tl, .12 * tl); C.L(rocket, { serious: 1 }); C.T(tSit(C.t));
    const dm = V3(0, 46.5, -3.2).add(D.clone().multiplyScalar(500)).sub(Pc).normalize(); C.moon = { p: Pc.clone().add(dm.multiplyScalar(300)).add(V3(-2, 0, 0)), s: 20 };
    const tw = lt - 3.5; if (tw > .12) lungGone();
    C.camera({ p: [Pc.x, Pc.y, Pc.z], t: [P.x, P.y + 1.5, P.z], fov: lerp(44, 20, u01(a, .15, 2.3)), ap: .6, focus: 30, hand: .6, shake: lt > 1.0 && lt < 1.6 ? .4 : 0 });
    scene.fog.density = .005; launchScar(2 + lt); E.streaks(P, -C.t * 1.5, lt < tp + .25, 6, 3);
    C.after = () => { if (tw > 0 && tw < .45) { const k = Math.sin(tw / .45 * Math.PI); C.bill(twinkle, path(2.37).add(V3(0, 1.5, 0)), 40 * k, 1); twinkle.rotateZ(tw * 3); } };
  });
  // ---------- 20. silence ----------
  S(33.6, 35.8, 'silence', (lt) => {
    lungGone(); launchScar(6 + lt); E.dust(0, 10, LP, 2.5 + lt, { speed: 2.2, up: 2.2, size: .7, life: 6, seed: 11, grow: .25 });
    const up = u01(lt, .2, 1.6);
    C.T({ ...tSit(C.t * .45), hd: [0, -.55 - .3 * up, .05] }, { bh: .8, eo: 1.15, ps: .7, mo: .55, mw: .6, py: -.6, sweat: 1 });
    C.camera({ p: [-2.2, .42, 7.5], t: [.95, 1.75, 2.0], fov: 46, hand: .4, ap: 1.0, focus: 4.5 });
  });
  // ---------- 21. silhouette on the moon (slow) ----------
  const SKY = V3(0, 400, 0), sky = (x, y, z) => [SKY.x + x, SKY.y + y, SKY.z + z];
  const SM0 = { pel: [0, LH, 0], pelR: [0, -.05, 0], sp: [0, -.1, 0], hd: [0, -.4, 0], fL: [.14, LA + .05, -.05], fR: [-.14, LA + .12, .05], fLr: [0, .7, 0], fRr: [0, .7, 0], hL: [.5, 1.0, .1], hR: [-.5, 1.0, .1], rkR: [-.2, -.8, .5], gR: [1, 0, 0], gL: [.4, 0, .4], eL: [1, -.2, -.4], eR: [-1, -.2, -.4] };
  const SM1 = { pel: [0, LH + .05, 0], pelR: [.35, -.35, 0], sp: [.55, -.5, .1], hd: [-.45, -.1, 0], fL: [.2, LA + .5, -.4], fR: [-.2, LA + .25, .3], fLr: [0, 1, 0], fRr: [0, .8, 0], hR: [-.52, 2.15, -.5], rkR: [-.3, .25, -1], eR: [-1, 0, -.5], gR: [1, 0, 0], hL: [.45, 2.0, .55], eL: [1, -.5, 0], gL: [0, 1, 0] };
  const SM2 = { pel: [0, LH + .05, .05], pelR: [-.2, .2, 0], sp: [-.3, .3, 0], hd: [.2, -.2, 0], fL: [.2, LA + .2, .25], fR: [-.2, LA + .45, -.35], fLr: [0, .6, 0], fRr: [0, 1.2, 0], hR: [-.3, 2.3, .45], rkR: [0, .8, .6], eR: [-1, 0, -.3], gR: [1, 0, 0], hL: [.4, 1.1, -.1], eL: [1, -.3, -.5], gL: [1, 0, 0] };
  const SM3 = { pel: [0, LH, .1], pelR: [-.6, .6, 0], sp: [-.55, .6, 0], hd: [.3, .2, 0], fL: [.22, LA + .1, .4], fR: [-.2, LA + .6, -.5], fLr: [0, .4, 0], fRr: [0, 1.3, 0], hR: [.25, .8, .6], rkR: [.6, -.7, .3], eR: [-.4, -.8, -.3], gR: [1, 0, 0], hL: [.5, 1.2, -.4], eL: [1, 0, -.6], gL: [1, 0, 0] };
  const skyLight = (fill = .1, hemi = .35) => { E.hemi.intensity = hemi; E.fill.intensity = fill; E.lamp.intensity = 0; E.moonL.position.set(SKY.x - 3, SKY.y + 5, SKY.z - 14); E.moonL.target.position.set(SKY.x, SKY.y + 1.3, SKY.z); E.moonL.intensity = 3.6; scene.fog.density = 0; };
  const moonBehind = (o, s, off = [0, 0, 0]) => { const p = V3(...o.p), d = V3(...o.t).sub(p).normalize(); C.moon = { p: p.add(d.multiplyScalar(250)).add(V3(...off)), s }; };
  const smashHit = () => C.probe('lung', SM2, () => C.rkHead('lung'));
  S(35.8, 38.6, 'moon-windup', (lt) => {
    C.place('lung', sky(0, 0, 0), .9); const hp = smashHit();
    C.L(mixPose(SM0, SM1, u01(lt, .15, 2.5), lb), { serious: 1 }); skyLight();
    C.shuttle(hp.clone().add(V3(0, Math.sin(C.t * 2) * .03, 0)), V3(Math.sin(C.t * 1.5) * .3, -1, Math.cos(C.t * 1.5) * .3));
    const u = u01(lt, 0, 2.8, 'lin'), o = { p: sky(lerp(-.9, -.6, u), lerp(-.7, -.3, u), lerp(6.4, 5.3, u)), t: sky(.1, 1.55, 0), fov: 30, ap: .4, hand: .5 };
    C.camera(o); moonBehind(o, 30, [2, 6, 0]); C.ton.root.visible = false;
  });
  // ---------- 22. the eyes ----------
  S(38.6, 39.4, 'eyes', (lt) => {
    C.place('lung', sky(0, 0, 0), 0); C.L({ ...SM0, hd: [0, 0, 0] }, { serious: 1 }); skyLight(.5, .55); E.lamp.position.set(SKY.x + 1.6, SKY.y + 2.5, SKY.z + 2.6); E.lamp.intensity = 34; C.shuttle(V3(), null, false); C.ton.root.visible = false;
    const o = { look: 'lung', off: [0, .035, 0], rel: [.05, -.02, .8 - .14 * lt], fov: 24, ap: 1.5, shake: .05, hand: 1.2 }; C.camera(o);
    const hp = V3(SKY.x, SKY.y + 1.99, SKY.z); C.moon = { p: hp.clone().add(V3(-8, 4, -250)), s: 44 }; E.streaks(hp, C.t * 2, true, 4, 2.2);
  });
  // ---------- 23. SMASH ----------
  S(39.4, 40.4, 'smash', (lt) => {
    C.place('lung', sky(0, 0, 0), .9); const hp = smashHit(); C.ton.root.visible = false;
    C.L(KL([[0, SM1], [.34, { ...SM1, sp: [.62, -.58, .1], hR: [-.55, 2.1, -.58] }, 'io'], [.5, SM2, 'i'], [.62, SM2], [.8, SM3, 'o'], [1.0, { ...SM3, hR: [.28, .74, .56] }]], lt), { serious: 1 }); skyLight(.55, .6);
    const a = lt - .62, dir = V3(.78 * .5, -1, .62 * .5).normalize(), sp = a > 0 ? hp.clone().add(dir.clone().multiplyScalar(a * 95)) : hp;
    C.shuttle(sp, lt < .5 ? V3(0, -1, .1) : dir);
    const o = { p: sky(-3.0, 1.5, 3.9), t: sky(.25, 1.75, .2), fov: 40, ap: .5, shake: lt > .5 ? .9 * Math.exp(-(lt - .5) * 5) : 0 }; C.camera(o); moonBehind(o, 30, [-8, 16, 0]);
    if (lt > .5) { C.postO.flash = .12 * Math.exp(-(lt - .5) * 14); fxL.position.copy(hp); fxL.intensity = 22 * Math.exp(-(lt - .5) * 6); }
    C.after = () => { if (lt > .5) { const b = lt - .5; if (b < .4) { E.ring.visible = true; E.ring.position.copy(hp); E.ring.quaternion.copy(C.cam.quaternion); const s = .5 + 16 * b; E.ring.scale.set(s, s, 1); E.ring.material.opacity = 1 - b / .4; } C.bill(glowS, sp, a > 0 ? 2.2 : 1.2 + 6 * b, 1); if (a > 0) C.trail(E.fire, sp, dir.clone().negate(), .55, Math.min(a * 95, 16)); } };
  });
  // ---------- 24. meteor ----------
  const MA = V3(3, 95, -9), mdir = IMP.clone().sub(MA).normalize();
  S(40.4, 42.2, 'meteor', (lt) => {
    const k = .1 + .8 * (lt / 1.8), sp = MA.clone().lerp(IMP, k); lungGone(); launchScar(12);
    C.shuttle(sp, mdir); C.T({ ...tSit(C.t), hd: [0, -.85, 0] }, { mo: 1.2, mw: .8, eo: 1.3, ps: .45, bh: 1, shock: 1 });
    const cp = sp.clone().sub(mdir.clone().multiplyScalar(3.6)).add(V3(.4, 0, -.45));
    C.camera({ p: [cp.x, cp.y, cp.z], t: [IMP.x, 0, IMP.z - .4], up: [0, 0, -1], fov: 56, focus: 3.6, ap: .8, shake: .3, hand: 1 });
    scene.fog.density = .004; fxL.position.copy(sp).add(V3(0, 1, 0)); fxL.distance = 80; fxL.intensity = 900; E.streaks(sp, C.t * 2.2, true, 9, 2.6);
    C.after = () => { C.bill(glowS, sp, 1.9 + Math.sin(C.t * 60) * .18, 1); };
  });
  // ---------- impact helpers ----------
  const smoke = () => { for (let k = 0; k < 6; k++) E.dust(72 + k * 2, 2, IMP, ((C.t * .5 + k / 6) % 1) * 1.6, { speed: .12, up: 1.7, size: .28, life: 1.6, seed: 50 + k, grow: 1.2 }); };
  const impactFX = (a) => {
    C.shuttle(IMP.clone().add(V3(0, .07, 0)), V3(.18, -1, .12));
    E.crack.visible = true; E.crack.position.set(IMP.x, .011, IMP.z); E.crack.scale.set(3.6, 3.6, 1); E.setDebris(IMP, a);
    E.crack2.visible = true; E.crack2.position.set(0, .012, -3.2); E.crack2.scale.set(4.6, 4.6, 1);
    if (a < .6) { E.ring.visible = true; E.ring.position.set(IMP.x, .06, IMP.z); const s = 1 + 36 * a; E.ring.scale.set(s, s, 1); E.ring.material.opacity = 1 - a / .6; }
    E.dust(0, 56, IMP, a, { speed: 4.2, up: 2.2, size: .55, life: 1.5, seed: 31, ring: .4, grow: 1.0 });
    const w = Math.exp(-1.8 * a) * Math.sin(12 * a); E.net.rotation.x = -.35 * w; E.net.position.z = -.15 * w;
    E.laundry.forEach((m, i) => { const th = (1.1 * Math.exp(-1.2 * a) * (.6 + .4 * Math.sin(17 * a + i)) + .06 * Math.sin(C.t * 2 + i)) * Math.min(1, a * 8); m.rotation.set(0, Math.PI / 2, 0); m.rotateX(th); m.position.set(m.userData.home.x + .31 * Math.sin(th), m.userData.home.y + .31 * (1 - Math.cos(th)), m.userData.home.z); });
    const k = u01(a, .05, .8, 'o');
    E.stools.forEach((s, i) => { s.position.x -= k * (.8 + i * .5); s.position.z += k * (.5 - i * .9); s.position.y = .17 * u01(a, .5, .8) + Math.sin(k * Math.PI) * .5; s.rotation.z = k * (Math.PI * 2.5); });
    E.jug.forEach((j, i) => { j.position.x -= k * 1.5; j.position.z += k * .9; j.position.y = lerp(j.position.y, .14, u01(a, .1, .7, 'i')) + Math.sin(k * Math.PI) * .4; j.rotation.z = k * Math.PI * 1.5; j.rotation.x = k * 1.2; });
    E.bike.rotation.z = -.12 - 1.3 * u01(a, .1, .6, 'i'); E.bike.position.y = .05 * u01(a, .1, .6);
    E.board.rotation.z = .17 * (1 - Math.exp(-4 * a)) + .08 * Math.exp(-3 * a) * Math.sin(22 * a);
    E.cat.position.y += .28 * Math.sin(u01(a, .08, .5, 'lin') * Math.PI);
    fxL.position.set(IMP.x, .7, IMP.z); fxL.distance = 30; fxL.intensity = 520 * Math.exp(-5 * a) + 7 + 2 * Math.sin(C.t * 23);
    if (a < .5) C.postO.flash = .2 * Math.exp(-12 * a);
    if (a > .9) smoke();
  };
  const tonGone = () => { C.ton.root.visible = false; };
  // ---------- 25. Ton sees the meteor ----------
  const shield = { ...J6, hR: [-.22, 1.0, -.6], rkR: [1, .12, .05], eR: [-1, -.2, -.2], hL: [.24, 1.0, -.58], eL: [1, -.2, -.2], gL: [.9, 0, 0], hd: [0, -.7, 0], sp: [0, .12, 0] };
  const tShield = (t, amp = 1) => { const j = Math.sin(t * 43) * .009 * amp, j2 = Math.sin(t * 37) * .008 * amp; return { ...shield, hR: [-.22 + j, 1.0 + j2, -.6], hL: [.24 + j2, 1.0 + j, -.58], pel: [j * .4, .17 + j2 * .3, -.45], kL: [.2 + j * 8, 1, .3], kR: [-.2 + j2 * 8, 1, .3] }; };
  S(42.2, 43.6, 'ton-panic', (lt) => {
    lungGone(); launchScar(14);
    const r = u01(lt, .4, .72, 'o');
    C.T(mixPose({ ...tSit(C.t), hd: [0, -.85, 0] }, tShield(C.t, 1 + lt), r, tb), keyFace([[0, { mo: 1.2, mw: .8, eo: 1.3, ps: .45, bh: 1, shock: 1, py: -.5 }], [.4, { mo: 1.5, mw: .9, eo: 1.35, ps: .3, bh: 1, shock: 1, sweat: 2, teeth: 1, tongue: 1, py: -.5 }], [.85, { mo: 1.5, mw: .9, eo: 1.35, ps: .3, bh: 1, shock: 1, sweat: 2, teeth: 1, tongue: 1, py: -.5 }], [1.05, { eo: .05, teeth: 1, ms: -.6, bl: -.5, br: -.5, bh: .3, sweat: 3, tear: .5 }]], lt));
    fxL.position.set(.3, 9 - 4.5 * lt, 2.2); fxL.distance = 40; fxL.intensity = 10 + 70 * lt * lt;
    C.camera({ look: 'ton', off: [0, 0, 0], rel: [.32, .8, -1.5 + .12 * lt], fov: 32, ap: 2.4, shake: .06 + .22 * lt, hand: 1.5 });
  });
  // ---------- 26. impact ----------
  const flail = { pel: [0, TH, 0], pelR: [0, -.2, 0], sp: [0, -.3, 0], hd: [0, -.4, 0], hL: [.62, 1.5, .1], hR: [-.6, 1.42, .15], eL: [0, -1, 0], eR: [0, -1, 0], gL: [.05, 0, 1], gR: [.05, 0, 1], fL: [.36, .22, .25], fR: [-.3, .12, -.1], fLr: [.4, .5, 0], fRr: [-.4, .3, 0] };
  S(43.6, 45.9, 'impact', (lt) => {
    lungGone(); const a = lt - .7, cp = [-4.0, 1.1, 7.4];
    if (a < 0) {
      launchScar(14); const sp = IMP.clone().sub(mdir.clone().multiplyScalar(-a * 80)); C.shuttle(sp, mdir);
      C.T(tShield(C.t, 2.5), { eo: .05, teeth: 1, ms: -.6, bl: -.5, br: -.5, bh: .3, sweat: 3, tear: .5 });
      fxL.position.copy(sp).add(V3(0, .5, 0)); fxL.distance = 80; fxL.intensity = 420;
      C.after = () => { C.bill(glowS, sp, 2.0, 1); C.trail(E.fire, sp, mdir.clone().negate(), .6, 11, .95); };
    } else {
      impactFX(a);
      const th = -10 * a, tr = V3(.9 * a, .9 + 17 * a - 3 * a * a, 3.65 + 7.5 * a);
      C.place('ton', [tr.x, tr.y - .9 * Math.cos(th), tr.z + .9 * Math.sin(th)], Math.PI, th);
      const fl = Math.sin(a * 22) * .12;
      C.T(mixPose(tShield(0, 0), { ...flail, hL: [.62, 1.5 + fl, .1], hR: [-.6, 1.42 - fl, .15], fL: [.36, .22 - fl, .25], fR: [-.3, .12 + fl, -.1] }, u01(a, 0, .12, 'o'), tb), { mo: 1.5, mw: .9, eo: 1.35, ps: .3, bh: 1, shock: 1, tear: .6, teeth: 1, tongue: 1 });
      if (a > .04) { C.rkT.visible = false; const f = C.rkFree; f.visible = true; f.position.set(-.3 - 2.2 * a, 1.0 + 12 * a - 4.9 * a * a, 3.9 + 2.5 * a); f.rotation.set(a * 17, a * 5, a * 9); }
      if (a > 1.0) E.dust(64, 24, V3(cp[0] + .95, cp[1] - .1, cp[2] - 2.0), a - 1.0, { speed: 2.2, up: .9, size: 1.5, life: 5, grow: 3.5, seed: 41, col: 0x9aa0b6 });
    }
    C.camera({ p: cp, t: [.1, 1.25, 2.4], fov: 44, ap: 1.0, focus: 6.5, shake: a > 0 ? 1.7 * Math.exp(-2.6 * a) + .05 : .12 + .25 * lt });
  });
  // ---------- 27. the cat watches Ton fly ----------
  S(45.9, 47.6, 'cat', (lt) => {
    lungGone(); impactFX(1.6 + lt); C.rkT.visible = false; const u = clamp((lt - .3) / 1.4, 0, 1);
    const cp = V3(-5.75, 2.62, 2.55), d = V3(-7.2, 2.5, 1.62).sub(cp).normalize(), side = V3(-d.z, 0, d.x), c = cp.clone().add(d.clone().multiplyScalar(40));
    const tp = c.add(side.multiplyScalar(lerp(6.5, -6.5, u))).add(V3(0, 5 + 2.4 * Math.sin(u * Math.PI), 0)), th = -7 * lt;
    C.place('ton', [tp.x, tp.y, tp.z], Math.PI * .5, th); C.T(flail, { mo: 1.5, eo: 1.3, shock: 1 });
    const hu = u01(lt, .4, 1.4);
    E.catHead.rotation.set(-.5 - .15 * Math.sin(hu * Math.PI), lerp(1.0, -.7, hu), 0);
    C.camera({ p: [cp.x, cp.y, cp.z], t: [-7.2, 2.5, 1.62], fov: 26, ap: 2.2, hand: .8, focus: 1.75 });
    E.dust(64, 12, V3(cp.x - .9, cp.y - .1, cp.z - .55), 1.6 + lt * 3.2, { speed: .5, up: .3, size: .6, life: 2.4, grow: .5, seed: 43, col: 0x9aa0b6 });
  });
  // ---------- 28. Lung floats back down ----------
  const lFall = { pel: [0, LH - .03, 0], sp: [0, -.05, 0], hd: [0, .1, 0], hL: [.5, 1.0, .05], hR: [-.5, 1.0, .05], eL: [1, -.2, -.5], eR: [-1, -.2, -.5], rkR: [-.3, -.85, .3], gR: [1, 0, 0], gL: [.6, 0, .3], fL: [.16, LA - .03, 0], fR: [-.16, LA - .03, 0], fLr: [.14, .6, 0], fRr: [-.14, .6, 0] };
  const lAbs = { pel: [0, LH - .22, -.03], pelR: [0, .15, 0], sp: [0, .2, 0], hd: [0, -.1, 0], hL: [.5, .78, .12], hR: [-.5, .78, .12], eL: [1, -.2, -.5], eR: [-1, -.2, -.5], rkR: [-.2, -.9, .35], gR: [1, 0, 0], gL: [.6, 0, .3] };
  S(47.6, 50.0, 'lung-lands', (lt) => {
    impactFX(3.3 + lt); tonGone();
    const u = clamp(lt / 1.1, 0, 1), y = 9 * Math.pow(1 - u, 2.2);
    C.place('lung', [0, y, -3.2], 0);
    C.L(KL([[0, lFall], [1.1, lFall], [1.3, lAbs, 'o'], [1.75, { ...lIdle(C.t), hL: lb.hL, eL: lb.eL }, 'io'], [1.9, { ...lIdle(C.t), hL: lb.hL, eL: lb.eL }], [2.3, lIdle(C.t), 'io']], lt), lt < 1.72 ? { serious: 1 } : { lid: .35 });
    if (lt > 1.1) E.dust(64, 8, LP, lt - 1.1, { speed: .8, up: .2, size: .28, life: .6, seed: 44 });
    C.camera({ p: [.95, .45, -.6], t: [0, 1.3 + y * .4, -3.2], fov: 42, ap: 1.8, shake: lt > 1.1 && lt < 1.2 ? .12 : 0 });
  });
  // ---------- 29. crater ----------
  S(50.0, 51.3, 'crater', (lt) => {
    impactFX(5.7 + lt); tonGone(); C.L(lIdle(C.t), { lid: .35 });
    const u = lt / 1.3;
    C.camera({ p: [lerp(1.75, 1.4, u), lerp(1.3, 1.0, u), lerp(4.4, 4.0, u)], t: [IMP.x, .14, IMP.z], fov: 34, ap: 2.4 });
  });
  // ---------- 30. scoreboard ----------
  S(51.3, 52.4, 'score', (lt) => {
    impactFX(7 + lt); tonGone(); C.L(lIdle(C.t), { lid: .35 });
    const b = lt - .45; C.scoreV = [0, b > 0 ? 1 : 0];
    if (b > 0) { E.board.rotation.z += .06 * Math.exp(-6 * b) * Math.sin(30 * b); E.dust(64, 5, V3(4.2, 1.02, .22), b, { speed: .25, up: .15, size: .06, life: .45, seed: 45, col: 0xe8e8e0, grow: .8 }); }
    C.camera({ p: [2.2 + .04 * lt, 1.15, 1.4], t: [4.3, 1.0, .0], fov: 42, ap: 2.4 });
  });
  // ---------- 31. Ton comes back down ----------
  const lie = { pel: [0, TH, 0], hd: [.45, 0, 0], hL: [.62, 1.28, -.07], hR: [-.55, 1.44, -.07], eL: [0, -1, 0], eR: [0, -1, 0], gL: [.1, 0, 1], gR: [.1, 0, 1], fL: [.3, TA, -.03], fR: [-.22, TA, -.03], fLr: [.5, 0, 0], fRr: [-.5, 0, 0] };
  const tonLie = (y = .12) => C.place('ton', [-.2, y, 3.0], Math.PI, -Math.PI / 2);
  const dazed = (t) => ({ swirl: 1 + t * 7, mo: .45 + .15 * Math.sin(t * 5), mw: .9, tongue: 1, ms: -.3, bh: .4 });
  S(52.4, 55.2, 'ton-returns', (lt) => {
    impactFX(8.1 + lt); C.scoreV = [0, 1]; C.rkT.visible = false; C.L(lIdle(C.t), { lid: .35 });
    const f = lt < .7; let y = f ? lerp(17, .12, clamp((lt - .15) / .55, 0, 1)) : .12 + (lt < 1.1 ? .3 * Math.sin((lt - .7) / .4 * Math.PI) : 0);
    tonLie(y);
    const w = f ? Math.sin(lt * 40) * .14 : 0, tw = lt > 1.7 ? Math.max(0, Math.sin((lt - 1.7) * 13)) * Math.exp(-(lt - 1.7) * 2.2) * .2 : 0;
    C.T({ ...lie, hL: [.62, 1.28 + w, .12 * (f ? 1 : 0) - .07], hR: [-.55, 1.44 - w, .15 * (f ? 1 : 0) - .07], fL: [.3, TA, -.03 + (f ? .2 + w : 0)], fR: [-.22, TA, -.03 + (f ? .1 - w : 0) + tw] }, f ? { mo: 1.4, eo: 1.3, ps: .4, shock: 1, bh: 1 } : dazed(C.t));
    if (!f) E.dust(64, 8, V3(-.2, 0, 3.9), lt - .7, { speed: 1.9, up: .6, size: .45, life: 1.0, seed: 46 });
    C.camera({ p: [1.25, 2.75, 1.45], t: [-.2, .1 + (f ? 1.2 * (1 - u01(lt, .15, .7)) : 0), 3.9], fov: 40, ap: 1.4, shake: !f ? .9 * Math.exp(-(lt - .7) * 5) : 0 });
  });
  // ---------- 32. swirl eyes ----------
  S(55.2, 57.4, 'ton-dazed', (lt) => {
    impactFX(10.9 + lt); C.scoreV = [0, 1]; C.rkT.visible = false; C.L(lIdle(C.t), { lid: .35 }); tonLie();
    C.T({ ...lie, hd: [.45 + .12 * Math.sin(C.t * 2.2), 0, .08 * Math.sin(C.t * 1.7)] }, dazed(C.t));
    C.camera({ look: 'ton', off: [0, 0, -.02], rel: [.1, 1.12 - .06 * lt, -.12], up: [0, 0, 1], fov: 30, ap: 2.4, hand: .9 });
    C.after = () => { const h = C.headPos('ton'), an = C.t * 5; C.bill(twinkle, h.add(V3(Math.cos(an) * .2, .22, Math.sin(an) * .2 + .05)), .13, 1); };
  });
  // ---------- 33. final picture ----------
  S(57.4, 60, 'final', (lt) => {
    impactFX(13.1 + lt); C.scoreV = [0, 1]; C.rkT.visible = false; tonLie();
    const hit = .78, b = lt - hit, jerk = b > 0 ? Math.exp(-b * 7) * Math.max(0, Math.sin(b * 16)) * .22 : 0;
    C.T({ ...lie, hL: [.62, 1.28, -.07 + jerk], hR: [-.55, 1.44, -.07 + jerk], fL: [.3, TA, -.03 + jerk * 1.6], fR: [-.22, TA, -.03 + jerk * 1.3] }, dazed(Math.min(C.t, 59.0)));
    const yw = u01(lt, .9, 1.25) * (1 - u01(lt, 1.6, 1.85));
    C.L(lIdle(Math.min(C.t, 59.3), { ...lEar, hd: [.1, .05 - .3 * yw, .14] }), lt < .9 ? { lid: .35 } : lt < 1.9 ? keyFace([[.9, { lid: .35 }], [1.25, { eo: .05, mo: 1.6, mw: 1.05, bh: .8 }], [1.6, { eo: .05, mo: 1.7, mw: 1.05, bh: .8 }], [1.85, { lid: .45 }]], lt) : { lid: .4 });
    const f = C.rkFree; f.visible = true;
    if (b < 0) { const u = clamp((lt - .3) / (hit - .3), 0, 1); f.position.set(-.2, lerp(8, .36, u), 3.95); f.rotation.set(lt * 14, .4, 1.57); }
    else { const u = clamp(b / .45, 0, 1); f.position.set(-.2 - .62 * u, .36 + .5 * Math.sin(u * Math.PI) * (1 - u * .3) - .32 * u, 3.95 + .2 * u); f.rotation.set(hit * 14 + (1 - Math.pow(1 - u, 2)) * 2.3, .4, 1.57); if (u >= 1) { f.rotation.set(Math.PI / 2, 0, .5); f.position.y = .03; } }
    C.camera({ p: [.22, 1.25, 6.3 - .04 * lt], t: [0, 0, 1.5], fov: 46, ap: 1.2, focus: 5, hand: lt < 1.6 ? .7 : .25, shake: b > 0 && b < .1 ? .1 : 0 });
    C.postO.fade = 1 - u01(lt, 2.25, 2.58);
  });
  return shots;
}

// ---------- props + story helpers on C (runs once) ----------
export function setup(C) {
  const { ton, lung, scene } = C;
  const rkT = makeRacket('#e33b2e'); ton.B.hdR.add(rkT); rkT.position.set(0, -.06 * 1.08, 0);   // racket = child of the hand bone, y offset = -.06 * handScale
  const rkL = makeRacket('#2b62c9'); lung.B.hdR.add(rkL); rkL.position.set(0, -.06 * 1.5, 0);
  const rkFree = makeRacket('#e33b2e'); scene.add(rkFree); rkFree.visible = false;                // a loose copy for when the racket leaves the hand
  const sh = makeShuttle(1.6); scene.add(sh);
  Object.assign(C, { rkT, rkL, rkFree, sh });
  C.T = (pose, face) => C.act('ton', pose, face);
  C.L = (pose, face) => C.act('lung', pose, face);
  C.shuttle = (p, dir, vis = true) => { C.shSet = true; sh.visible = vis; if (!vis) return; sh.position.copy(p); if (dir) sh.lookAt(p.clone().add(dir)); };
  C.rkHead = (who) => { const r = who === 'ton' ? rkT : rkL; return r.localToWorld(V3(0, 0, .518)); };
}
// ---------- per-frame defaults (runs before every shot function) ----------
let scoreDrawn = '0,0';
export function reset(C) {
  C.rkT.visible = true; C.rkL.visible = true; C.rkFree.visible = false; C.sh.visible = true; C.sh.scale.setScalar(1.6);
  C.moon = null; C.shSet = false; C.scoreV = [0, 0];
}
// ---------- shuttle path: straight arcs between the racket-head positions measured at the hit times ----------
const hitP = {};
function seg(a, b, pa, pb, h, t, pw = 1.7) { const u = clamp((t - a) / (b - a), 0, 1), k = 1 - Math.pow(1 - u, pw); const p = pa.clone().lerp(pb, k); p.y = lerp(pa.y, pb.y, u) + h * 4 * u * (1 - u); return p; }
function shuttlePos(t) {
  const H0 = HITS[0];
  if (t < TIMES.toss) return null; // in hand
  if (t < H0.t) { const u = (t - TIMES.toss) / (H0.t - TIMES.toss); const p = hitP.toss.clone().lerp(hitP[0], u); p.y += .25 * 4 * u * (1 - u) * .6; return p; }
  for (let i = 0; i < HITS.length - 1; i++) if (t < HITS[i + 1].t) return seg(HITS[i].t, HITS[i + 1].t, hitP[i], hitP[i + 1], HITS[i].h ?? 1.5, t, HITS[i].pw ?? 1.7);
  const n = HITS.length - 1, u = t - HITS[n].t; const p = hitP[n].clone(); p.y += 26 * u - 1.2 * u * u; p.z -= 1.4 * u; p.x += .2 * u; return p;
}
// ---------- runs every frame after the characters are posed, before the camera ----------
export function afterPose(C, t, pre) {
  const sh = C.sh;
  if (!pre && !C.shSet) {
    let p = shuttlePos(t);
    if (!p) { p = C.handPos('ton', 'L'); sh.position.copy(p); sh.lookAt(p.clone().add(V3(0, -1, .01))); }
    else { const q = shuttlePos(t + 1 / 120) || p; const d = q.clone().sub(p); sh.position.copy(p); if (d.lengthSq() > 1e-9) sh.lookAt(p.clone().add(d)); }
  }
  const sc = C.scoreV.join(','); if (sc !== scoreDrawn) { C.E.drawScore(C.scoreV[0], C.scoreV[1]); scoreDrawn = sc; }
}
// ---------- runs once after buildShots: where is the racket head at each hit ----------
export function prepass(C, apply) {
  apply(TIMES.toss, true); hitP.toss = C.handPos('ton', 'L');
  HITS.forEach((h, i) => { if (h.p) { hitP[i] = V3(h.p[0], h.p[1], h.p[2]); return; } apply(h.t, true); hitP[i] = C.rkHead(h.by); });
  C.hitP = hitP;
}
