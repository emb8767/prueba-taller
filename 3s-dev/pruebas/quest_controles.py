"""Quest en el bosque: avanzar y girar por pasos (sin deslizar la imagen) o fluido, canastas y letreros fijos, tomar bellotas solo junto a una canasta, camino libre y dorada."""
import math
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({opt,fwd,velo,stage,bosque,juego,head,dolly,hands,panel,R,crew,now,T:THREE,acto,sale,musica,mira,bosque,turn,ac});", 1)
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
    LUGAR = "(()=>{const D=dbg(),h=D.head,f=D.fwd;return[h.x,h.z,Math.atan2(f.x,f.z)]})()"; dif = lambda a, b: (a - b + 9.42478) % 6.28319 - 3.14159
    pon = lambda m, x, y: J(f"()=>xrd.controllers.{m}.updateAxes('thumbstick',{x},{y})")
    async def ponte(ang, r=9): await J("([a,r])=>{const D=dbg();xrd.position.set(0,1.6,0);D.dolly.position.set(Math.sin(a)*r,0,Math.cos(a)*r);D.dolly.rotation.set(0,a,0)}", [ang, r]); await W(300)
    FIJO = "JSON.stringify([dbg().juego.canastas.map(q=>q.m.position.toArray().map(v=>+v.toFixed(3))),dbg().panel.children.map(g=>[...g.position.toArray(),g.rotation.y].map(v=>+v.toFixed(3)))])"
    ok('tres canastas y tres letreros, sin botones de girar', await J("dbg().juego.canastas.length===3&&dbg().panel.children.length===3&&!dbg().panel.spin&&!dbg().panel.modo")); fijo = await J(FIJO); await g.screenshot(path=foto('cq0.png'))
    # contra el mareo: de entrada la imagen nunca se desliza sola, solo da pasos separados, con un parpadeo al avanzar
    GRABA = "new Promise(k=>{const L=[];let n=0;xrd.activeSession.requestAnimationFrame(function f(t){const D=dbg(),v=D.fwd,h=D.head;L.push([t,h.x,h.z,Math.atan2(v.x,v.z),D.velo.t,D.velo.k,h.y-D.bosque.alt(h.x,h.z)]);t-L[0][0]<2000?xrd.activeSession.requestAnimationFrame(f):k(L)})})"
    await ponte(0); await pon('left', 0, 1); G = await J(GRABA); await pon('left', 0, 0); await W(500); d = [math.hypot(q[1] - p[1], q[2] - p[2]) for p, q in zip(G, G[1:])]; s = [i for i, x in enumerate(d) if x > .001]; t = [G[i + 1][0] for i in s]
    ok('de entrada se avanza por pasos, y entre ellos la imagen queda quieta', 3 <= len(s) <= 6 and all(1 < d[i] < 1.2 for i in s), [round(d[i], 2) for i in s]); ok('menos de tres parpadeos por segundo, y cada paso va tapado', min(b - a for a, b in zip(t, t[1:])) > 380 and all(G[i + 1][4] > .5 for i in s) and all(q[5] < .01 for q in G), [round(b - a) for a, b in zip(t, t[1:])]); ok('el parpadeo se quita', await J("dbg().velo.t") == 0 and not await J("dbg().velo.m.visible"))
    a = await J(LUGAR); await pon('right', 1, 0); G = await J(GRABA); await pon('right', 0, 0); await W(200); b = await J(LUGAR); x = dif(a[2], b[2]); ok('un empujón gira 30 grados de una vez, aunque lo sostengas, sin moverte', abs(x - math.pi / 6) < .01 and len([1 for p, q in zip(G, G[1:]) if abs(dif(p[3], q[3])) > .001]) <= 1 and math.dist(a[:2], b[:2]) < .01, round(math.degrees(x), 1))
    await pon('right', -1, 0); await W(200); await pon('right', 0, 0); await W(200); ok('el siguiente empujón, al otro lado, regresa', abs(dif((await J(LUGAR))[2], a[2])) < .01)
    async def clic(): await J("()=>xrd.controllers.right.updateButtonValue('thumbstick',1)"); await W(250); await J("()=>xrd.controllers.right.updateButtonValue('thumbstick',0)"); await W(150)
    await clic(); ok('un clic en la palanca derecha pasa a fluido y se recuerda', await J("dbg().opt.libre===true&&JSON.parse(localStorage.ventana).libre===true")); await clic(); ok('otro clic regresa a los pasos', await J("dbg().opt.libre===false")); await clic(); await ponte(0)
    # fluido: muchos giros pequeños y parejos, no saltos
    a = await J(LUGAR); await pon('right', 1, 0); await W(200); G = await J("new Promise(k=>{const L=[];let n=0;xrd.activeSession.requestAnimationFrame(function f(t){const v=dbg().fwd;L.push([t,Math.atan2(v.x,v.z)]);++n<40?xrd.activeSession.requestAnimationFrame(f):k(L)})})"); await pon('right', 0, 0); await W(200); b = await J(LUGAR)
    pasos = [abs(dif(G[k + 1][1], G[k][1])) for k in range(39)]; vel = sum(pasos) / (G[-1][0] - G[0][0]) * 1000; ok('girar es fluido y parejo', max(pasos) < .1 and 1.5 < vel < 2, (round(max(pasos), 3), round(vel, 2))); ok('al girar no te mueves de lugar', abs(a[0] - b[0]) + abs(a[1] - b[1]) < .05)
    await ponte(0); a = await J(LUGAR); await pon('left', 0, 1); await W(1000); v = await J("dbg().velo.k"); await pon('left', 0, 0); await W(250); b = await J(LUGAR); ok('caminar: hacia donde miras, unos 2.8 metros por segundo', 2.2 < b[1] - a[1] < 3.6 and abs(b[0] - a[0]) < .3, round(b[1] - a[1], 2)); ok('bordes algo oscuros al moverte, y se quitan', v > .9 and await J("dbg().velo.k") < .1)
    # el camino en círculo está libre: se recorre entero sin que nada empuje
    r = await J("(()=>{const D=dbg(),v=new D.T.Vector3();let m=0;for(let i=0;i<360;i++){const a=i*Math.PI/180;v.set(Math.sin(a)*9,0,Math.cos(a)*9);D.bosque.libre(v);m=Math.max(m,Math.hypot(v.x-Math.sin(a)*9,v.z-Math.cos(a)*9))}return m})()"); ok('el camino entre canastas está libre', r < .05, round(r, 2))
    await ponte(0); await J("dbg().juego.suerte=()=>1"); ok('apuntar a la tabla 2 en el letrero', await apunta('controller', 'play2')); await btn('trigger', 1); await btn('trigger', 0); await J("()=>{xrd.controllers.right.quaternion.set(0,0,0,1);dbg().juego.tOro=99}"); await W(300); ok('empieza', await J("dbg().juego.on"))
    TOMA = "dbg().hands.some(h=>h.bell)"
    for k in range(3):
        await ponte(k * 2.0944); await btn('squeeze', 1, 300); x = await J(TOMA); await btn('squeeze', 0, 200)
        if k == 1: await g.screenshot(path=foto('cq1.png'))
        ok(f'canasta {k + 1}: te da una bellota', x)
    await ponte(1.0472); await btn('squeeze', 1, 300); ok('lejos de las canastas no', not await J(TOMA)); await btn('squeeze', 0, 200)
    await ponte(0); await btn('squeeze', 1, 200); await pon('left', 1, 0); await W(1200); await pon('left', 0, 0); ok('puedes caminar con la bellota en la mano', await J(TOMA)); await btn('squeeze', 0, 200); ok('canastas y letreros no se movieron nunca', await J(FIJO) == fijo)
    # lo que llevas en la mano da el paso y el giro contigo, y no sale disparado
    await clic(); await ponte(0); await btn('squeeze', 1, 600); CON = "(()=>{const h=dbg().hands.find(h=>h.bell);return h?h.bell.p.distanceTo(h.grip.getWorldPosition(new(dbg().T.Vector3)())):99})()"; a = await J(CON); m = 0
    for q in (('left', 0, 1), ('right', 1, 0)): await pon(*q); m = max(m, await J("new Promise(k=>{let m=0,n=0;xrd.activeSession.requestAnimationFrame(function f(){m=Math.max(m,%s);++n<25?xrd.activeSession.requestAnimationFrame(f):k(m)})})" % CON)); await pon(q[0], 0, 0); await W(450)
    ok('la bellota da el paso contigo', m < a + .1, (round(a, 2), round(m, 2))); await btn('squeeze', 0, 200); await clic()
    # dorada
    await ponte(0); await J("()=>{const j=dbg().juego;j.oro={i:0,t:10}}"); await W(700); await g.screenshot(path=foto('cq2.png')); await btn('squeeze', 1, 350); ok('la dorada se toma de su canasta', await J("dbg().hands.some(h=>h.bell?.oro)&&!dbg().juego.oro")); await g.screenshot(path=foto('cq3.png')); await J("()=>{const k=dbg().hands.find(h=>h.bell).bell;k.oroT=.1}"); await W(400); ok('si tardas, se vuelve normal', await J("dbg().hands.some(h=>h.bell&&!h.bell.oro)")); await btn('squeeze', 0, 200)
    await J("()=>{const j=dbg().juego;j.oro={i:1,t:.2}}"); await W(500); ok('en la canasta también se acaba', await J("!dbg().juego.oro&&dbg().juego.tOro>8"))
    # nivel 3: siempre mira hacia una canasta, y si esperas cambia
    await J("()=>{const j=dbg().juego;j.comidas=10;j.nivel=3;j.rumbo=j.sitio=null}"); await W(4500); H = "(()=>{const D=dbg(),N=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return D.bosque.sitios.map(q=>N(D.turn-q.a))})()"; h = await J(H); s1 = await J("dbg().juego.sitio"); ok('nivel 3: mira hacia otra canasta', min(h) < .15 and h[0] > 1.8, [round(x, 2) for x in h]); await J("dbg().juego.tr=99"); await W(4500); h = await J(H); ok('si esperas, cambia de canasta', min(h) < .15 and await J("dbg().juego.sitio") != s1, [round(x, 2) for x in h])
    for k in (1, 2): await ponte(k * 2.0944); await g.screenshot(path=foto(f'cq{k + 3}.png'))
    await ponte(2.0944); await J("()=>{const D=dbg();window.L0=D.panel.play;Object.assign(D.panel,D.panel.en[1])}"); ok('el letrero de otra canasta también sirve', await apunta('controller', 'play2')); await btn('trigger', 1); await btn('trigger', 0); await btn('trigger', 1); await btn('trigger', 0); ok('Terminar', await J("!dbg().juego.on"))
    await ponte(2.0944); await J("()=>{const D=dbg();Object.assign(D.panel,D.panel.en[2])}"); ok('un letrero lejano no se toca sin querer', not await apunta('controller', 'out')); await J("()=>xrd.controllers.right.quaternion.set(0,0,0,1)")
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 250, i)
    print('altura en metros:', await J("(()=>{const D=dbg(),o={};for(const n in D.crew){const b=new D.T.Box3().setFromObject(D.crew[n]);o[n]=+(b.max.y-b.min.y).toFixed(1)}return JSON.stringify(o)})()"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'quest')
