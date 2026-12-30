{
const $ = s => document.querySelector(s), cv = $('#tela'), X = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'bulha.v1', save = Object.assign({ trofeus: 0, melhor: 0, torneios: 0, finais: 0, vitorias: 0, kind: 'ze', mudo: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
if (!CFG.personagens[save.kind]) save.kind = 'ze';
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
let W, Hh, dpr, Z = 1, g = null, T = null, paused = false, endT = 0, cam = { x: 0, y: 0 }, floor, parts = [], nums = [], shake = 0, count = 0, now = 0, watching = null, perk = null, phase = 1, pts = 0;
function size() { const b = cv.parentElement.getBoundingClientRect(); W = b.width || 360; Hh = b.height || 640; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = Hh * dpr; Z = Math.max(.5, Math.min(1.25, Math.sqrt(W * Hh) / 880)); }
new ResizeObserver(size).observe(cv.parentElement); size();
const patente = t => CFG.patentes.filter(p => t >= p[0]).pop()[1], sig = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';

/* ---------- som, feito na hora ---------- */
let ac, noise; const wake = () => { try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } };
function tone(f0, f1, d, type = 'square', v = .08, w = 0) { if (!ac || save.mudo || ac.state !== 'running') return; const t = ac.currentTime + w, o = ac.createOscillator(), G = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); G.gain.setValueAtTime(v, t); G.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(G).connect(ac.destination); o.start(t); o.stop(t + d); }
function hiss(d, f, v = .15) { if (!ac || save.mudo || ac.state !== 'running') return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const t = ac.currentTime, s = ac.createBufferSource(), q = ac.createBiquadFilter(), G = ac.createGain(); s.buffer = noise; q.type = 'bandpass'; q.frequency.value = f; G.gain.setValueAtTime(v, t); G.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(G).connect(ac.destination); s.start(t); s.stop(t + d); }

/* ---------- ecrãs ---------- */
const ui = $('#ui'), hud = $('#hud');
function show(html, cls) { ui.className = cls; ui.innerHTML = html; ui.hidden = false; ui.scrollTop = 0; hud.hidden = true; for (const c of ui.querySelectorAll('canvas[data-k]')) portrait(c); }
function portrait(c, q) { const s = c.clientWidth || 60, k = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d'); c.width = s * k; c.height = (c.clientHeight || s) * k; const z = Math.min(c.width / 84, c.height / 122); x.setTransform(z, 0, 0, z, c.width / 2, c.height - 8 * z); x.clearRect(-60, -140, 120, 160); drawChar(x, c.dataset.k, +c.dataset.t || 0, q || { a: .9, walk: 0, moving: false, atk: 0, hurt: 0, dash: 0, t: 0 }); }
// montra viva: o escolhido corre, olha em volta e ataca; os outros respiram
function montra(t) { for (const c of ui.querySelectorAll('.figura')) { const on = c.parentElement.getAttribute('aria-pressed') === 'true', k = t % 4.2, run = on && k < 2.4; portrait(c, { a: on ? (k < 1.2 ? .5 : k < 2.4 ? 2.6 : .9) : .9 + Math.sin(t) * .5, walk: t * 9, moving: run, atk: on && k > 2.7 && k < 3.8 ? .22 - (k - 2.7) % .36 : 0, hurt: 0, dash: 0, t: t + c.dataset.k.length }); } }
const face = (p, cl = 'cara') => `<canvas class="${cl}" data-k="${p.kind}" data-t="${p.tint || 0}" aria-hidden="true"></canvas>`;
function menu() {
  g = null; T = null; watching = null; const ks = CFG.personagens, k = save.kind, c = ks[k], st = [['Vida', c.vida / 300], ['Dano', (k === 'faisca' ? 27 : c.dano) / c.cad / 50], ['Alcance', c.alcance / 500], ['Velocidade', (c.vel - 120) / 128]];
  const nx = CFG.patentes.find(p => p[0] > save.trofeus);
  show(`<header><div class="taca"><b>${save.trofeus}</b> troféus<span>${patente(save.trofeus)}${nx ? `, faltam ${nx[0] - save.trofeus} para ${nx[1]}` : ''}</span></div><button id="som" class="leve" aria-pressed="${!save.mudo}">${save.mudo ? 'Som desligado' : 'Som ligado'}</button></header>
  <h1>Bulha!<small>50 entram na loja. Um sai campeão.</small></h1>
  <div class="montra">${Object.keys(ks).map(q => `<button data-p="${q}" aria-pressed="${q === k}" aria-label="Escolher ${ks[q].nome}">${face({ kind: q }, 'figura')}<span>${ks[q].nome}</span></button>`).join('')}</div>
  <section class="ficha"><h2>${c.nome}<em>${c.papel}</em></h2><div class="barras">${st.map(([n, v]) => `<div><span>${n}</span><i><u style="width:${Math.round(Math.max(.12, Math.min(1, v)) * 100)}%"></u></i></div>`).join('')}</div>
  <dl><dt>Ataque</dt><dd>${c.ataque}</dd><dt>Super</dt><dd>${c.super}</dd><dt>Ponto fraco</dt><dd>${c.fraco}</dd></dl></section>
  <button id="jogar" class="grande">Entrar no torneio</button>
  <details><summary>Como se joga</summary><p>Arrasta o polegar esquerdo para andar. O botão grande ataca o mais próximo, ou arrasta-o para apontar. O botão do super acende quando dás dano suficiente. No computador: WASD, rato para apontar e atacar, espaço para o super.</p><p>Bate nos carrinhos para os atirar aos outros. Parte os caixotes marcados com uma estrela: a sandes cura, a bebida acelera e a caixa de cartão esconde-te. Cuidado com o chão molhado.</p></details>`, 'menu');
}
ui.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; wake(); tone(520, 780, .08, 'triangle');
  if (b.dataset.p) { save.kind = b.dataset.p; keep(); const s = ui.scrollTop; menu(); ui.scrollTop = s; ui.querySelector('.montra [aria-pressed=true]').focus({ preventScroll: true }); }
  else if (b.id === 'som') { save.mudo = !save.mudo; keep(); menu(); }
  else if (b.id === 'jogar') { T = newTournament(save.kind); save.torneios++; keep(); start(1); }
  else if (b.dataset.v) { perk = b.dataset.v; start(2); }
  else if (b.id === 'menu') menu();
  else if (b.id === 'seguir') resume(); else if (b.id === 'sair') { paused = false; if (g && !g.over) { if (!g.me.place) { g.me.by = null; kill(g, g.me, 'sair'); } results(); } }
});
function start(ph) {
  phase = ph; const skill = Math.min(.85, .3 + save.trofeus / 700 + (ph === 2 ? .1 : 0));
  g = createGame(ph === 1 ? 'super' : 'armazem', ph === 1 ? T.arenas[T.mine] : finalists(T, perk), { skill });
  if (ph === 2) save.finais++; keep();
  floor = document.createElement('canvas'); floor.width = g.m.w; floor.height = g.m.h; drawFloor(floor.getContext('2d'), g.m);
  for (const s of g.m.solids) { s.img = document.createElement('canvas'); s.img.width = (s.w + 30) * 1.5; s.img.height = (s.h + 130) * 1.5; const c = s.img.getContext('2d'); c.scale(1.5, 1.5); c.translate(8 - s.x, 104 - s.y); drawSolid(c, s); }
  parts = []; nums = []; endT = 0; count = 3.2; pts = 0; cam.x = g.me.x; cam.y = g.me.y; paused = false; watching = null; joy = atkP = supP = null; keys.clear(); mouse.down = false; inp.super = false; ui.hidden = true; hud.hidden = false; last.v = '';
  $('#feed').textContent = ''; say(ph === 1 ? `Fase 1, arena ${T.mine + 1}` : 'Final no armazém', ph === 1 ? 'Os 4 últimos de pé passam à final' : 'Restam os 20 melhores. O top 10 ganha extra', 3.2);
}
let sayT = 0; function say(a, b = '', t = 2.4) { $('#aviso').innerHTML = `<b></b><span></span>`; $('#aviso b').textContent = a; $('#aviso span').textContent = b; $('#aviso').classList.add('on'); sayT = t; }
function feed(t, me) { const d = document.createElement('div'); d.textContent = t; if (me) d.className = 'eu'; const f = $('#feed'); f.append(d); while (f.children.length > 3) f.firstChild.remove(); setTimeout(() => d.remove(), 4200); }
function results() {
  const order = finalOrder(g), me = g.me, base = g.cfg.trofeus[me.place - 1] || 0, tot = base + g.bounty, was = save.trofeus; save.trofeus = Math.max(0, was + tot); save.melhor = Math.max(save.melhor, save.trofeus);
  const up = patente(save.trofeus) !== patente(was) && tot > 0, conta = `<p class="conta"><b>${sig(tot)}</b> troféus${g.bounty ? ` (${sig(base)} pelo lugar, ${sig(g.bounty)} por derrubar o líder)` : ''}. Tens ${save.trofeus}.${up ? ` Subiste a ${patente(save.trofeus)}!` : ''}</p>`;
  if (phase === 1) {
    T.ranks[T.mine] = order; const ok = me.place <= CFG.fase1.passam; keep(); g = null;
    const opts = shuffle(Object.keys(CFG.vantagens)).slice(0, me.place === 1 ? 3 : 2);
    show(`<h1>${me.place}.º lugar<small>${ok ? 'Estás na final.' : `Ficaste pela fase 1. Passavam os ${CFG.fase1.passam} primeiros.`}</small></h1>${conta}
    ${ok ? `<section class="ficha"><h2>Leva uma vantagem para a final</h2><div class="vant">${opts.map(o => `<button data-v="${o}"><b>${CFG.vantagens[o].nome}</b><span>${CFG.vantagens[o].txt}</span></button>`).join('')}</div>${me.place === 1 ? '<p>Por teres ganho a arena, tens três por onde escolher.</p>' : '<p>Quem ganha a arena escolhe entre três.</p>'}</section>` : '<button id="jogar" class="grande">Novo torneio</button><button id="menu" class="leve">Trocar de personagem</button>'}
    <section class="arenas"><h2>Os 20 finalistas</h2>${T.ranks.map((r, i) => `<div><h3>Arena ${i + 1}</h3>${r.slice(0, 4).map(p => `<p class="${p.me ? 'eu' : ''}">${face(p)}<span>${p.name}</span></p>`).join('')}</div>`).join('')}</section>`, ok ? 'bom' : 'mau');
  } else {
    if (me.place === 1) save.vitorias++; keep(); g = null;
    show(`<h1>${me.place === 1 ? 'Campeão da loja' : me.place + '.º lugar'}<small>${me.place === 1 ? 'Começaram 50 e ficaste tu.' : me.place <= 10 ? 'Top 10 da final.' : 'O top 10 ganhava troféus extra.'}</small></h1>${conta}
    <button id="jogar" class="grande">Novo torneio</button><button id="menu" class="leve">Trocar de personagem</button>
    <section class="tabela"><h2>Classificação da final</h2><ol>${order.map((p, i) => `<li class="${p.me ? 'eu' : ''}">${face(p)}<span>${p.name}</span><small>${p.kills} KO</small><b>${i < 10 ? sig(CFG.final.trofeus[i]) : ''}</b></li>`).join('')}</ol></section>`, me.place <= 10 ? 'bom' : 'mau');
  }
  tone(tot > 0 ? 440 : 300, tot > 0 ? 880 : 140, .4, 'triangle', .12); if (tot > 0) tone(660, 1320, .5, 'triangle', .1, .15);
}
function pause() { if (!g || paused || !ui.hidden) return; paused = true; show(`<h1>Pausa</h1><button id="seguir" class="grande">Continuar</button><button id="sair" class="leve">Desistir da partida</button>`, 'mau curto'); }
function resume() { paused = false; ui.hidden = true; hud.hidden = false; }
document.addEventListener('visibilitychange', () => document.hidden && pause()); $('#pausa').onclick = pause;

