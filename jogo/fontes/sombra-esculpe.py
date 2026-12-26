# Escultura 3D da personagem de braços elásticos, pelas imagens do Jorge (imagens/sombra). Gera sombra.js. Usa as ferramentas de obras-esculpe.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); E=sys.modules["esculpe"]=importlib.import_module("obras-esculpe")
from esculpe import *
BASE,FUNDO,CLARO,MASC,VERM='#271c33','#150d1d','#3b2c48','#2d2139','#ff1220'
# o braço tem dois ossos a mais (bm, am), a meio de cada parte: servem para o esticar numa curva
SOBE,CK,CO=16,.97,27.3 # o tronco e os braços foram esculpidos 16 mais abaixo; a cabeça tem escala e altura próprias
def cY(y): return y*CK+CO
E.ALTO=166
E.OSSOS=[('raiz',None,(0,0,0)),('anca','raiz',(0,84,0)),('peito','anca',(0,99,0)),('cabeca','peito',(0,125,0)),('olhoD','cabeca',(-6.2,cY(120.4),11.5)),('olhoE','cabeca',(6.2,cY(120.4),11.5)),
('gema','peito',(0,109.5,10)),('fita1','peito',(7,123,-9)),('fita2','fita1',(18,126,-15)),('fita3','fita2',(28,125,-19)),
('bracoD','peito',(-21,115.5,0)),('bmD','bracoD',(-31,115.5,0)),('anteD','bracoD',(-42,115.5,0)),('amD','anteD',(-52,115.5,0)),('maoD','anteD',(-63,115.5,0)),('dedosD','maoD',(-79,115.5,0)),('pontaD','dedosD',(-90,114.5,0)),('polD','maoD',(-69,113.4,10)),
('bracoE','peito',(21,115.5,0)),('bmE','bracoE',(31,115.5,0)),('anteE','bracoE',(42,115.5,0)),('amE','anteE',(52,115.5,0)),('maoE','anteE',(63,115.5,0)),('dedosE','maoE',(79,115.5,0)),('pontaE','dedosE',(90,114.5,0)),('polE','maoE',(69,113.4,10)),
('escudo','raiz',(0,104,0)),('coxaD','anca',(-7,81,0)),('canelaD','coxaD',(-11,51,1.5)),('peD','canelaD',(-18,12,-2)),('coxaE','anca',(7,81,0)),('canelaE','coxaE',(11,51,1.5)),('peE','canelaE',(18,12,-2))]
E.NO={n:i for i,(n,_,_) in enumerate(E.OSSOS)}
def cad(p,P,k=1.5):
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
# cabeça: cúpula lisa, lados direitos, queixo em bico
def cab(p):
    q=ab(p); x,y,z=X(q),Y(p),Z(p); w=np.interp(y,[98,103,107,112,118,124,129,133,136.5,138],[1.4,5.0,8.6,12.2,13.9,14.3,13.7,11.8,7.4,3.]); zf=np.interp(y,[98,103,108,115,122,129,134,138],[6,8.2,10.8,12.9,13.8,12.8,9.4,4]); zb=np.interp(y,[98,103,108,114,122,130,135,138],[2,4,7.5,11.6,13.6,11.8,7,3])
    zz=np.where(z>0,z/zf,z/zb); n=np.sqrt((np.abs(x/w)**2.6+np.abs(zz)**2.2)**(2/2.4)+1e-6); d=(n-1)*np.minimum(w,np.where(z>0,zf,zb))*.92; return smax(d,smax(y-136.8,101.2-y,1.),3.)
MA=[(-6,112.4),(0,111.6),(2.6,112.4),(8.4,114.2),(15,118.6),(16,111),(9.4,101.5),(0,96),(-6,99)]
def masc(p): # viseira: chapa por cima da cara, com aresta ao meio e rebordo em bico
    x=np.abs(X(p)); return smax(cab(p)-1.4-1.*ss(5,0,x)*ss(114,104,Y(p)),np.maximum(poly(x,Y(p),MA),-2-Z(p)),.7)
def fend(p): # frestas de elmo antigo, inclinadas com o queixo
    x=np.abs(X(p)); y=Y(p); s=(y-106)*.16; d=np.full(x.shape,99.)
    for x0,a,b in ((1.95,100.6,108.6),(4.9,102.4,110.4),(7.9,104.8,111.8)): d=np.minimum(d,np.maximum(np.abs(x-x0-s*(.4+x0*.09))-.8,np.abs(y-(a+b)/2)-(b-a)/2))
    return np.maximum(np.maximum(masc(p)-.22,-1.-masc(p)),np.maximum(d,-Z(p)))
