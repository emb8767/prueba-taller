"""Celular, pista en primera persona: solo vista rápida. Cabe, se guía con el dedo, música y sonido, y Exit."""
from comun_race import *
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout; n = f'{VW}x{VH}'
    CABE = "['card','bar'].every(i=>{const e=document.getElementById(i);if(e.hidden)return true;const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})&&[...document.querySelectorAll('#row button')].every(b=>b.scrollWidth<=b.clientWidth+1)"
    await abre(g, PORT); await W(500); ok('la tarjeta cabe', await J(CABE)); await g.screenshot(path=foto(f'rp_a_{n}.png')); await g.click('#touch'); await W(500); ok('empieza con cuenta y los botones caben', await J(CABE) and await J("dbg().J.st") == 'cuenta'); await g.wait_for_function("dbg().J.st==='corre'", timeout=6000); await W(1800); ok('avanza sola', await J("dbg().J.v") > 3); ok('la canción es la suya y suena', await J("performance.getEntriesByType('resource').some(e=>e.name.endsWith('musica5.mp3'))"))
    m = g.mouse; await m.move(VW * .4, VH * .4); await m.down(); await m.move(VW * .4 + 70, VH * .4, steps=5); await W(700); a = await J("[dbg().mando.x,dbg().J.f]"); ok('arrastrar guía', a[0] > .8 and a[1] > .1, a); await g.screenshot(path=foto(f'rp_b_{n}.png')); await m.up(); await W(500); ok('al soltar se endereza', abs(await J("dbg().mando.x")) < .05)
    await J("()=>document.getElementById('mus').click()"); await W(200); ok('la música se apaga aparte', await J("dbg().opt.mus===false&&dbg().opt.snd!==false")); await g.click('#hard'); await W(200); ok('Hard', await J("dbg().J.nivel") == 2); await g.click('#stop'); await W(300); ok('Exit vuelve a la tarjeta', await J("!document.getElementById('card').hidden&&dbg().J.st==='menu'"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'cel')
