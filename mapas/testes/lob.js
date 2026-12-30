const {chromium}=require('playwright');const [,,nome,tela='']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:760,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));p.on('console',m=>/error|ERROR/.test(m.text())&&console.log(m.text().slice(0,600)));
await p.addInitScript(()=>{localStorage['bulha.v1']=JSON.stringify({kind:'arvore',viu1:1,viu2:1,viu3:1,modo:'treino'});const R=window.requestAnimationFrame;window.requestAnimationFrame=f=>window.PARA?0:R(f)});await p.goto('http://localhost:8124/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(700);await p.evaluate(()=>{window.PARA=1});await p.waitForTimeout(100);
await p.screenshot({path:'/root/w/'+nome+'-ecra.jpg',type:'jpeg'});
const F=await p.evaluate(()=>{const o=[];const el=document.querySelector('.palco');Palco.monta(el,{quem:['arvore',0,null],casa:{topo:0,fundo:300}});Palco.monta(el,{quem:['sombra',0,null],casa:{topo:60,fundo:300}});let t=5;for(let i=0;i<=240;i++){Palco.desenha(t+=1/60,1/60);if(i%12==6)o.push(document.querySelector('canvas.cena').toDataURL('image/jpeg',.9).split(',')[1])}return o});
require('fs').writeFileSync('/root/w/'+nome+'.json',JSON.stringify(F));await b.close();
require('child_process').execFileSync('python3',['-c',`
import json,base64,io;from PIL import Image
F=json.load(open('/root/w/${nome}.json'));W=300;o=Image.new('RGB',(7*W,3*300))
for i,f in enumerate(F):
  m=Image.open(io.BytesIO(base64.b64decode(f)));w,h=m.size;m=m.crop((w//2-h//2,0,w//2+h//2,h)).resize((W,300));o.paste(m,(i%7*W,i//7*300))
o.save('/root/w/${nome}.jpg')`])})()
