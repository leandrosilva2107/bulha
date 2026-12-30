const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:686,height:395},hasTouch:true,isMobile:true});p.on('pageerror',e=>console.log('ERRO',e.message,e.stack?.split('\n').slice(1,3)));
await p.addInitScript(()=>{localStorage['bulha.v1']??=JSON.stringify({kind:'obras',viu1:1,viu2:1,viu3:1,viu4:1,modo:'mercado',med:{obras:20,lobo:5}})});await p.goto('http://localhost:8124/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-ir=perfil]').click());await p.waitForTimeout(500);await p.screenshot({path:'vazio.png'});await p.evaluate(()=>document.querySelector('[data-ir=casa]').click());
await p.tap('#jogar');await p.waitForFunction(()=>BULHA.g,null,{timeout:90000});await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
const r=await p.evaluate(()=>{const R=[],S=BULHA.save,anda=s=>{for(let i=0;i<s*10;i++)BULHA.tick(.1)},txt=()=>document.querySelector('#aviso').innerText.replace(/\n/g,' | '),m=(q,by)=>{const g=BULHA.g;q.by=by;q.byT=g.t;q.hp=0;kill(g,q,'')},L=n=>R.push([n,S.med.obras,JSON.stringify(S.jogos.obras)]);
anda(1.5);let g=BULHA.g;R.push('jogadores '+g.ps.length);
g.ps[1].revive=true;m(g.ps[1],g.me);R.push('kills com revive '+g.me.kills);m(g.ps[1],g.me);m(g.ps[2],g.me);anda(.1);L('2 kills, ainda vivo');
m(g.me,g.ps[3]);anda(.1);L('cai em 10 (-4+2): 18');R.push(txt());
g.ps[4].by=g.me;g.ps[4].byT=g.t;kill(g,g.ps[4],'');anda(.2);L('kill depois de cair: 19');
anda(4);g=BULHA.g;for(const q of g.ps.slice(1))m(q,q===g.ps[1]?null:g.me);anda(.2);L('ganha 10+10: 39');R.push(txt());
anda(5);g=BULHA.g;S.med.obras=3;m(g.me,g.ps[1]);anda(.1);L('ultimo com 3: 0');R.push(txt());
anda(4);g=BULHA.g;m(g.ps[1],g.ps[2]);document.querySelector('#repor').click();anda(.2);L('repor nao conta');
S.med.obras=30;g=BULHA.g;for(const q of g.ps.slice(1,4))m(q,g.ps[5]);anda(.1);document.querySelector('#pausa').click();R.push(document.querySelector('#ui').innerText);return R});r.forEach(x=>console.log(x));await p.screenshot({path:'pausa.png'});
console.log(await p.evaluate(()=>{document.querySelector('#sair').click();document.querySelector('[data-ir=perfil]').click();return [BULHA.save.med.obras,JSON.stringify(BULHA.save.jogos)]}));await p.waitForTimeout(400);await p.screenshot({path:'perfil.png'});
await p.reload();await p.waitForTimeout(800);console.log('apos recarregar',await p.evaluate(()=>[BULHA.save.med,BULHA.save.jogos.obras.j]));
await b.close()})()
