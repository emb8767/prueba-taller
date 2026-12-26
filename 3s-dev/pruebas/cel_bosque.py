"""Bosque de la criatura gigante en el celular: se ve completa, rodearla, tocarla, cámara dentro del claro."""
from comun import correr, foto, leer

PRIMERO = "(()=>{const L=[...document.querySelectorAll('#card button,#card a')].filter(b=>!b.hidden);return L[0].getAttribute('href')?.endsWith('?bosque')&&L.filter(b=>b.classList.contains('go')).length===1})()"

async def prueba(g, c, PORT, VW, VH):
    await c.add_init_script("localStorage.ventana||=JSON.stringify({tabla2:true})")
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>({swap,crew,R,S,C,orb,acto,sonando,bosque,parar,now,mira,sobre,T:THREE,LENTO,mode});", 1)
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(body=html, content_type='text/html'))
    J = g.evaluate; res = []; n = f'{VW}x{VH}'
    def ok(t, v, x=''): res.append(bool(v)); print('OK ' if v else 'FALLA', t, x)
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/'); await g.wait_for_timeout(700)
    ok('en el cuarto, entrar al bosque es el primer botón y el único amarillo', await J(PRIMERO))
    ok('desde el cuarto hay un enlace al bosque', await J("document.getElementById('lugar').getAttribute('href')") == '?bosque')
    await g.click('#lugar'); await g.wait_for_function("window.dbg&&!!dbg().crew.rosada", timeout=20000); await g.wait_for_timeout(900); await g.screenshot(path=foto(f'b0_{n}.png'))
    ok('la portada cabe en la pantalla', await J("(()=>{const r=document.getElementById('card').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()"))
    await g.click('#touch'); await g.wait_for_timeout(500); ok('entra y la criatura actúa con sonido', await J("dbg().acto.t0!=null&&dbg().sonando.length==2"))
    # caja de la criatura en la pantalla, de -1 a 1
    CAJA = "()=>{const D=dbg(),v=new D.T.Vector3();let a=[9,-9,9,-9];D.C.updateMatrixWorld(true);D.crew[D.now].traverse(o=>{if(!o.isMesh)return;o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=9){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(D.C);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}});return a.map(x=>+x.toFixed(2))}"
    await J("()=>dbg().parar()"); await g.wait_for_timeout(400)
    for q in ('verde', 'rosada'):
        b = await J(CAJA); ok(f'{q}: se ve completa', max(-b[0], b[1], -b[2], b[3]) < 1, b); await g.screenshot(path=foto(f'b1_{q}_{n}.png'))
        await J('()=>dbg().swap()'); await g.wait_for_timeout(700); await J("()=>dbg().parar()"); await g.wait_for_timeout(300)
    # rodearla con el dedo
    cdp = await c.new_cdp_session(g); y = VH * .35
    async def desliza(dx, dy=0):
        x0, m = VW / 2 - dx / 2, lambda t, pts: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': pts}); await m('touchStart', [{'x': x0, 'y': y}])
        for i in range(1, 11): await m('touchMove', [{'x': x0 + dx * i / 10, 'y': y + dy * i / 10}]); await g.wait_for_timeout(16)
        await g.wait_for_timeout(120); await m('touchEnd', [])
    a = await J("dbg().orb.yaw"); await desliza(VW * .5); ok('arrastrar la rodea', abs(await J("dbg().orb.yaw") - a) > .8 and await J("dbg().acto.t0==null"))
    # en toda la vuelta, la cámara queda en el claro y ningún árbol la tapa
    r = await J("""async()=>{const D=dbg(),t=()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k)));let mal=[],piso=9;for(const p of[0,.3,.95])for(let i=0;i<24;i++){D.orb.yaw=i*Math.PI/12;D.orb.pitch=p;D.orb.zoom=1.25;D.orb.vy=D.orb.vp=0;await t();const c=D.C.position,R=Math.hypot(c.x,c.z);piso=Math.min(piso,c.y-D.bosque.alt(c.x,c.z));
      for(const a of D.bosque.arboles){const u=(a.x*c.x+a.z*c.z)/R,l=Math.abs(a.x*c.z-a.z*c.x)/R;if(u>5&&u<R+.5&&l<a.r+.3&&a.r>.9)mal.push([i,p])}}return[mal,piso]}""")
    ok('ningún árbol grande la tapa en toda la vuelta', not r[0], r[0][:4]); ok('la cámara nunca baja del suelo', r[1] > 1, round(r[1], 2))
    await J("()=>{Object.assign(dbg().orb,{yaw:0,pitch:.08,zoom:1,vy:0,vp:0})}"); await g.wait_for_timeout(500); b = await J(CAJA); x = (b[0] + b[1]) / 4 * VW + VW / 2; yy = VH / 2 - (b[2] * .5 + b[3] * .5) / 2 * VH
    await g.touchscreen.tap(x, yy); await g.wait_for_timeout(250); ok('un toque la hace saludar', await J("dbg().acto.t0!=null&&dbg().acto.hola>0&&dbg().sonando.length==3")); await g.wait_for_timeout(500); await g.screenshot(path=foto(f'b2_{n}.png'))
    await J("()=>dbg().parar()"); await g.touchscreen.tap(8, 8); await g.wait_for_timeout(200); ok('tocar el cielo no', await J("dbg().acto.t0==null"))
    f = await J("new Promise(k=>{const i=dbg().R.info.render,a=i.frame,t=performance.now();setTimeout(()=>k((i.frame-a)/(performance.now()-t)*1000),1500)})"); tri = await J("dbg().R.info.render.triangles"); ok('peso razonable', tri < 420000, (tri, f'{f:.0f} cuadros por segundo'))
    await g.click('#stop'); await g.wait_for_timeout(300); ok('Salir vuelve a la portada', not await J("document.getElementById('card').hidden"))
    await g.click('#lugar'); await g.wait_for_timeout(700); ok('y de ahí se vuelve al cuarto', await J("document.querySelector('h1').textContent") == '3D Creatures')
    ok('ningún dibujo usa azar con sin(), que en el celular corta el cielo y el suelo', 'fract(sin(' not in leer('3s/criaturas/bosque.js') + leer('3s/criaturas/index.html') + leer('3s/criaturas/criaturas.js'))
    n = f'{VW}x{VH}'; CABE = "(()=>{const r=document.getElementById('card').getBoundingClientRect(),c=document.getElementById('card');return r.top>=0&&r.bottom<=innerHeight&&c.scrollHeight<=c.clientHeight+1})()"
    await g.goto(f'http://localhost:{PORT}/3s/'); await g.wait_for_timeout(1500); ok('en la entrada, el bosque es el primer botón y el único amarillo', await J(PRIMERO)); ok('la tarjeta de entrada cabe', await J(CABE)); await g.screenshot(path=foto(f'e1_{n}.png'))
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/'); await g.wait_for_timeout(1500); ok('la del cuarto cabe', await J(CABE)); await g.screenshot(path=foto(f'e2_{n}.png'))
    await g.goto(f'http://localhost:{PORT}/3s/'); await g.click('#bosque'); await g.wait_for_timeout(2500); ok('el botón lleva al bosque', g.url.endswith('/3s/criaturas/?bosque') and await J("document.getElementById('touch').className") == 'go'); ok('la del bosque cabe', await J(CABE)); await g.screenshot(path=foto(f'e3_{n}.png'))
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
