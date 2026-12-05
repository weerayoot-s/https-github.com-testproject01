// The Clock They Set Wrong on Purpose — full-3D Short, rendered frame by frame.
// Every frame is a pure function of time t (seconds). No wall clock, no accumulated state, seeded randomness only.
import * as THREE from 'three';

const W = 1080, H = 1920;
const out = document.getElementById('out');
const octx = out.getContext('2d');
const glCanvas = document.createElement('canvas');
glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const vlerp = (a, b, t) => a.clone().lerp(b, t);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const FONT = 'Inter, "DejaVu Sans", sans-serif';

// A flat panel whose canvas is redrawn only when its content key changes.
function makePanel(pw, ph, worldW, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: opts.depthWrite ?? false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldW * ph / pw), mat);
  let key = null;
  return { mesh, cv, ctx: cv.getContext('2d'), draw(k, fn) { if (k === key) return; key = k; const c = cv.getContext('2d'); c.clearRect(0, 0, pw, ph); fn(c, pw, ph); tex.needsUpdate = true; } };
}

// ---------- timeline (from measured word timings of the final narration) ----------
let WORDS = [];
const norm = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function A(line, word, n = 0) { // start time of the nth matching word in a script line (1-indexed)
  const ws = WORDS.filter(o => o.line === line - 1 && norm(o.w) === norm(word));
  if (!ws[n]) throw new Error('anchor ' + line + ' ' + word);
  return ws[n].s;
}
const LS = l => WORDS.find(o => o.line === l - 1).s;
let T = {}, SHOTS = [], CAPS = [], END = 0;

function buildTimeline() {
  const lead = 0.12;
  END = WORDS[WORDS.length - 1].e + 1.8;
  T = {
    wrong: A(1, 'wrong'), before: A(1, 'Before'), engineers: A(1, 'engineers'),
    l2: LS(2), each: A(2, 'Each'), l3: LS(3), soMillionth: A(3, 'So'), thousand: A(3, 'thousand'),
    l4: LS(4), first: A(4, 'The'), goes: A(4, 'goes'), carrying: A(4, 'carrying'),
    l5: LS(5), andBack: A(5, 'And'), doubted: A(5, 'doubted'),
    l6: LS(6), slower: A(6, 'slower'), but: A(6, 'But'), faster: A(6, 'faster'),
    l7: LS(7), watch: A(7, 'watch'), gravityWins: A(7, 'Gravity'), runsFast: A(7, 'The'), predicted: A(7, 'predicted'),
    l8: LS(8), miles: A(8, 'Miles'), so8: A(8, 'So'), ground: A(8, 'ground'), toKeep: A(8, 'to'), sky: A(8, 'sky'),
    l9: LS(9), thats: A(9, "that's"), checked: A(9, 'checked'), inPocket: A(9, 'in', 0), pocket: A(9, 'pocket'),
  };
  const cut = x => Math.max(0, x - lead);
  SHOTS = [
    ['space_intro', 0], ['ground_signal', cut(T.l2)], ['launch', cut(T.l4)], ['space_switch', cut(T.carrying)],
    ['lab_predict', cut(T.l5)], ['space_effects', cut(T.l6)], ['lab_measure', cut(T.l7)], ['ground_high', cut(T.miles)],
    ['lab_bench', cut(T.so8)], ['space_fix', cut(T.toKeep)], ['ground_final', cut(T.l9)], ['space_final', cut(T.thats)],
    ['ground_pocket', cut(T.inPocket)],
  ].map(([name, s], i, arr) => ({ name, s, e: i + 1 < arr.length ? cut(arr[i + 1][1] + lead) : END }));
  // caption chunks: break after punctuation or at 5 words
  let cur = [];
  const flush = () => { if (cur.length) CAPS.push(cur); cur = []; };
  for (const w of WORDS) { cur.push(w); if (/[.,?!…]$/.test(w.w) || w.w.endsWith('...') || cur.length >= 5) flush(); }
  flush();
}

// ---------- shared assets ----------
function makeSat(scale = 1) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a933, metalness: 0.35, roughness: 0.35, emissive: 0x2a1c00 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.9), gold); g.add(body);
  const pcv = document.createElement('canvas'); pcv.width = 256; pcv.height = 96;
  const pc = pcv.getContext('2d'); pc.fillStyle = '#16275e'; pc.fillRect(0, 0, 256, 96); pc.strokeStyle = '#5d7fd6'; pc.lineWidth = 2;
  for (let x = 0; x <= 256; x += 21.3) { pc.beginPath(); pc.moveTo(x, 0); pc.lineTo(x, 96); pc.stroke(); }
  for (let y = 0; y <= 96; y += 24) { pc.beginPath(); pc.moveTo(0, y); pc.lineTo(256, y); pc.stroke(); }
  const ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace;
  const pmat = new THREE.MeshStandardMaterial({ map: ptex, metalness: 0.2, roughness: 0.45, emissive: 0x0a1230 });
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9), new THREE.MeshStandardMaterial({ color: 0xaaaaaa }));
    arm.rotation.z = Math.PI / 2; arm.position.x = s * 1.1; g.add(arm);
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 1.3), pmat); p.position.x = s * 3.35; g.add(p);
  }
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.25, 24), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.6 }));
  dish.position.y = -0.8; g.add(dish);
  for (let i = 0; i < 6; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff })); const ang = i / 6 * Math.PI * 2; a.position.set(Math.cos(ang) * 0.35, -1.05, Math.sin(ang) * 0.35); g.add(a); }
  g.scale.setScalar(scale);
  return g;
}

function makeSwitch() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 1.1), new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.5, metalness: 0.3 }));
  g.add(base);
  const pivot = new THREE.Group(); pivot.position.y = 0.18; g.add(pivot);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.0, 16), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.6, roughness: 0.3 }));
  lever.position.y = 0.5; pivot.add(lever);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), new THREE.MeshStandardMaterial({ color: 0x222222 })); knob.position.y = 1.0; pivot.add(knob);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff2020, emissiveIntensity: 2 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), bulbMat); bulb.position.set(0.65, 0.25, 0.25); g.add(bulb);
  const label = makePanel(512, 160, 2.2); label.mesh.position.set(0, -0.55, 0.56); g.add(label.mesh);
  return {
    group: g, set(on) { // on: 0..1
      pivot.rotation.z = lerp(0.55, -0.55, on);
      const c = new THREE.Color(0xff2020).lerp(new THREE.Color(0x20ff60), on);
      bulbMat.emissive.copy(c); bulbMat.color.copy(c).multiplyScalar(0.3);
      const isOn = on > 0.5;
      label.draw(isOn ? 'on' : 'off', (c2, w, h) => {
        c2.fillStyle = 'rgba(12,16,28,0.92)'; rrect(c2, 4, 4, w - 8, h - 8, 18); c2.fill();
        c2.strokeStyle = isOn ? '#3dff7a' : '#ff4545'; c2.lineWidth = 6; c2.stroke();
        c2.fillStyle = '#cfd6e6'; c2.font = `600 34px ${FONT}`; c2.textAlign = 'center'; c2.fillText('RELATIVITY CORRECTION', w / 2, 62);
        c2.fillStyle = isOn ? '#3dff7a' : '#ff4545'; c2.font = `800 56px ${FONT}`; c2.fillText(isOn ? 'ON' : 'OFF', w / 2, 128);
      });
    }
  };
}

