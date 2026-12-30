import json,math
s=open('caixas.py').read().split("NM={")[0]; exec(s)
from shapely.geometry import Polygon,box
from shapely.affinity import rotate,translate
r2=lambda q:[[round(x,2),round(y,2)] for x,y in q.exterior.coords[:-1]]; maior=lambda q:max(getattr(q,'geoms',[q]),key=lambda z:z.area)
chaos=[dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f1dfc8',red=1,tipo='')]; L=lambda q,c,t='liso':q.is_empty or chaos.append(dict(pts=r2(maior(q)),cor=c,red=0,tipo=t))
A=Polygon(F).buffer(0); L(A,'#8f9bc4'); D=A.buffer(-.2,join_style=2); L(D,'#f7f3ea','')
L(box(1.6,2,26.4,4.0).intersection(D),'#d9e1f2',''); 
for x in (8,19.2): L(box(x-2.4,.2,x+2.4,4.4).intersection(A),'#5a6788','cimento')
fat=lambda a,b,r0,r1:Polygon(arco(r1,a,b)+arco(r0,b,a))
for (a,c,k) in ((-24.5,'#f6bdb5','#e8433a'),(-2.5,'#bcd9f7','#2f86e5'),(18,'#c0e4c6','#3fa45b')):
    L(fat(a-7.6,a+7.6,11.6,22.0).intersection(D),k); L(fat(a-7.1,a+7.1,11.85,21.75).intersection(D),c)
    for d in (-5.6,5.6):  # setas a apontar para a saída
        for R in (20.3,19.4,12.8):
            q=Polygon([leq(R,a+d-1.1),leq(R-.55,a+d),leq(R,a+d+1.1),leq(R+.32,a+d+1.1),leq(R-.2,a+d),leq(R+.32,a+d-1.1)]).buffer(0); L(q.intersection(D),'#ffffff')
L(box(20.6,4.6,26.2,11.0).buffer(-.1).buffer(.1).intersection(D),'#7a63c9'); L(box(20.85,4.85,25.95,10.75).intersection(D),'#d9cff5')
L(box(0,3.3,3.9,9.9).intersection(D),'#2f86e5'); L(box(0,3.55,3.65,9.65).intersection(D),'#cfe3fa')
for y in (5.7,6.6): L(box(.2,y,3.5,y+.12).intersection(D),'#ffffff')
m=dict(v=1,id='caixas1',nome='Caixas',chaos=chaos,muros=[dict(pts=[list(p) for p in w],cor='#2f7de0',red=0,tipo='vidro') for w in M],pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='porta',v=0,x=x,y=y,r=0,e=.95) for x,y in PORTAS]+[dict(p='boneco-obras',v=0,x=10.2,y=8.0,r=.4,e=1)],m=1)
json.dump(m,open('caixas.json','w'),ensure_ascii=False)
