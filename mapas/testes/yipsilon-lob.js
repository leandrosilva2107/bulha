// node lob.js pasta kind saida t...   fotografa o ecrã inicial a sério
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,dir,kind,out,...ts]=process.argv;
const s=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(f.endsWith('three.min.js')?d+'\n;(()=>{const W=THREE.WebGLRenderer;THREE.WebGLRenderer=function(o){const r=new W(o),f=r.render;r.render=(...a)=>window.__mudo?0:f.apply(r,a);return r}})();':d)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+process.env.VW||800,height:+process.env.VH||370}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.addInitScript(k=>{localStorage['bulha.v1']=JSON.stringify({kind:k,viu1:1,viu2:1,viu3:1,viu4:1,modo:'mercado'});window.__r=window.requestAnimationFrame;window.requestAnimationFrame=f=>0;},kind);
await p.goto(`http://localhost:${s.address().port}/index.html`);await p.waitForSelector('#jogar');await p.waitForTimeout(700);let T=0,i=0;
for(const t of ts){await p.evaluate(([a,z])=>{let T=a;while(T<z-1e-6){const h=Math.min(1/60,z-T);T+=h;window.__mudo=T<z-1e-6;Palco.desenha(T,h)}},[T,+t]);T=+t;await p.screenshot({path:`${out}-${i++}.png`,timeout:90000})}
await b.close();s.close()});
