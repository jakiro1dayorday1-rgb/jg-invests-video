G='file:///home/claude/jg-invests-video/minimal3d/gal/'
STAR='file:///tmp/claude-0/-home-claude/b3886812-785e-5e61-ba29-204533055b97/scratchpad/look/public/star_white.png'
F="font-family:'Inter Tight',system-ui,sans-serif"
def frame(inner,bg='#0b0b0b'): return f'<div style="width:1080px;height:1920px;position:relative;overflow:hidden;background:{bg};{F}">{inner}</div>'
glow='<div style="position:absolute;left:-200px;right:-200px;top:-500px;height:1300px;background:radial-gradient(ellipse at center,rgba(255,255,255,.10),rgba(255,255,255,0) 60%)"></div>'
def H(txt,c='#fff',top=760,size=132): return f'<h1 style="position:absolute;left:80px;right:80px;top:{top}px;margin:0;text-align:center;font-size:{size}px;line-height:1.04;font-weight:600;letter-spacing:-4px;color:{c}">{txt}</h1>'
def tag(t,y,c='#8d8d88'): return f'<p style="position:absolute;left:0;right:0;top:{y}px;margin:0;text-align:center;font-size:32px;letter-spacing:8px;font-weight:600;color:{c}">{t}</p>'
def star(cx,y,w,inv=False,op=1): return f'<img src="{STAR}" style="position:absolute;left:{cx-w/2}px;top:{y}px;width:{w}px;opacity:{op};{"filter:invert(1);" if inv else ""}">'
Q='What is a<br>covered call?'
def corners(c='#5a5a56',m=120,l=70,t=4):
    s=''
    for x,y,bx,by in [(m,m+120,'left','top'),(1080-m-l,m+120,'right','top'),(m,1920-m-120-l,'left','bottom'),(1080-m-l,1920-m-120-l,'right','bottom')]:
        s+=f'<div style="position:absolute;left:{x}px;top:{y}px;width:{l}px;height:{l}px;border-{bx}:{t}px solid {c};border-{by}:{t}px solid {c}"></div>'
    return s
brush='<svg width="0" height="0" style="position:absolute"><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></svg>'
V={}
V['S1']=('Frame marks','Centered question, star above, four thin corner marks. The simplest.',frame(glow+corners()+tag('OPTIONS 101',420)+star(540,600,96)+H(Q)+tag('JG.INVESTS',1440,'#5a5a56')))
V['S2']=('Card peek','Same center; the 3D contract card peeks in from the bottom edge.',frame(f'<img src="{G}CardScene_clean.png" style="position:absolute;left:0;top:760px;width:1080px;height:1920px;object-fit:cover;opacity:.85">'+'<div style="position:absolute;left:0;right:0;top:700px;height:700px;background:linear-gradient(to bottom,#0b0b0b 45%,rgba(11,11,11,0))"></div>'+glow+tag('OPTIONS 101',380)+star(540,520,90)+H(Q,top=660)))
V['S3']=('Paper','Light paper, black type, black ink star as a seal under the question.',frame(corners('#c9c9c3')+tag('OPTIONS 101',420,'#7a7a75')+H(Q,'#111')+star(540,1150,110,True)+tag('JG.INVESTS',1440,'#9a9a95'),'#f2f2ee'))
V['S4']=('Brush underline','Centered question with a thick brush-ink stroke under the key words.',frame(brush+glow+tag('OPTIONS 101',420)+H(Q)+'<div style="position:absolute;left:250px;top:1035px;width:600px;height:22px;background:#f2f2ee;border-radius:11px;filter:url(#ink);opacity:.95"></div>'+star(540,1240,80)))
V['S5']=('Progress line','Centered question; a thin 30-notch line near the bottom with the star on today\'s lesson.',frame(glow+tag('OPTIONS 101',420)+H(Q)+'<div style="position:absolute;left:140px;right:140px;top:1480px;display:flex;gap:8px">'+''.join(f'<div style="flex:1;height:{26 if i==13 else 16}px;align-self:center;border-radius:3px;background:{"#f2f2ee" if i<14 else "#333331"}"></div>' for i in range(30))+'</div>'+star(140+(800/30)*13.5,1395,64)))
for k,(n,d,h) in V.items():
    open(f'{k}.html','w').write('<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600;700&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>'+h+'</body></html>')
import json; json.dump({k:[v[0],v[1]] for k,v in V.items()},open('simple.json','w'))