OL=[(1.7,115.4),(2.7,119.6),(12.4,126.8),(12.,121.2),(7.4,116.8)]
def orb(p): return smax(cab(p)-.45,np.maximum(poly(np.abs(X(p)),Y(p),OL)-1.0,-Z(p)),.4)
def olho(p): return smax(cab(p)-1.0,np.maximum(poly(X(p),Y(p),OL)+.2,-Z(p)),.7)
def seg(p,P,l): # risco fino na superfície, visto de frente
    x,y=X(p),Y(p); d=np.full(x.shape,99.)
    for i,(a,b) in enumerate(zip(P,P[1:])):
        a,b=A(a,float),A(b,float); e=b-a; t=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/(e@e),0,1); d=np.minimum(d,np.sqrt((x-a[0]-e[0]*t)**2+(y-a[1]-e[1]*t)**2)-l*(1-.75*(i+t)/(len(P)-1)))
    return d
def risca(p): # um risco só, fino, ao meio da testa
    y=Y(p); x=X(p)-.35*np.sin((y-120)*.35); return np.maximum(np.maximum(cab(p)-.3,-.6-cab(p)),np.maximum((np.abs(x)/.85+np.abs(y-121.6)/8.6-1)*.85,-Z(p)))
# tronco: ombros largos em bico, cintura fina
TR=[(-9,105),(0,105),(13,105.5),(31.5,107.4),(33,104.2),(24.5,97),(14.8,86),(9.4,76.5),(9,71.5),(12,65.5),(8,61),(0,62),(-9,62)]
# corpo com volume: peito para a frente, costas largas, cintura funda, rabo; os ombros em bico são uma chapa por cima
TY=[60,63,67,71,75,80,86,92,98,103,107]
def tron(p):
    q=ab(p); x,y,z=X(q),Y(p),Z(p)
    w=np.interp(y,TY,[7.5,10.4,11.4,10.2,9.2,10.2,13.6,17.4,20.2,20.6,17]); zf=np.interp(y,TY,[6,7.4,7.8,7.6,7.8,9.2,11.8,14,14,12,9.5]); zb=np.interp(y,TY,[7,9.2,9.6,7,6,7.2,10.8,14,15.6,15,12]); zz=np.where(z>0,z/zf,z/zb)
    d=(np.sqrt((x/w)**2+zz**2+1e-6)-1)*np.minimum(w,np.where(z>0,zf,zb))*.9; d=smax(d,smax(y-106.5,60.5-y,1.),4)
    omb=smax(poly(x,y,TR)-.4,np.sqrt(z**2+4)-np.interp(y,[86,96,106],[4,7.5,7])+5*ss(19,31,x),5); d=smin(d,omb,4.5)
    d=smin(d,ell(q,(8.6,96,7.6),(8.8,6.6,7.6)),2.2); d=smin(d,ell(q,(9.6,97.5,-9),(8.4,8.6,7.2)),2.4) # peitorais e omoplatas
    d=smin(d,ell(q,(4.8,65.5,-3.4),(6.8,7.6,6.8)),3.6) # rabo
    d=smax(d,-(cone(p,(0,99,-19.6),(0,72,-11.2),3.2,2.4)),2.6) # sulco das costas
    return smax(d,-cone(p,(0,84,14.6),(0,71,10.8),1.5,1.2),2.2)
def gema(p):
    q=p-A((0,93.5,13.6)); return ((np.abs(X(q))/6.+np.abs(Y(q))/9.8+np.abs(Z(q))/3.8)-1)*3.2
def cGema(p):
    x,y=X(p),Y(p)-93.5; c=np.tile(hx('#ea0f1e'),(len(p),1)); c=mix(c,hx('#ff4a48'),((x<0)&(y>0))*.85); c=mix(c,hx('#fb1f2a'),((x>0)&(y>0))*.7); return mix(c,hx('#a80516'),((x>0)&(y<0))*.8)
def aro(p):
    q=p-A((0,93.5,10.4)); return np.maximum(-Z(p),np.maximum(((np.abs(X(q))/7.6+np.abs(Y(q))/12.2)-1)*4.2,np.abs(tron(p))-.55))
