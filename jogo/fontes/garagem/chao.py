# pinta o chão da garagem (12 x 6,05 unidades) e a fotografia do painel: python3 chao.py <pasta> <mapa.jpg>
import sys,math,random;from PIL import Image,ImageDraw,ImageFilter,ImageChops;import numpy as np
S=sys.argv[1];K=300;W,H=12*K,int(6.05*K);rn=np.random.default_rng(5);rd=random.Random(5)
def ruido(esc,oit=4,sem=0):
    r=np.random.default_rng(sem);o=np.zeros((H,W));a=1;t=0
    for i in range(oit):
        n=max(2,int(6.05/esc*2**i)+2);m=max(2,int(12/esc*2**i)+2);im=Image.fromarray((r.random((n,m))*255).astype('uint8')).resize((W,H),Image.BICUBIC);o+=np.asarray(im)/255*a;t+=a;a*=.5
    return o/t
lis=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
P=lambda x,y:((x+6)*K,(3.05-y)*K)
cor=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
base=cor('#a39a9f')[None,None]+(ruido(1.6,3,1)[...,None]-.5)*np.array([46,42,34])+(ruido(.22,3,2)[...,None]-.5)*18
# lajes de betão, cada uma com o seu tom
yy,xx=np.mgrid[0:H,0:W];X=xx/K-6;Y=3.05-yy/K;L=1.5;ix=np.floor((X+.75)/L).astype(int);iy=np.floor((Y+.72)/L).astype(int);tom=np.sin(ix*12.9+iy*78.2)*43758.5;tom=tom-np.floor(tom);base+=(tom[...,None]-.5)*13
def tinta(c,masc,op): global base;m=(masc*op)[...,None];base=base*(1-m)+cor(c)*m
def des(f,b=0,s=2):
    im=Image.new('L',(W,H),0);f(ImageDraw.Draw(im));return np.asarray(im.filter(ImageFilter.GaussianBlur(b)) if b else im)/255.
gasta=lis(.40,.56,ruido(.30,5,3)*.72+ruido(.05,2,4)*.28)
# estrela do Bulha! pintada à volta da base
def estrela(R,r):
    p=[];q=random.Random(9)
    for i in range(36): a=i/36*2*math.pi+.03;k=(R*(1+q.uniform(-.05,.08)) if i%2 else r);p.append(P(math.cos(a)*k,math.sin(a)*k))
    return p
tinta('#f2e4cc',des(lambda d:d.polygon(estrela(1.22,.97),fill=255),1.2),.80*(.30+.70*gasta))
tinta('#d5402e',des(lambda d:d.polygon(estrela(1.13,.90),fill=255),1.2),.93*(.35+.65*gasta))
# linhas amarelas de estacionamento e zona riscada em frente ao portão
def faixa(x0,y0,x1,y1,e): 
    a=math.atan2(y1-y0,x1-x0);dx,dy=-math.sin(a)*e/2,math.cos(a)*e/2;return [P(x0+dx,y0+dy),P(x1+dx,y1+dy),P(x1-dx,y1-dy),P(x0-dx,y0-dy)]
g2=lis(.36,.55,ruido(.25,5,8)*.7+ruido(.04,2,9)*.3)
for F in ((-1.86,2.95,-1.86,-3,.09),(1.14,2.95,1.14,1.62,.09),(1.14,-1.35,1.14,-3,.09),(2.95,2.3,2.95,-3,.09),(-3.6,2.3,-3.6,-3,.09)): tinta('#f0b429',des(lambda d:d.polygon(faixa(*F),fill=255),1),.92*(.25+.75*g2))
def riscas(d):
    for i in range(-3,14): x=-1.86+i*.36;d.polygon([P(x,2.38),P(x+.16,2.38),P(x+.16+.5,2.88),P(x+.5,2.88)],fill=255)
z=des(riscas,1)*((X>-1.80)&(X<1.08));tinta('#f0b429',z,.85*(.2+.8*g2))
# manchas de óleo, marcas de pneu
def mancha(x,y,r,s):
    d=np.hypot((X-x),(Y-y)*1.15)+(ruido(.5,3,s)-.5)*r*1.1;return 1-lis(r*.55,r,d)
for x,y,r,s,o in ((1.7,-.5,.42,21,.42),(-2.3,.75,.5,22,.40),(.75,2.05,.30,23,.35),(3.4,1.3,.5,24,.35),(-.9,-1.35,.28,25,.28)): tinta('#3d3650',mancha(x,y,r,s),o)
for dx in(0,.62): tinta('#40394f',des(lambda d:d.line([P(-1.15+dx+.10*math.sin(t*.25),2.9-t*.12) for t in range(40)],fill=255,width=int(.13*K),joint='curve'),7),.20*(.3+.7*gasta))
# juntas e fendas
j=np.minimum(np.abs(((X+.75)/L)%1-.5),1);jx=.5-np.abs(((X+.75)/L)%1-.5);jy=.5-np.abs(((Y+.72)/L)%1-.5);d=np.minimum(jx,jy)*L;tinta('#4a4259',1-lis(.006,.014,d),.85);tinta('#b5aec2',(1-lis(.014,.028,d))*lis(.012,.016,d),.35)
def fenda(x,y,a,n,e,q,ram=True):
    pts=[(x,y)]
    for i in range(n): a+=q.uniform(-.55,.55);x+=math.cos(a)*.085;y+=math.sin(a)*.085;pts.append((x,y))
    def f(d,o=0):
        for i in range(n): w=max(1,int(e*K*(1-i/n)**.7));d.line([P(*pts[i]),P(*pts[i+1])],fill=255,width=w)
    m=des(f,.8);tinta('#c3bccd',np.roll(m,3,0),.45);tinta('#352d45',m,.9)
    if ram and n>5: fenda(*pts[n//2],a+q.choice((-1,1)),n//2,e*.7,q,False)
q=random.Random(12)
for F in ((1.35,.35,-.5,11,.022),(-1.5,-.95,2.6,10,.020),(-2.6,1.6,.6,9,.018),(2.4,1.75,3.6,9,.018),(.55,-1.25,-1.1,8,.018),(3.8,-.4,2.2,10,.02)): fenda(*F,q)
Image.fromarray(np.clip(base,0,255).astype('uint8')).save(S+'/chao.png')
oleo=sum(mancha(*a[:4]) for a in((1.7,-.5,.42,21),(-2.3,.75,.5,22),(3.4,1.3,.5,24)));Image.fromarray((np.clip(.62+(ruido(.4,3,31)-.5)*.35-oleo*.34,.2,.95)*255).astype('uint8')).save(S+'/chao-rug.png')
m=Image.open(sys.argv[2]).convert('RGB');m=m.resize((400,int(400*m.height/m.width)));f=Image.new('RGB',(440,360),'#f6f1e6');h=min(280,m.height);f.paste(m.crop((0,(m.height-h)//2,400,(m.height+h)//2)),(20,20));f.save(S+'/foto.png')
