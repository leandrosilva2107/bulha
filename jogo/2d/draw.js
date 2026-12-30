// Desenho: tudo vetorial e original, sem imagens externas.
const INK = '#2b1233';
const PAL = {
  ze: [['#4cc3f5', '#2492cf', '#c9f1ff'], ['#7ddc6a', '#3fa548', '#dcffd2'], ['#ff9a5c', '#d9622f', '#ffe2cc']],
  faisca: [['#ffcf26', '#e69a00', '#ff3d7f'], ['#56e0c8', '#1fa391', '#7a3cff'], ['#ff7f6b', '#cf4637', '#2f6bff']],
  odete: [['#9a5cf0', '#6c33bd', '#ff8fc0'], ['#e8518a', '#ad2a60', '#ffd54a'], ['#2fa88f', '#17705e', '#ffb06b']],
};
const SKIN = { ze: '#f3b58a', faisca: '#a9653c', odete: '#ffd2b3' };
let C; // contexto atual
const O = (w = 4) => { C.lineWidth = w; C.strokeStyle = INK; C.stroke(); };
const E = (x, y, a, b, f, w = 4, r = 0) => { C.beginPath(); C.ellipse(x, y, a, b, r, 0, 7); if (f) { C.fillStyle = f; C.fill(); } if (w) O(w); };
const R = (x, y, w, h, r, f, o = 4) => { C.beginPath(); C.roundRect(x, y, w, h, r); if (f) { C.fillStyle = f; C.fill(); } if (o) O(o); };
const P = (d, f, w = 4) => { const p = new Path2D(d); if (f) { C.fillStyle = f; C.fill(p); } if (w) { C.lineWidth = w; C.strokeStyle = INK; C.stroke(p); } };

