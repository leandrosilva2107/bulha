# Escultura 3D do Pseudo, refeita de raiz: um rapaz de verdade (crânio, queixo, tronco, músculos) com uma pele de lobo vestida: capuz com focinho e presas por cima da cara, colete de pelo, luvas e pantufas de garras. Gera lobo.js
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); L1=importlib.import_module("lobo-esculpe"); L0=importlib.import_module("lobisomem-esculpe") if False else None; E=sys.modules["esculpe"]
from esculpe import *
import pele as Q
from pele import *
Q.prepara()
PELO,ESC,MEIO,CLARO,CREME,PATA,GAR='#35607e','#1f3a52','#4c7f9e','#9cc3d6','#eee6d6','#26394c','#f7ecd6'
PELE,PELE2,LAR='#d98f62','#a85c40','#ff7a2c'
w1=lambda n:(lambda p:W(p,**{n:1}))
# ---------- corpo de rapaz ----------
def cara0(p): # a cara: curta, com faces cheias e um queixo pequeno e redondo
    q=ab(p); d=smin(ell(p,(0,93,-.6),(16.8,15.4,16.8)),ell(p,(0,85.2,4),(14.2,9.4,12)),6); d=smin(d,ell(q,(7.6,85.2,9.6),(5,3.9,4.6)),2.4); return smin(d,ell(p,(0,78,11.8),(5.2,2.7,4.2)),1.8)
BOCA=lambda x:82.2+.045*x+.021*x**2 # sorriso de lado, com os cantos para cima
def pousa(xs,dy): # pontos pousados na pele, à altura da boca mais dy
    P=[]
    for x in xs: z=np.linspace(26,4,440); y=BOCA(x)+dy; k=z[np.argmax(cara0(np.c_[np.full(440,x),np.full(440,y),z])<0)]; P.append((float(x),float(y),float(k)))
    return P
arco=lambda x,l:np.sqrt(max(0,1-(x/l)**2))
LS=[(x,y,z-.35,.4+1.05*arco(x,8.4)-.34*np.exp(-(x/1.1)**2)) for x,y,z in pousa(np.linspace(-7.4,7.6,11),1.35)]
LI=[(x,y,z-.15,.4+1.35*arco(x,6.8)) for x,y,z in pousa(np.linspace(-5.8,6,9),-1.95)]
FE=[(x,y,z+.1,.3+.62*arco(x,8.8)) for x,y,z in pousa(np.linspace(-8,8.2,15),0)]
def cabeca(p): # beiços com volume, a fenda da boca cavada e uma covinha em cada canto
    d=smin(cara0(p),np.minimum(cad(p,LS,.8),cad(p,LI,.8)),.8); d=smax(d,-cad(p,FE,.4),.45); q=ab(p); a,b=FE[0],FE[-1]
    return smax(d,-np.minimum(ln((p-A((a[0]-1.1,a[1]+.5,a[2]+.6)))/A((.7,1.7,1)))-1,ln((p-A((b[0]+1.1,b[1]+.5,b[2]+.6)))/A((.7,1.7,1)))-1),.9)
def pescoco(p): return smin(cone(p,(0,64,-1.4),(0,80,-.4),6.5,6.2),cone(ab(p),(2.2,68.6,5.4),(6,79,1.4),1.3,1.5),1.4)
def torax(p):
    q=ab(p); d=smin(ell(p,(0,65,-.4),(12.4,9.4,8.6)),cone(q,(3,71,-2.6),(12.4,70,-1),4.8,4.4),3.4); d=smin(d,ell(rot(q,(5.4,66.4,5.3),rz=-.12),(0,0,0),(5.9,4.1,3.3)),1.2)
    d=smin(d,cone(q,(1.6,71,5.4),(11.6,71.8,2.2),1.2,1.2),1.3); return smin(d,ell(q,(9.6,61.4,-1.6),(3.6,7.6,5.6)),2.2)
def ventre(p):
    q=ab(p); d=cone(p,(0,60,-.4),(0,49,-.2),8.6,7.6)
    for y in (58.6,54.6,50.8): d=smin(d,ell(q,(2.3,y,6.5),(2.4,2.1,2)),.5)
    return smin(d,ell(rot(q,(6.4,53,2.2),rz=-.2),(0,0,0),(2,4.8,4)),1.2)
