const S=require('/root/w/jogo/sim.js'),fs=require('fs');const Z=S.ZONAS.mercado=JSON.parse(fs.readFileSync('/root/w/jogo/zona-mercado.json'));const m=S.makeMap('mercado'),cs=m.cs,W=m.gw,H=m.gh,G=m.grid;
const comp=new Uint8Array(W*H),q=[(Z.spawns[4][1]/cs|0)*W+(Z.spawns[4][0]/cs|0)];comp[q[0]]=1;while(q.length){const k=q.pop();for(const o of[1,-1,W,-W])if(!G[k+o]&&!comp[k+o]){comp[k+o]=1;q.push(k+o)}}
const R=Math.ceil(70/cs),C=[];for(let j=R;j<H-R;j++)for(let i=R;i<W-R;i++){let ok=comp[j*W+i];for(let a=-R;ok&&a<=R;a++)for(let b=-R;b<=R;b++)if(!comp[(j+b)*W+i+a]){ok=0;break}if(ok&&(i+j)%2==0)C.push([(i+.5)*cs|0,(j+.5)*cs|0])}
const ST=[[0,0]];let yRua=1e9;const T=JSON.stringify(Z.transito).slice(0,300);console.log(W,H,cs,C.length,T);
const vis=(a,b)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1]),n=d/(cs*.5)|0;for(let t=1;t<n;t++){const x=a[0]+(b[0]-a[0])*t/n,y=a[1]+(b[1]-a[1])*t/n;if(G[(y/cs|0)*W+(x/cs|0)])return false}return true};
const mede=(n,L)=>{let s=0,min=1e9,av=0,pv=0;L.forEach((a,i)=>{let d=1e9,v=0;L.forEach((b,j)=>{if(i!=j){const h=Math.hypot(a[0]-b[0],a[1]-b[1]);d=Math.min(d,h);if(Math.abs(a[0]-b[0])<560&&Math.abs(a[1]-b[1])<380)v++}});min=Math.min(min,d);av+=d/L.length;if(v)pv++});console.log(n,L.length,'mais perto',min|0,'média ao vizinho',av|0,'veem outro no ecrã ao nascer',pv,JSON.stringify(L))};
mede('agora',Z.spawns);
const longe=(P,n,ini,peso=()=>1)=>{let L=ini||[P[0]];while(L.length<n){let b,m=-1;for(const c of P){let d=1e9;for(const s of L)d=Math.min(d,Math.hypot(c[0]-s[0],(c[1]-s[1])));d*=peso(c);if(d>m){m=d;b=c}}L.push(b)}
for(let k=0;k<400;k++){const i=k%n,o=L.filter((_,j)=>j!=i);let b=L[i],m=Math.min(...o.map(s=>Math.hypot(b[0]-s[0],b[1]-s[1])));for(const c of P){let d=1e9;for(const s of o)d=Math.min(d,Math.hypot(c[0]-s[0],c[1]-s[1]));if(d>m+1){m=d;b=c}}L[i]=b}return L};
const rua=c=>c[1]>Number(process.argv[2]||1e9);const D=C.filter(c=>!rua(c));
// espalhados
const A=longe(D.filter((_,i)=>i%3==0),20,[D[0]]);mede('espalhados',A);
// à volta: só junto à fronteira do mapa
const borda=(c)=>{const a=Math.atan2((c[1]-3500)/1.17,c[0]-3000);return a};const anel=[];for(let k=0;k<120;k++){const t=k/120*6.283-3.14;const L=C.filter(c=>Math.abs(borda(c)-t)<.03);if(L.length)anel.push(...L.filter(c=>!(c[0]>1500&&c[0]<4650&&c[1]>1750&&c[1]<4950)).sort((a,b)=>Math.hypot(b[0]-3000,(b[1]-3500)/1.17)-Math.hypot(a[0]-3000,(a[1]-3500)/1.17)).slice(0,1))}
const B=longe(anel,20,[anel[0]]);mede('roda',B);
// dez pares: um par por zona
const Q=longe(D.filter((_,i)=>i%3==0),10,[D[0]]);const PR=[];for(const a of Q){let b,m=1e9;for(const c of C){const h=Math.abs(Math.hypot(c[0]-a[0],c[1]-a[1])-420)+(vis(a,c)?300:0);if(h<m){m=h;b=c}}PR.push(a,b)}mede('pares',PR);
fs.writeFileSync('nasce.json',JSON.stringify({agora:Z.spawns,A,B,PR}));
