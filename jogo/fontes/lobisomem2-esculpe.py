# Escultura 3D do lobisomem, refeita de raiz: um corpo só, contínuo, montado sobre o esqueleto (costelas, bacia, músculos, mãos e patas), com a cabeça feita como um crânio de lobo:
# focinho, maxilar com dobradiça, bochechas que esticam, gengivas, dentes, língua. O pelo são madeixas em camadas que crescem do corpo. Gera lobis.js
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); L0=importlib.import_module("lobisomem-esculpe"); E=sys.modules["esculpe"]
from esculpe import *
import pele as Q
from pele import *
orel=L0.orel; Q.prepara()
PELO,ESC,MEIO,CLARO,CREME,PELE,LAR='#35607e','#1b3247','#4c7f9e','#8fb9cf','#dfeaee','#22303f','#ff7a2c'
AB=.55 # a boca é esculpida aberta (em radianos), para o interior ficar bem feito; quem anima subtrai este valor para a fechar
PIV=(0,87,6.5)
def fecha(p): q=rot(p,PIV,rx=AB); return q+A(PIV,float) # leva um ponto da boca aberta para onde estaria com ela fechada
def abre(P): # o contrário, para pontos soltos
    c,s=np.cos(AB),np.sin(AB); o=[]
    for t in P: y,z=t[1]-PIV[1],t[2]-PIV[2]; o.append((t[0],PIV[1]+c*y-s*z,PIV[2]+s*y+c*z)+tuple(t[3:]))
    return o
# ---------- músculos e volumes ----------
def torax(p):
    q=ab(p); d=smin(ell(p,(0,68,-.6),(15,11.6,10.6)),cone(q,(3,76,-3),(14,75.5,-1.5),6.6,5.2),4)           # caixa das costelas e trapézio
    d=smin(d,ell(rot(q,(6.4,70.2,6.6),rz=-.18,rx=.12),(0,0,0),(7.2,5.3,4.2)),1.6)                              # peitorais
    d=smin(d,ell(rot(q,(11.6,65,-3.2),rz=.22),(0,0,0),(4.4,9.5,6.4)),2.6)                                     # dorsais
    for k in range(3): d=smin(d,cad(q,[(8.2,62.8-k*3.2,6.6-k*.4,1.5),(11.6-k*.7,60.6-k*3,2.6,1.3)],.8),1.1)    # costelas
    return smax(d,-cad(p,[(0,76,10.6,.9),(0,65.4,11.4,.9)]),1.4)
def ventre(p):
    q=ab(p); d=cone(p,(0,61,-.4),(0,49,-.3),8.8,6.9)
    for y in (60.4,55.8,51.4): d=smin(d,ell(q,(2.7,y,6.6),(2.9,2.4,2.7)),.6)
    return smin(d,ell(rot(q,(7,53.4,2.4),rz=-.25),(0,0,0),(2.4,5.4,4.4)),1.2)
def bacia(p): return smin(ell(p,(0,46,-.6),(9.4,6.4,7.4)),ell(ab(p),(4.6,43.6,-4),(5.2,5.8,5)),2.5)
def pescoco(p): return smin(cone(p,(0,74,-2),(0,91,-1),8.8,8),cone(ab(p),(4.6,76,6),(6.6,88,3),2.6,3),2)
def ombro(p): return smin(ell(p,(17.4,74.2,-.4),(8.2,7.4,7.6)),cone(p,(12,73,2),(19,72.4,2.6),4.6,5),2.4)
def bracoF(p): d=smin(cone(p,(17,73.2,0),(33,72.5,0),5.6,4.2),ell(p,(25,73.4,2.6),(7,4.6,3.9)),1.8); return smin(d,ell(p,(25.6,72.6,-2.9),(7.6,4.8,3.6)),1.8)
def anteF(p):
    d=cad(p,[(33,72.5,0,4.5),(39.5,72.6,0,6.3),(46,72.3,0,5.2),(54,72,0,3.9)],3); d=smin(d,ell(rot(p,(40,74.2,2.4),rz=-.06),(0,0,0),(8,4,4)),1.4); return smin(d,ell(p,(33,72,-3.4),(3,3,2.4)),1.6)
def maoF(p):
    d=smin(ell(p,(59.6,71.8,0),(7.4,4,7.4)),cone(p,(52,72,0),(57,72,0),4,4.6),2.4)
    for z in (-5.4,0,5.4): d=smin(d,cone(p,(57,73.6,z*.6),(65.6,73.8,z),1.5,2.1),1.)  # tendões
    return smin(d,ell(p,(58.6,69.8,5.8),(4.8,2.8,3.6)),1.4)
