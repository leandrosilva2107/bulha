# Escultura 3D do homem das obras: volumes verdadeiros (campos de distância), pele e esqueleto. Gera obras.js
import numpy as np, base64, json, sys
from concurrent.futures import ProcessPoolExecutor
from skimage.measure import marching_cubes
A=np.array
def ln(q): return np.sqrt((q*q).sum(-1))
def ell(p,c,r):
    q=(p-A(c,float)); r=A(r,float); a=ln(q/r); b=ln(q/(r*r))+1e-9; return a*(a-1)/b
def cone(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return ln(p-a-t[...,None]*d)-(ra+(rb-ra)*t)
def rot(p,c,rx=0,ry=0,rz=0):
    q=p-A(c,float)
    for ang,i,j in ((rz,0,1),(ry,2,0),(rx,1,2)):
        if ang:
            co,s=np.cos(ang),np.sin(ang); u,v=q[...,i].copy(),q[...,j].copy(); q=q.copy(); q[...,i]=co*u+s*v; q[...,j]=-s*u+co*v
    return q
def box(q,h,r=1.):
    d=np.abs(q)-(A(h,float)-r); return ln(np.maximum(d,0))+np.minimum(d.max(-1),0)-r
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k/4
def smax(a,b,k): return -smin(-a,-b,k)
def poly(x,y,P):
    P=A(P,float); d=np.full(x.shape,1e9); s=np.ones(x.shape); n=len(P)
    for i in range(n):
        a,b=P[i],P[i-1]; e=b-a; wx,wy=x-a[0],y-a[1]; t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1); d=np.minimum(d,(wx-e[0]*t)**2+(wy-e[1]*t)**2)
        c1,c2,c3=y>=a[1],y<b[1],e[0]*wy>e[1]*wx; f=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(f,-s,s)
    return s*np.sqrt(d)
