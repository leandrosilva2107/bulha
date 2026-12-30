# Transforma a imagem do Jorge num boneco 3D: recorta partes, enche-as de volume e guarda a pintura
import numpy as np,json,base64,io,sys
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
from scipy.spatial import Delaunay
import cv2
from skimage import measure
IM=np.array(Image.open('/mnt/user-data/uploads/5aff29ec-image.png').convert('RGB')); H,W=IM.shape[:2]
lum=IM.max(2).astype(int); lab,n=nd.label(lum>=34); FORA=lab==lab[5,5]
# pedaços de fundo presos entre partes
for i in range(1,n+1):
    m=lab==i
    if 20<m.sum()<9000:
        r,g,b=IM[m].mean(0)
        if b>190 and g>90 and r<90: FORA|=m
FORA=nd.binary_dilation(FORA,iterations=1)
def poli(*ps):
    q=Image.new('L',(W,H)); d=ImageDraw.Draw(q)
    for p in ps: d.polygon([tuple(a) for a in p],fill=1)
    return np.array(q)>0
def comp(*pts):
    m=np.zeros((H,W),bool)
    for x,y in pts: m|=lab==lab[y,x]
    return m
cap=[(340,480),(350,458),(384,434),(392,404),(424,388),(434,345),(450,296),(475,272),(510,250),(556,217),(610,200),(682,207),(752,234),(766,258),(773,292),(805,314),(831,358),(841,400),(842,432),(861,447),(862,483),(888,513),(890,542),(877,561),(830,574),(790,578),(789,545),(794,530),(790,508),(770,492),(700,470),(620,454),(540,450),(470,449),(458,458),(456,486),(430,490),(408,506),(402,526),(375,514),(346,498)]
cabeca=[(456,452),(440,400),(470,330),(540,290),(640,280),(740,310),(790,380),(800,480),(794,530),(790,580),(790,615),(772,642),(752,652),(735,690),(728,745),(716,760),(702,768),(692,782),(678,788),(660,782),(605,752),(575,722),(555,704),(515,672),(503,640),(500,600),(470,600),(456,560)]
orelha=[(398,520),(405,502),(425,488),(455,484),(482,500),(500,530),(507,556),(504,600),(490,616),(465,622),(432,612),(408,585),(398,555)]
pescoco=[]
tronco=[(395,900),(396,868),(440,842),(425,800),(420,720),(430,662),(450,652),(470,628),(560,600),(700,600),(748,650),(765,664),(800,695),(822,712),(842,724),(850,770),(848,830),(842,880),(830,905),(815,990),(395,992)]
manga=[(318,728),(340,706),(368,692),(402,668),(428,668),(450,690),(466,740),(470,800),(458,838),(420,866),(395,892),(372,905),(330,860),(330,760)]
luvaE=[(172,800),(182,770),(235,738),(318,732),(350,720),(380,734),(388,770),(384,800),(378,850),(388,880),(372,905),(300,938),(250,952),(205,930),(178,880)]
cabo=[(208,664),(300,632),(345,800),(392,975),(372,994),(318,1008),(296,985),(255,820)]
cabMart=[(55,600),(78,575),(170,530),(180,528),(265,488),(312,500),(370,560),(398,600),(385,624),(330,620),(305,612),(302,640),(215,672),(200,712),(155,738),(108,728),(60,610)]
bracoD=[(812,708),(842,712),(870,725),(886,748),(884,768),(925,752),(948,762),(940,820),(925,860),(905,920),(870,905),(838,882),(826,850),(830,790)]
palmaD=[(884,768),(925,752),(955,770),(1000,800),(1010,900),(960,960),(905,922),(868,890),(870,800)]
dedos=[(960,850),(985,808),(1040,808),(1072,816),(1082,835),(1074,900),(1052,950),(1015,986),(985,984),(932,955),(932,925),(948,890)]
planta=[(985,622),(1020,608),(1080,618),(1124,650),(1134,672),(1050,880),(1000,985),(970,1004),(920,994),(884,960),(888,930)]
bolsaE=[(362,905),(385,890),(500,898),(545,906),(552,930),(540,985),(515,1030),(480,1034),(400,1022),(365,1005)]
bolsaD=[(784,908),(810,896),(858,890),(876,905),(888,950),(882,1000),(870,1020),(815,1022),(790,998)]
calE=[(400,960),(640,960),(640,1062),(582,1062),(562,1110),(545,1120),(490,1108),(378,1082),(374,1064),(388,1010)]
calD=[(620,960),(840,960),(848,1010),(858,1050),(852,1082),(800,1076),(700,1106),(676,1094),(666,1062),(620,1062)]
botaE=[(318,1190),(320,1160),(332,1120),(352,1090),(400,1076),(490,1080),(556,1100),(556,1190),(520,1200),(330,1200)]
botaD=[(632,1190),(634,1150),(646,1135),(644,1100),(700,1090),(800,1070),(870,1074),(905,1100),(922,1140),(926,1190),(900,1200),(650,1200)]
# nome: polígono, meia espessura, z do centro, tirar isto, abrir em baixo (px a esticar), pivot
P=[
 dict(n='calE',p=calE,d=95,z=-5,g='pernaE'),dict(n='calD',p=calD,d=95,z=-5,g='pernaD'),
 dict(n='botaE',p=botaE,d=105,z=22,g='pernaE',menos=[calE]),dict(n='botaD',p=botaD,d=105,z=22,g='pernaD',menos=[calD]),
 dict(n='tronco',p=tronco,d=165,z=0,g='tronco',tapa=[cabeca,manga,bracoD,bolsaE,bolsaD,luvaE,orelha],costas=True),
 dict(n='bolsaE',p=bolsaE,d=48,z=92,g='tronco',tapa=[cabo]),dict(n='bolsaD',p=bolsaD,d=48,z=92,g='tronco'),
 dict(n='cabeca',p=cabeca,d=180,z=42,g='cabeca',tapa=[cap,orelha],cabelo=True),
 dict(n='orelha',p=orelha,d=36,z=20,g='cabeca'),
 dict(n='cap',p=cap,d=236,z=4,g='cabeca',abre=170),
 dict(n='manga',p=manga,d=82,z=0,g='bracoE',tapa=[luvaE,tronco] ),
 dict(n='luvaE',p=luvaE,d=84,z=6,g='bracoE',tapa=[]),
 dict(n='cabo',p=cabo,d=36,z=6,g='martelo',tapa=[luvaE]),
 dict(n='cabMart',p=cabMart,d=66,z=6,g='martelo',menos=[]),
 dict(n='bracoD',p=bracoD,d=62,z=0,g='bracoD',tapa=[palmaD]),
 dict(n='palmaD',p=palmaD,d=62,z=-22,g='bracoD',tapa=[planta,dedos]),
 dict(n='planta',p=planta,d=60,z=8,g='planta',tapa=[dedos]),
 dict(n='dedos',p=dedos,d=50,z=48,g='bracoD'),
]
def dono():  # pixels próprios de cada peça
    pass
