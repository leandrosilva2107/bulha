import json,math
s=open('roupa.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,box,Point
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f1dfc8',red=1,tipo='')]; L=lambda q,c,t='liso':q.is_empty or chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
B=Polygon(F).buffer(.7).buffer(-.7); L(B,'#c9c0e7','azulejo')
prova=box(15.0,1,21,11.6).intersection(B); L(prova,'#7a56c8'); L(prova.buffer(-.16,join_style=2),'#b9a3ea','alcatifa')
fila=box(2.6,1.6,13.2,8.3).buffer(-.6).buffer(.6)
roda=Point(*CEN).buffer(2.75,12); L(roda,'#7a56c8'); L(roda.buffer(-.18),'#d9cbf3'); L(roda.buffer(-1.0),'#c3aeea')
caixa=Point(18.75,20.7).buffer(2.9,12).intersection(B); L(caixa,'#e6c08e','madeira')
m=dict(v=1,id='roupa1',nome='Roupa',chaos=chaos,muros=[dict(pts=[list(p) for p in w],cor='#7a63c9',red=0) for w in M],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='carrinho',v=0,x=17.9,y=8.6,r=-.5,e=1),dict(p='boneco-obras',v=0,x=10.5,y=9.6,r=.4,e=1)],m=1)
json.dump(m,open('roupa.json','w'),ensure_ascii=False)
