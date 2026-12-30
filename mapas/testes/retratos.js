const RAIZ=require('path').resolve(__dirname,'../..')+'/';
const {chromium}=require('playwright'),fs=require('fs');const J=RAIZ+'jogo/';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
const S=['three.min','sim','doces','safe','itens','bots','draw','modelos','obras','lobo','lobis','arvore','sombra','figura','donny','muda','pseudo','vinhas','zona','golpes','mira','botoes','gosma','cena'];
await p.route('**/*',r=>{const f=new URL(r.request().url()).pathname.slice(1);if(f=='q.html')return r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><meta charset=utf-8><body>'+S.map(s=>`<script src="${s}.js"></script>`).join('')});fs.existsSync(J+f)?r.fulfill({path:J+f}):r.abort()});
await p.goto('http://localhost/q.html');
const o=await p.evaluate(()=>{const W=1000,H=1150,R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.setPixelRatio(1);R.setSize(W,H);const sc=new THREE.Scene();const s=luzes(sc,true);s.position.set(-150,330,250);Object.assign(s.shadow.camera,{left:-420,right:420,top:420,bottom:-300,near:20,far:1400});s.shadow.mapSize.set(2048,2048);
const ch=new THREE.Mesh(new THREE.PlaneGeometry(9000,5000),new THREE.ShadowMaterial({opacity:.3}));ch.rotation.x=-Math.PI/2;ch.receiveShadow=true;sc.add(ch);ZU.zona.value.set(-1e5,-1e5,1e5,1e5);
const C=[['obras','#f2b65a'],['lobo','#8fc7d8'],['arvore','#a9cf86'],['sombra','#c3b3e6']],F=[],P=[],info=[];
for(const [k,cor] of C){sc.background=new THREE.Color(cor);const b=criaBoneco(k,0,0,true);tamanhoDe(b);sc.add(b);for(let i=0;i<120;i++)animaBoneco(b,{a:Math.PI/2,retrato:true,lado:1,walk:0,mv:false,atk:0,hurt:0,dash:0,t:({obras:3.93,sombra:4.25}[k]||4.488)-(119-i)/60},1/60);if(b.fig)b.mat.clarao.value=0;
const cab=b.M.cab*b.M.esc;info.push([k,b.M.cab,b.M.esc]);const foto=(y,alt,dy)=>{const cam=new THREE.PerspectiveCamera(16,W/H,10,5000),D=alt/(2*Math.tan(8*Math.PI/180));cam.position.set(0,y+dy,D);cam.lookAt(0,y,0);R.render(sc,cam);return R.domElement.toDataURL('image/jpeg',.95)};
const Z={obras:[80,76],lobo:[88,80],arvore:[81,86],sombra:[107,60]}[k];F.push(foto(61,170,30));P.push(foto(Z[0],Z[1],6));sc.remove(b)}
return{F,P,info,n:C.map(c=>CFG.personagens[c[0]].nome)}});
console.log(JSON.stringify(o.info),o.n);
for(const [q,a] of [['corpo',o.F],['cara',o.P]]){await p.setViewportSize({width:2000,height:2300});await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:1000px 1000px}div{position:relative;height:1150px}b{position:absolute;left:0;right:0;bottom:28px;text-align:center;font:700 58px sans-serif;color:#231a33}img{display:block}</style>`+a.map((d,i)=>`<div><img src="${d}">${q=='corpo'?`<b>${o.n[i]}</b>`:''}</div>`).join(''));await p.screenshot({path:`/tmp/w/${q}.jpg`,type:'jpeg',quality:92})}
await b.close()})()