DED=[(-5.4,-1.2),(0,.9),(5.4,-.6)]
def dedoP(z,l): return [(64.6,72.6,z,3.1),(71.6+l,73.7,z*1.12,2.85),(78+l,70.8,z*1.2,2.35)]
def dedosF(p):
    d=None
    for z,l in DED: P=dedoP(z,l); q=smin(cad(p,P,.5),ell(p,(71.6+l,74.2,z*1.12),(2.9,2.6,2.8)),.6); d=q if d is None else smin(d,q,.35)
    return d
POL=[(56.5,70.8,5.4,3.3),(61.6,68.8,11.4,3),(66.8,66.6,14.2,2.4)]
def polF(p): return smin(cad(p,POL,.6),ell(p,(61.6,69.4,11.6),(2.9,2.6,2.7)),.6)
def garra(P,k=.9): # garra grossa, com a base mais larga e o dorso mais fino
    return lambda p:cad(p,P,k)
GMAO=[[(77.2+l,71.2,z*1.2,2.15),(82.4+l,69.9,z*1.25,1.95),(87+l,65.6,z*1.27,1.25),(88.6+l,60.4,z*1.27,.18)] for z,l in DED]+[[(66.2,66.9,14,2.1),(70.6,64.8,15.6,1.75),(73.6,60.6,16.2,1.05),(74,56.6,16,.18)]]
def coxaF(p):
    d=cad(p,[(7,45,-1.2,6.6),(8.6,38,2.2,6.7),(9.6,30.4,6.4,4.9)],3); d=smin(d,ell(rot(p,(10.4,36.6,6),rx=-.32),(0,0,0),(4.6,7.6,3.8)),1.4); d=smin(d,ell(rot(p,(8.6,37,-3.4),rx=-.42),(0,0,0),(5.4,7.4,4)),1.8); return smin(d,ell(p,(9.7,29.6,9.4),(3.3,3.3,2.6)),1.4)
def canelaF(p): d=cad(p,[(9.6,29.8,6,4.6),(10.2,24.6,0,3.9),(11,17.4,-6.6,2.9)],2.4); d=smin(d,ell(rot(p,(10.2,25.2,-2),rx=.72),(0,0,0),(4.3,7,3.4)),1.6); return smin(d,ell(p,(11,16.6,-8.6),(2.4,2.6,2.6)),1.2)
def peF(p):
    d=cad(p,[(11,17,-6.8,3),(11.6,10.4,-3.4,3.2),(12,5.6,2,4.5)],2)
    for x in (-4.7,0,4.7): e=2 if x==0 else 0; q=smin(cad(p,[(12+x*.5,6,3,3.6),(12+x*1.05,5.8,9.4+e,3.5),(12+x*1.2,4,14.4+e,2.9)],1),ell(p,(12+x*1.05,7.2,9.6+e),(3.1,2.8,3.2)),.8); d=smin(d,q,.7)
    return smax(d,.2-Y(p),.8)
GPE=[[(12+x*1.2,5,14.8+e,2.2),(12+x*1.26,4.6,18.6+e,1.9),(12+x*1.3,2.8,21.6+e,1.15),(12+x*1.32,.6,23.2+e,.2)] for x,e in ((-4.7,0),(0,2),(4.7,0))]
RABO=[(0,47,-6.5,3.8),(0,44.6,-16,4.4),(0,43.6,-27,4.8),(0,48,-37,3.8),(0,55,-42.6,1.6)]
def rabF(p): return cad(p,RABO,3)
# ---------- cabeça ----------
def labio(z,x): return 87.0+2.1*np.exp(-((z-20)/4.6)**2)-.5*ss(25,29,z)
def cranio(p):
    q=ab(p); d=smin(ell(p,(0,95,0),(12.2,10.4,12.4)),ell(q,(7.6,90.6,4.6),(5.6,6,6.4)),3)                         # caixa do crânio e músculo da mandíbula
    d=smin(d,cad(q,[(1.4,97.9,14,2.3),(6.2,99.4,13,2.5),(10.4,101.6,8,1.6)],1.2),1.6)                               # arcadas por cima dos olhos
    d=smin(d,ell(q,(7.8,90.4,10.4),(4.4,3,4)),1.8)                                                             # maçãs do rosto
    f=smin(tubo(p,(0,90.6,9),(0,90,27.6),6.6,4.1,1.12),cone(p,(0,97.2,9),(0,93.2,28),3.5,2.2),2.2); f=smin(f,ell(q,(2.7,89,27.4),(2.7,3,3.8)),1.4); f=smin(f,ell(q,(4.9,90.2,17.6),(2.4,3,5)),1.4) # focinho, cana do nariz, beiços
    for k,z in enumerate((17.4,20.4,23.2)): f=smin(f,cad(q,[(1.2,95.2-k*.7,z,.95),(3.7-k*.2,93.4-k*.5,z-1.2,1.05),(5.4-k*.4,91-k*.1,z-.4,.6)]),.45)                          # rugas de quem rosna
    d=smin(d,f,2.6); olhoB=ell(rot(p*A((1,1,1.)) if False else q,(6.5,95.1,12.6),rz=.44,ry=.5),(0,0,0),(4.7,2.4,3.8)); d=smax(d,-olhoB,.9)
    corte=np.where(Z(p)>7.5,labio(Z(p),X(p))-Y(p),-9.); corte=smin(corte,Z(p)-9.4,1.2)
    d=smax(d,corte,1.); return smax(d,-ell(p,(0,86.6,18),(4.3,4.2,11.4)),.6)
