"""Controles del Quest en el bosque: velocidad fija, saltos, rodear jugando, bordes oscuros, giro suave y botón Rodear."""
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({fwd,velo,opt,stage,head,dolly,hands,panel,R,crew,now,T:THREE,acto,juego,sale,musica,mira,bosque,turn,ac});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true})"); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#vr'); await W(2300)
    await J("()=>{xrd.position.set(0,1.6,0);xrd.quaternion.set(0,0,0,1);xrd.controllers.left.position.set(-.25,1.1,-.3);xrd.controllers.right.position.set(.2,1.2,-.25);dbg().panel.fresh=true}"); await W(700)
    async def apunta(src, k):
        for n in range(6):
            await J("""([src,k,n])=>{const D=dbg(),T=D.T,o=src=='hand'?xrd.hands.right:xrd.controllers.right;if(!n){o.position.set(.2,1.2,-.25);o.quaternion.set(0,0,0,1);return}const h=D.hands.find(h=>h.side=='right'),a=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld),w=D.panel[k].getWorldPosition(new T.Vector3()).sub(a).normalize(),i=D.dolly.quaternion.clone().invert();d.applyQuaternion(i);w.applyQuaternion(i);const q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,w));o.quaternion.set(q.x,q.y,q.z,q.w)}""", [src, k, n]); await W(260)
        return await J("(k)=>dbg().hands.some(h=>h.over===dbg().panel[k])", k)
    async def btn(b, v, ms=250): await J(f"()=>xrd.controllers.right.updateButtonValue('{b}',{v})"); await W(ms)
    async def pal(m, x, y, ms):
        await J(f"()=>xrd.controllers.{m}.updateAxes('thumbstick',{x},{y})"); await W(ms); v = await J("[dbg().velo.k,dbg().velo.t]"); await J(f"()=>xrd.controllers.{m}.updateAxes('thumbstick',0,0)"); await W(300); return v
    # ángulo alrededor de la criatura, distancia, hacia dónde se mira, y cuánto se aparta la mirada de ella
    LUGAR = "(()=>{const D=dbg(),h=D.head,f=D.fwd,N=a=>Math.atan2(Math.sin(a),Math.cos(a)),m=Math.atan2(f.x,f.z);return[Math.atan2(h.x,h.z),Math.hypot(h.x,h.z),m,Math.abs(N(Math.atan2(-h.x,-h.z)-m))]})()"
    dif = lambda a, b: (a - b + 9.42478) % 6.28319 - 3.14159
    # velocidad: metros recorridos entre dos cuadros, con la palanca ya puesta
    async def velocidad(x, y):
        await J(f"()=>xrd.controllers.left.updateAxes('thumbstick',{x},{y})"); await W(150); v = await J("new Promise(k=>{const h=dbg().head,a=h.clone(),t=performance.now();setTimeout(()=>k(Math.hypot(h.x-a.x,h.z-a.z)/(performance.now()-t)*1000),700)})"); await J("()=>xrd.controllers.left.updateAxes('thumbstick',0,0)"); await W(200); return v
    v1, v2 = await velocidad(0, .45), await velocidad(0, 1); ok('dos velocidades fijas: andar y trotar', 1.2 < v1 < 1.6 and 2.5 < v2 < 3.1, (round(v1, 2), round(v2, 2)))
    a = await J(LUGAR); await pal('right', 1, 0, 250); b = await J(LUGAR); ok('fuera del juego: gira 30 grados sin moverte', abs(dif(b[2], a[2]) + .5236) < .03 and abs(dif(b[0], a[0])) < .01, round(dif(b[2], a[2]), 3)); await pal('right', -1, 0, 250)
    await J("dbg().juego.suerte=()=>1"); ok('apuntar a la tabla 2', await apunta('controller', 'play2')); await btn('trigger', 1); await btn('trigger', 0); await J("()=>{xrd.controllers.right.quaternion.set(0,0,0,1)}"); await W(300)
    a = await J(LUGAR); v = await pal('left', 1, 0, 1500); b = await J(LUGAR); ok('jugando: de lado camina en círculo, sin girar la vista', dif(b[0], a[0]) > .3 and abs(b[1] - a[1]) < .15 and abs(dif(b[2], a[2])) < .02, [round(x, 2) for x in a + b]); ok('al moverte se oscurecen los bordes', v[0] > .9, v); ok('y al parar se quitan', await J("dbg().velo.k") < .1)
    await J("()=>xrd.controllers.left.updateAxes('thumbstick',1,0)"); await W(300); await g.screenshot(path=foto('cq1.png')); await J("()=>xrd.controllers.left.updateAxes('thumbstick',0,0)")
    a = await J(LUGAR); await pal('left', 0, -1, 600); b = await J(LUGAR); ok('adelante te acerca', a[1] - b[1] > 1 and abs(dif(b[0], a[0])) < .03, (round(a[1], 1), round(b[1], 1))); await pal('left', 0, 1, 600)
    a = await J(LUGAR); await J("()=>xrd.controllers.right.updateAxes('thumbstick',1,0)"); p = await J("new Promise(k=>{let m=0,t=performance.now();(function f(){m=Math.max(m,dbg().velo.t);performance.now()-t<250?setTimeout(f,8):k(m)})()})"); await W(500); b = await J(LUGAR); ok('jugando: un salto de 30 grados alrededor, aunque la dejes apretada', abs(dif(b[0], a[0]) - .5236) < .06 and abs(b[1] - a[1]) < .35, (round(dif(b[0], a[0]), 3), round(b[1] - a[1], 2))); ok('con parpadeo corto', p > .5 and await J("dbg().velo.t") == 0, round(p, 2)); ok('y ella queda enfrente', b[3] < .6, round(b[3], 2)); await J("()=>xrd.controllers.right.updateAxes('thumbstick',0,0)"); await W(200)
    a = await J(LUGAR)
    for _ in range(6): await pal('right', 1, 0, 120)
    b = await J(LUGAR); ok('seis toques dan media vuelta', abs(abs(dif(b[0], a[0])) - 3.1416) < .3, round(dif(b[0], a[0]), 2)); await pal('right', -1, 0, 120); d = await J(LUGAR); ok('al otro lado regresa', dif(d[0], b[0]) < -.4, round(dif(d[0], b[0]), 2))
    await btn('squeeze', 1, 300); await pal('right', 1, 0, 150); ok('puedes rodearla con la bellota en la mano', await J("dbg().hands.some(h=>h.bell)")); await btn('squeeze', 0)
    ok('apuntar a Giro', await apunta('controller', 'modo')); await btn('trigger', 1); await btn('trigger', 0); ok('se guarda el giro suave', await J("JSON.parse(localStorage.ventana).suave===true")); await J("()=>{xrd.controllers.right.quaternion.set(0,0,0,1)}")
    a = await J(LUGAR); v = await pal('right', 1, 0, 1000); b = await J(LUGAR); ok('suave: la rodea a unos 30 grados por segundo, con bordes', .35 < dif(b[0], a[0]) < .75 and v[0] > .9, round(dif(b[0], a[0]), 2)); await J("dbg().opt.suave=false")
    # con las manos: el botón Rodear lleva hasta su frente en el nivel 3
    await J("()=>{const j=dbg().juego;j.comidas=10;j.nivel=3;xrd.primaryInputMode='hand'}"); await W(4500); n = 0; F = "(()=>{const D=dbg(),a=D.turn-Math.atan2(D.head.x,D.head.z);return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))})()"; x = await J(F)
    while await J(F) > .5 and n < 6:
        await J("dbg().juego.tr=1"); await apunta('hand', 'spin'); await J("()=>xrd.hands.right.updatePinchValue(1)"); await W(200); await J("()=>xrd.hands.right.updatePinchValue(0)"); await W(300); n += 1
    y = await J(F); ok('mano: Rodear te lleva a su frente', x > 1.2 and y <= .5 and n <= 5, (round(x, 2), round(y, 2), n)); await g.screenshot(path=foto('cq2.png'))
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 230, i)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
