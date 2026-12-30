// Mostra o que o editor faria com um mapa feito fora. Uso: node verifica-externo.js texto.txt [mapa-de-partida.json]
const fs = require('fs'), path = require('path'), I = require('./pagina/importa.js'), le = f => fs.readFileSync(f, 'utf8');
const IND = Object.fromEntries(JSON.parse(le(path.join(__dirname, 'pagina/pecas/indice.json'))).map(q => [q.id, q]));
const ed = le(path.join(__dirname, 'pagina/editor.js')), T = n => Object.fromEntries([...ed.split(`const ${n} = {`)[1].split('\n};')[0].matchAll(/^ *'?([a-z]*)'?: \{ nome: '[^']*', cor: '([^']*)'/gm)].map(m => [m[1], m[2]]));
const r = I.le(le(process.argv[2])); if (r.erro) { console.log('ERRO:', r.erro); process.exit(1); }
const s = I.junta(IND, { chao: T('CHAOS'), muro: T('MUROS') }, process.argv[3] ? JSON.parse(le(process.argv[3])) : null, r.d); console.log(s.n); s.avisos.forEach(a => console.log('-', a));
