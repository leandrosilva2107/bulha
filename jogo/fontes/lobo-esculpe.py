# Escultura 3D do lobo: fato de lobo feito em casa, luvas e pantufas com garras. Gera lobo.js. Usa as ferramentas de obras-esculpe.py
import importlib,sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); E=sys.modules["esculpe"]=importlib.import_module("obras-esculpe")
from esculpe import *
PELO,PELO2,CREME,GARRA='#35607c','#28475f','#f1e6d2','#fff3dc'
E.OSSOS=[('raiz',None,(0,0,0)),('anca','raiz',(0,38,0)),('peito','anca',(0,48,0)),('cabeca','peito',(0,66,0)),('orelhaD','cabeca',(-11,101,-3)),('orelhaE','cabeca',(11,101,-3)),('sobD','cabeca',(-9,94,18)),('sobE','cabeca',(9,94,18)),('palpD','cabeca',(-8.8,87.5,16.5)),('palpE','cabeca',(8.8,87.5,16.5)),('boca','cabeca',(0,69.5,17)),
('bracoD','peito',(-13.5,61,0)),('anteD','bracoD',(-26,60.5,0)),('maoD','anteD',(-39,60,0)),('dedosD','maoD',(-53,60,0)),('bracoE','peito',(13.5,61,0)),('anteE','bracoE',(26,60.5,0)),('maoE','anteE',(39,60,0)),('dedosE','maoE',(53,60,0)),
('coxaD','anca',(-8.5,36,0)),('canelaD','coxaD',(-10.5,22.5,2)),('peD','canelaD',(-12.5,9,-2)),('coxaE','anca',(8.5,36,0)),('canelaE','coxaE',(10.5,22.5,2)),('peE','canelaE',(12.5,9,-2)),('rabo1','anca',(0,40,-9)),('rabo2','rabo1',(0,38,-20)),('rabo3','rabo2',(0,42,-31))]
E.NO={n:i for i,(n,_,_) in enumerate(E.OSSOS)}
cor=lambda s:(lambda p:np.tile(hx(s),(len(p),1)))
def cad(p,P,k=1.5): # tubo por pontos (x,y,z,raio)
    d=cone(p,P[0][:3],P[1][:3],P[0][3],P[1][3])
    for a,b in zip(P[1:],P[2:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),k)
    return d
def tufos(p,L,k=1.2):
    d=None
    for a,b,r in L: q=cone(p,a,b,r,.9); d=q if d is None else smin(d,q,k)
    return d
# cabeça e capuz
def cab(p): return smin(ell(p,(0,84,0),(19,17,18)),ell(p,(0,73,4.5),(13,9.5,12.5)),7)
def cuca(p): return ell(p,(0,88,-1.5),(23.5,20.5,22))
FACE=[(0,81),(7,79.5),(14,76.5),(17.5,70),(16,58),(0,56)]
def capuz(p):
    q=ab(p); d=cuca(p); d=smin(d,ell(q,(9,76,-9),(13,12,11)),5)
    t=tufos(q,[((17,80,-3),(28.5,75,-5),6),((16,74,-4),(26,67,-7),6),((11,70,-10),(17,60,-14),6.5)]); d=smin(d,t,2.5); d=smin(d,tufos(p,[((0,72,-15),(0,60,-20),7)]),3)
    return smax(d,-np.maximum(poly(X(q),Y(q),FACE),2-Z(q)),1.2)
MASC=[(0,95.5),(5,99.5),(13,101),(20.5,96),(23,87),(20,78.5),(12,76.5),(5,80),(0,80)]
def masc(p): return smax(cuca(p)-1.5,np.maximum(poly(np.abs(X(p)),Y(p),MASC),-2-Z(p)),1.4)
def focinho(p): return smin(ell(p,(0,83,21),(7.2,5.2,7)),ell(p,(0,88,19),(4,6,3.5)),3)
def cCapuz(p):
    c=np.tile(hx(PELO),(len(p),1)); c=mix(c,hx(PELO2),ss(78,64,Y(p))*.8); c=mix(c,hx('#4d7f9c'),ss(100,109,Y(p))*.5); x=np.abs(X(p));
    return mix(c,hx(CREME),ss(23,26,x)*ss(82,78,Y(p)))
ORD=[(-11,99,-3,9.2),(-14.5,111,-3.5,7),(-18,124,-4,1.8)]
ORE=[(11,99,-3,9.2),(15.5,111,-3.5,6.6),(22,116.5,-1,4.4),(29.5,112,3,1.7)]
def dentro(P,f):
    Q=[(x,y,z+f*r,r*.62) for x,y,z,r in P]; return lambda p:cad(p,Q,2)
