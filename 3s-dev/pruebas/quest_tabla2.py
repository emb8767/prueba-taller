"""Bellotas en el Quest simulado, tabla 2 (verde): la mano que atrapa, ganar y cambiar de tabla."""
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({head,dolly,hands,panel,R,crew,now,T:THREE,acto,juego,sale,musica,mira,bosque,turn,ac});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true})"); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#vr'); await W(2300)
    await J("()=>{xrd.position.set(0,1.6,0);xrd.quaternion.set(0,0,0,1);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.2,1.2,-.25);dbg().panel.fresh=true}"); await W(700)
    async def apunta(src, k):
        for n in range(6):
            await J("""([src,k,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){const c=e=>e.play.getWorldPosition(new T.Vector3()).distanceTo(D.head);Object.assign(D.panel,D.panel.en.reduce((m,e)=>c(e)<c(m)?e:m));o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=D.panel[k].getWorldPosition(new T.Vector3()).sub(a).normalize(),i=D.dolly.quaternion.clone().invert();d.applyQuaternion(i);w.applyQuaternion(i);const q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,w));o.quaternion.set(q.x,q.y,q.z,q.w)}""", [src, k, n]); await W(260)
        return await J("(k)=>dbg().hands.some(h=>h.over===dbg().panel[k])", k)
    async def btn(b, v, ms=250): await J(f"()=>xrd.controllers.right.updateButtonValue('{b}',{v})"); await W(ms)
    ok('apuntar a la tabla 2', await apunta('controller', 'play2')); await J("dbg().juego.suerte=()=>1"); await btn('trigger', 1); await btn('trigger', 0); ok('empieza la tabla 2 con la verde', await J("dbg().juego.on&&dbg().juego.tabla===2&&dbg().now==='verde'"))
    await J("dbg().juego.tOro=1e9")                       # sin doradas al azar: se prueban aparte
    E = "()=>{const j=dbg().juego;return[j.lanzadas,j.comidas,j.seguidas]}"
    # lanzar: la mano va en la dirección (x,y,z) a tantos m/s durante 0.2 s, y suelta en movimiento
    async def lanza(src, vx, vy, vz, b='trigger', cap=None):
        await J("(src)=>{const o=src=='hand'?xrd.hands.right:xrd.controllers.right;o.position.set(.2,1.35,-.15);o.quaternion.set(0,0,0,1)}", src); await W(250)
        await J("([s,b,v])=>s=='hand'?xrd.hands.right.updatePinchValue(v):xrd.controllers.right.updateButtonValue(b,v)", [src, b, 1]); await W(420)
        if cap: await g.screenshot(path=foto(cap))
        await J("""([s,b,vx,vy,vz])=>new Promise(ok=>{const o=s=='hand'?xrd.hands.right:xrd.controllers.right,p=[o.position.x,o.position.y,o.position.z];let t0=0,ya=false;xrd.activeSession.requestAnimationFrame(function f(t){t0||=t;const k=(t-t0)/1000;o.position.set(p[0]+vx*k,p[1]+vy*k,p[2]+vz*k);if(k>=.16&&!ya){ya=true;s=='hand'?xrd.hands.right.updatePinchValue(0):xrd.controllers.right.updateButtonValue(b,0)}k<.24?xrd.activeSession.requestAnimationFrame(f):ok()})})""", [src, b, vx, vy, vz])
    await g.wait_for_function("!!dbg().musica.s", timeout=6000); ok('suena la música', True)
    # espera a que esté por abrir (o recién cerrada), con la bellota ya en la mano
    async def cuando(f='abre'): await g.wait_for_function("(()=>{const j=dbg().juego;return " + ("j.fase==='cerrada'&&j.dura-j.tf<.25" if f == 'abre' else "j.fase==='abierta'&&j.dura-j.tf<.5") + "})()", timeout=9000, polling=20)
    async def cae(): await g.wait_for_function("dbg().juego.L.every(k=>k.st!=='vuela'||k.fallo)", timeout=9000)
    pon = lambda n: J("(n)=>{const j=dbg().juego;j.comidas=n;j.seguidas=0}", n); REL = "(()=>{const D=dbg(),a=Math.atan2(D.head.x,D.head.z)-D.turn;return Math.atan2(Math.sin(a),Math.cos(a))})()"
    async def ponte(ang, r=9): await J("([a,r])=>{const D=dbg();xrd.position.set(0,1.6,0);D.dolly.position.set(Math.sin(a)*r,0,Math.cos(a)*r);D.dolly.rotation.set(0,a,0)}", [ang, r]); await W(300)
    # tiro calculado hacia la boca de ahora, desde el espacio del visor
    async def apunta_boca(src='controller', b='trigger', k=1.0):
        v = await J("""(k)=>{const D=dbg(),T=D.T,p=D.dolly.localToWorld(new T.Vector3(.2,1.35,-.15)),B=D.juego.boca,t=Math.min(1.2,Math.max(.8,.5+p.distanceTo(B)*.035)),v=B.clone().sub(p).divideScalar(t);v.y+=4*t;v.multiplyScalar(k/2.2).applyQuaternion(D.dolly.quaternion.clone().invert());return v.toArray()}""", k); await lanza(src, *v, b)
    await cuando(); await apunta_boca(); await cae(); await cuando(); await apunta_boca(); await cae(); e = await J(E); ok('sin la mano arriba come igual', e == [2, 2, 2], e)
    await J("dbg().juego.suerte=()=>0"); await cuando(); await apunta_boca(); await g.wait_for_function("dbg().juego.L.some(k=>k.st==='presa')", timeout=4000); await g.screenshot(path=foto('tq1.png')); await W(400); await g.screenshot(path=foto('tq2.png')); e = await J(E); ok('con la mano arriba la atrapa: pierdes la racha, no los puntos', e == [3, 2, 0], e)
    await W(1700); await g.wait_for_function("dbg().juego.arriba>0&&dbg().juego.fase==='abierta'&&dbg().juego.arriba<.95", timeout=9000, polling=20); await apunta_boca(); await cae(); e = await J(E); ok('si llega cuando la baja, se la come', e == [4, 3, 1], e)
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 230, i)
    await J("dbg().juego.suerte=()=>1"); await W(2500); await pon(14); await cuando(); await apunta_boca(); await cae(); await W(2200); ok('con 15 puntos gana', await J("dbg().juego.fin")); await g.screenshot(path=foto('tq3.png'))
    ok('apuntar a la tabla 1 desde la 2', await apunta('controller', 'play')); await btn('trigger', 1); await btn('trigger', 0); ok('cambia a la tabla 1 con la rosada', await J("dbg().juego.on&&dbg().juego.tabla===1&&dbg().now==='rosada'&&!dbg().juego.fin"))
    await W(800); v = await J("[dbg().dolly.position.x,dbg().dolly.position.z]"); await pon(14); await J("dbg().juego.nivel=2"); await cuando(); await apunta_boca(); await cae(); await W(200); ok('la tabla 1 también se gana', await J("dbg().juego.fin")); await g.wait_for_function("!dbg().juego.on", timeout=11000); await W(400); w = await J("[dbg().dolly.position.x,dbg().dolly.position.z]"); ok('después de celebrar el bosque queda libre, sin moverte de lugar', abs(v[0] - w[0]) + abs(v[1] - w[1]) < .01 and await J("!dbg().musica.s"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
