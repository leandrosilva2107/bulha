import os;RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))+'/'
import re
J=RAIZ+'jogo/'; D=J+'animacoes/donny/'
r=lambda p:open(p,encoding='utf8').read()
fig=r(J+'figura.js')
a="if (b.kind === 'arvore') return animaArvore(b, q, dt);"
assert fig.count(a)==1
fig=fig.replace(a,"if (b.kind === 'arvore') { if (window.ORIGINAL) return animaArvore(b, q, dt); b.giro.position.set(0, 0, 0); b.tr.position.set(0, 0, 0); b.tr.rotation.set(0, 0, 0); b.tr.scale.set(1, 1, 1); animaDonny(b, q.donny, q.t, dt, passada(b, q, Math.min(dt, 1), [[b.O.peD, -30, 1, 0], [b.O.peE, 22, 1, .5], [b.O.peT, -3, -20, .25, 2]]).pes); return levou(b, q); }")
luz=re.search(r"const luzes = .*?\n\};\n",r(J+'cena.js'),re.S).group(0)
s=lambda c,n:f'<script>\n/* ===== {n} ===== */\n{c}\n</script>\n'
for c in (fig,): assert '</script' not in c
html='''<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Donny no lobby</title>
<style>html,body{margin:0;height:100%;background:#1c8377;overflow:hidden}canvas{display:block;width:100%;height:100%;touch-action:none}button{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);white-space:nowrap;min-height:48px;padding:0 22px;border:0;border-radius:12px;background:#fff;color:#2b1233;font:700 17px system-ui,sans-serif}</style></head><body><canvas id="c"></canvas><button id="outra">Ver a entrada outra vez</button>
'''+s(r(J+'three.min.js'),'three.js')+s(r(D+'donny-lobby.js'),'ANIMAÇÃO DO DONNY: é esta a parte a mudar (igual a donny-lobby.js)')+s(r(J+'draw.js'),'cores')+s(r(J+'modelos.js'),'modelos e cenário')+s('const ESC_OBRAS = null, ESC_LOBO = null, ESC_LOBIS = null, ESC_SOMBRA = null;\n'+r(J+'arvore.js'),'modelo 3D do Donny')+s(fig,'motor das personagens')+s(luz+r(J+'animacoes/ferramentas/palco.js'),'palco')+'</body></html>'
open(D+'donny-lobby.html','w',encoding='utf8').write(html); print(len(html))
