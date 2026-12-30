import re,json
s=open('peixaria.py').read().split("NM={")[0]; exec(s)
R=lambda x,y,r,n=16:[[round(x+r*math.cos(2*math.pi*k/n),2),round(y+r*math.sin(2*math.pi*k/n),2)] for k in range(n)]
A_=math.radians(-18)
El=lambda a,b,n=28:[[round(CEN[0]+a*math.cos(u)*math.cos(A_)-b*math.sin(u)*math.sin(A_),2),round(CEN[1]+a*math.cos(u)*math.sin(A_)+b*math.sin(u)*math.cos(A_),2)] for u in [2*math.pi*k/n for k in range(n)]]
m=dict(v=1,id='peixe1',nome='Peixaria',chaos=[
 dict(pts=[[-40,-40],[60,-40],[60,60],[-40,60]],cor='#f3d6b6',red=1,tipo=''),
 dict(pts=[list(p) for p in F],cor='#8cc4ee',red=1,tipo='azulejo'),
 dict(pts=El(3.55,2.35),cor='#fff6ea',red=1,tipo='liso'),dict(pts=El(3.3,2.1),cor='#7cc8f0',red=1,tipo='liso')],
 muros=[dict(pts=[list(p) for p in w],cor='#3f95cf',red=1,tipo='azulejo') for w in M],
 pecas=[dict(p=i,v=v,x=x,y=y,r=round(math.radians(r),4),e=1) for n,i,v,x,y,r in P]+[dict(p='boneco-obras',v=0,x=12.2,y=4.4,r=0.4,e=1)],m=1)
json.dump(m,open('peixaria.json','w'),ensure_ascii=False)
