// Botões do ataque e do super: corpo com volume, brilho e sombra. Cada peça é pintada uma vez e guardada; por quadro só se copia
const Botoes = (() => {
  const guarda = new Map(), DOIS = Math.PI * 2;
  const tom = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  function peca(X, chave, x, y, m, faz) { // m = metade do lado
    const e = Math.max(1, X.getTransform().a), k = chave + '|' + Math.round(m) + '|' + e.toFixed(2); let c = guarda.get(k);
    if (!c) { if (guarda.size > 60) guarda.clear(); c = document.createElement('canvas'); c.width = c.height = Math.ceil(m * 2 * e); const q = c.getContext('2d'); q.scale(e, e); q.translate(m, m); q.lineJoin = q.lineCap = 'round'; faz(q); guarda.set(k, c); }
    X.drawImage(c, x - m, y - m, m * 2, m * 2);
  }
  const lin = (q, y0, y1, ...c) => { const g = q.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); return g; };
  const rad = (q, x, y, r, ...c) => { const g = q.createRadialGradient(x, y, 0, x * .3, y * .3, r); c.forEach(([p, v]) => g.addColorStop(p, v)); return g; };
  const disco = (q, y, r, f) => { q.beginPath(); q.arc(0, y, r, 0, DOIS); q.fillStyle = f; q.fill(); };
  const sombra = (q, y, r, a = .38) => { q.save(); q.shadowColor = `rgba(30,10,40,${a})`; q.shadowBlur = r * .28; q.shadowOffsetY = r * .12 * 2; disco(q, y, r * .97, 'rgba(30,10,40,.6)'); q.restore(); };
  // base: um prato leve e transparente, com um fio de luz à volta. A bola assenta lá dentro e pode deslizar um pouco
  const base = (q, r) => { q.save(); q.shadowColor = 'rgba(30,10,40,.26)'; q.shadowBlur = r * .22; q.shadowOffsetY = r * .14; disco(q, 0, r * .96, '#000'); q.restore(); q.save(); q.globalCompositeOperation = 'destination-out'; disco(q, 0, r * .985, '#000'); q.restore();
    disco(q, 0, r, rad(q, 0, 0, r, [0, 'rgba(58,40,74,.34)'], [.8, 'rgba(58,40,74,.3)'], [1, 'rgba(58,40,74,.2)'])); q.beginPath(); q.arc(0, 0, r - .9, 0, DOIS); q.lineWidth = 1.5; q.strokeStyle = lin(q, -r, r, 'rgba(255,255,255,.75)', 'rgba(255,255,255,.28)', 'rgba(255,255,255,.42)'); q.stroke(); };
  const DENTRO = .83, cupula = (q, r, c) => { const d = r * DENTRO; q.save(); q.shadowColor = 'rgba(40,12,40,.32)'; q.shadowBlur = r * .12; q.shadowOffsetY = r * .09; disco(q, 0, d, c); q.restore();
    disco(q, 0, d, rad(q, -d * .22, -d * .45, d * 1.3, [0, tom(c, .36)], [.5, c], [1, tom(c, -.3)])); q.beginPath(); q.arc(0, 0, d - .8, 0, DOIS); q.lineWidth = 1.4; q.strokeStyle = lin(q, -d, d, tom(c, .6), tom(c, .1), tom(c, -.22)); q.stroke(); };
  const luz = (q, r) => { const d = r * DENTRO; q.save(); q.beginPath(); q.arc(0, 0, d, 0, DOIS); q.clip(); q.beginPath(); q.ellipse(0, -d * .64, d * .7, d * .3, 0, 0, DOIS); q.fillStyle = lin(q, -d, -d * .34, 'rgba(255,255,255,.42)', 'rgba(255,255,255,.02)'); q.fill(); q.restore(); };
  // a bola vai para o lado para onde se aponta e volta depressa ao centro. dx, dy = quanto o dedo se afastou
  // `solta`: anda com o dedo e pode sair do prato, até FORA do seu tamanho; senão só desliza um pouco lá dentro
  const FORA = .55;   const desl = {}; function puxa(id, r, dx, dy, agora, solta) { const s = desl[id] ??= { x: 0, y: 0, t: agora }, l = Math.hypot(dx, dy) || 1, m = solta ? Math.min(l, r + r * DENTRO * (2 * FORA - 1)) : Math.min(1, l / 55) * r * .15, k = 1 - Math.exp(-(solta ? 34 : 16) * Math.min(.1, Math.max(0, agora - s.t))); s.t = agora; s.x += (dx / l * m - s.x) * k; s.y += (dy / l * m - s.y) * k; return s; }
  const OPACO = .88; // um pouquinho transparente
  function corpo(X, { x, y, r }, cor, s, meio) { peca(X, 'base', x, y, r * 1.5, q => base(q, r)); meio?.(); X.save(); X.globalAlpha *= OPACO; peca(X, `c${cor}`, x + s.x, y + s.y, r * 1.2, q => cupula(q, r, cor)); X.restore(); }
  function brilho(X, { x, y, r }, s) { peca(X, 'b', x + s.x, y + s.y, r * 1.1, q => luz(q, r)); }
  // anel de carga à volta: fundo escuro e arco com luz
  function anel(X, { x, y, r }, k, cor, larg = 4) { const R = r - larg * .9; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, R, 0, DOIS); X.lineWidth = larg; X.strokeStyle = 'rgba(40,24,54,.22)'; X.stroke(); if (k > .01) { X.beginPath(); X.arc(x, y, R, -1.57, -1.57 + DOIS * Math.min(1, k)); X.strokeStyle = cor; X.stroke(); } }
  function halo(X, { x, y, r }, cor, k) { X.save(); X.globalAlpha *= k; peca(X, 'h' + cor, x, y, r * 1.6, q => { const g = q.createRadialGradient(0, 0, r * .85, 0, 0, r * 1.5); g.addColorStop(0, cor); g.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)')); q.fillStyle = g; q.beginPath(); q.arc(0, 0, r * 1.55, 0, DOIS); q.fill(); }); X.restore(); }
  /* ícones com volume, num quadrado de -30 a 30 */
  const TINTA = 'rgba(58,28,66,.8)', traco = (q, w = 1.6) => { q.lineWidth = w * .72; q.strokeStyle = TINTA; q.stroke(); };
  const cx = (q, x, y, w, h, r, f, t) => { q.beginPath(); q.roundRect(x, y, w, h, r); q.fillStyle = f; q.fill(); if (t) traco(q, t); };
  const ICONE = {
    obras(q) { q.rotate(.62); cx(q, -4, -8, 8, 36, 3.6, (() => { const g = q.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#f0a45a'); g.addColorStop(.5, '#cf7a34'); g.addColorStop(1, '#8c4a1c'); return g; })(), 2.2); cx(q, -4, 17, 8, 11, 3.6, '#4a2f5c', 2.2); cx(q, -19, -25, 38, 18, 5, lin(q, -25, -7, '#ffffff', '#c9d0e2', '#7f88a6'), 2.4); cx(q, -19, -25, 9, 18, 4, lin(q, -25, -7, '#f2f5ff', '#aab3cc', '#666f90'), 2); cx(q, 10, -25, 9, 18, 4, lin(q, -25, -7, '#f2f5ff', '#aab3cc', '#666f90'), 2); cx(q, -15, -22.500, 30, 3, 1.5, 'rgba(255,255,255,.85)'); },
    lobo(q) { for (const i of [-1, 0, 1]) { const d = i * 13, a = Math.abs(i); q.beginPath(); q.moveTo(d + 10, -25 + a * 4); q.quadraticCurveTo(d + 9, 5, d - 9, 25 - a * 5); q.quadraticCurveTo(d - 6, 0, d + .5, -21 + a * 4); q.quadraticCurveTo(d + 5, -28 + a * 4, d + 10, -25 + a * 4); q.closePath(); q.fillStyle = lin(q, -26, 26, '#ffffff', '#fff3dc', '#e2b98f'); q.fill(); traco(q); q.beginPath(); q.moveTo(d + 6, -20 + a * 4); q.quadraticCurveTo(d + 3, 2, d - 5, 15 - a * 4); q.lineWidth = 1.6; q.strokeStyle = 'rgba(255,255,255,.95)'; q.stroke(); } },
    tijolos(q) { for (const [x, y, w] of [[-19, -14, 18], [1, -14, 18], [-19, -4, 8.5], [-8.5, -4, 17], [10.500, -4, 8.5], [-19, 6, 18], [1, 6, 18]]) cx(q, x, y, w, 8.6, 2.2, lin(q, y, y + 9, '#ff9a78', '#e2603f', '#a83a2a'), 1.8); },
    poca(q) { // a poça com o monte a subir e os dois olhos
      const f = () => { q.beginPath(); q.moveTo(-28, 16); q.bezierCurveTo(-30, 8, -17, 9, -13, 2); q.bezierCurveTo(-9, -8, -11, -24, 1, -25); q.bezierCurveTo(12, -25, 9, -7, 13, 2); q.bezierCurveTo(17, 9, 30, 8, 28, 16); q.bezierCurveTo(24, 26, -24, 26, -28, 16); q.closePath(); };
      f(); q.lineWidth = 5; q.strokeStyle = '#f4ecff'; q.stroke(); q.fillStyle = lin(q, -26, 24, '#5b4a7c', '#2c2142', '#17102a'); q.fill(); for (const l of [-1, 1]) { q.beginPath(); q.moveTo(l * 1.6 + .5, -8); q.lineTo(l * 8 + .5, -13); q.lineTo(l * 7 + .5, -7.500); q.closePath(); q.fillStyle = '#ff3346'; q.fill(); } q.beginPath(); q.ellipse(-12, 15, 8, 2.2, -.1, 0, 7); q.fillStyle = 'rgba(214,196,255,.4)'; q.fill(); },
    sombra(q) { // o braço que estica, com a mão aberta
      const braco = (w, c) => { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.moveTo(-25, 24); q.bezierCurveTo(-25, 2, -6, 22, -3, 4); q.lineTo(3, -3); q.stroke(); for (const [x, y, X, Y] of [[-6, -14, -7, -22], [6, -19, 9, -27], [16, -11, 24, -17]]) { q.beginPath(); q.moveTo(4, -5); q.quadraticCurveTo(x, y, X, Y); q.stroke(); } q.beginPath(); q.moveTo(5, -3); q.quadraticCurveTo(15, 3, 20, -1); q.stroke(); q.beginPath(); q.arc(4, -6, w * .62, 0, 7); q.fillStyle = c; q.fill(); };
      braco(12.5, '#f4ecff'); braco(9, lin(q, -28, 26, '#5b4a7c', '#352a4e', '#1e152f')); },
  };
  function icone(X, n, x, y, k) { peca(X, 'i' + n + k.toFixed(2), x, y, 44 * k, q => { q.scale(k, k); const c = document.createElement('canvas'), e = q.getTransform().a; c.width = c.height = Math.ceil(80 * e); const w = c.getContext('2d'); w.scale(e, e); w.translate(40, 40); w.lineJoin = w.lineCap = 'round'; ICONE[n](w); q.shadowColor = 'rgba(30,8,40,.55)'; q.shadowBlur = 4 * e; q.shadowOffsetY = 3 * e; q.drawImage(c, -40, -40, 80, 80); }); }
  return { corpo, brilho, anel, halo, icone, tem: n => !!ICONE[n], puxa, dentro: () => DENTRO };
})();
