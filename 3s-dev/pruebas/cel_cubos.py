"""Juego en pantalla: agarrar, lanzar, paredes, girar el teléfono."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"cel_cubos_{VW}"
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
    # events are sent inside animation frames, as a real finger does; el gesto dura ms milisegundos, no un número de cuadros
    async def swipe(i,vx,vy,ms=120,hold=0):
      x,y=await J(SCR,i)
      return await J("""([x,y,vx,vy,ms,hold])=>new Promise(ok=>{const c=document.getElementById('c'),ev=(k,X,Y)=>c.dispatchEvent(new PointerEvent(k,{pointerId:1,clientX:X,clientY:Y,bubbles:true,pointerType:'touch'}));c.setPointerCapture=()=>{};
        ev('pointerdown',x,y);const got=!!dbg().finger.held;let t0=0;requestAnimationFrame(function f(t){t0||=t;const s=(t-t0)/1000;const X=x+vx*s,Y=y+vy*s;ev('pointermove',Math.max(5,Math.min(innerWidth-5,X)),Math.max(5,Y));if(s*1000>=ms){if(hold)setTimeout(()=>{ev('pointerup',X,Y);ok(got)},hold);else requestAnimationFrame(()=>{ev('pointerup',X,Y);ok(got)})}else requestAnimationFrame(f)})})""",[x,y,vx,vy,ms,hold])
    for intento in range(4):   # en una máquina ocupada el dedo simulado puede llegar con pausas; se intenta de nuevo
        got=await swipe(5,0,-700); await g.wait_for_timeout(120); v=await J("dbg().cubes[5].body.velocity.toArray()"); await g.screenshot(path=foto('m3.png')); await g.wait_for_timeout(2500); q=await J(P); bx=await J("dbg().box3")
        if q[5][2]<home[5][2]-.2: break
        await J("dbg().tidy()"); await g.wait_for_timeout(500)
    ok('tocar agarra el cubo',got); ok('deslizar hacia arriba lo lanza al fondo', q[5][2]<home[5][2]-.2,f'v={[round(a,2) for a in v]} z={q[5][2]:.2f} pared={bx["zb"]:.2f}')
    await J("dbg().tidy()"); await g.wait_for_timeout(400)
    await swipe(5,120,0,250,900); await g.wait_for_timeout(2500); q=await J(P); ok('mover despacio y soltar no lo lanza',abs(q[5][2]-home[5][2])<.25,[round(a,2) for a in q[5]])
    await J("dbg().tidy()"); await g.wait_for_timeout(400)
    if VW==412:   # lo mismo con el dedo
      cae=[]
      for n in range(4):
        x,y=await J(SCR,0); await J("""([x,y])=>new Promise(ok=>{const c=document.getElementById('c'),ev=(k,X)=>c.dispatchEvent(new PointerEvent(k,{pointerId:1,clientX:X,clientY:y,bubbles:true,pointerType:'touch'}));c.setPointerCapture=()=>{};ev('pointerdown',x);setTimeout(()=>{let t0=0;requestAnimationFrame(function f(t){t0||=t;const k=Math.min(1,(t-t0)/1000);ev('pointermove',x-innerWidth*.22*k);if(k<1)requestAnimationFrame(f);else setTimeout(()=>{window.y3=dbg().cubes[3].body.position.y;ev('pointerup',x-innerWidth*.22);ok()},1500)})},700)})""",[x,y])
        cae.append(round(await J("window.y3"),2)); await J("dbg().tidy()"); await g.wait_for_timeout(600)
      ok('sacar uno de abajo con el dedo siempre tira el de arriba',all(v<home[3][1]-.05 for v in cae),cae)
    # drag on background moves the view, not the cubes
    a=await J("dbg().goal.x"); await J("()=>{const c=document.getElementById('c');c.setPointerCapture=()=>{};const ev=(k,X,Y)=>c.dispatchEvent(new PointerEvent(k,{pointerId:3,clientX:X,clientY:Y,bubbles:true}));ev('pointerdown',innerWidth*.5,innerHeight*.12);ev('pointermove',innerWidth*.8,innerHeight*.12);ev('pointerup',innerWidth*.8,innerHeight*.12)}"); await g.wait_for_timeout(900); ok('arrastrar el fondo mueve la vista',abs(await J("dbg().goal.x")-a)>2 and not await J("!!dbg().finger.held")); await g.screenshot(path=foto('m4.png'))
    ok('desde un lado también se puede tocar',await swipe(4,0,-10,3,200)); await J("dbg().goal.x=0;dbg().tidy()"); await g.wait_for_timeout(900)
    bad=await J("""()=>{const{cubes,world,box3:B,H,K}=dbg(),bad=[];const h=H/K();let n=0;for(let a=0;a<48;a++)for(const e of[-.9,-.4,0,.5,1.1])for(const v of[2,7]){const b=cubes[0].body;b.type=1;b.wakeUp();b.position.set(0,B.y0+h*.6,B.z0-.3);b.angularVelocity.set(9,5,3);const t=a/48*6.283;b.velocity.set(v*Math.cos(e)*Math.sin(t),v*Math.sin(e),-v*Math.cos(e)*Math.cos(t));for(let i=0;i<220;i++)world.step(1/90);n++;const p=b.position;if(((Math.abs(p.x)>B.x||p.z>B.z0||p.y<B.y0-.02||p.y>B.y0+h)&&p.z>B.zb)||![p.x,p.y,p.z].every(isFinite))bad.push([a,e,v])}return[n,bad.length]}""")
    ok('tiros sin atravesar paredes',bad[1]==0,bad); await J("dbg().tidy()")
    await J("()=>{const{cubes,box3:B}=dbg(),b=cubes[0].body;b.type=1;b.wakeUp();b.position.set(0,B.y0+.8,B.zb+.2);b.velocity.set(0,1,-5)}"); await g.wait_for_timeout(400); f=(await J(P))[0]; await g.wait_for_timeout(9000); q=(await J(P))[0]; ok('sale por el arco y vuelve',f[2]<bx['zb'] and d(q,home[0])<.4)
    # rotate the phone
    await g.set_viewport_size({'width':VH,'height':VW}); await g.wait_for_timeout(1500); await g.screenshot(path=foto('m5.png')); ok('girar el teléfono',await swipe(5,0,-10,3,200)); await g.set_viewport_size({'width':VW,'height':VH}); await g.wait_for_timeout(1200)
    q=await J("[dbg().world.bodies.length]"); 
    for i in range(6): await g.set_viewport_size({'width':VW-(i%2)*20,'height':VH}); await g.wait_for_timeout(350)
    ok('cambios de tamaño sin acumular',q==await J("[dbg().world.bodies.length]"),q)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
