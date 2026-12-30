// mesma vista em duas versões: node lado.js nome dirA dirB i j k (nascimentos)
const {chromium}=require('playwright');const [,,nome,A,B,...S]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const um=async(dir,r)=>{const p=await b.newPage({viewport:{width:800,height:360},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERRO',dir,e.message));p.on('console',m=>m.type()==='error'&&console.log(dir,m.text().slice(0,300)));
await p.addInitScript(()=>{let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;localStorage['bulha.v1']=JSON.stringify({kind:'lobo',viu1:1,viu2:1,viu3:1,viu4:1,viuMercado:1,modo:'mercado'})});await p.goto('http://localhost:8125/'+dir+'/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(300);await p.click('#jogar');await p.waitForFunction(()=>window.BULHA&&BULHA.g,null,{timeout:40000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;document.querySelector('#aviso').style.display='none'});let i=0;for(const s of S){await p.evaluate(k=>{const g=BULHA.g,q=g.m.spawns[k];g.ps.forEach((p,i)=>{p.ai=null;p.x=q[0]+(i%5-2)*110;p.y=q[1]+((i/5|0)-1)*110;p.aim=1.2;if(i>7){p.x=60;p.y=60}});g.me.x=q[0];g.me.y=q[1];for(let i=0;i<4;i++)BULHA.tick(1/60)},+s);await p.screenshot({path:`/root/w/_${r}${i++}.jpg`,type:'jpeg',quality:92})}};
await Promise.all([um(A,'a'),um(B,'b')]);await b.close();require('child_process').execFileSync('python3',['-c',`
from PIL import Image
n=${S.length};o=Image.new('RGB',(1600,360*n))
for i in range(n):
  for j,r in enumerate('ab'): o.paste(Image.open('/root/w/_%s%d.jpg'%(r,i)).resize((800,360)),(800*j,360*i))
o.save('/root/w/${nome}.jpg',quality=92)`])})()
