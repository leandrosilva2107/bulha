// Tira as fotografias da sala a partir do jogo. node fotografa.js <pasta de saída> <grupo> [grupo...]
// Grupos: menus, entrada-obras (e -lobo, -arvore, -sombra), obras, lobo, arvore, sombra, zonas, partida, safe, aviso. Precisa do Playwright. BULHA_JOGO = pasta do jogo.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const J=process.env.BULHA_JOGO||path.join(__dirname,'../jogo'),[O,...G]=process.argv.slice(2);fs.mkdirSync(O,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(J,decodeURIComponent(new URL(q.url,'http://x').pathname));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(s=>srv.listen(0,s));const URL_=`http://localhost:${srv.address().port}/index.html`,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const abre=async(kind,modo)=>{const p=await b.newPage({viewport:{width:844,height:475},deviceScaleFactor:1.5,hasTouch:true,isMobile:true});p.on('pageerror',e=>console.log(kind,'ERRO',e.message));
  p.setDefaultTimeout(150000);await p.addInitScript(s=>{localStorage['bulha.v1']=JSON.stringify(s)},{kind,viu1:1,viu2:1,viu3:1,viu4:1,viuMercado:1,modo,nome:'Jorge',caricas:640,berlindes:25,med:{obras:120,lobo:520,arvore:60,sombra:30}});await p.goto(URL_);await p.waitForSelector('#jogar');await p.waitForTimeout(500);return p};
const foto=(p,n,clip)=>p.screenshot({path:`${O}/${n}.jpg`,type:'jpeg',quality:86,clip});
const PERTO={x:182,y:90,width:480,height:270}; // golpes vistos de perto
const partida=async(kind,modo='mercado')=>{const p=await abre(kind,modo);await p.evaluate(()=>{Entrada.tem=()=>false;Arranque.mostra=(a,b,o)=>o.onFim()});await p.tap('#jogar');await p.waitForFunction(()=>window.BULHA&&BULHA.g,null,{timeout:60000});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelector('#arranque')?.remove();document.querySelector('#entrada')?.remove();const g=BULHA.g;g.ps.forEach((q,i)=>{q.ai=null;if(q!==g.me){q.x=80;q.y=80+i*60}});window.fT=n=>{for(let i=0;i<n;i++)BULHA.tick(1/60)};window.fPoe=(x,y)=>{const m=g.me;m.x=x;m.y=y;m.alive=true;m.hp=m.max;const d=Cena.desenha;Cena.desenha=()=>0;for(let i=0;i<24;i++)BULHA.tick(.1);Cena.desenha=d;BULHA.tick(.1);document.querySelector('#aviso').classList.remove('on')};
    window.fPerto=(k,a,d)=>{const q=g.ps.filter(o=>o!==g.me)[k];q.x=g.me.x+Math.cos(a)*d;q.y=g.me.y+Math.sin(a)*d;q.hp=q.max;return q};const d=Cena.desenha;Cena.desenha=()=>0;for(let i=0;i<45;i++)BULHA.tick(.1);Cena.desenha=d});return p};