X=lambda p:p[...,0]
Y=lambda p:p[...,1]
Z=lambda p:p[...,2]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ab(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q

# ---------- volumes-base ----------
def tronco(p):
    d=smin(ell(p,(0,46,1),(27.5,19,19.5)),ell(p,(0,57,-1),(24,10,14)),8); d=smin(d,ell(p,(0,41,5),(24,12,18)),6); return smax(d,33-Y(p),2)
def cabeca(p):
    d=smin(ell(p,(0,81,0),(21,18,20)),ell(p,(0,69,4),(17,12,16)),7); return smin(d,ell(p,(0,60,9),(10.5,8,10.5)),7)
def calcas(p):
    q=ab(p); d=smin(ell(q,(0,28,0),(25.5,10,18)),cone(q,(13,25,0),(18,14,0),13.5,12),4); return smax(d,10.5-Y(p),1.5)
C0=(0,93,-1)
def cupula(p): return ell(p,(0,92,-1),(25.5,30,28))
def capac(p):
    q=ab(p); x,y,z=X(q),Y(q),Z(q); d=cupula(p)
    crista=smax(d-4,x-(8+.05*(y-92)),1.6); lado=smax(smax(d-2,np.abs(x-16.5)-3.6,1.4),y-117,2)
    sulco=np.maximum(np.abs(d)-1.2,np.maximum(np.abs(x-11.2)-1.1,95-y)); o=smin(smin(d,crista,1),lado,1.2); o=smax(o,-sulco,1.8)
    return smax(o,92-y,1)
def aba(p):
    x,y,z=X(p),Y(p),Z(p)+1; fr=ss(-5,30,z); r=np.sqrt((x/34)**2+(z/np.where(z>0,39,35))**2)+1e-6; e=(r-1)*34
    h=94.5-6.5*ss(.62,1.05,r)-1.8*ss(.5,1.,np.abs(x)/34)*(1-fr*.4)+2.*fr*ss(.7,1,r); return smax(np.abs(y-h)*.93-1.7,e,2.2)
def faixa(p): d=cupula(p); return smax(d-4.2,np.abs(Y(p)-95.5)-3.4,2)
def bota(p):
    q=rot(p,(19,0,0),ry=.2); d=ell(q,(0,6.5,6),(11.8,9.6,15)); return smax(smin(d,smax(cone(q,(0,10,-3),(0,17,-3),10.8,10.4),Y(q)-16.5,1),4),4-Y(q),1)
def solad(p):
    q=rot(p,(19,0,0),ry=.2); x,y,z=X(q),Y(q),Z(q)-4.5; e=((np.abs(x)/13.4)**2.6+(np.abs(z)/18.2)**2.6)**(1/2.6); d=smax((e-1)*13,np.abs(y-3.6)-3.6,1.8)
    for k in (-9,-1,7,14): d=smax(d,-np.maximum(np.maximum(np.abs(z-k)-1.3,y-2.6),8.5-np.abs(x)*1.0-ss(9,16,np.abs(z))*9),.5)
    return d
def punho(p): return box(p-A((56.,58,0)),(8.8,10.6,9),5.5)
def dedo(y,r=3.1,k=0):
    P=[(61,y,-6),(66,y,-1),(65.5,y,6),(60,y,10.2-k),(53,y,9.4-k)]
    def f(p):
        d=cone(p,P[0],P[1],r*.95,r)
        for i in range(1,4): d=smin(d,cone(p,P[i],P[i+1],r,r*(.96 if i==3 else 1)),1.2)
        return d
    return f
def polegar(p): return smin(cone(p,(48.5,63,4),(51,67.5,9),4,3.9),cone(p,(51,67.5,9),(58,67.2,12.6),3.9,3.5),1.5)
def manga(p): return smax(cone(p,(17,56.5,0),(32,58,0),11.6,10.2),X(p)-33,1.5)
MX,MZ=-57,3
def cabo(p):
    q=p-A((MX,58,MZ)); y=Y(q); w=4.1+.9*ss(5,-24,y); a=np.abs(X(q)); b=np.abs(Z(q)); o=np.maximum(np.maximum(a,b),(a+b)*.76)-w; return smax(o,np.abs(y-3)-26,1.2)
def mhead(p):
    q=p-A((MX,91,MZ)); x,y,z=X(q),Y(q),Z(q); a,b=np.abs(y),np.abs(z)
    mid=smax(np.maximum(np.maximum(a-8.4,b-7.8),(a+b)*.72-9.2),np.abs(x)-9.5,1.4)
    pesc=np.maximum(np.maximum(np.maximum(a,b),(a+b)*.74)-6.6,np.abs(x+12)-6)
    face=smax(np.maximum(np.maximum(a,b),(a+b)*.74)-10.6+.25*np.maximum(0,np.abs(x+20)-4),np.abs(x+20)-6.6,1.6)
    t=np.clip((x-6)/22,0,1.2); cy=2.5-11*t*t; th=6.6*(1-t)+.9; wz=7.6+1.2*t
    uv=np.maximum(np.abs(y-cy)-th,b-wz)*.8; garra=smax(uv,np.maximum(6-x,x-27),1); garra=smax(garra,3.2*ss(.45,1.05,t)-.6-b-6*(1-ss(.4,.5,t)),.6)
    return np.minimum(np.minimum(mid,pesc),smin(face,garra,.5))
def planta(p):
    q=rot(p,(57,61,3),rz=0); r=np.sqrt(X(q)**2+Z(q)**2); return smax(smax(r-7.8,np.abs(Y(q))-24.5,.8),-smax(r-5.7,18-np.abs(Y(q)),.4),.8)
def linhasP(p):
    q=p-A((57,61,3)); r=np.sqrt(X(q)**2+Z(q)**2); an=np.arctan2(X(q),Z(q))*7.8; y=Y(q); d=np.full(r.shape,9.)
    for a0 in (0,18):
        a=an-a0; a=(a+24.5)%49-24.5
        for x0,y0,w,h in ((0,0,8,19),(0,8,5,7),(-3,-9,4,6)): d=np.minimum(d,np.abs(np.maximum(np.abs(a-x0)-w,np.abs(y-y0)-h))-.62)
    return np.maximum(np.maximum(r-8.15,7.2-r),d)

# ---------- cores ----------
def hx(s): return A([int(s[i:i+2],16) for i in (1,3,5)],float)
def mix(a,b,t): return a+(b-a)*t[:,None]
def pele(p): # bochechas e orelhas mais coradas
    c=np.tile(hx('#f3ab82'),(len(p),1)); q=ab(p); c=mix(c,hx('#e07f60'),np.exp(-ln((q-A((14,73,14)))/A((6,5,8)))**2)*.55); c=mix(c,hx('#c97f60'),ss(70,56,Y(p))*.35); return c
def camisa(p): return mix(np.tile(hx('#e6c9a2'),(len(p),1)),hx('#c9a27c'),ss(44,34,Y(p))*.6)
def amar(p): return mix(np.tile(hx('#ffc814'),(len(p),1)),hx('#ff9f0a'),ss(100,88,Y(p))*.45)
def ferro(p): return mix(np.tile(hx('#767a9d'),(len(p),1)),hx('#a3a7c8'),ss(92,102,Y(p)))

# ---------- esqueleto ----------
OSSOS=[('raiz',None,(0,0,0)),('anca','raiz',(0,28,0)),('peito','anca',(0,40,0)),('cabeca','peito',(0,62,0)),('capacete','cabeca',(0,92,-1)),('sobD','cabeca',(-8,89,19)),('sobE','cabeca',(8,89,19)),('palpD','cabeca',(-8.4,84.5,17)),('palpE','cabeca',(8.4,84.5,17)),('boca','cabeca',(-3,69.5,20)),
('bracoD','peito',(-21,57,0)),('anteD','bracoD',(-34,58,0)),('maoD','anteD',(-46,58,0)),('martelo','maoD',(-57,58,3)),('bracoE','peito',(21,57,0)),('anteE','bracoE',(34,58,0)),('maoE','anteE',(46,58,0)),('planta','maoE',(57,58,3)),
('coxaD','anca',(-13,26,0)),('canelaD','coxaD',(-16,17,2)),('peD','canelaD',(-19,9,-2)),('coxaE','anca',(13,26,0)),('canelaE','coxaE',(16,17,2)),('peE','canelaE',(19,9,-2)),('bolsaD','anca',(-20,37,14)),('bolsaE','anca',(21,37,13))]
NO={n:i for i,(n,_,_) in enumerate(OSSOS)}
def W(p,**k): # nome=peso
    w=np.zeros((len(p),len(OSSOS)))
    for n,v in k.items(): w[:,NO[n]]+=v
    return w/w.sum(1,keepdims=True)
def pT(p): t=ss(36,48,Y(p)); return W(p,anca=1-t,peito=t)
def pC(p):
    x=X(p); lado=ss(-7,7,x); d=ss(29,20,Y(p))*ss(3,12,np.abs(x)); c=ss(19,12,Y(p))*.55; return W(p,anca=1-d,coxaD=d*(1-lado)*(1-c),canelaD=d*(1-lado)*c,coxaE=d*lado*(1-c),canelaE=d*lado*c)
def pB(p): t=ss(34.2,40,X(p)); u=ss(42,48,X(p)); s=ss(14,22,X(p)); return W(p,peito=(1-s)*.5+1e-6,bracoE=s*(1-t)+(1-s)*.5,anteE=t*(1-u),maoE=t*u)
def pBota(p): t=ss(12,19,Y(p))*ss(5,-2,Z(p))*.5; return W(p,peE=1-t,canelaE=t)

olho=(8.4,84.5,17)
BARBA=[(-10.5,65.5),(-5,60),(0,64.5),(5,60),(10.5,65.5),(11.5,59),(7.5,53),(0,49),(-7.5,53),(-12,60)]
BOCA=[(-11,67),(-8,73),(-3.4,73),(6.4,67.6),(5.8,66)]
COL=[(5.6,59),(8.5,48.5),(17,54.5),(19,62),(17,68),(8,68)]
COLETE=[(17,72),(25,70),(25.5,55),(32,50),(32,42),(17,42),(12.5,46),(12.5,51),(16,58)]
def pt(f,cor,skin,n,h=.7,g=0,l=1,m=0,hide=()): return dict(f=f,cor=cor,skin=skin,n=n,h=h,g=g,l=l,m=m,hide=hide)
fr=lambda p:-Z(p)
def bolsa(cx,cz,ry,s,tampa=False):
    def f(p):
        q=rot(p,(cx,29.5,cz),ry=ry); q=q/s
        if not tampa: return (box(q,(9.6,7.8,5.2),2.6))*s
        return smax(smax(box(q-A((0,0,.2)),(10.4,8.6,6.2),2.8),1.-Y(q),.8),-9-Y(q),1)*s
    return f
def cinto(p): q=p.copy(); q[...,1]=36; return smax(np.sqrt((X(p)/27)**2+(Z(p)/20.5)**2)*22-22-1,np.abs(Y(p)-32.5)-4.6,1.6)
def fivela(p):
    q=rot(p,(0,32.5,21.8),rx=0); return smax(box(q,(9,7.4,2.6),1.8),-box(q,(4.8,3.4,9),.8),.9)
def orelha(p): q=rot(p,(22,77,-1),ry=-.35,rz=-.12); return smax(ell(q,(0,0,0),(5.2,9.4,7.6)),-ell(q,(5.5,0,1.8),(4.3,6.4,5)),1.4)
H=cabeca
PARTES={
 'cabeca':pt(H,pele,'cabeca',900,.8,hide=(capac,)),'pescoco':pt(lambda p:cone(p,(0,54,0),(0,66,1),9.5,10),pele,'peito',120,.9),
 'nariz':pt(lambda p:smin(ell(p,(0,77.5,23),(4.9,4.6,5.8)),cone(p,(0,86,18),(0,79,22),2.8,3.9),3.5),lambda p:mix(np.tile(hx('#e8976f'),(len(p),1)),hx('#c25a45'),ss(83,74,Y(p))),'cabeca',240,.5,g=.15),
 'orelha':pt(orelha,lambda p:mix(pele(p),hx('#c9604c'),ss(1.5,-1.5,ell(rot(p,(22,77,-1),ry=-.35,rz=-.12),(5.5,0,1.8),(4.3,6.4,5)))*.75),'cabeca',230,.55,m=1),
 'cabelo':pt(lambda p:smax(H(p)-1.5,-np.minimum(np.minimum(smax(smax(Z(p)+4,66-Y(p),3),-H(p)-6,1),np.maximum(np.maximum(np.abs(Z(p)-1)-5,74-Y(p)),16-np.abs(X(p)))),9)*-1,1.2),'#33211f','cabeca',620,.8,hide=(capac,)),
 'aro':pt(lambda p:ell(p,(8.4,84.4,17.4),(7.7,7.9,2.6)),'#1b1220','cabeca',240,.45,l=0,m=1),
 'olho':pt(lambda p:ell(p,(8.4,84.5,18),(6.8,7,4.9)),lambda p:mix(np.tile(hx('#ffffff'),(len(p),1)),hx('#b9b4dc'),ss(86,90,Y(p))*.8),'cabeca',240,.45,g=.3,l=0,m=1),
 'pupila':pt(lambda p:ell(p,(6.6,84.6,22),(2.5,2.9,1.5)),'#120b16','cabeca',70,.3,l=0,m=1),
 'brilho':pt(lambda p:ell(p,(7.5,85.9,23.2),(.85,.85,.6)),'#ffffff','cabeca',24,.2,l=0,m=1),
 'palp':pt(lambda p:ell(p,(8.4,84.5,17.8),(7.4,7.6,5.8)),'#d98a68','palpE',90,.7,l=0,m=1),
 'sobr':pt(lambda p:box(rot(p,(8.8,90.6,20),rz=.4,ry=.2),(8.8,2.5,3.2),1.2),'#1d1319','sobE',170,.45,l=.7,m=1),
 'bocaF':pt(lambda p:np.maximum(np.maximum(H(p)-.75,-1-H(p)),np.maximum(poly(X(p),Y(p),BOCA)-.95,fr(p))),'#1b1018','boca',200,.4,l=0),
 'dentes':pt(lambda p:np.maximum(np.maximum(H(p)-1.15,-1-H(p)),np.maximum(np.maximum(poly(X(p),Y(p),BOCA)+.25,fr(p)),.17-np.abs(poly(X(p),Y(p),[(-5.6,60),(-5.6,80),(-1.4,80),(-1.4,60)])))),'#fff7ea','boca',420,.25,g=.3,l=0),
 'barba':pt(lambda p:smax(smin(H(p)-2.2,ell(p,(0,56,17),(8.5,7,8)),3),np.maximum(poly(X(p),Y(p),BARBA),4-Z(p)),1.5),'#38241f','cabeca',420,.6),
 'capacete':pt(capac,amar,'capacete',1700,.55,g=1),'aba':pt(aba,amar,'capacete',620,.8,g=.8),'faixa':pt(faixa,amar,'capacete',420,.8,g=.8,hide=(capac,)),
 'tronco':pt(tronco,camisa,pT,800,.9,hide=(cinto,)),
 'gola':pt(lambda p:smax(tronco(p)-2.6,np.maximum(poly(np.abs(X(p)),Y(p),COL),2-Z(p)),1.2),'#f0d8b4',pT,420,.6,hide=(cabeca,)),
 'golaT':pt(lambda p:smax(np.abs(np.sqrt((X(p)/15)**2+((Z(p)+1)/13)**2)*14-14)-1.7,np.maximum(np.abs(Y(p)-64)-3.6,Z(p)-6),1.4),'#f0d8b4','peito',240,.7),
 'carcela':pt(lambda p:smax(tronco(p)-.45,np.maximum(np.maximum(np.abs(X(p))-.55,Y(p)-51),np.maximum(35-Y(p),fr(p))),.2),'#a67f62',pT,70,.35,l=0),
 'botoes':pt(lambda p:np.minimum(ell(p,(3.2,45.5,22.6),(1.4,1.4,1.1)),ell(p,(3.2,39.8,23.6),(1.4,1.4,1.1))),'#8a6248',pT,70,.35,l=0),
 'colete':pt(lambda p:smax(tronco(p)-1.5,poly(np.abs(X(p)),Y(p),COLETE),1.),'#43343a',pT,560,.75),
 'cinto':pt(cinto,'#5a3230','anca',420,.8,hide=(tronco,)),'fivela':pt(fivela,lambda p:mix(np.tile(hx('#ffc21a'),(len(p),1)),hx('#ff9d10'),ss(33,26,Y(p))),'anca',340,.5,g=1),
 'bolsaD':pt(bolsa(-21,15,-.75,1.15),'#8f4a22','bolsaD',240,.7),'tampaD':pt(bolsa(-21,15,-.75,1.15,True),'#b9652b','bolsaD',300,.6,g=.3),
 'bolsaE':pt(bolsa(22,13.5,.85,.9),'#8f4a22','bolsaE',200,.6),'tampaE':pt(bolsa(22,13.5,.85,.9,True),'#b9652b','bolsaE',260,.55,g=.3),
 'bolsaT':pt(lambda p:box(rot(p,(0,30,-20.5)),(8,6.5,4),2.4),'#a4572a','anca',160,.7),
 'calcas':pt(calcas,lambda p:mix(np.tile(hx('#2d3784'),(len(p),1)),hx('#20265e'),ss(20,30,Y(p))*.6),pC,900,.9,hide=(cinto,)),
 'reflet':pt(lambda p:smax(calcas(p)-.7,np.maximum(np.abs(Y(p)-14.5)-2.3,X(p)+3),.6),'#aeb6e6',pC,300,.6,l=0,g=.4),
 'sola':pt(solad,'#6e3f38','peE',380,.6,m=1),'bota':pt(bota,'#4a2f2a',pBota,520,.7,g=.35,m=1,hide=(solad,)),
 'tira':pt(lambda p:smax(bota(p)-1.1,np.maximum(np.abs(Z(rot(p,(19,0,0),ry=.2,rx=-.0))-7.5+.35*(Y(p)-14))-2.1,np.maximum(6.5-Y(p),4-Z(p))),.8),'#b5642e','peE',260,.55,l=0,m=1,hide=(solad,)),
 'cano':pt(lambda p:smax(np.abs(np.sqrt(((X(p)-18.7)/11.8)**2+((Z(p)+2.8)/11.8)**2)*11.8-11)-1.5,np.abs(Y(p)-15.5)-2.2,1.2),'#7a4634',pBota,160,.6,m=1),
 'manga':pt(manga,camisa,pB,240,.8,m=1,hide=(tronco,)),
 'punhoM':pt(lambda p:smax(cone(p,(20,57,0),(40,58,0),12.2,11),np.abs(X(p)-32)-2.4,1.2),'#d3ad84',pB,130,.7,m=1),
 'braco':pt(lambda p:cone(p,(28,58,0),(47,58,0),7.6,6.6),pele,pB,150,.7,m=1),
 'luvaP':pt(lambda p:smax(cone(p,(38,58,0),(52,58,0),8.6,9.4),np.abs(X(p)-46)-3,1.5),'#5d322d','maoE',180,.7,m=1),
 'luva':pt(punho,'#784239','maoE',200,.8,m=1),
 'polegar':pt(polegar,'#8a4e42','maoE',130,.6,m=1),
 'cabo':pt(cabo,lambda p:mix(np.tile(hx('#c4702c'),(len(p),1)),hx('#9b4f1c'),ss(62,36,Y(p))),'martelo',160,.6,g=.3),'cmart':pt(mhead,ferro,'martelo',1000,.55,g=.9),
 'planta':pt(planta,lambda p:mix(np.tile(hx('#4a78e8'),(len(p),1)),hx('#23408f'),ss(7,5.9,np.sqrt((X(p)-57)**2+(Z(p)-3)**2))),'planta',420,.6),
 'plinhas':pt(linhasP,'#a9c4ff','planta',900,.4,l=0),
}
for i,y in enumerate((65.6,60.6,55.5,50.6)): PARTES['dedo%d'%i]=pt(dedo(y,(3.,3.2,3.2,2.9)[i],(1.2,0,0,.8)[i]),'#8a4e42','maoE',160,.6,m=1)
def reduz(v,t,n):
    import pymeshlab as ml
    m=ml.MeshSet(); m.add_mesh(ml.Mesh(v.astype(float),t.astype(np.int32))); m.meshing_merge_close_vertices(threshold=ml.PercentageValue(.05)) # sem isto os triângulos degenerados estragam a redução
    m.meshing_decimation_quadric_edge_collapse(targetfacenum=int(n),qualitythr=.4,preservenormal=True,planarquadric=True,optimalplacement=True); c=m.current_mesh(); return c.vertex_matrix(),c.face_matrix()
def espelho(p): q=p.copy(); q[...,0]*=-1; return q
ALTO=142
def faz(nome):
    P=PARTES[nome]; f=P['f']; g=np.stack(np.meshgrid(np.arange(-104,105,2.),np.arange(-2,ALTO,2.),np.arange(-46,48,2.),indexing='ij'),-1); d=f(g); m=d<2.6
    ix=np.where(m); lo=A([g[...,k][m].min() for k in range(3)])-1.5; hi=A([g[...,k][m].max() for k in range(3)])+1.5; h=P['h']
    ax=[np.arange(lo[k],hi[k]+h,h) for k in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32); v,t,_,_=marching_cubes(f(G),0,spacing=(h,h,h)); v=v+lo
    if len(t)>P['n']: v,t=reduz(v,t,P['n'])
    v=v.astype(float); e=.12
    def grad(v): return np.stack([f(v+A(o)*e)-f(v-A(o)*e) for o in np.eye(3)],-1)/(2*e)
    for _ in range(2): n=grad(v); l2=(n*n).sum(1,keepdims=True)+1e-6; s=f(v)[:,None]*n/l2; v=v-np.clip(s,-.4,.4)
    e=.3; n=grad(v); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*(n[t].sum(1))).sum()<0: t=t[:,::-1]
    vn=np.zeros_like(v); fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); [np.add.at(vn,t[:,k],fn) for k in range(3)]
    n=n/(ln(n)[:,None]+1e-9); vn/=ln(vn)[:,None]+1e-9; bad=(n*vn).sum(1)<.3; n[bad]=vn[bad]
    for q in P['hide']: k=~((q(v)<-1.6)[t].all(1)); t=t[k]
    u,inv=np.unique(t,return_inverse=True); v,n,t=v[u],n[u],inv.reshape(-1,3)
    c=P['cor']; c=np.tile(hx(c),(len(v),1)) if isinstance(c,str) else c(v); sk=P['skin']; w=W(v,**{sk:1}) if isinstance(sk,str) else sk(v)
    out=[(v,n,t,c,w,P['g'],P['l'])]
    if P['m']:
        tr={'E':'D','D':'E'}; T=[NO.get(b[:-1]+tr.get(b[-1],b[-1]),i) for i,(b,_,_) in enumerate(OSSOS)]
        out.append((v*A((-1,1,1)),n*A((-1,1,1)),t[:,::-1],c,w[:,T],P['g'],P['l']))
    return nome,out
