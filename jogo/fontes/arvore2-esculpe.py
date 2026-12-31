# Escultura 3D do Donny, refeita pelo método do Zé Bob (zebob2-esculpe.py): tronco, raízes, braços e galhos são uma só madeira; a cara é uma placa mais clara com beira limpa; as folhas são desenhadas uma a uma, com nervura e pé preso ao ramo.
# Ossos, medidas da cara e fruta são os de sempre (arvore-esculpe.py): movimentos, ataque e a entrada (donny.js, que conta com o sítio dos olhos e da boca) continuam a servir.
# Gerar: python3 arvore2-esculpe.py ../arvore.js 38000; depois correr só `boneco` de mapas/alivia.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.modules.setdefault("esculpe",importlib.import_module("obras-esculpe"))
ZB=importlib.import_module("zebob2-esculpe"); AV=importlib.import_module("arvore-esculpe"); BO=AV.E
# esqueleto como o de uma pessoa: pulsos e dedos (os galhos de cada ramo), coxas, joelhos, tornozelos e dedos dos pés (as pontas das raízes)
DM={'D':[('dedo1',(-50,68,8)),('dedo2',(-46.6,70.5,2.4)),('dedo3',(-39,54,6)),('dedo4',(-43,58.7,-5))],'E':[('dedo1',(41.5,60,10.6)),('dedo2',(38.7,62.5,5)),('dedo3',(35,43,8.5)),('dedo4',(40,52,-1))]}
DP={'D':[('pon1',(-41,9.8,-2)),('pon2',(-36,9.2,12)),('pon3',(-18,11,15.5)),('pon4',(-33,9.4,-12.5)),('pon5',(-17.6,8,-15))],'E':[('pon1',(31,9.4,-2)),('pon2',(27,9.2,12)),('pon3',(10,11,15.5)),('pon4',(24,9.4,-12.5)),('pon5',(9.8,8,-15))]}
for l,mm,cx,jo in (('D',(-41,61.5,2),(-9,26,0),(-25,22.5,1)),('E',(35.4,52.5,6.4),(3.5,26.5,0),(18,22.5,1))):
    BO.OSSOS+=[('mao'+l,'ante'+l,mm)]+[(n+l,'mao'+l,p) for n,p in DM[l]]+[('coxa'+l,'anca',cx),('canela'+l,'coxa'+l,jo)]+[(n+l,'pe'+l,p) for n,p in DP[l]]
TROCA_={'maca':'maoD','laranja':'maoE','pera':'maoE'}; BO.OSSOS=[(n,TROCA_.get(n,p),q) for n,p,q in BO.OSSOS]
_v=[BO.OSSOS[0]]; # pais sempre antes dos filhos
while len(_v)<len(BO.OSSOS):
    for o in BO.OSSOS:
        if o not in _v and o[1] in [x[0] for x in _v]: _v.append(o)
BO.OSSOS=_v; BO.NO={n:i for i,(n,_,_) in enumerate(_v)}
for k in ('OSSOS','NO'): setattr(ZB,k,getattr(BO,k))
globals().update({k:v for k,v in vars(ZB).items() if not k.startswith('__')})
from importlib import import_module
base,uy,poly2,casca,relevo,CX,RU,NOS,BD,BE,D1,D2,D3,FT,FD,FE,MA,LA,PE,CP=[getattr(AV,k) for k in 'base uy P2 casca relevo CX RU NOS BD BE D1 D2 D3 FT FD FE MA LA PE CP'.split()]
ZB.LIM=[(-76,74),(-2,124),(-44,44)]; ZB.ARE=(1.14,A([22,15,9]))
def suave(P,n=2,c=.25): # cantos redondos
    P=A(P,float)
    for _ in range(n): Q=np.roll(P,-1,0); P=np.stack([P*(1-c)+Q*c,P*c+Q*(1-c)],1).reshape(-1,2)
    return P
MASC=suave(AV.MASC,1); OLD,OLE,BOCA=suave(AV.OLD,2,.13),suave(AV.OLE,2,.13),suave(AV.BOCA,2)
# ================= MADEIRA =================
def sulcos(p,cx,n,torce=.3): # veios fundos e afiados que acompanham o crescimento da madeira
    a=np.arctan2(X(p)-cx,Z(p)+1e-6)*n+np.sin(Y(p)*.16+cx)*torce*2; return np.exp(-((np.abs(np.sin(a*.5)))/.17)**2)
