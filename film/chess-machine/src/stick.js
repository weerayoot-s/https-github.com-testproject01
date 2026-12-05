// Flat 2D stickman characters drawn in code onto canvas textures, placed on planes in the 3D world.
import * as THREE from 'three';

const CW = 512, CH = 768;          // canvas size
export const PLANE_W = 1.0, PLANE_H = 1.5; // world size (feet at y=0)

const deg = d => d * Math.PI / 180;

export function makeStick(style = {}) {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(PLANE_W, PLANE_H); geo.translate(0, PLANE_H / 2, 0);
  const mesh = new THREE.Mesh(geo, mat);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.y = 0.45; shadow.position.y = 0.005;
  const group = new THREE.Group(); group.add(mesh, shadow);
  return { group, mesh, shadow, cv, ctx: cv.getContext('2d'), tex, style };
}

// pose: { armL:[sh,el], armR:[sh,el], legL:[hip,knee], legR:[hip,knee], lean, bob, face, prop, propHand, look }
// angles in degrees; arm 0 = straight down, positive = outward/raised
export function drawStick(s, pose = {}) {
  const g = s.ctx, st = s.style;
  g.clearRect(0, 0, CW, CH);
  const ink = '#141414', lw = 13;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const bob = pose.bob || 0, lean = deg(pose.lean || 0);
  const hip = { x: 256, y: 470 + bob }, neck = { x: 256 + Math.sin(lean) * 250, y: 230 + bob };
  const head = { x: neck.x + Math.sin(lean) * 75, y: neck.y - 78 };
  const limb = (o, a1, a2, l1, l2, side) => {
    const A = deg(a1) * side, B = deg(a1 + a2) * side;
    const p1 = { x: o.x + Math.sin(A) * l1, y: o.y + Math.cos(A) * l1 };
    const p2 = { x: p1.x + Math.sin(B) * l2, y: p1.y + Math.cos(B) * l2 };
    return [o, p1, p2];
  };
  const L = (pts, w = lw, c = ink) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.stroke(); };
  const [hl, hr] = [pose.legL || [12, -6], pose.legR || [12, -6]];
  const legL = limb(hip, hl[0], hl[1], 130, 135, -1), legR = limb(hip, hr[0], hr[1], 130, 135, 1);
  const sh = { x: neck.x + (hip.x - neck.x) * 0.12, y: neck.y + 22 };
  const al = pose.armL || [18, 10], ar = pose.armR || [18, 10];
  const armL = limb(sh, al[0], al[1], 105, 100, -1), armR = limb(sh, ar[0], ar[1], 105, 100, 1);
  // legs + shoes
  L(legL); L(legR);
  for (const leg of [legL, legR]) { g.fillStyle = ink; g.beginPath(); g.ellipse(leg[2].x + (leg === legL ? -10 : 10), leg[2].y + 4, 22, 11, 0, 0, Math.PI * 2); g.fill(); }
  // coat (costume)
  if (st.coat) {
    g.fillStyle = st.coat; g.strokeStyle = ink; g.lineWidth = 8;
    g.beginPath();
    g.moveTo(sh.x - 52, sh.y - 6); g.lineTo(sh.x + 52, sh.y - 6);
    g.lineTo(hip.x + 78, hip.y + 70); g.lineTo(hip.x - 78, hip.y + 70); g.closePath(); g.fill(); g.stroke();
    if (st.vest) { g.fillStyle = st.vest; g.beginPath(); g.moveTo(sh.x - 18, sh.y); g.lineTo(sh.x + 18, sh.y); g.lineTo(hip.x + 22, hip.y + 20); g.lineTo(hip.x - 22, hip.y + 20); g.closePath(); g.fill(); }
    g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(sh.x - 14, sh.y - 6); g.lineTo(sh.x + 14, sh.y - 6); g.lineTo(sh.x, sh.y + 40); g.closePath(); g.fill(); // cravat
  } else L([neck, hip]);
  // arms (sleeves in coat colour)
  for (const arm of [armL, armR]) { if (st.coat) { L(arm.slice(0, 2), 30, ink); L(arm.slice(0, 2), 18, st.coat); L(arm.slice(1), lw); } else L(arm); }
  for (const arm of [armL, armR]) { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.arc(arm[2].x, arm[2].y, 15, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // props in hand
  const hand = (pose.propHand === 'L' ? armL : armR)[2];
  if (pose.prop) drawProp(g, pose.prop, hand, pose.propHand === 'L' ? -1 : 1);
  // head
  if (st.wig) { g.fillStyle = st.wig; for (const [dx, dy, r] of [[-62, 10, 30], [62, 10, 30], [-58, 45, 26], [58, 45, 26], [0, -48, 52]]) { g.beginPath(); g.arc(head.x + dx, head.y + dy, r, 0, Math.PI * 2); g.fill(); } }
  g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 11;
  g.beginPath(); g.arc(head.x, head.y, 72, 0, Math.PI * 2); g.fill(); g.stroke();
  if (st.wig) { g.fillStyle = st.wig; g.strokeStyle = '#b9b2a2'; g.lineWidth = 3; g.beginPath(); g.arc(head.x, head.y - 8, 70, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fill(); g.stroke(); }
  if (st.hat) { g.fillStyle = st.hat; g.beginPath(); g.moveTo(head.x - 95, head.y - 52); g.quadraticCurveTo(head.x, head.y - 150, head.x + 95, head.y - 52); g.quadraticCurveTo(head.x, head.y - 78, head.x - 95, head.y - 52); g.fill(); }
  drawFace(g, head, pose.face || 'neutral', pose.look || 0, pose.blink || 0);
  s.tex.needsUpdate = true;
}

function drawFace(g, h, f, look, blink) {
  const ink = '#141414'; g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
  const ex = 26, ey = h.y - 6, lx = look * 10;
  const eye = (x, big) => {
    if (blink > 0.5) { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 12, ey); g.lineTo(x + 12, ey); g.stroke(); return; }
    if (big) { g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x, ey, 17, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x + lx * .6, ey, 7, 0, Math.PI * 2); g.fill(); }
    else { g.beginPath(); g.arc(x + lx, ey, 9, 0, Math.PI * 2); g.fill(); }
  };
  const brow = (x, a, dy = -32) => { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 16, ey + dy + a); g.lineTo(x + 16, ey + dy - a); g.stroke(); };
  const mouth = { y: h.y + 34 };
  g.lineWidth = 8;
  switch (f) {
    case 'shock': eye(h.x - ex, 1); eye(h.x + ex, 1); brow(h.x - ex, -4, -40); brow(h.x + ex, 4, -40);
      g.fillStyle = ink; g.beginPath(); g.ellipse(h.x, mouth.y + 4, 13, 18, 0, 0, Math.PI * 2); g.fill(); break;
    case 'happy': g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.arc(h.x + s * ex, ey + 6, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.beginPath(); g.arc(h.x, mouth.y - 10, 24, Math.PI * .15, Math.PI * .85); g.stroke(); break;
    case 'smug': eye(h.x - ex); eye(h.x + ex); brow(h.x - ex, -3); brow(h.x + ex, 6);
      g.beginPath(); g.moveTo(h.x - 22, mouth.y); g.quadraticCurveTo(h.x + 4, mouth.y + 10, h.x + 26, mouth.y - 8); g.stroke(); break;
    case 'sad': eye(h.x - ex); eye(h.x + ex); brow(h.x - ex, -7); brow(h.x + ex, 7);
      g.beginPath(); g.arc(h.x, mouth.y + 16, 20, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
      g.fillStyle = '#6cc4ff'; g.beginPath(); g.moveTo(h.x + 66, h.y - 40); g.quadraticCurveTo(h.x + 80, h.y - 12, h.x + 66, h.y - 8); g.quadraticCurveTo(h.x + 52, h.y - 12, h.x + 66, h.y - 40); g.fill(); break;
    case 'suspicious': g.lineWidth = 7; g.beginPath(); g.moveTo(h.x - ex - 13, ey); g.lineTo(h.x - ex + 13, ey); g.stroke(); eye(h.x + ex);
      brow(h.x - ex, 6, -24); brow(h.x + ex, -2, -36); g.beginPath(); g.moveTo(h.x - 18, mouth.y + 4); g.lineTo(h.x + 20, mouth.y - 2); g.stroke(); break;
    case 'curious': eye(h.x - ex); eye(h.x + ex); brow(h.x - ex, 0, -38); brow(h.x + ex, 0, -40);
      g.beginPath(); g.arc(h.x + 4, mouth.y + 2, 8, 0, Math.PI * 2); g.stroke(); break;
    case 'shrug': eye(h.x - ex); eye(h.x + ex); brow(h.x - ex, -5, -38); brow(h.x + ex, 5, -38);
      g.beginPath(); g.moveTo(h.x - 20, mouth.y); g.quadraticCurveTo(h.x, mouth.y - 8, h.x + 20, mouth.y); g.stroke(); break;
    case 'focus': eye(h.x - ex); eye(h.x + ex); brow(h.x - ex, 5, -28); brow(h.x + ex, -5, -28);
      g.beginPath(); g.moveTo(h.x - 14, mouth.y); g.lineTo(h.x + 14, mouth.y); g.stroke(); break;
    default: eye(h.x - ex); eye(h.x + ex); g.beginPath(); g.arc(h.x, mouth.y - 6, 16, Math.PI * .2, Math.PI * .8); g.stroke();
  }
}

function drawProp(g, p, h, side) {
  g.lineCap = 'round';
  if (p === 'glass') { g.strokeStyle = '#6b4b2a'; g.lineWidth = 14; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + 30 * side, h.y - 45); g.stroke();
    g.fillStyle = 'rgba(190,230,255,.55)'; g.strokeStyle = '#c99a3b'; g.lineWidth = 10; g.beginPath(); g.arc(h.x + 55 * side, h.y - 85, 42, 0, Math.PI * 2); g.fill(); g.stroke(); }
  if (p === 'magnet') { g.strokeStyle = '#d63a3a'; g.lineWidth = 26; g.beginPath(); g.arc(h.x + 10 * side, h.y - 50, 34, Math.PI * 0.05, Math.PI * 0.95, true); g.stroke();
    g.strokeStyle = '#e8e8e8'; g.lineWidth = 26; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(h.x + 10 * side + s * 33, h.y - 40); g.lineTo(h.x + 10 * side + s * 33, h.y - 22); g.stroke(); } }
  if (p === 'candle') { g.fillStyle = '#f3ead2'; g.fillRect(h.x - 10, h.y - 70, 20, 60); g.fillStyle = '#ffb020'; g.beginPath(); g.ellipse(h.x, h.y - 86, 9, 17, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(h.x, h.y - 82, 4, 8, 0, 0, Math.PI * 2); g.fill(); }
  if (p === 'quill') { g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + 40 * side, h.y - 90); g.stroke(); g.strokeStyle = '#141414'; g.lineWidth = 3; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + 40 * side, h.y - 90); g.stroke(); }
  if (p === 'key') { g.strokeStyle = '#c99a3b'; g.lineWidth = 10; g.beginPath(); g.arc(h.x, h.y - 30, 16, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(h.x, h.y - 46); g.lineTo(h.x, h.y - 95); g.lineTo(h.x + 14, h.y - 95); g.stroke(); }
}
