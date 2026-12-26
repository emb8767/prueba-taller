"""Bellotas en el celular, tabla 1 (rosada): lanzar con el dedo, boca abierta o cerrada, racha, niveles 1 a 3, rodearla, 15 puntos y pasar a la tabla 2."""
import math
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({crew,R,C,orb,acto,musica,juego,now,turn,mira,T:THREE});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []; n = f'{VW}x{VH}'
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#touch'); await W(500)
    cabe = "(()=>[...document.querySelectorAll('#row button')].filter(b=>!b.hidden).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1}))()"
    ok('los botones caben', await J(cabe)); ok('empieza la rosada y la tabla 2 está cerrada', await J("dbg().now==='rosada'&&document.getElementById('swap').hidden&&document.getElementById('play2').textContent.includes('locked')")); await g.screenshot(path=foto(f'j6_{n}.png')); await g.click('#play2'); await W(150); ok('la tabla 2 cerrada lo explica y no empieza', await J("!dbg().juego.on&&document.getElementById('stat').textContent.includes('Beat Stage 1 first')")); await g.click('#play'); await W(700); ok('empieza en el nivel 1', await J("dbg().juego.on&&!!dbg().juego.lista&&dbg().juego.nivel===1")); ok('los botones del juego caben', await J(cabe))
    PX = "(v,D)=>{v=v.clone().project(D.C);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"
    LUGAR = f"()=>{{const D=dbg();return({PX})(D.juego.lista.p,D)}}"; BOCA = f"()=>{{const D=dbg();return({PX})(D.juego.boca,D)}}"
    m = "(()=>{const m=dbg().musica;return[!!m.s,m.g?+m.g.gain.value.toFixed(2):0]})()"; await g.wait_for_function("!!dbg().musica.s", timeout=6000); await W(2200); a = await J(m); await J("()=>{document.getElementById('snd').click()}"); await W(500); b = await J(m); await J("()=>{document.getElementById('snd').click()}"); await W(500); d = await J(m); ok('suena la música y Silenciar la apaga', a[1] > .3 and b[1] < .02 and d[1] > .3, (a, b, d))
    p = await J(LUGAR); barra = await J("document.getElementById('bar').getBoundingClientRect().top"); ok('la bellota no queda bajo los botones', p[1] < barra - 5, ([round(v) for v in p], round(barra)))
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
    await lanza('cierra'); await cae(); ok('con la boca cerrada le rebota y dice que no', await J("dbg().juego.niega") > .3, await J("dbg().juego.niega")); await W(120); await g.screenshot(path=foto(f'j0_{n}.png')); e = await J(E); ok('y no cuenta', e == [1, 0, 0], e)
    await lanza(); await g.wait_for_function("dbg().juego.abierta", timeout=3000); await W(150); await g.screenshot(path=foto(f'j1_{n}.png')); await cae(); await W(120); await g.screenshot(path=foto(f'j2_{n}.png')); e = await J(E); ok('con la boca abierta se la come', e == [2, 1, 1], e)
    ok('dice el nivel', 'Stage 1 · Level 1 · 1 of 15.' in await J("document.getElementById('stat').textContent")); await lanza(grados=8); await cae(); await lanza(grados=-8, largo=.13); await cae(); e = await J(E); ok('nivel 1 perdona tiros poco torcidos', e == [4, 3, 3], e)
    await g.wait_for_function("dbg().acto.t0!=null", timeout=2500); ok('tres seguidas: hace fiesta', True); await W(3500)
    await lanza(grados=40); await cae(); e = await J(E); ok('un tiro muy de lado falla y corta la racha', e == [5, 3, 0], e)
    await lanza('ya', largo=.01, ms=300); await W(300); ok('casi sin mover no la lanza', (await J(E))[0] == 5)
    async def arrastra(px, pasos=8):
        x = VW * .5 - px / 2; await toque('touchStart', [{'x': x, 'y': VH * .2}])
        for i in range(1, pasos + 1): await toque('touchMove', [{'x': x + px * i / pasos, 'y': VH * .2}]); await W(16)
        await W(120); await toque('touchEnd', [])
    a = await J("dbg().orb.yaw"); await arrastra(VW * .45); ok('arrastrar lejos de la bellota la rodea', abs(await J("dbg().orb.yaw") - a) > .5)
    D = "(()=>{const D=dbg(),a=Math.atan2(D.C.position.x,D.C.position.z)-D.turn;return Math.atan2(Math.sin(a),Math.cos(a))})()"
    await W(3000); d = await J(D); ok('en el nivel 1 se voltea hacia ti', abs(d) < .15, round(d, 2)); s = await J(BOCA); await toque('touchStart', [{'x': s[0], 'y': s[1]}]); await toque('touchEnd', []); await W(500); ok('tocarla durante el juego no le abre la boca', await J("dbg().acto.t0==null"))
    await pon(4); await lanza(); await cae(); await W(100); ok('a las 5 pasa al nivel 2', await J("dbg().juego.nivel") == 2 and 'Level 2' in await J("document.getElementById('stat').textContent")); await W(4800)
    giros = []
    for _ in range(3): await g.wait_for_function("dbg().juego.fase==='abierta'&&dbg().juego.tf>.3", timeout=8000, polling=30); giros.append(await J("dbg().crew.rosada.rotation.y")); await g.wait_for_function("dbg().juego.fase==='cerrada'", timeout=5000)
    await g.screenshot(path=foto(f'j3_{n}.png')); ok('se mueve de un lado a otro', max(giros) > .2 and min(giros) < -.2, [round(v, 2) for v in giros])
    e = await J(E); await lanza(grados=16); await cae(); f = await J(E); ok('nivel 2: un tiro torcido ya no llega', f[1] == e[1], f); await lanza(); await cae(); f = await J(E); ok('nivel 2: apuntando a la boca sí', f[1] == e[1] + 1, f)
    await pon(9); await lanza(); await cae(); await W(100); ok('a las 10 pasa al nivel 3', await J("dbg().juego.nivel") == 3); await W(5000); d = await J(D); ok('te da el costado o la espalda', abs(d) > 1.2, round(d, 2)); await g.screenshot(path=foto(f'j4_{n}.png')); ok('el texto cabe', await J("(()=>{const r=document.getElementById('stat').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})()"))
    e = await J(E); await lanza(); await cae(); f = await J(E); ok('desde atrás o de lado no se puede', f[1] == e[1], f)
    for _ in range(9):
        await J("dbg().juego.tr=1"); d = await J(D)                      # sin prisa: no cambia de rumbo mientras se la rodea
        if abs(d) < .35: break
        await arrastra(max(-VW * .5, min(VW * .5, d * min(VW, VH) / 5.2 * .75))); await W(500)
    await W(500); e = await J(E); await lanza(); await cae(); await W(150); await g.screenshot(path=foto(f'j5_{n}.png')); f = await J(E); ok('rodeándola sí se la come', f[1] == e[1] + 1, (f, round(d, 2))); await W(4500); d = await J(D); ok('y después se vuelve a voltear', abs(d) > 1.1, round(d, 2))
    for _ in range(9): await lanza('ya', grados=40); await W(330)
    await W(600); ok('muchas seguidas no la dejan sin bellotas', await J("!!dbg().juego.lista"))
    await J("()=>{document.getElementById('play').click()}"); await W(300); ok('Terminar quita todo', await J("!dbg().juego.on&&dbg().juego.L.every(k=>!k.m.visible)&&!document.getElementById('play2').hidden"))
    await J("()=>{document.getElementById('play').click()}"); await W(200); ok('volver a empezar es desde el nivel 1', await J("dbg().juego.nivel===1&&dbg().juego.comidas===0")); await J("()=>{document.getElementById('stop').click()}"); await W(200); ok('Salir también lo termina, con la música', await J("!dbg().juego.on&&!dbg().musica.s"))
    await J("()=>{document.getElementById('touch').click()}"); await W(300); await J("()=>{document.getElementById('play').click()}"); await W(600); await pon(14); await J("dbg().juego.nivel=2"); await lanza(); await cae(); await W(200); ok('con 15 puntos pasa la tabla', await J("dbg().juego.fin&&dbg().juego.comidas===15") and 'You beat Stage 1' in await J("document.getElementById('stat').textContent")); await W(1800); await g.screenshot(path=foto(f'j7_{n}.png'))
    await g.wait_for_function("dbg().juego.tabla===2", timeout=6000); await W(700); ok('entra la verde, en 0 puntos, y queda guardada', await J("dbg().now==='verde'&&dbg().juego.on&&!dbg().juego.fin&&dbg().juego.comidas===0&&JSON.parse(localStorage.ventana).tabla2===true"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
