# Escultura 3D do lobisomem: o lobo depois de se transformar. Esguio, de cintura fina, braços compridos e patas de trás de lobo (calcanhar no ar). Mesmos nomes de ossos do lobo. Gera lobis.js
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); E=sys.modules["esculpe"]=importlib.import_module("obras-esculpe")
from esculpe import *
FUR,FUR2,CLARO,CINZA,OSSO='#386380','#1c3447','#6ba0bd','#d3e3ea','#fff1d6'
lado=lambda L:L+[(n[:-1]+'D',(q[:-1]+'D') if q[-1]=='E' and q!='E' and q in [m for m,_,_ in L] else q,(-c[0],c[1],c[2])) for n,q,c in L]
E.OSSOS=[('raiz',None,(0,0,0)),('anca','raiz',(0,46,0)),('peito','anca',(0,57,0)),('cabeca','peito',(0,83,3)),('boca','cabeca',(0,87,7)),('rabo1','anca',(0,48,-7)),('rabo2','rabo1',(0,45,-19)),('rabo3','rabo2',(0,46,-32))]+lado([('orelhaE','cabeca',(7.5,101,-1)),('sobE','cabeca',(6,97,13)),('palpE','cabeca',(6,94,13)),
 ('bracoE','peito',(14.5,73,0)),('anteE','bracoE',(33,72.5,0)),('maoE','anteE',(54,72,0)),('dedosE','maoE',(63,72,0)),('coxaE','anca',(7,44,0)),('canelaE','coxaE',(9.5,30,7)),('peE','canelaE',(11,17,-7))])
E.OSSOS.sort(key=lambda o:0) ; E.NO={n:i for i,(n,_,_) in enumerate(E.OSSOS)}
tile=lambda s,p:np.tile(hx(s),(len(p),1))
def cad(p,P,k=1.5):
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
def tufos(p,L,k=1.2):
    d=None
    for a,b,r in L: q=cone(p,a,b,r,.6); d=q if d is None else smin(d,q,k)
    return d
def pelo(p,c): # riscas finas no pelo, para não ficar liso
    return madeixa(p,c)
def zig(u): return np.abs((u%1)-.5)*2 # recorte em bicos
def madeixa(p,c,k=1.): # fiadas de pontas de pelo viradas para baixo, com a sombra por baixo de cada fiada
    a=np.arctan2(X(p),Z(p)+.01)*np.sqrt(X(p)**2+Z(p)**2+9); f=Y(p)/7.4+.62*zig(a/6.2)+.15*np.sin(a*.33); v=f%1; return mix(mix(c,hx(FUR2),ss(.72,.98,v)*.62*k),hx(CLARO),ss(.02,.12,v)*ss(.42,.12,v)*.34*k)
# cabeça estreita, focinho comprido
def cran(p): return smin(smin(ell(p,(0,93,1),(12.2,11.2,13.5)),ell(ab(p),(6.4,98,11),(5.2,2.7,4.6)),3),cone(p,(0,90,8),(0,88.6,31),7.6,4.1),4.5)
# rugas do focinho a rosnar, arcada por cima dos olhos e maçãs do rosto
_cran0=cran
def cran(p):
    q=ab(p); d=smin(_cran0(p),cad(q,[(2.6,97,12.2,2.2),(8,99.4,10.2,2.6),(12,101,4,1.6)]),2); d=smin(d,ell(q,(7.4,88.6,9),(4.6,3.4,5.2)),2.4)
    for z in (17.5,20.7,23.9): d=smin(d,cad(q,[(.5,93.8-(z-17.5)*.28,z,1.05),(3.2,91.8-(z-17.5)*.25,z-1.4,.8),(4.6,89.6-(z-17.5)*.2,z-1.2,.3)]),.7)
    d=smin(d,ell(q,(1.6,89.2,30.6),(2.2,2,2.4)),1.2); return smin(d,tufos(p,[((0,103,4),(1.5,113.5,1.5),3.2),((3,103,2),(6.2,110.5,-2),2.8),((-3,103,2),(-4.6,111.5,-1),2.8)]),2)