def tronco(p):
    b=base(p); u,y=uy(p); sc,_=casca(p,u,y); d=b+sc*.95+.6
    for cu,cy,ru,ry in NOS: r=np.sqrt(((u-cu)/ru)**2+((y-cy)/ry)**2); d=d-2.8*np.exp(-((r-1)/.3)**2)+4*ss(.78,.25,r)
    d=smax(d*.86,y-(95+3.4*np.abs(((u*.16+.3)%2)-1)*2-1.5),1.); return d
def seg2(u,y,L,r):
    d=np.full(u.shape,99.)
    for i,(a,b) in enumerate(zip(L,L[1:])): a,b=A(a[:2],float),A(b[:2],float); e=b-a; t=np.clip(((u-a[0])*e[0]+(y-a[1])*e[1])/(e@e),0,1); w=(i+t)/(len(L)-1); d=np.minimum(d,np.hypot(u-a[0]-e[0]*t,y-a[1]-e[1]*t)-r*np.sin(np.pi*(.08+.84*w)))
    return d
FENDAS=[[(-6.5,99),(-5.4,93),(-7.4,87.5)],[(5.4,99),(5,94),(6.4,89)],[(-12.6,98),(-12,92),(-14.4,85)],[(16,92),(15,86),(16.4,81)],[(-.4,41),(-1.2,35),(.8,29)],[(6.8,45),(6.2,40),(4.4,35)],[(-7.4,46.4),(-6.4,42),(-7,38.6)],[(-22,60),(-20.4,55),(-17.8,50)],[(23.6,57),(22,52),(19.4,48)]]
def tabua(p): # a placa da cara, sem buracos
    b=base(p); u,y=uy(p); m=poly2(u,y,MASC); h=relevo(u,y)*ss(2,-5,m)*.92; f=np.minimum.reduce([seg2(u,y,L,.9) for L in FENDAS]); return smax((b-3.3-h+2.2*np.exp(-(np.maximum(f+.9,0)/.75)**2))*.88,smax(m*.9,y-(94.5+4.4*np.abs(((u*.15+.35)%2)-1)),.8),1.5)
def oco(p): return ell(p,(1.5,104,-.5),(11.2,14.5,11.2))
def abre(p): u,y=uy(p); return np.minimum(poly2(u,y,OLD),poly2(u,y,OLE)),poly2(u,y,BOCA)
def buracos(p): b=base(p); o,bo=abre(p); return np.minimum(smax(o,-(b+7),1),smax(bo,-(b+12),2))
def galho(P,k=1.6): a,b=A(P[-2][:3],float),A(P[-1][:3],float); n=(b-a)/np.linalg.norm(b-a); return P,b,n,P[-1][3]
def ramos(L,p,k):
    d=None
    for P in L: P,b,n,r=galho(P); q=smax(cad(p,P,2.),(p-b)@n,.55); d=q if d is None else smin(d,q,k)
    return d
G=[[(-10,82,6,7.6),(-21,88,8,5.6),(-29.5,103,7,4)],[(-6,87,9,8),(-9.5,96,9,7),(-16,110,11,4.6)],[(9,88,8,7.5),(9,98,6,5.8),(12,111,3,4.2)],[(13,81,5,7.4),(21,85.5,5,5.6),(31.5,98,6,4.2)],
 [(-8,84,-9,7),(-16,92,-15,5.2),(-21,105,-20,3.8)],[(5,86,-11,7.4),(6,97,-16,5.6),(1,110,-22,4)],[(14,82,-7,6.4),(23,89,-13,4.8),(27,100,-19,3.6)]]
TOCOS=[[(-17,57,4,6),(-24,64,4,4.8),(-28.4,74,2.4,3.2)],[(17,52,4,6),(23.6,58.6,4,4.4),(28,67,2.4,2.9)]]   # os dois cotos ao lado da cara
veio=lambda p:.8*np.exp(-((np.abs(np.sin(X(p)*.36+Y(p)*.2+Z(p)*.4)))/.2)**2)
copa=lambda p:ramos(G,p,2)+veio(p); braD=lambda p:ramos(BD,p,2.2)+veio(p)*.8; braE=lambda p:ramos(BE,p,2.2)+veio(p)*.8; tocos=lambda p:ramos(TOCOS,p,1)+veio(p)*.6
def raiz(L,cx,n):
    def f(p):
        d=None
        for P in L: q=cad(p,P,3.4); d=q if d is None else smin(d,q,3.2)
        return smax(d+1.25*sulcos(p,cx,n),.25-Y(p),.9)
    return f
