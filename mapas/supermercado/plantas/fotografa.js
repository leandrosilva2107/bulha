const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1600,height:1000}});p.on('pageerror',e=>console.log('ERRO',e.message));
const m=JSON.parse(fs.readFileSync(__dirname+'/'+(process.argv[3]||'talho.json')));m.m=5;
await p.addInitScript(m=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return JSON.stringify({mapas:{[m.id]:m},atual:m.id})}},m);
await p.goto('http://localhost:8123/index.html');await p.waitForTimeout(4000);
await p.addStyleTag({content:'body *:not(canvas#cv){visibility:hidden!important}canvas#cv{visibility:visible!important}'});
const V=JSON.parse(process.argv[2]);for(const [n,c] of V){await p.evaluate(c=>{Object.assign(editorTeste.cam,c);editorTeste.pede()},c);await p.waitForTimeout(1500);await p.screenshot({path:__dirname+'/'+n+'.jpg',type:'jpeg',quality:92,clip:{x:0,y:0,width:1600,height:764}})}
console.log(await p.evaluate(()=>[editorTeste.cruza(),editorTeste.info().triangles]));await b.close()})()