E=.72; crops=[]
def ench(mask,abre=0):
    k=4; m=mask[::k,::k].copy()
    if abre: # estica a peça para baixo, para a borda de baixo não fechar
        a=abre//k; m2=m.copy()
        for x in range(m.shape[1]):
            c=np.where(m[:,x])[0]
            if len(c): m2[c.max():min(m.shape[0],c.max()+a),x]=True
        m2=nd.binary_fill_holes(m2); m=m2
    ix=-np.ones(m.shape,int); ys,xs=np.where(m); ix[ys,xs]=np.arange(len(ys)); R=[];C=[];V=[]
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
        Y=np.clip(ys+dy,0,m.shape[0]-1);X=np.clip(xs+dx,0,m.shape[1]-1);j=ix[Y,X];ok=j>=0;R.append(np.where(ok)[0]);C.append(j[ok]);V.append(-np.ones(ok.sum()))
    N=len(ys);A=csr_matrix((np.concatenate(V+[4*np.ones(N)]),(np.concatenate(R+[np.arange(N)]),np.concatenate(C+[np.arange(N)]))),(N,N)); u=spsolve(A.tocsc(),np.ones(N)); h=np.zeros(m.shape); h[ys,xs]=np.sqrt(np.maximum(u,0)); h/=h.max()
    return cv2.resize(h.astype('float32'),(m.shape[1]*k,m.shape[0]*k),interpolation=cv2.INTER_LINEAR)[:H,:W]
def gauss(x,y,sx,sy,a=0):
    Y,X=np.mgrid[0:H,0:W]; X=X-x;Y=Y-y;c,s=np.cos(a),np.sin(a); return np.exp(-(((X*c+Y*s)/sx)**2+((-X*s+Y*c)/sy)**2))
