"""Juego en Quest simulado: agarrar con control y con la mano, paredes, memoria."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"quest_cubos_{VW}"
    html=leer('3s/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({cubes,hands,world,R});",1).replace("function drop(h){const c=h.held;if(!c)return;","function drop(h){const c=h.held;if(!c)return;console.log('DROP',JSON.stringify(h.path.map(p=>[p.t.toFixed(3),p.p.y.toFixed(2),p.p.z.toFixed(2)])));setTimeout(()=>console.log('VEL',c.body.velocity.toString(),c.body.type,c.body.position.toString()),0);")
    await g.route('**/3s/',lambda r:r.fulfill(body=html,content_type='text/html'))
    await g.goto(f'http://localhost:{PORT}/3s/'); await g.wait_for_timeout(1500); await g.click('#vr'); await g.wait_for_timeout(4000)
    J=g.evaluate; res=[]
    def ok(n,c,x=''): res.append(c); print('OK ' if c else 'FALLA',n,x)
    P="()=>dbg().cubes.map(c=>c.m.position.toArray())"; HELD="dbg().hands.map(h=>h.held?dbg().cubes.indexOf(h.held):null)"
    home=await J(P)
    dist=lambda a,b:sum((x-y)**2 for x,y in zip(a,b))**.5
    async def at(hand,i,dy=.03): await J(f"()=>{{const p=dbg().cubes[{i}].m.position;xrd.controllers.{hand}.position.set(p.x,p.y+{dy},p.z+.05)}}"); await g.wait_for_timeout(500)
    async def btn(hand,b,v,w=500): await J(f"()=>xrd.controllers.{hand}.updateButtonValue('{b}',{v})"); await g.wait_for_timeout(w)
    async def tidy(): await btn('left','x-button',1,300); await btn('left','x-button',0,900)
    # 1 stack stays still for a long time (60 s of physics)
    await J("()=>{const w=dbg().world;for(let i=0;i<5400;i++)w.step(1/90)}"); p=await J(P); ok('la pila aguanta 60 s quieta',max(dist(a,b) for a,b in zip(p,home))<.03,round(max(dist(a,b) for a,b in zip(p,home)),3))
    print('dormidos',await J("dbg().cubes.map(c=>c.body.sleepState)"))
    # 1b never sleeping: worst case for creep
    m=await J("()=>{const{world:w,cubes}=dbg();for(let i=0;i<900;i++){cubes.forEach(c=>c.body.wakeUp());w.step(1/90)}return cubes.map(c=>c.body.position.toArray())}"); ok('la pila aguanta 10 s despierta',max(dist(a,b) for a,b in zip(m,home))<.03,round(max(dist(a,b) for a,b in zip(m,home)),3)); await tidy()
    # 1c take a bottom cube: the ones above must fall
    await at('left',5); await btn('left','squeeze',1); await J("()=>xrd.controllers.left.position.set(-.6,1.6,-.2)"); await g.wait_for_timeout(500); await at('right',0,0); await btn('right','squeeze',1); await J("()=>xrd.controllers.right.position.set(.6,1.5,-.2)"); await g.wait_for_timeout(2500); q=await J(P); ok('al sacar uno de abajo caen los de arriba',q[3][1]<home[3][1]-.05,[round(x[1],2) for x in q]); await btn('left','squeeze',0,200); await btn('right','squeeze',0,1500); await tidy()
    # sacar despacio un cubo de abajo tras dejarlo quieto: el de arriba puede caer o rodar y quedar encima del de al lado, pero no quedarse quieto en su sitio, con el centro fuera del que lo sostiene (6.5 cm)
    cae=[]
    for n in range(4):
      await at('left',5); await btn('left','squeeze',1); await J("()=>xrd.controllers.left.position.set(-.6,1.6,-.2)"); await g.wait_for_timeout(500); await at('right',0,0); await btn('right','squeeze',1,700)
      await J("()=>new Promise(ok=>{const o=xrd.controllers.right.position,x=o.x,y=o.y,z=o.z;let t0=0;xrd.activeSession.requestAnimationFrame(function f(t){t0||=t;const k=Math.min(1,(t-t0)/1200);o.set(x-.2*Math.min(1,k/.6),y+.6*Math.max(0,k-.6)/.4,z);k<1?xrd.activeSession.requestAnimationFrame(f):ok()})})"); await g.wait_for_timeout(1800)
      q=await J(P); cae.append([round(q[3][1],2),round(abs(q[3][0]-q[1][0]),3),round(abs(q[3][0]-home[3][0]),3)]); await btn('left','squeeze',0,200); await btn('right','squeeze',0,900); await tidy()
    ok('sacar uno de abajo despacio no deja al de arriba en el aire',all(y<home[3][1]-.05 or dx<.066 or mov>.01 for y,dx,mov in cae),cae)
    # 2 swap hands
    await at('right',5); await btn('right','squeeze',1); a=await J(HELD); await at('left',5); await btn('left','squeeze',1); b1=await J(HELD); ok('pasar un cubo de una mano a otra',5 in a and b1.count(5)==1 and a!=b1,f'{a}->{b1}')
    await btn('right','squeeze',0); ok('soltar con la primera mano no lo tira',(await J(HELD)).count(5)==1)
    await btn('left','squeeze',0,1500); await tidy()
    # 3 two cubes at once
    await at('right',5); await btn('right','squeeze',1); await J("()=>xrd.controllers.right.position.set(.6,1.5,-.3)"); await g.wait_for_timeout(500); await at('left',3); await btn('left','squeeze',1); ok('un cubo en cada mano',sorted(x for x in await J(HELD) if x is not None)==[3,5]); 
    # 4 reset while holding
    await tidy(); ok('ordenar con cubos en la mano',await J(HELD)==[None,None] and max(dist(a,b) for a,b in zip(await J(P),home))<.05); await btn('right','squeeze',0); await btn('left','squeeze',0)
    # 5 controller turns off while holding
    await at('right',5); await btn('right','squeeze',1); await J("()=>{xrd.controllers.right.connected=false}"); await g.wait_for_timeout(1200); h=await J(HELD); await J("()=>{xrd.controllers.right.connected=true}"); await btn('right','squeeze',0,1200); ok('se apaga el control con un cubo agarrado',h==[None,None],h)
    await tidy(); await at('right',5); await btn('right','squeeze',1); ok('vuelve a agarrar al reconectar',5 in await J(HELD)); await btn('right','squeeze',0); await tidy()
    # 6 hard throws everywhere: nothing crosses floor, walls or ceiling
    bad=await J("""()=>{const{cubes,world}=dbg(),bad=[];const L=2.1,lo=-3.8,hi=1.2;let n=0;for(let a=0;a<48;a++)for(const e of[-.9,-.4,0,.5,1.1])for(const v of[4,14]){const b=cubes[0].body;b.type=1;b.wakeUp();b.position.set(0,1.6,-.1);b.quaternion.set(0,0,0,1);b.angularVelocity.set(9,5,3);const t=a/48*6.283;b.velocity.set(v*Math.cos(e)*Math.sin(t),v*Math.sin(e),-v*Math.cos(e)*Math.cos(t));
      for(let i=0;i<270;i++)world.step(1/90);n++;const p=b.position,out=Math.abs(p.x)>L||p.z>hi||p.y<-.02&&p.z>lo||p.y>2.8,arch=p.z<lo+.05;if((out&&!arch)||[p.x,p.y,p.z].some(q=>!isFinite(q)))bad.push([a,e,v,p.x.toFixed(2),p.y.toFixed(2),p.z.toFixed(2)].join(' '))}return{n,bad}}""")
    ok('lanzamientos fuertes sin atravesar paredes',not bad['bad'],f"{bad['n']} tiros, fallos {len(bad['bad'])} {bad['bad'][:4]}")
    # 7 cube leaving through the arch comes back to the table
    await J("()=>{const b=dbg().cubes[0].body;b.type=1;b.wakeUp();b.position.set(0,1.5,-3);b.velocity.set(0,2,-7)}"); await g.wait_for_timeout(500); far=(await J(P))[0]; await g.wait_for_timeout(11000); p=(await J(P))[0]; ok('sale por el arco y regresa a la mesa',far[2]<-3 and dist(p,home[0])<.4,f'{[round(x,1) for x in far]} -> {[round(x,2) for x in p]}')
    await tidy()
    # 8 bare hands with pinch
    await J("()=>{xrd.primaryInputMode='hand'}"); await g.wait_for_timeout(1500)
    await J("()=>{const p=dbg().cubes[5].m.position;xrd.hands.right.position.set(p.x,p.y+.02,p.z+.04)}"); await g.wait_for_timeout(700)
    info=await J("dbg().hands.map(h=>[h.side,!!h.src?.hand,h.src?.gamepad?.buttons?.length])"); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(900); h=await J(HELD); await J("()=>xrd.hands.right.updatePinchValue(0)"); await g.wait_for_timeout(900); ok('agarrar con la mano, sin control',5 in h and await J(HELD)==[None,None],f'{info} {h}')
    await g.screenshot(path=foto('h1.png')); await J("()=>{xrd.primaryInputMode='controller'}"); await g.wait_for_timeout(1200)
    # 9 leave and enter five times
    leak=[]
    for i in range(5):
      await J("()=>xrd.activeSession.end()"); await g.wait_for_timeout(1200); await J("document.getElementById('vr').click()"); await g.wait_for_timeout(2500); leak.append(await J("[dbg().world.bodies.length,dbg().R.info.memory.geometries,dbg().R.info.memory.textures]"))
    ok('entrar y salir 5 veces sin acumular memoria',leak[0]==leak[-1],f'{leak[0]} -> {leak[-1]}')
    # 10 cost per frame
    perf=await J("""()=>{const{world,cubes,R}=dbg();cubes.forEach((c,i)=>{c.body.wakeUp();c.body.velocity.set(i-3,3,-2)});const t=performance.now();for(let i=0;i<900;i++){cubes.forEach(c=>c.body.wakeUp());world.step(1/90)}return{fisica:+((performance.now()-t)/900).toFixed(2),dibujos:R.info.render.calls,triangulos:R.info.render.triangles}}""")
    ok('costo por cuadro',perf['fisica']<3 and perf['dibujos']<200,perf)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
