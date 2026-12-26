"""Inicio con los banners: caben, se ven, cada uno lleva a su juego y Home regresa. quest_inicio.py usa la misma primera parte."""
from comun import *
DESTINOS = {'?playroom': 'Playroom', '?bosque': 'Acorn Forest', '?reino': 'Ice Cream Castle'}
OTROS = {'../race/': 'Nutshell Run', '../roll/': 'Roll to the Nest'}      # tienen su propia página
async def portada(g, PORT, ok, n):
    J = g.evaluate; await g.goto(f'http://localhost:{PORT}/3s/criaturas/'); await g.wait_for_timeout(900); await g.screenshot(path=foto(f'in_{n}.png'))
    r = await J("(()=>{const e=document.getElementById('home'),A=[...document.querySelectorAll('#juegos a')];return{sobra:e.scrollHeight-e.clientHeight,href:A.map(a=>a.getAttribute('href')),fotos:A.every(a=>{const i=a.querySelector('img');return i.naturalWidth>700&&i.getBoundingClientRect().height>80&&i.alt}),toque:A.every(a=>{const r=a.getBoundingClientRect();return a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&r.left>=0&&r.right<=innerWidth}),texto:[...document.querySelectorAll('#juegos b,#juegos small')].every(x=>x.scrollWidth<=x.clientWidth+1),juego:document.getElementById('card').hidden&&document.getElementById('bar').hidden}})()")
    ok('el inicio cabe sin deslizar', r['sobra'] <= 0, r['sobra']); ok('cinco banners con su foto, y se pueden tocar', r['href'] == [*DESTINOS, *OTROS] and r['fotos'] and r['toque'] and r['texto'], r); ok('sin restos del juego detrás', r['juego'])
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; n = f'{VW}x{VH}'
    await portada(g, PORT, ok, n)
    for q, nombre in DESTINOS.items():
        await g.click(f'#juegos a[href="{q}"]'); await g.wait_for_function("document.getElementById('msg').textContent===''||document.getElementById('msg').hidden", timeout=20000); await g.wait_for_timeout(400)
        ok(f'{nombre}: el banner lleva a su juego y la tarjeta cabe', g.url.endswith(q) and await J("document.getElementById('nombre').textContent") == nombre and await J("(()=>{const e=document.getElementById('card'),r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&e.scrollHeight<=e.clientHeight+1&&[...e.querySelectorAll('.go')].filter(b=>!b.hidden).length===1})()")); await g.screenshot(path=foto(f'in{q[1]}_{n}.png'))
        await g.click('#touch'); await g.wait_for_timeout(500); await g.click('#stop'); await g.wait_for_timeout(200); await g.click('#inicio'); await g.wait_for_timeout(500); ok(f'{nombre}: Home regresa', await J("!document.getElementById('home').hidden"))
    for q, nombre in OTROS.items():
        await g.click(f'#juegos a[href="{q}"]'); await g.wait_for_function("document.getElementById('msg')?.hidden", timeout=20000); ok(f'{nombre}: el banner lleva a su página', g.url.endswith(q[2:]) and await J("document.querySelector('h1').textContent") == nombre); await g.click('#card a.btn'); await g.wait_for_timeout(700); ok(f'{nombre}: Home regresa', g.url.endswith('/3s/criaturas/') and await J("!document.getElementById('home').hidden"))
    await g.click('#cubos'); await g.wait_for_timeout(600); ok('el juego de cubos sigue a la mano', g.url.endswith('/3s/'))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'cel')
