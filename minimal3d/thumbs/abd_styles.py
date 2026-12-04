import sys
mode=sys.argv[1]  # local | dc
L='/tmp/claude-0/-home-claude/b3886812-785e-5e61-ba29-204533055b97/scratchpad/look'
if mode=='local':
    IMG=lambda n: f'file:///home/claude/jg-invests-video/minimal3d/gal/{n}_clean.png'; STAR=f'file://{L}/public/star_white.png'
else:
    B={'Chapter':'ba6834cd940e6e65e470aabd9dd286eb','CardScene':'3d5d55c0f208c00efdba55491434f42b','StackScene':'f9f4073d393b8d1dd2cd5a712749515b','Flip':'7fd80821a3ba2d99bfdb66ce80cf1ad7','LightChart':'a77cd0b3bdcc987d190a1f794681e738'}
    IMG=lambda n: f'/_blob/{B[n]}'; STAR='/_blob/37f76d0791a9bc516ee7ddf7d0fb682f'
F="font-family:'Inter Tight',system-ui,sans-serif"
def frame(inner,bg='#0b0b0b'):
    return f'<div style="width:1080px;height:1920px;position:relative;overflow:hidden;background:{bg};{F}">{inner}</div>'
def bgimg(n,extra=''):
    return f'<img src="{IMG(n)}" style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;{extra}">'
def star(x,y,w,extra=''):
    return f'<img src="{STAR}" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;{extra}">'
grad_bot='<div style="position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(to bottom,rgba(11,11,11,0),rgba(11,11,11,.96) 45%)"></div>'
grad_top='<div style="position:absolute;left:0;right:0;top:0;height:520px;background:linear-gradient(to top,rgba(11,11,11,0),rgba(11,11,11,.85))"></div>'
tag=lambda t,y,c='#9a9a95',x=None: (f'<p style="position:absolute;left:{x}px;top:{y}px;margin:0;font-size:34px;letter-spacing:7px;font-weight:600;color:{c}">{t}</p>' if x is not None else f'<p style="position:absolute;left:0;right:0;top:{y}px;margin:0;text-align:center;font-size:34px;letter-spacing:7px;font-weight:600;color:{c}">{t}</p>')
ink='<svg width="0" height="0" style="position:absolute"><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></svg>'
T={}
# A Cover
T['A']=('Cover','Full-bleed 3D render, editorial headline bottom-left, star + handle as a signature.',frame(
 bgimg('CardScene','top:-260px')+grad_top+grad_bot+tag('LESSON 3 / 30',300,x=96)+
 '<h1 style="position:absolute;left:96px;right:96px;top:1150px;margin:0;font-size:132px;line-height:1.02;font-weight:600;letter-spacing:-4px;color:#fff">What a call<br>really costs</h1>'+
 star(96,1510,74)+'<p style="position:absolute;left:192px;top:1527px;margin:0;font-size:38px;font-weight:500;color:#cfcfca">jg.invests</p>'))
# B Number
T['B']=('Big number','Label over one huge light number; the star is the number\'s full stop.',frame(
 bgimg('Flip','opacity:.22')+grad_top+tag('LESSON 3 / 30',300)+
 '<p style="position:absolute;left:0;right:0;top:640px;margin:0;text-align:center;font-size:40px;letter-spacing:9px;font-weight:600;color:#8d8d88">BREAK-EVEN</p>'+
 '<p style="position:absolute;left:0;right:0;top:700px;margin:0;text-align:center;font-size:330px;line-height:1;font-weight:300;letter-spacing:-12px;color:#fff">$107</p>'+
 star(776,935,64)+
 '<h1 style="position:absolute;left:0;right:0;top:1170px;margin:0;text-align:center;font-size:96px;line-height:1.08;font-weight:500;letter-spacing:-3px;color:#fff">Your real<br>break-even</h1>'+
 '<p style="position:absolute;left:0;right:0;top:1420px;margin:0;text-align:center;font-size:28px;letter-spacing:5px;font-weight:600;color:#6d6d68">MADE-UP EXAMPLE</p>'))
# C Paper
T['C']=('Paper','Light paper cover with the payoff chart; black ink star stamped like a seal.',frame(
 bgimg('LightChart','object-position:center 70%')+
 '<div style="position:absolute;left:0;right:0;top:0;height:640px;background:linear-gradient(to bottom,#f2f2ee 70%,rgba(242,242,238,0))"></div>'+
 tag('LESSON 3 / 30',300,'#6d6d68',x=96)+
 '<h1 style="position:absolute;left:96px;right:96px;top:370px;margin:0;font-size:124px;line-height:1.02;font-weight:600;letter-spacing:-4px;color:#111">How a call<br>pays off</h1>'+
 star(890,286,96,'filter:invert(1)')+
 '<div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(to top,#f2f2ee 55%,rgba(242,242,238,0))"></div>'+
 '<p style="position:absolute;left:96px;top:1560px;margin:0;font-size:38px;font-weight:500;color:#111">jg.invests</p>','#f2f2ee'))
# D Stamp
T['D']=('Ink stamp','One verdict as a flat distressed ink stamp over the 3D scene; star inside the stamp.',frame(
 ink+bgimg('StackScene')+grad_top+
 '<h1 style="position:absolute;left:0;right:0;top:330px;margin:0;text-align:center;font-size:104px;line-height:1.05;font-weight:600;letter-spacing:-3px;color:#fff">The most you<br>can lose</h1>'+
 '<div style="position:absolute;left:190px;top:1180px;width:700px;height:300px;border:12px solid #e5484d;border-radius:28px;filter:url(#ink);display:flex;flex-direction:column;align-items:center;justify-content:center">'
 '<p style="margin:0;font-size:56px;letter-spacing:12px;font-weight:700;color:#e5484d">MAX LOSS</p>'
 '<p style="margin:6px 0 0;font-size:120px;line-height:1;font-weight:700;letter-spacing:-3px;color:#e5484d">−$200</p></div>'+
 star(505,1530,70)+tag('LESSON 3 / 30',1620)))
# E Progress
T['E']=('Progress strip','Series-first cover: the 30-notch strip with the star marking where you are.',frame(
 bgimg('Cubes','top:-380px')+grad_bot+
 '<h1 style="position:absolute;left:96px;right:96px;top:1180px;margin:0;font-size:120px;line-height:1.02;font-weight:600;letter-spacing:-4px;color:#fff">1 contract =<br>100 shares</h1>'+
 '<div style="position:absolute;left:96px;right:96px;top:1500px;display:flex;gap:9px">'+''.join(f'<div style="flex:1;height:{34 if i==2 else 22}px;align-self:center;border-radius:4px;background:{"#f2f2ee" if i<3 else "#3a3a38"}"></div>' for i in range(30))+'</div>'+
 star(96+ (888/30)*2.5-34,1420,68)+
 tag('LESSON 3 / 30',1580,'#9a9a95',x=96)))
import json
json.dump({k:v for k,v in T.items()},open(f'thumbs_{mode}.json','w'))
if mode=='local':
    for k,(n,d,h) in T.items():
        open(f'{k}.html','w').write('<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600;700&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>'+h+'</body></html>')
