"""Juego en Quest simulado: Jugar, anotar, Salir."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"quest_ronda_{VW}"
    html=leer('3s/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({cubes,hands,world,R,game,box3,panel,board,T:THREE,ac:()=>ac});",1).replace("function drop(h){const c=h.held;if(!c)return;","function drop(h){const c=h.held;if(!c)return;console.log('DROP',JSON.stringify(h.path.map(p=>[p.t.toFixed(3),p.p.y.toFixed(2),p.p.z.toFixed(2)])));setTimeout(()=>console.log('VEL',c.body.velocity.toString(),c.body.type,c.body.position.toString()),0);")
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

    G="()=>({...dbg().game})"
    # aim a controller or hand at a world point, using the pose that three.js reports
    async def aim(src,which):
      await J("""([src,which])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right,tgt=D.panel[which].getWorldPosition(new T.Vector3()),p=new T.Vector3(.25,1.25,-.25);o.position.set(p.x,p.y,p.z);
        const m=new T.Matrix4().lookAt(p,tgt,new T.Vector3(0,1,0)),q=new T.Quaternion().setFromRotationMatrix(m);o.quaternion.set(q.x,q.y,q.z,q.w)}""",[src,which]); await g.wait_for_timeout(700)
      for _ in range(4):   # correct any offset between grip and ray
        await J("""([src,which])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right,h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=D.panel[which].getWorldPosition(new T.Vector3()).sub(a).normalize(),r=new T.Quaternion().setFromUnitVectors(d,w),q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(r);o.quaternion.set(q.x,q.y,q.z,q.w)}""",[src,which]); await g.wait_for_timeout(350)
      return await J("(w)=>dbg().hands.some(h=>h.over===dbg().panel[w])",which)
    await J("()=>{xrd.position.set(0,1.65,.25);xrd.quaternion.set(-.12,0,0,.993)}"); await g.wait_for_timeout(700); await g.screenshot(path=foto('w1.png'))
    ok('apuntar a Jugar',await aim('controller','go')); await btn('right','trigger',1,300); await btn('right','trigger',0,300); a=await J(G); ok('el gatillo empieza la ronda',a['st']=='count',a['st']); await g.wait_for_timeout(3400); ok('arranca el tiempo',(await J(G))['st']=='run'); ok('audio en VR',await J("dbg().ac()?.state")=='running')
    await g.screenshot(path=foto('w2.png'))
    # throw a real grabbed cube through the arch; suelta por tiempo, no por cuadros, para que valga igual en una PC lenta o rápida
    await J("()=>{const p=dbg().cubes[5].m.position,r=xrd.controllers.right;r.quaternion.set(0,0,0,1);r.position.set(p.x,p.y+.03,p.z+.05)}"); await g.wait_for_timeout(700); await btn('right','squeeze',1)
    await J("()=>xrd.controllers.right.position.set(.3,1.4,-.2)"); await g.wait_for_timeout(700)
    await J("""()=>new Promise(ok=>{const r=xrd.controllers.right,se=xrd.activeSession;let t0=0,n=0;se.requestAnimationFrame(function f(tm){t0||=tm;const t=(tm-t0)/1000;n++;r.position.set(.3,1.4+1.9*t,-.2-6.5*t);if(!f.s&&t>=.18){f.s=n;r.updateButtonValue('squeeze',0)}if(f.s&&n>f.s+3)ok();else se.requestAnimationFrame(f)})})""")
    top=0
    for _ in range(14): await g.wait_for_timeout(250); top=max(top,(await J(G))['pts']); 
    ok('lanzar por el arco suma',top==1,top); await g.screenshot(path=foto('w3.png'))
    await g.wait_for_timeout(2500); p=(await J(P))[5]; ok('el cubo vuelve a la mesa',p[2]>-.9 and p[1]>.8,[round(x,2) for x in p])
    await J("dbg().game.left=.05"); await g.wait_for_timeout(3000); e=await J(G); ok('termina con récord',e['st']=='end' and e['rec'] and e['best']==1,e); await g.screenshot(path=foto('w4.png'))
    ok('apuntar a Otra vez',await aim('controller','go')); await btn('right','trigger',1,300); await btn('right','trigger',0,300); ok('empieza otra ronda',(await J(G))['st']=='count')
    await aim('controller','go'); await btn('right','trigger',1,300); await btn('right','trigger',0,300); ok('Terminar cancela',(await J(G))['st']=='idle')
    # trigger must still recolor cubes and not act on empty space
    ok('apuntar a Salir',await aim('controller','out')); await btn('right','trigger',1,1800); ok('Salir con el control cierra VR',not await J("!!xrd.activeSession")); await btn('right','trigger',0,300); ok('vuelve la portada',not await J("document.getElementById('card').hidden") and await J("document.getElementById('hud').hidden"))
    await J("document.getElementById('vr').click()"); await g.wait_for_timeout(3500); ok('se puede volver a entrar',await J("!!xrd.activeSession")); ok('el récord sigue',(await J(G))['best']==1)
    await J("()=>{xrd.primaryInputMode='hand'}"); await g.wait_for_timeout(1500); await g.screenshot(path=foto('w5.png'))
    ok('mano: apuntar a Jugar',await aim('hand','go')); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(500); await J("()=>xrd.hands.right.updatePinchValue(0)"); await g.wait_for_timeout(400); ok('mano: empieza la ronda',(await J(G))['st']=='count')
    ok('mano: apuntar a Salir',await aim('hand','out')); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(1800); ok('mano: Salir cierra VR',not await J("!!xrd.activeSession"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
