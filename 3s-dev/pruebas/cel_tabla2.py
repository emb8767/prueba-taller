"""Bellotas en el celular, tabla 2 (verde): levanta la mano, atrapa la bellota, se pierde la racha; ganar."""
import math
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({crew,R,C,orb,acto,musica,juego,now,turn,mira,T:THREE});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []; n = f'{VW}x{VH}'
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true})"); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#touch'); await W(500)
    cabe = "(()=>[...document.querySelectorAll('#row button')].filter(b=>!b.hidden).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1}))()"
    ok('con la tabla 2 guardada, sale la verde y sin candado', await J("dbg().now==='verde'&&document.getElementById('play2').textContent==='Stage 2'")); await J("dbg().juego.suerte=()=>1"); await g.click('#play2'); await W(700)
    PX = "(v,D)=>{v=v.clone().project(D.C);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"
    LUGAR = f"()=>{{const D=dbg();return({PX})(D.juego.lista.p,D)}}"; BOCA = f"()=>{{const D=dbg();return({PX})(D.juego.boca,D)}}"
    cdp = await c.new_cdp_session(g); toque = lambda t, pts: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': pts})
    # espera el momento, y desliza hacia la boca (o girado unos grados)
    async def lanza(cuando='abre', grados=0, largo=.2, ms=120):
        cond = {'abre': "(j.fase==='aviso'&&j.tf>.35||j.fase==='abierta'&&j.tf<.3)", 'cierra': "j.fase==='cerrada'&&j.tf<.3", 'ya': 'true'}[cuando]
        await g.wait_for_function(f"(()=>{{const j=dbg().juego;return j.lista&&j.lista.t>.3&&{cond}}})()", timeout=9000, polling=30)
        (x, y), (bx, by) = await J(LUGAR), await J(BOCA); a = math.atan2(bx - x, y - by) + math.radians(grados); dx, dy = math.sin(a) * VH * largo, -math.cos(a) * VH * largo
        await toque('touchStart', [{'x': x, 'y': y}]); t0 = await J("performance.now()")
        while True:
            k = min(1, (await J("performance.now()") - t0) / ms); await toque('touchMove', [{'x': x + dx * k, 'y': y + dy * k}])
            if k >= 1: break
            await W(8)
        await toque('touchEnd', [])
    async def cae(): await g.wait_for_function("dbg().juego.L.every(k=>k.st!=='vuela'||k.fallo)", timeout=9000)
    await J("dbg().juego.tOro=1e9")                       # sin doradas al azar: se prueban aparte
    E = "()=>{const j=dbg().juego;return[j.lanzadas,j.comidas,j.seguidas]}"; pon = lambda n: J("(n)=>{const j=dbg().juego;j.comidas=n;j.seguidas=0}", n)
    TXT = "document.getElementById('stat').textContent"
    await lanza(); await cae(); await lanza(); await cae(); e = await J(E); ok('sin la mano arriba come igual', e == [2, 2, 2] and await J("dbg().juego.tabla===2"), e)
    await J("dbg().juego.suerte=()=>0"); await g.wait_for_function("dbg().juego.arriba>0&&dbg().juego.mano>.8", timeout=9000, polling=30); await g.screenshot(path=foto(f't1_{n}.png')); ok('levanta la mano antes de abrir la boca', await J("dbg().juego.fase==='aviso'"))
    await lanza('ya'); await g.wait_for_function("dbg().juego.L.some(k=>k.st==='presa')", timeout=4000); await g.screenshot(path=foto(f't2_{n}.png')); await W(450); await g.screenshot(path=foto(f't3_{n}.png')); f = await J(E); ok('con la mano arriba la atrapa: pierdes la racha, no los puntos', f == [3, 2, 0], f); ok('y lo explica', 'Caught!' in await J(TXT), await J(TXT))
    await W(1500); ok('la bellota atrapada desaparece', await J("dbg().juego.L.every(k=>k.st!=='presa')&&dbg().juego.guarda===0"))
    await g.wait_for_function("dbg().juego.arriba>0", timeout=9000, polling=30); await g.wait_for_function("dbg().juego.fase==='abierta'&&dbg().juego.arriba<.25", timeout=9000, polling=20); await lanza('ya'); await cae(); f = await J(E); ok('si esperas a que la baje, se la come', f == [4, 3, 1], f)
    await pon(5); await J("dbg().juego.nivel=2"); await g.wait_for_function("dbg().juego.arriba>0&&dbg().juego.fase==='aviso'&&dbg().juego.tf>.3", timeout=9000, polling=30); await lanza('ya'); await cae(); await W(100); await g.screenshot(path=foto(f't4_{n}.png')); f = await J("[dbg().juego.comidas,dbg().juego.nivel]"); ok('al atraparla no bajan puntos ni nivel', f == [5, 2], f); await W(1800)
    await J("dbg().juego.suerte=()=>1"); await J("()=>{const D=dbg();D.juego.tr=0;D.juego.oro={i:1,t:10};D.orb.yaw=0;D.orb.vy=0}"); await W(500); await g.screenshot(path=foto(f't6_{n}.png')); a = await J("!!dbg().juego.lista?.oro"); await J("dbg().orb.yaw=2.0944"); await W(400); ok('la dorada se toma frente a su canasta', not a and await J("!!dbg().juego.lista?.oro")); ok('el mensaje lo dice', 'golden' in await J("document.getElementById('stat').textContent")); await g.screenshot(path=foto(f't7_{n}.png'))
    await W(1500); e = await J(E); await J("()=>{const j=dbg().juego;if(j.oro)j.oro.t=10}"); await lanza(); await cae(); f = await J(E); ok('la dorada vale 2', f[1] == e[1] + 2, (e, f)); await J("dbg().juego.tOro=99")
    await W(2500); await pon(14); await lanza(); await cae(); await W(200); ok('con 15 puntos gana', await J("dbg().juego.fin") and 'You beat Stage 2!' in await J(TXT)); await W(1700); d = await J("(()=>{const D=dbg(),a=Math.atan2(D.C.position.x,D.C.position.z)-D.turn;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))})()"); ok('celebra de frente', d < .2, round(d, 2)); await g.screenshot(path=foto(f't5_{n}.png')); await W(900); ok('al ganar no salen más bellotas', await J("dbg().juego.on&&!dbg().juego.lista")); await g.wait_for_function("document.getElementById('stat').textContent.startsWith('Stage 3')", timeout=8000); await W(900); await g.screenshot(path=foto(f't8_{n}.png')); ok('pasa sola a la tabla 3, en el reino', await J("!dbg().juego.on&&JSON.parse(localStorage.ventana).tabla3")); await J("()=>document.getElementById('stop').click()"); await W(300); await J("()=>document.getElementById('touch').click()"); await W(300); await J("()=>document.getElementById('play').click()"); await W(300)
    await J("()=>{document.getElementById('play').click()}"); await W(200); await J("()=>{document.getElementById('play').click()}"); await W(300); ok('Terminar y volver a la tabla 1', await J("dbg().now==='rosada'&&dbg().juego.on&&dbg().juego.tabla===1&&dbg().juego.comidas===0&&!dbg().juego.fin"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
