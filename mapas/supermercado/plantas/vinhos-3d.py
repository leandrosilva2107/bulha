import json,math
s=open('vinhos.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,box,Point,LineString
from shapely.affinity import rotate,translate
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f1dfc8',red=1,tipo='')]; L=lambda q,c,t='liso':q.is_empty or chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
B=Polygon(F).buffer(-.8).buffer(.8); L(B,'#8a4f2a'); L(B.buffer(-.2),'#b9773f','taco')
prova=Point(9.0,17.4).buffer(2.5,12); L(prova,'#6d1f3a'); L(prova.buffer(-.18),'#a83a58'); L(prova.buffer(-.75),'#8f2a48')
L(translate(rotate(box(-3.1,-1.15,3.1,1.15),77,origin=(0,0)),4.9,4.6),'#6d1f3a'); L(translate(rotate(box(-2.95,-1.0,2.95,1.0),77,origin=(0,0)),4.9,4.6),'#a83a58')
m=dict(v=1,id='vinhos1',nome='Vinhos',chaos=chaos,muros=[dict(pts=[list(p) for p in w],cor='#a5642f',red=0,tipo='madeira') for w in M],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='carrinho',v=0,x=13.4,y=8.9,r=-.5,e=1),dict(p='boneco-obras',v=0,x=7.6,y=14.6,r=.4,e=1)],m=1)
json.dump(m,open('vinhos.json','w'),ensure_ascii=False)
