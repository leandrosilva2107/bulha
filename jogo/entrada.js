// Escolha do local de entrada: depois dos cartões e antes da partida, cada jogador escolhe um ponto do mapa.
// Regras (Jorge, 29/12): escolhe primeiro quem tem menos medalhas, 3 segundos cada, passa logo ao escolher, os seguintes veem os pontos já ocupados e todos nascem ao mesmo tempo no fim.
// Os pontos são os sítios de nascer do mapa (g.m.spawns). Um ponto ocupado fica fechado. Quem deixa acabar o tempo fica no ponto livre mais longe dos outros.
const Entrada = (() => {
  const SEG = 3, BOT = [.6, 1.6], PAUSA = .3; // segundos: por jogador, quanto demora um bot, e o instante em que se vê a escolha antes de passar ao seguinte
  // H passa do chão do jogo para a imagem (0 a 1). Sai de mapas/mapa-entrada.js; se o mapa mudar, correr outra vez e colar aqui
  const LOCAIS = { mercado: { img: 'mapa-entrada.jpg', prop: 2000 / 1240, H: [.00009931563, -.00001418731, .1960942, 0, .0001186133, .02324576, 0, -.00002837462, 1],
    nomes: [[3084, 300, 'Camiões'], [2100, 660, 'Caixotes'], [2340, 1620, 'Estantes'], [3468, 1212, 'Armazém'], [996, 2052, 'Peixaria'], [444, 3132, 'Frangos'], [1476, 3636, 'Mercearia'], [492, 4332, 'Padaria'], [444, 5340, 'Jardim'], [1236, 5460, 'Horta'], [1980, 5292, 'Cestos'], [4908, 1980, 'Talho'], [5460, 2820, 'Vinhos'], [4860, 3564, 'Bebidas'], [5556, 4356, 'Roupa'], [5340, 5436, 'Provadores'], [4356, 5172, 'Brinquedos'], [1860, 6468, 'Rua'], [3060, 6468, 'Passadeira'], [4164, 6372, 'Parque']] } };
  for (const k in LOCAIS) new Image().src = LOCAIS[k].img; // fica pronta antes de ser precisa
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const VISTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  let el = null, vez = 0, raf = 0;

  const pontos = g => { const L = LOCAIS[g.m.id], H = L.H; return g.m.spawns.map(([x, y], i) => { const w = H[6] * x + H[7] * y + H[8]; let nome = '', m = 1e9; for (const n of L.nomes) { const d = Math.hypot(n[0] - x, n[1] - y); if (d < m) { m = d; nome = n[2]; } } return { i, x, y, nome, px: (H[0] * x + H[1] * y + H[2]) / w * 100, py: (H[3] * x + H[4] * y + H[5]) / w * 100, de: null }; }); };
  const ordem = ps => ps.map(p => [p, Math.random()]).sort((a, b) => (a[0].med || 0) - (b[0].med || 0) || a[1] - b[1]).map(q => q[0]); // empate: à sorte
  const folga = (P, q) => { const o = P.filter(k => k.de); return o.length ? Math.min(...o.map(k => dist(k, q))) : 0; };
  const longe = P => { const L = P.filter(q => !q.de); return L.some(q => folga(P, q)) ? L.reduce((a, b) => folga(P, b) > folga(P, a) ? b : a) : L[Math.random() * L.length | 0]; };
  // os bots gostam de espaço, mas não vão todos para o ponto mais vazio
  const doBot = P => { const L = P.filter(q => !q.de).sort((a, b) => folga(P, b) - folga(P, a)); return L[Math.random() * Math.max(1, L.length * .6) | 0]; };

  function esconde() { vez++; cancelAnimationFrame(raf); el?.remove(); el = null; }

  // opt: retrato(kind, tint), cara(kind, tint), som, ruido, calmo, pronto (as posições já estão postas, o ecrã ainda tapa), onFim
  function mostra(onde, g, opt) {
    esconde(); const eu = vez, L = LOCAIS[g.m.id], P = pontos(g), O = ordem(g.ps), N = O.length, som = opt.som || (() => {}), ruido = opt.ruido || (() => {}), r = document.createElement('section');
    r.id = 'entrada'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Escolhe o teu local de entrada'); if (opt.calmo) r.classList.add('calmo');
    r.innerHTML = `<div class="en-mapa"><div class="en-chao" style="aspect-ratio:${L.prop};background-image:url(${L.img})">${P.map(q => `<button class="en-p${q.py > 92 ? ' baixo' : ''}" data-p="${q.i}" style="left:${q.px.toFixed(2)}%;top:${q.py.toFixed(2)}%" aria-disabled="true"><i></i><span>${esc(q.nome)}</span></button>`).join('')}</div>
        <header class="en-tit"><b>Escolhe o teu local de entrada</b><span></span></header>
        <div class="en-rel"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="v" cx="32" cy="32" r="27" pathLength="1"/></svg><b></b><em>Toca num ponto</em></div></div>
      <aside class="en-lado"><p class="en-agora" aria-live="polite"></p><div class="en-atual"></div><ol class="en-lista"></ol></aside>`;
    onde.append(r); el = r;
    const $ = s => r.querySelector(s), bt = [...r.querySelectorAll('.en-p')], atual = $('.en-atual'), lista = $('.en-lista'), arco = $('.en-rel .v'), num = $('.en-rel b');
    let c = -1, t = -.45, fase = 'espera', bot = 0, seg = 0, acabou = false; // fase: espera, escolhe, mostra, fim

    const linha = (p, k) => `<li class="${p.onde ? 'ok' : 'falta'}${p.me ? ' eu' : ''}${k === c - 1 ? ' novo' : ''}"><u>${k + 1}</u><img src="${opt.cara(p.kind, p.tint || 0)}" alt=""><b>${esc(p.me ? 'Tu' : p.name)}</b>${p.onde ? `<span>${VISTO}${esc(p.onde.nome)}</span>` : `<small>${Cartoes.medalha}${p.med || 0}</small>`}</li>`;
    const listar = () => { lista.style.setProperty('--n', N - 1); lista.innerHTML = O.map((p, k) => k === c ? '' : linha(p, k)).join(''); };
    function relogio(f) { f = Math.max(0, Math.min(1, f)); arco.style.strokeDashoffset = 1 - f; const b = atual.querySelector('.en-aro .v'); if (b) b.style.strokeDashoffset = 1 - f; }

    function proximo() {
      const velho = atual.firstElementChild, k = c; c++; const p = O[c];
      listar();
      if (velho && !opt.calmo) { velho.remove(); velho.classList.add('vai'); atual.after(velho); const li = lista.children[k]; velho.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${li.offsetTop + li.offsetHeight / 2 - atual.offsetTop - atual.offsetHeight / 2}px) scale(.45)`, opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = () => velho.remove(); } else velho?.remove();
      const d = document.createElement('div'); d.className = 'en-cartao'; d.innerHTML = '<svg class="en-aro" aria-hidden="true"><rect pathLength="1"/><rect class="v" pathLength="1"/></svg>' + Cartoes.html(p, opt.retrato, c); atual.append(d);
      if (!opt.calmo) { const li = lista.children[Math.min(c, N - 2)]; d.animate([{ transform: `translateY(${li.offsetTop + li.offsetHeight / 2 - atual.offsetTop - atual.offsetHeight / 2}px) scale(.45)`, opacity: .2 }, { transform: 'scale(1.06)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
      r.classList.toggle('minha', !!p.me); $('.en-agora').textContent = p.me ? 'É a tua vez!' : 'A escolher agora'; $('.en-tit span').textContent = `Escolha ${c + 1}/${N}`;
      for (const q of P) bt[q.i].setAttribute('aria-disabled', !p.me || !!q.de);
      fase = 'escolhe'; t = 0; seg = SEG; bot = BOT[0] + Math.random() * (BOT[1] - BOT[0]); num.textContent = SEG; r.classList.remove('pressa'); relogio(1);
      if (p.me) { som(523, 784, .16, 'triangle', .13); som(784, 1046, .22, 'triangle', .12, .1); }
    }
    function fica(p, q) {
      if (fase !== 'escolhe' || q.de) return; q.de = p; p.onde = q; fase = 'mostra'; t = 0; const b = bt[q.i];
      b.classList.add('cheio'); if (p.me) b.classList.add('eu'); b.querySelector('i').innerHTML = `<img src="${opt.cara(p.kind, p.tint || 0)}" alt="">`; b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', `${q.nome}, ocupado por ${p.me ? 'ti' : p.name}`);
      r.classList.remove('minha', 'pressa'); atual.firstElementChild.classList.add('feito'); $('.en-agora').innerHTML = `${VISTO}${esc(q.nome)}`;
      if (p.me) { ruido(.08, 900, .12); som(440, 880, .2, 'triangle', .14); } else som(360, 480, .08, 'triangle', .06);
    }
    function fim() {
      fase = 'fim'; t = 0; r.classList.add('todos'); $('.en-tit b').textContent = 'Todos a entrar!'; $('.en-tit span').textContent = ''; som(392, 784, .3, 'triangle', .13); som(587, 1174, .34, 'triangle', .11, .12);
    }
    function sai() {
      acabou = true; for (const p of g.ps) { const q = p.onde; p.x = p.xa = q.x; p.y = p.ya = q.y; p.casa = [q.x, q.y]; if (!p.me) p.aim = Math.atan2(g.m.h / 2 - q.y, g.m.w / 2 - q.x); delete p.onde; }
      opt.pronto?.(); const m = P.find(q => q.de?.me), ch = $('.en-chao'); ch.style.transformOrigin = `${m.px}% ${m.py}%`; r.classList.add('sai'); setTimeout(() => { if (eu === vez) { el?.remove(); el = null; } }, 520); opt.onFim?.();
    }
    r.addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('.en-p'); if (b) toca(b); }); r.addEventListener('click', e => { const b = e.target.closest('.en-p'); if (b && !e.detail) toca(b); }); // click sem dedo: teclado
    function toca(b) { const q = P[b.dataset.p]; if (fase !== 'escolhe' || !O[c].me) return; if (q.de) { b.classList.remove('nao'); void b.offsetWidth; b.classList.add('nao'); som(200, 150, .1, 'triangle', .1); return; } fica(O[c], q); }

    for (const p of O) p.onde = null; listar(); $('.en-tit span').textContent = `${N} jogadores`;
    let antes = performance.now();
    const passo = agora => { // com o ecrã desligado o tempo não corre
      if (eu !== vez || acabou) return; raf = requestAnimationFrame(passo); t += Math.max(0, Math.min(.25, (agora - antes) / 1000)); antes = agora;
      if (fase === 'espera') { if (t >= 0) proximo(); }
      else if (fase === 'escolhe') {
        const p = O[c], falta = SEG - t, s = Math.max(1, Math.ceil(falta)); relogio(falta / SEG);
        if (s !== seg) { seg = s; num.textContent = s; if (p.me) som(s === 1 ? 740 : 620, s === 1 ? 740 : 620, .07, 'triangle', .12); r.classList.toggle('pressa', s === 1); }
        if (falta <= 0) fica(p, longe(P)); else if (!p.me && t >= bot) fica(p, doBot(P));
      } else if (fase === 'mostra') { if (t >= PAUSA) c + 1 < N ? proximo() : fim(); }
      else if (t >= .9) sai();
    };
    raf = requestAnimationFrame(passo);
  }
  return { mostra, esconde, tem: g => !!LOCAIS[g?.m.id] };
})();
