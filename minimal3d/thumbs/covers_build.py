G='file:///home/claude/jg-invests-video/minimal3d/gal/'
STAR='file:///tmp/claude-0/-home-claude/b3886812-785e-5e61-ba29-204533055b97/scratchpad/look/public/star_white.png'
F="font-family:'Inter Tight',system-ui,sans-serif"
head='<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600;700&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>'
glow='<div style="position:absolute;left:-200px;right:-200px;top:-500px;height:1300px;background:radial-gradient(ellipse at center,rgba(255,255,255,.10),rgba(255,255,255,0) 60%)"></div>'
ink='<svg width="0" height="0" style="position:absolute"><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></svg>'
def frame(inner,js=''): return head+f'<div id="f" style="width:1080px;height:1920px;position:relative;overflow:hidden;background:#0b0b0b;{F}">{inner}</div><script>document.fonts.ready.then(()=>{{{js};document.body.dataset.ok=1}})</script></body></html>'
def tagc(t,y,c='#8d8d88'): return f'<p style="position:absolute;left:0;right:0;top:{y}px;margin:0;text-align:center;font-size:32px;letter-spacing:8px;font-weight:600;color:{c}">{t}</p>'
def S4(tag,html):
    return frame(ink+glow+tagc(tag,420)+f'<h1 style="position:absolute;left:60px;right:60px;top:760px;margin:0;text-align:center;font-size:132px;line-height:1.04;font-weight:600;letter-spacing:-4px;color:#fff">{html}</h1>'
      +'<div id="u" style="position:absolute;height:22px;background:#f2f2ee;border-radius:11px;filter:url(#ink)"></div>'+f'<img src="{STAR}" style="position:absolute;left:500px;top:1240px;width:80px">',
      "const r=document.getElementById('k').getBoundingClientRect();const u=document.getElementById('u');u.style.left=(r.left-6)+'px';u.style.width=(r.width+12)+'px';u.style.top=(r.bottom+4)+'px'")
def A(tag,plate,off,html):
    return frame(f'<img src="{G}{plate}_clean.png" style="position:absolute;left:0;top:{off}px;width:1080px;height:1920px;object-fit:cover">'
      +'<div style="position:absolute;left:0;right:0;top:0;height:520px;background:linear-gradient(to top,rgba(11,11,11,0),rgba(11,11,11,.85))"></div><div style="position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(to bottom,rgba(11,11,11,0),rgba(11,11,11,.96) 45%)"></div>'
      +f'<p style="position:absolute;left:96px;top:300px;margin:0;font-size:34px;letter-spacing:7px;font-weight:600;color:#9a9a95">{tag}</p>'
      +f'<h1 style="position:absolute;left:96px;right:96px;top:1150px;margin:0;font-size:132px;line-height:1.02;font-weight:600;letter-spacing:-4px;color:#fff">{html}</h1>'
      +f'<img src="{STAR}" style="position:absolute;left:96px;top:1510px;width:74px"><p style="position:absolute;left:192px;top:1527px;margin:0;font-size:38px;font-weight:500;color:#cfcfca">jg.invests</p>')
def B(tag,label,num,html,sub):
    return frame(glow+tagc(tag,300)+tagc(label,640,'#8d8d88').replace('font-size:32px','font-size:40px')
      +f'<p style="position:absolute;left:0;right:0;top:700px;margin:0;text-align:center;font-size:330px;line-height:1;font-weight:300;letter-spacing:-12px;color:#fff"><span id="n">{num}</span></p>'
      +f'<img id="s" src="{STAR}" style="position:absolute;top:935px;width:64px">'
      +f'<h1 style="position:absolute;left:60px;right:60px;top:1170px;margin:0;text-align:center;font-size:96px;line-height:1.08;font-weight:500;letter-spacing:-3px;color:#fff">{html}</h1>'
      +tagc(sub,1420,'#6d6d68').replace('font-size:32px;letter-spacing:8px','font-size:24px;letter-spacing:4px'),
      "const r=document.getElementById('n').getBoundingClientRect();document.getElementById('s').style.left=(r.right+4)+'px'")
C={
 '12.01_lesson-1':S4('LESSON 1 / 30','What is an<br><span id="k">option</span>, really?'),
 '12.03_lesson-2':S4('LESSON 2 / 30','<span id="k">Calls</span> or puts?'),
 '12.08_lesson-3':A('LESSON 3 / 30','CardScene',-260,'Every option<br>has 3 numbers'),
 '12.02_trade-recap-aapl':B('TRADE RECAP','PREMIUM COLLECTED','$70','I sold an<br>Apple put','MY OWN TRADE · DEC 1 · NOT A RECOMMENDATION'),
 '12.04_trade-recap-nbis':B('TRADE RECAP','PREMIUM COLLECTED','$112','Paid to maybe<br>sell at $170','MY OWN TRADE · DEC 3 · NOT A RECOMMENDATION'),
}
for k,h in C.items(): open(k+'.html','w').write(h)
print(' '.join(C))