function starField(seed, n, r) {
  const R = rng(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
    const b = 0.5 + R() * 0.5; col.set([b, b, b * (0.9 + R() * 0.2)], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, toneMapped: false }));
}

// ---------- SPACE ----------
const space = new THREE.Scene();
space.background = new THREE.Color(0x02030a);
space.add(starField(7, 3500, 600));
space.add(new THREE.AmbientLight(0x334466, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(60, 25, 40); space.add(sun);
const SUN_DIR = sun.position.clone().normalize();

const NOISE = `
float h(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}`;
const earthMat = new THREE.ShaderMaterial({
  uniforms: { sunDir: { value: SUN_DIR }, cloudT: { value: 0 } },
  vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vP=normalize(position); vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform vec3 sunDir; uniform float cloudT; varying vec3 vN; varying vec3 vP; ${NOISE}
  void main(){ float f=fbm(vP*2.3+vec3(3.1,1.7,0.4)); float land=smoothstep(0.50,0.53,f);
    vec3 ocean=mix(vec3(0.02,0.12,0.38),vec3(0.06,0.32,0.62),smoothstep(0.40,0.50,f));
    float d=fbm(vP*5.0+7.0); vec3 ground=mix(vec3(0.16,0.42,0.17),vec3(0.62,0.53,0.32),smoothstep(0.45,0.62,d));
    vec3 c=mix(ocean,ground,land); c=mix(c,vec3(0.95),smoothstep(0.82,0.9,abs(vP.y)));
    float cl=smoothstep(0.55,0.75,fbm(vP*3.1+vec3(cloudT,0.,cloudT*0.5))); c=mix(c,vec3(1.0),cl*0.75);
    float l=max(dot(normalize(vN),sunDir),0.0); c*=0.06+1.05*l; gl_FragColor=vec4(c,1.0);
    #include <colorspace_fragment>
  }`,
});
const earth = new THREE.Mesh(new THREE.SphereGeometry(10, 128, 96), earthMat); space.add(earth);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(10.6, 96, 64), new THREE.ShaderMaterial({
  uniforms: { sunDir: { value: SUN_DIR } }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 sunDir; varying vec3 vN; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float r=pow(clamp(1.0-abs(dot(v,-vN)),0.,1.),2.0); float l=0.25+0.75*max(dot(-vN,sunDir),0.); gl_FragColor=vec4(vec3(0.3,0.6,1.0)*r*l*1.4,1.);} `,
})); space.add(atmo);

const ORBIT_R = 17, INC = 0.35;
function orbitPos(phase) { const p = v3(Math.cos(phase) * ORBIT_R, 0, Math.sin(phase) * ORBIT_R); p.applyAxisAngle(v3(1, 0, 0), INC); return p; }
const heroPhase = t => 0.55 + 0.018 * t;
const hero = makeSat(1); space.add(hero);
const heroSwitch = makeSwitch(); heroSwitch.group.scale.setScalar(0.42); heroSwitch.group.position.set(0, 0.2, 0.96); heroSwitch.group.rotation.x = Math.PI / 2; hero.add(heroSwitch.group);
const clockPanel = makePanel(1024, 520, 3.4); space.add(clockPanel.mesh);
// orbit ring and constellation
const ringPts = []; for (let i = 0; i <= 256; i++) ringPts.push(orbitPos(i / 256 * Math.PI * 2));
const orbitRing = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.35 }));
space.add(orbitRing);
const constel = [];
for (let i = 0; i < 8; i++) {
  const s = makeSat(0.55); const plane = i % 4, slot = Math.floor(i / 4);
  s.userData = { tilt: 0.35 + plane * 0.0, rotY: plane * Math.PI / 4 * 1.0, ph: slot * Math.PI + plane * 0.8 };
  space.add(s); constel.push(s);
  const pts = []; for (let k = 0; k <= 128; k++) { const a = k / 128 * Math.PI * 2; const p = v3(Math.cos(a) * 27, 0, Math.sin(a) * 27).applyAxisAngle(v3(1, 0, 0), 0.95).applyAxisAngle(v3(0, 1, 0), s.userData.rotY); pts.push(p); }
  if (slot === 0) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.18 })); l.userData.constelRing = true; space.add(l); constel.push(l); }
}
function constelPos(s, t) { const a = s.userData.ph + t * 0.05; return v3(Math.cos(a) * 27, 0, Math.sin(a) * 27).applyAxisAngle(v3(1, 0, 0), 0.95).applyAxisAngle(v3(0, 1, 0), s.userData.rotY); }
// speed trail
const TRAIL_N = 60; const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
const trailCol = new Float32Array(TRAIL_N * 3); for (let i = 0; i < TRAIL_N; i++) { const k = i / TRAIL_N; trailCol.set([0.3 * k, 0.7 * k, 1.0 * k], i * 3); }
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, linewidth: 2, blending: THREE.AdditiveBlending, toneMapped: false }));
space.add(trail);
// gravity well grid
const GRID_Y = -16;
const wellDepth = (x, z) => -11 / (1 + (x * x + z * z) / 60);
const gridLines = [];
for (let i = -12; i <= 12; i++) {
  const a = [], b = [];
  for (let k = -60; k <= 60; k += 1.5) { const u = i * 5; a.push(v3(u, GRID_Y + wellDepth(u, k), k)); b.push(v3(k, GRID_Y + wellDepth(k, u), u)); }
  gridLines.push(a, b);
}
const gridGeo = new THREE.BufferGeometry(); const gp = [];
for (const L of gridLines) for (let k = 0; k < L.length - 1; k++) gp.push(L[k].x, L[k].y, L[k].z, L[k + 1].x, L[k + 1].y, L[k + 1].z);
gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
const grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, toneMapped: false }));
space.add(grid);
const dropGeo = new THREE.BufferGeometry().setFromPoints([v3(0, 0, 0), v3(0, -1, 0)]);
const dropLine = new THREE.Line(dropGeo, new THREE.LineDashedMaterial({ color: 0xffc070, dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0 }));
space.add(dropLine);

