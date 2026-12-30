const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:760,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(()=>{localStorage['bulha.v1']=JSON.stringify({kind:'sombra',viu1:1,viu2:1,viu3:1,modo:'treino'});const R=window.requestAnimationFrame;window.requestAnimationFrame=f=>window.PARA?0:R(f)});await p.goto('http://localhost:8124/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(900);const s=n=>p.screenshot({path:'/root/w/'+n+'.jpg',type:'jpeg'});await s('e1');
await p.evaluate(()=>document.querySelector('[data-ir=gente]').click());await p.waitForTimeout(1500);await p.waitForTimeout(100);const pp=n=>p.evaluate(n=>{let t=9;for(let i=0;i<n;i++)Palco.desenha(t+=1/20,1/20)},n);await pp(120);await s('e2');await p.evaluate(()=>document.querySelector('.volta,[data-ir=casa],[data-ir=inicio],header button')?.click());await p.waitForTimeout(500);await pp(120);await s('e3');await b.close();
require('child_process').execFileSync('python3',['-c',`
from PIL import Image
o=Image.new('RGB',(760,1080))
for i in range(3): o.paste(Image.open('/root/w/e%d.jpg'%(i+1)),(0,360*i))
o.save('/root/w/e.jpg')`])})()
