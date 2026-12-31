# A garagem do ecrã inicial, feita no Blender (pip install bpy). 1 unidade = 100 do jogo; x para a direita, y para o fundo, z para cima.
# A luz e as cores são calculadas aqui, vistas da câmara do lobby, e gravadas em imagens; o jogo só as projeta nas formas (jogo/garagem.js).
#   1) python3 chao.py <pasta> ../../mini-mercado.jpg   2) python3 garagem.py <pasta> 1 48 abg   3) python3 garagem.py <pasta> .5 40 AB   4) python3 empacota.py <pasta> ../../garagem-dados.js
#   garagem.py <pasta> [escala da imagem] [amostras] [o que fazer]: a = fundo de dia, b = objetos de dia, A e B = os mesmos com a lâmpada apagada e o portão aberto, g = formas. Na escala 1 cada imagem de dia demora 2 a 3 minutos
import sys,os,math,random,json
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(AQUI,'../../../mapas/supermercado/polido')); from pecas import *
SAI=sys.argv[1]; ESC=float(sys.argv[2]) if len(sys.argv)>2 else .4; AM=int(sys.argv[3]) if len(sys.argv)>3 else 24; SO=sys.argv[4] if len(sys.argv)>4 else 'abAB'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; random.seed(7)
# câmara: a mesma do lobby (palco.js), com margem à volta para o balanço e para telemóveis mais largos
CAM=(0,-6.33,2.15); ALVO=(0,0,.8); TX,TY=.60,.262
# ---------- materiais: cor lisa com manchas largas, arestas gastas mais claras e pó nos cantos ----------
MM={}
def M(cor,rug=.55,gasto=.35,mancha=.12,metal=0,esc=2.2,brilho=0,sujo=.35,raio=.02):
    k=(cor,rug,gasto,mancha,metal,esc,brilho)
    if k in MM: return MM[k]
    m=bpy.data.materials.new(cor); MM[k]=m; m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; b=next(q for q in n if q.type=='BSDF_PRINCIPLED'); c=hexa(cor)
    b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=metal
    if brilho: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=brilho; b.inputs['Base Color'].default_value=c; return m
    def nz(e,d=3): t=n.new('ShaderNodeNewGeometry'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=e; z.inputs['Detail'].default_value=d; l.new(t.outputs['Position'],z.inputs['Vector']); return z.outputs['Fac']
    def rampa(f,a,b_): r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=a; r.inputs['From Max'].default_value=b_; r.interpolation_type='SMOOTHSTEP'; l.new(f,r.inputs['Value']); return r.outputs['Result']
    def mist(f,x,y):
        q=n.new('ShaderNodeMix'); q.data_type='RGBA'; l.new(f,q.inputs[0]) if not isinstance(f,float) else None
        for i,v in ((6,x),(7,y)): (l.new(v,q.inputs[i]) if hasattr(v,'node') else setattr(q.inputs[i],'default_value',v))
        return q.outputs[2]
    def vezes(a,b_): q=n.new('ShaderNodeMath'); q.operation='MULTIPLY'; l.new(a,q.inputs[0]); (l.new(b_,q.inputs[1]) if hasattr(b_,'node') else setattr(q.inputs[1],'default_value',b_)); return q.outputs[0]
    esc_=tuple(x*(1-mancha*2.2) for x in c[:3])+(1,); cla=tuple(min(1,x*(1+mancha)) for x in c[:3])+(1,)
    cor_=mist(rampa(nz(esc),.38,.62),esc_,cla)
    if sujo:
        ao=n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.22; ao.samples=6; inv=n.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; l.new(ao.outputs['AO'],inv.inputs[1])
        cor_=mist(vezes(rampa(inv.outputs[0],.25,.95),sujo*1.6),cor_,(c[0]*.30+.004,c[1]*.24+.003,c[2]*.34+.010,1))
    if gasto:
        bv=n.new('ShaderNodeBevel'); bv.samples=6; bv.inputs['Radius'].default_value=raio; g=n.new('ShaderNodeNewGeometry'); d=n.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; l.new(bv.outputs[0],d.inputs[0]); l.new(g.outputs['Normal'],d.inputs[1]); i2=n.new('ShaderNodeMath'); i2.operation='SUBTRACT'; i2.inputs[0].default_value=1; l.new(d.outputs['Value'],i2.inputs[1])
        a=vezes(rampa(i2.outputs[0],.02,.16),rampa(nz(9,4),.36,.60)); cor_=mist(vezes(a,gasto*1.7),cor_,tuple(min(1,x*.45+.42*w) for x,w in zip(c[:3],(1,.95,.9)))+(1,))
    l.new(cor_,b.inputs['Base Color']); return m
INK,TEAL,TEAL2='#33273f','#2f8d86','#1f5f63'; VER,AMA,CR='#d8402f','#f4b92a','#f1e3c8'; FERRO,FERRO2,ACO='#5a5670','#3d3850','#a9adbb'; MAD_,MAD2_='#c08748','#96612f'
CENA={}  # nome -> lista de objetos, para exportar por grupos
def poe(q,g,nome=None,x=0,y=0,z=0,r=0,pesa=True):
    o=q.ob(nome or g,pesa) if isinstance(q,P) else q; o.location=(x,y,z); o.rotation_euler=(0,0,r); S.collection.objects.link(o); CENA.setdefault(g,[]).append(o); return o
def chapa(m,pts,y,q):  # desenho plano na parede (virado para a câmara)
    b=bmesh.new(); f=b.faces.new([b.verts.new((x,y,z)) for x,z in pts]); b.normal_update()
    if f.normal.y>0: f.normal_flip()
    return q._j(b,m,Matrix())
def letras(txt,fonte,tam,m,g,x,y,z,esp=.03,bis=.006,r=0,inclina=0):
    c=bpy.data.curves.new(txt,'FONT'); c.body=txt; c.font=bpy.data.fonts.load(AQUI+'/'+fonte,check_existing=True); c.size=tam; c.extrude=esp; c.bevel_depth=bis; c.bevel_resolution=1; c.resolution_u=5; c.align_x='CENTER'; c.align_y='CENTER'
    t=bpy.data.objects.new('t',c); S.collection.objects.link(t); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new('letra',me); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(pi/2,inclina,r); CENA.setdefault(g,[]).append(o); return o

# ================= FUNDO =================
GX,GL,GH=-.36,1.30,1.86; YP=3.0  # portão: centro, meia largura, altura; frente da parede
# ---- chão: betão com juntas, fendas, manchas, linhas amarelas e a estrela do Bulha! já gasta ----
def chao():
    m=bpy.data.materials.new('betao'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; b=next(q for q in n if q.type=='BSDF_PRINCIPLED')
    im=bpy.data.images.load(SAI+'/chao.png'); t=n.new('ShaderNodeTexImage'); t.image=im; uv=n.new('ShaderNodeUVMap'); l.new(uv.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); im2=bpy.data.images.load(SAI+'/chao-rug.png'); im2.colorspace_settings.name='Non-Color'; t2=n.new('ShaderNodeTexImage'); t2.image=im2; l.new(uv.outputs[0],t2.inputs[0]); l.new(t2.outputs[0],b.inputs['Roughness'])
    me=bpy.data.meshes.new('chao'); X0,X1,Y0,Y1=-6,6,-3,3.05; me.from_pydata([(X0,Y0,0),(X1,Y0,0),(X1,Y1,0),(X0,Y1,0)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]; me.materials.append(m); o=bpy.data.objects.new('chao',me); S.collection.objects.link(o); CENA.setdefault('fundo',[]).append(o)
chao()
# ---- parede: painéis de cima lisos, faixa de baixo turquesa com friso, vigas de ferro ----
PAR,BAIXO=M('#978a93',.8,0,.13,0,1.1),M(TEAL2,.6,.3,.16,0,1.6)
q=P(); H=3.0
for x0,x1 in ((-6,GX-GL),(GX+GL,6)): q.caixa((x1-x0,.2,H),((x0+x1)/2,YP+.1,H/2),PAR,0)
q.caixa((GL*2,.2,H-GH),(GX,YP+.1,(H+GH)/2),PAR,0); poe(q,'fundo')
# tijolo à vista onde o reboco caiu
TJ=[M(c,.8,.25,.14,0,5) for c in ('#a8574a','#b8655236'[:7],'#96493f')]
def buraco(cx,cz,w,h,sem):
    rd=random.Random(sem); q=P()
    for l in range(int(h/.062)):
        z=cz-h/2+l*.062; k=1-abs((l+.5)*.062/h*2-1)**2.4; W=w*(.45+.55*k)
        x=cx-W/2+rd.uniform(-.05,.05)-(l%2)*.07
        while x<cx+W/2: q.caixa((.128,.03,.052),(x+.066,YP-.004,z+.03),rd.choice(TJ),.008,seg=2); x+=.14
    poe(q,'fundo')
buraco(3.62,1.32,.62,.42,3); buraco(-2.02,.86,.40,.34,5)
q=P()
for x0,x1 in ((-6,GX-GL-.1),(GX+GL+.1,6)):
    L=x1-x0; n=max(1,round(L/.42))
    for i in range(n): q.caixa((L/n-.012,.05,.50),(x0+(i+.5)*L/n,YP-.02,.29),BAIXO,.014)
    q.caixa((L,.075,.05),((x0+x1)/2,YP-.03,.565),M('#e7d9bd',.6,.3),.016); q.caixa((L,.08,.07),((x0+x1)/2,YP-.03,.035),M(INK,.6,.3),.016)
poe(q,'fundo')
def viga(x,g='fundo',y=2.93):
    q=P(); m=M('#4d4a66',.5,.4); q.caixa((.2,.03,3),(x,y-.08,1.5),m,.008); q.caixa((.2,.03,3),(x,y+.05,1.5),m,.008); q.caixa((.035,.14,3),(x,y-.02,1.5),m,0); q.caixa((.3,.2,.05),(x,y-.02,.03),m,.012)
    for z in (.03,): [q.cil(.018,.03,(x+a,y-.09,z+.02),M(ACO,.35,.2),n=8,b=.006) for a in (-.12,.12)]
    for i in range(5): q.caixa((.204,.034,.07),(x,y-.0805,.16+i*.12),M(AMA,.5,.5) if i%2==0 else M(INK,.5,.4),.006)
    poe(q,g)
for x in (-3.98,3.28+.30,): viga(x)
# ---- caixilho do portão, com riscas de aviso, calhas e o motor ----
q=P(); E,EA=M(INK,.5,.45),M(AMA,.5,.55)
for s in (-1,1):
    x=GX+s*(GL+.055); q.caixa((.13,.16,GH+.1),(x,YP-.03,(GH+.1)/2),E,.02)
    for i in range(7):
        z=.12+i*.27; b=bmesh.new(); vs=[b.verts.new((x+a,YP-.112,z+c)) for a,c in ((-.063,0),(.063,.07),(.063,.19),(-.063,.12))]; f=b.faces.new(vs); b.normal_update(); f.normal.y>0 and f.normal_flip(); q._j(b,EA,Matrix())
q.caixa((GL*2+.24,.18,.15),(GX,YP-.03,GH+.09),E,.02)
for i in range(11):
    x=GX-GL+.02+i*.25; b=bmesh.new(); vs=[b.verts.new((x+a,YP-.122,GH+.03+c)) for a,c in ((0,0),(.12,0),(.19,.12),(.07,.12))]; f=b.faces.new(vs); b.normal_update(); f.normal.y>0 and f.normal_flip(); q._j(b,EA,Matrix())
q.cil(.10,GL*1.7,(GX-GL*.85,YP-.16,GH+.30),M(FERRO,.4,.4),(0,pi/2,0),.02,20); q.caixa((.34,.24,.26),(GX+GL-.12,YP-.17,GH+.30),M(VER,.5,.5),.04); poe(q,'fundo')
# ---- o portão: cinco secções caneladas, uma com janelas; é uma peça à parte, porque sobe ----
q=P(); PT,PT2=M('#4aa39a',.5,.45,.13,0,1.3),M('#3b8c86',.5,.4,.13,0,1.3); n=5; h=GH/n
for i in range(n):
    z=i*h+h/2; q.caixa((GL*2-.02,.05,h-.012),(GX,YP+.045,z),PT2,.012)
    if i==3:
        for k in range(5):
            x=GX+(k-2)*.5; q.caixa((.42,.03,.25),(x,YP+.018,z),PT,.03); q.caixa((.35,.03,.18),(x,YP+.008,z),M('#8fb6ff',.2,0,0,brilho=.75) if k!=3 else M('#2b3a63',.25,0),.03)
            q.caixa((.02,.035,.18),(x,YP+.003,z),PT,.004)
    else:
        for k in range(4): q.caixa((GL*2-.1,.035,.052),(GX,YP+.016,z-h/2+.055+k*.083),PT,.018)
    for s in (-1,1): q.caixa((.07,.05,.10),(GX+s*(GL-.10),YP+.0,z+h/2-.0 if i<n-1 else z),M(ACO,.35,.3,metal=.3),.012)
q.caixa((GL*2-.02,.07,.05),(GX,YP+.03,.025),M(INK,.7,.3),.015); q.caixa((.30,.04,.03),(GX+.55,YP-.04,.42),M(ACO,.3,.3,metal=.3),.012); [q.caixa((.03,.06,.03),(GX+.55+s*.13,YP-.02,.42),M(ACO,.3,.3,metal=.3),.008) for s in (-1,1)]
poe(q,'portao')
letras('12',"BowlbyOne.ttf",.44,M('#f3e6cd',.7,0,.2,0,14),'portao',GX-.84,YP-.012,.34,.001,0)  # doze jogadores por partida
# ---- tubos, cabos e quadro elétrico ----
q=P(); q.tubo([(-6,2.9,1.98),(GX-GL-.42,2.9,1.98),(GX-GL-.32,2.9,1.98),(GX-GL-.25,2.9,2.05),(GX-GL-.25,2.9,2.9)],.045,M('#c4653a',.45,.4),n=12); q.tubo([(GX+GL+.32,2.9,2.9),(GX+GL+.32,2.9,1.72),(GX+GL+.36,2.9,1.62),(GX+GL+.46,2.9,1.58),(6,2.9,1.58)],.04,M('#c4653a',.45,.4),n=12)
for x in (2.2,3.1,4.2,5): q.cil(.055,.05,(x,2.9,1.58),M(FERRO,.5,.4),(0,pi/2,0),.008,14)
poe(q,'fundo')
# ---- ventoinha antiga (as pás rodam) ----
VX,VZ,VR=1.33,1.10,.215
q=P(); q.torno([(VR+.055,0),(VR+.055,.11),(VR+.03,.13),(VR,.13),(VR,.02),(VR+.02,0),(VR+.055,0)],(VX,YP+.01,VZ),M(FERRO,.45,.5),(pi/2,0,0),32); q.caixa((.60,.05,.60),(VX,YP+.0,VZ),M('#6c6786',.5,.4),.03)
[q.cil(.018,.03,(VX+a*.255,YP-.03,VZ+c*.255),M(ACO,.35,.2),(pi/2,0,0),.006,8) for a in (-1,1) for c in (-1,1)]
q.cil(VR,.01,(VX,YP-.02,VZ),M('#5f86d8',.6,0,0,brilho=.55),(pi/2,0,0),0,32); poe(q,'fundo')
q=P()
for a in (0,pi/2): 
    for s in (-1,1): q.tubo([(VX+math.cos(a+.4)*s*.03,YP-.115,VZ+math.sin(a+.4)*s*.03),(VX+math.cos(a+.4)*s*(VR+.03),YP-.115,VZ+math.sin(a+.4)*s*(VR+.03))],.009,M(FERRO,.4,.3),n=6)
q.torno([(VR*.6,0),(VR*.6+.009,.009),(VR*.6,.018),(VR*.6-.009,.009),(VR*.6,0)],(VX,YP-.105,VZ),M(FERRO,.4,.3),(pi/2,0,0),28); q.cil(.045,.03,(VX,YP-.105,VZ),M(VER,.4,.4),(pi/2,0,0),.012,16); poe(q,'fundo')
q=P()
for i in range(4):
    a=i*pi/2+.2; b=bmesh.new(); V=[]
    for r in (.03,.08,.14,.185):
        w=.25+.42*math.sin(min(1,r/.17)*pi*.72); V.append([b.verts.new((math.cos(a+t*w)*r,-.012*t*2,math.sin(a+t*w)*r)) for t in (-1,-.33,.33,1)])
    for A,B in zip(V,V[1:]):
        for j in range(3): b.faces.new((A[j],A[j+1],B[j+1],B[j]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces[:]); q._j(b,M(INK,.5,0),Matrix())
q.cil(.05,.04,(0,.02,0),M(INK,.5,0),(pi/2,0,0),.01,14); poe(q,'pas','pas',VX,YP-.065,VZ)
# ---- letreiro BULHA!: letras de chapa numa armação de ferro, com lâmpadas ----
LX,LZ=2.52,1.17; q=P(); fr=M(INK,.5,.5)
for z in (LZ-.17,LZ+.17): q.tubo([(LX-.86,YP-.05,z),(LX+.86,YP-.05,z)],.013,fr,n=8)
for x in (-.80,-.27,.27,.80): q.tubo([(LX+x,YP+.02,LZ+.17),(LX+x,YP-.05,LZ+.17),(LX+x,YP-.05,LZ-.17),(LX+x,YP+.02,LZ-.17)],.011,fr,n=6)
poe(q,'fundo'); xs=[-.70,-.392,-.105,.172,.468,.735]
for i,(c,x) in enumerate(zip('BULHA!',xs)):
    cor=(VER,AMA)[i==5]; z=LZ+(.012,-.012,.008,-.008,.012,0)[i]; inc=(.03,-.03,.0,.03,-.02,.07)[i]
    letras(c,'BowlbyOne.ttf',.40,M('#f6e8cb',.5,.3,.06,0,4),'fundo',LX+x,YP-.085,z,.018,.024,inclina=inc); letras(c,'BowlbyOne.ttf',.40,M(cor,.42,.45,.08,0,4),'fundo',LX+x,YP-.118,z,.02,.007,inclina=inc)
LAMP=[(LX-.90+i*.36,LZ-.285) for i in range(6)]
q=P(); q.tubo([(LX-.98,YP-.04,LZ-.255)]+[(LX-.90+i*.18,YP-.055,LZ-.25-(.022 if i%2 else 0)) for i in range(11)]+[(LX+.98,YP-.04,LZ-.255)],.008,M('#241c30',.7,0),n=6)
for i,(x,z) in enumerate(LAMP): q.cil(.016,.03,(x,YP-.055,z+.0),M('#241c30',.6,0),n=10,b=.004); q.bola(.027,(x,YP-.055,z-.018),M('#ffcf7a',.3,0,brilho=(5 if i!=4 else 1.2)),n=12)
poe(q,'fundo')
# ---- painel das ferramentas, com o mapa azul do Zé Bob e a fotografia do supermercado ----
BX=2.42; q=P(); q.caixa((1.72,.03,.36),(BX,YP-.055,.735),M('#c99f68',.7,.4,.10,0,3),.014); q.caixa((1.78,.03,.03),(BX,YP-.06,.93),M(MAD2_,.6,.4),.01); q.caixa((1.78,.03,.03),(BX,YP-.06,.545),M(MAD2_,.6,.4),.01)
for i in range(22):
    for k in range(4): q.cil(.0055,.002,(BX-.80+i*.076,YP-.071,.60+k*.09),M('#6d4c26',.9,0),(pi/2,0,0),0,6)
y=YP-.085; ac,cb=M(ACO,.3,.35,metal=.35),M(VER,.45,.4)
# chave inglesa, martelo, serrote, alicate
def chave(x,z,L,r=0):
    T=lambda a,c:(x+a*math.cos(r)-c*math.sin(r),y,z+a*math.sin(r)+c*math.cos(r)); q.tubo([T(0,-L/2),T(0,L/2)],.013,ac,n=8)
    for s in (-1,1): q.torno([(.018,-.010),(.034,-.010),(.034,.010),(.018,.010),(.018,-.010)],T(0,s*(L/2+.02)),ac,(pi/2,0,0),14)
chave(BX+.10,.735,.17,.12); chave(BX+.20,.745,.13,.12)
q.caixa((.024,.024,.24),(BX+.33,y,.70),M('#e0a04c',.5,.4),.01); q.caixa((.125,.045,.05),(BX+.33,y,.835),ac,.014)
chapa(M('#b9bdca',.45,0,.10),[(BX+a,c) for a,c in [(.44,.665)]+[(.44+.32*t/16,.665+.035*t/16+(.012 if t%2 else -.006)) for t in range(1,16)]+[(.76,.70),(.76,.735),(.44,.80)]],y,q); q.caixa((.05,.034,.16),(BX+.435,y,.735),cb,.016)
poe(q,'fundo')
q=P(); q.caixa((.46,.008,.27),(BX-.55,YP-.076,.735),M('#2f62d6',.75,0,.05),.002); w=M('#eaf1ff',.8,0,0)
def risco(x0,z0,x1,z1,e=.005):
    L=math.hypot(x1-x0,z1-z0); q.caixa((L,.002,e),((x0+x1)/2,YP-.0815,(z0+z1)/2),w,0,(0,-math.atan2(z1-z0,x1-x0),0))
X,Z=BX-.55,.735; [risco(X-.20,Z+s*.11,X+.20,Z+s*.11) for s in (-1,1)]; [risco(X+s*.20,Z-.11,X+s*.20,Z+.11) for s in (-1,1)]
for r in range(4): risco(X-.15,Z-.07+r*.04,X+.05,Z-.07+r*.04,.004); [risco(X-.13+k*.05+(r%2)*.025,Z-.07+r*.04,X-.13+k*.05+(r%2)*.025,Z-.03+r*.04,.004) for k in range(4) if r<3]
[q.cil(.012,.012,(X+a*.21,YP-.082,Z+.122),M(VER,.35,0),(pi/2,0,0),.004,10) for a in (-1,1)]; poe(q,'fundo')
me=bpy.data.meshes.new('foto'); X,Z=BX-.17,.745; me.from_pydata([(X-.11,YP-.078,Z-.095),(X+.11,YP-.078,Z-.08),(X+.105,YP-.078,Z+.095),(X-.115,YP-.078,Z+.08)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]
m=bpy.data.materials.new('foto'); m.use_nodes=True; nn=m.node_tree.nodes; t=nn.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(SAI+'/foto.png'); m.node_tree.links.new(t.outputs[0],next(q for q in nn if q.type=='BSDF_PRINCIPLED').inputs['Base Color']); me.materials.append(m); o=bpy.data.objects.new('foto',me); S.collection.objects.link(o); CENA['fundo'].append(o)
# ---- bancada, com torno de bancada, candeeiro de tubo, capacete do Zé Bob e lata de pincéis ----
q=P(); q.caixa((1.86,.46,.06),(BX,2.70,.47),M(MAD_,.55,.5,.14,0,3.5),.018); q.caixa((1.80,.04,.09),(BX,2.51,.40),M(MAD2_,.6,.4),.012)
for x in (-.84,.84): q.caixa((.08,.08,.44),(BX+x,2.55,.22),M(FERRO2,.5,.45),.012)
q.caixa((1.7,.36,.03),(BX,2.72,.14),M(MAD2_,.6,.4),.01)
q.caixa((.56,.38,.32),(BX+.50,2.70,.27),M(VER,.45,.5,.1),.022)
for k in range(3): q.caixa((.50,.03,.085),(BX+.50,2.50,.165+k*.10),M('#e8543f',.45,.45,.1),.012); q.caixa((.18,.03,.018),(BX+.50,2.478,.175+k*.10),ac,.007)
q.caixa((.15,.16,.05),(BX-.70,2.60,.52),M('#3f7bbd',.45,.5),.015); q.caixa((.11,.10,.10),(BX-.70,2.63,.58),M('#3f7bbd',.45,.5),.02); q.caixa((.13,.05,.10),(BX-.70,2.52,.585),M('#3f7bbd',.45,.5),.015); q.tubo([(BX-.70,2.5,.56),(BX-.70,2.40,.56)],.014,ac,n=8); q.tubo([(BX-.76,2.41,.56),(BX-.64,2.41,.56)],.008,ac,n=6)
q.torno([(0,.0),(.13,.0),(.135,.012),(.118,.02),(.112,.06),(.085,.105),(.045,.125),(0,.13)],(BX+.52,2.66,.50),M('#ffc21a',.35,.3),(0,0,.0),24); q.caixa((.035,.20,.02),(BX+.52,2.66,.628),M('#ffc21a',.35,.3),.009)
q.cil(.048,.11,(BX+.16,2.70,.50),M('#e9e3f2',.35,.4),n=16); q.cil(.0495,.05,(BX+.16,2.70,.525),M(TEAL,.5,.3),n=16,b=.002)
for a,c,cz in ((-.02,.10,VER),(.02,.13,AMA),(.005,.115,TEAL)): q.tubo([(BX+.16+a*.6,2.70,.58),(BX+.16+a*2,2.70,.60+c)],.008,M(MAD_,.6,.2),n=6); q.bola(.014,(BX+.16+a*2.1,2.70,.61+c),M(cz,.6,0),(1,1,1.7),n=8)
poe(q,'fundo')
# ---- estante de ferro à esquerda, com caixotes ----
def caixote(q,x,y,z,w,h,c=MAD_,d=None):
    d=d or w*.8; m,m2=M(c,.6,.5,.15,0,4),M('#8a5a2e',.65,.5,.15,0,4); q.caixa((w-.03,d-.03,h-.02),(x,y,z+h/2),m2,.006); n=3
    for k in range(n): q.caixa((w-.01,.02,h/n-.014),(x,y-d/2,z+(k+.5)*h/n),m,.008); 
    for s in (-1,1): q.caixa((.05,.024,h),(x+s*(w/2-.03),y-d/2-.014,z+h/2),M('#d79c58',.6,.5,.12,0,4),.008); q.caixa((.02,d,h-.01),(x+s*(w/2),y,z+h/2),m,.008)
    q.caixa((w,d,.02),(x,y,z+h),m,.008)
EX=-2.76; q=P(); az=M('#3f5f9e',.5,.55)
for x in (-.86,0,.86):
    for yy in (2.52,2.90): q.caixa((.05,.05,1.42),(EX+x,yy,.71),az,.008)
for z in (.12,.60,1.06): q.caixa((1.80,.44,.045),(EX,2.71,z),M('#e2873a',.5,.5),.010); q.caixa((1.74,.36,.02),(EX,2.71,z+.03),M(MAD2_,.7,.3),.004)
caixote(q,EX-.52,2.70,.65,.46,.33); caixote(q,EX-.02,2.70,.65,.34,.26,'#cf9a5c'); caixote(q,EX+.50,2.70,.16,.54,.36); 
q.caixa((.42,.30,.24),(EX-.45,2.70,.285),M(TEAL,.5,.5),.03); q.caixa((.44,.32,.05),(EX-.45,2.70,.40),M('#37a59c',.5,.5),.018); q.caixa((.08,.02,.06),(EX-.45,2.535,.36),ac,.008)
for k,(x,c) in enumerate(((.38,VER),(.56,AMA),(.72,'#6b5aa8'))): q.cil(.075,.17,(EX+x,2.66+.03*(k%2),.65),M('#cfd3df',.35,.4),n=18); q.cil(.0765,.085,(EX+x,2.66+.03*(k%2),.685),M(c,.5,.3),n=18,b=.002); q.cil(.066,.012,(EX+x,2.66+.03*(k%2),.815),M(ACO,.35,.3),n=16,b=.003)
caixote(q,EX+.42,2.70,1.105,.40,.26,'#b87a3f'); q.torno([(.075,-.05),(.15,-.055),(.165,-.03),(.165,.03),(.15,.055),(.075,.05),(.07,0),(.075,-.05)],(EX-.42,2.68,1.265),M('#2b2733',.75,.35),(pi/2,0,.18),28)
poe(q,'fundo')
# ---- cacifo com a marca das garras do Pseudo ----
CX=4.12; q=P(); q.caixa((.80,.40,1.36),(CX,2.72,.70),M('#5f7f8c',.5,.5,.12),.022)
for s in (-1,1):
    q.caixa((.365,.03,1.24),(CX+s*.19,2.51,.71),M('#7296a3',.5,.5,.12),.016); [q.caixa((.20,.02,.014),(CX+s*.19,2.492,1.20-k*.035),M('#33434d',.6,0),.003) for k in range(4)]; q.caixa((.02,.03,.09),(CX+s*.05,2.48,.74),ac,.007)
for k in range(3):
    b=bmesh.new(); x=CX-.10+k*.075; N=7; L,R_=[],[]
    for i in range(N): t=i/(N-1); w=.017*math.sin(t*pi)**.6+.001; xx=x+.20-.26*t-.03*math.sin(t*pi); zz=1.02-.34*t; L.append(b.verts.new((xx-w,2.4935,zz))); R_.append(b.verts.new((xx+w,2.4935,zz)))
    for i in range(N-1): f=b.faces.new((L[i],R_[i],R_[i+1],L[i+1])); f.normal_update(); f.normal.y>0 and f.normal_flip()
    q._j(b,M('#232a36',.7,0),Matrix())
poe(q,'fundo')
# rua lá fora, para quando o portão abre
q=P(); q.caixa((9,6.5,.02),(GX,6.45,-.02),M('#39456f',.9,0,.03,0,.5),0); poe(q,'fora')
q=P(); rd=random.Random(4); x=-6
for i in range(12): w=rd.uniform(.8,1.5); h=rd.uniform(.35,.95); q.caixa((w,.3,h),(x+w/2,8.6,h/2),M(('#1b2a55','#223365','#182449')[i%3],.9,0,0),.02); [q.caixa((.10,.02,.12),(x+w*(.3+.4*(k%2)),8.44,h-.18-.22*(k//2)),M('#ffc76a',.5,0,brilho=1.4),0) for k in range(4) if rd.random()<.4 and h-.18-.22*(k//2)>.1]; x+=w+rd.uniform(-.05,.2)
q.caixa((16,.02,7),(0,9.4,3.4),M('#2b4590',1,0,0,brilho=.55),0); poe(q,'fora')

# ================= OBJETOS =================
# ---- a base: prato de elevador de oficina, com o topo a .27 e raio .63 (as entradas contam com isso) ----
q=P(); q.torno([(0,.27),(.545,.27),(.56,.262),(.566,.262),(.575,.27),(.612,.27),(.63,.252),(.63,.235),(.612,.222),(.60,.215),(.60,.075),(.625,.062),(.645,.05),(.645,.012),(.63,0),(0,0)][::-1],(0,0,0),M('#a0a2b2',.5,.45,.12,.15,2.4),n=72)
q.torno([(.603,.09),(.608,.094),(.608,.200),(.603,.204)],(0,0,0),M(AMA,.45,.55,.08),n=72); N=20
for i in range(N):
    b=bmesh.new(); A=i/N*2*pi; k=5; lo=[b.verts.new((math.cos(A+t/k*pi/N)*.6105,math.sin(A+t/k*pi/N)*.6105,.093)) for t in range(k+1)]; hi=[b.verts.new((math.cos(A+(t/k+.55)*pi/N)*.6105,math.sin(A+(t/k+.55)*pi/N)*.6105,.201)) for t in range(k+1)]
    for t in range(k): b.faces.new((lo[t],lo[t+1],hi[t+1],hi[t]))
    q._j(b,M(INK,.5,.45),Matrix())
q.torno([(.575,.266),(.58,.2735),(.607,.2735),(.612,.266)],(0,0,0),M(VER,.42,.5,.08),n=72)
for i in range(12): a=i/12*2*pi+.13; q.cil(.016,.012,(math.cos(a)*.535,math.sin(a)*.535,.266),M(ACO,.35,.4),n=8,b=.004)
# relevo de chapa antiderrapante
for i in range(-5,6):
    for k in range(-5,6):
        x,yy=i*.093,k*.093
        if math.hypot(x,yy)<.49: q.caixa((.052,.014,.006),(x,yy,.2715),M('#b4b6c4',.45,.2,.05,.15),.0028,(0,0,pi/4 if (i+k)%2 else -pi/4),seg=1)
poe(q,'base')
# ---- bidões: um deles deita a massa preta do Yipsilon ----
def bidao(q,x,y,z,c,r=.215,h=.62):
    m=M(c,.42,.55,.12,.1); pf=[(0,0),(r-.012,0),(r,.012)]
    for k in (.33,.66): pf+=[(r,h*k-.03),(r+.012,h*k-.012),(r+.012,h*k+.012),(r,h*k+.03)]
    pf+=[(r,h-.02),(r+.008,h-.012),(r+.008,h),(r-.012,h),(r-.018,h-.022),(0,h-.022)]; q.torno(pf,(x,y,z),m,n=36); q.cil(.032,.018,(x+r*.5,y-.02,z+h-.022),M(ACO,.35,.3),n=12,b=.005)
q=P(); bidao(q,-1.28,1.16,0,'#c94a33'); bidao(q,-1.74,1.34,0,'#3d78a8')
g=M('#17101f',.12,0,0)
q.torno([(0,.020),(.10,.018),(.17,.006),(.20,-.004)],(-1.30,1.12,.60),g,n=24)
for a,L in ((-2.0,.24),(-1.62,.40),(-1.25,.17),(-.92,.09)):
    R=.222; P0=lambda t,a=a,L=L:(-1.28+math.cos(a)*(R+.004),1.16+math.sin(a)*(R+.004),.615-L*t); q.tubo([(-1.28+math.cos(a)*.17,1.16+math.sin(a)*.17,.612),(-1.28+math.cos(a)*.215,1.16+math.sin(a)*.215,.628)]+[P0(t) for t in (.12,.35,.6,.8,1)],.024,g,n=10,raio=lambda t:1.15-.45*t); q.bola(.026,P0(1),g,(1,1,1.35),n=12)
q.bola(.15,(-1.36,.86,0),g,(1.25,.62,.09)); q.bola(.05,(-1.10,.84,0),g,(1.2,.8,.16)); poe(q,'esq')
# ---- carrinho do supermercado: serve para trazer caixotes e a fruta do Donny ----
def carrinho_(x0,y0,r):
    q=P(); ar=M('#c3c8d6',.3,.25,.05,.4); W,D,B,H=.40,.62,.27,.62; n=9
    f=lambda u,v,z:((u-.5)*(W*(.80+.20*z)),(v-.5)*D*(.86+.14*z)-.0,B+z*(H-B)+(.04*v*z))
    for i in range(n+1): u=i/n; q.tubo([f(u,0,1),f(u,0,0),f(u,1,0),f(u,1,1)],.0055,ar,n=6)
    for i in range(1,12): v=i/12; q.tubo([f(0,v,1),f(0,v,0),f(1,v,0),f(1,v,1)],.0055,ar,n=6)
    for z in (0,.33,.66,1): e=.011 if z in(0,1) else .006; q.tubo([f(0,0,z),f(1,0,z),f(1,1,z),f(0,1,z)],e,ar,True,n=6)
    for s in (0,1): q.tubo([f(s,1,0),(f(s,1,0)[0],D*.48,.09)],.013,ar,n=8); q.tubo([(f(s,1,0)[0],D*.46,.09),(f(s,0,0)[0],-D*.42,.09),f(s,0,0)],.013,ar,n=8); q.tubo([f(s,1,.9),(f(s,1,1)[0],D*.60,.74)],.012,ar,n=8)
    q.tubo([(-W*.52,D*.60,.74),(W*.52,D*.60,.74)],.021,M(VER,.4,.4),n=12)
    for sx in (-1,1):
        for yy in (-D*.42,D*.46): q.cil(.045,.03,(sx*.15-.015,yy,.047),M('#2b2733',.6,.2),(0,pi/2,0),.01,18); q.caixa((.05,.05,.04),(sx*.15,yy,.095),M(FERRO,.5,.3),.01)
    caixote(q,-.02,.12,B+.02,.30,.24,'#cf9a5c',.26)
    rd=random.Random(3)
    for i in range(17): k=i//9; q.bola(.062,(rd.uniform(-.12,.12),rd.uniform(-.24,-.07),B+.075+k*.09+rd.uniform(0,.03)),M(('#d9352c','#e2482f','#8fbf3a')[i%5//2],.3,0,.08),(1,1,.92),n=14)
    for i in range(5): a=rd.uniform(-.11,.11); yy=rd.uniform(-.22,-.08); q.bola(.062,(a,yy,B+.27),M('#d9352c',.3,0,.08),(1,1,.92),n=14); q.tubo([(a,yy,B+.32),(a+.01,yy,B+.355)],.005,M('#6b4423',.7,0),n=5)
    poe(q,'dir','carro',x0,y0,0,r)
carrinho_(1.52,.98,-.62)
# ---- cone caído atrás e pilha de pneus à frente, à esquerda ----
q=P(); bo=M('#2f2a38',.78,.35,.12)
for k,(dx,dy) in enumerate(((0,0),(.02,.015))):
    R,w=.26,.085; z=w+k*.172; q.torno([(R*.56,-w*.75),(R*.70,-w),(R*.92,-w*.92),(R,-w*.55),(R,w*.55),(R*.92,w*.92),(R*.70,w),(R*.56,w*.75),(R*.54,0),(R*.56,-w*.75)],(-1.78+dx,-.42+dy,z),bo,n=40)
    for i in range(26): a=i/26*2*pi; q.caixa((.03,.022,w*1.1),(-1.78+dx+math.cos(a)*(R+.002),-.42+dy+math.sin(a)*(R+.002),z),M('#3d3749',.75,.4),.006,(0,0,a),seg=1)
q.caixa((.34,.19,.17),(-1.23-.02,-.72,.09),M(VER,.42,.5),.02); q.caixa((.35,.20,.05),(-1.25,-.72,.185),M('#e8543f',.42,.5),.016); q.tubo([(-1.35,-.72,.21),(-1.35,-.72,.262),(-1.15,-.72,.262),(-1.15,-.72,.21)],.011,ac,n=8); q.caixa((.05,.02,.05),(-1.25,-.822,.165),ac,.008)
poe(q,'esq')
# ---- a lâmpada: campânula esmaltada com travessas, grade, casquilho e corrente. Baloiça, por isso é uma peça à parte ----
LY,LZ0=1.18,1.385; q=P(); esm=M('#2f7f79',.35,.5,.08); dentro=M('#fff1cf',.6,0,0,brilho=1.15)
q.torno([(.405,0),(.42,.004),(.42,.020),(.405,.026),(.385,.034),(.33,.085),(.25,.140),(.16,.178),(.105,.195),(.10,.26),(.085,.275),(0,.275)],(0,LY,LZ0),esm,n=56)
q.torno([(.402,.006),(.38,.026),(.325,.076),(.245,.130),(.155,.168),(0,.18)][::-1],(0,LY,LZ0),dentro,n=56); q.torno([(.402,-.004),(.424,-.004),(.427,.012),(.424,.024),(.41,.028)],(0,LY,LZ0),M(AMA,.42,.5),n=56)
for i in range(8): a=i/8*2*pi; q.tubo([(math.cos(a)*.115,LY+math.sin(a)*.115,LZ0+.20),(math.cos(a)*.255,LY+math.sin(a)*.255,LZ0+.147),(math.cos(a)*.385,LY+math.sin(a)*.385,LZ0+.044)],.009,M('#256864',.4,.5),n=6)
q.cil(.062,.12,(0,LY,LZ0+.27),M(FERRO,.4,.5),n=20); [q.cil(.070,.014,(0,LY,LZ0+.285+k*.032),M(FERRO,.4,.5),n=20,b=.004) for k in range(3)]
q.bola(.082,(0,LY,LZ0+.035),M('#fff0c4',.3,0,0,brilho=9),(1,1,1.15),n=20)
for i in range(6): a=i/6*2*pi+.3; q.tubo([(math.cos(a)*r,LY+math.sin(a)*r,LZ0+z) for r,z in ((.13,.10),(.135,.02),(.11,-.055),(.05,-.095),(0,-.10))],.006,M(FERRO2,.4,.4),n=6)
q.torno([(.132,.018),(.140,.018),(.140,.030),(.132,.030),(.132,.018)],(0,LY,LZ0),M(FERRO2,.4,.4),n=28)
for k in range(24): z=LZ0+.415+k*.052; q.tubo([(( .018*math.cos(t) if k%2 else 0),LY+(0 if k%2 else .018*math.cos(t)),z+.032*math.sin(t)) for t in [i/8*2*pi for i in range(8)]],.0065,M(FERRO,.35,.4),True,n=5)
q.tubo([(0.03,LY,LZ0+.39),(.05,LY,LZ0+.6),(.035,LY,LZ0+.9),(.045,LY,LZ0+1.7)],.007,M('#241c30',.7,0),n=6)
poe(q,'lampada')

# ================= LUZ =================
def luz(tipo,p,e,cor,alvo=None,**k):
    d=bpy.data.lights.new('l',tipo); d.energy=e; d.color=hexa(cor)[:3]; [setattr(d,a,b) for a,b in k.items()]; o=bpy.data.objects.new('l',d); o.location=p; S.collection.objects.link(o)
    if alvo: o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return o
QUENTE='#ffcf8a'
dia=[luz('SPOT',(0,.15,3.3),860,QUENTE,(0,.10,0),spot_size=1.42,spot_blend=.95,shadow_soft_size=.16), luz('POINT',(0,LY,LZ0-.13),34,QUENTE,shadow_soft_size=.12), luz('AREA',(BX,2.25,1.02),2.6,'#ffd9a0',(BX,2.75,.5),shape='RECTANGLE',size=1.6,size_y=.1), luz('SPOT',(LX,1.5,2.5),80,'#ffd79a',(LX,3,1.14),spot_size=.95,spot_blend=.9,shadow_soft_size=.1), luz('SPOT',(EX-.1,1.2,2.6),40,'#ffd0a0',(EX,2.8,.8),spot_size=1.0,spot_blend=1,shadow_soft_size=.2)]
frio=[luz('AREA',(-4.2,-1.5,3.6),60,'#a3b4ea',(-2.2,2.4,.4),shape='DISK',size=2.6), luz('AREA',(4.6,-1.2,3.4),52,'#a9b0ea',(2.6,2.6,.5),shape='DISK',size=2.6), luz('AREA',(0,-6,3.6),85,'#c3c9ec',(0,1.5,.3),shape='DISK',size=5)]
lua=[luz('AREA',(GX-.9,7.2,4.4),900,'#8fb0ff',(GX+.35,.6,0),shape='DISK',size=.5)]
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; BG=next(n for n in W.node_tree.nodes if n.type=='BACKGROUND')
# ================= CÂMARA E IMAGENS =================
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; co.location=CAM; co.rotation_euler=(Vector(ALVO)-Vector(CAM)).to_track_quat('-Z','Y').to_euler(); c.sensor_width=36; c.lens=18/TX; c.clip_end=50
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=AM; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=2; S.cycles.sample_clamp_indirect=3; S.cycles.use_adaptive_sampling=True
S.render.resolution_x=int(2400*ESC); S.render.resolution_y=int(2400*ESC*TY/TX); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.render.image_settings.file_format='PNG'; S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
bpy.context.view_layer.update()
FUNDO=[o for g in ('fundo','portao','pas') for o in CENA[g]]; OBJ=[o for g in ('base','esq','dir','lampada') for o in CENA[g]]
for t in [t for t in SO if t in 'abAB']:
    noite=t in 'AB'; [setattr(l,'hide_render',noite) for l in dia]; [setattr(l,'hide_render',not noite) for l in lua]; 
    for l in frio: l.data.energy=l.data.get('e0',l.data.energy) if 'e0' in l.data else l.data.energy; l.data['e0']=l.data['e0'] if 'e0' in l.data else l.data.energy; l.data.energy=l.data['e0']*(.42 if noite else 1)
    BG.inputs[0].default_value=hexa('#8790bd' if not noite else '#4a62c8'); BG.inputs[1].default_value=.34 if not noite else .16
    for o in CENA['portao']: o.hide_render=noite
    for o in CENA['fora']: o.hide_render=not noite
    for m,e in ((MM.get(('#fff1cf',.6,0,0,0,2.2,1.15)),1.15),(MM.get(('#fff0c4',.3,0,0,0,2.2,9)),9)): next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=0 if noite else e
    for o in FUNDO+CENA['fora']: o.visible_camera=t in 'aA'
    for o in OBJ: o.visible_camera=t in 'bB'
    S.render.filepath=f'{SAI}/{t}{"n" if noite else "d"}.png'; bpy.ops.render.render(write_still=True); print('feito',t,flush=True)
# ================= FORMAS PARA O JOGO =================
if 'g' in SO or SO=='abAB':
    # só vai para o jogo o que se vê da câmara (e à volta dela, por causa do balanço); depois aligeira-se
    from mathutils.bvhtree import BVHTree
    dg=bpy.context.evaluated_depsgraph_get(); G={}
    for g,L in CENA.items():
        V,T=[],[]
        for o in L:
            e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); W_=o.matrix_world; b=len(V); V+=[W_@v.co for v in me.vertices]; T+=[tuple(b+i for i in t.vertices) for t in me.loop_triangles]; e.to_mesh_clear()
        G[g]=(V,T)
    OLHOS=[Vector(p) for p in ((0,-6.33,2.15),(-.55,-6.3,2.15),(.55,-6.3,2.15),(0,-5,1.85),(0,-6.4,2.5))]; ALIVIA={'fundo':.42,'portao':.5,'fora':1,'pas':1,'base':1,'esq':.7,'dir':.75,'lampada':.6}; R={}
    def arv(gs):
        V,T=[],[]
        for g in gs: b=len(V); V+=G[g][0]; T+=[tuple(b+i for i in t) for t in G[g][1]]
        return BVHTree.FromPolygons(V,T)
    AR={'n':arv(['fundo','base','esq','dir','portao']),'a':arv(['fundo','base','esq','dir'])}
    G['portao']=([Vector((GX+a*GL,YP-.015,z)) for a,z in ((-1,0),(1,0),(1,GH),(-1,GH))],[(0,1,2),(0,2,3)])  # a imagem já traz o relevo: chega uma folha lisa
    for g,(V,T) in G.items():
        A=AR['a' if g in ('fora','pas','lampada') else 'n']; F=[]
        for t in T:
            a,b,c=(V[i] for i in t); n=(b-a).cross(c-a)
            if n.length<1e-10: continue
            n.normalize(); vis=False
            for w in ((1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8)):
                p=a*w[0]+b*w[1]+c*w[2]
                for o in OLHOS:
                    d=o-p
                    if n.dot(d)<=0 and g not in ('pas','lampada'): continue
                    if g in ('pas','lampada','base'): vis=n.dot(d)>0 or g=='pas'
                    else: vis=A.ray_cast(p+n*.002+d.normalized()*.002,d.normalized())[0] is None
                    if vis: break
                if vis: break
            if vis: F.append(t)
        me=bpy.data.meshes.new(g); us=sorted({i for t in F for i in t}); mp={i:k for k,i in enumerate(us)}; me.from_pydata([V[i] for i in us],[],[tuple(mp[i] for i in t) for t in F]); o=bpy.data.objects.new(g,me); S.collection.objects.link(o)
        b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=.0006); b.to_mesh(me); b.free()
        if ALIVIA[g]<1: q=o.modifiers.new('d','DECIMATE'); q.ratio=ALIVIA[g]
        me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); R[g]={'v':[tuple(v.co) for v in me.vertices],'t':[tuple(t.vertices) for t in me.loop_triangles]}; print(g,len(T),'->',len(R[g]['t']),flush=True)
    R['_']={'cam':CAM,'alvo':ALVO,'tx':TX,'ty':TY,'pas':[VX,YP-.065,VZ],'lampada':[0,LY,LZ0+1.8],'luz':[0,LY,LZ0],'bolbo':[LAMP[4][0],YP-.055,LAMP[4][1]-.018],'portao':GH}; json.dump(R,open(SAI+'/formas.json','w'))