rD,rE,rT=raiz(D1,-30,7),raiz(D2,22,7),raiz(D3,-3,5)
def corpo(p):
    d=smin(smin(tronco(p),tocos(p),3),copa(p),3.4); d=smax(d,-oco(p),1.4); d=smin(d,braD(p),4.5); d=smin(d,braE(p),4.5); r=smin(smin(rD(p),rE(p),4),rT(p),3); d=smin(d,r,5)
    return smax(d,-buracos(p),.4)
cara=lambda p:smax(tabua(p),-buracos(p),.9)
def fundo(p): o,bo=abre(p); return np.maximum(np.minimum(o,bo)-1.8,np.maximum(tabua(p)+1.1,4-Z(p)))
def ocoP(p): return np.maximum(oco(p)-.6,88-Y(p))
TODOS=G+BD+BE+TOCOS
def topos(p): # madeira clara no corte dos ramos
    d=np.full(p.shape[:-1],99.)
    for P in TODOS: P,b,n,r=galho(P); q=p-b; t=q@n; d=np.minimum(d,np.maximum(-.42-t,ln(q)-r*1.35-.6))
    return d
# ================= CORES =================
MEIA,LUZ_,ESC,FUNDO='#94503a','#b56d45','#5d2d2c','#25101c'
def cMad(p):
    u,y=uy(p); c=mix(tile(MEIA,p),hx(LUZ_),ss(-.2,1,np.sin(X(p)*.21+np.sin(y*.11)*2+Z(p)*.13))*.45); dn=np.minimum(braD(p),braE(p)); f=ss(6,1,np.minimum(dn,copa(p)))
    c=mix(c,hx('#a85e3f'),f*.55); b=base(p); sc=casca(p,u,y)[1]; c=mix(c,hx(ESC),ss(.35,1,sc)*ss(6,2,np.abs(b))*.75*(1-f)*ss(20,34,y))
    s=np.where(X(p)<-8,sulcos(p,-30,7),np.where(X(p)>8,sulcos(p,22,7),0))*ss(32,22,y); c=mix(c,hx(ESC),s*.6); c=mix(c,hx('#b8714a'),ss(28,12,y)*ss(0,14,Z(p))*.35*(1-s)); return mix(c,hx(ESC),ss(9,0,y)*.35)
def cCara(p):
    u,y=uy(p); h=relevo(u,y); c=mix(tile('#cd7c48',p),hx('#e79c60'),np.clip(h/6,0,1)*.7); v=np.abs(np.sin(u*.42+np.sin(y*.1)*1.5)); c=mix(c,hx('#b7683f'),np.exp(-(v/.16)**2)*.35)
    f=np.minimum.reduce([seg2(u,y,L,.9) for L in FENDAS]); c=mix(c,hx('#743529'),ss(.9,-.3,f)*.85); c=mix(c,hx('#b2623d'),ss(44,28,y)*.45); o,bo=abre(p); return mix(c,hx('#a9573a'),ss(2.4,.2,np.minimum(o,bo))*.45)
def cFundo(p): return mix(tile(FUNDO,p),hx('#4a2030'),ss(-9,-1,tabua(p))*.5)
def cTopo(p):
    c=tile('#e8ad74',p); m=np.full(len(p),9.)
    for P in TODOS: P,b,n,r=galho(P); q=p-b; t=q@n; m=np.where((ln(q)<r*1.4+.8),ln(q-t[:,None]*n)/r,m)
    return mix(c,hx('#c58350'),np.exp(-((m-.5)/.12)**2)*.8+ss(.18,.05,m)*.7)
# ================= PESOS =================
def Wc(p,**k): # como W, mas sem acertar a soma para 1
    w=np.zeros((len(p),len(OSSOS)))
    for n,v in k.items(): w[:,NO[n]]+=v
    return w