out=[]
for p in P:
    full=poli(p['p']); tapa=np.zeros((H,W),bool)
    for t in p.get('tapa',[]): tapa|=poli(t)
    m=full&(~FORA|tapa)
    for t in p.get('menos',[]): m&=~poli(t)
    if p['n']=='cabMart': m&=~(poli(cabo)&comp((266,697)))
    if p['n']=='luvaE': m&=~(comp((266,697),(339,956)))
    m=nd.binary_fill_holes(m); m=nd.binary_opening(m,iterations=3); l,k=nd.label(m); 
    if k>1: m=l==1+np.argmax(nd.sum(m,l,range(1,k+1)))
    m=nd.binary_erosion(m,iterations=6)
    m=nd.gaussian_filter(m.astype(float),3)>.5
    # pintura: tira o contorno preto da beira e o que está tapado, e preenche com a cor mais próxima
    borda=~nd.binary_erosion(m,iterations=15); mau=(~m)|tapa|(borda&(nd.binary_dilation(lum<44,iterations=2)))|nd.binary_dilation(FORA,iterations=3)
    if p['n'] in('tronco','cabeca'): mau=(~m)|nd.binary_dilation(tapa,iterations=3)|(borda&nd.binary_dilation(lum<30,iterations=2))|nd.binary_dilation(FORA,iterations=3)
    mau|=~nd.binary_erosion(m,iterations=12 if p['n']=='cap' else 5)
    idx=nd.distance_transform_edt(mau,return_indices=True)[1]; tex=IM[idx[0],idx[1]]; suave=cv2.GaussianBlur(tex,(0,0),6); tex=np.where(mau[...,None],suave,tex).astype('uint8')
    h=ench(m,p.get('abre',0))*p['d']
    if p['n']=='cabeca': # relevo da cara
        h=h+48*gauss(702,585,34,34)+12*gauss(612,505,62,22,.45)+12*gauss(745,520,42,20,-.25)-8*gauss(606,545,42,34)-8*gauss(745,565,28,28)+20*gauss(665,730,60,45)+7*gauss(640,630,40,22)
    if p['n']=='tronco': h=h*(1-.5*nd.gaussian_filter(poli(cabeca).astype(float),14)*(np.mgrid[0:H,0:W][0]<800))
    if p['n']=='tronco': h=h+7*nd.gaussian_filter(poli([(622,890),(752,890),(752,998),(622,998)]).astype(float),5)+8*nd.gaussian_filter(poli([(470,660),(560,725),(520,755)],[(735,670),(800,712),(720,750)]).astype(float),6)
    if p['n']=='cap': h=h*1.0
    # malha
    s=13 if m.sum()<60000 else 16; pts=[]; 
    for c in measure.find_contours(np.pad(m,1).astype(float),.5):
        c=c[:-1]-1; 
        if len(c)<60: continue
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[c,c[:1]],axis=0).T))]; q=np.arange(0,L[-1],L[-1]/max(12,round(L[-1]/s))); cc=np.r_[c,c[:1]]; pts.append(np.c_[np.interp(q,L,cc[:,1]),np.interp(q,L,cc[:,0])])
    nb=sum(map(len,pts)); dt=nd.distance_transform_edt(m)
    for r in(6,18,36):
        if dt.max()<r+4: break
        for c in measure.find_contours(dt,r):
            L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; k=round(L[-1]/(s*(1+r/45)))
            if k<4: continue
            q=np.linspace(0,L[-1],k,endpoint=False); pts.append(np.c_[np.interp(q,L,c[:,1]),np.interp(q,L,c[:,0])])
    g=24 if p['n']!='cabeca' else 17; Y,X=np.mgrid[0:H:g,0:W:g]; X=X+(np.arange(X.shape[0])%2)[:,None]*g/2; X=X.ravel();Y=Y.ravel(); ok=(X<W-1); X=X[ok];Y=Y[ok]; ok=dt[Y.astype(int),X.astype(int)]>36+g*.6; pts.append(np.c_[X[ok],Y[ok]]); V=np.concatenate(pts)
    T=Delaunay(V).simplices; ce=V[T].mean(1); T=T[m[ce[:,1].astype(int).clip(0,H-1),ce[:,0].astype(int).clip(0,W-1)]]
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; cr=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]); T[cr>0]=T[cr>0][:,::-1]; T=T[np.abs(cr)>2]
    hh=nd.map_coordinates(h,[V[:,1],V[:,0]],order=1,mode='nearest')
    if not p.get('abre'): hh[:nb]=0
    else: hh[:nb]=np.where(hh[:nb]<p['d']*.3,0,hh[:nb])
    ys,xs=np.where(m); bb=[max(0,xs.min()-4),max(0,ys.min()-4),min(W,xs.max()+5),min(H,ys.max()+5)]
    crop=lambda t:Image.fromarray(t[bb[1]:bb[3],bb[0]:bb[2]]).resize((int((bb[2]-bb[0])*E),int((bb[3]-bb[1])*E)),Image.LANCZOS)
    o=dict(p=p,V=V,T=T,h=hh,bb=bb,f=len(crops)); crops.append(crop(tex)); o['b']=o['f']
    if p.get('costas'):
        t=tex.copy(); cam=poli([(545,560),(790,560),(790,700),(770,740),(775,898),(500,898),(500,760)]); t[cam]=(240,203,168); so=cam&(np.mgrid[0:H,0:W][0]>866); t[so]=(214,168,140); fi=poli([(585,870),(790,870),(790,1000),(585,1000)]); col=tex[:,575:576]; t=np.where(fi[...,None],np.broadcast_to(col,t.shape),t).astype('uint8'); t2=cv2.GaussianBlur(t,(0,0),2); o['b']=len(crops); crops.append(crop(t2))
    if p['n']=='cap': # costas do capacete lisas, senão as manchas repetidas parecem uma cara vista de lado
        lis=poli([(425,270),(560,270),(556,398),(530,425),(380,440),(395,400)],[(640,285),(850,285),(850,405),(640,392)],[(530,215),(660,215),(660,405),(600,395),(560,300)]); ama=np.zeros_like(tex); ama[:]=(255,199,26); w=cv2.GaussianBlur(lis.astype('float32'),(0,0),9)[...,None]; o['b']=len(crops); crops.append(crop((tex*(1-w)+ama*w).astype('uint8')))
    if p.get('cabelo'):
        t=np.zeros_like(tex); t[:]=(52,36,32); t[660:]=(226,136,100); o['b']=len(crops); crops.append(crop(cv2.GaussianBlur(t,(0,0),2)))
    out.append(o); print(p['n'],len(V),len(T)*2,bb)