def racha(p):
    L=[[(5,95.5),(8.6,97.6),(10,100.4)],[(8,97.2),(12,97.2)],[(5,91.5),(8.6,89.6),(9.4,87)],[(-5,95.5),(-8.4,98),(-12,98.6)],[(-5,91.5),(-7.6,88.6),(-10.2,88.4)],[(.6,85),(-.8,81.5),(1,78)],[(-8.2,97.8),(-9,101)]]
    d=np.full(p.shape[:-1],99.)
    for l in L: d=np.minimum(d,seg(p,l,.42))
    return np.maximum(np.maximum(tron(p)-.4,-.7-tron(p)),np.maximum(d,-Z(p)))
# gola levantada, com bicos dos lados e atrás
def gola(p):
    x,y,z=X(p),Y(p),Z(p)+.5; r=np.sqrt((x*.93)**2+z*z); a=np.arctan2(np.abs(x),z); R=9.2+.62*np.clip(y-101,0,14); alto=107.2+5.6*np.exp(-((a-1.75)/.42)**2)+2.2*ss(1.9,3.,a)-5.2*ss(1.,.1,a)
    d=smax(np.abs(r-R)*.85-1.5,y-alto,1.4); d=smax(d,100.5-y,1.2); return smax(d,-(np.maximum(np.abs(x)-.25*np.maximum(0,y-101)-.4,-z)),1.)
def tufo(p,L,k=1.):
    d=None
    for a,b,r,s in L: q=cone(p,a,b,r,s); d=q if d is None else smin(d,q,k)
    return d
def bicos(p): q=ab(p); return smin(tufo(q,[((13,106,-3),(23,115.5,-5),4.4,.7)]),tufo(p,[((0,106,-13),(0,113,-19),5,.8),((-12.5,91,9.5),(-9.,79.,10.4),3.8,.5)]),1)
def lenco(p): return smax(smin(ell(p,(0,102.5,-5),(16,5.4,9)),smin(ell(p,(0,103,1),(12.2,3.6,10.8)),ell(p,(0,100,7),(7.5,4,4.2)),3),3),-(ell(p,(0,108,0),(8,5,8))),1.5)
F1=[(5,107,-9.5,3.4),(12,110,-13,3.6),(20,111.5,-16,4.2),(27,109,-19,4.6)]
def fita(p):
    q=p.copy(); Q=lambda P,k:cad(p*A((1,1,1))-0,P,2.)
    d=smin(cad(p,F1,2.),cad(p,[(27,109,-19,4.4),(33,111,-20.5,2.8),(40,109.5,-22,.6)],1.5),2); d=smin(d,cad(p,[(26,108,-19,4.2),(31,102,-20,3.),(36,96.5,-20,.6)],1.5),1.6)
    e=(p-A((5,107,-9.5)))@(A((.5,0,1.))/1.118); e=e+.0*X(p) # fita achatada no sentido da grossura
    pl=np.interp(X(p),[5,12,20,27,40],[-9.5,-13,-16,-19,-22]); return smax(d,np.abs(Z(p)-pl)-1.35,1.1)
# braço: fino, com um alto no cotovelo, e a abrir para uma mão enorme
BR=[(17,99.5,0,4.9),(24,99.5,0,4.6),(33,99.5,0,4.5),(42,99.5,-.6,4.9),(50,99.5,0,4.9),(57,99.5,0,4.6),(64,99.5,0,7.2)]
def braco(p): # ombro redondo, bíceps e tríceps, antebraço cheio que afina no pulso
    d=smin(cad(p,BR,3),ell(p,(21.5,100,0),(7.8,6.6,8)),2.6); d=smin(d,ell(p,(31,99,2.6),(7.6,4.6,4.5)),2); d=smin(d,ell(p,(31.5,99.6,-2.6),(7.8,4.6,4.4)),2); d=smin(d,ell(p,(48.5,100.2,1.8),(9,5.7,5.4)),2.2); return smin(d,ell(p,(49,99,-2.2),(9,5.4,5.2)),2.2)
def palma(p): d=smin(cone(p,(60,99.5,0),(69,99.3,0),6.2,8.6),ell(p,(73,99.2,0),(10.5,9.4,11.8)),5); return d
def dedos(p):
    d=None
    for z,l in ((-8.6,0),(-.2,2.6),(8.,0)): q=cad(p,[(76,99.5,z*.86,5.3),(86+l*.6,99.4,z*1.36,5.),(95+l,96,z*1.52,4.3),(103+l,88.5,z*1.56,1.)],2); d=q if d is None else smin(d,q,.7)
    return d
