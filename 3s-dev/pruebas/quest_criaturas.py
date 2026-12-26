"""Criaturas en Quest simulado: caminar, girar, no atravesar, botones."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    html=leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({actuar,head,dolly,hands,panel,now,spin,stage,R,crew,S,T:THREE,fwd,giro,aro,turn,parar,acto,chispas,sonando,sale,ac,pan,mira});",1)
    await g.route('**/3s/criaturas/?playroom',lambda r:r.fulfill(body=html,content_type='text/html'))
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/?playroom'); await g.wait_for_function("!!dbg().crew.rosada",timeout=20000); await g.wait_for_timeout(800); await g.screenshot(path=foto('y0.png'))
    J=g.evaluate; res=[]
    def ok(n,c,x=''): res.append(bool(c)); print('OK ' if c else 'FALLA',n,x)
    ok('en el visor solo ofrece VR',await J("!document.getElementById('vr').hidden&&document.getElementById('cam').hidden&&document.getElementById('touch').hidden"))
    await g.click('#vr',timeout=5000); await g.wait_for_timeout(2500); ok('entra en VR',await J("!!xrd.activeSession"),await J("document.getElementById('msg').textContent"))
    await J("()=>{xrd.position.set(0,1.6,0);xrd.quaternion.set(-.12,0,0,.993);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.25,1.1,-.3)}"); await g.wait_for_timeout(1800); await g.screenshot(path=foto('y1.png'))
    H="()=>dbg().head.toArray().map(v=>+v.toFixed(2))"; h=await J(H); ok('empieza de pie frente a la criatura',abs(h[0])<.1 and 1.7<h[2]<2.2,h)
    async def stick(hand,x,y,ms): await J(f"()=>xrd.controllers.{hand}.updateAxes('thumbstick',{x},{y})"); await g.wait_for_timeout(ms); await J(f"()=>xrd.controllers.{hand}.updateAxes('thumbstick',0,0)"); await g.wait_for_timeout(300)
    import math
    await stick('left',0,-1,4000); h=await J(H); r=math.hypot(h[0],h[2]); ok('caminar de frente no la atraviesa',.98<r<1.1,(h,round(r,2)))
    await stick('left',0,1,6000); h=await J(H); ok('la pared detiene',abs(h[2]-2.65)<.06,h)
    await stick('left',0,-1,700)
    a=await J("dbg().fwd.toArray()"); await stick('right',1,0,500); c_=await J("dbg().fwd.toArray()"); ang=math.degrees(math.acos(max(-1,min(1,a[0]*c_[0]+a[2]*c_[2])))); h2=await J(H); ok('la palanca derecha gira un paso de 30 grados',29<ang<31 and c_[0]>a[0],round(ang,1)); await stick('right',-1,0,400)
    # full lap: strafe while facing the creature
    seen=set(); mn=9
    for k in range(60):
      ang=await J("()=>{const D=dbg(),h=D.head;const want=Math.atan2(-h.x,-h.z),f=D.fwd,have=Math.atan2(f.x,f.z);let d=want-have;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const T=D.T,q=new T.Quaternion(xrd.quaternion.x,xrd.quaternion.y,xrd.quaternion.z,xrd.quaternion.w).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),d));xrd.quaternion.set(q.x,q.y,q.z,q.w);return Math.atan2(h.x,h.z)}"); seen.add(int((ang+math.pi)/(math.pi/4))%8)
      if k in(18,): pass
      await J("()=>xrd.controllers.left.updateAxes('thumbstick',1,-.12)"); await g.wait_for_timeout(260); h=await J(H); mn=min(mn,math.hypot(h[0],h[2]))
      if len(seen)==5 and not estado.get('mid'): estado['mid']=1; await g.screenshot(path=foto('y2.png'))
      if len(seen)==8: break
    await J("()=>xrd.controllers.left.updateAxes('thumbstick',0,0)"); ok('vuelta completa caminando',len(seen)==8 and mn>.98,(len(seen),round(mn,2),k))
    # physically walking into it
    await J("()=>{const D=dbg(),l=D.dolly.worldToLocal(D.head.clone().set(0,1.6,0));xrd.position.set(l.x,1.6,l.z)}"); await g.wait_for_timeout(800); h=await J(H); ok('caminar de verdad hacia ella tampoco la atraviesa',math.hypot(h[0],h[2])>.98,h)
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,1.95);D.dolly.quaternion.identity();xrd.position.set(0,1.6,0);xrd.quaternion.set(0,0,0,1);D.panel.fresh=true}"); await g.wait_for_timeout(1200)
    async def aim(src,which):
      for n in range(6):
        await J("""([src,which,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=D.panel[which].getWorldPosition(new T.Vector3()).sub(a).normalize(),r=new T.Quaternion().setFromUnitVectors(d,w),q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(r);o.quaternion.set(q.x,q.y,q.z,q.w)}""",[src,which,n]); await g.wait_for_timeout(350)
      return await J("(w)=>dbg().hands.some(h=>h.over===dbg().panel[w])",which)
    async def btn(b,v,w=400): await J(f"()=>xrd.controllers.right.updateButtonValue('{b}',{v})"); await g.wait_for_timeout(w)
    ok('apuntar a Cambiar',await aim('controller','swap')); await g.screenshot(path=foto('y3.png')); await btn('trigger',1); await btn('trigger',0,900); ok('cambia de criatura',await J("dbg().now")=='rosada'); await g.screenshot(path=foto('y4.png'))
    await btn('a-button',1); await btn('a-button',0,700); ok('el botón A también cambia',await J("dbg().now")=='verde')
    ok('apuntar a Girar',await aim('controller','spin')); await btn('trigger',1); await btn('trigger',0); a=await J("dbg().stage.rotation.y"); await g.wait_for_timeout(700); ok('gira sobre la base',await J("dbg().spin") and await J("dbg().stage.rotation.y")!=a); await btn('trigger',1); await btn('trigger',0)
    # actuar y sonido con dirección
    ok('ya no está el botón Actuar',await J("!dbg().panel.act")); await J("dbg().actuar()"); await g.wait_for_timeout(250); ok('actúa en VR, con sonido',await J("dbg().acto.t0!=null&&dbg().ac.state=='running'&&dbg().sonando.length==2")); await g.wait_for_timeout(1750); await g.screenshot(path=foto('y6.png'))
    OIDO="(a)=>new Promise(ok=>{const D=dbg(),x=D.ac,q=new D.T.Quaternion().setFromAxisAngle(new D.T.Vector3(0,1,0),a);xrd.quaternion.set(q.x,q.y,q.z,q.w);const s=x.createChannelSplitter(2),A=[0,1].map(i=>{const n=x.createAnalyser();s.connect(n,i);return n});D.pan.connect(s);const E=[0,0],b=new Float32Array(2048),t0=performance.now();setTimeout(function m(){A.forEach((n,i)=>{n.getFloatTimeDomainData(b);for(const v of b)E[i]+=v*v});performance.now()-t0<1900?setTimeout(m,30):(D.pan.disconnect(s),ok(E))},400)})"
    lado=[]
    for a in (1.4,-1.4): await J("dbg().actuar()"); lado.append(await J(OIDO,a))
    ok('el sonido sale desde la criatura',lado[0][1]>lado[0][0]*1.5 and lado[1][0]>lado[1][1]*1.5,[[round(v,1) for v in l] for l in lado]); await J("()=>{xrd.quaternion.set(0,0,0,1);dbg().parar()}"); await g.wait_for_timeout(1500)
    ok('apuntar a Silenciar',await aim('controller','snd')); await btn('trigger',1); await btn('trigger',0); m=await J("dbg().sale.gain.value"); await btn('trigger',1); await btn('trigger',0); ok('silencia y vuelve',m==0 and await J("dbg().sale.gain.value>0")); await J("dbg().parar()")
    # girar la criatura con la mano; los gestos van por tiempo
    async def apunta(src,x=0,y=.75):
      for n in range(6):
        await J("""([src,x,y,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=new T.Vector3(x,y,0).sub(a).normalize(),iq=D.dolly.quaternion.clone().invert();d.applyQuaternion(iq);w.applyQuaternion(iq);const q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,w));o.quaternion.set(q.x,q.y,q.z,q.w)}""",[src,x,y,n]); await g.wait_for_timeout(250)
      return await J("dbg().hands.some(h=>h.side=='right'&&h.mira)")
    mueve=lambda src,dx,ms=500:J("([src,dx,ms])=>new Promise(ok=>{const o=src=='hand'?xrd.hands.right:xrd.controllers.right,x0=o.position.x;let t0=0;xrd.activeSession.requestAnimationFrame(function f(t){t0||=t;const k=Math.min(1,(t-t0)/ms);o.position.x=x0+dx*k;k<1?xrd.activeSession.requestAnimationFrame(f):ok()})})",[src,dx,ms])
    TU="dbg().turn"
    async def gesto(src,aprieta,suelta,dx):
      a=await J(TU); await aprieta(); await mueve(src,dx); await g.wait_for_timeout(250); b_=await J(TU); await suelta(); return b_-a
    for b in ('trigger','squeeze'):
      m=await apunta('controller'); ok(f'{b}: la criatura se marca al apuntarle',m and await J("dbg().aro.visible"))
      r=await gesto('controller',lambda:btn(b,1),lambda:btn(b,0),.25); ok(f'{b}: mover a la derecha la gira hacia la derecha',.8<r<2.5,round(r,2))
      await apunta('controller'); l=await gesto('controller',lambda:btn(b,1),lambda:btn(b,0),-.25); ok(f'{b}: y a la izquierda, al revés',-2.5<l<-.8,round(l,2))
    HOLA="dbg().acto.t0!=null&&dbg().acto.hola>0"; await J("dbg().parar()"); ok('mantener apretado no la hace saludar',not await J(HOLA))
    await apunta('controller'); await btn('trigger',1,100); await btn('trigger',0,250); ok('apretar un instante la hace saludar',await J(HOLA) and await J("dbg().sonando.length==3")); await g.wait_for_timeout(250); await g.screenshot(path=foto('y7.png')); await J("dbg().parar()"); await g.wait_for_timeout(300)
    v=[]
    for d in (.8,-.8,3.1): await J(f"()=>{{const D=dbg(),a=D.turn+{d};D.dolly.position.set(1.9*Math.sin(a),0,1.9*Math.cos(a))}}"); await g.wait_for_timeout(1300); v.append(await J("dbg().crew.verde.userData.partes.cabeza.rotation.y"))
    ok('te sigue con la mirada al caminar',v[0]>.3 and v[1]<-.3 and abs(v[2])<.15,[round(x,2) for x in v]); await J("()=>{dbg().dolly.position.set(0,0,1.95)}"); await g.wait_for_timeout(500); await apunta('controller')
    a=await J(TU); await mueve('controller',.2); ok('sin apretar no gira',await J(TU)==a and await J("!dbg().giro.h"))
    m=await apunta('controller',1.6,1.5); a=await J(TU); await btn('trigger',1); await mueve('controller',.05); await btn('trigger',0); ok('apretar fuera de ella no la gira',not m and await J(TU)==a)
    await apunta('controller'); await btn('trigger',1); a=await J(TU); await J("()=>xrd.controllers.left.updateAxes('thumbstick',1,0)"); await g.wait_for_timeout(500); await J("()=>xrd.controllers.left.updateAxes('thumbstick',0,0)"); await g.wait_for_timeout(200); ok('caminar con ella agarrada no la gira',abs(await J(TU)-a)<.02); await btn('trigger',0)
    # impulso: soltar en movimiento
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,1.95);D.dolly.quaternion.identity()}"); await apunta('controller'); await btn('trigger',1); await mueve('controller',.25,300); await btn('trigger',0,0); a=await J(TU); await g.wait_for_timeout(300); b_=await J(TU); await g.wait_for_timeout(3500); c_=await J(TU); await g.wait_for_timeout(400); ok('al soltar sigue un poco y se detiene',b_>a and await J(TU)==c_,[round(v,2) for v in (a,b_,c_)])
    # desde el lado contrario del cuarto
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,-1.95);D.dolly.quaternion.set(0,1,0,0)}"); await g.wait_for_timeout(500); await apunta('controller'); r=await gesto('controller',lambda:btn('trigger',1),lambda:btn('trigger',0),.25); ok('desde atrás también sigue a la mano',.8<r<2.5,round(r,2)); await g.screenshot(path=foto('y5.png'))
    await apunta('controller'); await btn('trigger',1); await J("()=>{xrd.controllers.right.connected=false}"); await g.wait_for_timeout(600); ok('se apaga el control y la suelta',await J("!dbg().giro.h")); await J("()=>{xrd.controllers.right.connected=true}"); await btn('trigger',0)
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,1.95);D.dolly.quaternion.identity();D.panel.fresh=true}"); await g.wait_for_timeout(1500)
    print('triangulos',await J("dbg().R.info.render.triangles"),'dibujos',await J("dbg().R.info.render.calls"))
    await J("()=>{xrd.primaryInputMode='hand'}"); await g.wait_for_timeout(1500); m=await apunta('hand'); r=await gesto('hand',lambda:J("()=>xrd.hands.right.updatePinchValue(1)"),lambda:J("()=>xrd.hands.right.updatePinchValue(0)"),.25); ok('mano: pellizcar y mover la gira',m and .8<r<2.5,round(r,2)); await g.wait_for_timeout(1500); ok('mano: apuntar a Cambiar',await aim('hand','swap')); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(500); await J("()=>xrd.hands.right.updatePinchValue(0)"); await g.wait_for_timeout(500); ok('mano: cambia',await J("dbg().now")=='rosada')
    await apunta('hand'); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(120); await J("()=>xrd.hands.right.updatePinchValue(0)"); await g.wait_for_timeout(250); ok('mano: un pellizco corto la hace saludar',await J(HOLA)); await J("dbg().parar()")
    ok('mano: apuntar a Salir',await aim('hand','out')); await J("()=>xrd.hands.right.updatePinchValue(1)"); await g.wait_for_timeout(1800); ok('mano: Salir cierra VR',not await J("!!xrd.activeSession")); ok('vuelve la portada',not await J("document.getElementById('card').hidden")); await J("()=>{xrd.hands.right.updatePinchValue(0);xrd.primaryInputMode='controller'}")
    m=[]
    for _ in range(4): await J("document.getElementById('vr').click()"); await g.wait_for_timeout(2200); m.append(await J("[dbg().R.info.memory.geometries,dbg().R.info.memory.textures,dbg().S.children.length]")); await J("()=>xrd.activeSession.end()"); await g.wait_for_timeout(1000)
    ok('entrar y salir sin acumular memoria',m[1]==m[-1],(m[1],m[-1]))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
