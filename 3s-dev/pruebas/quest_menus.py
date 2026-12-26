"""Quest: cada botón de los letreros del bosque y del reino lleva a donde dice, y nada te saca de un juego sin querer."""
from comun import *
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>reino?.dentro;window.bos=()=>({reino,juego,now,hands,dolly,head,jugar,panel,opt,mode});", 1)
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true,tabla3:true,tabla4:true})")
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(content_type='text/html', body=html)); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg()?.rosa.c", timeout=20000); await W(300); await g.click('#vr'); await W(1800)
    await J("()=>{xrd.position.set(0,1.5,0);xrd.controllers.left.position.set(-.2,1.1,-.2);xrd.controllers.right.position.set(.2,1.1,-.2)}")
    # se para frente al letrero del mundo en que está, apunta al botón y aprieta
    async def aprieta(k, veces=1):
        await J("""k=>{const B=bos(),r=B.reino.on,D=r?dbg():B,T=THREE,m=r?D.letrero[k]:B.panel.en[0][k];window.M=m;m.updateWorldMatrix(true,false);const p=m.getWorldPosition(new T.Vector3()),n=new T.Vector3(0,0,1).transformDirection(m.matrixWorld);D.dolly.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(n.x,n.z));D.dolly.position.set(p.x+n.x*1.1,0,p.z+n.z*1.1);xrd.controllers.right.quaternion.set(0,0,0,1)}""", k); await W(200)
        for n in range(4): await J("""()=>{const D=bos().reino.on?dbg():bos(),T=THREE,o=xrd.controllers.right,h=D.hands.find(h=>h.side==='right'),i=D.dolly.quaternion.clone().invert(),p=new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld),v=M.getWorldPosition(new T.Vector3()).sub(p).normalize().applyQuaternion(i),a=new T.Vector3(0,0,-1).transformDirection(h.aim.matrixWorld).applyQuaternion(i),q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(a,v));o.quaternion.set(q.x,q.y,q.z,q.w)}"""); await W(90)
        for n in range(veces): await J("()=>xrd.controllers.right.updateButtonValue('trigger',1)"); await W(110); await J("()=>xrd.controllers.right.updateButtonValue('trigger',0)"); await W(160)
    donde = lambda: J("(()=>{const B=bos();return B.reino.on?'reino '+dbg().J.tabla+(['count','run'].includes(dbg().J.st)?' juega':' libre'):'bosque '+(B.juego.on?B.juego.tabla+' juega':'libre')})()")
    async def va(nombre, k, espera, veces=1): await aprieta(k, veces); d = await donde(); ok(nombre, d == espera, d)
    await va('bosque: Stage 1', 'play', 'bosque 1 juega'); await va('bosque: a mitad de juego, un toque en Stage 2 no lo corta', 'play2', 'bosque 1 juega'); await W(3100); await va('bosque: dos toques, sí', 'play2', 'bosque 2 juega', 2); await va('bosque: End game', 'play2', 'bosque libre', 2)
    await va('bosque: Stage 3', 'play3', 'reino 3 juega'); await va('reino: un toque en Forest no te saca', 'bosque', 'reino 3 juega'); await W(3100); await va('reino: un toque en Exit tampoco', 'out', 'reino 3 juega'); await W(3100); await va('reino: Stage 4', 't4', 'reino 4 juega', 2); await va('reino: End game', 'play', 'reino 4 libre', 2); await va('reino: Play repite la misma tabla', 'play', 'reino 4 juega'); await va('reino: End game otra vez', 'play', 'reino 4 libre', 2)
    await va('reino: Stage 3', 't3', 'reino 3 juega'); await va('reino: Forest, con dos toques', 'bosque', 'bosque libre', 2); await va('bosque: Stage 4', 'play4', 'reino 4 juega'); 
    M = "[bos().opt.mus!==false,bos().opt.snd!==false]"
    async def ajustes(d, sigue):
        await aprieta('mus'); a = await J(M); await aprieta('mus'); b = await J(M); await aprieta('snd'); e = await J(M); await aprieta('snd'); f = await J(M); ok(d + ': Music y Sound se apagan por separado, a la primera y sin cortar el juego', [a, b, e, f] == [[False, True], [True, True], [True, False], [True, True]] and await donde() == sigue, [a, b, e, f], await donde())
    await ajustes('reino', 'reino 4 juega'); await aprieta('bosque', 2); await aprieta('play'); await ajustes('bosque', 'bosque 1 juega'); await va('bosque: a la 4 otra vez', 'play4', 'reino 4 juega', 2)
    # la tabla 4 termina, ganes o pierdas, y te quedas en el reino
    await g.wait_for_function("dbg().J.st==='run'", timeout=9000); await J("()=>{dbg().J.prox=999;dbg().J.t=.1}"); await W(7500); ok('ganar la 4 te deja en el reino', await J("dbg().J.st") == 'win' and await donde() == 'reino 4 libre', await donde()); await va('y Play la repite', 'play', 'reino 4 juega'); await g.wait_for_function("dbg().J.st==='run'", timeout=9000); await J("()=>{dbg().tumba();dbg().J.prox=999;dbg().J.t=.1}"); await W(7000); ok('perder la 4 también', await J("dbg().J.st") == 'lose' and await donde() == 'reino 4 libre', await donde())
    # apuntar a la verde con el letrero detrás no lo toca
    await va('reino: Again', 'play', 'reino 4 juega'); await g.wait_for_function("dbg().J.st==='run'", timeout=9000)
    r = await J("()=>{const D=dbg(),T=THREE,b=D.letrero.bosque.getWorldPosition(new T.Vector3()),n=new T.Vector3(0,0,1).transformDirection(D.letrero.bosque.matrixWorld),o=b.clone().addScaledVector(n,1.6).setY(1.1),y=new T.Ray(o,b.clone().sub(o).normalize());D.verde.p.set(9,0,9);const a=D.delante(y,b.distanceTo(o));D.verde.p.copy(b).addScaledVector(n,.6).setY(0);return[a,D.delante(y,b.distanceTo(o))]}"); ok('con la verde delante, el letrero no recibe el gatillo', r == [False, True], r)
    await J("()=>{dbg().verde.p.set(2.2,0,-1.2)}"); await aprieta('out', 2); await W(900); ok('Exit, con dos toques, sale de VR', await J("!xrd.activeSession&&!document.getElementById('card').hidden"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'quest')
