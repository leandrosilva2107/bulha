import re,json
s=open('talho.py').read().split("NM={")[0]; exec(s)
R=lambda x,y,r,n=16:[[round(x+r*math.cos(2*math.pi*k/n),2),round(y+r*math.sin(2*math.pi*k/n),2)] for k in range(n)]
A_=math.radians(20)
El=lambda a,b,n=28:[[round(CEN[0]+a*math.cos(u)*math.cos(A_)-b*math.sin(u)*math.sin(A_),2),round(CEN[1]+a*math.cos(u)*math.sin(A_)+b*math.sin(u)*math.cos(A_),2)] for u in [2*math.pi*k/n for k in range(n)]]
P=[p if len(p)==7 else p+(1,) for p in P]
m=dict(v=1,id='talho1',nome='Talho',chaos=[
 dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo=''),
 dict(pts=[list(p) for p in F],cor='#ea8a80',red=0,tipo='xadrez'),
 dict(pts=[list(p) for p in FR],cor='#c9e8f7',red=0,tipo='')],
 muros=[dict(pts=[list(p) for p in w],cor='#d8434a' if k<1 else '#b4d3e6',red=0,tipo='riscas' if k<1 else 'chapa') for k,w in enumerate(M)],
 pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=e) for n,i,v,x,y,r,e in P]+[dict(p='boneco-obras',v=0,x=12.4,y=4.2,r=0.4,e=1)],m=1)
json.dump(m,open('talho.json','w'),ensure_ascii=False)