def bacia(p): return ell(p,(0,46.5,-.4),(10,6.2,7.8))
def ombro(p): return smin(ell(p,(14,69.3,-.2),(5.9,5.4,5.6)),cone(p,(10,69,1),(15,68.8,1.6),3.6,4),2)
def bracoF(p): d=smin(cone(p,(13.5,69,0),(26,68.6,0),4.5,3.5),ell(p,(20,69.6,1.9),(5.4,3.5,3)),1.4); return smin(d,ell(p,(20,68.4,-2),(5.6,3.7,2.8)),1.4)
def anteF(p): return smin(cad(p,[(26,68.6,0,3.7),(30.5,68.6,0,4.7),(39,68,0,3.9)],2),ell(p,(26,68.4,-2.6),(2.4,2.4,1.9)),1.2)
def coxaF(p): d=cad(p,[(7.6,45,-.4,6.2),(9.2,36,1.4,5.8),(10.4,27.4,2.4,4.6)],2.4); d=smin(d,ell(rot(p,(9.6,35.4,4.6),rx=-.12),(0,0,0),(3.6,7,2.9)),1.4); return smin(d,ell(p,(10.6,27,5.6),(2.7,2.9,2)),1.2)
def canelaF(p): return smin(cad(p,[(10.5,26.5,1.8,4.3),(11.4,18,-.6,4.2),(12.4,10,-1.6,4)],2),ell(p,(11.2,20.4,-3),(3.4,5.6,3)),1.6)
# ---------- pele de lobo vestida ----------
CAR=[(0,89.8),(7,88.8),(13.4,86.6),(17,81.6),(15.6,70),(0,66)] # abertura por onde se vê a cara
def capuz(p):
    q=ab(p); d=ell(p,(0,97,-1.6),(21,18.4,20)); d=smin(d,ell(q,(9.4,84.5,-6),(10,12,11)),5); d=smin(d,cad(q,[(1.4,101.6,15.4,2.6),(8,103.6,13.6,2.9),(14.6,106.2,7.4,2.2)],1.4),2.2)
    f=smin(ell(p,(0,91.6,19.4),(7,4.9,6.6)),cone(p,(0,100.4,13.6),(0,95.6,20),3.8,3),3)          # focinho curto, com beiços
    d=smin(d,f,2.8); d=smax(d,-ORB(p),.9)
    return smax(d,-np.maximum(np.maximum(poly(X(q),Y(q),CAR),2.4-Z(p)),0*Z(p)-9),1.1)
def ORB(p): return ell(rot(ab(p),(8.9,97.2,16.6),rz=.3,ry=.42),(0,0,0),(6.2,4,4.6))
def colete(p):
    q=ab(p); d=smin(ell(p,(0,65,-.8),(15.6,10.8,11.2)),cone(p,(0,60,-.6),(0,46,-.4),11.8,11.4),4); d=smin(d,ell(q,(12.6,70.4,-.8),(6.6,5.4,7.4)),3)
    d=smax(d,43.5-Y(p)+1.2*np.cos(np.arctan2(X(p),Z(p))*9),1.2); ab_=5.6+.13*np.maximum(0,64-Y(p))+.9*np.sin(Y(p)*.55)+1.6*ss(66,73,Y(p)); d=smax(d,-np.maximum(X(q)-ab_,.5-Z(p)),1.6)
    return smax(d,-cone(p*A((1,1,1)),(-60,68.8,0),(60,68.8,0),5.6,5.6) if False else X(q)-17.4,1.2)
def lapela(p): # debrum fofo à volta da abertura
    q=ab(p); P=[]
    for y in np.linspace(45.5,71,9): x=6.2+.13*max(0,64-y)+.9*np.sin(y*.55)+1.6*float(ss(66,73,A([y]))[0]); z=np.sqrt(max(4,1-(x/14.6)**2)*0+max(.05,1-(x/14.8)**2))*(11.2 if y<62 else 10.6); P.append((x+.7,y,z-.9,1.9))
    return cad(q,P+[(9.4,74.6,4.6,2.2),(8.6,77,-2.6,2.4)],1)
def punho(p): return smax(cone(p,(31,68.4,0),(41,68.1,0),6.2,5.6),np.abs(X(p)-36.4)-4.2,1.2)
KM,CM=.86,A((40.,68.2,0))
menor=lambda f:(lambda p:f(CM+(p-CM)/KM)*KM)
def luva0(p): # luva de pelo, pequena e fofa: palma, nós dos dedos e base do polegar
    d=smin(cone(p,(37,68.2,0),(42,68,0),3.9,4.3),ell(p,(46,68.1,0),(6.6,4.1,6.6)),3); d=smin(d,ell(p,(44,66.8,4.6),(4.2,3.2,3.3)),1.6)
    for z,l in DED: d=smin(d,ell(p,(50.4+l*.4,69.4,z),(3,2.6,2.3)),.8)
    return smin(d,cad(p,[(44,66.9,6,2.7),(47,66.3,8.6,2.6)],.6),1)
DED=[(-4.9,-1.5),(-1.65,0),(1.65,.4),(4.9,-.5)] # mindinho a indicador
def luvaF(p): return menor(luva0)(p)
def dedos0(p):
    d=None
    for z,l in DED: q=cad(p,[(50,68.9,z,2.3),(54+l*.6,69,z*1.06,2.25),(58+l,67.9,z*1.08,2.2)],.7); d=q if d is None else smin(d,q,.25)
    return d
