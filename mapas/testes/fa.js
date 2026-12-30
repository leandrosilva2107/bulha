// folha do salto dentro do jogo: node fa.js nome dir ang teclas quadros-por-foto
const {chromium}=require('playwright');const [,,nome,dir='jogo',ang='.3',tecla='',passo='2',zoom='1']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:700,height:350},deviceScaleFactor:3});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(()=>{localStorage['bulha.v1']=JSON.stringify({kind:'obras',viu1:1,viu2:1,viu3:1,viuMercado:1,modo:'treino'})});await p.goto('http://localhost:8125/'+dir+'/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(300);await p.click('#jogar');await p.waitForFunction(()=>window.BULHA&&BULHA.g,null,{timeout:40000});
await p.evaluate(([tecla])=>{window.requestAnimationFrame=()=>0;window.T=n=>{for(let i=0;i<n;i++)BULHA.tick(1/60)};document.querySelector('#aviso').style.display='none';const g=BULHA.g;for(const q of g.ps)if(q!==g.me){q.ai=null}T(20);if(tecla)dispatchEvent(new KeyboardEvent('keydown',{code:tecla}));T(20);const me=g.me;me.stam=1;me.cd=0},[tecla]);
await p.evaluate(a=>{const g=BULHA.g;window.X0=[g.me.x,g.me.y];martelo(g,g.me,a,260,.5)},+ang);const F=[],L=[];for(let i=0;i<24;i++){await p.evaluate(n=>T(n),+passo);L.push(await p.evaluate(()=>{const m=BULHA.g.me;return [(SALTO-m.salto).toFixed(2),Math.round(m.x-X0[0]),Math.round(m.y-X0[1])].join(' ')}));F.push((await p.screenshot({type:'jpeg',quality:90,clip:{x:285,y:112,width:130,height:107}})).toString('base64'))}
console.log(L.join(' | '));require('fs').writeFileSync('/root/w/'+nome+'.json',JSON.stringify(F));await b.close();
require('child_process').execFileSync('python3',['-c',`
import json,base64,io;from PIL import Image
F=json.load(open('/root/w/${nome}.json'));o=Image.new('RGB',(8*240,3*198))
for i,f in enumerate(F): o.paste(Image.open(io.BytesIO(base64.b64decode(f))).resize((240,198)),(i%8*240,i//8*198))
o.save('/root/w/${nome}.jpg')`])})()