function drawClockPanel(state, t) {
  // state: 'run' | 'wrong' | 'slow' | 'test' | 'orbit'
  const us = Math.floor((t * 1e6) % 1e6), s = Math.floor(t) % 60;
  const txt = `08:00:${String(s).padStart(2, '0')}.${String(us).padStart(6, '0')}`;
  const col = { run: '#7fd0ff', wrong: '#ffb52e', slow: '#ffb52e', test: '#ff5a5a', orbit: '#3dff7a' }[state];
  clockPanel.draw(state + txt.slice(0, 13), (c, w, h) => {
    c.fillStyle = 'rgba(6,12,26,0.86)'; rrect(c, 8, 8, w - 16, h - 16, 36); c.fill();
    c.strokeStyle = col; c.lineWidth = 8; c.stroke();
    c.textAlign = 'center'; c.fillStyle = '#d6e2f5'; c.font = `700 52px ${FONT}`;
    c.fillText(state === 'test' ? 'TEST SATELLITE · 1977' : 'ON-BOARD ATOMIC CLOCK', w / 2, 92);
    c.fillStyle = '#ffffff'; c.font = `700 104px "JetBrains Mono", monospace`; c.fillText(txt.slice(0, 13), w / 2, 250);
    c.fillStyle = col; c.font = `800 58px ${FONT}`;
    const tag = { run: 'TICKING IN ORBIT', wrong: 'SET WRONG — ON PURPOSE', slow: 'TUNED SLOW BEFORE LAUNCH', test: 'CORRECTION NOT SWITCHED ON', orbit: '✓ IN STEP WITH EARTH' }[state];
    c.fillText(tag, w / 2, 380);
    if (state === 'slow') { c.font = `600 44px ${FONT}`; c.fillStyle = '#d6e2f5'; c.fillText('rate set slow by 38 μs a day', w / 2, 452); }
    if (state === 'orbit') { c.font = `600 44px ${FONT}`; c.fillStyle = '#d6e2f5'; c.fillText('runs at 10.23 MHz in orbit', w / 2, 452); }
  });
}

function placeHero(t) {
  const hp = orbitPos(heroPhase(t)); hero.position.copy(hp);
  const vel = orbitPos(heroPhase(t) + 0.01).sub(hp).normalize();
  hero.lookAt(hp.clone().add(vel)); hero.rotateY(Math.PI / 2);
  return { hp, vel };
}
function updateSpace(t, shot, u) {
  earth.rotation.y = 1.2 + t * 0.03; earthMat.uniforms.cloudT.value = t * 0.01;
  const { hp, vel } = placeHero(t);
  const showConst = (shot === 'space_intro' && t < T.wrong) || shot === 'space_final';
  for (const s of constel) { s.visible = showConst; if (s.isGroup) { const p = constelPos(s, t); s.position.copy(p); s.lookAt(0, 0, 0); } }
  orbitRing.material.opacity = shot === 'space_effects' ? 0.15 : 0.35;
  // trail
  const ton = shot === 'space_effects' ? sstep(T.l6 - 0.1, T.l6 + 0.6, t) * (1 - 0.6 * sstep(T.but, T.but + 1, t)) : 0;
  trail.material.opacity = ton;
  const arr = trailGeo.attributes.position.array;
  for (let i = 0; i < TRAIL_N; i++) { const p = orbitPos(heroPhase(t) - (TRAIL_N - 1 - i) * 0.012); arr.set([p.x, p.y, p.z], i * 3); }
  trailGeo.attributes.position.needsUpdate = true;
  const gon = shot === 'space_effects' ? sstep(T.but - 0.2, T.but + 1.0, t) : 0;
  grid.material.opacity = 0.55 * gon; dropLine.material.opacity = gon;
  const gy = GRID_Y + wellDepth(hp.x, hp.z);
  dropGeo.setFromPoints([hp, v3(hp.x, gy, hp.z)]); dropLine.computeLineDistances();
  // switch + panel state
  let on = 0, state = 'run';
  if (shot === 'space_intro') state = t < T.wrong ? 'run' : t < T.engineers ? 'wrong' : 'slow';
  if (shot === 'space_switch') state = 'test';
  if (shot === 'space_effects') state = 'test';
  if (shot === 'space_fix' || shot === 'space_final') { state = 'orbit'; on = 1; }
  heroSwitch.set(on); heroSwitch.group.visible = shot !== 'space_intro';
  drawClockPanel(state, t);
  const camPos = space.userData.cam;
  const side = new THREE.Vector3().crossVectors(vel, hp.clone().normalize()).normalize();
  clockPanel.mesh.position.copy(hp).addScaledVector(hp.clone().normalize(), 3.6).addScaledVector(side, 0.2);
  clockPanel.mesh.lookAt(camPos);
  clockPanel.mesh.visible = false; // clock info is shown as 2D cards instead
}

function camSpace(t, shot, u, sh) {
  const hp = orbitPos(heroPhase(t)); const n = hp.clone().normalize();
  const vel = orbitPos(heroPhase(t) + 0.01).sub(hp).normalize();
  const side = new THREE.Vector3().crossVectors(vel, n).normalize();
  const near = hp.clone().addScaledVector(n, 3.0).addScaledVector(side, 10.5).addScaledVector(vel, -2.0);
  const nearTarget = hp.clone().addScaledVector(n, 1.2);
  if (shot === 'space_intro') {
    const k = sstep(0.0, T.before, t);
    const far = v3(4, 9, 64);
    return { pos: vlerp(far, near, k), target: vlerp(v3(0, 0, 0), nearTarget, sstep(0, T.before - 0.5, t)), fov: lerp(40, 46, k) };
  }
  if (shot === 'space_switch' || shot === 'space_fix') {
    const sw = new THREE.Vector3(); heroSwitch.group.getWorldPosition(sw);
    const camP = sw.clone().addScaledVector(n, 2.0).addScaledVector(side, 3.4).addScaledVector(vel, -0.6 + u * 0.08);
    const tgt = vlerp(sw, hp.clone().addScaledVector(n, 1.5), 0.55);
    return { pos: camP, target: tgt, fov: 50 };
  }
  if (shot === 'space_effects') {
    const k = sstep(T.but - 0.3, T.but + 2.2, t);
    const chase = hp.clone().addScaledVector(vel, -9).addScaledVector(n, 3.5).addScaledVector(side, 3);
    const wide = v3(48, 22, 46);
    return { pos: vlerp(chase, wide, k), target: vlerp(hp, v3(0, -6, 0), k), fov: lerp(48, 44, k) };
  }
  // space_final: wide reveal of the constellation
  const a = 0.4 + u * 0.06;
  return { pos: v3(Math.cos(a) * 62, 18 - u * 1.5, Math.sin(a) * 62), target: v3(0, 0, 0), fov: 42 };
}

