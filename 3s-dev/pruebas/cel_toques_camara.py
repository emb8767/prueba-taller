"""Juego en celular con toques reales y con la cámara encendida."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"cel_toques_camara_{VW}"
    html=leer('3s/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({cubes,world,C,finger,goal,box3,TB,K:()=>K,W,H,tidy});",1)
    await g.route('**/3s/',lambda r:r.fulfill(body=html,content_type='text/html'))
    await g.goto(f'http://localhost:{PORT}/3s/'); await g.wait_for_timeout(3500); await g.screenshot(path=foto('m1.png'))
    J=g.evaluate; res=[]
    def ok(n,c,x=''): res.append(bool(c)); print('OK ' if c else 'FALLA',n,x)
    P="()=>dbg().cubes.map(c=>c.m.position.toArray())"
    d=lambda a,b:sum((x-y)**2 for x,y in zip(a,b))**.5
    print('boton vr oculto',await J("document.getElementById('vr').hidden"))
    await g.click('#touch'); await g.wait_for_timeout(1500); await g.screenshot(path=foto('m2.png'))
    SCR="(i)=>{const D=dbg(),p=D.cubes[i].m.position.clone().multiplyScalar(D.K()),c=D.C.position,t=c.z/(c.z-p.z);return[(c.x+(p.x-c.x)*t)/D.W*innerWidth+innerWidth/2,innerHeight/2-(c.y+(p.y-c.y)*t)/D.H*innerHeight]}"
    home=await J(P)
    await J("()=>{const{world:w,cubes}=dbg();for(let i=0;i<900;i++){cubes.forEach(c=>c.body.wakeUp());w.step(1/90)}}"); await g.wait_for_timeout(300); q=await J(P); ok('pila estable',max(d(a,b) for a,b in zip(q,home))<.03,round(max(d(a,b) for a,b in zip(q,home)),3)); await J("dbg().tidy()"); await g.wait_for_timeout(300)
    cdp=await c.new_cdp_session(g)
    import time
    async def flick(i,dy,steps=6,ms=16,pause=0):
      x,y=await J(SCR,i); t0=time.time()
      T=lambda k,X,Y,ts:cdp.send('Input.dispatchTouchEvent',{'type':k,'timestamp':ts,'touchPoints':[] if k=='touchEnd' else [{'x':X,'y':Y}]})
      await T('touchStart',x,y,t0); held=await J("!!dbg().finger.held")
      for n in range(1,steps+1): await T('touchMove',x,y+dy*n/steps,t0+n*ms/1000)
      await T('touchEnd',0,0,t0+steps*ms/1000+(pause or 8)/1000); await g.wait_for_timeout(60); return held
    h=await flick(5,-260); await g.wait_for_timeout(2500); q=await J(P); ok('toque real: agarra y suelta',h and not await J("!!dbg().finger.held")); ok('toque real: el cubo salió de la pila',d(q[5],home[5])>.15,[round(a,2) for a in q[5]])
    out=[]
    for dy,ms in((-60,8),(-150,16),(-260,16),(-330,8),(-400,4)):
      await J("dbg().tidy()"); await g.wait_for_timeout(500); await flick(5,dy,6,ms); a=await J("dbg().cubes[5].body.velocity.toArray().map(v=>+v.toFixed(1))"); zmin=0
      for n in range(8): await g.wait_for_timeout(150); zmin=min(zmin,(await J(P))[5][2])
      out.append((dy,ms,a,round(zmin,2)))
    await J("dbg().tidy()"); await g.wait_for_timeout(500); await flick(5,-120,6,60,400); a=await J("dbg().cubes[5].body.velocity.toArray()"); ok('mover, detenerse y soltar no lanza',abs(a[2])<.1,[round(v,2) for v in a])
    print('fuerzas',out,'pared',await J("dbg().box3.zb"))
    await g.click('#tidy') if await J("!document.getElementById('bar').classList.contains('off')") else await J("dbg().tidy()"); await g.wait_for_timeout(1000); q=await J(P); ok('ordenar devuelve la pila',max(d(a,b) for a,b in zip(q,home))<.03)
    await g.wait_for_timeout(5000); await g.screenshot(path=foto('m6.png'))
    await J("document.getElementById('stop').click()"); await g.click('#cam'); 
    for n in range(14):
      await g.wait_for_timeout(1500)
      if not await J("document.getElementById('enter').disabled"): break
    await g.click('#enter'); await g.wait_for_timeout(2500); print(await J("document.getElementById('stat').textContent"))
    h=await flick(5,-260); await g.screenshot(path=foto('m7.png')); await g.wait_for_timeout(2500); q=await J(P); ok('con la cámara activa: agarra y lanza',h and d(q[5],home[5])>.15,[round(a,2) for a in q[5]])
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