def poleg(p): return cad(p,[(67,97.5,7,5.4),(73,95.5,16.5,5.),(81,93.4,21.6,4.3),(91,89.4,21.4,1.)],2)
def mao(p): return smin(smin(palma(p),dedos(p),2.6),poleg(p),2.4)
def bracoM(p): return smin(braco(p),mao(p),3)
# perna: fina no joelho e a abrir em boca de sino; sapato redondo
def rp(p): return rot(p,(18,0,0),ry=.3)
def perna(p):
    d=cad(p,[(6.6,82,0,6.8),(8.8,70,.4,6.1),(11,53,1.2,5.2),(13.2,39,.8,6.9),(16.,24,-.6,9.8),(18,11,-1.5,12.6)],4); 
    for c,e in (((8.6,69.5,3.),(6.1,13,6.4)),((8.2,70,-2.8),(5.8,12.5,6.2)),((11,53.5,3.2),(4.7,5.6,4.7)),((13.6,38,-4.6),(7.2,12.5,7.4)),((13.6,38,3.2),(5.4,12,5.2))): d=smin(d,ell(p,c,e),2.6) # coxa à frente e atrás, joelho, barriga da perna, canela
    q=rp(p); s=smin(ell(q,(0,5.6,7.5),(12.6,9.4,17)),ell(q,(0,6,-3),(12.2,8.6,10.5)),4); d=smin(d,s,4.5); return smax(d,.3-Y(p),1.2)
def sola(p): q=rp(p); return smax(perna(p)-.5,np.abs(Y(p)-1.9)-1.8,.6)
# escudo do segundo ataque: os braços juntam-se e a massa preta abre-se em cúpula. Só se vê quando o osso cresce
# metade certa de uma esfera, oca por trás, com um rebordo redondo; por fora leva a estrela rachada e a gema em relevo
RE,CE=38,A((0,88,-24))
def esc0(p): q=p-CE; return np.sqrt((q*q).sum(-1))-RE
def escudo(p): return smax(np.abs(esc0(p))-2.6,-Z(p-CE)-1.,1.2)
def escB(p): q=p-CE; r=np.sqrt(X(q)**2+Y(q)**2); return np.sqrt((r-RE)**2+(Z(q)+.5)**2)-4.1
def plano(p): # a esfera aberta num plano, para desenhar a estrela sem se deformar para os lados
    q=p-CE; r=np.sqrt(X(q)**2+Y(q)**2)+1e-6; t=np.arctan2(r,Z(q))*RE*.72; return np.stack([X(q)/r*t,Y(q)/r*t,Z(q)],-1)
def escV(p):
    q=plano(p); d=seg(q,[(0,9),(1.5,20),(-1,33)],1.)
    for a in ([(5,2),(15,8),(21,18),(30,21)],[(-5,2),(-15,9),(-20,19),(-29,23)],[(5,-3),(14,-6),(24,-4),(34,-9)],[(-5,-3),(-13,-7),(-23,-4),(-34,-8)],[(1,-9),(-1,-17),(2,-26),(-1,-35)]): d=np.minimum(d,seg(q,a,1.05))
    return np.maximum(np.maximum(np.abs(esc0(p)-2.6)-.6,d),-Z(q))
def escG(p): q=plano(p); return smax((np.abs(X(q))/6.4+np.abs(Y(q))/9.8-1)*4.6,np.abs(esc0(p)-2.6)-2.6+.22*np.abs(X(q))+.12*np.abs(Y(q)),.4)
# pele
def pTr(p):
    t=ss(73,90,Y(p)); return W(p,anca=1-t+1e-6,peito=t)
def pBr(p):
    x=X(p); s=ss(15,23,x); n=[21,31,42,52,63]; no=['bracoE','bmE','anteE','amE','maoE']; w={}
    for i,b in enumerate(no):
        h=np.ones(len(p)) if i==0 else ss(n[i-1],n[i],x)
        if i<4: h=h*(1-ss(n[i],n[i+1],x))
        w[b]=h*s
    m=w['maoE']; lz=np.interp(x,[66,74,80,95],[10,11.8,15.9,16.9]); o=ss(lz-1,lz+1.5,Z(p))*ss(66,73,x); d=ss(75,83,x)*(1-o); e=ss(86,93.5,x) # três nós: base dos dedos, meio dos dedos e polegar, para poder fechar o punho
    w['maoE']=m*(1-o-d+0); w['polE']=m*o; w['dedosE']=m*d*(1-e); w['pontaE']=m*d*e; return W(p,peito=1-s+1e-6,**w)
def pPe(p):
    y=Y(p); a=ss(86,74,y); c=ss(61,42,y); e=ss(25,12,y); return W(p,anca=1-a+1e-6,coxaE=a*(1-c),canelaE=a*c*(1-e),peE=a*c*e)