const A={
 async menus(){const p=await abre('obras','mercado');for(const t of ['gente','loja','perfil','cartao','novidades','opcoes']){await p.evaluate(t=>{const x=document.createElement('button');x.dataset.ir=t;document.querySelector('#ui').append(x);x.click()},t);await p.waitForTimeout(1500);await foto(p,'menu-'+t)}},
 async zonas(){const p=await partida('lobo');const S=await p.evaluate(()=>SALAS.mercado.l);for(const [n,x,y] of S){if(process.env.ZONA&&!n.includes(process.env.ZONA))continue;await p.evaluate(([x,y])=>{BULHA.g.t=5;fPoe(x,y+60);fPerto(0,-.6,190);fT(3)},[x,y]);await foto(p,'zona-'+n.split(' ').pop().normalize('NFD').replace(/[^a-z]/g,''))}},
 async partida(){const p=await partida('lobo');
  await p.evaluate(()=>{fPoe(2760,4470);const g=BULHA.g;g.me.doces=5;fPerto(0,-.4,210).doces=3;fPerto(1,2.6,240);fPerto(2,-2.2,230);const o=g.ps.filter(q=>q!==g.me);g.ev.push({k:'ko',x:0,y:0,v:o[7],by:o[5]});g.ev.push({k:'ko',x:0,y:0,v:o[8],by:g.me});for(let i=0;i<4;i++)BULHA.tick(.1)});await p.waitForTimeout(600);await foto(p,'partida-luta');
  await p.evaluate(()=>{const g=BULHA.g;g.t=0;const d=Cena.desenha;Cena.desenha=()=>0;for(let i=0;i<900;i++){g.me.hp=g.me.max;g.me.x=2925;g.me.y=4100;BULHA.tick(.1);if(g.me.hp<g.me.max*.9)break}Cena.desenha=d;BULHA.tick(.02)});await foto(p,'partida-safe');
  await foto(p,'partida-circulo')},
 async safe(){const p=await partida('obras');for(const [n,seg,k] of [['a',100,1.03],['b',160,.97],['c',270,1.05]]){await p.evaluate(([seg,k])=>{const g=BULHA.g,m=g.me,d=Cena.desenha;Cena.desenha=()=>0;while(g.t<seg){m.hp=m.max;m.x=2925;m.y=4100;g.ps.forEach(q=>{if(q!==m)q.hp=q.max});BULHA.tick(.1)}
    const s=g.safe,c=Math.atan2(4200-s.y,2925-s.x);m.x=s.x+Math.cos(c)*s.r*k;m.y=s.y+Math.sin(c)*s.r*k;for(let i=0;i<8;i++){m.hp=m.max*.8;BULHA.tick(.05)}Cena.desenha=d;BULHA.tick(.02)},[seg,k]);await foto(p,'safe-'+n)}},
 async aviso(){
  const q=await partida('arvore');await q.evaluate(()=>{fPoe(2760,4470);const g=BULHA.g;g.ev.push({k:'drop',d:{onde:'na peixaria'}});BULHA.tick(.02)});await q.waitForTimeout(1000);for(let i=0;i<5;i++){await foto(q,'aviso-'+i);await q.waitForTimeout(500)}},
};
for(const k of ['obras','lobo','arvore','sombra']){A['entrada-'+k]=async()=>{const p=await abre(k,'mercado');for(let i=0;i<9;i++){await p.waitForTimeout(700);await foto(p,`entrada-${k}-${i}`)}};A[k]=async()=>{const p=await partida(k);
  const cena=async(n,f,ts)=>{await p.evaluate(f=>{fPoe(2760,4470);const g=BULHA.g,me=g.me;me.stam=1;me.cd=0;me.charge=1;(0,eval)('('+f+')')(g,me);},f.toString());for(const [i,t] of ts.entries()){await p.evaluate(t=>fT(t),t);await foto(p,`${k}-${n}-${i}`,PERTO)}};
  await cena('ataque',(g,me)=>{fPerto(0,-.25,me.kind==='lobo'?85:me.kind==='sombra'?300:230);me.aim=-.25;fT(6);attack(g,me,-.25,me.kind==='sombra'?300:230,1)},[5,7,8,8,10,12]);
  await cena('super',(g,me)=>{fPerto(0,-.2,220);fPerto(1,.25,250);me.aim=-.2;fT(6);me.charge=1;superAtk(g,me,-.2,220)},[14,20,22,26,30,34,40,50]);
  if(k==='lobo'){await p.evaluate(()=>{const g=BULHA.g,o=fPerto(0,0,170);salta(g,g.me,0,170)});for(let i=0;i<5;i++){await p.evaluate(()=>fT(9));await foto(p,'lobo-salto-'+i,PERTO)}}
  if(k==='sombra')await cena('escudo',(g,me)=>{fPerto(0,-.2,90);me.aim=-.2;fT(4);escudada(g,me)},[4,6,8,10])}}
await Promise.all(G.map(async g=>{try{await A[g]()}catch(e){console.log(g,e.message.slice(0,400))}}));await b.close();srv.close()})()