def dedosF(p): return menor(dedos0)(p)
def pol0(p): return cad(p,[(45.4,66.6,7.4,2.4),(49,66,10,2.3),(52,65.7,11.2,2.1)],.6)
def polF(p): return menor(pol0)(p)
rp=lambda p:rot(p,(12.5,0,0),ry=.16)
def pantufa(p):
    q=rp(p); d=smin(cone(q,(-.6,21,-1.8),(0,10,-1.4),6.6,7.8),ell(q,(0,7.6,5.4),(9.8,8,12)),4.5)
    for x in (-6.8,0,6.8): e=2.6 if x==0 else 0; t=smin(cad(q,[(x*.7,7.4,7,4.6),(x,6.9,14+e,4.9),(x*1.05,4.8,18.6+e,3.9)],1),ell(q,(x,8.4,14+e),(4.4,4,4.4)),.9); d=smin(d,t,.8)
    return smax(d,.3-Y(p),1)
def bainha(p): q=rp(p); return smax(cone(q,(-.6,17.6,-1.8),(-.6,24,-1.4),8.6,7.4),np.abs(Y(q)-20.8)-3.2,1.6)
RABO=[(0,48,-6,3.4),(0,46,-15,5.4),(0,46.4,-25,6.6),(0,53,-34,5.4),(0,61,-38.4,2.4)]
def rabF(p): return cad(p,RABO,4)
# ---------- pesos ----------
def pTor(p): t=ss(49,57,Y(p)); return W(p,anca=1-t+1e-6,peito=t)
def pPes(p): t=ss(69,76,Y(p)); return W(p,peito=1-t+1e-6,cabeca=t)
def pBra(p): t=ss(22.5,29.5,X(p)); s=ss(8.5,16.5,X(p)); return W(p,peito=(1-s)+1e-6,bracoE=s*(1-t),anteE=s*t)
def pAnt(p): t=ss(36,42,X(p)); s=ss(22.5,29.5,X(p)); return W(p,bracoE=(1-s)+1e-6,anteE=s*(1-t),maoE=s*t)
def pMao(p): t=ss(35,41.5,X(p)); s=ss(47.6,51.4,X(p)); return W(p,anteE=1-t+1e-6,maoE=t*(1-s),dedosE=t*s)
def pCox(p): t=ss(31,22.5,Y(p)); s=ss(49,40,Y(p)); return W(p,anca=1-s+1e-6,coxaE=s*(1-t),canelaE=s*t)
def pCan(p): t=ss(15.5,9,Y(p)); s=ss(31,22.5,Y(p)); return W(p,coxaE=1-s+1e-6,canelaE=s*(1-t),peE=s*t)
def pPan(p): t=ss(19,11,Y(p)); return W(p,canelaE=1-t+1e-6,peE=t)
def pRab(p): z=-Z(p); a=ss(16,23,z); b=ss(27,34,z); c=ss(5,11,z); return W(p,anca=1-c+1e-6,rabo1=c*(1-a),rabo2=c*a*(1-b),rabo3=c*a*b)
def pCol(p): # o colete acompanha um pouco os ombros
    w=pTor(p); s=ss(12.5,17.5,np.abs(X(p)))*.45*ss(62,66,Y(p)); e=X(p)>0; w*=(1-s)[:,None]; w[e,NO_['bracoE']]+=s[e]; w[~e,NO_['bracoD']]+=s[~e]; return w
NO_=E.NO
# ---------- cores ----------
def cPele(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); c=tile(PELE,p); c=mix(c,hx('#cf6f50'),np.exp(-ln((q-A((8.6,84,12)))/A((4.4,3.4,6)))**2)*.45); c=mix(c,hx(PELE2),ss(79,73,y)*ss(60,70,y)*ss(-2,8,z)*.0+ss(76.4,73.6,y)*ss(68,72,y)*.5)
    f=ss(1.5,5,z); c=mix(c,hx(PELE2),f*.42*np.maximum(ss(1.,.2,x)*ss(68,64,y)*ss(47,50,y),ss(.9,.1,np.abs(y-62.7+.08*x))*ss(9.4,8,x)*ss(.6,1.4,x)))
    for k in (56.7,52.8): c=mix(c,hx(PELE2),f*.3*ss(.7,.1,np.abs(y-k))*ss(4.8,3.8,x))
    return c
def cPesc(p): return mix(cPele(p),hx('#7c3f30'),ss(69,75,Y(p))*.75) # sombra do queixo no pescoço
def cCara(p):
    c=cPele(p); x,y,z=X(p),Y(p),Z(p); c=mix(c,hx('#b3583f'),ss(.75,.0,np.minimum(cad(p,LS,.8),cad(p,LI,.8)))*.62*ss(8.8,7,np.abs(x))); c=mix(c,hx('#4a1a1e'),ss(.55,.05,cad(p,FE,.4))*ss(6,9,z)); return mix(c,hx('#8a4b35'),np.maximum(ss(85.5,89,y)*ss(4,8,z)*.55,ss(11.6,14.6,np.abs(x))*.45)) # sombra da máscara e do capuz
