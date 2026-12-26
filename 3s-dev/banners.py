"""Fotos de los cinco banners del inicio, sacadas del propio juego:  .venv/bin/python banners.py
Escribe public/3s/criaturas/banner-*.jpg, altos: van en una fila en el Quest y de dos en dos en el celular."""
import base64, sys
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent / 'pruebas'))
from comun import *
import comun_race, comun_roll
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
def guarda(n, d): f = PUBLICO / f'3s/criaturas/banner-{n}.jpg'; f.write_bytes(base64.b64decode(d.split(',')[1])); print(f.name, f.stat().st_size // 1024, 'KB')
# lo que ves al jugar: tus patitas en el manubrio, la pista y las dos animándote
RACE = """()=>{const D=dbg(),{R,S,T,J,carro,letrero,tab,publico,bellotas,EJE,PUNO,en}=D,alto=true;R.setAnimationLoop(null);D.borde.visible=letrero.visible=false;tab.p.visible=false;
 const s=62,q=en(s),V=T.Vector3;carro.position.copy(q.p);carro.position.y+=.03;carro.rotation.y=q.r;carro.updateMatrixWorld(true);D.manubrio.rotation.y=.16;
 for(const l of[-1,1]){const p=Reino.pata(l);p.scale.setScalar(.62);p.position.set(l*PUNO,.03,.03).applyAxisAngle(new V(0,1,0),.16).add(EJE);p.rotation.set(-.1,.16+l*.15,0);carro.add(p)}
 for(const b of bellotas)b.m.visible=false;const b=bellotas[0].m;b.visible=true;b.position.copy(carro.localToWorld(new V(.0,1.95,-3.6)));b.scale.setScalar(.95);b.rotation.set(.2,.4,.25);
 publico.forEach((c,i)=>{c.visible=true;const p=carro.localToWorld(new V(i?.98:-.98,0,-3.9));c.position.set(p.x,q.p.y+.16,p.z);c.rotation.y=q.r+(i?-.2:.2);c.scale.setScalar(1.35);Actuar.pose(c.quien,1,i?1.6:3.2,false)});
 const L=D.sol;L.target.position.copy(carro.position).divideScalar(3);L.position.copy(L.target.position).addScaledVector(new V(Math.sin(1.082)*Math.cos(.436),Math.sin(.436),Math.cos(1.082)*Math.cos(.436)),20);
 const c=new T.PerspectiveCamera(60,800/1080,.05,1200);c.position.copy(carro.localToWorld(new V(0,1.55,.62)));c.lookAt(carro.localToWorld(new V(0,.84,-2)));R.setPixelRatio(1);R.setSize(800,1080,false);c.updateMatrixWorld(true);for(let i=0;i<2;i++){R.shadowMap.needsUpdate=true;R.render(S,c)}return R.domElement.toDataURL('image/jpeg',.86)}"""
# el tablero inclinado con tus patitas; la rosada ya está de pie en medio
ROLL = """()=>{const D=dbg(),{R,S,T,J,tabla,pie,quien,entera,bola,bellotas}=D,V=T.Vector3;R.setAnimationLoop(null);D.letrero.visible=false;tabla.quaternion.setFromUnitVectors(new V(0,1,0),new V(.10,1,.12).normalize());
 bola.visible=false;tabla.children.filter(o=>o.geometry?.type==='CircleGeometry').forEach(o=>o.visible=false);entera.visible=true;tabla.add(entera);entera.position.set(.02,0,.115);entera.rotation.y=-.1;entera.scale.setScalar(.27);Actuar.pose(quien,1,3.2,false);
 for(const l of[-1,1]){const p=Reino.pata(l);p.scale.setScalar(.6);p.position.set(l*.345,.0,.20);p.rotation.set(.35,l*.35,0);tabla.add(p)}
 const y=pie.position.y,c=new T.PerspectiveCamera(46,800/1080,.05,420);c.position.set(0,y+.50,1.38);c.lookAt(0,y+.11,0);R.setPixelRatio(1);R.setSize(800,1080,false);c.updateMatrixWorld(true);for(let i=0;i<2;i++){R.shadowMap.needsUpdate=true;R.render(S,c)}return R.domElement.toDataURL('image/jpeg',.86)}"""
async def prueba(g, c, PORT, VW, VH):
    html = leer('3s/criaturas/index.html').replace("$('vr').onclick=enterVR;", f"$('vr').onclick=enterVR;window.dbg=()=>({{{CAMPOS}}});", 1); W = g.wait_for_timeout
    for sitio, antes, js in (('playroom', '', PLAYROOM), ('bosque', "dbg().jugar(1)", FOREST), ('reino', "dbg().jugar(4)", CASTLE)):
        await g.route(f'**/3s/criaturas/?{sitio}', lambda r: r.fulfill(body=html, content_type='text/html')); await g.goto(f'http://localhost:{PORT}/3s/criaturas/?{sitio}'); await g.wait_for_function("!!dbg().crew.rosada&&(!location.search.includes('reino')||!!dbg().reino?.dentro.rosa.c)", timeout=20000); await W(900); await g.click('#touch')
        if antes: await g.evaluate(f"()=>{{{antes}}}")
        await W(1500); n = {'playroom': 'playroom', 'bosque': 'forest', 'reino': 'castle'}[sitio]
        guarda(n, await g.evaluate(js, True))
    await comun_race.abre(g, PORT); await W(500); guarda('race', await g.evaluate(RACE)); await comun_roll.abre(g, PORT); await W(900); guarda('roll', await g.evaluate(ROLL)); return True
if __name__ == '__main__': correr(prueba, 'cel')