def maxil(p): # maxilar de baixo, em coordenadas de boca fechada
    r=fecha(p); q=ab(r); d=cad(q,[(6.6,85.2,5.4,3.8),(4.6,83.2,14,3.5),(2.0,82.5,24.4,2.8)],1.6); d=smin(d,ell(r,(0,82.7,25),(3.5,2.5,3.1)),1.6); d=smin(d,tubo(r,(0,82.4,8),(0,82,24),5.2,3.2,1.5),2)
    c=Y(r)-(85.9+.5*np.exp(-((Z(r)-24)/3)**2)-.5*np.exp(-((Z(r)-17)/4)**2)); d=smax(d,smin(c,9.6-Z(r) if False else c,1),1.); return smax(d,-ell(r,(0,86.8,16),(3.5,3.8,10.4)),.6)
CANTO=[(6.7,89.4,8.6),(6.5,84.8,8.6)]
def bochecha(p): q=ab(p); b=abre([CANTO[1]])[0]; d=cone(q,CANTO[0],b,2.3,2.2); return smin(d,cone(q,(5.6,87.4,7),(5.4,82.6,6.4),3.4,3.2),1.5)
def pMax(p): return W(p,boca=1)
def pBoch(p): t=ss(88.6,83.4,Y(p)); return W(p,cabeca=1-t+1e-6,boca=t)
def goela(p): return smin(ell(p,(0,84.4,8.6),(4.6,4.6,6.4)),ell(p,(0,81.5,4.5),(3.4,4,4)),1.5)
def dentro(p): # quanto cada ponto está virado para dentro da boca
    q=ab(p); a=ell(p,(0,86.6,18),(4.3,4.2,11.4)); b=ell(fecha(p),(0,86.8,16),(3.5,3.8,10.4)); return np.minimum(np.minimum(a+3*(Y(p)>91.5),b),goela(p))
def boca_(p,c): d=dentro(p); c=mix(c,hx('#7c1f38'),ss(.75,.25,d)*ss(5.6,4.9,np.abs(X(p)))); return mix(c,hx('#23060f'),ss(14,8.5,Z(p))*ss(1.,.4,d)*ss(5.8,5,np.abs(X(p))))
# ---------- pesos ao longo dos membros ----------
def pTor(p): t=ss(50,59,Y(p)); return W(p,anca=1-t+1e-6,peito=t)
def pPes(p): t=ss(76,88,Y(p)); return W(p,peito=1-t+1e-6,cabeca=t)
def pBra(p): t=ss(29,37,X(p)); s=ss(10,20,X(p)); return W(p,peito=(1-s)+1e-6,bracoE=s*(1-t),anteE=s*t)
def pAnt(p): t=ss(50,57,X(p)); s=ss(29,37,X(p)); return W(p,bracoE=(1-s)+1e-6,anteE=s*(1-t),maoE=s*t)
def pMao(p): t=ss(50,57,X(p)); s=ss(62,67,X(p)); return W(p,anteE=1-t+1e-6,maoE=t*(1-s),dedosE=t*s)
def pCox(p): t=ss(34.5,26.5,Y(p)); s=ss(49,41,Y(p)); return W(p,anca=1-s+1e-6,coxaE=s*(1-t),canelaE=s*t)
def pCan(p): t=ss(20.5,14.5,Y(p)); s=ss(34.5,26.5,Y(p)); return W(p,coxaE=1-s+1e-6,canelaE=s*(1-t),peE=s*t)
def pRab(p): z=-Z(p); a=ss(14,23,z); b=ss(27,37,z); c=ss(5,11,z); return W(p,anca=1-c+1e-6,rabo1=c*(1-a),rabo2=c*a*(1-b),rabo3=c*a*b)
# ---------- cores do corpo (o pelo tem as dele) ----------
def cBase(p):
    x=np.abs(X(p)); y=Y(p); z=Z(p); c=tile(PELO,p); c=mix(c,hx(ESC),ss(-2,-9,z)*.55); return c
