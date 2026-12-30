// Diz que peças de um mapa se atravessam. Uso: node verifica.js mapa.json [--arruma]
// --arruma afasta-as para o sítio livre mais perto (até 2,5 unidades) e grava o ficheiro.
const fs = require('fs'), path = require('path'), C = require('./pagina/colide.js'), f = process.argv[2], m = JSON.parse(fs.readFileSync(f, 'utf8'));
const IND = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'pagina/pecas/indice.json'), 'utf8')).map(q => [q.id, q]));
for (const o of m.pecas) { if (!IND[o.p]) console.log('id desconhecido:', o.p); else if ((o.v || 0) >= IND[o.p].v.length) console.log('variante a mais:', o.p, o.v); o.r ??= 0; o.e ??= 1; }
const nome = o => o.p ? `${o.p} (${o.x}; ${o.y})` : 'parede';
if (process.argv.includes('--arruma')) { for (let k = 0; k < 4; k++) { let n = 0; for (const o of [...m.pecas].reverse()) { if (!C.contraMuro(C.cls(IND, o))) continue; const obs = C.obstaculos(IND, m, o); if (!C.bate(IND, o, obs).length) continue; const p = C.encaixa(IND, o, obs, 2.5); if (p) { const a = nome(o); o.x = Math.round(p[0] * 100) / 100; o.y = Math.round(p[1] * 100) / 100; n++; console.log('afastei', a, 'para', o.x, o.y); } } if (!n) break; } fs.writeFileSync(f, JSON.stringify(m)); }
let n = 0; m.pecas.forEach((o, i) => { for (const q of new Set(C.bate(IND, o, C.obstaculos(IND, m, o)).map(q => q.o))) if (!q.p || m.pecas.indexOf(q) > i) { n++; console.log('atravessa:', nome(o), 'com', nome(q)); } });
console.log(`${m.pecas.length} peças, ${n} cruzamentos`);
