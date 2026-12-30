import json,math
s=open('central.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,Point,box
from shapely.affinity import rotate,translate
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f1dfc8',red=1,tipo='')]; L=lambda q,c,t='liso':chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
A=Polygon(F); L(A,'#c99a5b'); L(A.buffer(-.22,join_style=2),'#f7efe0','')
L(A.buffer(-.8,join_style=2),'#e3cfae'); L(A.buffer(-.95,join_style=2),'#f7efe0','')
C=Point(CEN); L(C.buffer(4.55,24),'#c99a5b'); L(C.buffer(4.38,24),'#f6e7cd')
def estrela(R,r,n,g=0): return Polygon([(CEN[0]+(R if k%2==0 else r)*math.cos(k*math.pi/n+g),CEN[1]+(R if k%2==0 else r)*math.sin(k*math.pi/n+g)) for k in range(2*n)])
L(estrela(4.2,2.5,8,math.pi/8),'#e8c98f'); L(estrela(4.25,2.3,4),'#c8504a'); L(C.buffer(2.5,24),'#c99a5b'); L(C.buffer(2.36,24),'#fbf6ec')
TAP={'quiosque-gelados':('#f7b9cf','#fde3ec'),'quiosque-cafe':('#2f7d6b','#cfe5d8'),'quiosque-flores':('#58b368','#dcf0d6'),'quiosque-telemoveis':('#3b6fd4','#d5e0f8')}
for n,i,v,x,y,r,e in P:
    if i in TAP:
        q=box(-2.05,-2.25,2.05,1.7) if i!='quiosque-telemoveis' else box(-1.95,-1.65,1.95,1.65); f=lambda q:translate(rotate(q,r,origin=(0,0)),x,y); L(f(q.buffer(.25)),TAP[i][0]); L(f(q.buffer(.1)),TAP[i][1])
m=dict(v=1,id='central1',nome='Zona central',chaos=chaos,muros=[],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='boneco-obras',v=0,x=8.6,y=9.2,r=.4,e=1)],m=1)
json.dump(m,open('central.json','w'),ensure_ascii=False)