def orel(P): 
    def f(p): d=cad(p*A((1,1,1.45))-A((0,0,-3*.45)),P,3)/1.2; return smax(d,-dentro([(x,y,z,r) for x,y,z,r in P],.85)(p),.8)
    return f
def orelC(P): return lambda p:mix(cCapuz(p),hx(CREME),ss(1.8,.2,dentro(P,.85)(p))*.95)
# corpo
def tron(p): return smin(ell(p,(0,58,0),(14.5,9.5,9.6)),ell(p,(0,47,0),(11.8,11,8.8)),6)
def colete(p):
    q=ab(p); d=smin(tron(p)-3.6,ell(q,(12.5,62.5,-.5),(8,6,8.5)),4)
    d=smax(d,43-Y(p)-2.5*np.cos(np.arctan2(X(p),Z(p))*7),1.5); L=[]
    for a in np.linspace(.62,3.0,6): s,c=np.sin(a),np.cos(a); L.append(((s*14,45,c*11),(s*18.5,35.5+1.5*np.cos(a*9),c*15),4.6))
    L+=[((15,64,3),(24,68,5),5),((16,63,-4),(26,65,-6),5),((14,66,-8),(20,72.5,-13),5)]
    d=smin(d,tufos(q,L),2); fresta=6.2+.10*np.maximum(0,60-Y(p))+1.3*np.abs(np.sin(Y(p)*.42)); return smax(smax(d,-np.maximum(X(q)-fresta,-Z(p)),1.),-(cone(p,(12,60.6,0),(60,60,0),6.2,6.2)),1.) if False else smax(d,-np.maximum(X(q)-fresta,-Z(p)),1.)
def cColete(p): 
    c=cCapuz(np.c_[X(p),np.full(len(p),90.),Z(p)]); q=ab(p); c=mix(c,hx(PELO2),ss(56,46,Y(p))*.55); c=mix(c,hx(CREME),ss(40.5,38.8,Y(p))); c=mix(c,hx(CREME),ss(21.5,22.8,X(q))); return mix(c,hx(CREME),ss(3.6,2.4,X(q)-6.2-.10*np.maximum(0,60-Y(p))-1.3*np.abs(np.sin(Y(p)*.42)))*ss(2,6,Z(p)))
def pele2(p): c=np.tile(hx('#c9815a'),(len(p),1)); c=mix(c,hx('#a65f42'),np.exp(-ln((ab(p)-A((11,74,13)))/A((5,4,8)))**2)*.6); return c
def peito(p): c=pele2(p); return mix(c,hx('#a9674a'),np.maximum(ss(1.1,.2,np.abs(X(p)))*ss(43,47,Y(p))*ss(60,55,Y(p)),ss(1,.2,np.abs(Y(p)-55.5+.06*np.abs(X(p))))*ss(9,7,np.abs(X(p))))*.22*ss(0,4,Z(p)))
def calc(p):
    q=ab(p); d=smin(ell(q,(0,39,0),(14.6,7.5,11.2)),cone(q,(8,37,0),(11.2,27,.5),9.3,10.8),3); return smax(smax(d,27.5-Y(p),1.4),Y(p)-44.5,1.2)
