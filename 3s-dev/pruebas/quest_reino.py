"""Quest en el reino de helado: entrar, tomar piezas de cerca y de lejos, encajarlas, moverse, ganar, perder y salir."""
import math
from comun import *
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout
    html = leer('3s/reino/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({J,rosa,huecos,piezas,hands,head,fwd,dolly,R,T,letrero,puestas,tumba,velo,elige,vuela,S,C,ac});", 1)
    await g.route('**/3s/reino/', lambda r: r.fulfill(content_type='text/html', body=html)); await g.goto(f'http://localhost:{PORT}/3s/reino/'); await g.wait_for_function("!!dbg().rosa.c", timeout=20000); await W(400); await g.screenshot(path=foto('rq0.png'))
    await g.click('#vr'); await W(2000); ok('entra en VR', await J("!!xrd.activeSession"))
    await J("()=>{xrd.position.set(0,1.5,0);xrd.quaternion.set(-.17,0,0,.985);xrd.controllers.left.position.set(-.2,1.05,-.32);xrd.controllers.right.position.set(.2,1.05,-.32)}"); await W(400)
    ok('ves tus dos patitas', await J("dbg().hands.length===2&&dbg().hands.every(h=>h.pata.visible)")); await g.screenshot(path=foto('rq1.png'))
    btn = lambda m, b, v: J(f"()=>xrd.controllers.{m}.updateButtonValue('{b}',{v})")
    async def apunta(expr):       # gira la mano derecha hasta apuntar a un punto del mundo
        for n in range(6): await J("""([e,n])=>{const D=dbg(),T=D.T,o=xrd.controllers.right,w=eval(e).clone(),h=D.hands.find(h=>h.side==='right');if(!n){o.quaternion.set(0,0,0,1);return}const i=D.dolly.quaternion.clone().invert(),d=h.ray.direction.clone().applyQuaternion(i),v=w.sub(h.ray.origin).normalize().applyQuaternion(i),q=new T.Quaternion(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w).premultiply(new T.Quaternion().setFromUnitVectors(d,v));o.quaternion.set(q.x,q.y,q.z,q.w)}""", [expr, n]); await W(110)
    BOT = "dbg().letrero.play.getWorldPosition(new T.Vector3())".replace('T.', 'THREE.')
    await apunta(BOT); ok('apuntar a Play', await J("dbg().hands.some(h=>h.over===dbg().letrero.play)")); await g.screenshot(path=foto('rq2.png')); await btn('right', 'trigger', 1); await W(120); await btn('right', 'trigger', 0); ok('empieza la cuenta', await J("dbg().J.st") == 'count')
    await g.wait_for_function("dbg().J.st==='run'", timeout=6000); await g.wait_for_function("dbg().rosa.fase==='avisa'", timeout=6000); ok('avisa antes de saltar', await J("dbg().puestas()") == 14); await g.wait_for_function("dbg().rosa.fase==='salta'", timeout=3000); await W(330); await g.screenshot(path=foto('rq3.png')); await g.wait_for_function("dbg().rosa.fase==='rie'", timeout=3000)
    ok('al principio tumba una pieza', await J("dbg().puestas()") == 13); await J("()=>{dbg().J.prox=999}"); await W(2300); ok('la pieza queda en el suelo, a la vista', await J("(()=>{const D=dbg(),k=D.piezas.find(k=>k.st==='suelo');if(!k)return false;const d=Math.hypot(k.p.x,k.p.z);return d>.9&&d<2&&k.p.y<.3})()"), await J("dbg().piezas.filter(k=>k.st!=='puesta').map(k=>[k.st,k.tipo,...k.p.toArray().map(v=>+v.toFixed(2))])"))
    SU = "dbg().piezas.find(k=>k.st==='suelo').p"
    await apunta(SU); ok('se puede señalar de lejos', await J("dbg().hands.some(h=>h.mira)")); await btn('right', 'trigger', 1); await W(500); ok('el gatillo la trae a la patita', await J("dbg().hands.some(h=>h.tiene&&h.tiene.p.distanceTo(h.pos)<.6)"))
    HU = "dbg().huecos.find(h=>!h.k).p"; await apunta(HU); await W(200); await g.screenshot(path=foto('rq4.png')); ok('el hueco que le toca se ilumina', await J("dbg().hands.some(h=>h.hueco&&!h.hueco.k)")); await btn('right', 'trigger', 0); await W(500); ok('al soltar, encaja sola', await J("dbg().puestas()") == 14)
    # agarre, mano cerca de la pieza y del hueco
    await J("()=>{const D=dbg();D.J.suerte=()=>0;D.tumba()}"); await W(2300); await apunta(SU); await btn('right', 'squeeze', 1); await W(400); ok('el botón de agarre también', await J("dbg().hands.some(h=>h.tiene)")); await J("()=>{const o=xrd.controllers.right;o.quaternion.set(0,.7,0,.7)}"); await W(300); await btn('right', 'squeeze', 0); await W(1500); ok('soltarla lejos del hueco la deja caer', await J("dbg().puestas()") == 13)
    # lo de arriba espera a lo de abajo
    r = await J("(()=>{const D=dbg(),q=n=>D.huecos.find(h=>h.tipo===n),s=n=>{const h=q(n),k=h.k;if(k){h.k=null;k.h=null;k.st='suelo';k.p.set(1.2,.1,.6)}return D.piezas.find(k=>k.tipo===n)};const c=s('cereza'),b=s('bola3');c.p.copy(q('cereza').p);const a=!!D.elige(c);b.p.copy(q('bola3').p);const e=!!D.elige(b);c.p.set(1.2,.1,.9);b.p.set(1.3,.2,.4);return[a,e]})()"); ok('la cereza espera a la bola de abajo', r == [False, True], r)
    # palancas
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,1.3);D.dolly.quaternion.identity()}"); await W(200); eje = lambda m, x, y: J(f"()=>xrd.controllers.{m}.updateAxes('thumbstick',{x},{y})"); H = "[dbg().head.x,dbg().head.z]"
    await eje('left', 0, -1); await W(1500); await eje('left', 0, 0); a = await J(H); ok('caminar no atraviesa el castillo', math.hypot(*a) > .95, a); await eje('left', 0, 1); await W(2500); await eje('left', 0, 0); a = await J(H); ok('ni te saca del reino', 2.6 < math.hypot(*a) < 3.3, a)
    a = await J("Math.atan2(dbg().fwd.x,dbg().fwd.z)"); p = await J(H); await eje('right', 1, 0); await W(600); await eje('right', 0, 0); await W(150); b = await J("Math.atan2(dbg().fwd.x,dbg().fwd.z)"); q = await J(H); ok('girar gira sin moverte', .5 < abs((b - a + 9.42478) % 6.28319 - 3.14159) < 1.8 and math.dist(p, q) < .05); await W(400); ok('los bordes oscuros se quitan', await J("dbg().velo.k") < .1)
    # manos sin control
    await J("()=>{const D=dbg();D.dolly.position.set(0,0,1.3);D.dolly.quaternion.identity();xrd.primaryInputMode='hand'}"); await W(1500); ok('con las manos también hay patitas', await J("dbg().hands.filter(h=>h.src?.hand&&h.pata.visible).length") == 2); await J("()=>{xrd.primaryInputMode='controller'}"); await W(800)
    # final cansada y ganar
    await J("()=>{const D=dbg();D.J.t=9.5}"); await W(1500); ok('al final se cansa', await J("dbg().rosa.fase") == 'cansada'); await J("()=>{const D=dbg();for(const n of['bola3','cereza',null]){for(const k of D.piezas)if(k.st!=='puesta'&&k.st!=='vuela'&&(!n||k.tipo===n)){const h=D.huecos.find(h=>!h.k&&h.tipo===k.tipo);if(h&&(!h.base||h.base.k))D.vuela(k,h)}}}"); await W(500); await J("()=>{const D=dbg();for(const k of D.piezas)if(k.st!=='puesta'){const h=D.huecos.find(h=>!h.k&&h.tipo===k.tipo);if(h)D.vuela(k,h)}}"); await W(700); ok('castillo completo: ganas', await J("dbg().J.st") == 'win', await J("dbg().puestas()")); await W(900); await g.screenshot(path=foto('rq5.png'))
    # perder
    await apunta(BOT); await btn('right', 'trigger', 1); await W(120); await btn('right', 'trigger', 0); await g.wait_for_function("dbg().J.st==='run'", timeout=6000); await J("()=>{const D=dbg();D.tumba();D.tumba();D.J.t=.2}"); await W(700); ok('si falta algo, no ganas, y te dice cuánto', await J("dbg().J.st==='lose'&&dbg().J.logro===12"), await J("[dbg().J.st,dbg().J.logro]"))
    i = await J("[dbg().R.info.render.triangles,dbg().R.info.render.calls]"); ok('peso razonable', i[0] < 850000 and i[1] < 250, i)
    await J("()=>xrd.activeSession.end()"); await W(700); ok('salir deja todo en orden', await J("dbg().J.st==='idle'&&dbg().puestas()===14&&!document.getElementById('card').hidden"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'quest')
