"""Quest: el inicio con los banners, y el botón Home del visor, que sale de VR y regresa a él desde los tres juegos."""
from comun import *
from cel_inicio import DESTINOS, OTROS, portada
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.bos=()=>({reino,panel,R});", 1)
    await portada(g, PORT, ok, 'quest')
    for q, nombre in DESTINOS.items():
        await g.route(f'**/3s/criaturas/{q}', lambda r: r.fulfill(content_type='text/html', body=html)); await g.click(f'#juegos a[href="{q}"]'); await g.wait_for_function("window.bos&&document.getElementById('msg').textContent===''", timeout=20000); await W(500); await g.screenshot(path=foto(f'inq{q[1]}.png'))
        await g.click('#vr'); await W(2200); dentro = await J("!!xrd.activeSession"); await g.screenshot(path=foto(f'inv{q[1]}.png'))
        await J("()=>{const B=bos(),m=B.reino?.on?B.reino.dentro.letrero.home:B.panel.home;m.userData.act()}"); await g.wait_for_function("!document.getElementById('home').hidden", timeout=8000); ok(f'{nombre}: entra en VR y Home regresa al inicio', dentro and g.url.endswith('/3s/criaturas/'))
    for q, nombre in OTROS.items():
        await g.goto(f'http://localhost:{PORT}/3s/criaturas/'); await g.click(f'#juegos a[href="{q}"]'); await g.wait_for_function("document.getElementById('msg')?.hidden", timeout=20000); await g.click('#vr'); await W(1500); ok(f'{nombre}: el banner lleva a su página y entra en VR', g.url.endswith(q[2:]) and await J('!!xrd.activeSession'))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'quest')
