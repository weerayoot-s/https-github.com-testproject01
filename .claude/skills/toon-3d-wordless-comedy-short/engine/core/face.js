// Hand-drawn style 2D faces painted on a canvas (mapped on the 3D head)
const INK = '#17121c';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const faceDefault = { eo: 1, eoL: 1, eoR: 1, px: 0, py: 0, ps: 1, bl: 0, br: 0, bh: 0, mo: 0, mw: 1, ms: 0, teeth: 0, tongue: 0, sweat: 0, blush: 0, vein: 0, swirl: 0, tear: 0, serious: 0, lid: 0, squint: 0, gloom: 0, mx: 0, shock: 0, happy: 0, pout: 0, glint: 0 };
export function mixFace(a, b, t) { const o = {}; for (const k in faceDefault) { const x = a[k] ?? faceDefault[k], y = b[k] ?? faceDefault[k]; o[k] = (k === 'serious' || k === 'swirl' || k === 'happy') ? (t < .5 ? x : y) : x + (y - x) * t; } return o; }

function wob(ctx, pts, w, seed = 1, close = false) { // wobbly polyline through points using quadratic mids
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  const P = pts.map((p, i) => [p[0] + (rnd(seed * 13 + i) - .5) * 2.2, p[1] + (rnd(seed * 29 + i) - .5) * 2.2]);
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
  const l = P[P.length - 1]; ctx.lineTo(l[0], l[1]); if (close) ctx.closePath();
}

function eye(ctx, C, f, sg, cx, cy) {
  const open = (sg > 0 ? f.eoL : f.eoR) * f.eo; // sg>0: character's left = canvas right
  const rx = C.eyeRX, ry = C.eyeRY * Math.min(1.25, Math.max(open, .02));
  ctx.save(); ctx.translate(cx, cy);
  if (f.swirl) { // dazed spiral
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    for (let a = 0; a < 15; a += .2) { const r = 2 + a * 2.6, x = Math.cos(a * sg + f.swirl) * r, y = Math.sin(a * sg + f.swirl) * r; a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); return;
  }
  if (f.happy) { // ^ ^ closed happy eyes
    ctx.strokeStyle = INK; wob(ctx, [[-rx * .8, 6], [-rx * .3, -ry * .35], [rx * .3, -ry * .35], [rx * .8, 6]], 9, 5 + sg); ctx.stroke(); ctx.restore(); return;
  }
  if (open < .13) { // closed
    ctx.strokeStyle = INK; const k = f.ms > .4 ? -1 : 1;
    wob(ctx, [[-rx * .85, 0], [-rx * .3, 9 * k], [rx * .3, 9 * k], [rx * .85, 0]], 8, 3 + sg); ctx.stroke();
    ctx.restore(); return;
  }
  if (f.serious) {
    // sharp angular manga eye
    const w = rx * 1.25, h = C.eyeRY * .42;
    ctx.beginPath(); ctx.moveTo(-w, 4); ctx.lineTo(-w * .55 * 1, -h); ctx.lineTo(w * .9, -h * .8 - sg * 0); ctx.lineTo(w, 2); ctx.lineTo(w * .5, h * .9); ctx.lineTo(-w * .6, h * .8); ctx.closePath();
    ctx.fillStyle = '#f4f1ea'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(f.px * w * .4, -2 + f.py * 4, h * 1.05, 0, 7); ctx.fill();
    ctx.fillStyle = '#0c0808'; ctx.beginPath(); ctx.arc(f.px * w * .4, -2 + f.py * 4, h * .5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.px * w * .4 - 6, -8, 4.5, 0, 7); ctx.fill(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(-w - 8 * 1, 8); ctx.lineTo(-w * .55, -h - 2); ctx.lineTo(w * .95, -h * .8 - 2); ctx.lineTo(w + 10, -h * 1.4); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w, 2); ctx.lineTo(w * .5, h * .9); ctx.lineTo(-w * .6, h * .8); ctx.stroke();
    // double lid + hatch under eye
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * .5, -h - 12); ctx.lineTo(w * .8, -h - 11); ctx.stroke();
    ctx.restore(); return;
  }
  // white
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fillStyle = '#f6f4ee'; ctx.fill();
  ctx.save(); ctx.clip();
  const pr = C.pupilR * f.ps;
  const pxx = f.px * (rx - pr * .8), pyy = f.py * (ry - pr * .6);
  ctx.fillStyle = C.iris || '#2b1d14'; ctx.beginPath(); ctx.arc(pxx, pyy, pr, 0, 7); ctx.fill();
  ctx.fillStyle = '#0b0707'; ctx.beginPath(); ctx.arc(pxx, pyy, pr * .55, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(pxx - pr * .35, pyy - pr * .4, pr * .28, 0, 7); ctx.fill();
  // lids
  const lid = Math.min(1, f.lid + C.lid);
  if (lid > 0.01) { ctx.fillStyle = C.skin; ctx.fillRect(-rx - 4, -ry - 4, rx * 2 + 8, (ry * 2) * lid * .62 + 4); }
  if (f.squint > .01) { ctx.fillStyle = C.skin; ctx.fillRect(-rx - 4, ry - ry * 2 * f.squint * .45, rx * 2 + 8, ry * 2); }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = C.eyeLine; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.stroke();
  if (lid > 0.01) { const y = -ry + ry * 2 * lid * .62; const hw = rx * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry))); ctx.lineWidth = C.eyeLine + 2; ctx.beginPath(); ctx.moveTo(-hw - 3, y); ctx.lineTo(hw + 3, y); ctx.stroke(); }
  if (f.squint > .01) { const y = ry - ry * 2 * f.squint * .45; const hw = rx * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry))); ctx.lineWidth = C.eyeLine; ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.stroke(); }
  if (C.bags) { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, ry * .2, rx * 1.05, .5, Math.PI - .5); ctx.stroke(); }
  ctx.restore();
}

