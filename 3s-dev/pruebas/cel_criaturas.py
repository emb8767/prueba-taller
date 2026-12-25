"""Criaturas en pantalla: dar la vuelta, zoom, que nada la tape, cámara."""
import asyncio, math, sys, time
from comun import correr, foto, leer
estado = {}

async def prueba(g, c, PORT, VW=412, VH=892):
    TAG = f"cel_criaturas_{VW}"
    html=leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;","$('vr').onclick=enterVR;window.dbg=()=>({orb,eye,goal,C,R,S,crew,walls,now,stage,spin,mode,T:THREE,parar,acto,chispas,sonando,sale,ac,opt});",1)
    await g.route('**/3s/criaturas/',lambda r:r.fulfill(body=html,content_type='text/html'))
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/'); await g.wait_for_function("!!dbg().crew.rosada",timeout=20000); await g.wait_for_timeout(1500); await g.screenshot(path=foto(f'x{TAG}_0.png'))
    J=g.evaluate; res=[]
    def ok(n,c,x=''): res.append(bool(c)); print('OK ' if c else 'FALLA',n,x)
    ok('VR oculto en celular',await J("document.getElementById('vr').hidden")); r=await J("(()=>{const r=document.getElementById('card').getBoundingClientRect();return[r.top,r.bottom,innerHeight]})()"); ok('la tarjeta cabe',r[0]>=0 and r[1]<=r[2],r)
    if VW>VH and VH<520:   # celular acostado: la criatura a la izquierda, entera, y la tarjeta a la derecha
      r=await J("(()=>{const D=dbg(),T=D.T,b=new T.Box3().setFromObject(D.crew[D.now]);let a=9e9,z=-9e9,u=9e9,d=-9e9;for(let i=0;i<8;i++){const p=new T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(D.C),x=(p.x+1)/2*innerWidth,y=(1-p.y)/2*innerHeight;a=Math.min(a,x);z=Math.max(z,x);u=Math.min(u,y);d=Math.max(d,y)}return[a,z,document.getElementById('card').getBoundingClientRect().left,u,d].map(Math.round)})()"); ok('acostado: la tarjeta no tapa a la criatura',r[0]>=0 and r[1]<=r[2] and r[3]>=0 and r[4]<=VH,r)
    # mira la actuación por tiempo: altura máxima, estrellitas y si termina en reposo
    MIRA="()=>new Promise(ok=>{const D=dbg(),t0=performance.now();let y=0,e=false,f=false,g=0;(function m(){const D=dbg(),c=D.crew[D.now];y=Math.max(y,c.position.y);g=Math.max(g,c.rotation.y);e||=D.chispas.visible;f||=c.userData.cara.feliz.value>0;if(D.acto.t0==null||performance.now()-t0>9000)ok({y,e,f,g,fin:c.position.y,s:(performance.now()-t0)/1000});else setTimeout(m,30)})()})"
    await g.click('#touch'); await g.wait_for_timeout(1200); await g.screenshot(path=foto(f'x{TAG}_1.png'))
    r=await J("(()=>{const r=document.getElementById('bar').getBoundingClientRect();return[r.left,r.right,r.top,r.bottom]})()"); ok('los botones caben',r[0]>=0 and r[1]<=VW and r[2]>=0 and r[3]<=VH,r)
    ok('al entrar suena',await J("dbg().ac.state=='running'&&dbg().sonando.length==2")); r=await J(MIRA); ok('la verde sonríe, salta con estrellitas y descansa',r['f'] and r['y']>.2 and r['e'] and abs(r['fin'])<.02 and r['s']<7,r)
    await J("document.getElementById('swap').click()"); r=await J(MIRA); ok('la rosada baila, da la vuelta y salta',r['f'] and r['y']>.2 and r['e'] and r['g']>6 and abs(r['fin'])<.02,r)
    await J("document.getElementById('act').click()"); await g.wait_for_timeout(600); ok('Actuar la repite',await J("dbg().acto.t0!=null")); await J("document.getElementById('snd').click()"); await g.wait_for_timeout(100); ok('Silenciar quita el sonido y se recuerda',await J("dbg().sale.gain.value==0&&JSON.parse(localStorage.ventana).snd===false")); await J("document.getElementById('snd').click()"); await g.wait_for_timeout(100); ok('y vuelve',await J("dbg().sale.gain.value>0"))
    await J("document.getElementById('swap').click()"); await J("dbg().parar()"); ok('al parar no queda nada sonando',await J("dbg().sonando.length==0")); await g.wait_for_timeout(600)
    # drag all the way round; creature must stay on screen and nothing block it
    cdp=await c.new_cdp_session(g); import time
    async def drag(dx,dy,n=8,ms=30):
      x,y=VW/2,VH*.35; t0=time.time(); T=lambda k,X,Y,ts:cdp.send('Input.dispatchTouchEvent',{'type':k,'timestamp':ts,'touchPoints':[] if k=='touchEnd' else [{'x':X,'y':Y}]})
      await T('touchStart',x,y,t0)
      for i in range(1,n+1): await T('touchMove',x+dx*i/n,y+dy*i/n,t0+i*ms/1000)
      await T('touchEnd',0,0,t0+(n*ms+120)/1000); await g.wait_for_timeout(350)
    a=await J("dbg().orb.yaw"); await drag(-min(VW,VH)*.3,0); d=await J("dbg().orb.yaw")-a; ok('arrastrar da la vuelta',1.2<d<2.0,round(d,2)); await drag(0,80); ok('arrastrar abajo mira desde arriba',await J("dbg().orb.pitch")>.3)
    vis="""()=>{const D=dbg(),T=D.T,o=D.crew[D.now],ray=new T.Raycaster();D.S.updateMatrixWorld(true);const all=[];D.S.traverseVisible(m=>m.isMesh&&all.push(m));const mine=new Set();o.traverse(m=>mine.add(m));let hit=0,tot=0;
      const inv=D.C.matrixWorld.clone().multiply(D.C.projectionMatrixInverse);for(const h of[.12,.3,.5,.7]){const p=new T.Vector3(0,h+D.stage.position.y,0).project(D.C);if(Math.abs(p.x)>1||Math.abs(p.y)>1){tot++;continue}
        const a=new T.Vector3(p.x,p.y,-1).applyMatrix4(inv),b=new T.Vector3(p.x,p.y,1).applyMatrix4(inv);ray.set(a,b.clone().sub(a).normalize());const q=ray.intersectObjects(all,false)[0];tot++;if(q&&mine.has(q.object))hit++}return[hit,tot]}"""
    bad=[]
    for who in range(2):
      for yaw in (range(12) if VW==412 else range(0,12,2)):
        for pit in ((0,.08,.45,.95) if VW==412 else (0,.95)):
          for z in ((.42,1,1.25) if VW==412 else (1,1.25)):
            await J(f"Object.assign(dbg().orb,{{yaw:{yaw}*Math.PI/6,pitch:{pit},zoom:{z},vy:0,vp:0}})"); await J("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"); h=await J(vis)
            if h[0]<(4 if z>.9 else 1): bad.append((who,yaw,pit,z,h))
      await J("document.getElementById('swap').click();dbg().parar()"); await g.wait_for_timeout(700)
    ok('se ve desde todas las posiciones sin nada que la tape',not bad,(len(bad),bad[:5]))
    for i,(who,yaw,pit,z) in enumerate([(0,.5,.12,1),(0,3.1,.1,1),(0,1.6,.5,1),(1,-.4,.1,1),(1,2.4,.35,.6)]):
      if (await J("dbg().now"))!=['verde','rosada'][who]: await J("document.getElementById('swap').click();dbg().parar()"); await g.wait_for_timeout(1500)
      await J(f"Object.assign(dbg().orb,{{yaw:{yaw},pitch:{pit},zoom:{z}}})"); await J("document.getElementById('bar').classList.add('off')"); await g.wait_for_timeout(600); await g.screenshot(path=foto(f'x{TAG}_{i+2}.png'))
    z0=await J("dbg().orb.zoom"); T=lambda k,pts:cdp.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
    await T('touchStart',[(VW*.4,VH*.3)]); await T('touchStart',[(VW*.4,VH*.3),(VW*.6,VH*.3)])
    for k in range(1,6): await T('touchMove',[(VW*(.4-.03*k),VH*.3),(VW*(.6+.03*k),VH*.3)])
    await T('touchEnd',[]); await g.wait_for_timeout(300); z1=await J("dbg().orb.zoom"); ok('pellizcar acerca',z1<z0*.9 or z1<.43,(round(z0,2),round(z1,2)))
    await J("document.getElementById('spin').click()"); a=await J("dbg().stage.rotation.y"); await g.wait_for_timeout(900); ok('Girar mueve la criatura',await J("dbg().stage.rotation.y")!=a); await J("document.getElementById('spin').click()")
    await J("dbg().orb.zoom=1"); print('triangulos',await J("dbg().R.info.render.triangles"),'dibujos',await J("dbg().R.info.render.calls"))
    if VW==412:
      await J("document.getElementById('stop').click()"); await g.wait_for_timeout(300); await g.click('#cam')
      for n in range(16):
        await g.wait_for_timeout(1500)
        if not await J("document.getElementById('enter').disabled"): break
      await g.click('#enter'); await g.wait_for_timeout(2500); s=await J("document.getElementById('stat').textContent"); ok('con la cámara',('fps' in s) and await J("dbg().mode")=='cam',s)
      a=await J("dbg().orb.yaw"); await drag(-VW*.3,0); d=await J("dbg().orb.yaw")-a; ok('con la cámara también se gira arrastrando',1.2<d<2.2,round(d,2)); a=await J("dbg().C.position.x"); await J("dbg().goal.x=0"); await g.screenshot(path=foto(f'x{TAG}_c.png'))
    if VW==412:
      await g.emulate_media(reduced_motion='reduce'); await g.reload(); await g.wait_for_function("!!dbg().crew.rosada"); await g.wait_for_timeout(500); await g.click('#touch'); await g.wait_for_timeout(100); r=await J(MIRA); ok('con reducir movimiento sonríe pero no salta',r['f'] and r['y']==0 and not r['e'],r)
    print('TOTAL', sum(res), 'de', len(res)); return all(res)

if __name__ == '__main__': correr(prueba, 'cel')