/* ---------- controlos ---------- */
const inp = { mx: 0, my: 0, fire: false, aim: null, super: false }, keys = new Set(), mouse = { x: 0, y: 0, down: false, on: false }; let joy = null, atkP = null, supP = null;
const btn = () => { const r = Math.min(54, Math.max(44, W * .125)), b = Math.max(18, Hh * .035); return { a: { x: W - r - 26, y: Hh - r - b - 6, r }, s: { x: W - r * 2 - 62, y: Hh - r * 2 - b - 26, r: r * .72 } }; };
const at = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
cv.addEventListener('pointerdown', e => {
  wake(); const p = at(e), b = btn(); try { cv.setPointerCapture(e.pointerId); } catch { }
  if (e.pointerType === 'mouse') { mouse.on = true; Object.assign(mouse, p); if (e.button === 2) inp.super = true; else mouse.down = true; return; }
  mouse.on = false; p.id = e.pointerId; p.dx = p.dy = 0;
  if (Math.hypot(p.x - b.s.x, p.y - b.s.y) < b.s.r + 12) supP = p; else if (Math.hypot(p.x - b.a.x, p.y - b.a.y) < b.a.r + 26 || (p.x > W * .55 && !atkP)) atkP = p; else joy = p;
});
addEventListener('pointermove', e => { const p = at(e); if (e.pointerType === 'mouse') { Object.assign(mouse, p); return; } for (const q of [joy, atkP, supP]) if (q && q.id === e.pointerId) { q.dx = p.x - q.x; q.dy = p.y - q.y; if (q === joy) { const d = Math.hypot(q.dx, q.dy); if (d > 62) { q.x += q.dx * (1 - 62 / d); q.y += q.dy * (1 - 62 / d); q.dx *= 62 / d; q.dy *= 62 / d; } } } });
const up = (e, cancel) => {
  if (e.pointerType === 'mouse') { mouse.down = false; return; }
  if (joy?.id === e.pointerId) joy = null; if (atkP?.id === e.pointerId) atkP = null;
  if (supP?.id === e.pointerId) { if (!cancel && g && count <= 0) { const d = Math.hypot(supP.dx, supP.dy); inp.super = true; inp.superAim = d > 16 ? Math.atan2(supP.dy, supP.dx) : null; inp.superDist = Math.min(1, d / 85) * 500; } supP = null; }
};
addEventListener('pointerup', e => up(e)); addEventListener('pointercancel', e => up(e, true)); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!g || !ui.hidden) return; keys.add(e.code); if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Escape') pause(); if (e.code === 'Space' && !e.repeat) inp.super = true; });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); mouse.down = false; });
function readInput() {
  const k = (...c) => c.some(q => keys.has(q)) ? 1 : 0; inp.mx = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); inp.my = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp');
  if (joy) { const d = Math.hypot(joy.dx, joy.dy); if (d > 8) { const m = Math.min(1, d / 42) / d; inp.mx = joy.dx * m; inp.my = joy.dy * m; } }
  const wa = () => Math.atan2(mouse.y - (g.me.y - 30 - cam.y) * Z - Hh / 2, mouse.x - (g.me.x - cam.x) * Z - W / 2);
  inp.fire = !!atkP || mouse.down || !!k('KeyJ', 'KeyF'); inp.aim = atkP ? (Math.hypot(atkP.dx, atkP.dy) > 16 ? Math.atan2(atkP.dy, atkP.dx) : null) : mouse.down ? wa() : null;
  if (inp.super && mouse.on) { inp.superAim = wa(); inp.superDist = Math.hypot(mouse.x - W / 2 - (g.me.x - cam.x) * Z, mouse.y - Hh / 2 - (g.me.y - cam.y) * Z) / Z; } else if (inp.super && keys.has('Space')) inp.superAim = null;
}

