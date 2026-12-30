# Supermercado inteiro: junta as dez zonas e a zona que as une (corredores com mercearia, bebidas, lazer, estacionamento e a rua)
import sys; from base import *
from shapely.geometry import Polygon,LineString,Point,box
ONDE={'jardim':(2,3),'padaria':(1.6,20),'peixaria':(2,43),'caixas':(30,0),'central':(30,21),'fruta':(25,44),'talho':(46,44),'armazem':(27,61.5),'roupa':(67,5.5),'vinhos':(67.5,33.5)}
LILAS='#7a63c9'
chaos=[]; muros=[]; pecas=[]
def chao(P,c,t='',red=0): chaos.append(dict(pts=[[round(a,2),round(b,2)] for a,b in P],cor=c,red=red,tipo=t,geral=0))
def muro(P,c=LILAS,t=''): muros.append(dict(pts=[[round(a,2),round(b,2)] for a,b in P],cor=c,red=0,tipo=t))
def p(i,x,y,r=0,v=0,e=1): pecas.append(dict(p=i,v=v,x=round(x,2),y=round(y,2),r=round(math.radians(r),4),e=e,z='u'))
def fila(i,x,y,r,vs,passo):  # peças encostadas, em linha
    a=math.radians(r); n=len(vs); q=IND[i]['v'][vs[0]]; passo*=max(1,1.7/q['h']+.012)  # as baixas crescem no jogo: já ficam afastadas a contar com isso
    for k,v in enumerate(vs): d=(k-(n-1)/2)*passo; p(i,x+d*math.cos(a),y+d*math.sin(a),r,v)
Z={n:le(n) for n in ONDE}; W=lambda n,k,i:(Z[n]['muros'][k]['pts'][i][0]+ONDE[n][0],Z[n]['muros'][k]['pts'][i][1]+ONDE[n][1]); G=lambda n,x,y:(ONDE[n][0]+x,ONDE[n][1]+y)
# ---- paredes de fora: seguem as paredes do fundo de cada zona ----
FORA=[[(1.2,22),(1.2,2),W('caixas',0,0)],[W('caixas',2,1),(88,2),W('roupa',1,1)],[W('roupa',1,3),(84.6,31.6),W('vinhos',0,1)],[W('vinhos',0,5),(79.6,57.1),(79.6,60),(77.6,61.8),(63,61.8),W('armazem',3,1)],
 [W('armazem',0,1),(20.6,62.5),(18.6,60.6),(9.6,60.6),(9.6,56)],[W('peixaria',0,0),(1.2,47),(1.2,37.5),W('padaria',1,7)],[(1.2,22),W('padaria',1,-1)]]
FECHA=[[W('armazem',0,0),W('armazem',4,0)],[W('armazem',3,2),(60.5,71.7),(60.5,79.1)]]  # as portas dos lados do armazém davam para os congelados e a limpeza
CERCA=[(60.2,79.1),(61.2,79.8),(61.2,86.9),(59.4,88.5),(38.4,88.5),(35.8,86.2),W('armazem',4,3)]
PARQUE=[[(23,2),(23,-5.3)],[(23,-12.1),(23,-12.6),(24.6,-14.2),(63.4,-14.2),(65,-12.6),(65,-12.1)],[(65,-5.3),(65,2)]]  # vedação: a rua entra e sai pelos lados
DENTRO=[(1.2,2),(88,2),(88,23),(85.6,30.1),(84.6,31.6),(82.8,34.1),(85.8,46.1),(87.4,49.1),(81.4,56.3),(79.6,57.1),(79.6,60),(77.6,61.8),(63,61.8),(60.2,64.9),(60.2,79.1),(27.8,79.1),(27.8,62.5),(20.6,62.5),(18.6,60.6),(9.6,60.6),(9.6,56),(5,56),(2,53),(2,49.2),(1.2,47),(1.2,2)]
chaos.append(dict(pts=[[-60,-60],[150,-60],[150,150],[-60,150]],cor='#3b3357',red=0,tipo='liso',geral=1))
dent=Polygon(DENTRO).buffer(0); chao(dent.exterior.coords[:-1],'#f3e6cf')
# rua à porta: anda-se nela, com dois carros a passar; os lados acabam em fita de aviso (BARREIRAS), que só os carros atravessam
RUA=(-5.6,-11.8); X0,X1=-1,90
chao([(X0,2),(X1,2),(X1,-20),(X0,-20)],'#8cc46a','relva'); chao([(23,2),(65,2),(65,-5.6),(23,-5.6)],'#c9cddb','cimento'); chao([(X0,-11.8),(X1,-11.8),(X1,-14.2),(X0,-14.2)],'#d9dbe6','cimento'); chao([(X0,-4.4),(23,-4.4),(23,-5.6),(X0,-5.6)],'#d9dbe6','cimento'); chao([(65,-4.4),(X1,-4.4),(X1,-5.6),(65,-5.6)],'#d9dbe6','cimento')
chao([(X0,RUA[0]),(X1,RUA[0]),(X1,RUA[1]),(X0,RUA[1])],'#5d6277','liso')
for k in range(23):
    x=.6+k*4
    if not 38<x<48: chao([(x,-8.8),(x+2,-8.8),(x+2,-8.6),(x,-8.6)],'#ffffff','liso')
