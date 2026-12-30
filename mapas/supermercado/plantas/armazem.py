import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,math,base64
B=RAIZ+'mapas/editor/pagina/pecas/'; I={q['id']:q for q in json.load(open(B+'indice.json'))}
W,H,S=34,27,40
# armazém: a parede dos cais é em dentes de serra, com um camião inclinado em cada dente; em cima o pátio, em baixo as cortinas para a loja
CEN=(-50,-50); c6,s6=math.cos(math.radians(60)),math.sin(math.radians(60))
DENTES=[(9.0,17.6),(16.9,17.6),(24.8,17.6)]
def cais(k,d=0,l=0):  # ponto a d para fora do meio do cais k, l para o lado
    x,y=DENTES[k]; return (round(x+2.165+c6*d+s6*l,2),round(y-1.25+s6*d-c6*l,2))
serra=[]
for x,y in DENTES: serra+=[(x,y),(x+4.33,y-2.5),(x+5.77,y)]
CASA=[(.8,1),(21.6,1),(21.6,3.4),(33.2,3.4),(33.2,17.6)]+serra[::-1]+[(9.0,21.4),(.8,21.4)]
PATIO=[(9.0,17.6)]+serra+[(33.2,17.6),(33.8,18.2),(33.8,25.2),(32.2,26.6),(11.6,26.6),(9.0,24.4)]
F=[(.8,1),(21.6,1),(21.6,3.4),(33.2,3.4),(33.2,17.6),(33.8,18.2),(33.8,25.2),(32.2,26.6),(11.6,26.6),(9.0,24.4),(9.0,21.4),(.8,21.4)]; FR=F
P=[(1,'camiao-aberto',0,*cais(0,4.55),60,1),(2,'camiao',0,*cais(1,7.0),60,1),(2,'camiao',0,*cais(2,4.0),60,1),
(3,'porta-paletes',0,4.2,5.6,90,1),(3,'porta-paletes',0,4.2,9.05,90,1),(4,'estante-tunel',0,7.9,5.2,90,1),(3,'porta-paletes',0,7.9,8.65,90,1),(3,'porta-paletes',0,11.6,6.4,90,1),(4,'estante-tunel',0,11.6,9.85,90,1),
(3,'porta-paletes',0,25.4,7.0,0,1),(3,'porta-paletes',0,28.85,7.0,0,1),(4,'estante-tunel',0,24.6,10.5,0,1),(3,'porta-paletes',0,28.05,10.5,0,1),
(5,'tapete-rolante',0,17.3,6.0,38,1),(6,'empilhador',0,18.4,10.8,155,1),(6,'empilhador',0,28.0,25.0,185,1),
(7,'castelo-caixas',0,4.6,17.4,0,1),(8,'escritorio',0,32.0,13.9,-90,1),(9,'contentor',0,32.8,19.6,-90,1.15),
(10,'palete-azul',0,15.0,13.7,8,1),(10,'palete-rosa',0,22.0,13.0,-20,1),(11,'paletes-vazias',0,10.7,23.6,25,1),(11,'paletes-vazias',0,1.75,12.9,4,1),(12,'monte-caixas',0,20.3,1.85,0,1),(13,'gaiola',0,25.0,14.4,20,1),(13,'gaiola',0,7.7,13.1,-15,1),(14,'palete-agua',0,31.4,25.3,15,1),(15,'caixa-gigante',0,17.9,25.0,-20,1),(16,'limpeza',0,6.7,20.75,0,1)]
def seg(k,a,b): return [cais(k,0,a),cais(k,0,b)]
M=[[(.8,8.2),(.8,1),(5.3,1)],[(8.0,1),(13.4,1)],[(16.1,1),(21.6,1),(21.6,3.4),(25.6,3.4)],[(28.3,3.4),(33.2,3.4),(33.2,9.6)],
[(.8,11.4),(.8,21.4),(9.0,21.4),(9.0,17.6),cais(0,0,-1.35)],[cais(0,0,1.35),(13.33,15.1),(14.77,17.6),(16.9,17.6),cais(1,0,-1.35)],[cais(1,0,1.35),(21.23,15.1),(22.67,17.6),(24.8,17.6),(29.13,15.1),(30.57,17.6)]]
CORT=[(6.65,1),(14.75,1),(26.95,3.4)]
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
  ent={'cortina1':(6.65,-1),'cortina2':(14.75,-1),'cortina3':(26.95,1.8),'esquerda':(-1,9.8),'direita':(34.8,11.5)}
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
        if inside[i,j] and math.hypot(X[j]-CEN[0],Y[i]-CEN[1])<3.2: hit=1;break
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