def macio(D,t): s=np.exp(-np.clip(D-D.min(1,keepdims=True),0,60)/t); return s/s.sum(1,keepdims=True)
def pBraco(p,l):
    B=BD if l=='D' else BE; x=np.abs(X(p)); q=ss(13,26,x); e0,e1=(28,40) if l=='D' else (24.5,35.5); el=ss(e0,e1,x)
    g=[B[0][3:] if l=='D' else B[0][3:],B[1],B[2],B[3]]; g[0]=[B[0][2]]+list(g[0]); D=np.stack([cad(p,P,.8) for P in g],-1); s=macio(D,1.1)
    m=np.array(dict(BO_AT)['mao'+l]); a=np.array(dict(BO_AT)['ante'+l]); u=m-a; L=ln(u); pu=ss(.25,1.15,((p-a)@u)/(L*L)) # o pulso
    w=Wc(p,**{'peito':1-q+1e-9,'braco'+l:q*(1-el)}); w[:,NO['ante'+l]]+=q*el*(1-pu)
    for i,(n,b) in enumerate(DM[l]):
        b=A(b,float); P=g[i]; d=A(P[-1][:3],float)-b; k=ss(-2.4,3.4,(p-b)@d/ln(d)); w[:,NO[n+l]]+=q*el*pu*s[:,i]*k; w[:,NO['mao'+l]]+=q*el*pu*s[:,i]*(1-k)
    return w
def pPerna(p,l):
    R_=D1 if l=='D' else D2; sg=-1 if l=='D' else 1; cx=-8 if l=='D' else 2.5; o=(X(p)-cx)*sg; y=Y(p); co=ss(1,11,o)*.5+ss(29,17,y)*.5; co=ss(.15,.85,co); ca=ss(11,21.5,o); pe=ss(18.5,9,y)
    w=Wc(p,**{'anca':(1-co)*(1-pe)+1e-9,'coxa'+l:co*(1-ca)*(1-pe),'canela'+l:co*ca*(1-pe)}); g=[R_[1],R_[2],R_[3],R_[4],R_[6]]; D=np.stack([cad(p,P,.8) for P in g],-1); s=macio(D,1.2)
    for i,(n,b) in enumerate(DP[l]):
        b=A(b,float); d=A(g[i][-1][:3],float)-b; k=ss(-3,4.4,(p-b)@d/ln(d)); w[:,NO[n+l]]+=pe*s[:,i]*k; w[:,NO['pe'+l]]+=pe*s[:,i]*(1-k)
    return w
BO_AT=[(n,q) for n,_,q in OSSOS]
def pCorpo(p):
    y=Y(p); a=ss(26,46,y); b=ss(44,66,y); c=ss(84,97,y); T=W(p,anca=1-a+1e-6,peito=a*(1-b),cabeca=a*b*(1-c),copa=a*b*c)
    s=macio(np.stack([np.minimum(np.minimum(tronco(p),tabua(p)),tocos(p)),copa(p),braD(p),braE(p),rD(p),rE(p),rT(p)],-1),1.7); t=ss(83,95,y); k=ss(-8,-22,Z(p))
    M=[T,W(p,cabeca=1-t+1e-9,copa=t),pBraco(p,'D'),pBraco(p,'E'),pPerna(p,'D'),pPerna(p,'E'),W(p,anca=1-k+1e-9,peT=k)]
    return sum(s[:,i:i+1]*M[i] for i in range(7))
def ossoFolha(b,o): # a folha agarra-se ao osso do galho de onde nasce
    if o in ('anteD','anteE'):
        l=o[-1]; B=BD if l=='D' else BE; d=[float(cad(b[None],P,.8)[0]) for P in (B[0][3:],B[1],B[2],B[3])]; return DM[l][int(np.argmin(d))][0]+l
    return o
# ================= OLHOS E LÍNGUA =================
OC=[((-7.7,69.8),(6.5,6.2,4.9),(.34,71.6)),((11.9,69.2),(5.6,6.2,4.9),(-.36,71.2)) ]
AV.OC[:]=OC
def cOlho(i): c,a,r=AV.noc(i); return lambda p:mix(mix(tile('#fff3d2',p),hx('#e9c088'),ss(OC[i][2][1]-3.6,OC[i][2][1]-.4,Y(p)-OC[i][2][0]*(X(p)-OC[i][0][0]))*.8),hx('#f0cf9c'),ss(66.4,64,Y(p))*.6)
def lingua(p): d=smin(ell(p,(-3,47.6,11.4),(7,5.2,8.6)),ell(p,(6.4,47.4,11.4),(6.8,4.9,8.6)),1.6); return smax(smin(d,ell(p,(1.6,44,9),(10,5,9)),3),base(p)+1.2,1)
# ================= FRUTA =================
def maca(p):
    q=p-A(MA); r=np.sqrt(X(q)**2+Z(q)**2); a=np.arctan2(X(q),Z(q)); y=Y(q); R=12.2*(1-.07*ss(2,-11,y)); d=(np.sqrt((r/R)**2+(np.where(y<0,y/10.6,y/11.2))**2+1e-6)-1)*10.8+.5*np.cos(a*5)*ss(1,-10,y)*ss(1,6,r)
    d=smax(d,-(np.sqrt((r/5.6)**2+((y-12.4)/5)**2)-1)*4.6,3.4); return smax(d,-(np.sqrt((r/3.4)**2+((y+12)/3)**2)-1)*2.6,2.6)
