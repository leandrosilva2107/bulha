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
  const TINTA = 'rgba(58,28,66,.8)', BRANCO = q => lin(q, -26, 26, '#ffffff', '#fff6ea', '#e6cdb8');
  const ICONE = { // os mesmos para todas as personagens
    mira(q) { const f = (w, c) => { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.arc(0, 0, 15.5, 0, DOIS); q.stroke(); for (let i = 0; i < 4; i++) { q.rotate(DOIS / 4); q.beginPath(); q.moveTo(0, -11); q.lineTo(0, -25); q.stroke(); } }; f(7.6, TINTA); f(5, BRANCO(q)); disco(q, 0, 4.6, TINTA); disco(q, 0, 3.4, '#fff'); },
    estrela(q) { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10.5 : 22; q.lineTo(Math.cos(a) * r, Math.sin(a) * r + 1.5); } q.closePath(); q.lineWidth = 6.4; q.strokeStyle = TINTA; q.stroke(); q.lineWidth = 4; q.strokeStyle = q.fillStyle = BRANCO(q); q.stroke(); q.fill(); },
  };
  function icone(X, n, x, y, k) { peca(X, 'i' + n + k.toFixed(2), x, y, 44 * k, q => { q.scale(k, k); const c = document.createElement('canvas'), e = q.getTransform().a; c.width = c.height = Math.ceil(80 * e); const w = c.getContext('2d'); w.scale(e, e); w.translate(40, 40); w.lineJoin = w.lineCap = 'round'; ICONE[n](w); q.shadowColor = 'rgba(30,8,40,.55)'; q.shadowBlur = 4 * e; q.shadowOffsetY = 3 * e; q.drawImage(c, -40, -40, 80, 80); }); }
  return { corpo, brilho, anel, halo, icone, puxa, dentro: () => DENTRO };
})();
