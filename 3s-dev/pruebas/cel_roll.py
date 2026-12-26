"""Celular, tablero que se inclina: solo vista rápida. Cabe, se inclina con el dedo, música y sonido, y Exit."""
from comun_roll import *
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout; n = f'{VW}x{VH}'
    CABE = "['card','bar'].every(i=>{const e=document.getElementById(i);if(e.hidden)return true;const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})&&[...document.querySelectorAll('#row button')].every(b=>b.scrollWidth<=b.clientWidth+1)"
    await abre(g, PORT); await W(500); ok('la tarjeta cabe', await J(CABE)); await g.screenshot(path=foto(f'rc_a_{n}.png')); await g.click('#touch'); await W(600); ok('los botones caben', await J(CABE))
    e = await J("(()=>{const D=dbg(),y=document.getElementById('bar').getBoundingClientRect().top;let m=[1,-1,0];for(const x of[-1,1])for(const z of[-1,1]){const p=D.tabla.localToWorld(new D.T.Vector3(x*D.MEDIO,0,z*D.MEDIO)).project(D.C);m=[Math.min(m[0],p.x),Math.max(m[1],p.x),Math.max(m[2],(1-p.y)/2*innerHeight/y)]}return m})()"); ok('el tablero se ve entero sobre los botones', e[0] > -1 and e[1] < 1 and e[2] < 1.02, e)
    m = g.mouse; await m.move(VW * .4, VH * .3); await m.down(); await m.move(VW * .4 + 60, VH * .3, steps=5); await W(400); a = await J("dbg().incl.x"); ok('arrastrar lo inclina', a > .08, a); await g.screenshot(path=foto(f'rc_b_{n}.png')); await m.up(); await W(600); ok('la canción es la suya', await J("performance.getEntriesByType('resource').some(e=>e.name.endsWith('musica6.mp3'))")); ok('y al soltar se nivela', abs(await J("dbg().incl.x")) < .01)
    await J("()=>document.getElementById('mus').click()"); await W(200); ok('la música se apaga aparte', await J("dbg().opt.mus===false&&dbg().opt.snd!==false")); await g.click('#hard'); await W(200); ok('Hard', await J("dbg().J.nivel") == 2); await g.click('#stop'); await W(300); ok('Exit vuelve a la tarjeta', await J("!document.getElementById('card').hidden"))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'cel')