def cCap(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); c=tile(PELO,p); c=mix(c,hx(ESC),ss(104,111,y)*ss(12,4,z)*.6); c=mix(c,hx(ESC),ss(88,76,y)*ss(4,-4,z)*.5)
    m=ss(.5,-.5,np.maximum(y-(103-.55*np.abs(x-9)+.9*np.sin(x*1.5)),x-(18.2+1.1*np.sin(y*1.4))))*ss(5,8,z); c=mix(c,hx(CREME),m)       # máscara clara, com recorte de pelo
    c=mix(c,hx(PELO),ss(4.2,2.8,x+.12*np.abs(z-16))*ss(96.4,97.8,y)*ss(10,13,z)); c=mix(c,hx('#131a26'),ss(2.1,1.,ORB(p))*ss(6,9,z))
    d=poly(x,y,CAR); return mix(c,hx('#5a2a34'),ss(.9,.1,d)*ss(4,7,z)*ss(70,76,y)) # forro
def cCol(p):
    x,y,z=np.abs(X(p)),Y(p),Z(p); c=mix(tile(PELO,p),hx(ESC),ss(56,46,y)*.5); k=5.6+.13*np.maximum(0,64-y)+.9*np.sin(y*.55)+1.6*ss(66,73,y); return mix(c,hx('#4a2c38'),ss(.9,.1,x-k)*ss(2,5,z))
def cPat(e0,e1,eixo=0): return lambda p:mix(mix(tile(PELO,p),hx(PATA),ss(e0,e1,p[...,eixo])),hx('#4b3b48'),ss(65.4,63.6,Y(p))*ss(42,46,X(p)) if eixo==0 else 0*Y(p))
cLap=lambda p:mix(tile(CLARO,p),hx(CREME),ss(-1,1,np.sin(Y(p)*1.1+X(p)*.7)))
Q.VOL[:]=[(torax,pTor,cPele,0,0),(ventre,pTor,cPele,2.4,0),(bacia,w1('anca'),cPele,2,0),(pescoco,pPes,cPesc,3,0),(cabeca,w1('cabeca'),cCara,2,0),(ombro,pBra,cPele,2.4,1),(bracoF,pBra,cPele,2,1),(anteF,pAnt,cPele,1.4,1),(coxaF,pCox,cPele,2,1),(canelaF,pCan,cPele,1.4,1),
 (capuz,w1('cabeca'),cCap,.4,0),(colete,pCol,cCol,.4,0),(punho,w1('anteE'),lambda p:tile(MEIO,p),.4,1),(luvaF,pMao,cPat(44,54),.6,1),(dedosF,pMao,cPat(44,54),.3,1),(polF,w1('maoE'),cPat(43,50),.3,1),
 (pantufa,pPan,cPat(17,8,1),.4,1),(bainha,w1('canelaE'),lambda p:tile(MEIO,p),.6,1),(rabF,pRab,lambda p:tile(PELO,p),1.5,0)]
Q.CX.update({'torax':(-19,54,-11,19,78,10),'ventre':(-11,40,-10,11,70,10),'bacia':(-11,39,-9,11,54,8),'pescoco':(-9,56,-9,9,87,8),'cabeca':(-18,72,-18,18,110,20),'ombro':(5,62,-7,21,76,7),'bracoF':(8,63,-7,31,75,7),'anteF':(21,62,-6,44,75,6),'coxaF':(0,21,-8,16,53,9),'canelaF':(5,5,-7,17,32,7),
 'capuz':(-23,71,-24,23,118,31),'colete':(-19,41,-14,19,78,12),'lapela':(-14,42,-6,14,80,13),'punho':(29,60,-8,42,76,8),'luvaF':(32,60,-10,58,75,14),'dedosF':(48,63,-9,67,73,9),'polF':(42,61,4,58,70,16),'pantufa':(-2,-1,-12,27,29,28),'bainha':(3,16,-12,23,25,9),'rabF':(-8,39,-42,8,65,-1)})