def cCr(p):
    x=np.abs(X(p)); y=Y(p); z=Z(p); c=madeixa(p,tile(FUR,p),.55); c=mix(c,hx(FUR2),ss(97,104,y)*.55); f=ss(2,6,z)
    m=ss(1.08,.94,np.sqrt(((x-6.4)/7.6)**2+((y-92.4)/(7.4+1.7*zig(x/3.1+.2)))**2))*ss(1.2,2.8,x+(97-y)*.25)*ss(97.6,95.6,y); c=mix(c,hx(CINZA),m*f*.92)     # máscara clara com o recorte em bicos
    c=mix(c,hx(CINZA),ss(11,15,z)*ss(93.4,91,y)); c=mix(c,hx('#ffffff'),ss(14,20,z)*ss(88.6,87,y)*.5)
    c=mix(c,hx(FUR2),ss(2.5,1.5,x)*ss(12,16,z)*ss(89.4,90.8,y)*.92)
    for k in (18.9,22.1,25.2): c=mix(c,hx(FUR2),ss(.62,.2,np.abs(z-k+x*.34))*ss(5.4,4,x)*ss(88.6,90,y)*.75)                                    # sombra das rugas
    for a,b in ((86.9,24.5),(88,22),(86.7,20.5)): c=mix(c,hx(FUR2),ss(.85,.4,np.sqrt((y-a)**2+(z-b)**2))*ss(2,3,x)*.9)                             # pintas dos bigodes
    c=mix(c,hx('#0f1a26'),np.exp(-(((x-6)/5.3)**2+((y-94.2-.12*(x-6))/3.9)**2)**2)*ss(6,10,z))
    for k in (-1.8,1.8): c=mix(c,hx('#ff7a2c'),ss(.75,.35,np.abs(X(p)+6+k-.22*(y-98)))*ss(87,89,y)*ss(108,105,y)*ss(3,6,z))
    return c
def gengi(p): q=ab(p); return smin(cad(q,[(1,86.4,31.6,1.1),(3.6,86.4,28,1.15),(5,86.4,20,1.2),(6,86.6,13,1.2)]),cad(q,[(.8,84.9,27.6,1),(3.2,85,23,1.05),(4.6,85,14,1.1)]),.3)
def queix(p): return smin(cone(p,(0,85.5,7),(0,83.2,27.5),5.4,2.9),tufos(p,[((5,84,9),(8.5,76.5,7),2.6),((-5,84,9),(-8.5,76.5,7),2.6),((0,83,22),(0,75,24.5),2.5),((2.6,83,16),(4,75.5,16.5),2.4),((-2.6,83,16),(-4,75.5,16.5),2.4)]),1.6)
def dC(p):
    q=ab(p); d=cad(q,[(3.1,87,29.4,1.5),(3.3,82.6,30.2,1),(3.3,78.8,29.4,.25)])
    for x,z,h in ((1.1,32,2.4),(4.3,24.5,3.2),(5.1,20,3.9),(5.9,15.4,3)): d=np.minimum(d,cad(q,[(x,86.6,z,1.05),(x+.1,85.6-h,z-.2,.2)]))
    return d
def dB(p):
    q=ab(p); d=cad(q,[(2.4,84,26.2,1.3),(2.6,86.4,27,.9),(2.6,88,26.8,.2)])
    for x,z,h in ((3.6,21.6,2.6),(4.3,17,2.8),(4.7,12.6,2.4)): d=np.minimum(d,cad(q,[(x,85,z,.95),(x,85.8+h,z,.2)]))
    return d
def orel(P):
    def f(p):
        d=cad(p,P,2); Q=[(x,y,z+.9*r,r*.62) for x,y,z,r in P]; return smax(d,-cad(p,Q,2),.6)
    return f
