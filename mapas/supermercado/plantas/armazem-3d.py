import json,math
s=open('armazem.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,box,LineString
from shapely.affinity import rotate,translate
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f1dfc8',red=1,tipo='')]; L=lambda q,c,t='liso':q.is_empty or chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
B=Polygon(CASA).buffer(0); Y=Polygon(PATIO).buffer(0); L(Y,'#e9dfc6'); L(Y.buffer(-.18,join_style=2),'#8b93a8','cimento'); L(B,'#e3e6ee',''); A='#ffc629'
for k in range(3):  # lugar de cada camião, pintado no pátio
    g=lambda a,b,l,w:Polygon([cais(k,a,l-w),cais(k,b,l-w),cais(k,b,l+w),cais(k,a,l+w)]).intersection(Y); 
    for l in (-1.75,1.75): L(g(.4,8.6,l,.09),'#ffffff')
    L(Polygon([cais(k,-.1,-1.35),cais(k,-.1,1.35),cais(k,-1.7,1.35),cais(k,-1.7,-1.35)]) if k<2 else Polygon(),A,'riscas')
# faixa por onde andam os empilhadores
via=[(.8,11.1),(13.6,11.1),(13.6,3.0),(21.0,3.0),(21.0,8.7),(33.2,8.7),(33.2,12.6)]
def fita(p,w=.07): 
    for a,b in zip(p,p[1:]): L(LineString([a,b]).buffer(w,cap_style=3).intersection(B),A)
fita([(1.1,12.0),(12.9,12.0),(12.9,1.6)]); fita([(1.1,14.3),(8.6,14.3),(12.4,15.1)]); fita([(22.2,3.9),(22.2,12.3),(32.9,12.3)])
L(box(2.6,3.2,13.1-.3,11.5).buffer(0).intersection(B),'#cfd9ee',''); L(box(22.7,5.4,31.2,11.9).intersection(B),'#cfd9ee','')
L(translate(rotate(box(-3.3,-1.3,3.3,1.3),38,origin=(0,0)),17.3,6.0),'#3fa45b'); L(translate(rotate(box(-3.15,-1.15,3.15,1.15),38,origin=(0,0)),17.3,6.0),'#d3ecd3')
L(box(1.2,14.9,8.6,21.0),'#c98a4e'); L(box(1.4,15.1,8.4,20.8),'#e6c08e','madeira')
for x,y in ((17.2,14.4),):  # setas no chão
    pass
m=dict(v=1,id='armazem1',nome='Armazém',chaos=chaos,muros=[dict(pts=[list(p) for p in w],cor='#5f7fb8' ,red=0,tipo='chapa') for w in M],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='cortina-tiras',v=0,x=x,y=y,r=0,e=.93) for x,y in CORT]+[dict(p='boneco-obras',v=0,x=20.0,y=10.6,r=.4,e=1)],m=1)
json.dump(m,open('armazem.json','w'),ensure_ascii=False)