def pelagem():
    rng=Q.rng; k=lambda L:(lambda x:L*x)
    # crista do capuz: da testa à nuca, e o pelo que cai para as costas
    n=0
    for y,z,l,w,lev in ((111.6,9,9,3.4,1.5),(114.4,4,11,3.9,1.1),(114.8,-2,12,4.2,.6),(112.6,-8.4,12.5,4.4,.1),(108,-14,12.5,4.5,-.3),(101.6,-18,12.5,4.6,-.7),(94.6,-19.4,12.5,4.6,-1.1),(87.6,-18.4,12,4.5,-1.5),(80.6,-15.4,11,4.2,-1.8)):
        for f in ((0,) if n in(0,) else (-1.1,1.1) if n%2 else (-2.3,0,2.3)): a=abs(f); g=rng.uniform(-1,1); mad((f*(3.1+.16*n),y-a*a*.42,z+a*.8),(f*.32+g*.08,lev+g*.06,-.9),(f*.32,1 if y>104 else .5,-.2 if y>110 else -1.2),l*(1-.08*a+.07*g),w*1.1,g=w*.5,c=l*.10,c0=ESC,c1=PELO if a>1.5 else MEIO,m=.6)
        n+=1
    for L in (-1,1):
        q=k(L)
        for y,z,dy,l,w in ((103,2.4,.35,10,3.8),(97.4,3.6,-.05,11.5,4.3),(91.4,3.4,-.45,12,4.4),(85.4,2.4,-.9,11.5,4.3),(79.4,.6,-1.5,10,4)): mad((q(17.6 if y>84 else 15.6),y,z),(q(1),dy,-.42),(q(.6),.3,1),l,w,c=-1.2,c0=PELO,c1=CLARO,m=.5)
        for y,z,dy,l,w in ((98,-5,-.25,11,4.4),(91.6,-6.4,-.6,11.5,4.6),(85,-7,-1.1,11.5,4.5)): mad((q(18),y,z),(q(1),dy,-.85),(q(1),.3,0),l,w,c=-1,c0=ESC,c1=PELO,m=.55)
        for y,z,dy,l,w in ((89.5,7.6,-.55,8,3.3),(84.4,7.4,-.9,8,3.4),(79,6,-1.4,7.5,3.2)): mad((q(17),y,z-2),(q(1),dy,-.4),(q(.6),.2,1),l,w,c=-.6,c0=MEIO,c1=CLARO,m=.5)
        mad((q(6.4),113,4.4),(q(.3),1,-.3),(0,.3,1),7,2.8,c=-.5,c0=ESC,c1=PELO)
        # ombros do colete e pelo dos punhos e das pantufas
        for x,y,z,dx,dy,dz,l,w in ((12.6,74.4,-4,1,.36,-.45,10,3.9),(14,74.4,.4,1,.12,0,9.6,3.9),(13,73.4,4.6,1,-.06,.4,8.6,3.5),(15.4,71.4,-4.6,1,-.2,-.5,8.5,3.5),(15.6,71,3.4,1,-.4,.3,7.6,3.2)): mad((q(x),y,z),(q(dx),dy,dz),(q(.1),1,.1*dz),l,w,c=-1,c0=PELO,c1=CLARO,m=.55)
        for i in range(8): a=i/8*2*np.pi; s,c=np.sin(a),np.cos(a); f=1.12 if c>0 else .85; mad((q(39),68.2+c*5.1,s*5.1),(q(-1),c*.5,s*.5),(q(.2),c,s),7.6*f,3.2,c=1.2,c0=MEIO,c1=CLARO,m=.5)
        for x,z,l,w,c0,c1 in ((42,-3,6.6,2.7,MEIO,CLARO),(42.4,.2,7.4,3,MEIO,CLARO),(42,3.4,6.6,2.7,MEIO,CLARO),(45.4,-4,5.4,2.1,PELO,MEIO),(45.8,-1.4,6,2.3,PELO,MEIO),(45.8,1.5,6,2.3,PELO,MEIO),(45.4,4.2,5.4,2.1,PELO,MEIO)): mad((q(x),71+(.5 if abs(z)<3 else -.5),z),(q(1),.10,z*.03),(q(.1),1,z*.09),l,w,g=1.2,c=.5,c0=c0,c1=c1,m=.45,osso='maoE' if L>0 else 'maoD') # pelo nas costas da mão
        for i in range(8): a=i/8*2*np.pi+.35; s,c=np.sin(a),np.cos(a); mad((q(37.6),68.2+c*4.9,s*4.9),(q(-1),c*.7,s*.7),(q(.2),c,s),5.4,2.7,c=.8,c0=PELO,c1=MEIO,m=.6)
        for r0,y,l,w,da,c0,c1 in ((7.2,24,9,3.7,0,MEIO,CLARO),(6.6,25.6,7,3.4,.4,CLARO,CREME)):
            for i in range(9): a=i/9*2*np.pi+da; s,c=np.sin(a),np.cos(a); mad((q(12.1)+s*r0*.86,y,-1.7+c*r0*.86),(s*.5,-1,c*.5),(s,.3,c),l*(1+.1*rng.uniform(-1,1)),w,c=.9,c0=c0,c1=c1,m=.5)
    # gola: juba curta à volta do pescoço, aberta à frente
    for r,y,l,w,da,c0,c1 in ((9.6,75.6,10.5,4,0,PELO,CLARO),(8.6,78.4,8.5,3.7,.2,MEIO,CLARO)):
        for a in np.linspace(.8+da*1.4,2*np.pi-.8-da*1.4,13): s,c=np.sin(a),np.cos(a); mad((s*r*1.05,y,-1+c*r*.86),(s,-.42,c*.95),(s*.5,1,c*.5),l*(1+.1*rng.uniform(-1,1)),w,c=-.9,c0=c0,c1=c1,m=.5,osso='peito')
    # bainha do colete, em duas fiadas desencontradas
    for r,y,l,w,da,c0,c1 in ((11.6,51.6,9,3.9,.0,PELO,CREME),):
        for a in np.linspace(.78,2*np.pi-.78,15)+da: s,c=np.sin(a),np.cos(a); mad((s*r*.92,y,-.6+c*r*.86),(s*.32,-1,c*.32),(s,.2,c),l*(1+.12*rng.uniform(-1,1)),w,c=.9,c0=c0,c1=c1,m=.55)
    for L in (-1,1): # debrum de pelo claro ao longo da abertura
        for i,y in enumerate((74,69.4,64.8,60.2,55.6,51)): x=6.9+.13*max(0,64-y)+(1.4 if y>68 else 0); mad((L*x,y,9.6 if y<70 else 7.6),(L*.62,-.85,.12),(L*.25,.25,1),8.2,3.7,c=.5,c0=MEIO if i%2 else CLARO,c1=CREME,m=.42,osso='peito' if y>56 else None)
    for y,l,w,n in ((66,10,4.1,7),(59,10,4.1,6)): # costas do colete
        for a in np.linspace(np.pi-1.15,np.pi+1.15,n): s,c=np.sin(a),np.cos(a); mad((s*12.6,y,-1+c*9.6),(s*.3,-1,c*.34),(s,.2,c),l,w,c=.8,c0=ESC,c1=PELO,m=.6)
    P=A(RABO)
    for i,(t,n,l,w) in enumerate(((.7,6,10,4),(1.35,7,12,4.7),(2.05,7,13,5),(2.75,7,12.5,4.8),(3.4,6,11,4.1))):
        j=int(t); f=t-j; a=P[j]*(1-f)+P[j+1]*f; u=un(P[j+1][:3]-P[j][:3]); e1=un(np.cross(u,(1,0,0))); e2=A((1.,0,0))
        for h in range(n): g=h/n*2*np.pi+i*.45; r=e1*np.cos(g)+e2*np.sin(g); mad(a[:3]+r*a[3]*.8,u+r*.36,r,l*(1+.1*rng.uniform(-1,1)),w,c=-1.2,c0=ESC if i<2 else PELO,c1=PELO if i<2 else (CLARO if i<3 else CREME),m=.6 if i<4 else .3)
    mad(P[4][:3]-A((0,2,-1.2)),(0,1,-.5),(0,.5,1),10.5,3.9,c=0,c0=CLARO,c1=CREME,m=.2)
