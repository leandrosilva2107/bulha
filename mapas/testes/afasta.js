const RAIZ=require('path').resolve(__dirname,'../..')+'/';
const fs=require('fs'),C=require(RAIZ+'mapas/editor/pagina/colide.js'),IND=Object.fromEntries(JSON.parse(fs.readFileSync(RAIZ+'mapas/editor/pagina/pecas/indice.json')).map(q=>[q.id,q]));
for(const f of process.argv.slice(2)){const M=JSON.parse(fs.readFileSync(f));const bad=p=>[...C.bate(IND,p,C.obstaculos(IND,M,p))];let n=0;
for(const p of M.pecas)if(['arbusto','planta'].includes(p.p)&&bad(p).length){const x=p.x,y=p.y;let ok=0;for(let d=.05;d<1.2&&!ok;d+=.05)for(let a=0;a<16;a++){p.x=+(x+Math.cos(a*Math.PI/8)*d).toFixed(3);p.y=+(y+Math.sin(a*Math.PI/8)*d).toFixed(3);if(!bad(p).length){ok=1;break}}console.log(f.split('/').pop(),p.p,x,y,'->',p.x,p.y,ok);n++}
if(n)fs.writeFileSync(f,JSON.stringify(M))}
