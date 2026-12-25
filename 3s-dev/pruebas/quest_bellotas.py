"""Bellotas en el Quest simulado, tabla 1 (rosada): empezar desde el panel, agarrar, boca abierta o cerrada, niveles 1 a 3, rodearla, mano y terminar."""
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({head,dolly,hands,panel,R,crew,now,T:THREE,acto,juego,sale,musica,mira,bosque,turn,ac});", 1)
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
    ok('ya no está Cambiar en el bosque', await J("!dbg().panel.swap&&dbg().now==='rosada'")); ok('apuntar a la tabla 2', await apunta('controller', 'play2')); await btn('trigger', 1); await btn('trigger', 0); ok('está cerrada', await J("!dbg().juego.on")); ok('apuntar a la tabla 1', await apunta('controller', 'play')); await g.screenshot(path=foto('jq0.png')); await btn('trigger', 1); await btn('trigger', 0); r = await J("Math.hypot(dbg().head.x,dbg().head.z)"); ok('empieza y te acerca', await J("dbg().juego.on") and 8.5 < r < 9.5, round(r, 1))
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
    await cuando('cierra'); await apunta_boca(); await cae(); await W(100); await g.screenshot(path=foto('jq1.png')); e = await J(E); ok('con la boca cerrada le rebota', e == [1, 0, 0] and await J("dbg().juego.niega") > 0, e)
    await cuando(); await apunta_boca(); await g.wait_for_function("dbg().juego.abierta", timeout=3000); await W(150); await g.screenshot(path=foto('jq2.png')); await cae(); e = await J(E); ok('gatillo: con la boca abierta se la come', e == [2, 1, 1], e)
    await cuando(); await apunta_boca(b='squeeze', k=.8); await cae(); e = await J(E); ok('agarre: un tiro suave también llega', e == [3, 2, 2], e)
    await cuando(); await apunta_boca(k=1.35); await cae(); e = await J(E); ok('y uno fuerte', e == [4, 3, 3], e); await g.wait_for_function("dbg().acto.t0!=null", timeout=2500); ok('tres seguidas: hace fiesta', True); await W(3500)
    await lanza('controller', 4, 1.5, -1); await cae(); e = await J(E); ok('lanzar a un lado falla y corta la racha', e == [5, 3, 0], e)
    await lanza('controller', 0, 0, 0); await W(700); e = await J(E); ok('soltarla sin lanzar solo la deja caer', e == [5, 3, 0], e)
    await ponte(-1.57); await W(3300); d = await J(REL); ok('en el nivel 1 se voltea hacia ti cuando caminas', abs(d) < .25, round(d, 2)); d = await J("(()=>{const D=dbg(),l=D.dolly.localToWorld(new D.T.Vector3(.8,0,-1.15));return D.R&&l?D.juego.caja.position.distanceTo(l):9})()"); ok('el tronco te sigue', d < 1.6, round(d, 2)); d = await J("""(()=>{const D=dbg(),p=D.juego.caja.position,v=p.clone(),g=D.juego.caja.rotation.y,L=[];for(let i=0;i<48;i++)for(const r of[6,9,12]){const a=i*Math.PI/24;D.juego.coloca({x:Math.sin(a)*r,z:Math.cos(a)*r},true);L.push(D.bosque.hueco(p.x,p.z))}p.copy(v);D.juego.caja.rotation.y=g;return[Math.min(...L),L.filter(h=>h<.42).length,L.length]})()"""); ok('el tronco no se mete en los arbustos', d[0] > .25, d)
    await pon(4); await cuando(); await apunta_boca(); await cae(); await W(100); ok('a las 5 pasa al nivel 2', await J("dbg().juego.nivel") == 2); await W(4500); await cuando(); await apunta_boca(); await cae(); e = await J(E); ok('nivel 2: apuntando a donde se mueve', e[1] == 6, e); await g.screenshot(path=foto('jq3.png'))
    await pon(9); await cuando(); await apunta_boca(); await cae(); await W(100); ok('a las 10 pasa al nivel 3', await J("dbg().juego.nivel") == 3); await W(5000); d = await J(REL); ok('te da el costado o la espalda', abs(d) > 1.2, round(d, 2)); await g.screenshot(path=foto('jq4.png'))
    e = await J(E); await cuando(); await apunta_boca(); await cae(); f = await J(E); ok('desde atrás o de lado no se puede', f[1] == e[1], f); await J("dbg().juego.tr=1"); await ponte(await J("dbg().turn")); await W(600); await cuando(); await apunta_boca(); await cae(); f = await J(E); ok('rodeándola sí se la come', f[1] == e[1] + 1, f); await g.screenshot(path=foto('jq5.png'))
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 230, i)
    await J("()=>{xrd.primaryInputMode='hand'}"); await W(1000); await W(3500); await J("dbg().juego.tr=1"); await ponte(await J("dbg().turn")); e = await J(E); await cuando(); await apunta_boca('hand'); await cae(); f = await J(E); ok('mano: pellizcar y lanzar', f[1] == e[1] + 1, f); await J("()=>{xrd.primaryInputMode='controller'}"); await W(700)
    ok('apuntar a Terminar', await apunta('controller', 'play')); await btn('trigger', 1); await btn('trigger', 0); ok('termina y quita las bellotas', await J("!dbg().juego.on&&dbg().juego.L.every(k=>!k.m.visible)"))
    await btn('trigger', 1); await btn('trigger', 0); await J("()=>{const o=xrd.controllers.right;o.quaternion.set(0,0,0,1)}"); await W(250); await btn('trigger', 1, 350); a = await J("dbg().juego.on&&dbg().hands.some(h=>h.bell)"); await J("()=>xrd.activeSession.end()"); await W(900); ok('salir de VR con una bellota en la mano', a and await J("!dbg().juego.on&&!dbg().musica.s&&dbg().hands.every(h=>!h.bell)")); await J("()=>xrd.controllers.right.updateButtonValue('trigger',0)")
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