BO=[(0,34,11),(8,40,10),(15,34,7),(9,30,11),(18.5,30,-1),(14,38,-6),(4,30.5,9),(6,35,-11),(13,30,-9),(0,40,-11),(19,37,2)]
def bolas(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for c in BO: d=np.minimum(d,ln((q-A(c,float))*A((1,1,.35)))-2.1)
    return smax(calc(p)-.45,d,.3)
def pCal(p):
    x=X(p); l=ss(-4,4,x); d=ss(38,30,Y(p))*ss(1,6,np.abs(x)); return W(p,anca=1-d+1e-6,coxaD=d*(1-l),coxaE=d*l)
def pPer(p): t=ss(30,22,Y(p)); return W(p,coxaE=1-t+1e-6,canelaE=t)
def rp(p): return rot(p,(12.5,0,0),ry=.16)
def pant(p):
    q=rp(p); d=smin(cone(q,(-.8,20,-2),(0,9,-1),7.4,8.8),ell(q,(0,7.5,6.5),(11.8,8.8,14)),5); d=smin(d,np.minimum(np.minimum(ell(q,(-7.6,5.6,16.5),(5.6,5.9,7.6)),ell(q,(0,5.9,19.5),(5.7,6.3,8))),ell(q,(7.6,5.6,16.5),(5.6,5.9,7.6))),1.4); return smax(d,.4-Y(p),1.2)
def unhaP(p): q=rp(p); return np.minimum(np.minimum(cad(q,[(-7.8,7,22,2.7),(-8,5.6,26,2),(-8,2.6,28.2,.7)]),cad(q,[(0,7.4,25.6,2.8),(0,5.8,29.8,2.1),(0,2.6,32,.7)])),cad(q,[(7.8,7,22,2.7),(8,5.6,26,2),(8,2.6,28.2,.7)]))
def pPant(p): t=ss(11,18,Y(p)); return W(p,peE=1-t+1e-6,canelaE=t)
def folho(cx,cy,cz,r,n,y1,ang0=0): # punho de pelo com bicos virados para baixo
    L=[((cx+np.sin(a)*r*.8,cy,cz+np.cos(a)*r*.8),(cx+np.sin(a)*(r+3.6),y1,cz+np.cos(a)*(r+3.6)),4.1) for a in ang0+np.arange(n)*2*np.pi/n]
    return lambda p:smax(smin(tufos(p,L),smax(cone(p,(cx,cy-1,cz),(cx,cy+3.5,cz),r+1.2,r+.8),np.abs(Y(p)-cy-1)-4,2),2),-(np.sqrt((X(p)-cx)**2+(Z(p)-cz)**2)-4.2),.6)
fP=folho(11.4,19.5,-1,7,8,13)
# mãos: costas para cima (+y), dedos para fora (+x)
def pata(p): 
    d=smin(cone(p,(32,60.3,0),(41,60,0),6.6,7.6),ell(p,(48,60,0),(11.5,8.2,11.2)),5); return smin(d,cad(p,[(45,58,8,4.8),(53,55.5,15.5,4.3),(59,53,16.5,3.7)]),2)
def dedos(p):
    d=None
    for z in (-7.8,0,7.2): q=cad(p,[(53,61,z*.9,5),(62,60.5,z*1.12,4.7),(68,55.5,z*1.2,3.9)],1.5); d=q if d is None else smin(d,q,.8)
    return d
def unhas(p):
    d=cad(p,[(59.5,53.5,16.6,2.5),(64,50.5,16.8,1.8),(66.5,46,16.4,.6)])
    for z in (-7.8,0,7.2): d=np.minimum(d,cad(p,[(68,56.5,z*1.2,3),(74.5,52.5,z*1.24,2.3),(77.5,45.5,z*1.24,.7)]))
    return d
def pUnh(p): t=(X(p)-(20-Z(p))*0>66.9)|(Z(p)<11); return W(p,maoE=1.-t+1e-6,dedosE=t*1.)
def pDed(p): t=ss(51,57,X(p)); return W(p,maoE=1-t+1e-6,dedosE=t)
def pPat(p): t=ss(35,42,X(p)); return W(p,anteE=1-t+1e-6,maoE=t)
def punhoL(p):
    L=[((35,60.3+np.cos(a)*6,np.sin(a)*6),(27,60.3+np.cos(a)*11.5,np.sin(a)*11.5),4.2) for a in np.arange(7)*2*np.pi/7]
    return smin(tufos(p,L),smax(cone(p,(31,60.3,0),(39,60.3,0),8.4,8.6),np.abs(X(p)-35)-4,2),2)
def pBr(p): t=ss(23,29,X(p)); s=ss(9,16,X(p)); return W(p,peito=(1-s)+1e-6,bracoE=s*(1-t),anteE=s*t)
RAB=[(0,40,-8,4.2),(0,38,-18,6.6),(0,40,-28,8.4),(0,47,-36,6.6),(0,56,-39,1.6)]
def rabo(p): return smin(cad(p,RAB,4),tufos(ab(p),[((3,40,-26),(9.5,36,-33),5),((3,44,-32),(9,47,-40),4.5)]),2.5)
def pRab(p): z=-Z(p); a=ss(16,23,z); b=ss(27,34,z); return W(p,rabo1=1-a+1e-6,rabo2=a*(1-b),rabo3=a*b)
def cRab(p): c=np.tile(hx(PELO),(len(p),1)); c=mix(c,hx(PELO2),ss(1.2,.4,np.abs(Z(p)+19)-2.2)); c=mix(c,hx(PELO2),ss(1.2,.4,np.abs(Z(p)+27.5)-2)); return mix(c,hx(CREME),ss(46,48.5,Y(p)))
def coleira(p): return smax(np.abs(np.sqrt((X(p)/11.2)**2+((Z(p)-1.4)/10.6)**2)*11-11)-1.5,np.abs(Y(p)-64.4+.22*Z(p))-2.1,1)
def carica(p):
    q=rot(p,(0,56.6,11.2),rx=-.1); a=np.arctan2(X(q),Y(q)); r=np.sqrt(X(q)**2+Y(q)**2); return smax(r-4.1-.4*np.cos(a*13),np.abs(Z(q))-1.5,1)
def estrela(p):
    q=rot(p,(0,56.6,11.2),rx=-.1); a=np.arange(10)*np.pi/5; P=[(np.sin(t)*(2.6 if i%2==0 else 1.1),np.cos(t)*(2.6 if i%2==0 else 1.1)) for i,t in enumerate(a)]; return smax(poly(X(q),Y(q),P),np.abs(Z(q)-1.5)-.5,.2)
R0=(16.2,104.5,3.2)
def remendo(p): q=rot(p,(-14.5,101.5,10.5),rz=.25); return smax(cuca(p)-1.1,np.maximum(box(np.stack([X(q),Y(q),Z(q)*0],-1),(5.6,4.8,5),1.4),-Z(p)),.7)
def pontos(p):
    q=rot(p,(-14.5,101.5,10.5),rz=.25); d=np.full(p.shape[:-1],99.)
    for x,y,h in ((-5.6,2,0),(-5.6,-2,0),(5.6,2,0),(5.6,-2,0),(-2.4,4.8,1),(2.4,4.8,1),(-2.4,-4.8,1),(2.4,-4.8,1)): d=np.minimum(d,np.maximum(np.abs(X(q)-x)-(.55 if h else 1.7),np.abs(Y(q)-y)-(1.7 if h else .55)))
    return np.maximum(np.maximum(cuca(p)-1.75,-cuca(p)),np.maximum(d,-Z(p)))
def bocaL(p): x=np.abs(X(p)-.8); return np.maximum(np.maximum(cab(p)-.7,-1-cab(p)),np.maximum(np.maximum(np.abs(Y(p)-70.6-.018*x*x-.17*X(p))-.8,x-6.4),-Z(p)))
def presa(p): return smax(smax(ell(p,(4.8,71.8,16),(1.6,3.1,1.9)),Y(p)-71.8,.2),66-Y(p),.2)
E.PARTES.clear(); E.PARTES.update({
 'cabeca':pt(cab,pele2,'cabeca',560,.8,hide=()),'pescoco':pt(lambda p:cone(p,(0,58,0),(0,70,1),7.2,7.6),pele2,'peito',110,.9),
 'bocaF':pt(bocaL,'#3a1a1c','boca',110,.35,l=0),'presa':pt(presa,'#ffffff','boca',60,.35,l=0,g=.3),
 'capuz':pt(capuz,cCapuz,'cabeca',1500,.75),'mascara':pt(masc,lambda p:mix(np.tile(hx(CREME),(len(p),1)),hx('#d9c6ad'),ss(86,77,Y(p))*.6),'cabeca',760,.55),
 'focinho':pt(focinho,CREME,'cabeca',260,.6),'nariz':pt(lambda p:ell(p,(0,86.2,27.2),(3.9,2.9,2.7)),'#1f1a2b','cabeca',130,.45,g=.9),
 'aro':pt(lambda p:ell(rot(p,(8.8,87.8,17.2),rz=-.16),(0,0,0),(7.7,6.9,3.9)),'#1b1626','cabeca',220,.45,l=0,m=1),
 'olho':pt(lambda p:ell(rot(p,(8.6,87,18.4),rz=-.16),(0,0,0),(6.1,5.1,4.4)),lambda p:mix(np.tile(hx('#ffffff'),(len(p),1)),hx('#c6d3e6'),ss(88,91,Y(p))),'cabeca',220,.45,g=.3,l=0,m=1),
 'pupila':pt(lambda p:ell(p,(6.9,86.6,22.1),(2.1,2.7,1.3)),'#120b16','cabeca',70,.3,l=0,m=1),'brilho':pt(lambda p:ell(p,(7.6,87.8,23.2),(.75,.75,.5)),'#ffffff','cabeca',24,.2,l=0,m=1),
 'palp':pt(lambda p:ell(rot(p,(8.7,87.3,18.2),rz=-.16),(0,0,0),(6.9,6,5)),PELO2,'palpE',90,.7,l=0,m=1),
 'sobr':pt(lambda p:box(rot(p,(9.2,92.6,20),rz=.36,ry=.28),(8.2,2.0,2.7),1.6),PELO2,'sobE',170,.45,l=.7,m=1),
 'topete':pt(lambda p:tufos(p,[((1,105.5,6),(-5,117,13),5),((4,106,3),(6,118,8),4.6),((-3,106,1),(-9,115,4),4.2)],1.4),lambda p:mix(np.tile(hx('#4d7f9c'),(len(p),1)),hx(CREME),ss(113,116,Y(p))),'cabeca',330,.55),
 'palpF':pt(lambda p:smax(ell(rot(p,(8.7,87.3,18.3),rz=-.16),(0,0,0),(6.8,5.9,5)),89.2+.16*(X(p)-8.7)-Y(p),.3),'#28475f','cabeca',150,.5,l=0,m=1),
 'orelhaDi':pt(orel(ORD),orelC(ORD),'orelhaD',480,.6),'orelhaEs':pt(orel(ORE),orelC(ORE),'orelhaE',520,.6),
 'remendo':pt(remendo,'#ff8a3d','cabeca',170,.5),'pontos':pt(pontos,'#fff6df','cabeca',150,.35,l=0),
 'tronco':pt(tron,peito,pT2:=(lambda p:(lambda t:W(p,anca=1-t+1e-6,peito=t))(ss(42,50,Y(p)))),420,.8),
 'colete':pt(colete,cColete,pT2,1500,.7),
 'coleira':pt(coleira,'#e2382e','peito',260,.6,g=.4),'carica':pt(carica,'#e8392c','peito',330,.45,g=.9,l=.35),'estrela':pt(estrela,'#ffd84a','peito',90,.3,l=0,g=.5),
 'calcas':pt(calc,lambda p:mix(np.tile(hx('#ffc531'),(len(p),1)),hx('#f39a1c'),ss(33,27,Y(p))*.6),pCal,620,.75),
 'bolas':pt(bolas,'#fffaf0',pCal,700,.5,l=0),
 'laco':pt(lambda p:np.minimum(np.minimum(cad(ab(p),[(1,42.5,11.6,1.2),(6,44,12.5,1.25),(6.2,40,13,1.25),(1,41.8,12.2,1.2)],.4),cad(ab(p),[(.8,42,12,1.2),(3.6,35,13.4,1.2)],.4)),ell(p,(0,42.2,12.4),(1.9,1.8,1.5))),'#ffffff','anca',300,.5,l=.7),
 'perna':pt(lambda p:cone(p,(8.5,44,0),(11.2,18,0),5.8,4.8),pele2,pPer,130,.7,m=1),
 'pantufa':pt(pant,lambda p:mix(np.tile(hx(PELO),(len(p),1)),hx(PELO2),ss(9,2,Y(p))*.8),pPant,760,.65,m=1),'folhoP':pt(fP,lambda p:mix(np.tile(hx('#4d7f9c'),(len(p),1)),hx(CREME),ss(17.4,16,Y(p))),'canelaE',420,.65,m=1),
 'unhaP':pt(unhaP,GARRA,'peE',260,.4,m=1,g=.7),
 'braco':pt(lambda p:cone(p,(10,61,0),(36,60.3,0),5.7,5.2),pele2,pBr,150,.7,m=1),
 'pata':pt(pata,lambda p:mix(np.tile(hx(PELO),(len(p),1)),hx(PELO2),ss(60,53,Y(p))*.8),pPat,420,.7,m=1),
 'dedos':pt(dedos,lambda p:mix(np.tile(hx('#3f6f8c'),(len(p),1)),hx(PELO2),ss(59,54,Y(p))*.7),pDed,420,.6,m=1),
 'unhas':pt(unhas,GARRA,pUnh,360,.4,m=1,g=.7),'punhoL':pt(punhoL,lambda p:mix(np.tile(hx('#4d7f9c'),(len(p),1)),hx(CREME),ss(30.5,28.5,X(p))),'anteE',380,.65,m=1),
 'rabo':pt(rabo,cRab,pRab,620,.75),
})
UP=A((0,8.,0)) # pernas mais compridas: tudo o que está da anca para cima sobe
sobe=lambda f:(lambda p:f(p-UP)) if callable(f) else f
for k,P in E.PARTES.items():
    if k not in ('perna','pantufa','folhoP','unhaP'): P['f'],P['cor'],P['skin']=sobe(P['f']),sobe(P['cor']),sobe(P['skin'])
E.OSSOS=[(n,q,(x,y+(8 if y>=36 else 4 if n[:6]=='canela' else 0),z)) for n,q,(x,y,z) in E.OSSOS]
E.SEMAO=('palp','brilho','bocaF','pupila','aro','bolas','pontos','estrela','presa')
if __name__=='__main__': E.grava('lobo.js','ESC_LOBO','calcas','calcas','do lobo (gerada por fontes/lobo-esculpe.py)')