pelagem()
def fino(v): x=np.abs(v[:,0]); return 2.2*((v[:,1]>74)&(v[:,1]<108)&(v[:,2]>5)&(x<17))+.7*((v[:,1]>40)&(v[:,1]<74)&(v[:,2]>3)&(x<10))+1.3*(x>41)
encolhe=lambda p,d,lo,hi:d+1.4*ss(34,37,Y(p))*ss(49,46,Y(p))*ss(-10.5,-8.5,Z(p))*ss(20,17,np.abs(X(p))) if lo[1]<49 and hi[1]>34 else d # o corpo é mais fino por baixo dos calções
def folga(p): # abertura entre a roupa e o corpo: colarinho e frente do colete, cavas, punhos, canos das botas e capuz
    q=ab(p); x,y,z=X(q),Y(p),Z(p); g=np.full(len(p),-3.); m=lambda v,k:np.maximum(g,v*k-3*(1-k)); k=5.6+.13*np.maximum(0,64-y)+.9*np.sin(y*.55)+1.6*ss(66,73,y)
    t=ss(76.5,74,y)*ss(28,24,x); g=m(.7,t*ss(5,3,x-k)*ss(-1,1.5,z)); g=m(.75,t*ss(12.4,14.6,x)); g=m(.95,ss(28,29,x)*ss(36.5,34.6,x)); g=m(1.35,ss(18.6,20.6,y)*ss(34,31,y)); return m(.5,ss(72,75,y)*ss(1,4,z)*ss(4,2.4,np.abs(poly(x,y,CAR)))*ss(23,21,x))
def peso(p,w): k=ss(2.2,.5,cabeca(p))[:,None]; return w*(1-k)+W(p,cabeca=1)*k # a cara inteira segue a cabeça: o queixo não fica preso ao peito
Q.EXTRA.update(capa=('capuz','colete','punho','luvaF','dedosF','polF','pantufa','bainha','rabF'),folga=folga,peso=peso,fura=encolhe,fino=fino,lim=((-84,-1.5,-54),(84,132,34)),longe=('cabeca','torax','ventre','bacia','pescoco')); Q.prende()
# ---------- peças à parte ----------
UP=lambda f:(lambda p:f(p-A((0,8.,0))) ) if callable(f) else f
olS=lambda p,k=0,z=0:ell(rot(p,(8.9,97.2,16-z),rz=.3,ry=.42),(0,0,0),(5.7+k,3.5+k,3.6+k*.5))
def nar(p): q=ab(p); d=smin(ell(p,(0,95,25),(3.7,2.7,2.5)),ell(q,(1.8,94.3,25.4),(2,1.8,1.9)),.8); return smax(d,-ell(rot(q,(1.8,94.1,27.6),ry=.5),(0,0,0),(.85,.55,1.3)),.3)
def calc(p):
    q=ab(p); x,y=X(q),Y(p); a=np.arctan2(X(p),Z(p)); d=smin(ell(p,(0,47.4,-.2),(13.2,8,10.6)),cad(q,[(7.4,45,0,8.6),(9.2,36,1.4,8.7),(9.8,32.6,1.8,9.3)],2),3); b=np.arctan2(x-9.4,Z(p)-1.5)
    d=d+.32*np.cos(b*8)*ss(44,34,y)+.28*np.cos(a*22)*ss(47,51,y); d=smax(smax(d,33.4+.5*np.sin(b*3)-y,1.1),y-52.6,1); return smax(d,-cad(q,[(9.4,37,1.5,7.6),(9.8,30,1.8,8.2)],1),.5)
