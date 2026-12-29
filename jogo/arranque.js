// Apresentação dos 12 jogadores: os cartões (cartoes.js) entram um a um, por ordem à sorte, antes de começar a ação. Um toque salta.
const Arranque = (() => {
  let el = null, timers = [], fimCb = null, acabou = false, tecla = null;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const limpa = () => { for (const t of timers) clearTimeout(t); timers = []; if (tecla) { removeEventListener('keydown', tecla, true); tecla = null; } };

  function termina() {
    if (acabou) return;
    acabou = true; limpa();
    const q = el, cb = fimCb; fimCb = null;
    if (q) { q.classList.add('sai'); setTimeout(() => { q.remove(); if (el === q) el = null; }, 320); }
    cb?.();
  }
  function esconde() { acabou = true; limpa(); fimCb = null; if (el) { el.remove(); el = null; } }

  // opt: titulo, retrato(kind, tint), som, ruido, calmo, onFim
  function mostra(onde, g, opt = {}) {
    esconde(); acabou = false; fimCb = opt.onFim || null;
    const cols = g.ps.length > 12 ? 5 : 4, ordem = Cartoes.ordem(g.ps, cols), som = opt.som || (() => {}), ruido = opt.ruido || (() => {}), r = document.createElement('section');
    r.id = 'arranque'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Jogadores da partida');
    r.innerHTML = `<div class="arr-fundo"></div><header class="arr-topo"><b>${esc(opt.titulo || g.m.nome || 'Bulha!')}</b><span>${ordem.length} jogadores</span></header>
      <div class="arr-grelha" style="--cols:${cols}">${ordem.map((p, i) => `<div class="arr-lugar">${Cartoes.html(p, opt.retrato, i)}</div>`).join('')}</div>`;
    if (opt.calmo) r.classList.add('calmo');
    onde.append(r); el = r;
    const cartas = [...r.querySelectorAll('.ct')];
    const entra = (c, i) => {
      if (acabou) return;
      c.classList.add('entrou');
      if (c.classList.contains('eu')) { ruido(.1, 1200, .13); som(392, 587, .14, 'triangle', .12); som(587, 880, .24, 'triangle', .12, .06); }
      else { const f = 320 + i * 28; ruido(.05, 1600, .06); som(f, f * 1.32, .09, 'triangle', .07); }
    };
    if (opt.calmo) { cartas.forEach(c => c.classList.add('entrou')); timers.push(setTimeout(termina, 3200)); }
    else { let t = 260; cartas.forEach((c, i) => { timers.push(setTimeout(entra, t, c, i)); t += 115; }); timers.push(setTimeout(termina, t + 2600)); }

    r.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); termina(); });
    tecla = e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); termina(); } };
    addEventListener('keydown', tecla, true);
  }
  return { mostra, esconde, ativo: () => !acabou && !!el };
})();
