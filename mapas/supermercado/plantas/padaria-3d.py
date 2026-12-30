import re,json
s=open('padaria.py').read().split("NM={")[0]; exec(s)
R=lambda x,y,r,n=16:[[round(x+r*math.cos(2*math.pi*k/n),2),round(y+r*math.sin(2*math.pi*k/n),2)] for k in range(n)]
A_=math.radians(20)
El=lambda a,b,n=28:[[round(CEN[0]+a*math.cos(u)*math.cos(A_)-b*math.sin(u)*math.sin(A_),2),round(CEN[1]+a*math.cos(u)*math.sin(A_)+b*math.sin(u)*math.cos(A_),2)] for u in [2*math.pi*k/n for k in range(n)]]
P=[p if len(p)==7 else p+(1,) for p in P]
from shapely.geometry import Polygon
def GOMO(k):  # os gomos do croissant, com a crosta à volta
    base=Polygon(F).buffer(-.28); g0=-1+k*33; T=Polygon([pol(O,.01,0)]+[pol(O,14,g0+j*33/8) for j in range(9)]); q=base.intersection(T).buffer(-.05)
    q=max(getattr(q,'geoms',[q]),key=lambda z:z.area); return [[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]
m=dict(v=1,id='padaria1',nome='Padaria',chaos=[
 dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo=''),
 dict(pts=[list(p) for p in F],cor='#b8743a',red=0,tipo='liso')]+[dict(pts=GOMO(k),cor=('#efc27c','#e2ab60')[k%2],red=0,tipo='taco') for k in range(9)],
 muros=[dict(pts=[list(p) for p in w],cor='#e0986a',red=0,tipo='tijolo') for k,w in enumerate(M)],
 pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='boneco-obras',v=0,x=CEN[0]-.2,y=CEN[1]-1.6,r=0.4,e=1)],m=1)
json.dump(m,open('padaria.json','w'),ensure_ascii=False)