// ---------- GROUND ----------
const ground = new THREE.Scene();
ground.background = new THREE.Color(0x6aa6e0);
ground.fog = new THREE.Fog(0xa9cdeb, 160, 520);
ground.add(new THREE.HemisphereLight(0xdfefff, 0x8a8070, 1.4));
const gsun = new THREE.DirectionalLight(0xffffff, 2.2); gsun.position.set(40, 80, 30); ground.add(gsun);
const MAP = document.createElement('canvas'); MAP.width = 2048; MAP.height = 2048;
(() => {
  const c = MAP.getContext('2d'), R = rng(42);
  c.fillStyle = '#ece7db'; c.fillRect(0, 0, 2048, 2048);
  c.fillStyle = '#bfe0b0'; c.fillRect(1250, 300, 380, 300); c.fillRect(300, 1400, 300, 420);
  c.strokeStyle = '#8cc6ee'; c.lineWidth = 70; c.beginPath(); c.moveTo(-50, 520); c.bezierCurveTo(600, 380, 900, 900, 2100, 760); c.stroke();
  for (let i = 0; i <= 2048; i += 128) { c.fillStyle = '#ffffff'; const wd = i % 512 === 0 ? 26 : 12; c.fillRect(i - wd / 2, 0, wd, 2048); c.fillRect(0, i - wd / 2, 2048, wd); }
  c.fillStyle = '#f6cf6a'; c.fillRect(1024 - 13, 0, 26, 2048); c.fillRect(0, 1024 - 13, 2048, 26);
})();
const mapTex = new THREE.CanvasTexture(MAP); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.95 }));
groundPlane.rotation.x = -Math.PI / 2; ground.add(groundPlane);
(() => { // seeded low buildings, kept off roads and away from the plaza
  const R = rng(9), geo = new THREE.BoxGeometry(1, 1, 1);
  const mats = [0xf2efe8, 0xd9dde3, 0xc9d3de, 0xe8dccb].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  for (let gx = -12; gx < 12; gx++) for (let gz = -12; gz < 12; gz++) {
    const cx = gx * 12.5 + 6.25, cz = gz * 12.5 + 6.25;
    if (Math.hypot(cx, cz) < 22) continue;
    for (let k = 0; k < 2; k++) {
      if (R() < 0.35) continue;
      const w = 3 + R() * 4, d = 3 + R() * 4, h = 1.5 + R() * R() * 14;
      const m = new THREE.Mesh(geo, mats[Math.floor(R() * 4)]); m.scale.set(w, h, d);
      m.position.set(cx + (R() - 0.5) * 4, h / 2, cz + (R() - 0.5) * 4); ground.add(m);
    }
  }
})();
const phone = new THREE.Group(); ground.add(phone);
const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.5, 12.8), new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.4 }));
phoneBody.position.y = 0.25; phone.add(phoneBody);
const screen = makePanel(600, 1200, 5.9, { depthWrite: true }); screen.mesh.rotation.x = -Math.PI / 2; screen.mesh.position.y = 0.51; phone.add(screen.mesh);
function drawScreen(pin, ring, found) { // pin offset in screen px, ring radius px
  screen.draw(`${pin.toFixed(1)}|${ring.toFixed(1)}|${found}`, (c, w, h) => {
    c.fillStyle = '#000'; rrect(c, 0, 0, w, h, 60); c.fill();
    c.save(); rrect(c, 14, 14, w - 28, h - 28, 50); c.clip();
    c.drawImage(MAP, 820, 620, 400, 800, 14, 14, w - 28, h - 28);
    const cx = w / 2, cy = h / 2;
    if (ring > 1) { c.fillStyle = 'rgba(255,70,70,0.18)'; c.beginPath(); c.arc(cx, cy, ring, 0, 7); c.fill(); c.strokeStyle = '#ff4646'; c.lineWidth = 6; c.stroke(); }
    c.fillStyle = 'rgba(40,120,255,0.25)'; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 24, 0, 7); c.fill(); c.fillStyle = '#2a7bff'; c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
    const px = cx + pin * 0.8, py = cy - pin * 0.6 - 6;
    c.fillStyle = found ? '#22c35e' : '#ff3b3b';
    c.beginPath(); c.moveTo(px, py); c.arc(px, py - 52, 30, Math.PI * 0.75, Math.PI * 2.25); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py - 52, 12, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.92)'; rrect(c, 40, 50, w - 80, 90, 30); c.fill();
    c.fillStyle = '#222'; c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.fillText(found ? '✓ You are here' : 'Finding you…', w / 2, 110);
    c.restore();
  });
}
const SKY_SATS = [v3(-26, 48, -34), v3(24, 54, -30), v3(2, 62, -58)];
const skySats = SKY_SATS.map(p => { const s = makeSat(3.2); s.position.copy(p); s.lookAt(0, 0, 0); ground.add(s); return s; });
const shellMat = new THREE.MeshBasicMaterial({ color: 0x6fd6ff, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, wireframe: true });
const shells = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), shellMat.clone()); ground.add(m); shells.push(m); }
const stamps = SKY_SATS.map(() => { const p = makePanel(640, 150, 22); ground.add(p.mesh); return p; });
const beamGeo = new THREE.BufferGeometry().setFromPoints([SKY_SATS[0], v3(0, 0.6, 0)]);
const beam = new THREE.Line(beamGeo, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 2, gapSize: 1.2, transparent: true, opacity: 0 }));
beam.computeLineDistances(); ground.add(beam);
const bead = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, toneMapped: false })); ground.add(bead);
const errRing = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 128), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
errRing.rotation.x = -Math.PI / 2; errRing.position.y = 0.3; ground.add(errRing);
const errDisk = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.12, depthWrite: false }));
errDisk.rotation.x = -Math.PI / 2; errDisk.position.y = 0.25; ground.add(errDisk);

