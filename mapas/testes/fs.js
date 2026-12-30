// super dentro do jogo: node fs.js nome dir personagem ang dist passo inimigo(0/1) n
const {chromium}=require('playwright');const [,,nome,dir='jogo',kind='obras',ang='.3',dist='300',passo='4',ini='0',N='18']=process.argv,tecla='';(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:700,height:350},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(KK=>{localStorage['bulha.v1']=JSON.stringify({kind:KK,viu1:1,viu2:1,viu3:1,viuMercado:1,modo:'treino'})},kind);await p.goto('http://localhost:8125/'+dir+'/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(300);await p.click('#jogar');await p.waitForFunction(()=>window.BULHA&&BULHA.g,null,{timeout:40000});
await p.evaluate(([tecla])=>{window.requestAnimationFrame=()=>0;window.T=n=>{for(let i=0;i<n;i++)BULHA.tick(1/60)};document.querySelector('#aviso').style.display='none';const g=BULHA.g;for(const q of g.ps)if(q!==g.me){q.ai=null}T(20);if(tecla)dispatchEvent(new KeyboardEvent('keydown',{code:tecla}));T(20);const me=g.me;me.stam=1;me.cd=0},[tecla]);
await p.evaluate(([a,d,ini])=>{const g=BULHA.g,me=g.me;let j=0;for(const q of g.ps)if(q!==me){q.x=60;q.y=60+j++*50}if(ini){const q=g.ps.find(o=>o!==me);q.x=me.x+Math.cos(a)*d;q.y=me.y+Math.sin(a)*d}me.aim=a;T(15);me.charge=1;superAtk(g,me,a,d)},[+ang,+dist,+ini]);const F=[],L=[];for(let i=0;i<+N;i++){await p.evaluate(n=>T(n),+passo);F.push((await p.screenshot({type:'jpeg',quality:90,clip:{x:+(process.env.X||290),y:+(process.env.Y||80),width:+(process.env.W||270),height:+(process.env.W||270)*.7407}})).toString('base64'))}
require('fs').writeFileSync('/root/w/'+nome+'.json',JSON.stringify(F));await b.close();
require('child_process').execFileSync('python3',['-c',`
import json,base64,io;from PIL import Image
F=json.load(open('/root/w/${nome}.json'));o=Image.new('RGB',(6*320,-(-len(F)//6)*237))
for i,f in enumerate(F): o.paste(Image.open(io.BytesIO(base64.b64decode(f))).resize((320,237)),(i%6*320,i//6*237))
o.save('/root/w/${nome}.jpg')`])})()
