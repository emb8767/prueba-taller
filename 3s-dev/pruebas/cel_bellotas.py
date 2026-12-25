"""Bellotas en el celular: aparece abajo, se desliza para lanzar, se la come, fallar, racha y terminar."""
from comun import correr, foto, leer

async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({crew,R,C,orb,acto,juego,now,turn,parar,T:THREE});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; W = g.wait_for_timeout; res = []; n = f'{VW}x{VH}'
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg().crew.rosada", timeout=20000); await W(500); await g.click('#touch'); await W(500); await g.screenshot(path=foto(f'j0_{n}.png'))
    cabe = "(()=>[...document.querySelectorAll('#row button')].filter(b=>!b.hidden).every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1}))()"
    ok('los botones caben', await J(cabe)); await g.click('#play'); await W(700); ok('empieza el juego', await J("dbg().juego.on&&!!dbg().juego.lista")); ok('los botones del juego caben', await J(cabe)); await g.screenshot(path=foto(f'j1_{n}.png'))
    LUGAR = "()=>{const D=dbg(),v=D.juego.lista.p.clone().project(D.C);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"
    p = await J(LUGAR); barra = await J("document.getElementById('bar').getBoundingClientRect().top"); ok('la bellota no queda bajo los botones', p[1] < barra - 5, ([round(v) for v in p], round(barra)))
    cdp = await c.new_cdp_session(g); toque = lambda t, pts: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': pts})
    async def lanza(dx, dy, ms=120):
        await g.wait_for_function("dbg().juego.lista&&dbg().juego.lista.t>.3", timeout=6000); x, y = await J(LUGAR); await toque('touchStart', [{'x': x, 'y': y}]); t0 = await J("performance.now()")
        while True:
            k = min(1, (await J("performance.now()") - t0) / ms); await toque('touchMove', [{'x': x + dx * k, 'y': y + dy * k}])
            if k >= 1: break
            await W(8)
        await toque('touchEnd', [])
    E = "()=>{const j=dbg().juego;return[j.lanzadas,j.comidas,j.seguidas]}"
    await lanza(0, -VH * .22); await W(450); await g.screenshot(path=foto(f'j2_{n}.png')); ok('abre la boca cuando viene', await J("dbg().juego.abre") > .6); await W(950); await g.screenshot(path=foto(f'j3_{n}.png')); e = await J(E); ok('deslizar hacia arriba: se la come', e == [1, 1, 1], e)
    ok('mastica y lo dice', 'Ñam' in await J("document.getElementById('stat').textContent")); m = min(VW, VH); await lanza(m * .05, -VH * .25); await W(1500); await lanza(-m * .04, -VH * .16); await W(1500); e = await J(E); ok('tiros un poco torcidos también llegan', e == [3, 3, 3], e)
    await W(700); ok('tres seguidas: hace fiesta', await J("dbg().acto.t0!=null")); await g.screenshot(path=foto(f'j4_{n}.png'))
    await lanza(VW * .3, -VH * .12); await W(200); aire = []
    for _ in range(60):                                          # con la pantalla acostada sale más fuerte y tarda más en caer
        k = await J("(()=>{const j=dbg().juego,k=j.L.find(k=>k.st==='vuela'&&!k.fallo);return[j.seguidas,k?[+k.t.toFixed(2),+k.p.y.toFixed(1),k.guia]:null]})()")
        if k[1]: aire = k[1]
        if k[0] == 0 or not k[1]: break
        await W(100)
    e = await J(E); ok('un tiro muy de lado falla y corta la racha', e == [4, 3, 0], (e, 'último dato en el aire [s, altura, ayuda]', aire))
    await lanza(0, -8, 300); await W(400); ok('casi sin mover no la lanza', (await J(E))[0] == 4)
    a = await J("dbg().orb.yaw"); await toque('touchStart', [{'x': VW * .2, 'y': VH * .25}])
    for i in range(1, 9): await toque('touchMove', [{'x': VW * (.2 + .06 * i), 'y': VH * .25}]); await W(16)
    await W(120); await toque('touchEnd', []); ok('arrastrar lejos de la bellota sí la rodea', abs(await J("dbg().orb.yaw") - a) > .5); await W(3200); d = await J("(()=>{const D=dbg(),a=Math.atan2(D.C.position.x,D.C.position.z)-D.turn;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))})()"); ok('y ella se voltea hacia ti', d < .15, round(d, 2))
    await lanza(0, -VH * .22); await W(1600); e = await J(E); ok('desde otro lado también se la come', e == [5, 4, 1], e)
    for _ in range(9): await lanza(VW * .3, -VH * .12); await W(330)
    await W(600); ok('muchas seguidas no la dejan sin bellotas', await J("!!dbg().juego.lista") and (await J(E))[0] == 14, await J(E))
    await J("()=>{document.getElementById('play').click()}"); await W(300); ok('Terminar quita todo', await J("!dbg().juego.on&&dbg().juego.L.every(k=>!k.m.visible)&&!document.getElementById('swap').hidden"))
    await J("()=>{document.getElementById('play').click()}"); await W(200); await J("()=>{document.getElementById('stop').click()}"); await W(200); ok('Salir también lo termina', await J("!dbg().juego.on"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