function updateGround(t, shot, u) {
  // signals: show during ground_signal until the light-speed beat
  const sigOn = shot === 'ground_signal' ? 1 - sstep(T.l3 - 0.3, T.l3 + 0.4, t) : 0;
  shells.forEach((m, i) => {
    const s = i % 3, k = Math.floor(i / 3); const per = 2.1, age = ((t + s * 0.6 + k * per / 3) % per);
    const r = age * 55; m.position.copy(SKY_SATS[s]); m.scale.setScalar(Math.max(0.01, r));
    m.material.opacity = 0.35 * sigOn * (1 - age / per); m.visible = sigOn > 0.01;
  });
  stamps.forEach((p, i) => {
    const on = shot === 'ground_signal' ? sstep(T.each - 0.2, T.each + 0.4, t) * sigOn : 0;
    p.mesh.visible = on > 0.01; p.mesh.material.opacity = on;
    p.mesh.position.copy(SKY_SATS[i]).add(v3(0, 9, 0)); p.mesh.lookAt(ground.userData.cam);
    const us = Math.floor(((t + i * 0.000037) * 1e6) % 1e6);
    p.draw(String(Math.floor(us / 1000)), (c, w, h) => { c.fillStyle = 'rgba(8,14,30,0.85)'; rrect(c, 4, 4, w - 8, h - 8, 30); c.fill(); c.fillStyle = '#9fe0ff'; c.font = `700 70px "JetBrains Mono", monospace`; c.textAlign = 'center'; c.fillText(`08:00:${String(Math.floor(t) % 60).padStart(2, '0')}.${String(us).padStart(6, '0')}`, w / 2, 100); });
  });
  // light beam beat
  const bOn = shot === 'ground_signal' ? sstep(T.l3 - 0.2, T.l3 + 0.3, t) * (1 - sstep(T.soMillionth - 0.2, T.soMillionth + 0.3, t)) : 0;
  beam.material.opacity = bOn; bead.visible = bOn > 0.01;
  const bk = ((t - T.l3) * 0.55) % 1; bead.position.copy(vlerp(SKY_SATS[0], v3(0, 0.6, 0), bk < 0 ? 0 : bk));
  // error ring
  let ringR = 0, pin = 0, found = false;
  if (shot === 'ground_signal') { const k = sstep(T.soMillionth + 0.3, T.thousand + 0.2, t); ringR = 26 * k; pin = 150 * k; }
  if (shot === 'ground_high') { const k = sstep(T.miles, T.so8 - 0.2, t); ringR = lerp(26, 185, k); pin = 170; }
  if (shot === 'ground_final') { const k = sstep(T.l9 + 0.4, T.l9 + 1.8, t); ringR = 26 * (1 - k); pin = 150 * (1 - k); found = k > 0.98; }
  if (shot === 'ground_pocket') { ringR = 0; pin = 0; found = true; }
  errRing.visible = errDisk.visible = ringR > 0.3; errRing.scale.setScalar(Math.max(ringR, 0.01)); errDisk.scale.setScalar(Math.max(ringR, 0.01));
  drawScreen(pin, Math.min(ringR * 9, 520), found);
}

function camGround(t, shot, u) {
  if (shot === 'ground_signal') {
    const k1 = sstep(T.each + 1.0, T.l3 - 0.2, t);      // hold on the satellites while they call out the time, then down to the phone
    const k2 = sstep(T.soMillionth, T.thousand, t);      // rise to see the error ring
    let pos = vlerp(v3(8, 6, 30), v3(4, 26, 30), k1), tgt = vlerp(v3(0, 46, -36), v3(0, 0, 0), k1);
    pos = vlerp(pos, v3(0, 70, 42), k2); tgt = vlerp(tgt, v3(0, 0, -4), k2);
    return { pos, target: tgt, fov: 50 };
  }
  if (shot === 'ground_high') { const k = sstep(T.miles - 0.2, T.so8, t); return { pos: vlerp(v3(0, 120, 90), v3(0, 330, 140), k), target: v3(0, 0, 0), fov: 50 }; }
  if (shot === 'ground_final') return { pos: vlerp(v3(0, 34, 22), v3(0, 22, 12), sstep(T.l9, T.thats, t)), target: v3(0, 0, -0.5), fov: 48 };
  // pocket: settle on the phone
  return { pos: vlerp(v3(2, 18, 10), v3(0, 15, 7), sstep(T.inPocket, END, t)), target: v3(0, 0, -0.3), fov: 48 };
}

