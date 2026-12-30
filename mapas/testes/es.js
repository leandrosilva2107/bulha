const RAIZ=require('path').resolve(__dirname,'../..')+'/';
const S=require(RAIZ+'jogo/sim.js'),fs=require('fs');const Z=process.argv[2];S.ZONAS[Z]=JSON.parse(fs.readFileSync(RAIZ+`jogo/zona-${Z}.json`));
const nomes=k=>S.ZONAS[Z].pecas[k].f.split('-0')[0];let falhas=0;const ve=(c,t)=>{if(!c){falhas++;console.log('FALHA',t)}};
for(const kind of ['obras','lobo','arvore']){const g=S.createGame(Z,S.newZona(Z,kind),{treino:true,skill:.3}),m=g.m,me=g.me,en=g.ps[1];me.manha=null;const vazio={mx:0,my:0};
 for(const p of g.ps)if(p!==me){p.ai=null;p.kindAi=1}
 const passo=(n,i=vazio)=>{for(let k=0;k<n;k++){en.preso=1;for(const p of g.ps)if(p!==me&&p!==en){p.preso=1;p.x=60;p.y=60;p.vx=p.vy=0}S.step(g,1/60,i)}};
 for(const q of m.saltos){ // aproxima-se por um lado livre
  const nome=nomes(q.i);for(const w of m.saltos)w.partido=w!==q&&Math.hypot(w.x-q.x,w.y-q.y)<110?1e9:0;let ok=0;for(let a=0;a<16&&!ok;a++){const C=Math.cos(a*.3927),D=Math.sin(a*.3927),R=(q.b[2]-q.b[0])/2+me.r+16,x=q.x+C*R,y=q.y+D*R;if(m.polis.some(w=>S.noPoli(w.P,x,y)<me.r+1)||m.polis.some(w=>S.noPoli(w.P,q.x+C*140,q.y+D*140)<14)&&a<16||x<40||y<40||x>m.w-40||y>m.h-40)continue;ok=1;
   en.x=q.x+C*330;en.y=q.y+D*330;Object.assign(me,{x,y,hp:me.max,alive:true,esc:-1,jaSaiu:0,dentro:-1,pulinho:null,cd:0,stam:1});let t=0;while(!(me.dentro>=0)&&t<120){passo(1,{mx:-C,my:-D});t++}ve(me.dentro===q.k,kind+nome+' entra '+t);passo(2,{mx:-C,my:-D});ve(me.esc===q.k,'esc');passo(60);ve(!S.visible(g,{...en,x:q.x+400,y:q.y,esc:-1},me),'escondido');
   const x0=me.x;passo(20,{mx:C,my:D});ve(me.saida,'marca');ve(me.x===x0,'parado');const sd=me.saida;passo(1);let u=0;while(me.pulinho&&u<60){passo(1);u++}ve(me.dentro===-1&&Math.hypot(me.x-sd.x,me.y-sd.y)<8,'sai '+u);ve(!m.polis.some(w=>S.noPoli(w.P,me.x,me.y)<me.r-2),'livre');ve(!q.partido,'inteiro');
   // volta a entrar e leva tiros
   passo(40);Object.assign(me,{x,y});t=0;while(!(me.dentro>=0)&&t<120){passo(1,{mx:-C,my:-D});t++}passo(10);const hp=me.hp;q.levou&&console.log('levou antes',q.levou);const tiro=()=>{g.shots.push({k:'bola',x:q.x+C*140,y:q.y+D*140,vx:-C*700,vy:-D*700,life:.4,r:10,dmg:20,by:en,rot:0});passo(16)};
   for(let n=1;n<=q.golpes;n++){tiro();ve(me.hp<hp,'dano '+n);ve(q.rijo?!q.partido:!!q.partido===(n===q.golpes),'parte '+n+' '+q.partido)}passo(30);ve(me.dentro===-1,nome+' atirado '+(q.x|0)+' me '+[me.x|0,me.y|0]);if(m.polis.some(w=>S.noPoli(w.P,me.x,me.y)<me.r-2))console.log('SOBRE',nome,q.x|0,q.y|0,'me',me.x|0,me.y|0,m.polis.filter(w=>S.noPoli(w.P,me.x,me.y)<me.r-2).map(w=>[w.i>=0?nomes(w.i):'muro',S.noPoli(w.P,me.x,me.y)|0,w.e&&w.e.partido]));ve(!m.polis.some(w=>S.noPoli(w.P,me.x,me.y)<me.r-2),'livre2');
   if(q.rijo){console.log(nome,'ok rijo');continue}
   // partido: o cesto deixa passar, o vaso não
   const pt=[q.x+C*(R+10),q.y+D*(R+10)];Object.assign(me,{x:pt[0],y:pt[1],vx:0,vy:0});passo(40,{mx:-C,my:-D});const d=Math.hypot(me.x-q.x,me.y-q.y);ve(q.fica?d>me.r+20:Math.hypot(me.x-pt[0],me.y-pt[1])>60,'andar partido '+d);ve(S.segClear(m,q.x+C*70,q.y+D*70,q.x-C*10,q.y-D*10),'tiro passa');
   me.x=q.x+C*330;me.y=q.y+D*330;en.x=me.x;en.y=me.y;q.partido=.02;me.x=q.x+C*400;me.y=q.y+D*400;for(let n=0;n<5;n++){en.x=60;en.y=60;me.x=60;me.y=m.h-60;passo(1)}ve(!q.partido,'remonta '+nome+(q.x|0)+' '+q.partido);
   // dá-lhe o ataque de quem joga, de fora
   Object.assign(me,{x,y,cd:0,stam:1,golpe:null,salto:0,atk:0,vx:0,vy:0});if(me.c.garras||me.c.bola||me.c.fruta){let n=0;while(!q.partido&&n<6){me.stam=1;me.cd=0;passo(70,{mx:0,my:0,bate:{a:Math.atan2(-D,-C),d:R,k:.6}});n++}ve(n===q.golpes,kind+' ataque parte em '+n)}q.partido=0;q.levou=0;
  }if(!ok)console.log('sem acesso',nome,q.x,q.y)}
 console.log(kind,m.saltos.length,'falhas',falhas)}
