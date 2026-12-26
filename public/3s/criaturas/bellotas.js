/* Juego «Dale de comer a la gigante», lanzarle bellotas a la boca. Vive dentro del bosque.
   Dos tablas de META puntos: en la 1 juega la rosada; en la 2, la verde, que además puede atrapar la bellota con la mano.
   Sube de nivel según lo que come: 1 abre y cierra la boca; 2 además mueve la cabeza; 3 además se da la vuelta y hay que rodearla.
   La física es propia y mínima (vuelo, suelo y rebote en la criatura) para no cargar el Quest. La velocidad sale de la mano o del dedo, como con los cubos.
   Solo come con la boca abierta, y cuenta lo que se ve: J.abierta sale de la boca ya dibujada.
   Ayuda: si estás frente a la boca y el tiro va casi bien, se corrige hacia donde estaba la boca al lanzar; si no, vuela tal cual y puede fallar. */
const Bellotas=(()=>{const T=THREE,G=8,R=.2,FUERZA=2.2,N=8,META=15,ALCANCE=2.6,RAD=Math.PI/180,AVISO=.75;
// cerrada y abierta: segundos de boca; lado, alto (grados) y f0, f1 (fuerza): cuánto se perdona; radio: tamaño de la boca; cabeza: cuánto la mueve
const NIVEL=[null,{desde:0,cerrada:1.5,abierta:2.8,lado:12,alto:28,f0:.5,f1:2.1,radio:.75,cabeza:0,letrero:'mouth open',mano:.35},{desde:5,cerrada:1.7,abierta:2.3,lado:6,alto:18,f0:.6,f1:1.8,radio:.6,cabeza:1,letrero:'it moves!',mano:.55},{desde:10,cerrada:1.7,abierta:2.3,lado:6,alto:18,f0:.6,f1:1.8,radio:.6,cabeza:.6,letrero:'go around!',mano:.75}];
// dónde tiene cada una la boca y contra qué rebota: esferas [x, y, z, radio], pegadas a la parte que se mueve. En unidades del modelo; ×ESC son metros
const FORMA={verde:{parte:'cabeza',boca:[0,.078,.275],bolas:[[0,.17,0,.256]],fija:[0,.289,0,.244]},rosada:{parte:'cuerpo',boca:[0,.600,.300],bolas:[[0,.365,0,.345],[0,.62,0,.265]]}};
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ir=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
function crear({S,bosque,suena,aviso}){
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),boca=new T.Vector3(),bolas=[],q=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0);
 const J={oro:null,tOro:7,sitio:null,META,on:false,tabla:1,fin:false,dicho:'',mano:0,tapa:0,arriba:0,presa:null,guarda:0,comidas:0,seguidas:0,lanzadas:0,boca,abre:0,mastica:0,niega:0,abierta:false,nivel:1,fase:'cerrada',tf:0,dura:1.5,mira:{yaw:0,pit:0,k:1},va:{yaw:0,pit:0},rumbo:null,tr:0,ultima:0,lista:null,L:[]};const frente=new T.Vector3(),pant=new T.Vector3(),azar=(x,y)=>x+Math.random()*(y-x);
 for(let i=0;i<N;i++){const m=bosque.bellota(R);m.visible=false;S.add(m);J.L.push({m,st:'libre',p:m.position,v:new T.Vector3(),w:new T.Vector3(),t:0,e:1,rem:0,guia:false,fallo:false})}
 // tres canastas fijas; el marcador lo muestran los letreros del bosque (en la página)
 const canastas=bosque.sitios.map(({c})=>{const m=bosque.canasta();m.position.set(c.x,bosque.alt(c.x,c.z),c.z);m.rotation.y=c.x*3;S.add(m);return{m,brinco:0}});J.canastas=canastas;
 // la dorada flota sobre una canasta, con un haz de luz para verla de lejos
 const oro=bosque.bellota(R);bosque.dorar(oro,true,R);oro.visible=false;S.add(oro);const faro=new T.Mesh(new T.CylinderGeometry(.55,.28,7,18,1,true).translate(0,3.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying float y;void main(){y=position.y/7.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform float k;void main(){gl_FragColor=vec4(1.,.72,.2,1.)*k*.42*pow(1.-y,1.5);}'}));faro.visible=false;S.add(faro);
 const lz=document.createElement('canvas');lz.width=256;lz.height=192;const tx=new T.CanvasTexture(lz);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;J.marcador=tx;
 const cerca=(x,z)=>{let i=0,d=9e9;bosque.sitios.forEach((q,j)=>{const e=Math.hypot(q.c.x-x,q.c.z-z);if(e<d){d=e;i=j}});return{i,d}},giroA=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const pinta=(k,si)=>{if(!!k.oro!==si){k.oro=si;bosque.dorar(k.m,si,R)}},sinOro=()=>{J.oro=null;J.tOro=azar(11,19)};
 const cuenta=()=>{dibuja();aviso(J)};
 function dibuja(){const g=lz.getContext('2d');g.fillStyle='#fff6e6';g.fillRect(0,0,256,192);g.strokeStyle='#0b3440';g.lineWidth=12;g.strokeRect(6,6,244,180);g.fillStyle='#0b3440';g.textAlign='center';if(!J.on){g.font='600 40px Outfit,sans-serif';g.fillText('Feed the',128,78);g.fillText('creature',128,122);g.font='600 25px Outfit,sans-serif';g.fillStyle='#d9573f';g.fillText('Easy or Hard?',128,160);tx.needsUpdate=true;return}
  if(J.fin){g.font='600 46px Outfit,sans-serif';g.fillText('You win!',128,90,226);g.fillStyle='#d9573f';g.font='600 32px Outfit,sans-serif';g.fillText(J.tabla===1?'Now try Hard':'You beat Hard',128,138,226);tx.needsUpdate=true;return}
  g.font='600 72px Outfit,sans-serif';g.fillText(J.comidas,128,76);g.font='600 27px Outfit,sans-serif';g.fillText('of '+META,128,106);g.fillStyle='#d9573f';g.font='600 28px Outfit,sans-serif';g.fillText((J.tabla===1?'Easy':'Hard')+' · Level '+J.nivel,128,141,226);g.fillStyle='#0b3440';g.font='600 25px Outfit,sans-serif';g.fillText(J.tabla>1&&J.nivel===1?'watch the hand':NIVEL[J.nivel].letrero,128,171,226);tx.needsUpdate=true}
 dibuja();
 // migas al comer
 const migas=new T.InstancedMesh(new T.TetrahedronGeometry(.11),new T.MeshBasicMaterial({color:'#cf8a3d'}),14),o=new T.Object3D(),M=[];migas.frustumCulled=false;migas.visible=false;S.add(migas);for(let i=0;i<14;i++)M.push({p:new T.Vector3(),v:new T.Vector3()});let tm=9;
 const nueva=()=>{const k=J.L.find(x=>x.st==='libre')||J.L.filter(x=>x.st==='suelo').sort((x,y)=>y.t-x.t)[0]||J.L.filter(x=>x.st==='vuela').sort((x,y)=>y.t-x.t)[0];if(!k)return null;pinta(k,false);Object.assign(k,{t:0,e:1,rem:0,guia:false,fallo:false});k.v.set(0,0,0);k.w.set(0,0,0);k.m.visible=true;k.m.quaternion.identity();return k};
 const quita=k=>{if(J.presa===k)J.presa=null;k.st='libre';k.m.visible=false;if(J.lista===k)J.lista=null};
 const fase=(f,s)=>{J.fase=f;J.tf=0;J.dura=s};
 J.suerte=Math.random;
 J.empezar=(vr,tabla=1)=>{J.on=true;J.tabla=tabla;J.fin=false;J.dicho='';J.mano=J.tapa=J.arriba=J.guarda=0;J.presa=null;J.comidas=J.seguidas=J.lanzadas=J.ultima=0;J.mastica=J.niega=J.abre=0;J.nivel=1;J.rumbo=J.sitio=null;J.abierta=false;J.oro=null;J.tOro=7;fase('cerrada',1);cuenta()};
 J.parar=()=>{J.on=false;J.oro=null;oro.visible=faro.visible=migas.visible=false;J.abre=J.mastica=J.niega=0;for(const k of J.L)quita(k);dibuja()};
 // tiro ideal desde p hasta la boca
 const ideal=(p,t,v)=>{v.copy(boca).sub(p).divideScalar(t);v.y+=.5*G*t;return v},tiempo=p=>cl(.5+p.distanceTo(boca)*.035,.8,1.2);
 function lanza(k,v){const t=tiempo(k.p);ideal(k.p,t,c);const h1=Math.hypot(v.x,v.z),h2=Math.hypot(c.x,c.z),az=Math.abs(Math.atan2(v.x*c.z-v.z*c.x,v.x*c.x+v.z*c.z)),el=Math.abs(Math.atan2(v.y,h1)-Math.atan2(c.y,h2)),f=v.length()/c.length();
  const n=NIVEL[J.nivel],dx=k.p.x-boca.x,dz=k.p.z-boca.z,cara=(dx*frente.x+dz*frente.z)/(Math.hypot(dx,dz)*Math.hypot(frente.x,frente.z)||1);
  k.guia=cara>.42&&az<n.lado*RAD&&el<n.alto*RAD&&f>n.f0&&f<n.f1;(k.meta??=new T.Vector3()).copy(boca);k.v.copy(k.guia?c:v).clampLength(0,22);k.rem=t;k.st='vuela';k.t=0;k.w.set(-6,1.5,1);J.lanzadas++;suena('lanza')}
 // VR: apretar junto a una canasta te da una bellota; lejos de todas, la más cercana da un brinquito para que la veas
 J.tomar=h=>{if(h.bell||J.fin)return false;h.grip.getWorldPosition(a);const{i,d}=cerca(a.x,a.z);if(d>ALCANCE){canastas[i].brinco=1;suena('no');return false}const k=nueva();if(!k)return false;k.st='mano';k.h=h;h.bell=k;h.camino=[];k.e=.38;k.p.copy(canastas[i].m.position);k.p.y+=1;canastas[i].brinco=.5;
  if(J.oro?.i===i){pinta(k,true);k.oroT=10;sinOro();aviso(J)}suena('toma');return true};
 J.soltar=(h,perdida)=>{const k=h.bell;if(!k)return;h.bell=null;k.h=null;const A=h.camino[0],Z=h.camino.at(-1),dt=A&&Z?Z.t-A.t:0;if(perdida||dt<.01){k.st='suelo';k.t=0;return}
  b.copy(Z.p).sub(A.p).divideScalar(dt).clampLength(0,12).applyQuaternion(h.grip.parent.quaternion);if(b.length()<.8){k.st='vuela';k.v.copy(b);k.fallo=true;return}lanza(k,b.multiplyScalar(FUERZA))};
 // pantalla: la bellota espera abajo; se desliza hacia arriba para lanzarla
 const dedo={id:null,x:0,y:0,camino:[]},mide=e=>{dedo.x=e.clientX;dedo.y=e.clientY;const t=e.timeStamp/1000,p=dedo.camino;p.push({t,x:e.clientX,y:e.clientY});while(p.length>2&&t-p[1].t>.07)p.shift()};
 const yb=()=>innerHeight>innerWidth?-.5:-.36,sitio=(C,x,y,v)=>{const P=C.projectionMatrix.elements,z=2.1*P[5];return v.set((x+P[8])*z/P[0],(y+P[9])*z/P[5],-z).applyMatrix4(C.matrixWorld)};
 J.dedoBaja=(e,w,h)=>{const k=J.lista;if(!J.on||!k||dedo.id!=null||k.t<.15)return false;const y=(1-yb())/2*h;if(Math.hypot(e.clientX-w/2,e.clientY-y)>Math.max(64,h*.1))return false;dedo.id=e.pointerId;dedo.camino=[];mide(e);suena('toma');return true};
 J.dedoMueve=e=>{if(e.pointerId!==dedo.id)return false;mide(e);return true};
 J.dedoSube=(e,w,h,C)=>{if(e.pointerId!==dedo.id)return false;dedo.id=null;const k=J.lista;if(!k||e.type!=='pointerup')return true;mide(e);const A=dedo.camino[0],Z=dedo.camino.at(-1),dt=Z.t-A.t;if(dt<.008)return true;const vx=(Z.x-A.x)/dt/h,vy=(A.y-Z.y)/dt/h;if(vy<.3)return true;
  // el tiro va hacia donde apunta el dedo en la pantalla, comparado con dónde se ve la boca
  J.lista=null;if(k.oro){sinOro();aviso(J)}pant.copy(boca).project(C);const px=(pant.x+1)/2*w-A.x,py=A.y-(1-pant.y)/2*h,desvio=Math.atan2(vx,vy)-Math.atan2(px,Math.max(py,h*.05));ideal(k.p,tiempo(k.p),a);b.copy(a).multiplyScalar(cl(Math.hypot(vx,vy)/1.05,.3,1.5)).applyAxisAngle(Y,-desvio*.6);lanza(k,b);return true};
 function come(k){const dorada=k.oro;quita(k);J.comidas=Math.min(META,J.comidas+(dorada?2:1));J.seguidas++;J.mastica=1;J.dicho='';tm=0;migas.visible=true;for(const m of M){m.p.copy(boca);m.v.set((Math.random()-.5)*3,Math.random()*2.2,(Math.random()-.5)*3).addScaledVector(a.copy(boca).setY(0).normalize(),1.2)}suena('come',J.seguidas);if(dorada){J.dicho='dorada';suena('comeoro')}fase('cerrada',NIVEL[J.nivel].cerrada+.6);J.tr=Math.max(J.tr,ESPERA-1.6);
  const n=J.nivel<3&&J.comidas>=NIVEL[J.nivel+1].desde;if(n){J.nivel++;J.rumbo=J.sitio=null;suena('nivel')}
  if(J.comidas>=META){J.fin=true;J.arriba=0;if(J.lista)quita(J.lista);suena('gana');cuenta();J.gana?.(J.tabla);return}cuenta();if(n||J.seguidas%3===0&&J.comidas-J.ultima>1){J.ultima=J.comidas;J.fiesta?.()}}
 // la verde la atrapa: se pierde la bellota y la racha, sin quitar puntos
 function atrapa(k){k.st='presa';k.t=0;k.guia=false;k.fallo=true;J.presa=null;J.guarda=1.5;J.arriba=0;J.seguidas=0;J.dicho='atrapada';suena('atrapa');fase('cerrada',2.1);cuenta()}
 // con la boca cerrada rebota en la cara, y ella dice que no
 function cerrada(k){falla(k);k.guia=false;J.niega=1;a.copy(frente).setY(0).normalize();k.v.addScaledVector(a,-1.4*Math.min(0,k.v.dot(a))).multiplyScalar(.6);k.v.y=Math.max(k.v.y,1);suena('no')}
 const falla=k=>{if(!k.fallo){k.fallo=true;J.seguidas=0}};
 // choque blando con el cuerpo y la cabeza
 function choca(k,x,y,z,r){a.set(k.p.x-x,k.p.y-y,k.p.z-z);const d=a.length(),m=r+R;if(d>=m||d<1e-4)return;a.divideScalar(d);k.p.addScaledVector(a,m-d);const n=k.v.dot(a);if(n<0){k.v.addScaledVector(a,-1.5*n).multiplyScalar(.75);if(n<-2)suena('rebota')}falla(k)}
 function paso(k,dt){if(k.guia){k.rem-=dt;if(k.rem<=.06)k.guia=false;else{a.copy(J.nivel>1?k.meta:boca).sub(k.p).divideScalar(k.rem);a.y+=.5*G*k.rem;k.v.lerp(a,1-Math.exp(-dt*14))}}
  k.v.y-=G*dt;k.p.addScaledVector(k.v,dt);
  if(J.tabla>1&&!k.fallo&&!J.fin){const d=k.p.distanceTo(boca);if(!J.presa&&J.mano>.75&&J.arriba>0&&d<k.v.length()*.26)J.presa=k;if(J.presa===k&&d<1.15){atrapa(k);return}}
if(!k.fallo&&k.p.distanceTo(boca)<NIVEL[J.nivel].radio){if(J.abierta){come(k);return}cerrada(k)}
  if(!k.guia){for(const o of bolas)choca(k,o.x,o.y,o.z,o.w)}const s=bosque.alt(k.p.x,k.p.z)+R*k.e;if(k.p.y<s){k.p.y=s;falla(k);k.guia=false;if(k.v.y<-2)suena('rebota');k.v.y*=-.38;k.v.x*=.62;k.v.z*=.62;k.w.multiplyScalar(.6);if(k.v.length()<.7){k.st='suelo';k.t=0}}}
 // la dorada: sale en una canasta y dura 10 s. En el celular se toma poniéndose frente a esa canasta
 function tickOro(t,dt,C,vr){for(const q of canastas){q.brinco=Math.max(0,q.brinco-dt*2.2);const s=Math.sin(q.brinco*Math.PI*2)*.14*q.brinco;q.m.scale.set(1-s*.5,1+s,1-s*.5)}
  if(J.fin)J.oro=null;else if(J.oro){J.oro.t-=dt;if(J.oro.t<=0){sinOro();aviso(J)}}else if((J.tOro-=dt)<=0&&!J.L.some(k=>k.oro&&k.st==='mano')){J.oro={i:Math.floor(Math.random()*3),t:10};suena('oro');aviso(J)}
  if(!vr&&J.lista){const era=!!J.lista.oro;C.getWorldPosition(a);pinta(J.lista,!!J.oro&&Math.abs(giroA(Math.atan2(a.x,a.z)-bosque.sitios[J.oro.i].a))<.6);if(era!==!!J.lista.oro)aviso(J)}
  oro.visible=faro.visible=!!J.oro&&!J.lista?.oro;if(oro.visible){const q=canastas[J.oro.i].m.position,f=J.oro.t<3?.55+.45*Math.sin(t*14):1;oro.position.set(q.x,q.y+(vr?1.3:1.75)+.06*Math.sin(t*2.4),q.z);oro.rotation.y=t*2;oro.scale.setScalar((vr?.8:1.7)*Math.min(1,(10-J.oro.t)*4));faro.position.copy(q);faro.material.uniforms.k.value=f}}
 J.tick=(t,dt,criatura,C,vr)=>{if(!J.on)return;const F=FORMA[criatura.userData.nombre],E=Bosque.ESC,cz=criatura.userData.partes[F.parte];cz.updateWorldMatrix(true,false);boca.set(...F.boca).applyMatrix4(cz.matrixWorld);
  bolas.length=0;for(const[x,y,z,r]of F.bolas){a.set(x,y,z).applyMatrix4(cz.matrixWorld);bolas.push({x:a.x,y:a.y,z:a.z,w:r*E})}if(F.fija){const[x,y,z,r]=F.fija;bolas.push({x:x*E,y:y*E,z:z*E,w:r*E})}frente.set(0,0,1).transformDirection(cz.matrixWorld);
  tickOro(t,dt,C,vr);if(!vr&&!J.fin&&!J.lista&&!J.L.some(k=>k.st==='vuela'&&k.t<.35)){J.lista=nueva();if(J.lista)J.lista.st='lista'}
  for(const k of J.L){k.t+=dt;
   if(k.st==='mano'){if(k.oro){k.oroT-=dt;if(k.oroT<=0)pinta(k,false);else k.m.children[0].material.emissive.set(k.oroT<3&&Math.sin(t*18)>0?'#ffffff':'#9a5a00')}const h=k.h;h.camino.push({t,p:h.grip.position.clone()});while(h.camino.length>2&&t-h.camino[1].t>.07)h.camino.shift();h.grip.getWorldPosition(a);h.aim.getWorldQuaternion(q);a.add(b.set(0,.045,-.13).applyQuaternion(q));k.p.lerp(a,k.t>.25?1:1-Math.exp(-dt*18));k.m.quaternion.copy(q);k.m.scale.setScalar(k.e)}
   else if(k.st==='lista'){let x=0,y=yb();if(dedo.id!=null){x=dedo.x/innerWidth*2-1;y=1-dedo.y/innerHeight*2}else y+=.012*Math.sin(t*3);sitio(C,x,y,a);k.p.copy(a);C.getWorldQuaternion(q);k.m.quaternion.copy(q);k.m.scale.setScalar(ir(k.t/.2))}
   else if(k.st==='vuela'){k.e=Math.min(1,k.e+dt*1.8);let r=dt;while(r>0&&k.st==='vuela'){const d=Math.min(r,1/90);paso(k,d);r-=d}if(k.st==='libre')continue;q2.setFromAxisAngle(a.copy(k.w).normalize(),k.w.length()*dt);k.m.quaternion.premultiply(q2);k.m.scale.setScalar(k.e);if(k.t>9)quita(k)}
   else if(k.st==='presa'){const p=criatura.userData.partes.brazo_i;p.updateWorldMatrix(true,false);a.copy(Actuar.MANOI).multiplyScalar(1.2).applyMatrix4(p.matrixWorld);k.p.lerp(a,1-Math.exp(-dt*25));k.e=Math.min(1,k.e+dt*2);k.m.scale.setScalar(Math.max(.001,2.2*k.e*(1-ir((k.t-1.15)/.35))));if(k.t>1.5)quita(k)}
   else if(k.st==='suelo'){k.p.y=Math.max(bosque.alt(k.p.x,k.p.z)+R*k.e*.8,k.p.y-dt*3);const z=1-ir((k.t-2.5)/.5);if(z<=.01)quita(k);else k.m.scale.setScalar(k.e*z)}}
  J.mastica=Math.max(0,J.mastica-dt/.9);J.niega=Math.max(0,J.niega-dt/.7);
  // boca: cerrada, avisa (se saborea) y abierta
  J.tf+=dt;if(J.fin){J.fase='cerrada';J.tf=0}
  if(J.tf>=J.dura){const n=NIVEL[J.nivel];if(J.fase==='cerrada'){fase('aviso',AVISO);suena('avisa');if(J.tabla>1&&J.suerte()<n.mano){J.arriba=AVISO+azar(1.3,1.8);suena('mano')}}else if(J.fase==='aviso')fase('abierta',n.abierta*azar(.9,1.15)+J.arriba);   // con la mano arriba, la boca dura más: da tiempo de esperar a que la baje
   else{fase('cerrada',n.cerrada*azar(.8,1.3));nuevaMira()}}
  // mano: arriba avisa; si llega una bellota, tapa la boca
  J.arriba=Math.max(0,J.arriba-dt);J.guarda=Math.max(0,J.guarda-dt);if(J.presa&&J.presa.st!=='vuela')J.presa=null;J.mano+=((J.arriba>0||J.guarda>.3||J.presa?1:0)-J.mano)*(1-Math.exp(-dt*7));J.tapa+=((J.presa?1:0)-J.tapa)*(1-Math.exp(-dt*(J.presa?26:9)));
  J.abre+=((J.fase==='abierta'?1:J.fase==='aviso'?.16+.14*Math.sin(J.tf*22):0)-J.abre)*(1-Math.exp(-dt*(J.fase==='aviso'?30:14)));
  if(migas.visible){tm+=dt;const z=1-ir(tm/1.1);M.forEach((m,i)=>{m.v.y-=G*dt;m.p.addScaledVector(m.v,dt);o.position.copy(m.p);o.rotation.set(i+tm*5,i*2+tm*4,0);o.scale.setScalar(Math.max(.001,z));o.updateMatrix();migas.setMatrixAt(i,o.matrix)});migas.instanceMatrix.needsUpdate=true;if(tm>1.1)migas.visible=false}};
 // hacia dónde mueve la cabeza; cambia al cerrar la boca y se queda casi quieta mientras la abre
 const nuevaMira=()=>{const n=NIVEL[J.nivel].cabeza,s=J.va.yaw>0?-1:1;J.va.yaw=n*s*azar(.45,.95);J.va.pit=n*azar(-.5,.3)};
 J.cabeza=(m,dt,t)=>{if(J.nivel<2||J.fin){J.mira.yaw=m.yaw*m.k;J.mira.pit=m.pit*m.k;return m}if(!J.va.yaw)nuevaMira();const k=1-Math.exp(-dt*4);J.mira.yaw+=(J.va.yaw+.1*Math.sin(t*1.3)-J.mira.yaw)*k;J.mira.pit+=(J.va.pit-J.mira.pit)*k;return J.mira};
 // hacia dónde mira el cuerpo: en los niveles 1 y 2 te sigue; en el 3 mira hacia otra canasta, y cambia al comer o si tardas
 const ESPERA=14,vuelta=x=>Math.atan2(Math.sin(x),Math.cos(x));J.gira=(turn,ojo,dt)=>{if(J.nivel<3||J.fin){J.paso=0;return turn+vuelta(ojo-turn)*(1-Math.exp(-dt*(J.fin?4:1.6)))}   // al ganar celebra de frente
 
  J.tr+=dt;if(J.rumbo==null||J.tr>ESPERA){const S3=bosque.sitios.map(q=>q.a);J.sitio??=S3.reduce((m,x,i)=>Math.abs(giroA(x-ojo))<Math.abs(giroA(S3[m]-ojo))?i:m,0);J.sitio=(J.sitio+(Math.random()<.5?1:2))%3;J.rumbo=S3[J.sitio];J.tr=0}   // mira hacia otra canasta
  const d=vuelta(J.rumbo-turn);J.paso=Math.min(1,Math.abs(d)*3);return turn+cl(d*1.8,-1,1)*dt};
 // se suma a la pose: abre y cierra la boca, mastica contenta, dice que no y da pasitos al voltearse
 J.gesto=(criatura,t)=>{if(!J.on)return;const{cara,partes:p,nombre}=criatura.userData,rosa=nombre==='rosada',gira=rosa?criatura:p.cabeza;if(J.mastica>0){cara.boca.value=.15+.6*Math.abs(Math.sin(t*13));cara.feliz.value=1;p.ojo_i.scale.y=p.ojo_d.scale.y=1;if(rosa){const s=.035*Math.sin(t*26)*J.mastica;criatura.scale.y+=s;criatura.scale.x-=s*.6}else gira.rotation.x+=.05*Math.sin(t*26)*J.mastica}else cara.boca.value=Math.max(cara.boca.value,J.abre);J.abierta=J.mastica<=0&&cara.boca.value>.45;if(J.niega>0)gira.rotation.y+=.28*J.niega*Math.sin(J.niega*16);
  if(!rosa&&J.mano>.01){const B=p.brazo_i,m=ir(J.mano),L=Actuar.MANOI.length();B.quaternion.slerp(q.copy(Actuar.haciaH),m);q2.setFromAxisAngle(a.set(0,0,1),.16*Math.sin(t*9)*m*(1-J.tapa));B.quaternion.premultiply(q2);let e=1+.45*m;
   if(J.tapa>.01){criatura.updateWorldMatrix(true,false);criatura.worldToLocal(b.copy(boca).addScaledVector(frente,.7)).sub(B.position);const d=b.length();q.setFromUnitVectors(a.copy(Actuar.MANOI).normalize(),b.normalize());B.quaternion.slerp(q,J.tapa);e+=(Math.min(2.2,d/L)-e)*J.tapa}B.scale.setScalar(e);if(J.guarda>.2){cara.feliz.value=1;p.ojo_i.scale.y=p.ojo_d.scale.y=1}}
  if(rosa){cara.cierra.value=1-cl(cara.boca.value,0,1);if(J.nivel>1){const z=-.15*J.mira.yaw+.02*Math.sin(t*2.1);criatura.rotation.z+=z;criatura.position.y+=Math.abs(Math.sin(z))*.15}}   // sin cuello: se inclina toda
  if(J.nivel>2&&J.paso>.05){const s=Math.sin(t*7);criatura.position.y+=.035*J.paso*Math.abs(s);criatura.rotation.z+=.045*J.paso*s}};
 return J}
return{crear}})();
