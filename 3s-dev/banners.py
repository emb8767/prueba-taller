"""Fotos de los tres banners del inicio, sacadas del propio juego:  .venv/bin/python banners.py
Escribe public/3s/criaturas/banner-*.jpg en dos formas: alto (Quest y pantallas anchas, tres columnas) y -wide (celular, una sobre otra)."""
import base64, sys
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent / 'pruebas'))
from comun import *
CAMPOS = "R,S,C,T:THREE,crew,stage,bosque,juego,reino,jugar,Actuar,kit,walls,K,BASE,orb,now"
FOTO = """const saca=(s,fov,z,y0,y1,x0=0,x1=0)=>{const w=alto?800:1200,h=alto?1080:540,c=new T.PerspectiveCamera(fov,w/h,.05,420);c.position.set(x0,y0,z);c.lookAt(x1,y1,0);R.setPixelRatio(1);R.setSize(w,h,false);c.updateProjectionMatrix();c.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(s,c);R.shadowMap.needsUpdate=true;R.render(s,c);return R.domElement.toDataURL('image/jpeg',.86)};"""
PLAYROOM = """alto=>{const{R,S,T,crew,walls}=dbg();R.setAnimationLoop(null);%s
 for(const q of walls)q.w.visible=true;let i=0;for(const n of['rosada','verde']){const k=crew[n],g=new T.Group();k.visible=true;Actuar.pose(k,2,null,false,.55,{yaw:0,pit:0,k:1});k.position.x=i?.40:-.40;k.rotation.y=i?-.12:.12;i++}
 return alto?saca(S,50,2.8,1.1,.72):saca(S,30,2.8,1.05,.74)}""" % FOTO
FOREST = """alto=>{const{R,S,T,crew,juego,stage,bosque}=dbg();R.setAnimationLoop(null);%s
 const k=crew.rosada,b=juego.boca,L=juego.lista||juego.L[0];stage.rotation.y=.16;k.userData.cara.boca.value=1;k.userData.cara.cierra.value=0;
 L.m.visible=true;alto?L.m.position.set(3.1,b.y+3.0,b.z+2):L.m.position.set(5.6,b.y+.9,b.z+2);L.m.rotation.set(.4,.2,.8);L.m.scale.setScalar(4);
 return alto?saca(S,42,21,3.4,b.y-.2,.6,.2):saca(S,27,21,3.6,b.y-.45,2.2,1)}""" % FOTO
CASTLE = """alto=>{const{R,T,reino}=dbg(),D=reino.dentro;R.setAnimationLoop(null);%s
 const r=D.rosa,v=D.verde,k=D.piezas.find(k=>k.tipo==='cono')||D.piezas[13];
 D.letrero.visible=false;for(const q of D.piezas)if(q!==k)q.m.position.copy(q.p);
 alto?r.g.position.set(-.66,.42,1.55):r.g.position.set(-1.3,.3,.75);r.g.rotation.y=.35;Actuar.pose(r.c,1,3.25,false);
 v.g.visible=true;D.mesa.g.visible=D.bandeja.g.visible=false;for(const q of D.golos)q.m.visible=false;alto?v.g.position.set(.66,0,1.6):v.g.position.set(1.3,0,.85);v.g.rotation.y=-.3;Actuar.pose(v.c,1,1.4,false);
 k.m.visible=true;k.m.visible=false;
 return alto?saca(D.S,36,6.6,1.7,.82):saca(D.S,26,5.2,1.3,.70)}""" % FOTO
async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", f"$('vr').onclick=enterVR;window.dbg=()=>({{{CAMPOS}}});", 1); W = g.wait_for_timeout
    for sitio, antes, js in (('playroom', '', PLAYROOM), ('bosque', "dbg().jugar(1)", FOREST), ('reino', "dbg().jugar(4)", CASTLE)):
        await g.route(f'**/3s/criaturas/?{sitio}', lambda r: r.fulfill(body=html, content_type='text/html')); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?{sitio}'); await g.wait_for_function("!!dbg().crew.rosada&&(!location.search.includes('reino')||!!dbg().reino?.dentro.rosa.c)", timeout=20000); await W(900); await g.click('#touch')
        if antes: await g.evaluate(f"()=>{{{antes}}}")
        await W(1500); n = {'playroom': 'playroom', 'bosque': 'forest', 'reino': 'castle'}[sitio]
        for alto in (True, False): d = await g.evaluate(js, alto); f = PUBLICO / f"3s/criaturas/banner-{n}{'' if alto else '-wide'}.jpg"; f.write_bytes(base64.b64decode(d.split(',')[1])); print(f.name, f.stat().st_size // 1024, 'KB')
    return True
if __name__ == '__main__': correr(prueba, 'cel')
