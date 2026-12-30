import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,math,base64
B=RAIZ+'mapas/editor/pagina/pecas/'; I={q['id']:q for q in json.load(open(B+'indice.json'))}
W,H,S=23,17,50
# uma folha: o caminho de pedra é a nervura do meio; as sebes e as moitas são as nervuras de lado
import numpy as _n
D=math.radians; O=(1.6,3.6); GI=22; Lf=21.5
def pf(u,v): a=D(GI); return (round(O[0]+u*math.cos(a)-v*math.sin(a),3),round(O[1]+u*math.sin(a)+v*math.cos(a),3))
larg=lambda u: 6.7*max(0,math.sin(math.pi*min(1,max(0,u/Lf))**.78))**.8*(1-.18*(u/Lf)**3)
dob=lambda u: .55*math.sin(u/Lf*math.pi*1.1)   # a folha dobra um bocadinho
def fo(u,v): return pf(u,v+dob(u))
CEN=fo(10.6,0)
IN=48
def lado(i,v,u,d,s,e=1,extra=0):  # peça ao longo de uma nervura do lado s (+1 trás, -1 frente), a começar no caminho em u
    c=(u+d*math.cos(D(IN)),s*d*math.sin(D(IN))); x,y=fo(*c); r=GI+s*IN+extra
    while r>90: r-=180
    while r<-90: r+=180
    return (i,v,x,y,r,e)
def borda(i,v,u,rec,e=1):  # encostada à vedação de trás
    a,b=fo(u-.3,larg(u-.3)),fo(u+.3,larg(u+.3)); t=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); x,y=fo(u,larg(u)); return (i,v,x+rec*math.sin(D(t)),y-rec*math.cos(D(t)),t,e)