/* ---------- acontecimentos ---------- */
const onScr = o => Math.abs(o.x - cam.x) < W / Z / 2 + 80 && Math.abs(o.y - cam.y) < Hh / Z / 2 + 100;
function burst(x, y, n, cols, sp = 240, up = 0) { if (parts.length > 260) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = sp * (.3 + Math.random() * .7); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, t: .35 + Math.random() * .35, r: 4 + Math.random() * 6, c: cols[i % cols.length] }); } }
function events() {
  for (const e of g.ev) {
    const mine = e.v === g.me || e.by === g.me, s = onScr(e.p || e);
    if (e.k === 'hit' && s) { if (mine && e.n) { const o = nums.find(n => n.v === e.v && n.t > .55); if (o) { o.n += e.n; o.t = .75; } else nums.push({ x: e.x, y: e.y - 95, n: e.n, t: .75, v: e.v, me: e.v === g.me }); } burst(e.x, e.y - 35, 4, ['#fff', '#ffd21f']); if (mine) { tone(e.v === g.me ? 170 : 330, 90, .09, 'square', .07); if (e.v === g.me) shake = Math.max(shake, .15); } }
    else if (e.k === 'atk' && s) { const v = e.p === g.me ? 1 : .35; if (e.p.kind === 'ze') tone(150, 60, .12, 'triangle', .2 * v); else if (e.p.kind === 'faisca') hiss(.09, 3200, .16 * v); else tone(700, 260, .09, 'triangle', .1 * v); }
    else if (e.k === 'super' && s) { tone(260, 1100, .28, 'sawtooth', e.p === g.me ? .09 : .04); burst(e.p.x, e.p.y - 40, 14, ['#ffd21f', '#ff3d7f', '#fff'], 340); }
    else if (e.k === 'crate' && s) hiss(.07, 900, .12); else if (e.k === 'break' && s) { burst(e.x, e.y - 10, 12, ['#ffc25e', '#c97722', '#f0a03c'], 280); hiss(.18, 600, .25); }
    else if (e.k === 'puff' && s) burst(e.x, e.y - 24, 4, ['#fff', '#ddd'], 130); else if (e.k === 'boom' && s) { burst(e.x, e.y, 7, ['#ff4b3e', '#fff', '#c9c6d6'], 260); hiss(.12, 420, .2); shake = Math.max(shake, .08); }
    else if (e.k === 'clang' && s) { tone(900, 420, .16, 'square', .06); hiss(.1, 2400, .12); burst(e.x, e.y - 20, 8, ['#fff', '#c9c6d6', '#ffd21f']); }
    else if (e.k === 'unbox' && s) burst(e.x, e.y - 25, 10, ['#d99a57', '#efb878'], 260); else if (e.k === 'heal' && s) burst(e.x, e.y - 40, 14, ['#6ed04f', '#dcffd2'], 200, 90);
    else if (e.k === 'item') { if (e.p === g.me) { tone(520, 1040, .14, 'triangle', .12); say({ sandes: 'Sandes', bebida: 'Bebida energética', cartao: 'Caixa de cartão' }[e.it], { sandes: 'Recuperaste vida', bebida: 'Mais rápido a andar e a atacar', cartao: 'Ninguém te vê ao longe até atacares' }[e.it], 1.8); } if (s) burst(e.x, e.y - 30, 8, ['#fff', '#6ed04f', '#23d3ee'], 180, 60); }
    else if (e.k === 'bounty') { say('Derrubaste o líder', `+${CFG.bonusLider} troféus`); tone(660, 1320, .3, 'triangle', .14); }
    else if (e.k === 'zona') { say(phase === 1 ? 'A loja está a fechar' : 'O frio está a avançar', phase === 1 ? 'Apagam-se as luzes: foge para a zona clara' : 'A câmara frigorífica rebentou: foge do gelo', 2.6); tone(880, 660, .25, 'sine', .12); tone(660, 520, .35, 'sine', .12, .28); }
    else if (e.k === 'lider' && e.v) feed(e.v === g.me ? 'És o líder: todos te veem no mapa' : `${e.v.name} é o líder`, e.v === g.me);
    else if (e.k === 'ko') {
      if (s) { burst(e.x, e.y - 40, 22, [PAL[e.v.kind][e.v.tint][0], '#fff', '#ffd21f'], 380); hiss(.25, 500, .25); } feed(e.by ? (e.by === g.me ? `Puseste ${e.v.name} KO` : e.v === g.me ? `${e.by.name} pôs-te KO` : `${e.by.name} pôs ${e.v.name} KO`) : e.v === g.me ? (e.src === 'empilhador' ? 'Foste contra o empilhador' : 'Ficaste fora da zona') : e.src === 'empilhador' ? `${e.v.name} foi contra o empilhador` : `${e.v.name} ficou fora da zona`, mine);
      if (e.v === g.me) { endT = 1.7; watching = e.by; shake = .4; say(`${e.v.place}.º lugar`, e.by ? `${e.by.name} apanhou-te` : ''); tone(400, 70, .6, 'sawtooth', .1); }
      else { if (e.by === g.me) tone(500, 1000, .18, 'square', .07); if (phase === 1 && g.alive === 4 && g.me.alive) { say('Apurado para a final', 'Mais troféus se ficares até ao fim'); tone(523, 1046, .4, 'triangle', .14); } if (phase === 2 && g.alive === 10 && g.me.alive) say('Estás no top 10', 'A partir daqui há troféus extra'); }
    } else if (e.k === 'fim' && e.v === g.me) { endT = 2.2; say('Último de pé', phase === 1 ? 'A arena é tua' : 'Ganhaste o torneio'); burst(g.me.x, g.me.y - 50, 50, ['#ffd21f', '#ff3d7f', '#23d3ee', '#fff'], 520); }
  } g.ev.length = 0;
}

