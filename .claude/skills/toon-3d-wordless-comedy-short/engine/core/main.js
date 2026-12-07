// Page entry. URL: index.html?story=<folder under stories/>&w=540&h=960
// Hooks for the node tools: window.still(spec) (character sheet stills), window.at(t) / window.frame(f) (film frames), window.info().
import * as THREE from 'three';
import { Post } from './post.js';
import { drawFace } from './face.js';
import { makeFilm } from './film.js';

const qp = new URLSearchParams(location.search);
const W = +qp.get('w') || 540, H = +qp.get('h') || 960, storyName = qp.get('story') || 'badminton';
const story = await import(`/stories/${storyName}/story.js`);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // post does gamma
const post = new Post(renderer, W, H);
const G = { THREE, renderer, post, W, H, canvas };
window.G = G;

// ---------- sheet (character test) scene ----------
function sheetScene() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x2a3350);
  const moon = new THREE.DirectionalLight(0xbfd4ff, 2.2); moon.position.set(-3, 6, 4); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera; sc.left = -3; sc.right = 3; sc.top = 4; sc.bottom = -1; sc.near = .5; sc.far = 20; moon.shadow.bias = -.0015; moon.shadow.normalBias = .02;
  s.add(moon, new THREE.HemisphereLight(0x8fa6e0, 0x3a3342, 1.5));
  const warm = new THREE.PointLight(0xffb070, 14, 12, 2); warm.position.set(2.5, 2.5, 2); s.add(warm);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshToonMaterial({ color: 0x4a5068 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  return s;
}
// spec: { char:'<name>'|'all', yaw, pose:{..}|m=>({..}), face:{..}, cam:[x,y,z], tgt:[x,y,z], fov, focus, ap, <propName>:1 }
let SS = null;
window.still = (spec) => {
  if (!SS) { SS = { s: sheetScene(), cast: story.makeCast() }; for (const n in SS.cast) SS.s.add(SS.cast[n].root); SS.props = story.sheetProps ? story.sheetProps(SS.cast) : {}; }
  const { s, cast } = SS, names = Object.keys(cast), all = !spec.char || spec.char === 'all' || spec.char === 'both';
  const sx = (story.SHEET && story.SHEET.x) || {};
  names.forEach((n, i) => {
    const c = cast[n]; c.root.visible = all || spec.char === n;
    c.root.position.x = all && names.length > 1 ? (sx[n] ?? (i - (names.length - 1) / 2) * 1.05) : 0;
    c.root.rotation.y = spec.yaw || 0;
    c.setPose(spec.pose ? { ...c.base, ...(typeof spec.pose === 'function' ? spec.pose(c.meas) : spec.pose) } : c.base);
    drawFace(c.face.canvas.getContext('2d'), c.cfg, spec.face || {}); c.face.tex.needsUpdate = true;
  });
  for (const k in SS.props) SS.props[k].visible = !!spec[k];
  const cam = new THREE.PerspectiveCamera(spec.fov || 30, W / H, .1, 400);
  const cp = spec.cam || [0, 1.1, 5.2], ct = spec.tgt || [0, .95, 0];
  cam.position.set(...cp); cam.lookAt(...ct); cam.updateMatrixWorld();
  s.updateMatrixWorld(true);
  post.render(s, cam, { focus: spec.focus || 5.2, aperture: spec.ap ?? 0, seed: 1 });
  return canvas.toDataURL('image/jpeg', .93);
};
let FILM = null; const film = () => FILM || (FILM = makeFilm(G, story)); window.film = film;
window.info = () => { const F = film(); return { story: storyName, dur: F.dur, frames: Math.round(F.dur * 30), shots: F.shots.map(s => ({ name: s.name, t0: s.t0, t1: s.t1 })) }; };
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
// at(t, jpegQuality, mb, shutter): mb > 1 = number of sub-frames accumulated for motion blur (off for final renders: toon lines stay crisp)
window.at = (t, q = .9, mb = 0, sh = .5) => { const F = film(); if (mb > 1) { for (let i = 0; i < mb; i++) { F.render(t + (i / mb - .5) * sh / 30, Math.round(t * 30)); actx.globalAlpha = 1 / (i + 1); actx.drawImage(canvas, 0, 0); } actx.globalAlpha = 1; return acc.toDataURL('image/jpeg', q); } F.render(t); return canvas.toDataURL('image/jpeg', q); };
window.frame = (f, q = .93, mb = 0) => window.at(f / 30, q, mb);
window.ready = true;