P=[(1,'regador-gigante',0,*fo(6.6,.1),GI-14,1.12),
(2,)+lado('sebe',0,3.4,5.1,1),(2,)+lado('sebe',0,10.8,4.2,1),(3,)+lado('moita-longa',0,6.8,5.0,1,.86),
(3,)+lado('moita-longa',0,2.9,5.0,-1,.86),(2,)+lado('sebe',0,6.8,4.9,-1),(2,)+lado('sebe',0,15.2,3.1,-1,.85),
(4,'estufa',0,*fo(14.0,-3.75),GI-14,1),(5,'girassois',0,*fo(17.0,1.95),GI-12,.92),(6,'laranjeira',0,*fo(.1,2.2),0,1),
(7,)+borda('ferramentas',0,4.6,.72),(9,'flores',0,*fo(2.3,-2.5),GI-20,.9)]
us=[Lf*k/60 for k in range(1,60)]
F=[fo(0,0)]+[fo(u,-larg(u)) for u in us]+[fo(Lf+.4,0)]+[fo(u,larg(u)) for u in us[::-1]]
FR=F
mu=lambda a,b:[fo(u,larg(u)) for u in _n.arange(a,b+.01,.45)]
M=[mu(1.7,6.4),mu(9.2,14.2),mu(16.4,19.2)]
NM={}
IDD={}
P=[p if len(p)==7 else p+(1,) for p in P]
for p in P: IDD.setdefault(p[0],p[1])
def poly(p):
  n,i,v,x,y,r,e=p; c=I[i]['v'][v]['cx']; h=I[i]['v'][v].get('hu') or [[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]; a=math.radians(r)
  return [(x+e*(u*math.cos(a)-w*math.sin(a)),y+e*(u*math.sin(a)+w*math.cos(a))) for u,w in h]
def mede():
  from shapely.geometry import Polygon,LineString,Point
  G=[(p[1]+str(k),Polygon(poly(p)),I[p[1]]['classe'] in('esconde','chao')) for k,p in enumerate(P)]+[('parede%d'%k,LineString(m).buffer(.25,cap_style=2),False) for k,m in enumerate(M)]
  for a in range(len(G)):
    for b in range(a):
      d=G[a][1].distance(G[b][1])
      if d<2.6: print(round(d,2),G[a][0],G[b][0])
  # passagem mais larga: raio maximo com que se vai de cada entrada ao anel do centro
  import numpy as np
  from collections import deque
  sol=[g for n,g,m in G if not m]
  st=.1; X=np.arange(-1.5,W+1.5,st); Y=np.arange(-1.5,H+1.5,st)
  D=np.array([[min(g.distance(Point(x,y)) for g in sol) for x in X] for y in Y])
  ent={'pe':fo(-1.2,0),'ponta':fo(Lf+1.2,0),'baixo':fo(6,-7.2),'baixo2':fo(11,-7.2),'tras':fo(6.8,7.2),'tras2':fo(13.7,7.2)}
  ix=lambda p:(int(round((p[1]+1.5)/st)),int(round((p[0]+1.5)/st)))
  inside=np.ones_like(D,bool)
  for i,y in enumerate(Y):
    for j,x in enumerate(X):
      if not Polygon(F).contains(Point(x,y)): inside[i,j]=Polygon(FR).buffer(0).contains(Point(x,y))
  for n,e in ent.items():
    for r in np.arange(2.2,.2,-.05):
      ok=D>=r; s=ix(e); q=deque([s]); V=np.zeros_like(ok); V[s]=1; hit=0
      while q:
        i,j=q.popleft()
        if inside[i,j] and math.hypot(X[j]-CEN[0],Y[i]-CEN[1])<3.6: hit=1;break
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
          k,l=i+a,j+b
          if 0<=k<len(Y) and 0<=l<len(X) and ok[k,l] and not V[k,l] and (inside[k,l] or math.hypot(X[l]-e[0],Y[k]-e[1])<2.2): V[k,l]=1;q.append((k,l))
      if hit: print('entrada',n,'largura',round(2*r,1)); break
def pt(L): return ' '.join(f'{x*S:.1f},{(H-y)*S:.1f}' for x,y in L)
COR={'presunto':'#e0913f','talho':'#d8434a','talho-curto':'#d8434a','maturacao':'#5a3348','cepo':'#c98d52','enchidos':'#a5402c','carne-pendurada':'#e8776a','camara-fria':'#9fdcf5'}
def cena(jogo):
  o=[f'<polygon points="{pt(F)}" fill="#fbe9e2" stroke="#dcb0a4" stroke-width="3"/>',f'<polygon points="{pt(FR)}" fill="#d3eefa"/>',f'<ellipse cx="{CEN[0]*S}" cy="{(H-CEN[1])*S}" rx="{2.9*S}" ry="{2.0*S}" transform="rotate(-20 {CEN[0]*S} {(H-CEN[1])*S})" fill="#f0a79c" stroke="#c8443f" stroke-width="5"/>']
  if jogo:
    o.append(f'<path d="M{8.2*S} {(H-13.6)*S}L{8.2*S} {(H-11.4)*S}L{12.2*S} {(H-11.4)*S}L{13.7*S} {(H-10.2)*S}L{13.7*S} {(H-7.4)*S}L{12.8*S} {(H-6.6)*S}L{10.9*S} {(H-6.9)*S}" fill="none" stroke="#ff8a1f" stroke-width="13" stroke-linejoin="round" stroke-dasharray="26 17" opacity=".9"/>')
    o.append(f'<line x1="{6.6*S}" y1="{(H-3.35)*S}" x2="{18*S}" y2="{(H-3.35)*S}" stroke="#2f7de0" stroke-width="9" stroke-dasharray="4 16" stroke-linecap="round" opacity=".0"/><line x1="{-1.2*S}" y1="{(H-6.0)*S}" x2="{-1.2*S}" y2="{(H-6.0)*S}"/>')
  for m in M: o.append(f'<polyline points="{pt(m)}" fill="none" stroke="#7c1f2a" stroke-width="{.56*S}" stroke-linejoin="round" stroke-linecap="square"/><polyline points="{pt(m)}" fill="none" stroke="#c8444c" stroke-width="{.4*S}" stroke-linejoin="round" stroke-linecap="square"/>')
  for p in P:
    n,i,v,x,y,r,e=p; esc=I[i]['classe']=='esconde'; op=.45 if jogo and not esc else 1
    c=COR.get(i,'#bcd6e4')
    o.append(f'<g opacity="{op}"><polygon points="{pt(poly(p))}" fill="{c}" stroke="#2b1233" stroke-width="3" stroke-linejoin="round"/></g>')
    if jogo and esc: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="{1.15*S}" fill="none" stroke="#7a3fd0" stroke-width="6"/>')
    if not jogo: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="19" fill="#fff" stroke="#2b1233" stroke-width="3"/><text x="{x*S}" y="{(H-y)*S+9}" text-anchor="middle" font-size="25" font-weight="900" fill="#2b1233">{n}</text>')
  A=[('e','',-1.7,4.6,0),('b','',7,-1.35,-90),('d','',18.7,3.4,180),('c','',7.8,14.3,90)]
  for k,t,x,y,r in A:
    X,Y=x*S,(H-y)*S
    o.append(f'<g transform="translate({X},{Y}) rotate({r})"><path d="M-34 -13H8V-30L42 0L8 30V13H-34Z" fill="#e8392c" stroke="#fff" stroke-width="3"/></g>')
  T=[('Peixaria',-1.9,5.5),('Fruta',8.4,-1.5),('Carro',18.9,4.3),('Cortina do armazém',10.9,14.2)]
  for t,x,y in T: o.append(f'<text x="{x*S}" y="{(H-y)*S}" text-anchor="middle" font-size="25" font-weight="800" fill="#2b1233">{t}</text>')
  # boneco
  o.append(f'<circle cx="{10.9*S}" cy="{(H-5.6)*S}" r="{.27*S}" fill="#ffd21f" stroke="#2b1233" stroke-width="3"/><text x="{11.35*S}" y="{(H-5.45)*S}" font-size="22" font-weight="700" fill="#2b1233">boneco</text>')
  return ''.join(o)
def foto(n): return f'<img src="data:image/webp;base64,{base64.b64encode(open(B+I[IDD[n]]["mini"],"rb").read()).decode()}">' if 'mini' in I[IDD[n]] else '<em>peça<br>nova</em>'
def pagina(jogo):
  if jogo:
    it=[('<svg width="70" height="26"><line x1="3" y1="13" x2="67" y2="13" stroke="#ff8a1f" stroke-width="12" stroke-dasharray="20 9"/></svg>','Atalho pela câmara fria: entra-se por um lado e sai-se pela cortina, nas costas do adversário'),
    ('<svg width="70" height="60"><circle cx="35" cy="30" r="24" fill="none" stroke="#7a3fd0" stroke-width="6"/></svg>','Esconderijo: carne pendurada, com um corredor de emboscada à esquerda, e a cortina da câmara'),
    ('<svg width="70" height="30"><rect x="4" y="6" width="62" height="18" fill="#c8444c" stroke="#7c1f2a" stroke-width="4"/></svg>','Parede de azulejo vermelho'),
    ('<svg width="70" height="44"><path d="M4 14H38V2L66 22L38 42V30H4Z" fill="#e8392c"/></svg>','As quatro entradas')]
    leg=''.join(f'<div class="l"><span class="s">{a}</span><b>{b}</b></div>' for a,b in it); tit='Talho: como se joga'
  else:
    leg=''.join(f'<div class="l"><i>{n}</i>{foto(n)}<b>{t}</b></div>' for n,t in NM.items()); tit='Talho: planta vista de cima'
  return f'''<!doctype html><meta charset=utf8><style>body{{margin:0;width:1900px;height:1190px;background:#fff8ee;font-family:"DejaVu Sans",sans-serif;color:#2b1233;position:relative}}h1{{position:absolute;left:44px;top:22px;margin:0;font-size:40px}}svg.m{{position:absolute;left:10px;top:90px}}.g{{position:absolute;left:1420px;top:120px;width:450px}}.l{{display:flex;align-items:center;gap:12px;margin-bottom:{26 if jogo else 6}px;font-size:23px;line-height:1.25}}.l i{{font:900 25px "DejaVu Sans";width:40px;text-align:right}}.l img{{width:88px;height:88px;object-fit:contain}}.l em{{width:80px;height:64px;margin:12px 4px;flex:none;display:grid;place-content:center;text-align:center;background:#ffd21f;border-radius:14px;font:900 19px "DejaVu Sans"}}.s{{width:74px;flex:none}}.l b{{font-weight:700}}</style><h1>{tit}</h1><svg class="m" width="1400" height="1090" viewBox="{-3.4*S} {-2.4*S} {24.3*S} {18.2*S}" font-family="DejaVu Sans">{cena(jogo)}</svg><div class="g">{leg}</div>'''
import sys
if 'm' in sys.argv: mede()