def pFi(p): x=X(p); a=ss(12,20,x); b=ss(22,30,x); s=ss(6,10,x); return W(p,peito=1-s+1e-6,fita1=s*(1-a),fita2=s*a*(1-b),fita3=s*a*b)
# cor: roxo quase preto, um pouco mais claro em cima
def cC(y0,y1): return lambda p:mix(np.tile(hx(FUNDO),(len(p),1)),hx(BASE),ss(y0,y1,Y(p)))
def cCab(p): c=mix(np.tile(hx(BASE),(len(p),1)),hx(CLARO),ss(122,133,Y(p))*.6); return mix(c,hx(FUNDO),ss(116,106,Y(p))*.5)
def cBr(p): return mix(mix(np.tile(hx(BASE),(len(p),1)),hx(FUNDO),ss(100,92,Y(p))*.7),hx(CLARO),ss(66,90,X(p))*.35)
def cPe(p): c=mix(np.tile(hx(BASE),(len(p),1)),hx(FUNDO),ss(26,2,Y(p))*.35); return mix(c,hx(CLARO),ss(6,16,Z(p))*ss(3,10,Y(p))*.45)
E.PARTES.clear(); E.PARTES.update({
 'cabeca':pt(cab,cCab,'cabeca',900,.7,g=.35),'mascara':pt(masc,lambda p:mix(np.tile(hx(MASC),(len(p),1)),hx(CLARO),ss(108,116,Y(p))*.7),'cabeca',420,.5,g=.35),
 'fendas':pt(fend,'#050308','cabeca',200,.35,l=0),'orbita':pt(orb,'#07040b','cabeca',300,.35,l=0),'olho':pt(olho,VERM,'olhoE',520,.24,l=0,m=1),
 'risca':pt(risca,'#d3163a','cabeca',160,.35,l=0),'pescoco':pt(lambda p:cone(p,(0,98,0),(0,116,0),6.2,5.8),FUNDO,'peito',90,.9,l=0),
 'tronco':pt(tron,lambda p:mix(np.tile(hx(BASE),(len(p),1)),hx(CLARO),ss(103,107,Y(p))*.55),pTr,1700,.7,g=.3),'aroG':pt(aro,'#c21330','peito',110,.5,l=0),'gema':pt(gema,cGema,'gema',60,.4,l=.4,g=1),'racha':pt(racha,'#d81a3a','peito',420,.3,l=0),
 'gola':pt(gola,cC(99,111),'peito',620,.6,g=.25),'bicos':pt(bicos,cC(102,113),'peito',220,.6,g=.25),'lenco':pt(lenco,cC(97,107),'peito',300,.7,g=.25),
 'fita':pt(fita,lambda p:mix(np.tile(hx(BASE),(len(p),1)),hx(CLARO),ss(100,113,Y(p))*.6),pFi,420,.55,g=.25),
 'escudo':pt(escudo,lambda p:mix(np.tile(hx(FUNDO),(len(p),1)),hx(BASE),ss(60,118,Y(p))),'escudo',900,.8,g=.55),'escB':pt(escB,CLARO,'escudo',560,.7,g=.5,l=.6),'escV':pt(escV,'#ff2440','escudo',620,.5,l=0),'escG':pt(escG,'#ff3850','escudo',120,.45,l=.4,g=1),
 'braco':pt(bracoM,cBr,pBr,1950,.6,m=1,g=.35),
 'perna':pt(perna,cPe,pPe,1350,.75,m=1,g=.35),'sola':pt(sola,'#171022','peE',160,.6,m=1,l=0),
})
def mv(f,k,o):
    if isinstance(f,str): return f
    return lambda p:f((p-A((0,o,0)))/k)
for n,P in E.PARTES.items():
    if n in ('perna','sola'): continue
    k,o=(CK,CO) if n in ('cabeca','mascara','fendas','orbita','olho','risca') else (1,SOBE)
    g=P['f']; P['f']=(lambda g,k,o:lambda p:g((p-A((0,o,0)))/k)*k)(g,k,o); P['cor']=mv(P['cor'],k,o); P['skin']=mv(P['skin'],k,o)
E.SEMAO=('escudo','escB','escV','escG','fendas','orbita','olho','risca','racha','aroG','gema','sola')
if __name__=='__main__': E.grava('sombra.js','ESC_SOMBRA','gema','gema','da personagem de braços elásticos (gerada por fontes/sombra-esculpe.py)')
