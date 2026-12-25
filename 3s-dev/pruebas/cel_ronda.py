"""Juego en celular: ronda completa de 60 s, puntos, récord y sonido."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"cel_ronda_{VW}"
    html=leer('3s/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({cubes,world,C,finger,goal,box3,TB,K:()=>K,W,H,tidy,game,startGame,stopGame,opt,ac:()=>ac,place,freeSpot});",1)
    await g.route('**/3s/',lambda r:r.fulfill(body=html,content_type='text/html'))
    await g.goto(f'http://localhost:{PORT}/3s/'); await g.wait_for_timeout(3500); await g.screenshot(path=foto('m1.png'))
    J=g.evaluate; res=[]
    def ok(n,c,x=''): res.append(bool(c)); print('OK ' if c else 'FALLA',n,x)
    G="()=>({...dbg().game})"
    ok('marcador oculto en la portada',await J("document.getElementById('hud').hidden"))
    await g.click('#touch'); await g.wait_for_timeout(700); await g.screenshot(path=foto('j1.png')); print(await J("document.getElementById('hud').innerText"))
    FLY="(z)=>{const D=dbg(),B=D.box3,b=D.cubes[0].body;b.type=1;b.wakeUp();b.position.set(0,B.y0+(D.H/D.K())*.45,B.zb+.2);D.cubes[0].pz=null;b.angularVelocity.setZero();b.velocity.set(0,.8,-4)}"
    await J(FLY); await g.wait_for_timeout(900); ok('antes de jugar no suma',(await J(G))['pts']==0)
    await g.click('#playb'); await g.wait_for_timeout(400); a=await J(G); await g.wait_for_timeout(3600); b_=await J(G); ok('cuenta regresiva y arranque',a['st']=='count' and b_['st']=='run' and b_['left']>57,(a['left'],b_['left']))
    ok('audio encendido',await J("dbg().ac()?.state")=='running')
    await J(FLY); await g.wait_for_timeout(500); await g.screenshot(path=foto('j2.png')); await g.wait_for_timeout(1200); p1=(await J(G))['pts']; ok('un cubo por el arco suma 1',p1==1,p1)
    await J("()=>{const D=dbg(),B=D.box3,c=D.cubes[1],b=c.body,zl=B.zb-B.wd/2;D.place(c);b.position.set(0,B.y0+1,zl+.06);let n=0;const iv=setInterval(()=>{b.type=1;b.wakeUp();b.position.set(0,B.y0+1,zl+(n%2?.06:-.02));b.velocity.setZero();if(++n>7)clearInterval(iv)},160)}"); await g.wait_for_timeout(2500); p3=(await J(G))['pts']; ok('rebotar en el borde cuenta una sola vez',p3==p1+1,(p1,p3))
    await g.wait_for_timeout(1500); q=await J("dbg().cubes[0].m.position.toArray()"); ok('el cubo anotado vuelve a la mesa',q[1]>await J("dbg().TB.y") and q[2]>-.6,[round(v,2) for v in q])
    await J("()=>{const D=dbg(),b=D.cubes[5].body;b.type=1;b.wakeUp();b.position.set(.15,D.box3.y0+.3,D.box3.zb+.35);b.velocity.setZero()}"); await g.wait_for_timeout(6000); q=await J("dbg().cubes[5].m.position.toArray()"); ok('el cubo fallado vuelve solo',q[1]>await J("dbg().TB.y") and q[2]>-.6,[round(v,2) for v in q])
    # every cube thrown away: all come back, none overlapping
    await J("()=>{const D=dbg();D.cubes.forEach((c,i)=>{const b=c.body;b.type=1;b.wakeUp();b.position.set((i-2.5)*.14,D.box3.y0+.2,D.box3.zb+.35);b.velocity.setZero()})}"); await g.wait_for_timeout(13000)
    r=await J("()=>{const c=dbg().cubes.map(c=>c.m.position);let m=9;for(let i=0;i<6;i++)for(let j=0;j<i;j++)m=Math.min(m,c[i].distanceTo(c[j]));return[c.filter(p=>p.y>dbg().TB.y).length,m]}"); ok('vuelven los seis sin encimarse',r[0]==6 and r[1]>.12,r)
    h0=await J("document.getElementById('bar').classList.contains('off')"); ok('los botones no estorban en la ronda',h0)
    # real flick scores?
    cdp=await c.new_cdp_session(g); import time
    SCR="(i)=>{const D=dbg(),p=D.cubes[i].m.position.clone().multiplyScalar(D.K()),c=D.C.position,t=c.z/(c.z-p.z);return[(c.x+(p.x-c.x)*t)/D.W*innerWidth+innerWidth/2,innerHeight/2-(c.y+(p.y-c.y)*t)/D.H*innerHeight]}"
    hits=[]
    for dy,ms in((-60,8),(-90,12),(-150,16),(-200,16),(-120,12)):
      await J("dbg().cubes.forEach(c=>dbg().place(c))"); await g.wait_for_timeout(500); a=(await J(G))['pts']; x,y=await J(SCR,5); t0=time.time()
      T=lambda k,X,Y,ts:cdp.send('Input.dispatchTouchEvent',{'type':k,'timestamp':ts,'touchPoints':[] if k=='touchEnd' else [{'x':X,'y':Y}]})
      await T('touchStart',x,y,t0)
      for n in range(1,7): await T('touchMove',x,y+dy*n/6,t0+n*ms/1000)
      await T('touchEnd',0,0,t0+(6*ms+8)/1000); await g.wait_for_timeout(2600); hits.append((round(-dy/(6*ms)*1000),(await J(G))['pts']-a))
    ok('deslizar de verdad puede anotar',sum(h[1] for h in hits)>0,hits)
    # buzzer: thrown before the end counts, after does not
    await J("()=>{const D=dbg();D.game.left=.05;D.game.pts=3;D.cubes[0].live=false}"); await g.wait_for_timeout(300); st=(await J(G))['st']; await J(FLY); await J("dbg().cubes[0].live=true"); await g.wait_for_timeout(700); p2=(await J(G))['pts']; ok('lanzado antes de la campana cuenta',st=='last' and p2==4,(st,p2))
    await g.wait_for_timeout(2500); e=await J(G); ok('termina y guarda récord',e['st']=='end' and e['rec'] and e['best']==4 and await J("localStorage.ventanaRecord")=='4',e); await g.screenshot(path=foto('j3.png'))
    await J(FLY); await g.wait_for_timeout(800); ok('después de terminar no suma',(await J(G))['pts']==4)
    await g.click('#playb'); await g.wait_for_timeout(4200); await J("dbg().game.left=.05"); await g.wait_for_timeout(3000); e=await J(G); ok('un puntaje menor no borra el récord',e['st']=='end' and not e['rec'] and e['best']==4,e)
    await g.click('#playb'); await g.wait_for_timeout(500); await g.click('#playb'); ok('Terminar cancela',(await J(G))['st']=='idle')
    # full round in real time
    await g.click('#playb'); t0=time.time(); await g.wait_for_timeout(3800); 
    while (await J(G))['st']!='end' and time.time()-t0<80: await g.wait_for_timeout(250)
    el=time.time()-t0; ok('la ronda dura lo que dice',63<el<69,round(el,1))
    # sound switch
    await J("()=>{const s=document.getElementById('snd');s.click()}"); ok('apagar sonido se guarda',await J("JSON.parse(localStorage.ventana).snd")==False); await J("document.getElementById('snd').click()")
    await g.reload(); await g.wait_for_timeout(3000); ok('el récord sigue al recargar',(await J(G))['best']==4)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