for k in range(6): chao([(41.0+k*1.0,-11.4),(41.6+k*1.0,-11.4),(41.6+k*1.0,-6.0),(41.0+k*1.0,-6.0)],'#ffffff','liso')
for x in (23,64.7): chao([(x,RUA[1]),(x+.3,RUA[1]),(x+.3,RUA[0]),(x,RUA[0])],'#ffc629','riscas')
for a in (24.6,56.4): 
    chao([(a,1.4),(a+7,1.4),(a+7,-4.4),(a,-4.4)],'#8b93a8','cimento')
    for x in (a,a+3.46,a+6.92): chao([(x,.9),(x+.08,.9),(x+.08,-4.0),(x,-4.0)],'#ffffff','liso')
BARREIRAS=[[(22.6,-12.1),(23,-12.1),(23,-5.3),(22.6,-5.3)],[(65,-12.1),(65.4,-12.1),(65.4,-5.3),(65,-5.3)]]
TRANSITO=[dict(p='carro-azul',y=-10.25,d=1,v=5.0,x=12,meio=43.8),dict(p='carro-verde',y=-7.15,d=-1,v=4.5,x=70,meio=43.8)]
# ---- a zona que une tudo ----
U=lambda P,c,t='',b='#ffffff':(chao(P,b,'liso'),chao(Polygon(P).buffer(-.2,join_style=2).exterior.coords[:-1],c,t))
R=lambda P,k=1.2:list(Polygon(P).buffer(-k).buffer(k).simplify(.02).exterior.coords[:-1])
grama=Polygon([(1.2,2),(19,2),(23.5,8),(24.5,18.2),(1.2,18.6)]); chao(R(grama.exterior.coords[:-1]),'#a9d27a','relva')
U(R([(20.6,19.4),(29,19.4),(29.4,24.6),(28.6,30),(29.4,36),(29,42.4),(20.8,42.4),(20,36),(21,30),(20,24)]),'#ffe3a3','', '#e8a63a')      # mercearia
U(R([(57.6,18.6),(66.2,18.6),(66.6,42.6),(57.4,42.6),(56.8,36),(57.8,30),(56.8,24)]),'#bfe0f2','','#2f86e5')     # bebidas
U(R([(58,3),(66,3),(66,16.8),(58,16.8)],2.4),'#ffd3e2','alcatifa','#ef6fa0')     # lazer
U(R([(21,3),(28.8,3),(28.8,12),(26.6,16.8),(24.4,16.8),(23.6,9)]),'#d9cbf3','liso','#7a63c9')     # serviços
exec(open('extras.py').read())
for n,(a,b) in ONDE.items():
    m=Z[n]
    for c in m['chaos']: chaos.append(dict(c,pts=[[x+a,y+b] for x,y in c['pts']],geral=0))
    for w in m['muros']: muros.append(dict(w,pts=[[x+a,y+b] for x,y in w['pts']]))
    for q in m['pecas']: pecas.append(dict(q,x=round(q['x']+a,2),y=round(q['y']+b,2)))
for w in FORA: muro(w)
for w in FECHA: muro(w,'#5f7fb8','chapa')
muro(CERCA,'#9aa0b5','rede'); 
for w in PARQUE: muro(w,'#5f7fb8','rede')
# as peças baixas crescem um pouco no jogo: contar já com isso ao medir
BAIXO=1.7
def grande(q):
    h=IND[q['p']]['v'][q.get('v',0)]['h']*q.get('e',1); cl=IND[q['p']]['classe']
    return dict(q,e=q.get('e',1)*BAIXO/h) if h<BAIXO and cl not in('chao','boneco','parede') and q['p']!='carrinho' else q
def confere():
    P=[(q,Polygon(forma(grande(q)))) for q in pecas if IND[q['p']]['classe'] not in('chao','porta')]; M=[LineString(w['pts']).buffer(.25,cap_style=2) for w in muros]
    for i,(q,g) in enumerate(P):
        if q.get('z')!='u': continue
        L=[]
        for j,(o,h) in enumerate(P):
            if j==i or (o.get('z')=='u' and j<i): continue
            d=g.distance(h)
            if d<1.5 and not(d>=0 and d<.12 and o['p']==q['p'] and o.get('z')=='u' and not g.buffer(-.03).intersects(h)): L.append((round(d,2),o['p'],round(o['x'],1),round(o['y'],1)))
        for h in M:
            d=g.distance(h)
            if d==0 or .75<d<1.3: L.append((round(d,2),'parede'))
        if L: print(q['p'],q['x'],q['y'],L)
def esquema(f):
    from PIL import Image,ImageDraw
    S=15; o=Image.new('RGB',(int(92*S),int(112*S)),'#3b3357'); d=ImageDraw.Draw(o); T=lambda a:((a[0]+1)*S,(90-a[1])*S)
    for c in chaos[1:]: d.polygon([T(a) for a in c['pts']],fill=c['cor'])
    for q in pecas: d.polygon([T(a) for a in forma(grande(q))],fill='#4fb35a' if IND[q['p']]['classe']=='esconde' else '#ff9c3a' if q.get('z')=='u' else '#aeb4c6',outline='#223')
    for w in muros: d.line([T(a) for a in w['pts']],fill='#8a1535',width=6)
    for g in range(0,90,10): d.text(T((g,-12)),str(g),fill='#fff'); d.text(T((-.9,g)),str(g),fill='#fff')
    o.save(f)
if __name__=='__main__':
    confere(); esquema('esquema.png'); print(len(pecas),'pecas',len(muros),'muros',len(chaos),'chaos')
    json.dump(dict(v=1,id='super1',nome='Supermercado',chaos=chaos,muros=muros,pecas=[{k:v for k,v in q.items() if k!='z'} for q in pecas],m=1,transito=TRANSITO,barreiras=BARREIRAS),open('super.json','w'),ensure_ascii=False)
