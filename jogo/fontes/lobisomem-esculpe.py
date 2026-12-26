# Escultura 3D do lobisomem: o lobo depois de se transformar. Esguio, de cintura fina, braços compridos e patas de trás de lobo (calcanhar no ar). Mesmos nomes de ossos do lobo. Gera lobis.js
import esculpe as E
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
    s=np.sin(Y(p)*1.1+np.sin(X(p)*.55)*2.2+np.sin(Z(p)*.5)*2); return mix(c,hx(FUR2),ss(.55,.95,s)*.35)
# cabeça estreita, focinho comprido
def cran(p): return smin(smin(ell(p,(0,93,1),(12.2,11.2,13.5)),ell(ab(p),(6.4,98,11),(5.2,2.7,4.6)),3),cone(p,(0,90,8),(0,88.6,31),7.6,4.1),4.5)
def cCr(p):
    x=np.abs(X(p)); c=pelo(p,tile(FUR,p)); c=mix(c,hx(FUR2),ss(97,103,Y(p))*.7)
    c=mix(c,hx(CINZA),ss(9,15,Z(p))*ss(93,90,Y(p)))                                    # focinho por baixo
    c=mix(c,hx(FUR2),ss(2.3,1.2,x)*ss(14,18,Z(p))*ss(89,91,Y(p))*.9)                       # risca do focinho
    c=mix(c,hx(FUR2),np.exp(-(((x-6)/4.6)**2+((Y(p)-93.6)/3.3)**2)**2)*ss(6,10,Z(p)))      # olheiras
    for k in (-1.7,1.7): c=mix(c,hx('#ff7a2c'),ss(.6,.25,np.abs(X(p)+6+k-.22*(Y(p)-98)))*ss(88,90,Y(p))*ss(106,103,Y(p))*ss(4,7,Z(p))) # cicatriz, no sítio do remendo
    return c
def queix(p): return smin(cone(p,(0,85.5,7),(0,83.2,27.5),5.4,2.9),tufos(p,[((0,83,22),(0,75,24.5),2.5),((2.6,83,16),(4,75.5,16.5),2.4),((-2.6,83,16),(-4,75.5,16.5),2.4)]),1.6)
def dC(p):
    q=ab(p); d=cad(q,[(3.1,87,29.4,1.5),(3.3,82.6,30.2,1),(3.3,78.8,29.4,.25)])
    for x,z,h in ((1.1,32,2.4),(4.3,24.5,3.2),(5.1,20,3.9),(5.9,15.4,3)): d=np.minimum(d,cad(q,[(x,86.6,z,1.05),(x+.1,85.6-h,z-.2,.2)]))
    return d
def dB(p):
    q=ab(p); d=cad(q,[(2.4,84,26.2,1.3),(2.6,87.4,27,.9),(2.6,90,26.8,.2)])
    for x,z,h in ((3.6,21.6,2.6),(4.3,17,2.8),(4.7,12.6,2.4)): d=np.minimum(d,cad(q,[(x,85,z,.95),(x,85.8+h,z,.2)]))
    return d
def orel(P):
    def f(p):
        d=cad(p,P,2); Q=[(x,y,z+.9*r,r*.62) for x,y,z,r in P]; return smax(d,-cad(p,Q,2),.6)
    return f
OE=[(7.4,100,-1,4.9),(10.5,109,-6,3.8),(14,119,-13,.6)]; OD=[(-7.4,100,-1,4.9),(-11,110,-5.5,3.9),(-16.5,115.5,-8,2.4),(-21.5,111.5,-7,.6)]
def cOr(P): return lambda p:mix(tile(FUR2,p),hx('#8b5a5e'),ss(1.4,.2,cad(p,[(x,y,z+.9*r,r*.62) for x,y,z,r in P],2)))
def patil(p): return tufos(ab(p),[((9.5,95,2),(19,99,-9),3.6),((10,91,2),(21,90,-7),3.9),((8.5,86.5,2),(18,80,-3),3.8),((6,84,1),(11.5,74,1),3.6)],1.5)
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
    for y in (61.5,57,52.8): d=smin(d,ell(q,(2.5,y,6.6-(61.5-y)*.06),(2.4,1.9,1.9)),.9)
    return d
def cTr(p):
    c=pelo(p,tile(FUR,p)); x=np.abs(X(p)); f=ss(2,6,Z(p)); c=mix(c,hx('#7d9bab'),f*ss(9.5,6,x+.12*np.abs(Y(p)-68))*.85)
    return mix(c,hx(FUR2),f*np.maximum(ss(.8,.2,x)*ss(76,70,Y(p)),np.maximum.reduce([ss(.7,.1,np.abs(Y(p)-y))*ss(5.5,4,x) for y in (66.6,59.3,55)]))*.55)
