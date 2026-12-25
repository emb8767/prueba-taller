"""Bellotas en el Quest simulado: empezar desde el panel, agarrar, lanzar con control y con mano, fallar y terminar."""
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({head,dolly,hands,panel,R,crew,T:THREE,acto,juego,sale,mira,turn,ac});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#vr'); await W(2300)
    await J("()=>{xrd.position.set(0,1.6,0);xrd.quaternion.set(0,0,0,1);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.2,1.2,-.25);dbg().panel.fresh=true}"); await W(700)
    async def apunta(src, k):
        for n in range(6):
            await J("""([src,k,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=D.panel[k].getWorldPosition(new T.Vector3()).sub(a).normalize(),i=D.dolly.quaternion.clone().invert();d.applyQuaternion(i);w.applyQuaternion(i);const q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,w));o.quaternion.set(q.x,q.y,q.z,q.w)}""", [src, k, n]); await W(260)
        return await J("(k)=>dbg().hands.some(h=>h.over===dbg().panel[k])", k)
    async def btn(b, v, ms=250): await J(f"()=>xrd.controllers.right.updateButtonValue('{b}',{v})"); await W(ms)
    ok('apuntar a Dar bellotas', await apunta('controller', 'play')); await g.screenshot(path=foto('jq0.png')); await btn('trigger', 1); await btn('trigger', 0); r = await J("Math.hypot(dbg().head.x,dbg().head.z)"); ok('empieza y te acerca', await J("dbg().juego.on") and 8.5 < r < 9.5, round(r, 1))
    E = "()=>{const j=dbg().juego;return[j.lanzadas,j.comidas,j.seguidas]}"
    # lanzar: la mano va en la dirección (x,y,z) a tantos m/s durante 0.2 s, y suelta en movimiento
    async def lanza(src, vx, vy, vz, b='trigger', cap=None):
        await J("(src)=>{const o=src=='hand'?xrd.hands.right:xrd.controllers.right;o.position.set(.2,1.35,-.15);o.quaternion.set(0,0,0,1)}", src); await W(250)
        await J("([s,b,v])=>s=='hand'?xrd.hands.right.updatePinchValue(v):xrd.controllers.right.updateButtonValue(b,v)", [src, b, 1]); await W(420)
        if cap: await g.screenshot(path=foto(cap))
        await J("""([s,b,vx,vy,vz])=>new Promise(ok=>{const o=s=='hand'?xrd.hands.right:xrd.controllers.right,p=[o.position.x,o.position.y,o.position.z];let t0=0,ya=false;xrd.activeSession.requestAnimationFrame(function f(t){t0||=t;const k=(t-t0)/1000;o.position.set(p[0]+vx*k,p[1]+vy*k,p[2]+vz*k);if(k>=.16&&!ya){ya=true;s=='hand'?xrd.hands.right.updatePinchValue(0):xrd.controllers.right.updateButtonValue(b,0)}k<.24?xrd.activeSession.requestAnimationFrame(f):ok()})})""", [src, b, vx, vy, vz])
    await lanza('controller', 0, 3, -4, cap='jq1.png'); await W(300); a = await J("dbg().juego.abre"); await g.screenshot(path=foto('jq2.png')); ok('abre la boca cuando viene', a > .6, round(a, 2)); await W(800); await g.screenshot(path=foto('jq3.png')); e = await J(E); ok('gatillo: lanzar hacia ella, se la come', e == [1, 1, 1], e)
    await lanza('controller', .4, 2.2, -3.2, 'squeeze'); await W(1400); e = await J(E); ok('agarre: un tiro suave también llega', e == [2, 2, 2], e)
    await lanza('controller', -.4, 4, -5); await W(1400); e = await J(E); ok('y uno fuerte', e == [3, 3, 3], e); await W(900); ok('tres seguidas: hace fiesta', await J("dbg().acto.t0!=null")); await g.screenshot(path=foto('jq4.png'))
    await lanza('controller', 4, 1.5, -1); await W(2600); e = await J(E); ok('lanzar a un lado falla y corta la racha', e == [4, 3, 0], e)
    await lanza('controller', 0, 0, 0); await W(700); e = await J(E); ok('soltarla sin lanzar solo la deja caer', e == [4, 3, 0], e)
    await J("()=>{const D=dbg();D.dolly.position.set(-9,0,0);D.dolly.rotation.set(0,-Math.PI/2,0)}"); await W(3300); d = await J("Math.abs(dbg().turn%(2*Math.PI))"); ok('se voltea hacia ti cuando caminas', 1.3 < d < 1.8, round(d, 2)); await lanza('controller', 0, 3, -4); await W(1500); e = await J(E); ok('desde otro lado también se la come', e == [5, 4, 1], e)
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 230, i)
    await J("()=>{xrd.primaryInputMode='hand'}"); await W(1000); await lanza('hand', 0, 3, -4); await W(1500); e = await J(E); ok('mano: pellizcar y lanzar', e == [6, 5, 2], e); await J("()=>{xrd.primaryInputMode='controller'}"); await W(700)
    ok('apuntar a Terminar', await apunta('controller', 'play')); await btn('trigger', 1); await btn('trigger', 0); ok('termina y quita las bellotas', await J("!dbg().juego.on&&dbg().juego.L.every(k=>!k.m.visible)"))
    await btn('trigger', 1); await btn('trigger', 0); await J("()=>{const o=xrd.controllers.right;o.quaternion.set(0,0,0,1)}"); await W(250); await btn('trigger', 1, 350); a = await J("dbg().juego.on&&dbg().hands.some(h=>h.bell)"); await J("()=>xrd.activeSession.end()"); await W(900); ok('salir de VR con una bellota en la mano', a and await J("!dbg().juego.on&&dbg().hands.every(h=>!h.bell)")); await J("()=>xrd.controllers.right.updateButtonValue('trigger',0)")
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