OE=[(7.4,100,-1,4.9),(10.5,109,-6,3.8),(14,119,-13,.6)]; OD=[(-7.4,100,-1,4.9),(-11,110,-5.5,3.9),(-16.5,115.5,-8,2.4),(-21.5,111.5,-7,.6)]
def cOr(P): return lambda p:mix(tile(FUR2,p),hx('#8b5a5e'),ss(1.4,.2,cad(p,[(x,y,z+.9*r,r*.62) for x,y,z,r in P],2)))
def patil(p): return tufos(ab(p),[((9.5,95,2),(19,99,-9),3.6),((10,91,2),(21,90,-7),3.9),((8.5,86.5,2),(18,80,-3),3.8),((6,84,1),(11.5,74,1),3.6),((9.6,93,5.5),(16.8,95.5,0),2.7),((9.4,89,6),(17,86,.5),2.9),((8.2,85.4,6.4),(13.6,78,3),2.8)],1.1)
pontas=lambda a,b,base=FUR:(lambda p:mix(pelo(p,tile(base,p)),hx(CINZA),ss(a,b,np.abs(X(p)))))
# crista: pelo eriçado da nuca até ao fundo das costas
def crista(p):
    L=[]
    for y,z,r,h in ((102,-7,5.2,14),(93,-10,6.4,17),(82,-10,6.4,17),(71,-10.5,6,15),(60,-8,4.8,11)): L.append(((0,y,z),(0,y+h*.45,z-h),r))
    for y,z,r,h in ((94,-8,5.2,12),(82,-8,5.8,13),(70,-9,5,11)): L+=[((5.5,y,z),(10.5,y+h*.3,z-h),r),((-5.5,y,z),(-10.5,y+h*.3,z-h),r)]
    return smin(tufos(p,L,1.6),smin(cone(p,(0,92,-3),(0,76,-3),8.5,9),cone(p,(0,76,-6),(0,56,-4),7.5,4.5),3),2.5)
def cCri(p): return mix(mix(pelo(p,tile(FUR,p)),hx(CLARO),ss(-11,-17,Z(p))),hx(CINZA),ss(-18,-22,Z(p)+.25*np.abs(X(p))))
# tronco em V: peito largo, cintura de vespa
def tron(p):
    q=ab(p); d=smin(ell(p,(0,69,0),(14.2,9.6,9.6)),ell(q,(6,71.5,6),(6.4,4.6,4.4)),2.6); d=smin(d,cone(p,(0,63,.5),(0,50,0),8.6,6.4),5); d=smin(d,ell(p,(0,46.5,0),(9,5.8,7)),4)
    d=smin(d,ell(q,(14,73.5,0),(6.4,5.6,5.8)),2.6)
    for y in (61.5,57,52.8): d=smin(d,ell(q,(2.5,y,6.6-(61.5-y)*.06),(2.9,2.1,2.4)),.7)
    for k in range(3): d=smin(d,cad(q,[(6.2,64.5-k*3.6,6.1-k*.3,1.3),(9.2,62.2-k*3.3,3.2,1.2),(10,60.6-k*3,-.5,.5)]),1.) # costelas
    d=smin(d,ell(q,(5.4,51.8,4.6),(2.2,4.6,1.8)),1.1)
    d=smin(d,tufos(q,[((14,77,-1),(20.5,85,-5),3.4),((17,74.6,-3),(24,80.5,-9),3.2),((13,77,2.4),(17.6,85.4,.6),2.8)]),1.6)
    return d
def cTr(p):
    c=pelo(p,tile(FUR,p)); x=np.abs(X(p)); f=ss(2,6,Z(p)); c=mix(c,hx('#7d9bab'),f*ss(9.5,6,x+.12*np.abs(Y(p)-68))*.85)
    for k in (0,3.1,6.2): # três riscos de uma luta antiga, no peito
        u=X(p)+7.6-k*.95+(Y(p)-70)*.42; c=mix(c,hx('#e8b9a6'),f*ss(.62,.24,np.abs(u))*ss(63.5,65,Y(p)-k*.3)*ss(76.5,74.5,Y(p)-k*.3))
    c=mix(c,hx(FUR2),ss(1,.3,np.abs(x-10.2-.2*(66-Y(p))-1.1*zig(Y(p)/4.2)))*f*.55)
    return mix(c,hx(FUR2),f*np.maximum(ss(.8,.2,x)*ss(76,70,Y(p)),np.maximum.reduce([ss(.7,.1,np.abs(Y(p)-y))*ss(5.5,4,x) for y in (66.6,59.3,55)]))*.55)
