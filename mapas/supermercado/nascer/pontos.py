import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,numpy as np
from PIL import Image,ImageDraw,ImageFont
im=Image.open(RAIZ+'mapas/supermercado/inteiro/fotos/supermercado-inteiro-2.jpg').convert('RGB'); k=im.size[0]/783
a=[(0,0),(6075,0),(6075,7131),(0,7131)]; b=[(20,65),(769,65),(805,881),(-18.4,881)]
M=[];v=[]
for (x,y),(X,Y) in zip(a,b): M+=[[x,y,1,0,0,0,-X*x,-X*y],[0,0,0,x,y,1,-Y*x,-Y*y]]; v+=[X,Y]
h=np.linalg.solve(np.array(M,float),v)
def pr(x,y): w=h[6]*x+h[7]*y+1; return (h[0]*x+h[1]*y+h[2])/w*k,(h[3]*x+h[4]*y+h[5])/w*k
D=json.load(open('nasce.json')); C={'A':'#ffd21f','B':'#ffd21f','PR':'#ffd21f'}
for n,o in(('A','nascer-espalhados'),('B','nascer-a-volta'),('PR','nascer-aos-pares')):
    q=im.copy(); d=ImageDraw.Draw(q); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',44)
    for i,p in enumerate(D[n]):
        x,y=pr(*p); r=44; d.ellipse((x-r-6,y-r-6,x+r+6,y+r+6),fill='#2b1233'); d.ellipse((x-r,y-r,x+r,y+r),fill='#ffd21f'); d.text((x,y),str((i//2 if n=='PR' else i)+1),fill='#2b1233',font=f,anchor='mm')
    q=q.crop((0,150,q.size[0],2230)); q.thumbnail((1400,1400)); q.save('/root/w/%s.jpg'%o,quality=88)