def cPeito(p): c=cBase(p); f=ss(2.5,6,Z(p)); return mix(c,hx(CLARO),f*ss(10.5,6.5,np.abs(X(p)))*.8)
def cEscuro(a,b,eixo): return lambda p:mix(tile(PELO,p),hx(ESC),ss(a,b,p[...,eixo]))
def cCran(p):
    x=np.abs(X(p)); y=Y(p); z=Z(p); c=tile(PELO,p); c=mix(c,hx(ESC),ss(97.5,102,y)*ss(12,4,z)*.75)
    m=ss(.4,-.4,np.maximum(92.2-.26*(x-3)+.9*np.sin(x*2.1)-0-y,y-200)*-1)*ss(5,8,z)                       # metade de baixo da cara, clara
    c=mix(c,hx(CREME),m); 
    c=mix(c,hx(ESC),ss(3.4,2.4,x+.25*np.abs(z-14))*ss(11,15,z)*ss(91,92.4,y))                              # cana do nariz escura
    d=ell(rot(ab(p),(6.5,95.1,12.6),rz=.44,ry=.5),(0,0,0),(4.7,2.4,3.8)); c=mix(c,hx('#0d1420'),ss(2.1,1.1,d)*ss(5,8,z))        # à volta dos olhos
    lb=y-labio(z,x); c=mix(c,hx('#14161f'),ss(1.,.45,lb)*ss(9.5,12,z)); # beiço preto
    for k in (-1.7,1.7): u=X(p)+6.2+k-.2*(y-99); c=mix(c,hx(LAR),ss(.95,.55,np.abs(u)+.16*np.maximum(0,np.abs(y-101.5)-3))*ss(97.4,98.4,y)*ss(107,105,y)*ss(3,6,z))
    return c
def cMax(p):
    r=fecha(p); x=np.abs(X(r)); y=Y(r); c=mix(mix(tile(CREME,p),hx(CLARO),ss(20,12,Z(r))),hx(PELO),ss(11,4,Z(r))); t=85.9+.5*np.exp(-((Z(r)-24)/3)**2)-.5*np.exp(-((Z(r)-17)/4)**2)
    c=mix(c,hx('#14161f'),ss(t-1.5,t-.9,y)); d=ell(r,(0,86.8,16),(3.5,3.8,10.4)); return mix(c,hx('#6e1a30'),ss(.7,.2,d))
def cBoch(p): return mix(mix(tile(PELO,p),hx(CLARO),ss(90,86,Y(p))*.7),hx('#3a1320'),ss(6.6,5.2,np.abs(X(p)))*ss(8,10,Z(p)))
MAO=lambda p:mix(mix(tile(PELO,p),hx(PELE),ss(43,54,X(p))),hx('#4b3b48'),ss(70.6,69.2,Y(p))*ss(52,57,X(p)))
PEC=lambda p:mix(tile(PELO,p),hx(PELE),ss(21,13,Y(p)))
# (volume, pesos, cor, quanto se funde com o resto, dos dois lados)
Q.VOL[:]=[(torax,pTor,cPeito,0,0),(ventre,pTor,cPeito,3,0),(bacia,w1('anca'),cBase,3,0),(pescoco,pPes,cBase,4,0),(ombro,pBra,cBase,3,1),(bracoF,pBra,cBase,2.5,1),(anteF,pAnt,MAO,1.6,1),(maoF,pMao,MAO,1.8,1),(dedosF,pMao,MAO,1.,1),(polF,w1('maoE'),MAO,1.2,1),
 (coxaF,pCox,cBase,2.5,1),(canelaF,pCan,PEC,1.6,1),(peF,pCan,PEC,1.4,1),(rabF,pRab,cBase,2,0),(cranio,w1('cabeca'),cCran,3,0),(maxil,pMax,cMax,.5,0),(bochecha,pBoch,cBoch,1.4,0)]
