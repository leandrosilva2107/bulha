import re,json
s=open('p.py').read().split("NM={")[0]; exec(s)
R=lambda x,y,r,n=16:[[round(x+r*math.cos(2*math.pi*k/n),2),round(y+r*math.sin(2*math.pi*k/n),2)] for k in range(n)]
m=dict(v=1,id='fruta1',nome='Zona da fruta',chaos=[
 dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo=''),
 dict(pts=[list(p) for p in F],cor='#d8ecaa',red=1,tipo='azulejo'),
 dict(pts=R(8.2,7.4,2.7),cor='#d8ecaa',red=1,tipo='liso')],
 muros=[dict(pts=[list(p) for p in w],cor='#a5642f',red=1,tipo='madeira') for w in M],
 pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=1) for n,i,v,x,y,r in P]+[dict(p='boneco-obras',v=0,x=10.9,y=4,r=0.4,e=1)],m=1)
json.dump(m,open('fruta.json','w'),ensure_ascii=False)