def pT2(p): t=ss(50,58,Y(p)); return W(p,anca=1-t+1e-6,peito=t)
def gola(p): # pelo do pescoço e do peito, curto e afiado
    L=[]
    for i,a in enumerate(np.linspace(-2.1,2.1,7)): s,c=np.sin(a),np.cos(a); L.append(((s*8,80,1+c*6),(s*(14.5+(i%2)*2),70-(i%2)*4+4*abs(a)/2.2,1+c*12.5),3.9))
    return smin(tufos(p,L,1.5),cone(p,(0,88,1),(0,77,0),7.6,9),2.5)
def cGo(p): r=np.sqrt(X(p)**2+Z(p)**2); return mix(mix(pelo(p,tile(FUR,p)),hx(CLARO),ss(8,11,r)),hx(CINZA),ss(11.5,14.5,r))
# calções: só restam trapos
def trapo(p):
    a=np.arctan2(X(p),Z(p)); z=np.abs(((a*3.5/np.pi+.13)%1)-.5)*2; q=ab(p); d=smin(ell(p,(0,46.5,0),(10.8,7.4,8.8)),cone(q,(6.8,45,0),(9.2,35,3.2),8.6,8.2),2.5)
    return smax(smax(d,34.5+8*z+1.5*np.sin(a*5)-Y(p),.7),Y(p)-50.5,.9)
def pTr(p): x=X(p); l=ss(-3,3,x); d=ss(44,36,Y(p))*ss(1,5,np.abs(x))*.9; return W(p,anca=1-d+1e-6,coxaD=d*(1-l),coxaE=d*l)
BO=[(0,43.5,9),(5.5,48,8),(10.5,43,5),(6,40.5,10),(12.5,47,-1),(9,45,-7),(3,48,-8.5),(14,40,1),(0,41,-9)]
def bol(p):
    q=ab(p); d=np.full(p.shape[:-1],99.)
    for c in BO: d=np.minimum(d,ln((q-A(c,float))*A((1,1,.3)))-1.7)
    return smax(trapo(p)-.35,d,.25)
# pernas: coxa forte, canela fina para trás, calcanhar no ar
def coxa(p): return smin(cad(p,[(7.2,44,-.5,7.2),(8.6,37,3,6.8),(9.5,30,7,4.5)],3),tufos(p,[((10,33,2),(14.5,25.5,-3),3)]),1.6)
def canela(p): return smin(cad(p,[(9.5,30,7,4.3),(10.4,24,0,4.1),(11,17,-7,2.9)],2.5),tufos(p,[((10.6,23,-3),(12,24.5,-12),2.6),((10.8,19,-6),(12,20,-14.5),2.4)]),1.4)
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
def braco(p): return smin(cad(p,[(14,73,0,5.4),(23,73.4,0,5.2),(33,72.5,0,3.7)],3),tufos(p,[((20,76,-1),(28,83,-5),2.9),((27,75,-1),(35,80.5,-5),2.6)]),1.6)
def ante(p):
    L=[((40+i*4.4,72+1.5,-2),(33+i*4.4,81-i,-6),2.6) for i in range(3)]+[((42,70,-2.5),(33.5,66,-8),2.6),((47,70,-2.5),(39.5,65,-7),2.4)]; return smin(cad(p,[(33,72.5,0,3.9),(40,72.4,0,4.9),(54,72,0,3)],3),tufos(p,L),1.6)