def pT2(p): t=ss(50,58,Y(p)); return W(p,anca=1-t+1e-6,peito=t)
def gola(p): # pelo do pescoço e do peito, curto e afiado
    L=[]
    for i,a in enumerate(np.linspace(-2.1,2.1,7)): s,c=np.sin(a),np.cos(a); L.append(((s*8,80,1+c*6),(s*(14.5+(i%2)*2),70-(i%2)*4+4*abs(a)/2.2,1+c*12.5),3.9))
    for i,a in enumerate(np.linspace(-1.75,1.75,8)): s,c=np.sin(a),np.cos(a); L.append(((s*8,85,1+c*6),(s*(12.8+(i%2)*1.4),76-(i%2)*2.4,1+c*12.4),3.1))
    L+=[((0,78,7),(.6,60.5,11.6),3.4),((3.4,78,6.6),(4.2,64.5,11.4),3.),((-3.4,78,6.6),(-3.6,63.8,11.4),3.)]
    return smin(tufos(p,L,1.),cone(p,(0,88,1),(0,77,0),7.6,9),2.2)
def cGo(p): r=np.sqrt(X(p)**2+Z(p)**2); return mix(mix(pelo(p,tile(FUR,p)),hx(CLARO),ss(8,11,r)),hx(CINZA),np.maximum(ss(11.8,14.2,r),ss(70,64,Y(p))))
# calções: só restam trapos
def trapo(p):
    a=np.arctan2(X(p),Z(p)); z=np.abs(((a*3.5/np.pi+.13)%1)-.5)*2; q=ab(p); d=smin(ell(p,(0,46.5,0),(10.8,7.4,8.8)),cone(q,(6.8,45,0),(9.2,35,3.2),8.6,8.2),2.5)
    return smax(smax(d,34.5+8*z+1.5*np.sin(a*5)-Y(p),.7),Y(p)-50.5,.9)
def pTr(p): x=X(p); l=ss(-3,3,x); d=ss(44,36,Y(p))*ss(1,5,np.abs(x))*.9; return W(p,anca=1-d+1e-6,coxaD=d*(1-l),coxaE=d*l)
def cos_(p): a=np.arctan2(X(p),Z(p)); return smax(trapo(p)-.95-.35*np.cos(a*34),np.abs(Y(p)-49.1)-1.5,.5)
def laco(p):
    z=11.6; d=ell(p,(0,48.4,z+.6),(1.7,1.5,1.5))
    for k in (-1,1):
        o=[(k*1,48.6,z,.75),(k*4,51.4,z+1.2,.8),(k*6.4,50,z+.8,.8),(k*5.2,47.6,z+.6,.75),(k*1,48,z,.7)]; d=np.minimum(d,cad(p,o,.5)); d=np.minimum(d,cad(p,[(k*.8,48,z+.3,.75),(k*2.2,44,z+1.3,.75),(k*2.8-.4,40.4+k*.8,z+1.6,.95)],.5))
    return d
def remen(p): q=p-A((-7.6,43.2,0)); return smax(trapo(p)-.55,np.maximum(np.maximum(np.abs(X(q)*.96+Y(q)*.28)-3.1,np.abs(Y(q)*.96-X(q)*.28)-2.7),-Z(p)),.35)
def pontos(p):
    q=p-A((-7.6,43.2,0)); u=X(q)*.96+Y(q)*.28; v=Y(q)*.96-X(q)*.28; e=np.abs(np.maximum(np.abs(u)-3.1,np.abs(v)-2.7))-.95; t=np.where(np.abs(u)-3.1>np.abs(v)-2.7,v,u); return np.maximum(np.maximum(trapo(p)-.95,-Z(p)),np.maximum(e,np.abs((t+.9)%1.8-.9)-.36))
# pernas dos calções: um tubo de pano à volta de cada coxa, com a bainha rasgada em bicos
def ptubo(p): return cad(p,[(7.2,45,-.4,8.4),(8.6,37,2.8,8.3),(9.3,31,5.8,7.6)],3)
def perna(p):
    q=p-A((8.8,0,2.6)); a=np.arctan2(X(q),Z(q)); h=32.2+4.6*zig(a*7/(2*np.pi)+.1)+1.3*np.sin(a*2+.6); d=ptubo(p)+.35*np.cos(a*9)*ss(41,33,Y(p))*.7
    return smax(smax(np.maximum(d,-(d+1.5)),h-Y(p),.5),Y(p)-46.5,.8)
