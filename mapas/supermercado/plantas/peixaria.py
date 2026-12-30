import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,math,base64
B=RAIZ+'mapas/editor/pagina/pecas/'; I={q['id']:q for q in json.load(open(B+'indice.json'))}
W,H,S=17,13,62
CEN=(8.3,6.1)
# n, id, v, x, y, rot
P=[(1,'barco',0,*CEN,-18),(2,'peixaria',1,2.17,10.83,45),(2,'peixaria',1,5.95,12.12,0),(2,'peixaria',0,.87,7.85,90),
(3,'aquario',0,3.0,4.0,-48),(3,'aquario',0,4.4,2.5,-48),(3,'aquario',0,13.3,6.6,75),(4,'bacalhau',0,14.95,10.95,-45),(5,'caixas-peixe',0,16.2,8.3,90),(5,'caixas-peixe',0,10.9,2.4,20),
(6,'senhas',0,8.65,12.4,0),(7,'redes',0,11.6,9.6,-28),(7,'redes',0,.75,2.9,78),(8,'covo',0,5.1,9.35,14),(8,'covo',0,14.6,2.1,-24),(9,'molhado',0,8.3,9.9,0)]
F=[(2,0),(14.5,0),(17,2.5),(17,10),(14,13),(3,13),(0,10),(0,2)]
M=[[(0,6.2),(0,10),(3,13),(9.6,13)],[(12.6,13),(14,13),(17,10),(17,7.4)]]
NM={1:'Barco cheio de gelo e peixe: peça central',2:'Balcão do peixe',3:'Aquário das lagostas',4:'Bacalhau',5:'Caixas de peixe com gelo',6:'Máquina de senhas',7:'Redes penduradas: esconderijo',8:'Covo de lagostas gigante: esconderijo',9:'Chão molhado: escorrega'}
IDD={}
for p in P: IDD.setdefault(p[0],p[1])
def poly(p):
  n,i,v,x,y,r=p; c=I[i]['v'][v]['cx']; h=I[i]['v'][v].get('hu') or [[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]; a=math.radians(r)
  return [(x+u*math.cos(a)-w*math.sin(a),y+u*math.sin(a)+w*math.cos(a)) for u,w in h]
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
  ent={'esquerda':(-.9,4.4),'baixo':(8.5,-1),'direita':(17.9,5),'cima':(11.1,13.9)}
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
        if inside[i,j] and math.hypot(X[j]-CEN[0],Y[i]-CEN[1])<3.6: hit=1;break
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
          k,l=i+a,j+b
          if 0<=k<len(Y) and 0<=l<len(X) and ok[k,l] and not V[k,l] and (inside[k,l] or math.hypot(X[l]-e[0],Y[k]-e[1])<2.2): V[k,l]=1;q.append((k,l))
      if hit: print('entrada',n,'largura',round(2*r,1)); break
def pt(L): return ' '.join(f'{x*S:.1f},{(H-y)*S:.1f}' for x,y in L)
COR={'barco':'#e0573f','peixaria':'#5b9be0','aquario':'#3cc3dc','bacalhau':'#d9b98a','caixas-peixe':'#eef4fa','senhas':'#e23b34','redes':'#2f8f86','covo':'#b9773f','molhado':'#a8dcf3'}
def cena(jogo):
  o=[f'<polygon points="{pt(F)}" fill="#e6f1fa" stroke="#a9c6de" stroke-width="3"/>',f'<ellipse cx="{CEN[0]*S}" cy="{(H-CEN[1])*S}" rx="{3.35*S}" ry="{2.15*S}" transform="rotate(18 {CEN[0]*S} {(H-CEN[1])*S})" fill="#b5dcf5" stroke="#7fbce4" stroke-width="5"/>']
  if jogo:
    o.append(f'<ellipse cx="{CEN[0]*S}" cy="{(H-CEN[1])*S}" rx="{3.75*S}" ry="{2.55*S}" transform="rotate(18 {CEN[0]*S} {(H-CEN[1])*S})" fill="none" stroke="#ff8a1f" stroke-width="13" stroke-dasharray="26 17" opacity=".85"/>')
    o.append(f'<line x1="{-1.6*S}" y1="{(H-1.15)*S}" x2="{13.2*S}" y2="{(H-1.15)*S}" stroke="#2f7de0" stroke-width="9" stroke-dasharray="4 16" stroke-linecap="round"/>')
  for m in M: o.append(f'<polyline points="{pt(m)}" fill="none" stroke="#1d5f8a" stroke-width="{.56*S}" stroke-linejoin="round" stroke-linecap="square"/><polyline points="{pt(m)}" fill="none" stroke="#4f9fd0" stroke-width="{.4*S}" stroke-linejoin="round" stroke-linecap="square"/>')
  for p in P:
    n,i,v,x,y,r=p; esc=I[i]['classe']=='esconde'; op=.45 if jogo and not esc else 1
    c=COR[i]
    o.append(f'<g opacity="{op}"><polygon points="{pt(poly(p))}" fill="{c}" stroke="#2b1233" stroke-width="3" stroke-linejoin="round"/></g>')
    if jogo and esc: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="{1.15*S}" fill="none" stroke="#7a3fd0" stroke-width="6"/>')
    if not jogo: o.append(f'<circle cx="{x*S}" cy="{(H-y)*S}" r="19" fill="#fff" stroke="#2b1233" stroke-width="3"/><text x="{x*S}" y="{(H-y)*S+9}" text-anchor="middle" font-size="25" font-weight="900" fill="#2b1233">{n}</text>')
  A=[('e','',-1.7,4.4,0),('b','',8.5,-1.35,-90),('d','',18.7,5,180),('c','',11.1,14.3,90)]
  for k,t,x,y,r in A:
    X,Y=x*S,(H-y)*S
    o.append(f'<g transform="translate({X},{Y}) rotate({r})"><path d="M-34 -13H8V-30L42 0L8 30V13H-34Z" fill="#e8392c" stroke="#fff" stroke-width="3"/></g>')
  T=[('Padaria',-1.9,5.4),('Fruta',9.9,-1.5),('Talho',18.9,5.85),('Cortina do armazém',14.2,14.2)]
  for t,x,y in T: o.append(f'<text x="{x*S}" y="{(H-y)*S}" text-anchor="middle" font-size="25" font-weight="800" fill="#2b1233">{t}</text>')
  # boneco
  o.append(f'<circle cx="{12.2*S}" cy="{(H-4.4)*S}" r="{.27*S}" fill="#ffd21f" stroke="#2b1233" stroke-width="3"/><text x="{12.65*S}" y="{(H-4.25)*S}" font-size="22" font-weight="700" fill="#2b1233">boneco</text>')
  return ''.join(o)
def foto(n): return f'<img src="data:image/webp;base64,{base64.b64encode(open(B+I[IDD[n]]["mini"],"rb").read()).decode()}">' if 'mini' in I[IDD[n]] else '<em>peça<br>nova</em>'
def pagina(jogo):
  if jogo:
    it=[('<svg width="70" height="26"><line x1="3" y1="13" x2="67" y2="13" stroke="#ff8a1f" stroke-width="12" stroke-dasharray="20 9"/></svg>','Volta ao barco: dá sempre para fugir ou ir atrás de alguém'),
    ('<svg width="70" height="26"><line x1="6" y1="13" x2="66" y2="13" stroke="#2f7de0" stroke-width="9" stroke-dasharray="3 14" stroke-linecap="round"/></svg>','Frente aberta, virada à fruta: tiro de longe'),
    ('<svg width="70" height="60"><circle cx="35" cy="30" r="24" fill="none" stroke="#7a3fd0" stroke-width="6"/></svg>','Esconderijo: 2 redes penduradas e 2 covos gigantes'),
    ('<svg width="70" height="30"><rect x="4" y="6" width="62" height="18" fill="#4f9fd0" stroke="#1d5f8a" stroke-width="4"/></svg>','Parede de azulejo: abraça o fundo, onde se luta de perto'),
    ('<svg width="70" height="44"><path d="M4 14H38V2L66 22L38 42V30H4Z" fill="#e8392c"/></svg>','As quatro entradas')]
    leg=''.join(f'<div class="l"><span class="s">{a}</span><b>{b}</b></div>' for a,b in it); tit='Peixaria: como se joga'
  else:
    leg=''.join(f'<div class="l"><i>{n}</i>{foto(n)}<b>{t}</b></div>' for n,t in NM.items()); tit='Peixaria: planta vista de cima'
  return f'''<!doctype html><meta charset=utf8><style>body{{margin:0;width:1900px;height:1190px;background:#fff8ee;font-family:"DejaVu Sans",sans-serif;color:#2b1233;position:relative}}h1{{position:absolute;left:44px;top:22px;margin:0;font-size:40px}}svg.m{{position:absolute;left:10px;top:90px}}.g{{position:absolute;left:1420px;top:120px;width:450px}}.l{{display:flex;align-items:center;gap:12px;margin-bottom:{26 if jogo else 6}px;font-size:23px;line-height:1.25}}.l i{{font:900 25px "DejaVu Sans";width:40px;text-align:right}}.l img{{width:88px;height:88px;object-fit:contain}}.l em{{width:80px;height:64px;margin:12px 4px;flex:none;display:grid;place-content:center;text-align:center;background:#ffd21f;border-radius:14px;font:900 19px "DejaVu Sans"}}.s{{width:74px;flex:none}}.l b{{font-weight:700}}</style><h1>{tit}</h1><svg class="m" width="1400" height="1090" viewBox="{-3.4*S} {-2.4*S} {24.3*S} {18.2*S}" font-family="DejaVu Sans">{cena(jogo)}</svg><div class="g">{leg}</div>'''
open('pa.html','w').write(pagina(0)); open('pb.html','w').write(pagina(1))
import sys
if 'm' in sys.argv: mede()