// ---------- LAUNCH ----------
const launch = new THREE.Scene();
launch.background = new THREE.Color(0xf0a070);
launch.fog = new THREE.Fog(0xf0a070, 80, 300);
launch.add(new THREE.HemisphereLight(0xffd9b0, 0x4a3a30, 1.3));
const lsun = new THREE.DirectionalLight(0xffe0c0, 2.0); lsun.position.set(-50, 30, 40); launch.add(lsun);
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
  vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 vP; void main(){ float y=normalize(vP).y; vec3 c=mix(vec3(0.98,0.62,0.38),vec3(0.12,0.16,0.42),smoothstep(0.0,0.7,y)); gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` }));
launch.add(skyDome);
const lground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x6d6a5c, roughness: 1 }));
lground.rotation.x = -Math.PI / 2; launch.add(lground);
const pad = new THREE.Mesh(new THREE.BoxGeometry(18, 2, 18), new THREE.MeshStandardMaterial({ color: 0x8b8b8b })); pad.position.y = 1; launch.add(pad);
(() => { const m = new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.7 });
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 3), m); b.position.set(-8, 3 + i * 3, 0); launch.add(b); }
  for (const dx of [-9.4, -6.6]) for (const dz of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 37, 0.3), m); p.position.set(dx, 20.5, dz); launch.add(p); } })();
const rocket = new THREE.Group(); launch.add(rocket);
(() => { const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 26, 32), white); body.position.y = 13; rocket.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.7, 5, 32), white); nose.position.y = 28.5; rocket.add(nose);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 1.2, 32), new THREE.MeshStandardMaterial({ color: 0x2b2f3a })); band.position.y = 21; rocket.add(band);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 2.4), white); const a = i * Math.PI / 2; f.position.set(Math.cos(a) * 2, 2, Math.sin(a) * 2); f.rotation.y = -a; rocket.add(f); } })();
const flame = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.9, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending }));
flame.rotation.x = Math.PI; rocket.add(flame);
const puffs = []; { const R = rng(5); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xeae2d8, transparent: true, roughness: 1 })); m.userData = { a: R() * Math.PI * 2, sp: 4 + R() * 9, t0: R() * 3.5, s: 1.5 + R() * 2.5 }; launch.add(m); puffs.push(m); } }
const yearPanel = makePanel(1024, 360, 22); yearPanel.mesh.position.set(4, 31, 10); launch.add(yearPanel.mesh);
yearPanel.draw('1977', (c, w, h) => { c.textAlign = 'center'; c.font = `900 300px ${FONT}`; c.lineWidth = 16; c.strokeStyle = 'rgba(20,24,40,0.85)'; c.strokeText('1977', w / 2, 300); c.fillStyle = '#ffffff'; c.fillText('1977', w / 2, 300); });

function updateLaunch(t, shot, u) {
  const t0 = T.first + 0.2; const lt = Math.max(0, t - t0);
  rocket.position.y = 2 + 2.2 * lt * lt;
  flame.position.y = -3.2; flame.visible = t > t0 - 0.6;
  flame.scale.set(1, 1 + 0.15 * Math.sin(t * 47) + 0.1 * Math.sin(t * 31), 1);
  for (const p of puffs) {
    const { a, sp, t0: d, s } = p.userData; const age = t - (t0 - 0.5) - d * 0.3;
    p.visible = age > 0; if (!p.visible) continue;
    const r = sp * Math.sqrt(age);
    p.position.set(Math.cos(a) * r, 2 + age * 0.8, Math.sin(a) * r);
    p.scale.setScalar(s * (1 + age * 0.8)); p.material.opacity = clamp(0.9 - age * 0.12);
  }
  yearPanel.mesh.lookAt(launch.userData.cam); yearPanel.mesh.material.opacity = sstep(T.l4 - 0.1, T.l4 + 0.4, t) * (1 - sstep(T.goes, T.goes + 0.5, t));
}
function camLaunch(t, shot, u) {
  const ry = Math.max(rocket.position.y, 14);
  const k = sstep(T.first, T.carrying, t);
  return { pos: vlerp(v3(36, 10, 48), v3(40, 18 + ry * 0.35, 56), k), target: v3(0, lerp(16, ry + 10, k), 0), fov: 48 };
}

// ---------- LAB (dark studio) ----------
const lab = new THREE.Scene();
lab.background = new THREE.Color(0x0b1020);
lab.fog = new THREE.Fog(0x0b1020, 60, 160);
lab.add(new THREE.HemisphereLight(0xb8c8ff, 0x10131c, 1.1));
const lkey = new THREE.DirectionalLight(0xffffff, 2.2); lkey.position.set(10, 30, 25); lab.add(lkey);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x141a2c, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; lab.add(floor);
const fgrid = new THREE.GridHelper(400, 100, 0x2a3558, 0x1c2540); fgrid.position.y = 0.01; lab.add(fgrid);
// area A: prediction board (x=0)
const board = makePanel(1200, 760, 16, { depthWrite: true }); board.mesh.position.set(0, 9, 0); lab.add(board.mesh);
board.draw('pred', (c, w, h) => {
  c.fillStyle = '#1e3a2e'; rrect(c, 0, 0, w, h, 30); c.fill(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 26; c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#f2f0e6'; c.font = `800 74px ${FONT}`; c.fillText("EINSTEIN'S PREDICTION", w / 2, 150);
  c.font = `600 60px ${FONT}`; c.fillText('A clock in orbit will NOT', w / 2, 300); c.fillText("keep Earth's time.", w / 2, 380);
  c.font = `600 50px ${FONT}`; c.fillStyle = '#cfe8d8'; c.fillText('moving fast → ticks slower', w / 2, 520); c.fillText('weaker gravity → ticks faster', w / 2, 600);
});
const qmarks = []; for (let i = 0; i < 5; i++) { const p = makePanel(256, 256, 3.6); p.draw('q', (c, w, h) => { c.textAlign = 'center'; c.font = `900 220px ${FONT}`; c.fillStyle = '#ffcf4a'; c.fillText('?', w / 2, 210); }); lab.add(p.mesh); qmarks.push(p); }
// area B: graph + balance (x=60)
const graph = makePanel(1200, 900, 18, { depthWrite: true }); graph.mesh.position.set(60, 11, 0); lab.add(graph.mesh);
function drawGraph(day, match) {
  graph.draw(`${day.toFixed(2)}|${match}`, (c, w, h) => {
    c.fillStyle = 'rgba(10,16,34,0.95)'; rrect(c, 0, 0, w, h, 30); c.fill(); c.strokeStyle = '#3a4c80'; c.lineWidth = 6; c.stroke();
    const x0 = 150, y0 = 760, gw = 960, gh = 560;
    c.strokeStyle = '#9fb0d8'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0 - gh - 20); c.lineTo(x0, y0); c.lineTo(x0 + gw + 20, y0); c.stroke();
    c.fillStyle = '#c8d4f0'; c.font = `600 40px ${FONT}`; c.textAlign = 'center';
    for (let d = 0; d <= 20; d += 5) { const x = x0 + d / 20 * gw; c.fillText(String(d), x, y0 + 52); }
    c.fillText('days with the correction OFF', x0 + gw / 2, y0 + 110);
    c.save(); c.translate(60, y0 - gh / 2); c.rotate(-Math.PI / 2); c.fillText('clock gain', 0, 0); c.restore();
    c.textAlign = 'left'; c.font = `800 52px ${FONT}`; c.fillStyle = '#ffffff'; c.fillText('Satellite clock vs. ground', x0, 110);
    // predicted (dashed)
    c.setLineDash([22, 16]); c.strokeStyle = '#ffb52e'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + gw, y0 - gh); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#ffb52e'; c.font = `600 38px ${FONT}`; c.fillText('predicted', x0 + gw - 200, y0 - gh - 10);
    // measured points up to `day`
    c.fillStyle = '#7fd0ff';
    for (let d = 1; d <= Math.floor(day); d++) { const x = x0 + d / 20 * gw, y = y0 - d / 20 * gh * (1 + 0.006 * Math.sin(d * 2.3)); c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
    if (match) { c.save(); c.translate(x0 + 330, y0 - 150); c.rotate(-0.12); c.strokeStyle = '#3dff7a'; c.lineWidth = 8; rrect(c, -230, -60, 520, 110, 16); c.stroke(); c.fillStyle = '#3dff7a'; c.font = `900 56px ${FONT}`; c.textAlign = 'center'; c.fillText('MATCHES', 30, 20); c.restore(); }
  });
}
const balance = new THREE.Group(); balance.position.set(82, 0, 4); lab.add(balance);
const steel = new THREE.MeshStandardMaterial({ color: 0xc8ccd6, metalness: 0.6, roughness: 0.3 });
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3, 0.8, 32), steel); b.position.y = 0.4; balance.add(b);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 7, 16), steel); post.position.y = 4.2; balance.add(post); }
const beamPivot = new THREE.Group(); beamPivot.position.y = 7.8; balance.add(beamPivot);
const bbar = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 0.5), steel); beamPivot.add(bbar);
const pans = [-1, 1].map(s => {
  const hang = new THREE.Group(); hang.position.x = s * 5.6; beamPivot.add(hang);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.6, 0.35, 32), steel); pan.position.y = -3.8; hang.add(pan);
  const w = new THREE.Mesh(new THREE.BoxGeometry(s < 0 ? 1.1 : 2.4, s < 0 ? 0.9 : 1.9, s < 0 ? 1.1 : 2.4), new THREE.MeshStandardMaterial({ color: s < 0 ? 0x4aa8ff : 0xff9a2e, roughness: 0.4 }));
  w.position.y = -3.6 + (s < 0 ? 0.45 : 0.95); hang.add(w);
  const lbl = makePanel(512, 200, 4.6); lbl.mesh.position.set(0, -1.2, 1.5); hang.add(lbl.mesh);
  lbl.draw(String(s), (c, W2, H2) => { c.textAlign = 'center'; c.fillStyle = s < 0 ? '#4aa8ff' : '#ff9a2e'; c.font = `800 64px ${FONT}`; c.fillText(s < 0 ? 'SPEED' : 'GRAVITY', W2 / 2, 80); c.font = `800 70px ${FONT}`; c.fillStyle = '#fff'; c.fillText(s < 0 ? '−7 μs' : '+45 μs', W2 / 2, 170); });
  return hang;
});
// area C: bench (x=120)
const bench = new THREE.Group(); bench.position.set(120, 0, 0); lab.add(bench);
{ const top = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.8 })); top.position.y = 5; bench.add(top);
  for (const x of [-7, 7]) for (const z of [-3, 3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5, 0.6), steel); l.position.set(x, 2.5, z); bench.add(l); }
  const box = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 4), new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.5, roughness: 0.35 })); box.position.set(-2, 7.4, 0); bench.add(box); }
const benchDisplay = makePanel(1000, 420, 7.4, { depthWrite: true }); benchDisplay.mesh.position.set(-2, 7.6, 2.02); bench.add(benchDisplay.mesh);
benchDisplay.draw('d', (c, w, h) => { c.fillStyle = '#05080f'; rrect(c, 0, 0, w, h, 24); c.fill(); c.textAlign = 'center'; c.fillStyle = '#ffb52e'; c.font = `700 52px ${FONT}`; c.fillText('SET ON THE GROUND', w / 2, 90); c.fillStyle = '#7dffb0'; c.font = `700 84px "JetBrains Mono", monospace`; c.fillText('10.22999999543', w / 2, 240); c.font = `700 60px ${FONT}`; c.fillText('MHz', w / 2, 330); });
const benchSwitch = makeSwitch(); benchSwitch.group.scale.setScalar(1.6); benchSwitch.group.position.set(5, 5.7, 0.5); bench.add(benchSwitch.group);

function updateLab(t, shot, u) {
  qmarks.forEach((q, i) => {
    const on = shot === 'lab_predict' ? sstep(T.andBack + i * 0.18, T.andBack + i * 0.18 + 0.35, t) : 0;
    q.mesh.visible = on > 0.01; const a = i / 5 * Math.PI * 2;
    q.mesh.position.set(Math.cos(a) * 11, 9 + Math.sin(a) * 6 + Math.sin(t * 2 + i) * 0.4, 3);
    q.mesh.scale.setScalar(on); q.mesh.rotation.z = Math.sin(t * 1.5 + i) * 0.25;
  });
  const day = shot === 'lab_measure' ? 20 * sstep(T.l7 + 0.3, T.gravityWins + 0.2, t) : 20;
  drawGraph(day, shot === 'lab_measure' && t > T.predicted - 0.3);
  const tip = shot === 'lab_measure' ? sstep(T.gravityWins - 0.1, T.gravityWins + 0.8, t) : 1;
  beamPivot.rotation.z = -0.32 * tip + 0.02 * Math.sin(t * 3) * (1 - tip);
  pans.forEach(p => { p.rotation.z = -beamPivot.rotation.z; });
  benchSwitch.set(shot === 'lab_bench' ? sstep(T.so8 + 0.2, T.so8 + 0.7, t) : 0);
}
function camLab(t, shot, u) {
  if (shot === 'lab_predict') return { pos: vlerp(v3(-2, 9, 35), v3(1, 9.5, 31), sstep(T.l5, T.l6, t)), target: v3(0, 8.4, 0), fov: 50 };
  if (shot === 'lab_measure') {
    const k = sstep(T.gravityWins - 0.4, T.gravityWins + 0.6, t), k2 = sstep(T.runsFast - 0.3, T.runsFast + 0.6, t), k3 = sstep(T.l8 - 0.2, T.l8 + 0.6, t);
    let pos = v3(60, 10, 37), tgt = v3(60, 9.5, 0);
    pos = vlerp(pos, v3(84, 6.5, 38), k); tgt = vlerp(tgt, v3(82, 5.5, 4), k);
    pos = vlerp(pos, v3(60, 10, 37), k2 * (1 - k3)); tgt = vlerp(tgt, v3(60, 9.5, 0), k2 * (1 - k3));
    pos = vlerp(pos, v3(84, 6.5, 38), k3); tgt = vlerp(tgt, v3(82, 5.5, 4), k3);
    return { pos, target: tgt, fov: 50 };
  }
  return { pos: vlerp(v3(114, 10, 20), v3(118, 9, 16), sstep(T.so8, T.toKeep, t)), target: v3(119, 7, 0), fov: 48 };
}

// ---------- shot dispatch ----------
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 2000);
const SCENES = {
  space: { scene: space, update: updateSpace, cam: camSpace },
  ground: { scene: ground, update: updateGround, cam: camGround },
  launch: { scene: launch, update: updateLaunch, cam: camLaunch },
  lab: { scene: lab, update: updateLab, cam: camLab },
};
const sceneOf = name => name.split('_')[0];

// ---------- 2D overlay: info cards and captions ----------
function fitFont(c, txt, wt, size, maxW) { c.font = `${wt} ${size}px ${FONT}`; const m = c.measureText(txt).width; if (m > maxW) c.font = `${wt} ${Math.floor(size * maxW / m)}px ${FONT}`; }
function card(c, { y, title, big, color, alpha, small }) {
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha = alpha;
  const w = 900, x = (W - w) / 2, h = small ? 270 : 230;
  c.fillStyle = 'rgba(8,12,26,0.82)'; rrect(c, x, y, w, h, 34); c.fill();
  c.strokeStyle = color; c.lineWidth = 6; c.stroke();
  c.textAlign = 'center'; c.fillStyle = color; fitFont(c, title, 800, 44, w - 70); c.fillText(title, W / 2, y + 70);
  c.fillStyle = '#ffffff'; fitFont(c, big, 900, 78, w - 70); c.fillText(big, W / 2, y + 160);
  if (small) { c.fillStyle = '#c8d2ea'; c.font = `600 38px ${FONT}`; c.fillText(small, W / 2, y + 225); }
  c.restore();
}
const win = (t, a, b, f = 0.25) => sstep(a, a + f, t) * (1 - sstep(b - f, b, t)); // no overlap between consecutive cards
function overlays(c, t) {
  const Y = 210;
  const ns = Math.max(1, Math.floor((t - T.l3) * 6) + 1);
  const clk = `08:00:${String(Math.floor(t) % 60).padStart(2, '0')}.${String(Math.floor((t * 1e6) % 1e6)).padStart(6, '0')}`;
  card(c, { y: Y, title: 'ON-BOARD ATOMIC CLOCK', big: clk, color: '#7fd0ff', alpha: win(t, 0.6, T.wrong - 0.1) });
  card(c, { y: Y, title: 'ON-BOARD ATOMIC CLOCK', big: 'set wrong — on purpose', color: '#ffb52e', alpha: win(t, T.wrong, T.engineers - 0.1) });
  card(c, { y: Y, title: 'BEFORE LAUNCH IT IS TUNED SLOW', big: 'by 38 μs a day', color: '#ffb52e', alpha: win(t, T.engineers, T.l2 - 0.2) });
  card(c, { y: Y, title: 'LIGHT TRAVELS ABOUT', big: '1 foot per nanosecond', color: '#fff3b0', alpha: win(t, T.l3 + 0.2, T.soMillionth), small: `${ns} ns  →  ~${ns} ft` });
  card(c, { y: Y, title: 'CLOCK OFF BY 1 MILLIONTH OF A SECOND', big: '≈ 1,000 ft off', color: '#ff5a5a', alpha: win(t, T.soMillionth + 0.4, T.l4 - 0.1), small: '(about 300 m)' });
  card(c, { y: Y, title: 'TEST SATELLITE · 1977', big: 'correction: OFF', color: '#ff5a5a', alpha: win(t, T.carrying + 0.1, T.l5 - 0.05) });
  card(c, { y: Y, title: 'MOVING FAST', big: 'ticks slower: −7 μs/day', color: '#5ab8ff', alpha: win(t, T.l6 + 0.5, T.but) });
  card(c, { y: Y, title: 'WEAKER GRAVITY UP THERE', big: 'ticks faster: +45 μs/day', color: '#ffa040', alpha: win(t, T.but + 0.6, T.l7 - 0.05) });
  card(c, { y: Y, title: 'MEASURED IN ORBIT, 1977', big: 'about 3 weeks', color: '#7fd0ff', alpha: win(t, T.l7 + 0.3, T.gravityWins - 0.1) });
  card(c, { y: Y, title: 'NET RESULT', big: '+38 μs every day', color: '#ffb52e', alpha: win(t, T.l8, T.miles - 0.1) });
  card(c, { y: Y, title: 'WHAT IF IT WERE LEFT UNCORRECTED?', big: 'miles off per day', color: '#ff5a5a', alpha: win(t, T.miles + 0.2, T.so8 - 0.1), small: 'roughly 10 km (6 miles) of error a day' });
  card(c, { y: Y, title: 'IN ORBIT', big: 'right on 10.23 MHz', color: '#3dff7a', alpha: win(t, T.toKeep + 0.2, T.l9 - 0.1) });
  // cut flashes (light streak) at every shot change
  for (const s of SHOTS) { const d = t - s.s; if (s.s > 0 && d >= 0 && d < 0.2) { c.save(); c.globalAlpha = 0.45 * (1 - d / 0.2); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(220,240,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); } }
  // end title
  const e = sstep(WORDS[WORDS.length - 1].e + 0.3, WORDS[WORDS.length - 1].e + 0.9, t);
  if (e > 0) { c.save(); c.globalAlpha = e * 0.75; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalAlpha = e; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `900 92px ${FONT}`; c.fillText('The Clock They Set', W / 2, 860); c.fillText('Wrong on Purpose', W / 2, 970); c.restore(); }
}
function captions(c, t) {
  const lastE = WORDS[WORDS.length - 1].e;
  if (t > lastE + 0.3) return;
  let chunk = null;
  for (let i = 0; i < CAPS.length; i++) { const s = CAPS[i][0].s - 0.08, e = i + 1 < CAPS.length ? CAPS[i + 1][0].s - 0.08 : lastE + 0.3; if (t >= s && t < e) { chunk = CAPS[i]; break; } }
  if (!chunk) return;
  c.save(); c.font = `800 66px ${FONT}`; c.textAlign = 'left'; c.lineJoin = 'round';
  const words = chunk.map(w => w.w);
  const maxW = 820; const lines = [[]]; let lw = 0; const sp = c.measureText(' ').width;
  words.forEach((w, i) => { const ww = c.measureText(w).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += ww + sp; });
  const y0 = 1330;
  lines.forEach((L, li) => {
    const tw = L.reduce((a, i) => a + c.measureText(words[i]).width, 0) + sp * (L.length - 1);
    let x = (W - tw) / 2; const y = y0 + li * 84;
    for (const i of L) {
      const active = t >= chunk[i].s - 0.03;
      c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,0.9)'; c.strokeText(words[i], x, y);
      c.fillStyle = active ? '#ffd24a' : '#ffffff'; if (active && t > chunk[i].e + 0.05) c.fillStyle = '#ffffff';
      c.fillText(words[i], x, y); x += c.measureText(words[i]).width + sp;
    }
  });
  c.restore();
}

// ---------- frame entry point ----------
window.renderAt = function (t) {
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const S = SCENES[sceneOf(shot.name)]; const u = t - shot.s;
  // camera first (panels face it), then scene update, then camera again (targets may depend on updated objects)
  placeHero(t); space.updateMatrixWorld(true); // hero/switch transforms are needed by the space cameras
  let cm = S.cam(t, shot.name, u, shot);
  S.scene.userData.cam = cm.pos;
  S.update(t, shot.name, u);
  S.scene.updateMatrixWorld(true);
  cm = S.cam(t, shot.name, u, shot);
  camera.position.copy(cm.pos); camera.fov = cm.fov; camera.updateProjectionMatrix(); camera.lookAt(cm.target);
  renderer.render(S.scene, camera);
  octx.drawImage(glCanvas, 0, 0);
  overlays(octx, t); captions(octx, t);
  return shot.name;
};
window.frameJPEG = function (t, q = 0.93) { window.renderAt(t); return out.toDataURL('image/jpeg', q); };

window.ready = (async () => {
  WORDS = await (await fetch('/audio/words_final.json')).json();
  buildTimeline();
  await document.fonts.load(`800 66px Inter`); await document.fonts.load(`700 80px "JetBrains Mono"`);
  window.FILM = { END, SHOTS, T };
  return { END, T, shots: SHOTS.map(s => [s.name, +s.s.toFixed(3), +s.e.toFixed(3)]) };
})();