def pPn(p): t=ss(47,40,Y(p)); return W(p,anca=1-t+1e-6,coxaE=t)
BP=[(12.6,41.5,8),(8,37.5,11),(15.6,37,3),(14.5,42,-4),(9,38,-6),(4.4,40.5,9.5)]
def bolp(p):
    d=np.full(p.shape[:-1],99.)
    for c in BP: n=A(c,float)-A((8.4,c[1],2.)); n=n/np.linalg.norm(n); e=p-A(c,float); u=e@n; d=np.minimum(d,np.sqrt(np.maximum((e*e).sum(-1)-u*u,0))-1.7+np.maximum(np.abs(u)-5,0))
    return smax(ptubo(p)-.55,d,.25)
BO=[(0,43.5,9),(5.5,48,8),(10.5,43,5),(6,40.5,10),(12.5,47,-1),(9,45,-7),(3,48,-8.5),(14,40,1),(0,41,-9)]
def bol(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for c in BO: d=np.minimum(d,ln((q-A(c,float))*A((1,1,.3)))-1.7)
    return smax(trapo(p)-.35,d,.25)
# pernas: coxa forte, canela fina para trás, calcanhar no ar
def coxa(p): return smin(cad(p,[(7.2,44,-.5,7.2),(8.6,37,3,6.8),(9.5,30,7,5.3)],3),tufos(p,[((10,31,3),(14.6,23.5,-2),3),((9.6,31,6.5),(11.6,22.6,9.6),2.8),((11,31,5),(15.4,24.6,5),2.6),((8.6,31,5),(5,24.4,6),2.4)]),1.2)
def canela(p): return smin(cad(p,[(9.6,29,6.4,3.9),(10.4,24,0,4.1),(11,17,-7,2.9)],2.5),tufos(p,[((10.6,23,-3),(12,24.5,-12),2.6),((10.8,19,-6),(12,20,-14.5),2.4),((12.6,22,-3.4),(16.4,16,-6),2.2),((10.4,27,2),(12.4,28.5,-7.6),2.6),((9,20.5,-3),(6.4,14.5,-6),2.1)]),1.1)
def pCo(p): t=ss(34,28,Y(p)); return W(p,coxaE=1-t+1e-6,canelaE=t)
def pCa(p): t=ss(20,15.5,Y(p)); return W(p,canelaE=1-t+1e-6,peE=t)
def pata(p):
    d=cad(p,[(11,17,-7,3),(11.6,10,-2.5,2.9),(12,5,3.5,3.9)],2)
    for x in (-3.9,0,3.9): d=smin(d,cad(p,[(12+x*.6,5,5,3.1),(12+x*1.25,4.8,11,2.9),(12+x*1.45,3.2,14.5,2.3)]),1.2)
    return smax(d,.2-Y(p),.8)
def unhP(p):
    d=None
    for x in (-3.9,0,3.9): q=cad(p,[(12+x*1.45,4.6,14.6,1.7),(12+x*1.6,4,18.5,1.2),(12+x*1.7,.8,21.5,.25)]); d=q if d is None else np.minimum(d,q)
    return d
# braços compridos e finos, mãos de garras longas (costas da mão para cima, dedos para fora)
def braco(p): return smin(cad(p,[(14,73,0,5.4),(23,73.4,0,5.2),(33,72.5,0,3.7)],3),tufos(p,[((20,76,-1),(28,83,-5),2.9),((27,75,-1),(33,79.6,-5.5),2.4),((22,75.5,3.4),(28.5,79.8,4.4),2.4),((29,70.5,-3),(36,65.4,-6.5),2.5)]),1.2)
def ante(p):
    L=[((40+i*4.4,72+1.5,-2),(35+i*4.4,80-i,-6.5),2.6) for i in range(3)]+[((42,70,-2.5),(33.5,66,-8),2.6),((47,70,-2.5),(39.5,65,-7),2.4),((44,74.6,2.6),(35.5,79.6,3.6),2.4),((50,73.6,2),(42.5,78.4,3.4),2.2),((52,70.4,-2),(46,65.6,-5.4),2.1)]; return smin(cad(p,[(33,72.5,0,3.9),(40,72.4,0,4.9),(54,72,0,3)],3),tufos(p,L),1.6)
def pBr(p): t=ss(30,36,X(p)); s=ss(12,19,X(p)); return W(p,peito=(1-s)+1e-6,bracoE=s*(1-t),anteE=s*t)
def pAn(p): t=ss(51,56,X(p)); s=ss(31,35,X(p)); return W(p,bracoE=(1-s)+1e-6,anteE=s*(1-t),maoE=s*t)
def palma(p): return smin(ell(p,(58.5,72,0),(6.4,3.6,6.4)),cad(p,[(55.5,71,4.5,2.4),(59,69,10.5,2),(63,67.4,13.5,1.7)]),1.8)
def dedo(p):
    d=None
    for z,l in ((-5,0),(-.4,2.4),(4.3,.8)): q=cad(p,[(62,72.4,z*.9,2.5),(69+l,73.4,z*1.35,2.2),(75+l,69.8,z*1.6,1.7)]); q=smin(q,ell(p,(69+l,74.4,z*1.35),(2,1.7,2)),.8); d=q if d is None else smin(d,q,.6)
    return d
def unhas(p):
    d=cad(p,[(62.8,67.6,13.4,1.45),(67.5,65.4,15.4,1.05),(71,61,15.8,.2)])
    for z,l in ((-5,0),(-.4,2.4),(4.3,.8)): d=np.minimum(d,cad(p,[(74.6+l,70.2,z*1.6,1.65),(81+l,66.4,z*1.78,1.25),(85+l,59,z*1.8,.2)]))
    return d
def pDe(p): t=ss(60,65,X(p)); return W(p,maoE=1-t+1e-6,dedosE=t)
def pUn(p): t=(X(p)>72).astype(float); return W(p,maoE=1-t+1e-6,dedosE=t)
RAB=[(0,48,-6,3),(0,45,-17,4.6),(0,44.5,-29,5.6),(0,50,-39,3.8),(0,59,-44,.7)]
def rabo(p): return smin(cad(p,RAB,3),tufos(p,[((2,44,-26),(6,38,-35),3.4),((-2,44,-26),(-6,38,-35),3.4),((2,47,-33),(5.5,47,-43),3.2),((-2,47,-33),(-5.5,47,-43),3.2),((0,42,-22),(0,35,-29),3.2)]),2)
def pRa(p): z=-Z(p); a=ss(15,22,z); b=ss(28,35,z); return W(p,rabo1=1-a+1e-6,rabo2=a*(1-b),rabo3=a*b)
olh=lambda p,k=0,z=0:ell(rot(p,(6.1,95.2-z*.5,13.2-z),rz=.42,ry=.35),(0,0,0),(5.6+k,2.8+k,3+k*.4))
GR=lambda a,b,y0,y1:(lambda p:mix(pelo(p,tile(a,p)),hx(b),ss(y0,y1,Y(p))))
E.PARTES.clear(); E.PARTES.update({
 'cranio':pt(cran,cCr,'cabeca',4200,.4),'patilhas':pt(patil,pontas(15.5,18.5),'cabeca',1250,.45),
 'goela':pt(lambda p:ell(p,(0,86.3,16),(4.4,3.4,11.5)),'#5c0c22','cabeca',160,.5,l=0),'queixo':pt(queix,lambda p:mix(pelo(p,tile(FUR,p)),hx(CINZA),ss(80,76,Y(p))),'boca',460,.45),
 'lingua':pt(lambda p:ell(rot(p,(0,86.2,17.5),rx=.09),(0,0,0),(2.6,1.1,9)),'#e8435f','boca',110,.4,l=.4,g=.6),
 'dentesC':pt(dC,'#fffaf0','cabeca',620,.28,l=.35,g=.4),'dentesB':pt(dB,'#fffaf0','boca',480,.28,l=.35,g=.4),
 'nariz':pt(lambda p:ell(p,(0,90.4,33.2),(3,2.3,2.4)),'#0e0b14','cabeca',130,.4,g=1),
 'aro':pt(lambda p:olh(p,1.5,1.5),'#0c0a12','cabeca',200,.4,l=0,m=1),'olho':pt(lambda p:olh(p),lambda p:mix(tile('#ffc400',p),hx('#fff7b8'),ss(3,.6,ln((p-A((5.6,95,15.5)))*A((1,1,.2))))),'cabeca',220,.32,l=0,m=1),
 'pupila':pt(lambda p:ell(p,(5.5,95.1,15.8),(.7,2,.9)),'#1a0508','cabeca',60,.25,l=0,m=1),
 'palp':pt(lambda p:olh(p,.6),FUR2,'palpE',90,.5,l=0,m=1),
 'sobr':pt(lambda p:cad(p,[(2.4,95.6,15.6,1.5),(7,98.6,14.2,2.1),(14.5,103.5,7,.6)],1.5),FUR2,'sobE',150,.4,l=.6,m=1),
 'orelhaEs':pt(orel(OE),cOr(OE),'orelhaE',620,.4),'orelhaDi':pt(orel(OD),cOr(OD),'orelhaD',680,.4),
 'crista':pt(crista,cCri,(lambda p:(lambda c,t:W(p,cabeca=c+1e-6,peito=(1-c)*t,anca=(1-c)*(1-t)))(ss(86,96,Y(p)),ss(52,60,Y(p)))),2600,.55),'gola':pt(gola,cGo,(lambda p:(lambda c:W(p,peito=1-c+1e-6,cabeca=c))(ss(80,88,Y(p))*.6)),1700,.5),
 'tronco':pt(tron,cTr,pT2,2600,.48),
 'calcas':pt(trapo,lambda p:mix(tile('#e8a51c',p),hx('#a8650f'),ss(45,37,Y(p))*.7),pTr,800,.5),'perneira':pt(perna,lambda p:mix(tile('#eeb030',p),hx('#a8650f'),ss(40,32,Y(p))*.6),pPn,1100,.4,m=1),'cos':pt(cos_,lambda p:mix(tile('#f6bd3a',p),hx('#b87416'),ss(.2,-.7,np.cos(np.arctan2(X(p),Z(p))*34))*.7),'anca',420,.45),'bolas':pt(bol,'#fff4dc',pTr,520,.4,l=0),'bolasp':pt(bolp,'#fff4dc',pPn,300,.4,l=0,m=1),
 'coxa':pt(coxa,lambda p:mix(mix(tile(FUR,p),hx(CLARO),ss(37,30,Y(p))*.7),hx(CINZA),ss(27,23.5,Y(p))*.6),pCo,640,.5,m=1),'canela':pt(canela,GR(FUR,FUR2,27,18),pCa,560,.45,m=1),
 'pata':pt(pata,GR(FUR2,FUR,3,12),'peE',620,.5,m=1),'unhasP':pt(unhP,OSSO,'peE',330,.32,m=1,g=.8),
 'braco':pt(braco,GR(FUR,CLARO,76,81),pBr,640,.45,m=1),'ante':pt(ante,lambda p:mix(mix(pelo(p,tile(FUR,p)),hx(FUR2),ss(46,54,X(p))),hx(CINZA),np.maximum(ss(77.5,80.5,Y(p)),ss(-6,-7.6,Z(p)))),pAn,860,.45,m=1),
  'gengiva':pt(gengi,'#8e2140','cabeca',240,.4,l=0),'laco':pt(laco,'#fff4dc','anca',420,.32,l=.5),'remendo':pt(remen,'#c9572e',pTr,150,.4),'pontos':pt(pontos,'#fff4dc',pTr,260,.28,l=0),
  'almofada':pt(lambda p:np.minimum(ell(p,(58,68.9,0),(3.9,1.4,4.2)),np.minimum.reduce([ell(p,(70.5+l,70.7,z*1.4),(2.3,1.2,1.5)) for z,l in ((-5,0),(-.4,2.4),(4.3,.8))])),'#8b5a5e',lambda p:W(p,maoE=1-(X(p)>65)+1e-6,dedosE=(X(p)>65).astype(float)),160,.4,m=1,l=0),
 'palma':pt(palma,lambda p:mix(tile(FUR2,p),hx(FUR),ss(73.5,75.6,Y(p))*.7),'maoE',300,.45,m=1),'dedo':pt(dedo,lambda p:mix(tile(FUR2,p),hx(FUR),ss(71,75,Y(p))*.6),pDe,520,.4,m=1),'unhas':pt(unhas,OSSO,pUn,520,.32,m=1,g=.8),
 'rabo':pt(rabo,lambda p:mix(mix(pelo(p,tile(FUR,p)),hx(FUR2),ss(-24,-34,Z(p))*.5),hx(CINZA),ss(51,56,Y(p))),pRa,700,.55),
})
E.SEMAO=('palp','aro','olho','pupila','bolas','bolasp','goela','lingua','dentesC','dentesB')
if __name__=='__main__': E.grava('lobis.js','ESC_LOBIS','calcas','cos','do lobisomem (gerada por fontes/lobisomem-esculpe.py)')
