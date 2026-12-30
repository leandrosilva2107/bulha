const S=require('/root/w/jogo/sim.js');S.ZONAS.mercado=JSON.parse(require('fs').readFileSync('/root/w/jogo/zona-mercado.json'));
let pior=0,av=[],n=0;const g=S.createGame('mercado',S.newZona('mercado','obras'),{treino:true,skill:.3}),me=g.me;for(const q of g.ps)if(q!==me)q.ai=null;
for(let i=0;i<150;i++){me.hp=me.max;me.alive=true;me.stam=1;me.cd=0;const a=i*2.4,d=80+(i*37)%270,x=me.x,y=me.y;const D=null;S.step(g,1/60,{mx:0,my:0,bate:{a,d,k:.5}});const q=me.golpe;if(!q)continue;const X=q.x,Y=q.y;let f=null;for(let k=0;k<50;k++){S.step(g,1/60,{mx:Math.cos(i),my:Math.sin(i)});if(!f&&g.fendas.length)f=g.fendas.find(o=>o.by===me&&o.t<.05);if(k===24)av.push([d,Math.hypot(me.x-x,me.y-y)|0])}
if(f){n++;pior=Math.max(pior,Math.hypot(f.x+Math.cos(f.a)*f.d-X,f.y+Math.sin(f.a)*f.d-Y))}for(let k=0;k<40;k++)S.step(g,1/60,{mx:Math.cos(i),my:Math.sin(i)});g.ev.length=0}
console.log('golpes',n,'pior erro da bola',pior.toFixed(3),'avanço máx',Math.max(...av.map(v=>v[1])));