# atlas
AW=1024; o=sorted(range(len(crops)),key=lambda i:-crops[i].size[1]); x=y=rh=0; pos={}
for i in o:
    w,h=crops[i].size
    if x+w+4>AW: x=0;y+=rh+4;rh=0
    pos[i]=(x+2,y+2); x+=w+4; rh=max(rh,h)
AH=y+rh+4; at=Image.new('RGB',(AW,AH),(60,40,36))
for i,c in enumerate(crops): at.paste(c,pos[i])
at.save('atlas.png'); B=io.BytesIO(); at.save(B,'WEBP',quality=88); print('atlas',at.size,len(B.getvalue()))
U=124/985; CX,CY=622,1190 # pixels para unidades do jogo
partes=[]
for q in out:
    V,T,h,p,bb=q['V'],q['T'],q['h'],q['p'],q['bb']; n=len(V); X=(V[:,0]-CX)*U; Y=(CY-V[:,1])*U
    pp=np.r_[np.c_[X,Y,(p['z']+h)*U],np.c_[X,Y,(p['z']-h)*U]]
    uv=lambda i:np.c_[(pos[i][0]+(V[:,0]-bb[0])*E)/AW,1-(pos[i][1]+(V[:,1]-bb[1])*E)/AH]
    uvs=np.r_[uv(q['f']),uv(q['b'])]; ix=np.r_[T,T[:,::-1]+n]
    # normais, juntando frente e costas na beira
    N=np.zeros((2*n,3)); a,b,c=pp[ix[:,0]],pp[ix[:,1]],pp[ix[:,2]]; f=np.cross(b-a,c-a)
    for k in range(3): np.add.at(N,ix[:,k],f)
    z=h<1e-6; s=N[:n][z]+N[n:][z]; N[:n][z]=s; N[n:][z]=s; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    e=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    partes.append(dict(n=p['n'],g=p['g'],p=e(np.round(pp*200),'<i2'),u=e(np.round(uvs.clip(0,1)*65535),'<u2'),m=e(np.round(N*127),'i1'),i=e(ix.ravel(),'<u2'))) 
js='// Boneco feito a partir da imagem do Jorge (gerado por faz.py)\nconst FIG_OBRAS = '+json.dumps(dict(capacete=[[*pos[q[k]],*crops[q[k]].size] for q in out if q['p']['n']=='cap' for k in 'fb'],img='data:image/webp;base64,'+base64.b64encode(B.getvalue()).decode(),partes=partes),separators=(',',':'))+';\n'
open('obras.js','w').write(js); print('tris',sum(len(q['T'])*2 for q in out),'js',len(js)); np.save('/tmp/ok.npy',np.array([1]))
