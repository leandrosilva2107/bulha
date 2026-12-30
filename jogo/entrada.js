// Escolha do local de entrada: depois dos cartões e antes da partida, cada jogador escolhe um ponto do mapa.
// Regras (Jorge, 29 e 30/12): escolhe primeiro quem tem menos medalhas, 6 segundos cada, passa logo ao escolher, os seguintes veem os pontos já ocupados e todos nascem ao mesmo tempo no fim.
// Os pontos são os sítios de nascer do mapa (g.m.spawns). Um ponto ocupado fica fechado. Quem deixa acabar o tempo fica no ponto livre mais longe dos outros.
const Entrada = (() => {
  const SEG = 6, BOT = [.7, 1.7], PAUSA = .35, PAUSA_MINHA = .95; // segundos: por jogador, quanto demora um bot, e o instante em que se vê a escolha antes de passar ao seguinte (a tua vê-se mais tempo)
  // H passa do chão do jogo para a imagem (0 a 1). Sai de mapas/mapa-entrada.js; se o mapa mudar, correr outra vez e colar aqui
  const LOCAIS = { mercado: { img: 'mapa-entrada.jpg', prop: 2000 / 1240, H: [.00009931563, -.00001418731, .1960942, 0, .0001186133, .02324576, 0, -.00002837462, 1],
    nomes: [[3084, 300, 'Camiões'], [2100, 660, 'Caixotes'], [2340, 1620, 'Estantes'], [3468, 1212, 'Armazém'], [996, 2052, 'Peixaria'], [444, 3132, 'Frangos'], [1476, 3636, 'Mercearia'], [492, 4332, 'Padaria'], [444, 5340, 'Jardim'], [1236, 5460, 'Horta'], [1980, 5292, 'Cestos'], [4908, 1980, 'Talho'], [5460, 2820, 'Vinhos'], [4860, 3564, 'Bebidas'], [5556, 4356, 'Roupa'], [5340, 5436, 'Provadores'], [4356, 5172, 'Brinquedos'], [1860, 6468, 'Rua'], [3060, 6468, 'Passadeira'], [4164, 6372, 'Parque']],
    // o contorno de cada zona na imagem (2000 por 1240), para a acender quando a escolhes
    lado: [2000, 1240], zonas: { Camiões: '885,60 915,42 1180,42 1203,68 1203,135 1165,165 1140,165 1085,140 1040,160 1005,132 960,132 925,165 885,135', Caixotes: '782,98 880,98 880,172 782,172', Estantes: '778,180 935,180 935,296 775,296', Armazém: '1044,185 1160,185 1198,200 1198,268 1044,272', Peixaria: '535,330 690,330 660,370 652,505 620,517 440,515 415,490 420,400 460,365 530,365', Frangos: '400,520 620,520 620,548 520,556 440,590 398,610 392,560', Mercearia: '640,590 665,524 770,522 782,540 770,650 782,775 765,790 660,790 648,770 640,680', Padaria: '400,640 440,590 530,560 600,575 640,640 600,640 540,620 500,680 510,740 560,775 500,782 385,790 378,745 408,712', Jardim: '372,803 650,803 692,848 440,975 352,992', Horta: '450,980 692,854 702,870 660,960 655,993 440,993', Cestos: '700,835 720,823 745,823 762,880 762,990 657,990 657,960 690,890', Talho: '1010,345 1235,318 1440,318 1450,352 1300,352 1288,490 1270,505 1010,505', Vinhos: '1310,350 1480,352 1572,438 1520,612 1322,580', Bebidas: '1165,522 1290,522 1292,590 1420,590 1530,625 1560,648 1310,648 1298,795 1180,798 1163,770 1175,660 1160,560', Roupa: '1325,655 1560,650 1605,740 1610,818 1530,820 1530,945 1335,945 1335,860 1318,780', Provadores: '1530,820 1610,820 1636,995 1335,995 1335,955 1530,952', Brinquedos: '1200,823 1290,823 1318,840 1318,992 1200,992 1186,970 1186,840', Rua: '668,1110 900,1110 900,1215 690,1222 662,1195', Passadeira: '905,1110 1060,1110 1060,1218 905,1218', Parque: '1065,1110 1295,1110 1302,1195 1280,1220 1065,1218' } } };
  for (const k in LOCAIS) new Image().src = LOCAIS[k].img; // fica pronta antes de ser precisa
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const VISTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  let el = null, vez = 0, raf = 0, olho = null;

  const pontos = g => { const L = LOCAIS[g.m.id], H = L.H; return g.m.spawns.map(([x, y], i) => { const w = H[6] * x + H[7] * y + H[8]; let nome = '', m = 1e9; for (const n of L.nomes) { const d = Math.hypot(n[0] - x, n[1] - y); if (d < m) { m = d; nome = n[2]; } } return { i, x, y, nome, px: (H[0] * x + H[1] * y + H[2]) / w * 100, py: (H[3] * x + H[4] * y + H[5]) / w * 100, de: null }; }); };
  const ordem = ps => ps.map(p => [p, Math.random()]).sort((a, b) => (a[0].med || 0) - (b[0].med || 0) || a[1] - b[1]).map(q => q[0]); // empate: à sorte
  const folga = (P, q) => { const o = P.filter(k => k.de); return o.length ? Math.min(...o.map(k => dist(k, q))) : 0; };
  const longe = P => { const L = P.filter(q => !q.de); return L.some(q => folga(P, q)) ? L.reduce((a, b) => folga(P, b) > folga(P, a) ? b : a) : L[Math.random() * L.length | 0]; };
  // os bots gostam de espaço, mas não vão todos para o ponto mais vazio
  const doBot = P => { const L = P.filter(q => !q.de).sort((a, b) => folga(P, b) - folga(P, a)); return L[Math.random() * Math.max(1, L.length * .6) | 0]; };

  function esconde() { vez++; cancelAnimationFrame(raf); olho?.disconnect(); olho = null; el?.remove(); el = null; }

  // põe cada nome onde não tapa os outros pontos, os outros nomes nem as margens. Conta já com os alfinetes que podem aparecer, para os nomes não mudarem de sítio a meio
  function arruma(r) {
    const mapa = r.querySelector('.en-mapa'), chao = r.querySelector('.en-chao'), W = mapa.clientWidth, H = mapa.clientHeight; if (!W || !H) return; const ox = chao.offsetLeft - chao.offsetWidth / 2, oy = chao.offsetTop, alt = Math.max(31, H * .082), d = Math.max(11, H * .028);
    const Q = [...r.querySelectorAll('.en-p')].map(b => { const s = b.querySelector('span'); return { s, x: ox + b.offsetLeft, y: oy + b.offsetTop, w: s.offsetWidth + 4, h: s.offsetHeight + 2, c: null }; }), fixos = ['.en-tit', '.en-rel'].map(q => { const e = r.querySelector(q); return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]; });
    const tapa = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])), caixa = (q, [dx, dy]) => [q.x + dx - q.w / 2, q.y + dy - q.h / 2, q.w, q.h];
    for (let volta = 0; volta < 4; volta++) for (const q of Q) {
      const v = d + q.h / 2 + 1, l = d + q.w / 2 + 3; let bom = 1e9;
      [[0, v], [l, 0], [-l, 0], [l * .55, v], [-l * .55, v], [l, v * .55], [-l, v * .55], [l, -v * .6], [-l, -v * .6], [l * .8, v], [-l * .8, v], [0, -alt * 1.2 - q.h / 2 - 1]].forEach((o, i) => {
        const c = caixa(q, o); let n = i > 10 ? 110 : i ? 12 + i : 0; n += (c[2] * c[3] - tapa(c, [3, 3, W - 6, H - 6])) * 10; for (const f of fixos) n += tapa(c, f) * 4;
        for (const k of Q) if (k !== q) { n += tapa(c, [k.x - alt / 2 - 1, k.y - alt * 1.2, alt + 2, alt * 1.2]) * 3 + tapa(c, [k.x - d - 1, k.y - d - 1, d * 2 + 2, d * 2 + 2]) * 4; if (k.c) n += tapa(c, caixa(k, k.c)) * 5; }
        if (n < bom) { bom = n; q.c = o; } });
    }
    for (const q of Q) q.s.style.translate = `calc(-50% + ${q.c[0].toFixed(1)}px) calc(-50% + ${q.c[1].toFixed(1)}px)`;
  }

  // opt: retrato(kind, tint), cara(kind, tint), som, ruido, calmo, pronto (as posições já estão postas, o ecrã ainda tapa), onFim
  function mostra(onde, g, opt) {
    esconde(); const eu = vez, L = LOCAIS[g.m.id], P = pontos(g), O = ordem(g.ps), N = O.length, som = opt.som || (() => {}), ruido = opt.ruido || (() => {}), r = document.createElement('section');
    r.id = 'entrada'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Escolhe o teu local de entrada'); if (opt.calmo) r.classList.add('calmo');
    r.innerHTML = `<div class="en-mapa"><div class="en-chao" style="aspect-ratio:${L.prop};background-image:url(${L.img})"><svg class="en-zona" viewBox="0 0 ${L.lado.join(' ')}" aria-hidden="true"><path class="som" fill-rule="evenodd"/><path class="cor"/></svg>${P.map(q => `<button class="en-p" data-p="${q.i}" style="left:${q.px.toFixed(2)}%;top:${q.py.toFixed(2)}%" aria-disabled="true"><i></i><span>${esc(q.nome)}</span></button>`).join('')}</div>
        <header class="en-tit"><b>Escolhe o teu local de entrada</b><span></span></header>
        <div class="en-rel"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="d" cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="24"/><circle class="v" cx="32" cy="32" r="24" pathLength="1"/></svg><b></b><em>Toca num ponto</em></div></div>
      <aside class="en-lado"><p class="en-agora" aria-live="polite"></p><div class="en-atual"></div><ol class="en-lista"></ol></aside>`;
    onde.append(r); el = r; arruma(r); olho = new ResizeObserver(() => arruma(r)); olho.observe(r.querySelector('.en-mapa')); document.fonts?.ready.then(() => { if (eu === vez) arruma(r); });
    const $ = s => r.querySelector(s), bt = [...r.querySelectorAll('.en-p')], atual = $('.en-atual'), lista = $('.en-lista'), arco = $('.en-rel .v'), num = $('.en-rel b');
    let c = -1, t = -.45, fase = 'espera', bot = 0, seg = 0, acabou = false; // fase: espera, escolhe, mostra, fim

    // a lista fica sempre pela ordem de escolha (menos medalhas primeiro). A linha de quem está a escolher encolhe para um risco amarelo: o cartão grande é ela
    const visual = p => { const q = Cartoes.certo(p.cartao); return { mol: `m-${q.moldura}`, cara: `<img src="${opt.cara(p.kind, p.tint || 0)}" alt="" style="background-image:url(${Cartoes.fundo(q.fundo)})">` }; };
    lista.innerHTML = O.map(p => `<li class="falta${p.me ? ' eu' : ''}">${visual(p).cara}<b>${esc(p.name)}</b>${p.me ? '<em>TU</em>' : ''}<small>${Cartoes.medalha}${p.med || 0}</small><i>${VISTO}</i></li>`).join('');
    const estado = (k, e) => { const li = lista.children[k], p = O[k]; li.classList.remove('falta', 'vez', 'ok'); li.classList.add(e); li.setAttribute('aria-label', `${p.me ? 'Tu' : p.name}, ${p.med || 0} medalhas, ${e === 'ok' ? 'já escolheu: ' + p.onde.nome : e === 'vez' ? 'a escolher' : 'ainda não escolheu'}`); };
    const ate = k => { const li = lista.children[k]; return li.offsetTop + li.offsetHeight / 2 - atual.offsetTop - atual.offsetHeight / 2; };
    function relogio(f) { f = Math.max(0, Math.min(1, f)); arco.style.strokeDashoffset = 1 - f; }

    function proximo() {
      r.classList.remove('foco'); const velho = atual.firstElementChild, k = c; c++; const p = O[c];
      if (k >= 0) estado(k, 'ok'); estado(c, 'vez');
      if (velho && !opt.calmo) { velho.remove(); velho.classList.add('vai'); atual.after(velho); velho.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${ate(k)}px) scale(.5, .3)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = () => velho.remove(); } else velho?.remove();
      const d = document.createElement('div'); d.className = 'en-cartao'; d.innerHTML = Cartoes.html(p, opt.retrato, c) + `<span class="en-selo">${VISTO}</span>`; atual.append(d);
      if (!opt.calmo) d.animate([{ transform: `translateY(${ate(c)}px) scale(.5, .3)`, opacity: .2 }, { transform: 'scale(1.05)', opacity: 1, offset: .72 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
      r.classList.toggle('minha', !!p.me); $('.en-agora').textContent = p.me ? 'É a tua vez!' : 'A escolher'; $('.en-tit span').textContent = `Escolha ${c + 1}/${N}`;
      for (const q of P) bt[q.i].setAttribute('aria-disabled', !p.me || !!q.de);
      fase = 'escolhe'; t = 0; seg = SEG; bot = BOT[0] + Math.random() * (BOT[1] - BOT[0]); num.textContent = SEG; r.classList.remove('pressa'); relogio(1);
      if (p.me) { som(523, 784, .16, 'triangle', .13); som(784, 1046, .22, 'triangle', .12, .1); }
    }
    function fica(p, q) {
      if (fase !== 'escolhe' || q.de) return; q.de = p; p.onde = q; fase = 'mostra'; t = 0; const b = bt[q.i];
      b.classList.add('cheio'); if (p.me) b.classList.add('eu'); const v = visual(p); b.querySelector('i').className = v.mol; b.querySelector('i').innerHTML = v.cara; if (p.me) acende(q); b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', `${q.nome}, ocupado por ${p.me ? 'ti' : p.name}`);
      r.classList.remove('minha', 'pressa'); atual.firstElementChild.classList.add('feito'); $('.en-agora').innerHTML = `${VISTO}${esc(q.nome)}`;
      if (p.me) { ruido(.08, 900, .12); som(440, 880, .2, 'triangle', .14); } else som(360, 480, .08, 'triangle', .06);
    }
    function acende(q) { const z = L.zonas[q.nome]; if (!z) return; const d = 'M' + z.replaceAll(' ', 'L') + 'Z'; $('.en-zona .cor').setAttribute('d', d); $('.en-zona .som').setAttribute('d', `M-900 -200H${L.lado[0] + 900}V${L.lado[1] + 200}H-900Z` + d); $('.en-zona').classList.add('on'); r.classList.add('foco'); }
    function fim() {
      fase = 'fim'; t = 0; estado(c, 'ok'); r.classList.remove('foco'); r.classList.add('todos'); $('.en-tit b').textContent = 'Todos a entrar!'; $('.en-tit span').textContent = ''; som(392, 784, .3, 'triangle', .13); som(587, 1174, .34, 'triangle', .11, .12);
    }
    function sai() {
      acabou = true; for (const p of g.ps) { const q = p.onde; p.x = p.xa = q.x; p.y = p.ya = q.y; p.casa = [q.x, q.y]; if (!p.me) p.aim = Math.atan2(g.m.h / 2 - q.y, g.m.w / 2 - q.x); delete p.onde; }
      opt.pronto?.(); const m = P.find(q => q.de?.me), ch = $('.en-chao'); ch.style.transformOrigin = `${m.px}% ${m.py}%`; r.classList.add('sai'); setTimeout(() => { if (eu === vez) { el?.remove(); el = null; } }, 520); opt.onFim?.();
    }
    r.addEventListener('pointerdown', e => { e.stopPropagation(); const b = e.target.closest('.en-p'); if (b) toca(b); }); r.addEventListener('click', e => { const b = e.target.closest('.en-p'); if (b && !e.detail) toca(b); }); // click sem dedo: teclado
    function toca(b) { const q = P[b.dataset.p]; if (fase !== 'escolhe' || !O[c].me) return; if (q.de) { b.classList.remove('nao'); void b.offsetWidth; b.classList.add('nao'); som(200, 150, .1, 'triangle', .1); return; } fica(O[c], q); }

    for (const p of O) p.onde = null; $('.en-tit span').textContent = `${N} jogadores`;
    let antes = performance.now();
    const passo = agora => { // com o ecrã desligado o tempo não corre
      if (eu !== vez || acabou) return; raf = requestAnimationFrame(passo); t += Math.max(0, Math.min(.25, (agora - antes) / 1000)); antes = agora;
      if (fase === 'espera') { if (t >= 0) proximo(); }
      else if (fase === 'escolhe') {
        const p = O[c], falta = SEG - t, s = Math.max(1, Math.ceil(falta)); relogio(falta / SEG);
        if (s !== seg) { seg = s; num.textContent = s; if (!opt.calmo) num.animate([{ transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); if (p.me) som(s < 3 ? 740 : 620, s < 3 ? 740 : 620, .07, 'triangle', .12); r.classList.toggle('pressa', s < 3); }
        if (falta <= 0) fica(p, longe(P)); else if (!p.me && t >= bot) fica(p, doBot(P));
      } else if (fase === 'mostra') { if (t >= (O[c].me ? PAUSA_MINHA : PAUSA)) c + 1 < N ? proximo() : fim(); }
      else if (t >= .9) sai();
    };
    raf = requestAnimationFrame(passo);
  }
  return { mostra, esconde, tem: g => !!LOCAIS[g?.m.id] };
})();