function eyes(ox, oy, gap, s, hurt) {
  for (const k of [-1, 1]) {
    const x = ox + k * gap, y = oy;
    if (hurt) { C.beginPath(); C.moveTo(x - 4, y - 4 * k * -1); C.lineTo(x + 4, y); C.lineTo(x - 4, y + 4 * k * -1); O(3); }
    else { E(x, y, s, s * 1.2, '#fff', 2.5); E(x + ox * .22, y + 1, s * .48, s * .6, INK, 0); }
  }
}
// origem nos pés. q: {a, walk, moving, atk, hurt, dash}
function drawChar(ctx, kind, tint, q) {
  C = ctx; C.save(); C.lineJoin = C.lineCap = 'round';
  const [m, d, x] = PAL[kind][tint || 0], sk = SKIN[kind], fx = Math.cos(q.a), fy = Math.sin(q.a), back = fy < -.6, sw = q.moving ? Math.sin(q.walk) : 0, bob = q.moving ? -Math.abs(Math.cos(q.walk)) * 4 : Math.sin(q.t * 3) * 1.2, atk = q.atk > 0 ? Math.sin(Math.min(1, q.atk / .22) * Math.PI) : 0;
  const hx = fx * 7, hy = fy * 3;
  E(0, 2, kind === 'ze' ? 32 : 25, 11, 'rgba(30,10,50,.28)', 0);
  if (q.dash > 0) { C.translate(0, -30); C.rotate(q.t * 18 * (fx < 0 ? -1 : 1)); C.translate(0, 30); }
  if (kind === 'ze') {
    E(-14, -4 + sw * 5, 11, 7, '#3d2b66'); E(14, -4 - sw * 5, 11, 7, '#3d2b66'); C.translate(0, bob);
    const arm = (k) => { const p = atk * 26; E(k * 33 + fx * p, -28 - k * sw * 5 + fy * p, 10, 10, sk); };
    if (back) { arm(-1); arm(1); }
    R(-30, -54, 60, 50, 17, m);
    C.save(); C.beginPath(); C.roundRect(-28, -52, 56, 46, 15); C.clip(); C.fillStyle = d; C.beginPath(); C.moveTo(-30, -30 + sw * 3); C.quadraticCurveTo(-10, -36 - sw * 4, 0, -30); C.quadraticCurveTo(14, -25, 30, -31 - sw * 3); C.lineTo(30, 0); C.lineTo(-30, 0); C.fill(); C.fillStyle = 'rgba(255,255,255,.55)'; C.fillRect(-22, -50, 7, 40); C.restore();
    C.beginPath(); C.moveTo(-29, -22); C.quadraticCurveTo(0, -15, 29, -22); O(2.5);
    R(-13, -61, 26, 10, 4, x);
    E(hx * .4, -72, 20, 18, sk);
    if (!back) { eyes(hx, -72 + hy, 7.5, 5, q.hurt > 0); C.save(); C.translate(hx * 1.2, -62 + hy); P('M0 -3C-6 -9 -20 -6 -23 3C-15 6 -6 6 0 1C6 6 15 6 23 3C20 -6 6 -9 0 -3Z', '#4a2418', 3); C.restore(); E(hx * 1.2, -68 + hy, 5, 4, '#ec9468', 2.5); }
    P(`M${-20 + hx * .4} -79C${-20 + hx * .4} -101 ${20 + hx * .4} -101 ${20 + hx * .4} -79Z`, x === '#c9f1ff' ? '#1f5fbf' : d);
    if (!back) E(hx * 1.1, -83 + hy * .5, 17, 4, '#ffd21f', 3);
    if (!back) { arm(-1); arm(1); }
  } else if (kind === 'faisca') {
    for (const k of [-1, 1]) { const y = k * sw * 6; R(k * 9 - 4, -20 + y, 8, 14, 3, '#3a3f78', 3); R(k * 9 - 10, -9 + y, 20, 8, 4, x, 3); E(k * 9 - 6, 0 + y, 3.6, 3.6, '#fff', 2.5); E(k * 9 + 6, 0 + y, 3.6, 3.6, '#fff', 2.5); }
    C.translate(0, bob); C.rotate(q.moving ? fx * .13 : 0);
    const pack = () => { R(-fx * 15 - 16, -53, 32, 34, 6, '#ff7a1a'); R(-fx * 15 - 16, -42, 32, 6, 0, '#fff', 2.5); };
    if (!back) pack();
    R(-15, -46, 30, 30, 11, m); C.save(); C.beginPath(); C.roundRect(-13, -44, 26, 26, 9); C.clip(); C.fillStyle = d; C.fillRect(3, -46, 14, 32); C.restore();
    if (back) pack();
    const p = atk * 20; E(-19 + fx * p * .5, -30 + sw * 5, 7, 7, sk, 3.5); E(19 * (fx < 0 ? -1 : 1) + fx * p, -31 - sw * 5 + fy * p, 7, 7, sk, 3.5);
    E(0, -62, 20, 18, sk);
    if (!back) { eyes(hx, -59 + hy, 7.5, 5, q.hurt > 0); C.beginPath(); C.arc(hx * 1.2, -52 + hy, 5, .2, 2.6); O(3); }
    P('M-23 -64C-24 -92 24 -92 23 -64C12 -70 -12 -70 -23 -64Z', x);
    if (!back) { R(hx - 15, -77 + hy * .7, 30, 9, 4.5, '#aef3ff', 3); }
    P('M2 -106L-11 -87L-1 -88L-6 -74L13 -95L3 -94L9 -106Z', '#fff27a', 3.5);
  } else {
    E(-9, -3 + sw * 4, 9, 6, '#6b3a2a'); E(9, -3 - sw * 4, 9, 6, '#6b3a2a'); C.translate(0, bob);
    P('M-13 -48C-20 -28 -28 -16 -28 -8C-14 -2 14 -2 28 -8C28 -16 20 -28 13 -48Z', m);
    P('M4 -47C8 -30 9 -14 7 -5C16 -5 23 -6 26 -9C26 -16 19 -28 12 -47Z', d, 0);
    for (const [a, b] of [[-15, -14], [-3, -20], [-6, -9]]) E(a, b, 3, 3, '#fff', 0);
    P('M-21 -44C-10 -52 10 -52 21 -44L14 -29L0 -21L-14 -29Z', x, 3.5);
    E(0, -86, 14, 12, '#d9d5e6'); C.beginPath(); C.arc(0, -86, 7, 0, 4.5); O(2.5);
    E(0, -66, 23, 20, '#d9d5e6');
    if (!back) { E(hx * .7, -61 + hy, 18, 16, sk); for (const k of [-1, 1]) { E(hx + k * 8.5, -62 + hy, 8, 8, '#eafcff', 3); if (q.hurt > 0) E(hx + k * 8.5, -62 + hy, 4, 1, INK, 0); else E(hx * 1.3 + k * 8.5, -61 + hy, 3, 3.6, INK, 0); } E(hx - 11, -53 + hy, 4, 2.5, '#ff9d9d', 0); E(hx + 11, -53 + hy, 4, 2.5, '#ff9d9d', 0); C.beginPath(); C.arc(hx * 1.1, -53 + hy, 4, .2, 2.9); O(2.5); }
    const X = fx * (24 - atk * 8), Y = -32 + fy * (14 - atk * 5); C.save(); C.translate(X, Y); C.beginPath(); C.moveTo(0, 6); C.lineTo(0, -6); C.lineTo(-7, -17); C.moveTo(0, -6); C.lineTo(7, -17); O(8); C.lineWidth = 4; C.strokeStyle = '#c47b3b'; C.stroke(); C.beginPath(); C.moveTo(-7, -17); C.quadraticCurveTo(-fx * 10 * (1 + atk), -14 - fy * 9, 7, -17); O(2.5); E(0, 5, 7, 7, sk, 3.5); C.restore();
  }
  C.restore();
}
function drawBox(ctx, t, moving) {
  C = ctx; C.save(); C.lineJoin = 'round'; E(0, 2, 32, 11, 'rgba(30,10,50,.28)', 0); C.translate(0, moving ? -Math.abs(Math.sin(t * 12)) * 5 : 0);
  R(-29, -48, 58, 48, 4, '#d99a57'); C.fillStyle = '#b9793b'; C.fillRect(8, -46, 19, 44); P('M-29 -48L-20 -60H34L29 -48Z', '#efb878'); R(-6, -58, 12, 26, 1, '#f7dca8', 2.5);
  R(-20, -26, 12, 7, 3, INK, 0); R(4, -26, 12, 7, 3, INK, 0); C.restore();
}
function drawCart(ctx, c) {
  C = ctx; C.save(); C.translate(c.x, c.y); C.lineJoin = C.lineCap = 'round'; E(0, 4, 30, 14, 'rgba(30,10,50,.25)', 0); const f = Math.cos(c.a) < 0 ? -1 : 1; C.scale(f, 1);
  E(-14, 0, 5, 5, '#fff', 3); E(15, 0, 5, 5, '#fff', 3); C.beginPath(); C.moveTo(-18, -8); C.lineTo(20, -8); O(5);
  P('M-26 -42L30 -36L22 -12H-19Z', '#dff4f7'); C.beginPath(); for (let i = -14; i < 24; i += 9) { C.moveTo(i - 2, -38); C.lineTo(i, -13); } C.moveTo(-23, -27); C.lineTo(26, -25); O(2);
  E(-6, -42, 10, 9, '#ff5a4d', 3); R(6, -52, 13, 17, 3, '#ffd21f', 3); P('M-26 -42L-35 -48', null, 6); C.strokeStyle = '#ff3d2e'; C.lineWidth = 3; C.stroke(new Path2D('M-27 -43L-35 -48')); C.restore();
}
function drawCrate(ctx, c, wh) {
  C = ctx; C.save(); C.translate(c.x + (c.shake > 0 ? Math.sin(c.shake * 90) * 4 : 0), c.y); C.lineJoin = 'round'; E(0, 16, 33, 13, 'rgba(30,10,50,.25)', 0);
  R(-27, -30, 54, 48, 5, '#f0a03c'); C.fillStyle = '#c97722'; C.fillRect(-25, -4, 50, 20); R(-27, -30, 54, 26, 5, '#ffc25e'); C.beginPath(); C.moveTo(-25, 7); C.lineTo(25, 7); O(2.5);
  P('M0 -28L4 -21L12 -22L9 -15L13 -8L5 -10L0 -5L-5 -10L-13 -8L-9 -15L-12 -22L-4 -21Z', '#ff3d2e', 2.5); C.restore();
}
function drawTruck(ctx, t) {
  C = ctx; C.save(); C.translate(t.x, t.y); C.lineJoin = 'round'; C.scale(t.d, 1); E(0, 24, 66, 16, 'rgba(30,10,50,.3)', 0);
  R(48, 14, 40, 7, 2, '#c9c6d6', 3); R(44, -62, 9, 82, 2, '#6a6488'); R(-52, -34, 96, 48, 12, '#ffb703'); C.fillStyle = '#d98a00'; C.fillRect(-48, -6, 88, 16); R(-28, -76, 52, 46, 7, '#bff1ff'); R(-34, -84, 64, 11, 5, '#ff3d2e'); E(0, -90, 6, 6, Math.sin(performance.now() / 90) > 0 ? '#fff27a' : '#ff8a00', 3);
  E(-30, 15, 14, 14, '#3a3350'); E(26, 15, 14, 14, '#3a3350'); E(-30, 15, 5, 5, '#fff', 0); E(26, 15, 5, 5, '#fff', 0); C.restore();
}
function drawItem(ctx, it, t) {
  C = ctx; C.save(); C.translate(it.x, it.y); C.lineJoin = 'round'; E(0, 4, 17, 7, 'rgba(30,10,50,.25)', 0); E(0, -12, 26 + Math.sin(t * 5) * 2, 26 + Math.sin(t * 5) * 2, 'rgba(255,255,255,.55)', 0); C.translate(0, -10 + Math.sin(t * 4 + it.x) * 4);
  icon(ctx, it.k); C.restore();
}
function icon(ctx, k) {
  C = ctx;
  if (k === 'sandes') { P('M-17 6C-17 13 17 13 17 6Z', '#e9a552', 3); R(-19, -1, 38, 7, 3, '#6ed04f', 3); R(-17, -4, 34, 5, 2, '#ff5a4d', 2.5); P('M-18 -4C-18 -20 18 -20 18 -4Z', '#f6bd6c', 3); }
  else if (k === 'bebida') { R(-10, -19, 20, 34, 5, '#23d3ee', 3); R(-10, -10, 20, 16, 0, '#ff3d7f', 2.5); P('M3 -9L-6 -1H0L-3 6L6 -3H0Z', '#fff27a', 1.5); }
  else { R(-16, -10, 32, 24, 2, '#d99a57', 3); P('M-16 -10L-11 -17H20L16 -10Z', '#efb878', 3); }
}
const PROD = ['#ff4b3e', '#ffd21f', '#27b8d9', '#ff7fb3', '#58c84d', '#ff8a1f', '#8f5cf0', '#fff'];
// Mobiliário: chapa de cima levantada H, frente visível
const H = 40;
function drawSolid(ctx, s) {
  C = ctx; C.save(); C.translate(s.x, s.y); C.lineJoin = 'round'; const { w, h, v } = s; let sd = v * 7 + 3; const rn = () => (sd = (sd * 73 + 41) % 997) / 997;
  C.fillStyle = 'rgba(30,10,50,.22)'; C.fillRect(8, 10, w + 8, h + 2);
  const box = (top, front, r = 5) => { R(0, h - H - 6, w, H + 6, r, front); R(0, -H, w, h, r, top); };
  if (s.type === 'prat' || s.type === 'estante') {
    const vert = h > w, wh = s.type === 'estante'; box(wh ? '#ff8a1f' : '#fff', wh ? '#c85a10' : '#e4443a');
    const n = Math.floor((vert ? h : w) / 25);
    for (let i = 0; i < n; i++) for (const k of [0, 1]) {
      const c = PROD[(Math.floor(i / 2) + v * 2 + k * 3) % 8], a = 7 + i * ((vert ? h : w) - 12) / n, b = k ? (vert ? w : h) - 31 : 7;
      const [px, py] = vert ? [b, a - H] : [a, b - H]; if (wh) R(px, py, 21, 25, 2, '#d99a57', 2.5), R(px + 7, py, 7, 25, 0, '#f3cf93', 0);
      else if ((v + k) % 2) { E(px + 12, py + 10, 10, 9, c, 2.5); E(px + 12, py + 9, 5, 4, 'rgba(255,255,255,.5)', 0); } else { R(px + 1, py + 1, 22, 19, 3, c, 2.5); C.fillStyle = 'rgba(255,255,255,.5)'; C.fillRect(px + 5, py + 4, 13, 4); }
    }
    for (let i = 0; i < (w - 8) / 20 - .5; i++) { R(6 + i * 20, h - H + 5, 16, 19, 3, wh ? '#e8b06a' : PROD[(i + v) % 8], 2.5); } R(3, h - 13, w - 6, 9, 2, wh ? '#ffd21f' : '#ffd21f', 2);
  } else if (s.type === 'frio') {
    R(0, 0, w, h, 4, '#2c6fd1'); R(8, 8, w - 16, 46, 5, '#c9f6ff'); for (let i = 0; i < 8; i++) R(16 + i * 21.5, 22 - rn() * 6, 15, 30, 4, PROD[(i * 3 + v) % 8], 2.5);
    C.fillStyle = 'rgba(255,255,255,.45)'; C.beginPath(); C.moveTo(40, 10); C.lineTo(70, 10); C.lineTo(46, 52); C.lineTo(16, 52); C.fill(); C.beginPath(); C.moveTo(w / 2, 8); C.lineTo(w / 2, 54); O(4); R(0, 62, w, 18, 3, '#1b4da0');
  } else if (s.type === 'cais') {
    R(0, 0, w, h, 2, '#5b5480'); R(28, 6, w - 56, 68, 3, '#a9a4c9'); for (let i = 1; i < 5; i++) { C.beginPath(); C.moveTo(28, 6 + i * 13); C.lineTo(w - 28, 6 + i * 13); O(2.5); } R(w / 2 - 17, 22, 34, 28, 5, '#ffd21f', 3); C.fillStyle = INK; C.font = '900 20px Barlow, sans-serif'; C.textAlign = 'center'; C.fillText(v + 1, w / 2, 43);
  } else if (s.type === 'fruta') {
    box('#b56a33', '#8f4b20'); const col = ['#ff4b3e', '#ff9d1f', '#8ed43a', '#ffd21f', '#8f5cf0', '#ff7fb3'][v];
    R(6, -H + 6, w - 12, h - 12, 5, '#6b3416', 2.5); for (let j = 0; j < 5; j++) for (let i = 0; i < 4 + j % 2; i++) { const px = 20 + i * 22 - (j % 2 ? 9 : 0), py = -H + 22 + j * 21; E(px, py, 11.5, 11, col, 2.5); E(px - 3, py - 4, 3, 2.5, 'rgba(255,255,255,.7)', 0); }
    R(w / 2 - 26, h - 32, 52, 24, 4, '#ffd21f', 3); C.fillStyle = INK; C.font = '900 16px Barlow, sans-serif'; C.textAlign = 'center'; C.fillText(['0,99', '1,29', '0,79', '1,09', '2,49', '3,19'][v], w / 2, h - 14);
  } else if (s.type === 'caixa') {
    box('#ffd21f', '#d99a00'); R(12, -H + 10, w - 38, h - 26, 4, '#3a3350', 3); for (let i = 0; i < 6; i++) { C.beginPath(); C.moveTo(14, -H + 28 + i * 20); C.lineTo(w - 28, -H + 28 + i * 20); C.lineWidth = 2; C.strokeStyle = '#6a6488'; C.stroke(); }
    R(w - 32, -H + 34, 26, 36, 4, '#dff4f7', 3); R(w - 28, -H + 38, 18, 13, 2, '#23b88a', 2); R(22, -H + 80, 16, 20, 3, '#ff7fb3', 2.5); E(30, -H + 44, 9, 9, '#58c84d', 2.5);
    P(`M${w - 14} ${-H + 14}V${-H - 34}`, null, 7); E(w - 14, -H - 42, 16, 16, '#ff3d2e'); C.fillStyle = '#fff'; C.font = '900 18px Barlow, sans-serif'; C.textAlign = 'center'; C.fillText(v + 1, w - 14, -H - 36);
  } else if (s.type === 'pilha') {
    box('#ffd21f', '#d99a00'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const px = 14 + r * 9 + i * 18, py = 14 - r * 21; R(px, py - 6, 18, 22, 3, r % 2 ? '#ff4b3e' : '#fff', 2.5); C.fillStyle = r % 2 ? '#fff' : '#27b8d9'; C.fillRect(px + 2, py + 1, 14, 7); }
  } else { // palete
    box('#d99a57', '#a4662e'); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) R(6 + i * (w - 12) / 2, -H + 6 + j * (h - 12) / 2, (w - 12) / 2 - 2, (h - 12) / 2 - 2, 3, ['#efb878', '#e3a660', '#f3c68c'][(i + j + v) % 3], 2.5);
    C.fillStyle = 'rgba(210,240,255,.35)'; C.fillRect(4, -H + 4, w - 8, h - 8); for (let i = 0; i < 3; i++) R(6 + i * (w - 30) / 2, h - 18, 18, 14, 1, '#6b3416', 2);
  }
  C.restore();
}
function drawFloor(ctx, m) {
  C = ctx; C.lineJoin = 'round'; const S = m.id === 'super';
  if (S) {
    for (let y = 0; y < m.h; y += 80) for (let x = 0; x < m.w; x += 80) { C.fillStyle = (x + y) / 80 % 2 ? '#a9dfd3' : '#bdeadf'; C.fillRect(x, y, 80, 80); }
    C.fillStyle = 'rgba(255,75,62,.9)'; C.fillRect(0, 1190, m.w, 10); C.fillStyle = 'rgba(255,210,31,.95)'; C.fillRect(0, 1204, m.w, 10);
    [[620, 1550], [1180, 1550]].forEach(([x, y]) => { R(x - 110, y - 34, 220, 90, 10, '#e4443a'); for (let i = 0; i < 10; i++) { C.beginPath(); C.moveTo(x - 95 + i * 21, y - 24); C.lineTo(x - 95 + i * 21, y + 50); C.lineWidth = 5; C.strokeStyle = '#c23028'; C.stroke(); } });
    [[425, 420, 1], [645, 420, 2], [900, 250, 3], [1175, 420, 4], [1395, 420, 5], [425, 950, 6], [645, 950, 7], [1175, 1080, 8], [1395, 950, 9]].forEach(([x, y, n]) => { E(x, y, 34, 34, '#fff', 0); E(x, y, 28, 28, '#ff4b3e', 0); C.fillStyle = '#fff'; C.font = '900 34px Barlow, sans-serif'; C.textAlign = 'center'; C.fillText(n, x, y + 12); });
  } else {
    C.fillStyle = '#8b83ad'; C.fillRect(0, 0, m.w, m.h); for (let y = 0; y < m.h; y += 300) for (let x = 0; x < m.w; x += 300) { C.fillStyle = (x + y) / 300 % 2 ? '#857da8' : '#938bb5'; C.fillRect(x + 3, y + 3, 294, 294); }
    for (const t of m.trucks) { C.fillStyle = 'rgba(255,210,31,.16)'; C.fillRect(40, t.y - 58, m.w - 80, 116); for (let x = 40; x < m.w - 60; x += 60) { C.fillStyle = '#ffd21f'; C.fillRect(x, t.y - 60, 36, 8); C.fillRect(x, t.y + 54, 36, 8); } for (let x = 300; x < m.w; x += 500) { C.save(); C.translate(x, t.y); C.scale(t.d, 1); C.fillStyle = 'rgba(255,210,31,.8)'; C.fill(new Path2D('M-40 -12H10V-30L46 0L10 30V12H-40Z')); C.restore(); } }
  }
  for (const [x, y, a, b] of m.wet) {
    E(x, y, a, b, S ? '#6fc9e8' : '#6a7fd0', 0); E(x - a * .1, y - b * .1, a * .82, b * .8, S ? '#8edcf3' : '#7f95e0', 0); C.lineCap = 'round'; C.beginPath(); C.ellipse(x, y, a * .62, b * .6, 0, 3.5, 4.6); C.lineWidth = 6; C.strokeStyle = '#eafcff'; C.stroke();
    C.save(); C.translate(x + a * .45, y + b * .2); P('M-13 14L-5 -24H5L13 14Z', '#ffd21f', 3); P('M0 -14V0', null, 4); E(0, 7, 2, 2, INK, 0); C.restore();
  }
}