Q.CX.update({'torax':(-22,54,-16,22,84,14),'ventre':(-14,46,-12,14,66,12),'bacia':(-14,34,-14,14,56,11),'pescoco':(-14,62,-13,14,102,12),'ombro':(6,64,-10,28,84,10),'bracoF':(9,64,-9,39,80,9),'anteF':(26,63,-9,60,82,9),'maoF':(46,64,-10,70,79,12),'dedosF':(60,65,-11,84,79,11),'polF':(51,61,0,71,76,18),'coxaF':(-4,23,-13,20,56,14),'canelaF':(4,12,-13,17,37,12),'peF':(1,-1,-12,24,22,21),'rabF':(-6,36,-46,6,58,-1),'cranio':(-17,80,-14,17,109,31),'maxil':(-13,64,-1,13,92,30),'bochecha':(-11,74,1,11,93,14)})
def pelagem():
    # juba: quatro fiadas em telha, da nuca aos ombros, mais compridas atrás e dos lados
    tr=lambda a:np.abs(a)/np.pi
    anel(0,73.5,-1.2,13.4,9.2,np.linspace(-np.pi,np.pi,14)[:-1]+.12,1,.55,lambda a:8.5+7.5*tr(a),lambda a:4.4+.9*tr(a),c0=ESC,c1=PELO,m=.5)
    anel(0,79.5,-.8,11.6,9.2,np.linspace(-np.pi,np.pi,13)[:-1],1,.62,lambda a:10+7.5*tr(a),lambda a:4.5+.8*tr(a),c0=PELO,c1=MEIO)
    anel(0,85.5,-1,10.8,9,np.linspace(-np.pi,np.pi,12)[:-1]+.26,1,.75,lambda a:8.5+8*tr(a),lambda a:4.3+.9*tr(a),c0=PELO,c1=CLARO)
    # peito: um bico de pelo claro no meio
    for x,y,l,w in ((-4.6,75.5,9,3.2),(4.6,75.5,9,3.2),(0,76.5,12.5,3.8),(-2.6,70.6,8.5,2.8),(2.6,70.6,8.5,2.8),(0,68.4,9.5,3)): mad((x,y,8.4),(x*.03,-1,.30),(x*.08,.1,1),l,w,c=.6,c0=CLARO,c1=CREME,m=.45)
    # crina: da testa ao fundo das costas, inclinada para trás
    n=0
    for y,z,l,w,lev in ((104.6,4,9,2.9,1.1),(104.8,-1.5,11.5,3.3,.75),(102.6,-6,13.5,3.5,.42),(98,-9,14.5,3.7,.2),(92,-10,15,3.8,.02),(86,-9.8,15,3.9,-.12),(80,-10.4,14.5,3.9,-.25),(74,-11,13.5,3.8,-.38),(68,-10.8,12,3.5,-.5),(62,-9.8,10,3.2,-.6),(56,-8,8,2.9,-.7)):
        fila=(0,) if n<1 else (-3.3,-1.15,1.15,3.3) if n in(3,5) else (-1.15,1.15) if n%2 else (-2.2,0,2.2)
        for f in fila: a=abs(f); g=rng.uniform(-1,1); mad((f*(2.7+.12*n),y-a*.9,z+a*.9),(f*.30+g*.08,lev-.35+g*.08,-.78),(f*.3,1,-.2 if y>100 else -1.1),l*(1-.10*a+.08*g),w*1.16,g=w*.48,c=l*.10,c0=ESC,c1=PELO if a>1.5 else MEIO,m=.6)
        n+=1
    for L in (-1,1):
        k=lambda x:L*x
        # patilhas: três fiadas que nascem atrás da bochecha e varrem para trás e para fora
        for y,z,dy,l,w in ((97.5,2.5,.32,10.5,3.5),(93.2,4,.0,12.5,4),(88.8,4.4,-.42,12.5,4),(84.8,4,-.85,11,3.7)): mad((k(9.4),y,z),(k(1),dy,-.55),(k(.6),.2,1),l,w,c=-1.4,c0=PELO,c1=CLARO,m=.5)
        for y,z,dy,l,w in ((95,6.6,.1,8,2.7),(90.8,7.4,-.3,8.5,3),(86.8,6.8,-.85,8.5,2.9)): mad((k(9.4),y,z),(k(.95),dy,-.42),(k(.5),.2,1),l,w,c=-.8,c0=CLARO,c1=CREME,m=.35)
        # tufos ao pé das orelhas
        mad((k(4.6),103.4,2.4),(k(.35),1,-.35),(0,.3,1),7,2.6,c=-.6,c0=ESC,c1=PELO)
        # ombros: três lâminas grandes sobrepostas, para fora e para baixo
        for x,y,z,dx,dy,dz,l,w in ((14.5,80.4,-3,.95,.42,-.45,11.5,4.2),(16.5,80.2,1.2,1,.16,.0,11,4.2),(15.5,79,4.6,.95,-.05,.38,9.5,3.7),(19.6,78.6,-4.6,1,.10,-.5,10.5,3.9)): mad((k(x),y,z),(k(dx),dy,dz),(k(.1),1,.1*dz),l,w,c=-1.2,c0=PELO,c1=CLARO,m=.6)
        for x,y,z,dy,dz,l,w in ((27,76.4,-2.6,.35,-.6,8,3.1),(29,75.6,2.6,.3,.45,7,2.7),(30.6,69.4,-2.6,-.55,-.7,8.5,3.2)): mad((k(x),y,z),(k(.75),dy,dz),(0,np.sign(dy),dz),l,w,c=-.6,c0=PELO,c1=MEIO)
        # antebraço: pelo a apontar para o cotovelo, em duas fiadas, como uma manopla
        for x,l in ((44,12.5),(51.5,11)):
            for a,f in ((-2.3,.85),(-1.45,1.1),(-.6,1.15),(.3,1.),(1.2,.82)): s,c=np.sin(a),np.cos(a); r=5.2 if x<48 else 4.3; mad((k(x),72.4+c*r*.86,s*r*.86),(k(-1),c*.46,s*.46),(k(.2),c,s),l*f,3.4*f,c=1.2,c0=PELO if x>48 else MEIO,c1=CLARO if x<48 else MEIO,m=.6)
        # ancas e coxas: tufos por baixo dos calções, à frente do joelho e atrás
        for x,y,z,dx,dy,dz,l,w in ((13.6,33.6,3,.38,-1,-.1,9.5,3.3),(12.6,33.6,8.6,.25,-1,.18,8.5,3.1),(7.6,33.4,9.4,-.15,-1,.2,8,3),(11.4,34,-3.4,.22,-1,-.35,10,3.4),(6,34,-2.6,-.2,-1,-.3,8.5,3)): mad((k(x),y,z),(k(dx),dy,dz),(k(x-9.4),0,z-3),l,w,c=.8,c0=PELO,c1=CLARO,m=.58)
        # jarrete: o tufo de trás da canela, como nos lobos
        for x,y,z,dx,dy,dz,l,w in ((10.4,26.4,-3.8,0,.25,-1,9,3.1),(10.9,21.4,-7.4,.05,.12,-1,9,3),(12.9,23,-3,.7,-.15,-.8,7,2.5),(8.4,23,-3,-.6,-.15,-.8,6.4,2.4),(13,17.6,-6,.7,-.7,-.3,6.5,2.3),(9.2,17.6,-6,-.6,-.7,-.3,6,2.2),(11,17.4,-2.6,0,-1,.55,6,2.4)): mad((k(x),y,z),(k(dx),dy,dz),(k(dx*.6),1,.1) if dy>-.5 else (k(dx),.2,.5),l,w,c=.4,c0=PELO,c1=MEIO)
    # queixo: barbicha presa ao maxilar
    for x,y,z,l,w in ((0,80.4,24.6,5,2.3),(-2.4,80.3,20.4,5,2.2),(2.4,80.3,20.4,5,2.2),(-4.4,80.6,14.4,6.4,2.6),(4.4,80.6,14.4,6.4,2.6),(-1.6,80.2,16,5.4,2.4),(1.6,80.2,16,5.4,2.4)):
        a=abre([(x,y,z)])[0]; b=abre([(x*1.35,y-1,z-.35)])[0]; u=A(b)-A(a); mad(a,u,(x*.2,0,1),l,w,c=.3,c0=CREME if abs(x)<4 else CLARO,c1='#ffffff' if abs(x)<4 else CREME,osso='boca')
    # cauda: cheia, com fiadas que engrossam e a ponta clara
    P=A(RABO)
    for i,(t,n,l,w) in enumerate(((.7,5,9,3.2),(1.35,6,11,3.8),(2.05,6,12,4.1),(2.75,6,12,4),(3.4,5,10.5,3.4))):
        j=int(t); f=t-j; a=P[j]*(1-f)+P[j+1]*f; u=un(P[j+1][:3]-P[j][:3]); e1=un(np.cross(u,(1,0,0))); e2=A((1.,0,0))
        for k in range(n): g=k/n*2*np.pi+i*.5; r=e1*np.cos(g)+e2*np.sin(g); mad(a[:3]+r*a[3]*.8,u+r*.36,r,l*(1+.1*rng.uniform(-1,1)),w,c=-1.2,c0=ESC if i<2 else PELO,c1=PELO if i<2 else (CLARO if i<3 else CREME),m=.6 if i<4 else .3)
    mad(P[4][:3]-A((0,2,-1.4)),(0,1,-.62),(0,.6,1),10,3.4,c=0,c0=CLARO,c1=CREME,m=.2)
