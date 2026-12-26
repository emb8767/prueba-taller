"""Bosque de la criatura gigante en el Quest simulado: caminar por el claro, girarla, saludarla, sonido y salir."""
import math
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true})")
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({swap,actuar,head,dolly,hands,panel,now,stage,R,crew,S,T:THREE,fwd,giro,turn,parar,acto,sonando,ac,pan,mira,bosque});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(800)
    await g.click('#vr'); await W(2500); ok('entra en VR', await J("!!xrd.activeSession"), await J("document.getElementById('msg').textContent"))
    async def lugar(x, z, mira=True):
        await J("""([x,z,m])=>{const D=dbg();xrd.position.set(0,1.6,0);xrd.quaternion.set(0,0,0,1);D.dolly.position.set(x,0,z);D.dolly.rotation.set(0,m?Math.atan2(x,z):0,0);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.2,1.2,-.25);D.panel.fresh=true}""", [x, z, mira]); await W(500)
    H = "()=>{const D=dbg(),h=D.head;return[Math.hypot(h.x,h.z),h.y-D.bosque.alt(h.x,h.z),h.x,h.z]}"
    await J("()=>{xrd.position.set(0,1.6,0);xrd.quaternion.set(.14,0,0,.99);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.25,1.1,-.3)}"); await W(1200); h = await J(H); await g.screenshot(path=foto('bq1.png'))
    ok('empieza de pie frente a ella', 10.5 < h[0] < 11.5 and abs(h[1] - 1.6) < .05, [round(v, 2) for v in h])
    alto = await J("()=>{const b=new(dbg().T.Box3)().setFromObject(dbg().crew.verde);return b.max.y}"); ok('mide unos 10 metros', 9.5 < alto < 13, round(alto, 1))
    async def palanca(x, y, ms): await J(f"()=>xrd.controllers.left.updateAxes('thumbstick',{x},{y})"); await W(ms); await J("()=>xrd.controllers.left.updateAxes('thumbstick',0,0)"); await W(250)
    await lugar(0, 12.5); await palanca(0, -1, 3500); h = await J(H); ok('de frente no la atraviesa', 4.95 < h[0] < 5.3, round(h[0], 2)); await J("()=>{xrd.quaternion.set(.33,0,0,.944)}"); await W(1200); await g.screenshot(path=foto('bq2.png')); m = await J("dbg().mira.pit"); ok('baja la mirada para verte', m < -.4, round(m, 2))
    await lugar(0, 12.5); await palanca(0, 1, 4000); h = await J(H); ok('el borde del claro detiene', 18.6 < h[0] < 18.9, round(h[0], 2)); ok('los pies siguen el suelo', abs(h[1] - 1.6) < .05, round(h[1], 2))
    r = await J("()=>{const D=dbg();let mal=0,n=0;for(const a of D.bosque.arboles)if(Math.hypot(a.x,a.z)<18){const p=new D.T.Vector3(a.x+.05,0,a.z);D.bosque.libre(p);n++;if(Math.hypot(p.x-a.x,p.z-a.z)<a.r)mal++}return[n,mal]}"); ok('los arbolitos no se atraviesan', r[0] > 5 and r[1] == 0, r)
    v = set()
    for k in range(8): a = k * math.pi / 4; await lugar(12 * math.sin(a), 12 * math.cos(a)); h = await J(H); v.add(round(h[0]) >= 11); (k == 3) and await g.screenshot(path=foto('bq3.png'))
    ok('se puede estar en los 360 grados', v == {True}); await lugar(0, 12.5)
    async def apunta(src, x=0, y=6, panel=None):
        for n in range(6):
            await J("""([src,x,y,k,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=(k?D.panel[k].getWorldPosition(new T.Vector3()):new T.Vector3(x,y,0)).sub(a).normalize(),i=D.dolly.quaternion.clone().invert();d.applyQuaternion(i);w.applyQuaternion(i);const q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,w));o.quaternion.set(q.x,q.y,q.z,q.w)}""", [src, x, y, panel, n]); await W(300 if panel else 200)
        return await J("(k)=>dbg().hands.some(h=>k?h.over===dbg().panel[k]:h.side=='right'&&h.mira)", panel)
    async def btn(v, ms=300): await J(f"()=>xrd.controllers.right.updateButtonValue('trigger',{v})"); await W(ms)
    async def pinza(v, ms=300): await J(f"()=>xrd.hands.right.updatePinchValue({v})"); await W(ms)
    mueve = lambda src, dx, ms=500: J("([src,dx,ms])=>new Promise(ok=>{const o=src=='hand'?xrd.hands.right:xrd.controllers.right,x0=o.position.x;let t0=0;xrd.activeSession.requestAnimationFrame(function f(t){t0||=t;const k=Math.min(1,(t-t0)/ms);o.position.x=x0+dx*k;k<1?xrd.activeSession.requestAnimationFrame(f):ok()})})", [src, dx, ms])
    HOLA = "dbg().acto.t0!=null&&dbg().acto.hola>0"; await J("dbg().parar()")
    for dx in (.25, -.25):
        m = await apunta('controller'); a = await J("dbg().turn"); await btn(1); await mueve('controller', dx); await W(250); d = await J("dbg().turn") - a; await btn(0); ok('la mano la gira a la ' + ('derecha' if dx > 0 else 'izquierda'), m and .5 < d * (1 if dx > 0 else -1) < 2.5, round(d, 2))
    ok('girarla no la hace saludar', not await J(HOLA)); await W(1500)
    await apunta('controller'); await btn(1, 100); await btn(0, 250); ok('apretar un instante la hace saludar', await J(HOLA) and await J("dbg().sonando.length==3")); await W(700); await g.screenshot(path=foto('bq4.png')); await J("dbg().parar()")
    OIDO = "(a)=>new Promise(ok=>{const D=dbg(),x=D.ac,q=new D.T.Quaternion().setFromAxisAngle(new D.T.Vector3(0,1,0),a);xrd.quaternion.set(q.x,q.y,q.z,q.w);const s=x.createChannelSplitter(2),A=[0,1].map(i=>{const n=x.createAnalyser();s.connect(n,i);return n});D.pan.connect(s);const E=[0,0],b=new Float32Array(2048),t0=performance.now();setTimeout(function m(){A.forEach((n,i)=>{n.getFloatTimeDomainData(b);for(const v of b)E[i]+=v*v});performance.now()-t0<2200?setTimeout(m,30):(D.pan.disconnect(s),ok(E))},400)})"
    L = []
    for a in (1.4, -1.4): await J("dbg().actuar()"); L.append(await J(OIDO, a))
    ok('el sonido sale desde ella', L[0][1] > L[0][0] * 1.4 and L[1][0] > L[1][1] * 1.4, [[round(v, 1) for v in l] for l in L]); await J("dbg().parar()"); await lugar(0, 12.5); await W(800)
    ok('apuntar a la tabla 1', await apunta('controller', panel='play')); await g.screenshot(path=foto('bq5.png')); await btn(1); await btn(0, 900); ok('sale la rosada', await J("dbg().now") == 'rosada'); await J("()=>{xrd.quaternion.set(.14,0,0,.99)}"); await W(700); await g.screenshot(path=foto('bq6.png'))
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable con los dos ojos', i[0] < 850000 and i[1] < 200, i); await J("dbg().parar()")
    await J("document.getElementById('play').click()"); await W(200)      # termina el juego: jugando no se saluda
    await J("()=>{xrd.primaryInputMode='hand'}"); await W(1200); m = await apunta('hand'); await pinza(1, 120); await pinza(0, 250); ok('mano: un pellizco corto la hace saludar', m and await J(HOLA)); await J("dbg().parar()")
    ok('mano: apuntar a Salir', await apunta('hand', panel='out')); await pinza(1, 1500); ok('mano: Salir cierra VR y vuelve la portada', not await J("!!xrd.activeSession") and not await J("document.getElementById('card').hidden")); await J("()=>{xrd.hands.right.updatePinchValue(0);xrd.primaryInputMode='controller'}")
    m = []
    for _ in range(3): await J("document.getElementById('vr').click()"); await W(2200); m.append(await J("[dbg().R.info.memory.geometries,dbg().R.info.memory.textures,dbg().S.children.length]")); await J("()=>xrd.activeSession.end()"); await W(900)
    ok('entrar y salir sin acumular memoria', m[0] == m[-1], (m[0], m[-1]))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
