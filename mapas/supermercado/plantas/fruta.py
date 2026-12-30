import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,math,base64
B=RAIZ+'mapas/editor/pagina/pecas/'; I={q['id']:q for q in json.load(open(B+'indice.json'))}
W,H,S=17,14,62
# n, id, v, x, y, rot
P=[(1,'canteiro-fruta',0,8.2,7.4,0),(2,'banca-fruta',1,2.2,11.8,45),(3,'banca-legumes',0,.98,8.75,90),
(2,'banca-fruta',0,12.7,11.67,145),(3,'banca-legumes',0,11.96,10.61,-35),(3,'banca-legumes',2,3.9,3.1,-45),
(4,'palote',0,6.2,11.4,12),(4,'palote',0,13.7,1.75,0),(5,'caixa-melancias',0,15.78,3.5,0),(6,'cestos-fruta',0,9.7,12.9,0),(7,'balanca',0,5,13.35,0),
(8,'laranjeira',0,10.7,.9,0),(9,'carrinho',0,13.6,5.9,25),(11,'maquina-sumo',0,14.9,8.75,0),
(10,'arbusto',0,.6,5.6-2.6,0),(10,'arbusto',0,6.3,1,0),(10,'arbusto',0,14.9,11.6,0),(10,'arbusto',0,16.45,5.4,0)]
F=[(2,0),(14.5,0),(17,2.5),(17,11),(14,14),(3,14),(0,11),(0,3)]
M=[[(0,7.3),(0,11),(3,14),(6,14)],[(11.7,0),(14.5,0),(17,2.5),(17,4.2)]]
NM={1:'Canteiro da fruta gigante: peça central',2:'Banca de fruta',3:'Banca de legumes',4:'Caixote de abóboras: esconderijo',5:'Caixa de melancias',6:'Cestos de fruta',7:'Balança',8:'Laranjeira',9:'Carrinho de compras',10:'Arbusto: esconderijo na entrada',11:'Máquina de sumo de laranja'}
IDD={}
for p in P: IDD.setdefault(p[0],p[1])
def poly(p):
  n,i,v,x,y,r=p; c=I[i]['v'][v]['cx']; h=I[i]['v'][v].get('hu') or [[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]; a=math.radians(r)
  return [(x+u*math.cos(a)-w*math.sin(a),y+u*math.sin(a)+w*math.cos(a)) for u,w in h]
def mede():
  from shapely.geometry import Polygon,LineString,Point
  G=[(p[1]+str(k),Polygon(poly(p)),p[1] in('arbusto','carrinho')) for k,p in enumerate(P)]+[('parede%d'%k,LineString(m).buffer(.25,cap_style=2),False) for k,m in enumerate(M)]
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
  ent={'esquerda':(-.9,5.2),'baixo':(9,-1),'direita':(17.9,7.6),'cima':(7.6,14.9)}
  ix=lambda p:(int(round((p[1]+1.5)/st)),int(round((p[0]+1.5)/st)))
  inside=np.ones_like(D,bool)
  for i,y in enumerate(Y):
    for j,x in enumerate(X):
      if not Polygon(F).contains(Point(x,y)): inside[i,j]=False
  for n,e in ent.items():
    for r in np.arange(2.2,.2,-.05):
      ok=D>=r; s=ix(e); q=deque([s]); V=np.zeros_like(ok); V[s]=1; hit=0
      while q:
        i,j=q.popleft()
        if inside[i,j] and math.hypot(X[j]-8.2,Y[i]-7.4)<3.6: hit=1;break
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
          k,l=i+a,j+b
          if 0<=k<len(Y) and 0<=l<len(X) and ok[k,l] and not V[k,l] and (inside[k,l] or math.hypot(X[l]-e[0],Y[k]-e[1])<2.2): V[k,l]=1;q.append((k,l))
      if hit: print('entrada',n,'largura',round(2*r,1)); break
def pt(L): return ' '.join(f'{x*S:.1f},{(H-y)*S:.1f}' for x,y in L)
COR={'canteiro-fruta':'#6fb545','banca-fruta':'#f58a2c','banca-legumes':'#4fae3d','palote':'#b9773f','caixa-melancias':'#c98d4c','cestos-fruta':'#d8a35a','balanca':'#e23b34','laranjeira':'#4d9a3a','carrinho':'#9aa0b5','arbusto':'#63c23a','maquina-sumo':'#ff8a1f'}
def cena(jogo):
  o=[f'<polygon points="{pt(F)}" fill="#e4f1bd" stroke="#b9cf83" stroke-width="3"/>',f'<circle cx="{8.2*S}" cy="{(H-7.4)*S}" r="{2.6*S}" fill="#cfe59a"/>']
  if jogo:
    o.append(f'<circle cx="{8.2*S}" cy="{(H-7.4)*S}" r="{3.15*S}" fill="none" stroke="#ff8a1f" stroke-width="13" stroke-dasharray="26 17" opacity=".85"/>')
    o.append(f'<line x1="{12.1*S}" y1="{(H-8.2)*S}" x2="{20.2*S}" y2="{(H-8.2)*S}" stroke="#2f7de0" stroke-width="9" stroke-dasharray="4 16" stroke-linecap="round"/>')
  for m in M: o.append(f'<polyline points="{pt(m)}" fill="none" stroke="#6d3f1c" stroke-width="{.56*S}" stroke-linejoin="round" stroke-linecap="square"/><polyline points="{pt(m)}" fill="none" stroke="#a5642f" stroke-width="{.4*S}" stroke-linejoin="round" stroke-linecap="square"/>')
  for p in P:
    n,i,v,x,y,r=p; esc=I[i]['classe']=='esconde'; op=.45 if jogo and not esc else 1
    c=COR[i]
    o.append(f'<g opacity="{op}"><polygon points="{pt(poly(p))}" fill="{c}" stroke="#2b1233" stroke-width="3" stroke-linejoin="round"/></g>')
    if jogo and esc: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="{1.15*S}" fill="none" stroke="#7a3fd0" stroke-width="6"/>')
    if not jogo: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="19" fill="#fff" stroke="#2b1233" stroke-width="3"/><text x="{x*S}" y="{(H-y)*S+9}" text-anchor="middle" font-size="25" font-weight="900" fill="#2b1233">{n}</text>')
  A=[('esquerda','Padaria e jardim',-1.7,5.2,0),('baixo','Caixas de pagar',9,-1.35,-90),('direita','Carro em exposição',18.7,7.0,180),('cima','Peixaria e talho',7.6,15.3,90)]
  for k,t,x,y,r in A:
    X,Y=x*S,(H-y)*S
    o.append(f'<g transform="translate({X},{Y}) rotate({r})"><path d="M-34 -13H8V-30L42 0L8 30V13H-34Z" fill="#e8392c" stroke="#fff" stroke-width="3"/></g>')
  T=[('Padaria',-2.1,6.55),('e jardim',-2.1,6.1),('Caixas de pagar',11.7,-1.5),('Carro em',19.2,6.15),('exposição',19.2,5.7),('Peixaria e talho',10.4,15.2)]
  for t,x,y in T: o.append(f'<text x="{x*S}" y="{(H-y)*S}" text-anchor="middle" font-size="25" font-weight="800" fill="#2b1233">{t}</text>')
  # boneco
  o.append(f'<circle cx="{10.9*S}" cy="{(H-4.0)*S}" r="{.27*S}" fill="#ffd21f" stroke="#2b1233" stroke-width="3"/><text x="{11.35*S}" y="{(H-3.85)*S}" font-size="22" font-weight="700" fill="#2b1233">boneco</text>')
  return ''.join(o)
def pagina(jogo):
  if jogo:
    it=[('<svg width="70" height="26"><line x1="3" y1="13" x2="67" y2="13" stroke="#ff8a1f" stroke-width="12" stroke-dasharray="20 9"/></svg>','Volta ao centro: dá sempre para fugir ou ir atrás de alguém'),
    ('<svg width="70" height="26"><line x1="6" y1="13" x2="66" y2="13" stroke="#2f7de0" stroke-width="9" stroke-dasharray="3 14" stroke-linecap="round"/></svg>','Lado aberto, virado ao carro: tiro de longe'),
    ('<svg width="70" height="60"><circle cx="35" cy="30" r="24" fill="none" stroke="#7a3fd0" stroke-width="6"/></svg>','Esconderijo: 2 caixotes de abóboras e 4 arbustos'),
    ('<svg width="70" height="30"><rect x="4" y="6" width="62" height="18" fill="#a5642f" stroke="#6d3f1c" stroke-width="4"/></svg>','Parede: só em dois cantos, os recantos para lutar de perto'),
    ('<svg width="70" height="44"><path d="M4 14H38V2L66 22L38 42V30H4Z" fill="#e8392c"/></svg>','As quatro entradas')]
    leg=''.join(f'<div class="l"><span class="s">{a}</span><b>{b}</b></div>' for a,b in it); tit='Fruta: como se joga'
  else:
    leg=''.join(f'<div class="l"><i>{n}</i><img src="data:image/webp;base64,{base64.b64encode(open(B+I[IDD[n]]["mini"],"rb").read()).decode()}"><b>{t}</b></div>' for n,t in NM.items()); tit='Fruta: planta vista de cima'
  return f'''<!doctype html><meta charset=utf8><style>body{{margin:0;width:1900px;height:1190px;background:#fff8ee;font-family:"DejaVu Sans",sans-serif;color:#2b1233;position:relative}}h1{{position:absolute;left:44px;top:22px;margin:0;font-size:40px}}svg.m{{position:absolute;left:10px;top:90px}}.g{{position:absolute;left:1420px;top:120px;width:450px}}.l{{display:flex;align-items:center;gap:12px;margin-bottom:{26 if jogo else 0}px;font-size:23px;line-height:1.25}}.l i{{font:900 25px "DejaVu Sans";width:40px;text-align:right}}.l img{{width:88px;height:84px;object-fit:contain}}.s{{width:74px;flex:none}}.l b{{font-weight:700}}</style><h1>{tit}</h1><svg class="m" width="1400" height="1090" viewBox="{-3.4*S} {-1.9*S} {24.3*S} {18.2*S}" font-family="DejaVu Sans">{cena(jogo)}</svg><div class="g">{leg}</div>'''
open('a.html','w').write(pagina(0)); open('b.html','w').write(pagina(1))
import sys
if 'm' in sys.argv: mede()