laranja=lambda p:smax(ell(p,LA,(9.1,8.7,9.1)),-ell(p,(LA[0],LA[1]+9.3,LA[2]),(2.4,1.7,2.4)),1.2)
pera=lambda p:smax(smin(ell(p,PE,(9.1,8.5,9.1)),ell(p,(PE[0]-.3,PE[1]+8.6,PE[2]),(5.2,6,5.2)),6),-ell(p,(PE[0]-.3,PE[1]+15.2,PE[2]),(2,1.4,2)),1)
def cFr(a,b,l,c,r): return lambda p:(lambda s:mix(mix(tile(a,p),hx(b),ss(.1,1.05,-s)),hx(l),ss(.35,1.1,s)*.6))((-(X(p)-c[0])*.4+(Y(p)-c[1])*.75+(Z(p)-c[2])*.45)/r)
pes=lambda L:(lambda p:np.minimum.reduce([cad(p,P,.8) for P in L]))
PEM,PEL,PEP=[(MA[0],MA[1]+5.6,MA[2],.9),(MA[0]-.4,MA[1]+10,MA[2],.85),(MA[0]-1.4,MA[1]+14.5,MA[2],1.3)],[(LA[0],LA[1]+7,LA[2],.9),(LA[0]+.6,LA[1]+12.6,LA[2]-.4,1.2)],[(PE[0]-.2,PE[1]+12.6,PE[2],.8),(PE[0]-.8,PE[1]+17.4,PE[2],1.2)]
# ================= MANHA: placas de casca =================
def cPl(p): return AV.cPl(p)
E1=lambda p:np.where((Z(p)>6)&(Y(p)>40)&(Y(p)<90)&(np.abs(X(p))<24),2.2,1.)*np.where(Y(p)<4,.6,1)
PEC=ZB.PEC={
 'corpo':P([(corpo,cMad,0,.06),(cara,cCara,.0,.1),(fundo,cFundo,0,0,1),(ocoP,grad('#7e4632','#4a2424',99,90),0,0,1),(topos,cTopo,0,.05,1)],pCorpo,27000,.55),
 'olhoD':P([(AV.olho(0),cOlho(0),0,.45)],um('olhoD'),620,.3,l=0,ao=.4),'olhoE':P([(AV.olho(1),cOlho(1),0,.45)],um('olhoE'),620,.3,l=0,ao=.4),
 'lingua':P([(lingua,grad('#8f4458','#54263a',50,43),0,.4)],AV.pTr,700,.4,l=0,ao=.6),
 'maca':P([(maca,cFr('#e4182f','#9a0a24','#ff4a45',MA,12),0,1.),(pes([PEM]),cor(ESC),0,0)],um('maca'),1500,.45),'laranja':P([(laranja,cFr('#ff8a1c','#d9540c','#ffb03e',LA,9),0,.7),(pes([PEL]),cor(ESC),0,0)],um('laranja'),1000,.42),'pera':P([(pera,cFr('#ffd02e','#d48f0c','#ffe768',PE,10),0,.7),(pes([PEP]),cor(ESC),0,0)],um('pera'),1100,.42),
 'cascaA':P([(AV.placa('cascaA'),cPl,0,.05)],um('cascaA'),900,.6,ao=0),'cascaB':P([(AV.placa('cascaB'),cPl,0,.05)],um('cascaB'),700,.6,ao=0),'cascaC':P([(AV.placa('cascaC'),cPl,0,.05)],um('cascaC'),800,.6,ao=0),
}
PEC['corpo']['q']=E1; ZB.FORA=('olhoD','olhoE','lingua','cascaA','cascaB','cascaC'); ZB.SOLTAS=('folhas',); ZB.FINA=True
# ================= FOLHAS: uma a uma =================
def folhas():
    V=[];N=[];T=[];C=[];Wt=[]; NL=9; M=3; CL,ES,NE,TR,BE_=[hx(s) for s in ('#97cb38','#6aa630','#417a24','#79b035','#b6de58')]
    def malha(Q,c,w,vira=False): # Q: grelha (i,j,3)
        a,b=Q.shape[:2]; k=len(V); du=np.gradient(Q,axis=0); dv=np.gradient(Q,axis=1); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; n=-n if vira else n
        V.extend(Q.reshape(-1,3)); N.extend(n.reshape(-1,3)); C.extend(np.broadcast_to(c,(a,b,3)).reshape(-1,3)); Wt.extend([w]*(a*b))
        for i in range(a-1):
            for j in range(b-1): q=k+i*b+j; t=((q,q+b,q+1),(q+1,q+b,q+b+1)); T.extend([(x,z,y) for x,y,z in t] if vira else t)
    for idx,l in enumerate(FT+FD+FE):
        b,t,w,o,n=l; L=np.linalg.norm(t-b); u=(t-b)/L; n=n-u*(n@u); n/=np.linalg.norm(n); v=np.cross(n,u); W1=1.16*w/2; s=np.linspace(0,1,NL+1)**.92; dobra=(.16+.05*np.sin(idx*2.3))*L; tor=.18*np.sin(idx*1.7)
        larg=W1*np.sin(np.pi*np.clip(s,0,1)**.78)**.82*(1-.12*s); larg[0]=.5; larg[-1]=.12
        def sup(s_,x,lw,esp): # x -1..1 na largura; a folha arqueia ao comprido e faz calha
            c=b+u*L*s_+n*(dobra*(4*s_*(1-s_))*.55-dobra*.35*s_**2+esp); a=x*lw; ang=tor*s_; vv=v*np.cos(ang)+n*np.sin(ang); return c+vv*a+n*(np.abs(a)*.30-.018*a*a)
        g=lambda xs,esp:A([[sup(si,x,lw,esp if abs(x)<.999 else 0) for x in xs] for si,lw in zip(s,larg)])
        w_=NO[ossoFolha(A(b,float),o)]; r=.13; e=.75
        lado=np.linspace(r,1,M+1); som=np.clip(np.linspace(0,1,M+1),0,1)[None,:,None]
        for sg,c0 in ((1,CL),(-1,ES)):
            xs=sg*lado; col=c0+(BE_-c0)*(ss(.7,1,som)*.45)+(NE-c0)*(ss(.3,0,som)*.28); vei=(np.sin(s*np.pi*7)[:,None,None]>.55)*.10; col=col*(1-vei*(som>.1)*(som<.95)); malha(g(xs,e),col,w_,sg<0)
        malha(g([-r,0,r],e+.18)-np.array([[[0,0,0]]])+n*A([0,.18,0])[None,:,None],NE+(ES-NE)*.25,w_)
        for sg in (1,-1): malha(g(sg*np.linspace(0,1,3),-e),TR*.8,w_,sg>0)
        # pé: um tubinho que entra no ramo
        p0,p1,p2=b-u*4.6-n*2.2,b-u*1.4-n*.3,b+u*1.6+n*e*.4; Q=[]
        for i in range(5):
            h=i/4; c=(1-h)**2*p0+2*h*(1-h)*p1+h*h*p2; Q.append([c+(v*np.cos(a)+n*np.sin(a))*(1.05-.3*h) for a in np.linspace(0,2*np.pi,7)])
        malha(A(Q),NE*(.75)+hx('#7a5a30')*.25,w_,True)
    V,N,T,C=A(V),A(N),A(T),A(C,float); Wm=np.zeros((len(V),len(OSSOS))); Wm[np.arange(len(V)),Wt]=1
    fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); m=(fn*N[T].sum(1)).sum(1)<0; T[m]=T[m][:,::-1]; T=T[ln(fn)>1e-6]
    return 'folhas',[(V,N,T,C,Wm,np.full(len(V),.35),1,.75)]
if __name__=='__main__': ZB.grava(sys.argv[1],int(sys.argv[2]),'ESC_ARVORE','folhas','do Donny (gerada por fontes/arvore2-esculpe.py)',[folhas()])