def pBr(p): t=ss(30,36,X(p)); s=ss(12,19,X(p)); return W(p,peito=(1-s)+1e-6,bracoE=s*(1-t),anteE=s*t)
def pAn(p): t=ss(51,56,X(p)); s=ss(31,35,X(p)); return W(p,bracoE=(1-s)+1e-6,anteE=s*(1-t),maoE=s*t)
def palma(p): return smin(ell(p,(58.5,72,0),(6.4,3.6,6.4)),cad(p,[(55.5,71,4.5,2.4),(59,69,10.5,2),(63,67.4,13.5,1.7)]),1.8)
def dedo(p):
    d=None
    for z,l in ((-5,0),(-.4,2.4),(4.3,.8)): q=cad(p,[(62,72.4,z*.9,2.5),(69+l,73.4,z*1.35,2.2),(75+l,69.8,z*1.6,1.7)]); d=q if d is None else smin(d,q,.6)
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
 'cranio':pt(cran,cCr,'cabeca',2600,.45),'patilhas':pt(patil,pontas(15.5,18.5),'cabeca',900,.5),
 'goela':pt(lambda p:ell(p,(0,86.3,16),(4.4,3.4,11.5)),'#5c0c22','cabeca',160,.5,l=0),'queixo':pt(queix,lambda p:mix(pelo(p,tile(FUR,p)),hx(CINZA),ss(80,76,Y(p))),'boca',460,.45),
 'lingua':pt(lambda p:ell(rot(p,(0,86.2,17.5),rx=.09),(0,0,0),(2.6,1.1,9)),'#e8435f','boca',110,.4,l=.4,g=.6),
 'dentesC':pt(dC,'#fffaf0','cabeca',620,.28,l=.35,g=.4),'dentesB':pt(dB,'#fffaf0','boca',480,.28,l=.35,g=.4),
 'nariz':pt(lambda p:ell(p,(0,90.4,33.2),(3,2.3,2.4)),'#0e0b14','cabeca',130,.4,g=1),
 'aro':pt(lambda p:olh(p,1.5,1.5),'#0c0a12','cabeca',200,.4,l=0,m=1),'olho':pt(lambda p:olh(p),lambda p:mix(tile('#ffc400',p),hx('#fff7b8'),ss(3,.6,ln((p-A((5.6,95,15.5)))*A((1,1,.2))))),'cabeca',220,.32,l=0,m=1),
 'pupila':pt(lambda p:ell(p,(5.5,95.1,15.8),(.7,2,.9)),'#1a0508','cabeca',60,.25,l=0,m=1),
 'palp':pt(lambda p:olh(p,.6),FUR2,'palpE',90,.5,l=0,m=1),
 'sobr':pt(lambda p:cad(p,[(2.4,95.6,15.6,1.5),(7,98.6,14.2,2.1),(14.5,103.5,7,.6)],1.5),FUR2,'sobE',150,.4,l=.6,m=1),
 'orelhaEs':pt(orel(OE),cOr(OE),'orelhaE',620,.4),'orelhaDi':pt(orel(OD),cOr(OD),'orelhaD',680,.4),
 'crista':pt(crista,cCri,(lambda p:(lambda c,t:W(p,cabeca=c+1e-6,peito=(1-c)*t,anca=(1-c)*(1-t)))(ss(86,96,Y(p)),ss(52,60,Y(p)))),2200,.6),'gola':pt(gola,cGo,(lambda p:(lambda c:W(p,peito=1-c+1e-6,cabeca=c))(ss(80,88,Y(p))*.6)),1000,.55),
 'tronco':pt(tron,cTr,pT2,1400,.55),
 'calcas':pt(trapo,lambda p:mix(tile('#e8a51c',p),hx('#a8650f'),ss(45,37,Y(p))*.7),pTr,800,.5),'bolas':pt(bol,'#fff4dc',pTr,520,.4,l=0),
 'coxa':pt(coxa,GR(FUR,CLARO,42,33),pCo,420,.55,m=1),'canela':pt(canela,GR(FUR,FUR2,27,18),pCa,400,.5,m=1),
 'pata':pt(pata,GR(FUR2,FUR,3,12),'peE',620,.5,m=1),'unhasP':pt(unhP,OSSO,'peE',330,.32,m=1,g=.8),
 'braco':pt(braco,GR(FUR,CLARO,76,81),pBr,460,.5,m=1),'ante':pt(ante,lambda p:mix(mix(pelo(p,tile(FUR,p)),hx(FUR2),ss(46,54,X(p))),hx(CINZA),np.maximum(ss(77.5,80.5,Y(p)),ss(-6,-7.6,Z(p)))),pAn,640,.5,m=1),
 'palma':pt(palma,FUR2,'maoE',300,.45,m=1),'dedo':pt(dedo,lambda p:mix(tile(FUR2,p),hx(FUR),ss(71,75,Y(p))*.6),pDe,520,.4,m=1),'unhas':pt(unhas,OSSO,pUn,520,.32,m=1,g=.8),
 'rabo':pt(rabo,lambda p:mix(mix(pelo(p,tile(FUR,p)),hx(FUR2),ss(-24,-34,Z(p))*.5),hx(CINZA),ss(51,56,Y(p))),pRa,700,.55),
})
E.SEMAO=('palp','aro','olho','pupila','bolas','goela','lingua','dentesC','dentesB')
if __name__=='__main__': E.grava('lobis.js','ESC_LOBIS','calcas','calcas','do lobisomem (gerada por fontes/lobisomem-esculpe.py)')
