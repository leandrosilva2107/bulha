'use strict';
// Lê um mapa feito fora do editor (por exemplo, por outra IA) e junta-o a um mapa que já existe, sem mexer no que lá está.
// Também corre no node: ver ../verifica-externo.js.
const IMPORTA = ((C) => {
  const arr = x => Math.round(x * 100) / 100, PI = Math.PI, perto = (a, b) => a.p === b.p && Math.hypot(a.x - b.x, a.y - b.y) < .06;
  const num = x => typeof x === 'number' ? x : typeof x === 'string' && x.trim() ? Number(x.replace(',', '.')) : NaN, bom = x => Number.isFinite(x) && Math.abs(x) <= 300;
  function le(texto) { // devolve { d } ou { erro }
    let t = String(texto || '').replace(/[\u201c\u201d\u201e]/g, '"').replace(/[\u00a0\ufeff\u200b]/g, ' '); const i = t.search(/[{[]/);
    if (i < 0) return { erro: t.trim() ? 'Isto não tem nenhum mapa. Copia só o bloco de código que começa em { e acaba em }.' : 'Ainda não colaste nada.' };
    let n = 0, dentro = false, fim = -1; for (let k = i; k < t.length; k++) { const c = t[k]; if (dentro) { if (c === '\\') k++; else if (c === '"') dentro = false; } else if (c === '"') dentro = true; else if (c === '{' || c === '[') n++; else if ((c === '}' || c === ']') && !--n) { fim = k; break; } }
    if (fim < 0) return { erro: 'O texto está cortado: falta o fim. Pede-lhe para o enviar em partes mais pequenas.' };
    t = t.slice(i, fim + 1); let d; try { d = JSON.parse(t); } catch (e) { try { d = JSON.parse(t.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (a, s) => s || '').replace(/,(\s*[}\]])/g, '$1')); } catch (e2) { return { erro: 'O texto não está bem escrito e o editor não o consegue ler. (' + e2.message + ')' }; } }
    if (Array.isArray(d)) d = { pecas: d }; if (d.mapa && typeof d.mapa === 'object') d = d.mapa;
    if (![d.chaos, d.muros, d.pecas].some(Array.isArray)) return { erro: 'Falta a lista "pecas", "chaos" ou "muros".' };
    for (const k of ['chaos', 'muros', 'pecas']) { if (d[k] != null && !Array.isArray(d[k])) return { erro: `"${k}" tinha de ser uma lista.` }; d[k] ??= []; }
    return d.chaos.length + d.muros.length + d.pecas.length ? { d } : { erro: 'O mapa veio vazio.' };
  }
  const jaTem = (d, m) => m.pecas.length ? m.pecas.filter(o => d.pecas.some(q => q && q.p === o.p && Math.hypot(num(q.x) - o.x, num(q.y) - o.y) < .06)).length / m.pecas.length : 0;
  const inteiro = (d, m) => !!m && m.pecas.length > 5 && jaTem(d, m) >= .6; // trouxe o mapa todo e não só o que é novo
  function encosta(ind, mapa, o) { // portas e tabuletas agarram-se à parede mais perto
    let m = 1.3, r = null; for (const w of C.muros(mapa)) { const P = C.linhaMuro(w); C.fechado(w) && P.push(P[0]); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((o.x - a[0]) * dx + (o.y - a[1]) * dy) / (dx * dx + dy * dy || 1))), x = a[0] + dx * t, y = a[1] + dy * t, d = Math.hypot(o.x - x, o.y - y); if (d < m) { m = d; r = [x, y, Math.atan2(dy, dx)]; } } }
    if (!r) return false; o.x = arr(r[0]); o.y = arr(r[1]); let g = r[2]; while (g > PI / 2 + .01) g -= PI; while (g <= -PI / 2 + .01) g += PI; o.r = g; return true;
  }
  function noVao(mapa, o) { // porta posta na abertura entre as pontas de duas paredes
    const L = mapa.muros.filter(w => !w.fecha).flatMap(w => [w.pts[0], w.pts.at(-1)]); let m = 1, r = null; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const a = L[i], b = L[k], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1.5 || l > 6.5) continue; const d = Math.hypot(o.x - (a[0] + b[0]) / 2, o.y - (a[1] + b[1]) / 2); if (d < m) { m = d; r = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dy, dx)]; } }
    if (!r) return false; o.x = arr(r[0]); o.y = arr(r[1]); let g = r[2]; while (g > PI / 2 + .01) g -= PI; while (g <= -PI / 2 + .01) g += PI; o.r = Math.round(g * 1e4) / 1e4; return true;
  }
  const distLinha = (P, x, y) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }, volta = w => { const P = C.linhaMuro(w); return [...P, P[0]]; };
  const dentro = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  // tipos = { chao: { id: corDeOrigem }, muro: { id: corDeOrigem } }. Devolve { mapa, juntas, avisos }.
  function junta(ind, tipos, base, d) {
    const b = base || { chaos: [], muros: [], pecas: [] }, mapa = JSON.parse(JSON.stringify({ chaos: b.chaos, muros: b.muros, pecas: b.pecas })), avisos = [], n = { chaos: 0, muros: 0, pecas: 0, mexidas: 0, fora: 0 };
    const cor = (c, p) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : p, sitio = o => `${ind[o.p]?.nome || o.p} ("${o.p}", x ${arr(o.x)}, y ${arr(o.y)})`, fora = t => { n.fora++; avisos.push(t + ' Ficou de fora.'); };
    const pontos = (q, min) => { if (!q || !Array.isArray(q.pts)) return null; const P = q.pts.map(p => Array.isArray(p) ? [num(p[0]), num(p[1])] : [num(p?.x), num(p?.y)]); if (P.some(p => !bom(p[0]) || !bom(p[1]))) return null; const R = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > .01).map(p => [arr(p[0]), arr(p[1])]); if (R.length > 2 && Math.hypot(R[0][0] - R.at(-1)[0], R[0][1] - R.at(-1)[1]) < .01 && min > 2) R.pop(); return R.length < min ? null : R; };
    const tipo = (L, t, onde) => { if (t == null || t in L) return t || ''; avisos.push(`${onde}: não existe o tipo "${t}". Ficou com o normal.`); return ''; };
    const igual = (L, P) => L.some(q => JSON.stringify(q.pts) === JSON.stringify(P)), tapaAlguem = w => C.muroBate(ind, { ...mapa, pecas: mapa.pecas }, w);
    d.chaos.forEach((q, i) => { const P = pontos(q, 3), onde = `Chão ${i + 1}`; if (!P) return fora(`${onde}: os cantos ("pts") estão mal escritos.`); if (igual(mapa.chaos, P)) return; const t = tipo(tipos.chao, q.tipo, onde), o = { pts: P, cor: cor(q.cor, tipos.chao[t]), red: q.red === 0 || q.red === false ? 0 : 1, tipo: t };
      if (q.muro) { const mt = tipo(tipos.muro, q.mt, onde + ', parede à volta'); o.muro = cor(q.muro, tipos.muro[mt]); o.mt = mt; const k = tapaAlguem(o); if (k.length) { delete o.muro; delete o.mt; avisos.push(`${onde}: a parede à volta passava por cima de ${sitio(k[0])}. O chão ficou, sem parede.`); } } mapa.chaos.push(o); n.chaos++; });
    d.muros.forEach((q, i) => { const P = pontos(q, 2), onde = `Parede ${i + 1}`; if (!P) return fora(`${onde}: os pontos ("pts") estão mal escritos.`); if (igual(mapa.muros, P)) return; const t = tipo(tipos.muro, q.tipo, onde), o = { pts: P, cor: cor(q.cor, tipos.muro[t]), red: q.red === 0 || q.red === false ? 0 : 1, tipo: t }; if (q.fecha && P.length > 2) o.fecha = 1; o.i = i; mapa.muros.push(o); n.muros++; });
    const L = []; d.pecas.forEach((q, i) => {
      if (!q || typeof q !== 'object') return fora(`Peça ${i + 1}: está mal escrita.`); const f = ind[q.p], x = num(q.x), y = num(q.y); if (!f) return fora(`Peça ${i + 1}: não existe nenhuma peça "${q.p}".`); if (!bom(x) || !bom(y)) return fora(`Peça ${i + 1} (${f.nome}): falta o sítio (x e y).`);
      const o = { p: q.p, v: num(q.v ?? 0), x: arr(x), y: arr(y), r: 0, e: num(q.e ?? 1) }, g = num(q.graus), r = num(q.r); if (Number.isFinite(g)) o.r = Math.round(g * PI / 180 * 1e4) / 1e4; else if (Number.isFinite(r)) o.r = Math.round(r * 1e4) / 1e4;
      if (mapa.pecas.some(k => perto(k, o))) return; if (!Number.isInteger(o.v) || !f.v[o.v]) { avisos.push(`${sitio(o)}: não existe a variante ${q.v}. Ficou a 0.`); o.v = 0; }
      const min = ['boneco', 'parede'].includes(f.classe) ? .5 : Math.min(1, 1.25 / f.v[o.v].h), e = Number.isFinite(o.e) ? Math.max(min, Math.min(2.5, o.e)) : 1; if (Math.abs(e - o.e) > .005 || !Number.isFinite(o.e)) avisos.push(`${sitio(o)}: o tamanho ${q.e} não é permitido. Ficou a ${arr(e)}.`); o.e = Math.round(e * 100) / 100; L.push(o);
    });
    const c = o => C.cls(ind, o), agarra = o => c(o) === 'porta' || c(o) === 'parede'; let W;
    const obst = o => C.obstaculos(ind, { pecas: mapa.pecas, muros: [], chaos: [] }, o).concat(C.contraMuro(c(o)) ? W : []);
    // As portas entram primeiro, porque abrem as paredes. Só depois se vê que paredes tapam peças que já lá estavam.
    const poe = o => { const B = C.bate(ind, o, obst(o)); if (B.length) { const p = agarra(o) ? null : C.encaixa(ind, o, obst(o), 2.5), q = B[0].o, com = q.p ? sitio(q) : 'uma parede'; if (!p) return fora(`${sitio(o)}: não cabe, está em cima de ${com}.`); const a = sitio(o); o.x = arr(p[0]); o.y = arr(p[1]); n.mexidas++; avisos.push(`${a}: estava em cima de ${com}. Passou para x ${o.x}, y ${o.y}.`); } mapa.pecas.push(o); n.pecas++; };
    W = []; for (const o of L.filter(agarra)) { const a = sitio(o); if (!(c(o) === 'porta' && noVao(mapa, o)) && !encosta(ind, mapa, o)) { fora(`${a}: tem de estar encostada a uma parede e não há nenhuma perto.`); continue; } poe(o); }
    for (const w of mapa.muros.filter(w => w.i != null)) { const k = tapaAlguem(w).filter(o => !L.includes(o)); if (k.length) { mapa.muros.splice(mapa.muros.indexOf(w), 1); n.muros--; fora(`Parede ${w.i + 1}: passava por cima de ${sitio(k[0])}, que já lá estava.`); } delete w.i; }
    W = C.obstaculos(ind, mapa, { p: 'arbusto', x: 0, y: 0, r: 0 }).filter(q => !q.o.p);
    for (const o of L.filter(o => !agarra(o))) poe(o);
    const solo = mapa.chaos.map(q => C.filete(q.pts, q.red ? 1 : 0, true)), ar = mapa.pecas.slice(b.pecas.length).filter(o => !agarra(o) && !solo.some(P => dentro(P, o.x, o.y))); if (ar.length) avisos.push(`${ar.length === 1 ? 'Uma peça está' : ar.length + ' peças estão'} fora do chão: ${ar.slice(0, 4).map(sitio).join('; ')}${ar.length > 4 ? '…' : ''}.`);
    const portas = mapa.pecas.filter(o => c(o) === 'porta'), novos = mapa.chaos.slice(b.chaos.length).filter(q => q.muro), sitioChao = q => `Chão com o canto em x ${q.pts[0][0]}, y ${q.pts[0][1]}`;
    for (const q of novos) if (!portas.some(o => distLinha(volta(q), o.x, o.y) < .7)) avisos.push(`${sitioChao(q)}: tem parede à volta sem nenhuma porta. Não se entra nem se sai.`);
    for (const w of mapa.muros.slice(b.muros.length)) for (const q of mapa.chaos.filter(q => q.muro)) { const V = volta(q), A = w.pts[0], B = w.pts.at(-1); if ([0, .25, .5, .75, 1].every(t => distLinha(V, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t) < 1.3)) { avisos.push(`Parede de ${JSON.stringify(A)} a ${JSON.stringify(B)}: está colada à parede que o chão já tem à volta. Fica parede a dobrar.`); break; } }
    return { mapa, n, avisos };
  }
  return { le, junta, inteiro, jaTem };
})(typeof COLIDE !== 'undefined' ? COLIDE : require('./colide.js'));
if (typeof module !== 'undefined') module.exports = IMPORTA;
