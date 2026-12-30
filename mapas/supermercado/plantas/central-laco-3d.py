import json,math
s=open('central.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely.affinity import scale
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
A,B,C1,C2,N=[Polygon(p).buffer(0) for p in (ESQ,DIR,P1,P2,NO)]
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo='')]; L=lambda q,c,t='liso':chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
OURO,V,V2,V3='#f2b93b','#e2554f','#d2433f','#b93338'
for p in (C1,C2): L(p,OURO); L(p.buffer(-.26),V2,'alcatifa')
for p,c in ((A,(12.4,9)),(B,(12.4,9))):
    L(p,OURO); L(p.buffer(-.28),V,'alcatifa')
    k=p.centroid; from shapely.affinity import scale,translate
    f=scale(p,.62,.5,origin=(k.x,k.y)); L(f,OURO); L(f.buffer(-.16),'#f7dcb4','')  # o lado de dentro da argola: vê-se o chão da loja
# pregas que saem do nó
for s,g in ((-1,(150,204)),(1,(26,-28))):
    for a in g:
        a=D(a); q=Polygon([(12.4+3.0*math.cos(a+w),9+2.6*math.sin(a+w)) for w in (-.07,.07)]+[(12.4+6.2*math.cos(a),9+4.4*math.sin(a))]).intersection(A.union(B)).difference(unary_union([scale(p,.66,.56,origin=(p.centroid.x,p.centroid.y)) for p in (A,B)])); 
        if q.area>.05: L(q.intersection(A.buffer(-.28).union(B.buffer(-.28))),V3)
L(N,OURO); L(N.buffer(-.28),'#f7cf66'); L(N.buffer(-.75),V2,'alcatifa')
m=dict(v=1,id='central1',nome='Zona central',chaos=chaos,muros=[],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='boneco-obras',v=0,x=7,y=9.6,r=.4,e=1)],m=1)
json.dump(m,open('central.json','w'),ensure_ascii=False)
