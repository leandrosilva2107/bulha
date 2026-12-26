// Botões do ataque, do super e de andar: uma bola pequena dentro de um círculo maior e mais transparente, de onde se puxa (pedido do Jorge, 26/12/2026). O aspeto é vidro, nosso. Cada peça é pintada uma vez e guardada; por quadro só se copia
const Botoes = (() => {
  const guarda = new Map(), DOIS = Math.PI * 2;
  function peca(X, chave, x, y, m, faz) { // m = metade do lado
    const e = Math.max(1, X.getTransform().a), k = chave + '|' + Math.round(m) + '|' + e.toFixed(2); let c = guarda.get(k);
    if (!c) { if (guarda.size > 60) guarda.clear(); c = document.createElement('canvas'); c.width = c.height = Math.ceil(m * 2 * e); const q = c.getContext('2d'); q.scale(e, e); q.translate(m, m); q.lineJoin = q.lineCap = 'round'; faz(q); guarda.set(k, c); }
    X.drawImage(c, x - m, y - m, m * 2, m * 2);
  }
  const lin = (q, y0, y1, ...c) => { const g = q.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); return g; };
  const disco = (q, y, r, f) => { q.beginPath(); q.arc(0, y, r, 0, DOIS); q.fillStyle = f; q.fill(); };
  const ROXO = a => `rgba(84,56,112,${a})`, DENTRO = .94, BOLA = .62; // BOLA = tamanho da bola face ao círculo
  // disco de vidro: vê-se o mapa por trás, um tom de cor por dentro e um aro branco fino. O número é a força do aro (mais fraco enquanto a barra enche)
  function vidro(X, { x, y, r }, tipo, aro = 1) { peca(X, `v${tipo}${aro}`, x, y, r * 1.3, q => { const R = r * DENTRO;
    disco(q, 0, R, ROXO(tipo === 'prato' ? .19 : .34)); if (tipo === 'ataque') disco(q, 0, R, lin(q, -R, R, 'rgba(255,168,164,.72)', 'rgba(250,88,106,.86)')); else if (tipo === 'premido') disco(q, 0, R, lin(q, -R, R, 'rgba(255,140,140,.9)', 'rgba(238,66,90,.96)')); else if (tipo === 'super') { const g = q.createRadialGradient(0, 0, R * .55, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,.5)'); disco(q, 0, R, g); }
    q.beginPath(); q.arc(0, 0, r * .925, 0, DOIS); q.lineWidth = tipo === 'prato' ? 1.3 : Math.max(1.6, r * .06); q.strokeStyle = `rgba(255,255,255,${tipo === 'prato' ? .5 : aro})`; if (tipo !== 'prato') { q.shadowColor = 'rgba(74,42,102,.32)'; q.shadowBlur = r * .09; q.shadowOffsetY = r * .03; } q.stroke(); }); }
  // o super enche como um copo, com uma onda leve por cima
  function enche(X, { x, y, r }, k, t) { const R = r * .87; X.save(); X.beginPath(); X.arc(x, y, R, 0, DOIS); const g = X.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, '#ffdc6b'); g.addColorStop(1, '#ffae3d'); X.fillStyle = g; if (k < 1) { X.clip(); const h = y + R - 2 * R * k, a = r * .07 * Math.min(1, k * 8, (1 - k) * 8); X.beginPath(); X.moveTo(x - R, y + R); for (let i = 0; i <= 12; i++) { const u = i / 12; X.lineTo(x - R + 2 * R * u, h + Math.sin(u * DOIS + t * 2.2) * a); } X.lineTo(x + R, y + R); X.closePath(); } X.fill(); X.restore(); }
  // a bola vai para o lado para onde se aponta e volta depressa ao centro. dx, dy = quanto o dedo se afastou
  // A bola anda com o dedo e pode sair do círculo, até FORA do seu tamanho. r = raio do círculo
  const FORA = .55;   const desl = {}; function puxa(id, r, dx, dy, agora) { const s = desl[id] ??= { x: 0, y: 0, t: agora }, l = Math.hypot(dx, dy) || 1, m = Math.min(l, r + r * BOLA * (2 * FORA - 1)), k = 1 - Math.exp(-34 * Math.min(.1, Math.max(0, agora - s.t))); s.t = agora; s.x += (dx / l * m - s.x) * k; s.y += (dy / l * m - s.y) * k; return s; }
  // anel de carga à volta: fundo escuro e arco com luz
  function anel(X, { x, y, r }, k, cor, larg = 4) { const R = r - larg * .9; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, R, 0, DOIS); X.lineWidth = larg; X.strokeStyle = 'rgba(84,56,112,.16)'; X.stroke(); if (k > .01) { X.beginPath(); X.arc(x, y, R, -1.57, -1.57 + DOIS * Math.min(1, k)); X.strokeStyle = cor; X.stroke(); } }
  function halo(X, { x, y, r }, cor, k) { X.save(); X.globalAlpha *= k; peca(X, 'h' + cor, x, y, r * 1.6, q => { const g = q.createRadialGradient(0, 0, r * .85, 0, 0, r * 1.5); g.addColorStop(0, cor); g.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)')); q.fillStyle = g; q.beginPath(); q.arc(0, 0, r * 1.55, 0, DOIS); q.fill(); }); X.restore(); }
  /* ícones com volume, num quadrado de -30 a 30 */
  const ICONE = { // brancos, de uma peça só; os mesmos para todas as personagens
    punho(q) { q.fillStyle = '#fff'; q.fill(new Path2D('M-17 -8H18V4C18 13.5 12 19.5 3 19.5H-3C-12 19.5 -17 13 -17 5Z')); for (const [x, y, w, h] of [[-17, -16, 8.2, 20], [-8.1, -19, 8.2, 22], [.8, -19, 8.2, 22], [9.7, -16.5, 8.3, 22]]) { q.beginPath(); q.roundRect(x, y, w, h, 4.1); q.fill(); } q.globalCompositeOperation = 'destination-out'; q.lineWidth = 1.9; q.stroke(new Path2D('M-8.4 -13V-4M.4 -15V-4M9.3 -13V1M-16 -3.6H3.8C9 -3.6 9 4.6 3.8 4.6H-1.5C-2.6 8.2 -5 10 -8.5 10.4')); },
    raio(q) { q.fillStyle = '#fff'; q.fill(new Path2D('M4.5 -19.5L-11.5 2.5C-12.3 3.7 -11.6 5 -10.2 5H-2.5L-4.8 18.6C-5.1 20.5 -3 21.4 -1.8 19.9L12.6 -2.2C13.4 -3.4 12.7 -4.7 11.3 -4.7H3.9L7.2 -17.9C7.600 -19.9 5.7 -21 4.500 -19.5Z')); },
  };
  function icone(X, n, x, y, k) { peca(X, 'i' + n + k.toFixed(2), x, y, 44 * k, q => { q.scale(k, k); const c = document.createElement('canvas'), e = q.getTransform().a; c.width = c.height = Math.ceil(80 * e); const w = c.getContext('2d'); w.scale(e, e); w.translate(40, 40); w.lineJoin = w.lineCap = 'round'; ICONE[n](w); q.shadowColor = 'rgba(74,42,102,.38)'; q.shadowBlur = 2.5 * e; q.shadowOffsetY = 1.5 * e; q.drawImage(c, -40, -40, 80, 80); }); }
  // botão de andar, no mesmo vidro
  function andar(X, x, y, bx, by, ativo) { X.save(); X.globalAlpha *= ativo ? 1 : .82; peca(X, 'a', x, y, 58, q => { disco(q, 0, 53, ROXO(.19)); q.beginPath(); q.arc(0, 0, 52.3, 0, DOIS); q.lineWidth = 1.3; q.strokeStyle = 'rgba(255,255,255,.5)'; q.stroke(); }); peca(X, 'b', x + bx, y + by, 40, q => { q.shadowColor = 'rgba(74,42,102,.3)'; q.shadowBlur = 9; q.shadowOffsetY = 4; disco(q, 0, 26, 'rgba(255,255,255,.9)'); }); X.restore(); }
  return { vidro, enche, anel, halo, icone, andar, puxa, BOLA };
})();
