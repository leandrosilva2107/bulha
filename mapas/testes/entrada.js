// Escolha do local de entrada: fotos, ordem, tempo, ocupados, nascer. node entrada.js <largura> <altura>
const {chromium}=require('playwright'),[w,h]=process.argv.slice(2).map(Number);(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:Math.min(w,h)<500,deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERRO',e.message,e.stack?.split('\n')[1]));p.on('requestfailed',r=>/localhost/.test(r.url())&&console.log('FALHOU',r.url()));
await p.addInitScript(()=>{localStorage['bulha.v1']??=JSON.stringify({kind:'lobo',viu1:1,viu2:1,viu3:1,viu4:1,modo:'mercado',nome:'Jorge',med:{lobo:700}})});await p.goto('http://localhost:8124/index.html');
const abre=async()=>{await p.waitForSelector('#jogar');await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('#jogar').click());await p.waitForSelector('#arranque',{timeout:30000});await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#arranque').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})));await p.waitForSelector('#entrada')};
const foto=n=>p.screenshot({path:`/tmp/w/e${w}-${n}.png`}),minha=()=>p.waitForSelector('#entrada.minha',{timeout:40000});
await abre();const R=[];await p.waitForFunction(()=>document.querySelectorAll('.en-lista .ok').length>=1,null,{timeout:30000});await p.waitForTimeout(450);await foto('bot');
await minha();await p.waitForTimeout(500);await foto('tua');
R.push(['alvos que se tapam',await p.evaluate(()=>{const L=[...document.querySelectorAll('.en-p')].map(e=>[e.offsetLeft,e.offsetTop,e.offsetWidth]);let m=1e9;for(const a of L)for(const c of L)if(a!==c)m=Math.min(m,Math.hypot(a[0]-c[0],a[1]-c[1]));return{menorDistancia:m,alvo:L[0][2]}})]);
// ocupado não dá; livre dá
const oc=await p.$('.en-p.cheio');if(oc){await oc.tap({force:true});R.push(['ocupado recusado',await p.evaluate(()=>!!document.querySelector('#entrada.minha'))])}
const alvo=await p.evaluate(()=>{const e=[...document.querySelectorAll('.en-p:not(.cheio)')][3];e.id='alvo';return e.textContent});await p.tap('#alvo');await p.waitForTimeout(150);R.push(['escolhi',alvo,await p.evaluate(()=>document.querySelector('.en-p.eu')?.textContent)]);await foto('escolhi');
await p.waitForSelector('#entrada.todos',{timeout:40000});await p.waitForTimeout(300);await foto('todos');R.push(['parado ate ao fim',await p.evaluate(()=>BULHA.g.t)]);
const ond=await p.evaluate(()=>[...document.querySelectorAll('.en-lista li')].map(e=>+e.querySelector('u').textContent));
await p.waitForSelector('#entrada',{state:'detached',timeout:20000});await p.waitForTimeout(500);await foto('jogo');
R.push(['nasceram',await p.evaluate(()=>{const g=BULHA.g,S=g.ps.map(p=>p.casa.join());return{unicos:new Set(S).size,todosEmPontos:S.every(s=>g.m.spawns.some(q=>q.join()===s)),eu:g.me.casa,pos:[g.me.x,g.me.y].map(Math.round),anda:g.t}})]);
// segunda: deixar passar o tempo
await p.evaluate(()=>BULHA.menu());await abre();const med=await p.evaluate(()=>BULHA.g.ps.map(q=>q.med).sort((a,b)=>a-b));await minha();const t0=Date.now();await p.waitForSelector('.en-p.eu',{timeout:20000});R.push(['tempo esgotado ms',Date.now()-t0]);
await p.waitForSelector('#entrada.todos',{timeout:40000});R.push(['posicao na ordem',await p.evaluate(()=>document.querySelector('.en-lista .eu u')?.textContent),'esperada',med.indexOf(700)+1]);
await p.waitForSelector('#entrada',{state:'detached',timeout:20000});await p.evaluate(()=>document.querySelector('#repor').click());await p.waitForSelector('#arranque');R.push(['repor recomeça',true]);
console.log(w,JSON.stringify(R));await b.close()})()