SEMAO=('plinhas','carcela','palp','brilho','dentes','bocaF','reflet','pupila','aro')
def sombra(a): # quanto cada ponto está tapado pelas peças à volta
    v,n=a; o=np.zeros(len(v))
    for r,k in ((1.6,.5),(4,.32),(8,.18)):
        q=v+n*r; d=np.full(len(v),r)
        for nm,P in PARTES.items():
            if nm in SEMAO: continue
            d=np.minimum(d,P['f'](q)); 
            if P['m']: d=np.minimum(d,P['f'](espelho(q)))
        o+=k*np.clip(1-d/r,0,1)
    return o
def grava(ficheiro,const,capde,capate,quem):
    with ProcessPoolExecutor(4) as ex:
        R=dict(ex.map(faz,PARTES)); L=[(k,x) for k in PARTES for x in R[k]]; ao=list(ex.map(sombra,[(x[0],x[1]) for _,x in L],chunksize=4))
    V=[];N=[];T=[];C=[];I=[];Wt=[];n0=0
    for (nm,(v,n,t,c,w,g,l)),o in zip(L,ao):
        if nm in SEMAO: o=o*0
        V.append(v);N.append(np.c_[n*127,np.full(len(v),l*100)]);T.append(t+n0);n0+=len(v); C.append(np.c_[c,np.full(len(v),g*255)]); ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=ww.sum(1,keepdims=True); q=np.round(ww*255); q[:,0]+=255-q.sum(1); I.append(ix);Wt.append(np.c_[q]); C[-1]=np.c_[C[-1],(1-np.clip(o,0,1))*255]
    V=np.concatenate(V);C=np.concatenate(C); b=lambda a,t:base64.b64encode(np.ascontiguousarray(np.concatenate(a) if isinstance(a,list) else a).round().astype(t).tobytes()).decode()
    cap=[0,0]; k=0
    for nm,x in L:
        if nm==capde and not cap[1]: cap[0]=cap[0] or k
        k+=len(x[0])
        if nm==capate: cap[1]=k
    D=dict(ossos=[[n,-1 if q is None else NO[q],*map(float,c)] for n,q,c in OSSOS],cap=cap,p=b(V*200,'<i2'),n=b(N,'i1'),c=b(np.clip(C[:,:4],0,255),'u1'),o=b(C[:,4],'u1'),j=b(I,'u1'),w=b(Wt,'u1'),i=b(T,'<u2'))
    open(ficheiro,'w').write(f'// Escultura 3D {quem}\nconst {const} = '+json.dumps(D)+';\n'); print('verts',len(V),'tris',sum(len(t) for t in T),{k:sum(len(x[2]) for x in R[k]) for k in R})
if __name__=='__main__': grava('obras.js','ESC_OBRAS','capacete','faixa','do homem das obras (gerada por fontes/obras-esculpe.py)')