export function drawFace(ctx, C, f0) {
  const f = { ...faceDefault, ...f0 };
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256 + f.mx * 0; const ey = C.eyeY;
  // blush
  if (f.blush > .01) { ctx.fillStyle = `rgba(235,90,90,${.45 * f.blush})`; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * (C.eyeDX + 18), ey + C.eyeRY + 34, 36, 20, 0, 0, 7); ctx.fill(); } }
  // gloom lines on forehead
  if (f.gloom > .01) { ctx.strokeStyle = `rgba(40,40,90,${.8 * f.gloom})`; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = cx - 120 + i * 30; ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 60 + 50 + rnd(i) * 45); ctx.stroke(); } }
  // eyes (canvas right = character's left)
  eye(ctx, C, f, 1, cx + C.eyeDX, ey); eye(ctx, C, f, -1, cx - C.eyeDX, ey);
  // optional round glasses (faceCfg.glasses = { r, w, col }); f.glint 0-1 turns the lenses into opaque white glare
  if (C.glasses) drawGlasses(ctx, C, f, cx, ey);
  // brows
  ctx.strokeStyle = C.browCol || INK; ctx.fillStyle = C.browCol || INK;
  for (const s of [-1, 1]) {
    const ang = (s > 0 ? f.bl : f.br) + (f.serious ? .38 : 0); const by = ey + C.browY - f.bh * 26 + (f.serious ? 20 : 0), bx = cx + s * (C.eyeDX + 4);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-s * ang); // +ang => inner end lower (angry)
    const L = C.browLen, W = C.browW * (f.serious ? 1.3 : 1);
    // tapered brow: thick inner, thin outer
    ctx.beginPath();
    const inner = -s * L * .5, outer = s * L * .55;
    ctx.moveTo(inner, -W * .55); ctx.quadraticCurveTo((inner + outer) / 2, -W * 1.1 - C.browArc, outer, -W * .1);
    ctx.quadraticCurveTo((inner + outer) / 2, W * .25 - C.browArc, inner, W * .6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // nose
  ctx.strokeStyle = INK;
  if (C.nose === 'L') { wob(ctx, [[cx - 4, C.noseY - 26], [cx - 12, C.noseY + 4], [cx + 6, C.noseY + 8]], 5, 7); ctx.stroke(); }
  else if (C.nose === 'big') { wob(ctx, [[cx - 20, C.noseY - 6], [cx - 26, C.noseY + 14], [cx - 8, C.noseY + 22], [cx + 10, C.noseY + 22], [cx + 26, C.noseY + 14], [cx + 20, C.noseY - 6]], 5.5, 8); ctx.stroke(); }
  if (f.serious) { ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 12, ey - 26); ctx.lineTo(cx + s * 9, ey + 24); ctx.stroke(); } // nose bridge + cheek hatch
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * (118 + i * 9), ey + 60); ctx.lineTo(cx + s * (108 + i * 9), ey + 100); ctx.stroke(); } }
  // mouth
  const my = C.mouthY + (f.pout ? -4 : 0), w = C.mouthW * f.mw, mo = f.mo, ms = f.ms, mx0 = cx + f.mx * 30;
  const cyc = -ms * 16; // corner lift
  if (mo < .06) {
    ctx.strokeStyle = INK;
    if (f.teeth > .5) { // clenched grin / grimace
      const h = 18 + Math.abs(ms) * 8; ctx.beginPath(); ctx.moveTo(mx0 - w, my + cyc); ctx.quadraticCurveTo(mx0, my - h * .4 + ms * 10, mx0 + w, my + cyc); ctx.quadraticCurveTo(mx0, my + h * 1.5 + ms * 22, mx0 - w, my + cyc); ctx.closePath();
      ctx.fillStyle = '#f7f5ef'; ctx.fill(); ctx.save(); ctx.clip(); ctx.lineWidth = 3; for (let x = -w; x < w; x += 17) { ctx.beginPath(); ctx.moveTo(mx0 + x, my - 40); ctx.lineTo(mx0 + x, my + 60); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(mx0 - w, my + cyc + h * .45 + ms * 8); ctx.quadraticCurveTo(mx0, my + h * .65 + ms * 16, mx0 + w, my + cyc + h * .45 + ms * 8); ctx.stroke(); ctx.restore(); ctx.lineWidth = 6; ctx.stroke();
    } else if (f.pout > .5) { wob(ctx, [[mx0 - 14, my + 4], [mx0 - 4, my - 6], [mx0 + 8, my], [mx0 - 2, my + 10], [mx0 + 12, my + 12]], 6, 11); ctx.stroke(); }
    else { ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx0 - w, my + cyc); ctx.quadraticCurveTo(mx0, my + ms * 34 - cyc * .2, mx0 + w, my + cyc); ctx.stroke();
      if (ms > .3) { ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(mx0 + s * (w + 5), my + cyc - 2, 8, s > 0 ? -1.2 : Math.PI - .4, s > 0 ? .4 : Math.PI + 1.2); ctx.stroke(); } } }
    if (C.mustache) drawMustache(ctx, C, cx, f);
  } else {
    const H = C.mouthH * mo;
    ctx.beginPath(); ctx.moveTo(mx0 - w, my + cyc); ctx.quadraticCurveTo(mx0, my - H * .5 + Math.min(0, ms) * -14, mx0 + w, my + cyc);
    ctx.quadraticCurveTo(mx0 + w * (.9 - mo * .1), my + H * 1.3 + ms * 20, mx0, my + H * 1.55 + ms * 24); ctx.quadraticCurveTo(mx0 - w * (.9 - mo * .1), my + H * 1.3 + ms * 20, mx0 - w, my + cyc); ctx.closePath();
    ctx.fillStyle = '#4d0f1c'; ctx.fill(); ctx.save(); ctx.clip();
    if (f.tongue > .01 || mo > .5) { ctx.fillStyle = '#e0626e'; ctx.beginPath(); ctx.ellipse(mx0, my + H * 1.5 + ms * 20, w * .62, H * .62, 0, 0, 7); ctx.fill(); }
    if (f.teeth > .01) { ctx.fillStyle = '#f7f5ef'; ctx.fillRect(mx0 - w, my - H, w * 2, H * .78 + 13 + cyc * .3); if (f.teeth > 1.5) ctx.fillRect(mx0 - w, my + H * 1.2 + ms * 18, w * 2, 60); }
    ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineJoin = 'round'; ctx.stroke();
    if (C.mustache) drawMustache(ctx, C, cx, f);
  }
  if (f.serious) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 24, my + 30); ctx.lineTo(cx + 24, my + 30); ctx.stroke(); }
  // wrinkles
  if (C.wrinkle) { ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { wob(ctx, [[cx - 70 + i * 12, 96 + i * 20 - f.bh * 10], [cx - 20, 90 + i * 20 - f.bh * 10], [cx + 30, 97 + i * 20 - f.bh * 10], [cx + 72 - i * 12, 92 + i * 20 - f.bh * 10]], 3, 20 + i); ctx.stroke(); } }
  // sweat
  if (f.sweat > .01) { const n = Math.ceil(f.sweat * 3); for (let i = 0; i < n; i++) { const x = cx + (i % 2 ? -1 : 1) * (150 + i * 12), y = 130 + i * 62 + (f.sweat * 40 % 30); ctx.fillStyle = 'rgba(150,215,255,.95)'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.quadraticCurveTo(x + 15, y + 2, x, y + 12); ctx.quadraticCurveTo(x - 15, y + 2, x, y - 24); ctx.fill(); ctx.stroke(); } }
  // vein (anger mark)
  if (f.vein > .01) { ctx.strokeStyle = '#c0182a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; const x = cx + 120, y = 95; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { ctx.beginPath(); ctx.moveTo(x + a * 7, y + b * 22); ctx.quadraticCurveTo(x + a * 7, y + b * 7, x + a * 22, y + b * 7); ctx.stroke(); } }
  // tears
  if (f.tear > .01) { ctx.fillStyle = 'rgba(150,215,255,.9)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * C.eyeDX - 14, ey + C.eyeRY); ctx.quadraticCurveTo(cx + s * C.eyeDX - 22, ey + 120, cx + s * C.eyeDX - 8, ey + 60 + 150 * f.tear); ctx.quadraticCurveTo(cx + s * C.eyeDX + 22, ey + 120, cx + s * C.eyeDX + 14, ey + C.eyeRY); ctx.fill(); } }
  // shock lines
  if (f.shock > .01) { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const a = -2.3 + i * .32; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 205, 250 + Math.sin(a) * 225); ctx.lineTo(cx + Math.cos(a) * 240, 250 + Math.sin(a) * 255); ctx.stroke(); } }
}
function drawMustache(ctx, C, cx, f) {
  const y = C.mouthY - 26 - f.mo * 6; ctx.fillStyle = C.mustache;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, y - 8); ctx.quadraticCurveTo(cx + s * 40, y - 22, cx + s * 78, y + 12 - f.ms * 10); ctx.quadraticCurveTo(cx + s * 44, y + 16, cx, y + 10); ctx.closePath(); ctx.fill(); }
}
function drawGlasses(ctx, C, f, cx, ey) {
  const G = C.glasses, r = G.r, col = G.col || INK, y = ey + (G.dy || 2);
  ctx.save();
  for (const s of [-1, 1]) {
    const x = cx + s * C.eyeDX;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    if (f.glint > .01) {
      ctx.fillStyle = `rgba(250,251,255,${Math.min(1, f.glint * 1.1)})`; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = `rgba(185,205,235,${f.glint})`; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const [o, l] of [[-.35, .9], [.1, .55]]) { ctx.beginPath(); ctx.moveTo(x + r * (o - .5), y + r * (l + .2)); ctx.lineTo(x + r * (o + .5), y - r * (l + .2)); ctx.stroke(); }
      ctx.restore();
    } else { ctx.fillStyle = 'rgba(200,225,255,.12)'; ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = G.w || 7; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.lineWidth = (G.w || 7) * .8; ctx.beginPath(); ctx.moveTo(x + s * r, y - 4); ctx.lineTo(x + s * (r + 70), y - 12); ctx.stroke(); // temple arm
  }
  ctx.lineWidth = (G.w || 7) * .8; ctx.beginPath(); ctx.moveTo(cx - C.eyeDX + r, y - 4); ctx.quadraticCurveTo(cx, y - 20, cx + C.eyeDX - r, y - 4); ctx.stroke(); // bridge
  ctx.restore();
}