pelagem()
def fino(v): x=np.abs(v[:,0]); return 2.6*((v[:,1]>84)&(v[:,2]>4)&(x<13))+1.6*((v[:,2]>6)&(v[:,1]>70)&(x<9))+.8*(x>54)+.5*(v[:,1]<14)
encolhe=lambda p,d,lo,hi:d+1.5*ss(34,37,Y(p))*ss(49,46,Y(p))*ss(-11,-9,Z(p))*ss(20,17,np.abs(X(p))) if lo[1]<49 and hi[1]>34 else d # o corpo é mais fino por baixo dos calções
Q.EXTRA.update(longe=('maxil','bochecha'),fino=fino,fura=lambda p,d,lo,hi:smax(d,-goela(p),.6) if lo[2]<17 and hi[2]>-1 and lo[1]<92 and hi[1]>75 else encolhe(p,d,lo,hi),pinta=lambda p,c,lo,hi:boca_(p,c) if hi[2]>1 and hi[1]>74 and lo[1]<94 else c)
Q.prende()
# ---------- peças à parte: olhos, dentes, língua, nariz, garras, orelhas, calções ----------
olhS=lambda p,k=0,z=0:ell(rot(p,(6.3,95.1,12-z),rz=.44,ry=.5),(0,0,0),(4.4+k,2.05+k,3+k*.5))
DC=[(1.1,30,2.5,.85),(3.1,28,7.4,1.5),(3.7,23.8,2.8,1),(4.1,20.8,3.4,1.15),(4.6,17.6,4,1.35),(5,14.4,3.2,1.25),(5.3,11.8,2.4,1)]
DBx=[(.9,27.2,2.1,.8),(2.6,25.8,6.4,1.35),(3.3,21.4,2.6,.95),(3.7,18.6,3,1.1),(4.1,15.6,3.3,1.2),(4.4,12.8,2.5,1)]
def dentC(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for x,z,h,r in DC: y=labio(z,x)+.2; d=np.minimum(d,cad(q*A((1,1,1)),[(x,y+.6,z,r),(x+.15,y-h*.45,z+.1,r*.82),(x+(.25 if h>5 else 0),y-h,z-(.9 if h>5 else .2),.14)],.4))
    return d
def dentB(p):
    q=ab(fecha(p)); d=np.full(p.shape[:-1],99.)
    for x,z,h,r in DBx: y=85.5; d=np.minimum(d,cad(q,[(x,y-.6,z,r),(x+.1,y+h*.45,z,r*.8),(x+.1,y+h,z-(.7 if h>5 else .1),.14)],.4))
    return d
def geng(p):
    q=ab(p); P=[(x*.93,labio(z,x)+.45,z,r*1.18) for x,z,h,r in DC]; return cad(q,P,.8)
def gengB(p): q=ab(fecha(p)); return cad(q,[(x*.93,85.1,z,r*1.15) for x,z,h,r in DBx],.8)
def lingua(p): r=fecha(p); d=cad(r*A((.62,1,1)),[(0,85,9,2.3),(0,85.8,15,2.5),(0,85.6,21,2),(0,85.2,25,1.1)],1.5); return smax(d,-cad(r,[(0,87,10,.45),(0,87.2,22,.45)]),.7)
def narina(p): q=ab(p); d=smin(ell(p,(0,93,30.2),(3.2,2.3,2.4)),ell(q,(1.7,92.4,30.7),(1.8,1.7,1.8)),.8); return smax(d,-ell(rot(q,(1.6,92.2,32.9),ry=.5),(0,0,0),(.85,.6,1.3)),.3)
OE=[(8,101,-.5,5.4),(11.6,110,-4.6,4.5),(15.6,121.5,-9.5,.7)]; OD=[(-8,101,-.5,5.4),(-12,110.6,-3.8,4.6),(-17.6,116.6,-4.6,2.9),(-23,112.4,-2.4,.7)]
def orelF(P):
    b=orel(P)
    def f(p): return b(p)
    return f
def cOrel(P): return lambda p:mix(mix(tile(PELO,p),hx(ESC),ss(108,116,Y(p))),hx('#a3646b'),ss(1.2,.1,cad(p,[(x,y,z+.9*r,r*.62) for x,y,z,r in P],2)))
def dil(f,k): return lambda p:f(p)-k
pB=lambda p:W(p,boca=1)
TROCA_=lambda:Q.TROCA
def poe():
    P0=dict(E.PARTES); E.PARTES.clear(); T=E.PARTES
    T.update({'gengiva':pt(geng,'#a83a55','cabeca',420,.3,l=0,g=.7),'gengB':pt(gengB,'#a83a55','boca',360,.3,l=0,g=.7),'lingua':pt(lingua,lambda p:mix(tile('#e2566c',p),hx('#a92c48'),ss(16,9,Z(p))),'boca',260,.35,l=0,g=.8),
     'dentesC':pt(dentC,'#fff8ea','cabeca',900,.26,l=.25,g=.5),'dentesB':pt(dentB,'#fff8ea','boca',760,.26,l=.25,g=.5),
     'nariz':pt(narina,'#14111a','cabeca',300,.32,l=.4,g=1),
     'olho':pt(lambda p:olhS(p),lambda p:mix(mix(tile('#ffb800',p),hx('#fff3a0'),ss(3.4,.8,ln((p-A((5.6,95.2,14.6)))*A((1,1,.2))))),hx('#c26a00'),ss(3.4,4.6,ln((p-A((5.9,95,14.6)))*A((1,1.2,.2))))),'cabeca',260,.32,l=0,m=1,g=.9),
     'pupila':pt(lambda p:smax(olhS(p,.25),ln((p-A((5.3,95,14)))*A((1,.42,.2)))-.7,.1),'#120408','cabeca',70,.25,l=0,m=1),'brilho':pt(lambda p:smax(olhS(p,.4),ln((p-A((6.3,95.9,14)))*A((1,1,.2)))-.5,.1),'#ffffff','cabeca',24,.2,l=0,m=1),
     'palp':pt(lambda p:olhS(p,.85),ESC,'palpE',90,.5,l=0,m=1),
     'sobr':pt(lambda p:cad(p*A((1,1,1)),[(1.7,95.4,17.4,1.1),(5.6,97.5,16.4,1.75),(10.6,100.7,12.4,1.45),(15,104.6,7,.3)],1.2),lambda p:mix(tile(ESC,p),hx(PELO),ss(9,13,X(p))*.5),'sobE',210,.4,l=.6,m=1),
     'orelhaEs':pt(orelF(OE),cOrel(OE),'orelhaE',760,.42),'orelhaDi':pt(orelF(OD),cOrel(OD),'orelhaD',860,.42)})
    for i,G in enumerate(GMAO): T['garra%d'%i]=pt(garra(G),lambda p,G=G:mix(tile('#f7ecd6',p),hx('#8d7a78'),ss(3.2,0,ln(p-A(G[0][:3])))*.85),'dedosE' if i<3 else 'maoE',170,.32,m=1,g=.8,l=.7)
    for i,G in enumerate(GPE): T['garraP%d'%i]=pt(garra(G),lambda p,G=G:mix(tile('#f7ecd6',p),hx('#8d7a78'),ss(3.2,0,ln(p-A(G[0][:3])))*.85),'peE',150,.32,m=1,g=.8,l=.7)
    almo=lambda p:np.minimum(ell(p,(59.4,68.2,-.6),(4.6,1.3,4.8)),np.minimum.reduce([ell(p,(75+l,69.4,z*1.16),(2.2,1.3,1.8)) for z,l in DED])); T['almofada']=pt(almo,'#8f5a63',lambda p:W(p,maoE=1-(X(p)>66)+1e-6,dedosE=(X(p)>66).astype(float)),220,.4,m=1,l=0)
    for k,e in (('calcas',1.),('perneira',1.),('cos',1.),('bolas',1.45),('bolasp',1.45),('laco',0)):
        Q=dict(P0[k]); f=Q['f']; Q['f']=dil(f,e) if e else (lambda p,f=f:f(p-A((0,0,1.3)))); T[k]=Q
    
    def pSaia(p): w=pCox(ab(p)); e=X(p)<0; w[e]=w[e][:,TROCA_()]; a=W(p,anca=1); k=ss(.5,4.5,np.abs(X(p)))[:,None]; return w*k+a*(1-k) # o pano mexe-se como a perna que está por baixo
    for k in ('calcas','bolas'): T[k]['skin']=pSaia
    for k in ('perneira','bolasp'): T[k]['skin']=pCox
    T['calcas']['n']=1100; T['perneira']['n']=1500
    E.SEMAO=('palp','olho','pupila','brilho','bolas','bolasp','lingua','dentesC','dentesB','gengiva','gengB')
poe()
if __name__=='__main__': grava(sys.argv[1],'ESC_LOBIS','do lobisomem (gerada por fontes/lobisomem2-esculpe.py)',dict(aberta=AB),('calcas','perneira'),int(sys.argv[2]),float(sys.argv[3]))