/* ---------- desenhar ---------- */
const txt = (s, x, y, f, px, w = 4) => { X.font = `900 ${px}px Barlow, sans-serif`; X.textAlign = 'center'; X.lineJoin = 'round'; if (w) { X.lineWidth = w; X.strokeStyle = INK; X.strokeText(s, x, y); } X.fillStyle = f; X.fillText(s, x, y); };
function render(dt) {
  const m = g.m, me = g.me, f = me.alive ? me : (watching?.alive ? watching : me), k = 1 - Math.exp(-9 * dt), hw = W / Z / 2, hh = Hh / Z / 2;
  const lim = (v, h, L, ext = 120) => h * 2 > L + 120 + ext ? (L + ext - 120) / 2 : Math.max(h - 120, Math.min(L - h + ext, v)); cam.x += (lim(f.x, hw, m.w) - cam.x) * k; cam.y += (lim(f.y - 10, hh, m.h, mouse.on ? 120 : hh * .62) - cam.y) * k; if (shake > 0) shake -= dt; const q = calm ? 0 : Math.max(0, shake) * 26;
  X.setTransform(dpr, 0, 0, dpr, 0, 0); X.fillStyle = phase === 1 ? '#c23028' : '#3a3350'; X.fillRect(0, 0, W, Hh); X.save(); X.translate(W / 2, Hh / 2); X.scale(Z, Z); X.translate(-cam.x + (Math.random() - .5) * q, -cam.y + (Math.random() - .5) * q);
  X.drawImage(floor, 0, 0); X.lineWidth = 12; X.strokeStyle = INK; X.strokeRect(-6, -6, m.w + 12, m.h + 12); C = X;
  for (const s of g.soap) { X.globalAlpha = Math.min(1, s.life); E(s.x, s.y, s.r, s.r * .8, '#ffe1f1', 0); E(s.x - 8, s.y - 6, 8, 7, '#fff', 0); E(s.x + 10, s.y + 5, 6, 5, '#fff', 0); } X.globalAlpha = 1;
  for (const r of g.rain) { X.setLineDash([14, 10]); E(r.x, r.y, r.r, r.r, r.by === me ? 'rgba(255,210,31,.25)' : 'rgba(255,61,46,.28)', 4); X.setLineDash([]); }
  // mira
  if (me.alive && !paused) {
    X.save(); X.translate(me.x, me.y - 4); const aimA = atkP && inp.aim != null ? inp.aim : null, sp = supP && me.charge >= 1 && Math.hypot(supP.dx, supP.dy) > 16;
    if (sp) { const a = Math.atan2(supP.dy, supP.dx), d = Math.min(1, Math.hypot(supP.dx, supP.dy) / 85) * 500; if (me.kind === 'odete') E(Math.cos(a) * Math.max(60, d), Math.sin(a) * Math.max(60, d), 145, 145, 'rgba(255,210,31,.4)', 3); else { X.rotate(a); R(10, -26, me.kind === 'ze' ? 500 : 260, 52, 20, 'rgba(255,210,31,.4)', 0); } }
    else if (aimA != null) { X.rotate(aimA); X.fillStyle = 'rgba(255,255,255,.4)'; X.beginPath(); if (me.kind === 'odete') X.roundRect(14, -11, me.c.alcance, 22, 11); else { X.moveTo(0, 0); const w = me.kind === 'ze' ? .95 : .26; X.arc(0, 0, me.c.alcance + 12, -w, w); X.closePath(); } X.fill(); }
    X.restore(); E(me.x, me.y + 2, me.r + 11, me.r * .62 + 5, 'rgba(255,255,255,.35)', 0); X.beginPath(); X.ellipse(me.x, me.y + 2, me.r + 11, me.r * .62 + 5, 0, 0, 7); X.lineWidth = 5; X.strokeStyle = '#ffd21f'; X.stroke();
  }
  const L = []; for (const s of m.solids) if (s.x < cam.x + hw + 20 && s.x + s.w > cam.x - hw - 20 && s.y < cam.y + hh + 110 && s.y + s.h > cam.y - hh) L.push([s.y + s.h, () => X.drawImage(s.img, s.x - 8, s.y - 104, s.img.width / 1.5, s.img.height / 1.5)]);
  for (const c of g.crates) if (onScr(c)) L.push([c.y + 15, () => drawCrate(X, c)]); for (const c of g.carts) if (onScr(c)) L.push([c.y, () => drawCart(X, c)]); for (const i of g.items) if (onScr(i)) L.push([i.y, () => drawItem(X, i, now)]); for (const t of g.trucks) if (Math.abs(t.x - cam.x) < hw + 120) L.push([t.y + 26, () => drawTruck(X, t)]);
  for (const p of g.ps) if (p.alive && onScr(p)) L.push([p.y, () => person(p)]);
  for (const s of g.shots) if (onScr(s)) L.push([s.y + 10, () => { C = X; E(s.x, s.y + 4, 10, 5, 'rgba(30,10,50,.25)', 0); X.save(); X.translate(s.x, s.y - 28); X.rotate(s.rot); if (s.k === 'lata') { R(-10, -13, 20, 26, 4, '#e4443a', 3); R(-10, -5, 20, 10, 0, '#fff', 2); } else { R(-11, -8, 22, 16, 2, s.by === me ? '#fff27a' : '#ffb9d2', 3); X.fillStyle = '#ff3d2e'; X.fillRect(-7, -4, 9, 7); } X.restore(); }]);
  L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  C = X; for (const r of g.rain) for (const d of r.drops) if (d.t > 0) { E(d.x, d.y, 22, 14, 'rgba(30,10,50,.35)', 0); X.save(); X.translate(d.x, d.y - d.t * 1300); X.rotate(d.t * 9); R(-12, -16, 24, 32, 4, '#27b8d9', 3.5); R(-12, -6, 24, 12, 0, '#fff', 2.5); X.restore(); }
  for (const p of g.ps) if (p.kind === 'ze' && p.atk > .02 && p.alive && onScr(p)) { X.save(); X.translate(p.x, p.y - 16); X.rotate(p.aim); X.beginPath(); X.arc(0, 0, p.c.alcance - p.atk * 180, -.9, .9); X.lineWidth = 20 * p.atk / .22 + 4; X.strokeStyle = 'rgba(201,241,255,.9)'; X.stroke(); X.restore(); }
  for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy = p.vy * .94 + 260 * dt; if (p.t > 0) E(p.x, p.y, p.r * Math.min(1, p.t * 3.5), p.r * Math.min(1, p.t * 3.5), p.c, 2); } parts = parts.filter(p => p.t > 0);
  // zona: loja às escuras ou gelo
  const z = g.zone; X.fillStyle = phase === 1 ? 'rgba(24,10,54,.74)' : 'rgba(190,240,255,.72)'; X.beginPath(); X.rect(-900, -900, m.w + 1800, m.h + 1800); X.rect(z.x0, z.y0, Math.max(0, z.x1 - z.x0), Math.max(0, z.y1 - z.y0)); X.fill('evenodd');
  if (z.x0 > 1 || g.closing) { X.lineWidth = 9; X.strokeStyle = phase === 1 ? '#ff3d2e' : '#fff'; X.strokeRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); }
  if (g.next && g.stage < 5) { X.setLineDash([26, 18]); X.lineWidth = 5; X.strokeStyle = 'rgba(255,255,255,.95)'; X.strokeRect(g.next.x0, g.next.y0, g.next.x1 - g.next.x0, g.next.y1 - g.next.y0); X.setLineDash([]); }
  for (const p of g.ps) if (p.alive && onScr(p) && !(p.box > 0 && p !== me && Math.hypot(p.x - me.x, p.y - me.y) > 85)) bars(p);
  for (const n of nums) { n.t -= dt; n.y -= 45 * dt; txt(n.n, n.x, n.y, n.me ? '#ff6a5c' : '#fff', 26, 6); } nums = nums.filter(n => n.t > 0); X.restore();
  if (me.alive && me.out > 0) { X.lineWidth = 16; X.strokeStyle = 'rgba(255,61,46,.75)'; X.strokeRect(0, 0, W, Hh); }
  if (count > 0) txt(Math.ceil(count - .2) || 'Bulha!', W / 2, Hh * .62, '#ffd21f', 84, 14); else if (me.alive) controls();
}
function person(p) {
  X.save(); X.translate(p.x, p.y); const mv = p.moved > 30;
  if (p.box > 0) { if (p === g.me) X.globalAlpha = .85; drawBox(X, now, mv); } else {
    if (p.boost > 0 || p.sprint > 0) { X.globalAlpha = .3; X.save(); X.translate(-p.vx * .05, -p.vy * .05); drawChar(X, p.kind, p.tint, { a: p.aim, walk: p.walk, moving: mv, atk: 0, hurt: 0, dash: p.dash, t: now }); X.restore(); X.globalAlpha = 1; }
    drawChar(X, p.kind, p.tint, { a: p.aim, walk: p.walk, moving: mv, atk: p.atk, hurt: p.hurt, dash: p.dash, t: now + p.i });
  } X.restore();
}
function bars(p) {
  const y = p.y - (p.box > 0 ? 78 : 122), me = p === g.me, w = 64; C = X; R(p.x - w / 2, y, w, 12, 5, '#5b3a66', 3.5); const f = Math.max(0, p.hp / p.max); if (f > .02) { X.fillStyle = me ? '#23d3a0' : '#ff4b3e'; X.beginPath(); X.roundRect(p.x - w / 2 + 1.5, y + 1.5, (w - 3) * f, 9, 4); X.fill(); }
  if (p.charge >= 1) E(p.x + w / 2 + 9, y + 6, 6, 6, '#ffd21f', 3); txt(p.name, p.x, y - 6, me ? '#ffe36b' : '#fff', 17, 4);
  if (p === g.leader) { X.save(); X.translate(p.x, y - 32); P('M-17 8L-20 -10L-9 -2L0 -15L9 -2L20 -10L17 8Z', '#ffd21f', 3.5); X.restore(); }
}
function controls() {
  if (mouse.on) return; const b = btn(), me = g.me; C = X;
  const j = joy || { x: Math.max(80, W * .2), y: Hh - 105, dx: 0, dy: 0 }; X.globalAlpha = joy ? .9 : .5; E(j.x, j.y, 56, 56, 'rgba(43,18,51,.45)', 0); E(j.x + j.dx * .8, j.y + j.dy * .8, 25, 25, '#fff', 4); X.globalAlpha = 1;
  const a = atkP && inp.aim != null ? [Math.cos(inp.aim) * 12, Math.sin(inp.aim) * 12] : [0, 0]; E(b.a.x, b.a.y, b.a.r, b.a.r, atkP ? '#ff7a6b' : '#ff4b3e', 5); if (me.cd > 0) { X.beginPath(); X.moveTo(b.a.x, b.a.y); X.arc(b.a.x, b.a.y, b.a.r - 2, -1.57, -1.57 + 6.283 * Math.min(1, me.cd / me.c.cad)); X.fillStyle = 'rgba(43,18,51,.4)'; X.fill(); }
  X.save(); X.translate(b.a.x + a[0], b.a.y + a[1]); X.scale(b.a.r / 44, b.a.r / 44); if (me.kind === 'ze') { R(-18, -13, 32, 28, 9, SKIN.ze); for (const i of [-10, -2, 6]) { X.beginPath(); X.moveTo(i, -12); X.lineTo(i, 0); O(3); } R(-20, 0, 18, 11, 5, SKIN.ze, 3); } else if (me.kind === 'faisca') for (const r of [-.4, 0, .4]) { X.save(); X.rotate(r); R(-9, -24, 18, 26, 3, '#fff27a', 3); X.restore(); } else { R(-13, -18, 26, 34, 5, '#fff', 4); R(-13, -7, 26, 13, 0, '#27b8d9', 3); } X.restore();
  const rdy = me.charge >= 1; E(b.s.x, b.s.y, b.s.r, b.s.r, 'rgba(43,18,51,.7)', 4); if (!rdy && me.charge > 0) { X.beginPath(); X.moveTo(b.s.x, b.s.y); X.arc(b.s.x, b.s.y, b.s.r - 3, -1.57, -1.57 + 6.283 * me.charge); X.fillStyle = 'rgba(255,210,31,.55)'; X.fill(); }
  if (rdy) E(b.s.x, b.s.y, b.s.r + (calm ? 0 : Math.sin(now * 7) * 2.5), b.s.r + (calm ? 0 : Math.sin(now * 7) * 2.5), '#ffd21f', 5); X.save(); X.translate(b.s.x, b.s.y); X.globalAlpha = rdy ? 1 : .6; P('M0 -19L5 -7L18 -7L8 2L12 15L0 8L-12 15L-8 2L-18 -7L-5 -7Z', '#fff', 3.5); X.restore();
}
const mc = $('#mapa'), M = mc.getContext('2d'), last = { v: '' }; let mt = 0;
function hudUp(dt) {
  if (sayT > 0 && (sayT -= dt) <= 0) $('#aviso').classList.remove('on'); if ((mt -= dt) > 0) return; mt = .12; const s = g.stage >= 5 ? '' : (g.closing ? 'A fechar' : 'Fecha em ' + Math.max(0, Math.ceil(g.zt)) + ' s'), v = `Restam <b>${g.alive}</b><span>${s}</span><span>${g.me.kills} KO</span>`; if (v !== last.v) $('#estado').innerHTML = last.v = v;
  const m = g.m, k = 176 / m.w; if (mc.height !== Math.round(m.h * k)) { mc.width = 176; mc.height = Math.round(m.h * k); } M.setTransform(k, 0, 0, k, 0, 0); M.fillStyle = phase === 1 ? '#bdeadf' : '#938bb5'; M.fillRect(0, 0, m.w, m.h); M.fillStyle = phase === 1 ? '#e4443a' : '#ff8a1f'; for (const o of m.solids) M.fillRect(o.x, o.y, o.w, o.h);
  const z = g.zone; M.fillStyle = phase === 1 ? 'rgba(24,10,54,.7)' : 'rgba(225,250,255,.8)'; M.beginPath(); M.rect(0, 0, m.w, m.h); M.rect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); M.fill('evenodd'); if (g.stage < 5) { M.lineWidth = 18; M.strokeStyle = '#fff'; M.strokeRect(g.next.x0, g.next.y0, g.next.x1 - g.next.x0, g.next.y1 - g.next.y0); }
  const dot = (p, c, r) => { M.beginPath(); M.arc(p.x, p.y, r, 0, 7); M.fillStyle = c; M.fill(); M.lineWidth = 16; M.strokeStyle = INK; M.stroke(); }; if (g.leader && g.leader !== g.me) dot(g.leader, '#ff3d7f', 58); if (g.me.alive) dot(g.me, '#ffd21f', 58);
}
let prev = performance.now(), acc = 0;
function frame(t) {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t; requestAnimationFrame(frame); if (!g && !calm && ui.classList.contains('menu')) montra(t / 1000); if (!g || paused) return; tick(dt);
}
function tick(dt) {
  now += dt; if (count > 0) { const c = Math.ceil(count); count -= dt; if (Math.ceil(count) !== c) tone(count > 0 ? 440 : 880, count > 0 ? 440 : 880, .12, 'square', .06); }
  else { readInput(); acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; if (!g.over) step(g, 1 / 60, inp); } }
  events(); render(dt); hudUp(dt); if (endT > 0 && (endT -= dt) <= 0) results();
}
menu(); document.fonts?.ready.then(() => { if (!g) menu(); }); requestAnimationFrame(frame);
window.BULHA = { montra, get g() { return g; }, set g(v) { g = v; }, get T() { return T; }, start, tick, results, save, inp, menu, set perk(v) { perk = v; } };
}
