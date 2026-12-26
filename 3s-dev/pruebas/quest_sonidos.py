"""Quest: cada tabla tiene su canción, cada acción su sonido (ninguno agudo ni parecido a otro), y la música y los efectos se apagan por separado."""
import json
from comun import *
async def prueba(g, c, PORT, VW, VH):
    res = []; ok = lambda n, v, *x: (res.append(bool(v)), print('OK   ' if v else 'FALLA', n, *x)); J = g.evaluate; W = g.wait_for_timeout
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", "$('vr').onclick=enterVR;window.dbg=()=>reino?.dentro;window.bos=()=>({reino,juego,jugar,opt,musica,sinMusica,mudo,CANCION,sale,ac,hands,MUSICA});", 1)
    await c.add_init_script("0")
    await g.route('**/3s/criaturas/?bosque', lambda r: r.fulfill(content_type='text/html', body=html)); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?bosque'); await g.wait_for_function("!!dbg()?.rosa.c", timeout=20000); await g.click('#vr'); await W(1500)
    # cada sonido se dibuja aparte y se mide: energía por banda (grave a agudo) en 24 momentos
    r = await J("""async()=>{const N=22050,out={};for(const k in Sonidos.LISTA){const o=new OfflineAudioContext(1,N*1.6,N);Sonidos.toca(o,o.destination,k);const d=(await o.startRendering()).getChannelData(0);let e=0,p=0;for(const x of d){e+=x*x;p=Math.max(p,Math.abs(x))}
      const F=[60,85,120,150,180,215,250,285,330,380,440,600,900,1400,2400],m=[],b=F.map(()=>0);for(let t=0;t<24;t++){const i0=Math.floor(t*N*1.2/24),n=Math.floor(N*1.2/24);for(let j=0;j<F.length;j++){let c=0,s=0;for(let i=0;i<n;i++){const w=2*Math.PI*F[j]*i/N;c+=d[i0+i]*Math.cos(w);s+=d[i0+i]*Math.sin(w)}const v=Math.hypot(c,s)/n;m.push(Math.sqrt(v));b[j]+=v*v}}
      const l=Math.hypot(...m)||1,T=b.reduce((a,x)=>a+x,0);out[k]={m:m.map(x=>x/l),pico:p,agudo:b.slice(12).reduce((a,x)=>a+x,0)/T}}
      const K=Object.keys(out),par=[];for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++)par.push([K[i],K[j],+out[K[i]].m.reduce((a,x,q)=>a+x*out[K[j]].m[q],0).toFixed(3)]);par.sort((a,b)=>b[2]-a[2]);
      return{n:K.length,mudos:K.filter(k=>out[k].pico<.02),fuertes:K.filter(k=>out[k].pico>.95),agudos:K.filter(k=>out[k].agudo>.06).map(k=>[k,+out[k].agudo.toFixed(2)]),par:par.slice(0,6)}}""")
    ok('todos los sonidos se oyen y ninguno satura', not r['mudos'] and not r['fuertes'], r['n'], r['mudos'], r['fuertes']); ok('ninguno es agudo', not r['agudos'], r['agudos']); ok('no hay dos parecidos', r['par'][0][2] < .93, r['par'])
    # los que usa el código existen, y todos los de la lista se usan
    usados = set(); import re
    for f in ('3s/criaturas/index.html', '3s/criaturas/bellotas.js', '3s/reino/juego.js', '3s/roll/juego.js', '3s/race/juego.js'): usados |= set(re.findall(r"suena\('(\w+)'", leer(f)))
    lista = set(await J("Object.keys(Sonidos.LISTA)")); ok('cada sonido tiene su acción y cada acción su sonido', usados == lista, sorted(usados ^ lista))
    # canciones
    d = []
    for n in (1, 2, 3, 4):
        await J("n=>bos().jugar(n)", n); await g.wait_for_function("n=>bos().musica.n===n&&!!bos().musica.s", arg=n, timeout=9000); await W(1300); d.append(await J("(()=>{const m=bos().musica,b=m.s.buffer,x=b.getChannelData(0);let h=0;for(let i=0;i<x.length;i+=997)h=(h*31+Math.round(x[i]*1e4))|0;return[bos().CANCION[m.n][0],h,+(b.duration-m.s.loopEnd).toFixed(2),+m.g.gain.value.toFixed(2)]})()"))
    ok('cada tabla tiene su propia canción', len({x[1] for x in d}) == 4 and len({x[0] for x in d}) == 4, d); ok('todas llenan la vuelta sin corte', all(.2 < x[2] < 1 for x in d)); ok('y suenan', all(x[3] > .3 for x in d))
    G = "[+bos().musica.g.gain.value.toFixed(2),+bos().sale.gain.value.toFixed(2)]"
    await J("()=>bos().sinMusica()"); await W(500); a = await J(G); await J("()=>{Sonidos.diario.length=0;dbg().regala(dbg().golos[0])}"); n1 = await J("Sonidos.diario.length"); await J("()=>{bos().sinMusica();bos().mudo()}"); await W(500); b = await J(G); await J("()=>{Sonidos.diario.length=0;dbg().regala(dbg().golos[1])}"); n2 = await J("Sonidos.diario.length"); ok('sin música siguen los efectos', a[0] < .02 and a[1] == .9 and n1 > 0, a, n1); ok('sin efectos sigue la música', b[0] > .3 and b[1] == 0 and n2 == 0, b, n2); await J("()=>{bos().sinMusica()}"); await W(400); c0 = await J(G); ok('se pueden apagar los dos', c0[0] < .03 and c0[1] == 0, c0); ok('y se recuerda', await J("(()=>{const o=JSON.parse(localStorage.ventana);return o.mus===false&&o.snd===false})()")); await J("()=>{bos().sinMusica();bos().mudo()}")
    # una ronda de la tabla 4 toca lo que pasa
    await J("()=>{const D=dbg();for(const k of D.golos)k.st='puesta';bos().jugar(4)}"); await g.wait_for_function("dbg().J.st==='run'", timeout=9000); await J("()=>{Sonidos.diario.length=0;const D=dbg();D.verde.prox=1.5;window.L=new Set();setInterval(()=>Sonidos.diario.forEach(x=>L.add(x)),50)}"); await J("()=>{window.veces={};const t=Sonidos.toca;Sonidos.toca=(...a)=>{veces[a[2]]=(veces[a[2]]||0)+1;t(...a)}}"); await g.wait_for_function("dbg().verde.fase==='come'&&dbg().verde.u>1", timeout=22000); await J("()=>{const D=dbg();D.regala(D.golos[0])}"); await W(1200); await J("()=>{const D=dbg();D.J.t=6;D.rosa.pasa('avisa')}")
    try: await g.wait_for_function("L.has('cansa')", timeout=5000)      # si está saltando, se cansa al terminar: hasta 3.1 s
    except Exception: pass
    l = set(await J("[...L]")); q = {'aviso2', 'salta', 'piso', 'cae', 'risa', 'roba', 'nam', 'lanza', 'dulce', 'encaja', 'cansa'}; ok('en la partida suena cada acción', q <= l, sorted(q - l), sorted(l))
    await J("()=>{const D=dbg();window.veces={};D.J.t=80;D.rosa.pasa('avisa')}"); await W(1700); v = await J('veces'); ok('el salto suena una sola vez', v.get('salta') == 1, v)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)
if __name__ == '__main__': correr(prueba, 'quest')
