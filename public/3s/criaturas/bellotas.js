/* Juego «Dale de comer a la gigante», etapa 1: lanzarle bellotas a la boca. Vive dentro del bosque.
   La física es propia y mínima (vuelo, suelo y rebote en la criatura) para no cargar el Quest. La velocidad sale de la mano o del dedo, como con los cubos.
   Ayuda: si el tiro va más o menos hacia la boca y con fuerza razonable, se corrige para que llegue; si no, vuela tal cual y puede fallar. */
const Bellotas=(()=>{const T=THREE,G=8,R=.2,FUERZA=2.2,ACIERTO=.8,N=8,RAD=Math.PI/180;
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ir=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
function crear({S,bosque,suena,aviso}){
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),boca=new T.Vector3(),cab=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0);
 const J={on:false,comidas:0,seguidas:0,lanzadas:0,boca,abre:0,mastica:0,lista:null,L:[]};
 const caja=new T.Group();caja.visible=false;S.add(caja);
 for(let i=0;i<N;i++){const m=bosque.bellota(R);m.visible=false;S.add(m);J.L.push({m,st:'libre',p:m.position,v:new T.Vector3(),w:new T.Vector3(),t:0,e:1,rem:0,guia:false,fallo:false})}
 // tronco con bellotas y un letrero con la cuenta
 const tronco=bosque.tronco();caja.add(tronco);const lz=document.createElement('canvas');lz.width=256;lz.height=192;const tx=new T.CanvasTexture(lz);tx.colorSpace=T.SRGBColorSpace;
 const letrero=new T.Mesh(new T.PlaneGeometry(.46,.345),new T.MeshBasicMaterial({map:tx}));letrero.position.set(0,1.34,-.14);letrero.rotation.x=-.12;caja.add(letrero);
 function cuenta(){const g=lz.getContext('2d');g.fillStyle='#fff6e6';g.fillRect(0,0,256,192);g.strokeStyle='#0b3440';g.lineWidth=12;g.strokeRect(6,6,244,180);g.fillStyle='#0b3440';g.textAlign='center';g.font='600 104px Outfit,sans-serif';g.fillText(J.comidas,128,112);g.font='600 34px Outfit,sans-serif';g.fillText(J.comidas===1?'bellota':'bellotas',128,160);tx.needsUpdate=true;aviso(J)}
 // migas al comer
 const migas=new T.InstancedMesh(new T.TetrahedronGeometry(.11),new T.MeshBasicMaterial({color:'#cf8a3d'}),14),o=new T.Object3D(),M=[];migas.frustumCulled=false;migas.visible=false;S.add(migas);for(let i=0;i<14;i++)M.push({p:new T.Vector3(),v:new T.Vector3()});let tm=9;
 const nueva=()=>{const k=J.L.find(x=>x.st==='libre')||J.L.filter(x=>x.st==='suelo').sort((x,y)=>y.t-x.t)[0]||J.L.filter(x=>x.st==='vuela').sort((x,y)=>y.t-x.t)[0];if(!k)return null;Object.assign(k,{t:0,e:1,rem:0,guia:false,fallo:false});k.v.set(0,0,0);k.w.set(0,0,0);k.m.visible=true;k.m.quaternion.identity();return k};
 const quita=k=>{k.st='libre';k.m.visible=false;if(J.lista===k)J.lista=null};
 J.empezar=(ojo,vr)=>{J.on=true;J.comidas=J.seguidas=J.lanzadas=0;J.mastica=0;caja.visible=true;
  a.set(-ojo.x,0,-ojo.z).normalize();b.crossVectors(a,Y);if(vr)caja.position.set(ojo.x,0,ojo.z).addScaledVector(a,1.15).addScaledVector(b,.8);else caja.position.set(ojo.x,0,ojo.z).setLength(7.6).addScaledVector(b,3.6);
  caja.position.y=bosque.alt(caja.position.x,caja.position.z);caja.rotation.y=Math.atan2(ojo.x-caja.position.x,ojo.z-caja.position.z);cuenta()};
 J.parar=()=>{J.on=false;caja.visible=migas.visible=false;J.abre=J.mastica=0;for(const k of J.L)quita(k)};
 // tiro ideal desde p hasta la boca
 const ideal=(p,t,v)=>{v.copy(boca).sub(p).divideScalar(t);v.y+=.5*G*t;return v},tiempo=p=>cl(.5+p.distanceTo(boca)*.035,.8,1.2);
 function lanza(k,v){const t=tiempo(k.p);ideal(k.p,t,c);const h1=Math.hypot(v.x,v.z),h2=Math.hypot(c.x,c.z),az=Math.abs(Math.atan2(v.x*c.z-v.z*c.x,v.x*c.x+v.z*c.z)),el=Math.abs(Math.atan2(v.y,h1)-Math.atan2(c.y,h2)),f=v.length()/c.length();
  k.guia=az<17*RAD&&el<34*RAD&&f>.5&&f<2.2;k.v.copy(k.guia?c:v).clampLength(0,22);k.rem=t;k.st='vuela';k.t=0;k.w.set(-6,1.5,1);J.lanzadas++;suena('lanza')}
 // VR: apretar en cualquier parte trae una bellota del tronco a la mano
 J.tomar=h=>{if(h.bell)return;const k=nueva();if(!k)return;k.st='mano';k.h=h;h.bell=k;h.camino=[];k.e=.38;k.p.copy(caja.position).setY(caja.position.y+.95);suena('toma')};
 J.soltar=(h,perdida)=>{const k=h.bell;if(!k)return;h.bell=null;k.h=null;const A=h.camino[0],Z=h.camino.at(-1),dt=A&&Z?Z.t-A.t:0;if(perdida||dt<.01){k.st='suelo';k.t=0;return}
  b.copy(Z.p).sub(A.p).divideScalar(dt).clampLength(0,12).applyQuaternion(h.grip.parent.quaternion);if(b.length()<.8){k.st='vuela';k.v.copy(b);k.fallo=true;return}lanza(k,b.multiplyScalar(FUERZA))};
 // pantalla: la bellota espera abajo; se desliza hacia arriba para lanzarla
 const dedo={id:null,x:0,y:0,camino:[]},mide=e=>{dedo.x=e.clientX;dedo.y=e.clientY;const t=e.timeStamp/1000,p=dedo.camino;p.push({t,x:e.clientX,y:e.clientY});while(p.length>2&&t-p[1].t>.07)p.shift()};
 const yb=()=>innerHeight>innerWidth?-.5:-.36,sitio=(C,x,y,v)=>{const P=C.projectionMatrix.elements,z=2.1*P[5];return v.set((x+P[8])*z/P[0],(y+P[9])*z/P[5],-z).applyMatrix4(C.matrixWorld)};
 J.dedoBaja=(e,w,h)=>{const k=J.lista;if(!J.on||!k||dedo.id!=null||k.t<.15)return false;const y=(1-yb())/2*h;if(Math.hypot(e.clientX-w/2,e.clientY-y)>Math.max(64,h*.1))return false;dedo.id=e.pointerId;dedo.camino=[];mide(e);suena('toma');return true};
 J.dedoMueve=e=>{if(e.pointerId!==dedo.id)return false;mide(e);return true};
 J.dedoSube=(e,w,h,C)=>{if(e.pointerId!==dedo.id)return false;dedo.id=null;const k=J.lista;if(!k||e.type!=='pointerup')return true;mide(e);const A=dedo.camino[0],Z=dedo.camino.at(-1),dt=Z.t-A.t;if(dt<.008)return true;const vx=(Z.x-A.x)/dt/h,vy=(A.y-Z.y)/dt/h;if(vy<.3)return true;
  J.lista=null;ideal(k.p,tiempo(k.p),a);b.copy(a).multiplyScalar(cl(Math.hypot(vx,vy)/1.05,.3,1.5)).applyAxisAngle(Y,-Math.atan2(vx,vy)*.6);lanza(k,b);return true};
 function come(k){quita(k);J.comidas++;J.seguidas++;J.mastica=1;tm=0;migas.visible=true;for(const m of M){m.p.copy(boca);m.v.set((Math.random()-.5)*3,Math.random()*2.2,(Math.random()-.5)*3).addScaledVector(a.copy(boca).setY(0).normalize(),1.2)}suena('come',J.seguidas);cuenta();if(J.seguidas%3===0)J.fiesta?.()}
 const falla=k=>{if(!k.fallo){k.fallo=true;J.seguidas=0}};
 // choque blando con el cuerpo y la cabeza
 function choca(k,x,y,z,r){a.set(k.p.x-x,k.p.y-y,k.p.z-z);const d=a.length(),m=r+R;if(d>=m||d<1e-4)return;a.divideScalar(d);k.p.addScaledVector(a,m-d);const n=k.v.dot(a);if(n<0){k.v.addScaledVector(a,-1.5*n).multiplyScalar(.75);if(n<-2)suena('rebota')}falla(k)}
 function paso(k,dt){if(k.guia){k.rem-=dt;if(k.rem>.06){a.copy(boca).sub(k.p).divideScalar(k.rem);a.y+=.5*G*k.rem;k.v.lerp(a,1-Math.exp(-dt*14))}}
  k.v.y-=G*dt;k.p.addScaledVector(k.v,dt);if(!k.fallo&&k.p.distanceTo(boca)<ACIERTO){come(k);return}
  if(!k.guia){choca(k,0,2.6,0,2.2);choca(k,cab.x,cab.y,cab.z,2.3)}const s=bosque.alt(k.p.x,k.p.z)+R*k.e;if(k.p.y<s){k.p.y=s;falla(k);k.guia=false;if(k.v.y<-2)suena('rebota');k.v.y*=-.38;k.v.x*=.62;k.v.z*=.62;k.w.multiplyScalar(.6);if(k.v.length()<.7){k.st='suelo';k.t=0}}}
 J.tick=(t,dt,criatura,C,vr)=>{if(!J.on)return;const cz=criatura.userData.partes.cabeza;cz.updateWorldMatrix(true,false);boca.set(0,.078,.275).applyMatrix4(cz.matrixWorld);cab.set(0,.17,0).applyMatrix4(cz.matrixWorld);
  if(!vr&&!J.lista&&!J.L.some(k=>k.st==='vuela'&&k.t<.35)){J.lista=nueva();if(J.lista)J.lista.st='lista'}
  let espera=0;for(const k of J.L){k.t+=dt;
   if(k.st==='mano'){espera=Math.max(espera,.45);const h=k.h;h.camino.push({t,p:h.grip.position.clone()});while(h.camino.length>2&&t-h.camino[1].t>.07)h.camino.shift();h.grip.getWorldPosition(a);h.grip.getWorldQuaternion(q);a.add(b.set(0,.02,-.09).applyQuaternion(q));k.p.lerp(a,k.t>.25?1:1-Math.exp(-dt*18));k.m.quaternion.copy(q);k.m.scale.setScalar(k.e)}
   else if(k.st==='lista'){let x=0,y=yb();if(dedo.id!=null){x=dedo.x/innerWidth*2-1;y=1-dedo.y/innerHeight*2;espera=Math.max(espera,.45)}else y+=.012*Math.sin(t*3);sitio(C,x,y,a);k.p.copy(a);C.getWorldQuaternion(q);k.m.quaternion.copy(q);k.m.scale.setScalar(ir(k.t/.2))}
   else if(k.st==='vuela'){if(!k.fallo)espera=1;k.e=Math.min(1,k.e+dt*1.8);let r=dt;while(r>0&&k.st==='vuela'){const d=Math.min(r,1/90);paso(k,d);r-=d}if(k.st==='libre')continue;q2.setFromAxisAngle(a.copy(k.w).normalize(),k.w.length()*dt);k.m.quaternion.premultiply(q2);k.m.scale.setScalar(k.e);if(k.t>9)quita(k)}
   else if(k.st==='suelo'){k.p.y=Math.max(bosque.alt(k.p.x,k.p.z)+R*k.e*.8,k.p.y-dt*3);const z=1-ir((k.t-2.5)/.5);if(z<=.01)quita(k);else k.m.scale.setScalar(k.e*z)}}
  J.mastica=Math.max(0,J.mastica-dt/.9);J.abre+=(espera-J.abre)*(1-Math.exp(-dt*12));
  if(migas.visible){tm+=dt;const z=1-ir(tm/1.1);M.forEach((m,i)=>{m.v.y-=G*dt;m.p.addScaledVector(m.v,dt);o.position.copy(m.p);o.rotation.set(i+tm*5,i*2+tm*4,0);o.scale.setScalar(Math.max(.001,z));o.updateMatrix();migas.setMatrixAt(i,o.matrix)});migas.instanceMatrix.needsUpdate=true;if(tm>1.1)migas.visible=false}};
 // se suma a la pose: abre la boca cuando viene una bellota y mastica contenta
 J.gesto=(criatura,t)=>{if(!J.on)return;const{cara,partes:p}=criatura.userData;if(J.mastica>0){cara.boca.value=.15+.6*Math.abs(Math.sin(t*13));cara.feliz.value=1;p.ojo_i.scale.y=p.ojo_d.scale.y=1;p.cabeza.rotation.x+=.05*Math.sin(t*26)*J.mastica}else cara.boca.value=Math.max(cara.boca.value,J.abre)};
 return J}
return{crear}})();