def cos_(p): a=np.arctan2(X(p),Z(p)); return smax(ell(p,(0,47.4,-.2),(13.2,8,10.6))-1.5-.3*np.cos(a*30),np.abs(Y(p)-50.6)-1.7,.7)
BO=[(0,43,11),(7,48,10),(13.4,43,7),(8.6,39,11),(16.5,38,2),(12.6,45,-5),(4.4,37,9),(7,43,-9.5),(14,37,-6),(0,49,-10),(17,45,2),(8,36,-7)]
def bolas(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for c in BO: d=np.minimum(d,ln((q-A(c,float))*A((1,1,.4)))-1.9)
    return smax(calc(p)-.75,d,.3)
def pCal(p): w=pCox(ab(p)); e=X(p)<0; w[e]=w[e][:,Q.TROCA]; a=W(p,anca=1); k=ss(.5,4.5,np.abs(X(p)))[:,None]; return w*k+a*(1-k) # o pano mexe-se como a perna que está por baixo
def laco(p):
    z=11.6; d=ell(p,(0,50,z+.6),(1.8,1.6,1.5))
    for k in (-1,1): d=np.minimum(d,cad(p,[(k*1,50.2,z,.8),(k*4.2,53.2,z+1.2,.85),(k*6.8,51.6,z+.8,.85),(k*5.4,49,z+.6,.8),(k*1,49.6,z,.75)],.5)); d=np.minimum(d,cad(p,[(k*.8,49.6,z+.3,.8),(k*2.4,45,z+1.2,.8),(k*2.9-.4,41+k*.8,z+1.5,1.05)],.5))
    return d
def orelha(P):
    I=[(x,y,z+.92*r,r*.64) for x,y,z,r in P]; return lambda p:smax(cad(p*A((1,1,1.35)),[(x,y,z*1.35,r) for x,y,z,r in P],3)/1.15,-cad(p,I,2),.7),I
OD,OE=[(-12,110,-2,7.4),(-15,121,-4,5.6),(-18.4,133,-6.4,.9)],[(12,110,-2,7.4),(16.4,120.6,-3.4,5.6),(23,125.6,-2.4,3.6),(29.6,120.6,.8,.9)]
def cOr(I): return lambda p:mix(mix(tile(PELO,p),hx(ESC),ss(120,128,Y(p))),hx('#c98a80'),ss(1.4,.1,cad(p,I,2)))
ro=lambda p:rot(p,(-14.6,108,9.6),rz=.35)
cap0=lambda p:ell(p,(0,97,-1.6),(21,18.4,20))
def remendo(p): q=ro(p); return smax(cap0(p)-1.2,np.maximum(box(np.stack([X(q),Y(q),Z(q)*0],-1),(5.2,4.6,5),1.6),-Z(p)-2),.7)
def pontos(p):
    q=ro(p); d=np.full(p.shape[:-1],99.)
    for x,y,h in ((-5.2,2,0),(-5.2,-2,0),(5.2,2,0),(5.2,-2,0),(-2.4,4.6,1),(2.4,4.6,1),(-2.4,-4.6,1),(2.4,-4.6,1)): d=np.minimum(d,np.maximum(np.abs(X(q)-x)-(.5 if h else 1.6),np.abs(Y(q)-y)-(1.6 if h else .5)))
    return np.maximum(np.maximum(cap0(p)-1.8,-cap0(p)),np.maximum(d,-Z(p)-2))
GM=[[(57.6+l,68.3,z*1.08,1.6),(60.6+l,68.3,z*1.09,1.35),(63.2+l,67,z*1.1,.8),(64.8+l,65.2,z*1.1,.16)] for z,l in DED]+[[(51.8,66.3,11.1,1.55),(54.4,66.3,12.2,1.3),(56.8,65.3,12.8,.75),(58,63.8,13,.16)]] # garras curtas e curvas
GM=[[tuple(CM+(A(g[:3])-CM)*KM)+(g[3]*KM*.94,) for g in G] for G in GM]
GP=[[(x*1.05,6.4,19.2+e,2.9),(x*1.08,5.6,24+e,2.4),(x*1.1,3,27.4+e,1.4),(x*1.1,.8,28.8+e,.22)] for x,e in ((-6.8,0),(0,2.6),(6.8,0))]
risco=lambda p:cad(p,[(x,y,z-.42,.72*r) for x,y,z,r in FE[1:-1]],.3) # o escuro dentro da fenda
def dente(p): # dois dentes de lobo, um de cada lado
    d=None
    for i in (3,11): x,y,z,_=FE[i]; x*=.98; q=cad(p,[(x,y+.7,z-.5,1.2),(x*1.01,y-1.2,z+.45,1.12),(x*.98,y-2.8,z+.7,.7),(x*.95,y-3.9,z+.5,.14)],.4); d=q if d is None else np.minimum(d,q)
    return d
def poe():
    P0=dict(E.PARTES); T=E.PARTES; T.clear(); osso=lambda G:(lambda p:mix(tile(GAR,p),hx('#8d7a78'),ss(4.2,0,ln(p-A(G[0][:3])))*.8))
    T.update({'calcas':pt(calc,lambda p:mix(tile('#ffc02c',p),hx('#dd8a14'),ss(40,33,Y(p))*.55),pCal,2200,.5),'cos':pt(cos_,'#ffcf4a','anca',520,.45),'bolas':pt(bolas,'#fffaf0',pCal,1100,.36,l=0),'laco':pt(laco,'#fffaf0','anca',460,.34,l=.6),
     'olho':pt(lambda p:olS(p),lambda p:mix(tile('#ffffff',p),hx('#c3cfe4'),ss(98,100.4,Y(p))),'cabeca',300,.36,l=0,m=1,g=.7),'iris':pt(lambda p:smax(olS(p,.4),ln((p-A((7.5,96.7,19)))*A((1,1,.2)))-2.6,.1),lambda p:mix(tile('#e08a12',p),hx('#ffce3a'),ss(97.4,95.4,Y(p))),'cabeca',420,.2,l=0,m=1,g=.8),
     'pupila':pt(lambda p:smax(olS(p,.7),ln((p-A((7.4,96.7,19)))*A((1.15,.85,.2)))-1.35,.1),'#120b16','cabeca',260,.16,l=0,m=1),'brilho':pt(lambda p:smax(olS(p,.85),ln((p-A((8.4,97.9,19)))*A((1,1,.2)))-.75,.1),'#ffffff','cabeca',30,.2,l=0,m=1),
     'risco':pt(risco,'#3a1a1c','cabeca',420,.2,l=0,m=1),'dente':pt(dente,'#ffffff','cabeca',320,.2,l=.35,g=.6),
     'palp':pt(lambda p:olS(p,1.15,.1),lambda p:mix(mix(tile(PELO,p),hx(ESC),ss(98,95.6,Y(p))*.7),hx('#0f1420'),ss(96.3,95.8,Y(p)+.012*(X(p)-8.9)**2)*ss(94.2,94.8,Y(p)+.012*(X(p)-8.9)**2)),'palpE',110,.5,l=0,m=1),'palpF':pt(lambda p:smax(olS(p,.6),98.5+.14*(X(p)-8.9)-Y(p),.3),ESC,'cabeca',200,.4,l=0,m=1),
     'sobr':pt(lambda p:cad(p,[(2.8,99.8,20.6,1.2),(8,102.2,20,2),(14.2,105.4,14.6,1.7),(18.6,109,8.6,.35)],1.3),lambda p:mix(tile(ESC,p),hx(PELO),ss(10,16,X(p))*.6),'sobE',260,.42,l=.6,m=1),
     'nariz':pt(nar,'#14111a','cabeca',320,.34,l=.4,g=1),
     'remendo':pt(remendo,LAR,'cabeca',260,.42),'pontos':pt(pontos,'#fff6df','cabeca',220,.3,l=0)})
    f,I=orelha(OD); T['orelhaDi']=pt(f,cOr(I),'orelhaD',760,.5); f,I=orelha(OE); T['orelhaEs']=pt(f,cOr(I),'orelhaE',860,.5)
    for i,G in enumerate(GM): T['garra%d'%i]=pt((lambda G:(lambda p:cad(p,G,.9)))(G),osso(G),'dedosE' if i<4 else 'maoE',170,.24,m=1,g=.8,l=.7)
    for i,G in enumerate(GP): T['garraP%d'%i]=pt((lambda G:(lambda p:cad(rp(p),G,.9)))(G),(lambda G:(lambda p:mix(tile(GAR,p),hx('#8d7a78'),ss(4.2,0,ln(rp(p)-A(G[0][:3])))*.8)))(G),'peE',190,.36,m=1,g=.8,l=.7)
    for k in ('coleira','carica','estrela'): T[k]=P0[k]; T[k]['n']=int(T[k]['n']*1.7)
    E.SEMAO=('palp','palpF','olho','iris','pupila','brilho','bolas','pontos','risco','dente')
poe()
if __name__=='__main__': grava(sys.argv[1],'ESC_LOBO','do Pseudo (gerada por fontes/lobo2-esculpe.py)',{},('calcas',),int(sys.argv[2]),float(sys.argv[3]))
