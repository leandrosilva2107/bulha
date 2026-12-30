import json,math
s=open('jardim.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,LineString
P=[p if len(p)==7 else p+(1,) for p in P]; f=Polygon(F).buffer(0); r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]
maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
dentro=maior(f.buffer(-.3)); chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo=''),dict(pts=r2(f),cor='#4f9a3a',red=0,tipo='liso')]
# gomos entre nervuras, em dois verdes
k=0
for s in (1,-1):
    U=[-6,3.4,6.8,10.8,14.2,17.4,26] if s>0 else [-6,2.9,6.8,11.2,15.2,18.2,26]
    for i,(a,b) in enumerate(zip(U,U[1:])):
        g=lambda u,d:fo(u+d*math.cos(D(IN)),s*d*math.sin(D(IN)))
        q=Polygon([g(a,d) for d in (0,2,4,6,8,10)]+[g(b,d) for d in (10,8,6,4,2,0)]).buffer(0).intersection(dentro)
        if q.area>.4: chaos.append(dict(pts=r2(maior(q.buffer(-.04))),cor=('#8fd05f','#7cc250')[(i+(s<0))%2],red=0,tipo='relva'))
mid=lambda e,c,t:chaos.append(dict(pts=r2(maior(Polygon([fo(u,-w(u)*e) for u in us]+[fo(u,w(u)*e) for u in us[::-1]]).buffer(0).intersection(f.buffer(.6)))),cor=c,red=0,tipo=t))
us=[-1.5+k*.5 for k in range(47)]; w=lambda u:1.25*(1-.62*max(0,u/Lf)**1.4)
mid(1.16,'#c9b98f','liso'); mid(1,'#efe3c6','pedra')
m=dict(v=1,id='jardim1',nome='Jardim',chaos=chaos,muros=[dict(pts=[list(p) for p in w_],cor='#f4ead6',red=0,tipo='madeira') for w_ in M],
 pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='boneco-obras',v=0,x=CEN[0]+1,y=CEN[1],r=.4,e=1)],m=1)
json.dump(m,open('jardim.json','w'),ensure_ascii=False)
