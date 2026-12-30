const RAIZ=require('path').resolve(__dirname,'..')+'/';
// Mapa da escolha do local de entrada: fotografia do jogo com a câmara inclinada. Com testes/srv.py a correr: node mapa-entrada.js [destino.jpg]
// Escreve jogo/mapa-entrada.jpg e mostra H (chão do jogo -> fração da imagem), que se cola em LOCAIS, em jogo/entrada.js
const DEST=process.argv[2]||RAIZ+'jogo/mapa-entrada.jpg',LARG=2000,ALT=1240;
const ALVO=[3060,3590],INCL=34,FOV=18,DIST=17700; // para onde olha, graus a partir da vertical, abertura e distância
const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.route('**/cena.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(RAIZ+'jogo/cena.js','utf8').replace('return { info:','return { dbg: () => ({ R, sc, sol, bon, feras }), info:')}));
await p.addInitScript(()=>{localStorage['bulha.v1']=JSON.stringify({kind:'obras',viu1:1,viu2:1,viu3:1,viu4:1,viuMercado:1,modo:'mercado'})});
await p.goto('http://localhost:8124/index.html');await p.waitForSelector('#jogar');await p.waitForTimeout(400);await p.click('#jogar');await p.waitForFunction(()=>window.BULHA&&BULHA.g,null,{timeout:60000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const g=BULHA.g;for(const q of g.ps)if(q!==g.me)q.ai=null;for(let i=0;i<3;i++)BULHA.tick(.05);for(const q of g.m.transito){q.x=-3000;q.v=0;q.vel=0}BULHA.tick(.001);const {sc,bon,feras}=Cena.dbg();const u=ZONAS.mercado.u;for(const o of sc.children){if(o.isLight||o===Cena.dbg().sol.target)continue;const z=o.isGroup&&Math.abs(o.scale.x-u)<.01;o.visible=z;if(z)o.traverse(q=>{if(q.renderOrder===-900||q.renderOrder===-899)q.visible=false})}/* só o edifício: máquinas, carrinhos e pessoas mudam em cada partida */});
const d=await p.evaluate(([w,h,[X,Y],incl,fov,D])=>{const {R,sc,sol}=Cena.dbg(),T=THREE,a=incl*Math.PI/180;
const c=new T.PerspectiveCamera(fov,w/h,500,60000);c.position.set(X,D*Math.cos(a),Y+D*Math.sin(a));c.up.set(0,0,-1);c.lookAt(X,0,Y);c.updateMatrixWorld();c.updateProjectionMatrix();sc.fog=null;
const dir=sol.position.clone().sub(sol.target.position).normalize(),e=4600;sol.target.position.set(X,0,Y);sol.position.copy(sol.target.position).addScaledVector(dir,e*2+1500);Object.assign(sol.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:50,far:e*4+3000});sol.shadow.camera.updateProjectionMatrix();if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}sol.shadow.mapSize.set(4096,4096);sol.target.updateMatrixWorld();sol.updateMatrixWorld();
sc.background=new T.Color('#8d7a86');R.setPixelRatio(1);R.setSize(w*2,h*2,false);R.render(sc,c);const k=document.createElement('canvas');k.width=w;k.height=h;const q=k.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(R.domElement,0,0,w,h);const f=q.getImageData(4,4,1,1).data;q.fillStyle=`rgb(${f[0]},${f[1]},${f[2]})`;q.fillRect(w*.17,0,w*.05,h*.05);/* peça solta na origem do mapa */
const M=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).elements,L=i=>[M[i],M[8+i],M[12+i]],px=L(0),py=L(1),pw=L(3),s=1/pw[2];
const H=[...px.map((v,i)=>(v+pw[i])/2*s),...py.map((v,i)=>(pw[i]-v)/2*s),...pw.map(v=>v*s)].map(v=>+v.toPrecision(7));
return [k.toDataURL('image/jpeg',.84),H]},[LARG,ALT,ALVO,INCL,FOV,DIST]);fs.writeFileSync(DEST,Buffer.from(d[0].split(',')[1],'base64'));console.log('H',JSON.stringify(d[1]));
await b.close()})()
