import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import json,math
D=RAIZ+'mapas/supermercado/plantas/'; IND={q['id']:q for q in json.load(open(RAIZ+'mapas/editor/pagina/pecas/indice.json'))}
def le(n): 
    m=json.load(open(D+n+'.json')); m['pecas']=[p for p in m['pecas'] if IND[p['p']]['classe']!='boneco']; m['chaos']=[c for c in m['chaos'] if not any(abs(a)>35 for q in c['pts'] for a in q)]; return m
def forma(p):
    v=IND[p['p']]['v'][p.get('v',0)]; c=v['cx']; h=v.get('hu') or [[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]; a=p.get('r',0); e=p.get('e',1)
    return [(p['x']+e*(u*math.cos(a)-w*math.sin(a)),p['y']+e*(u*math.sin(a)+w*math.cos(a))) for u,w in h]
