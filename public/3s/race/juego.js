/* Nutshell Run: pista corta de prueba, en primera persona. Vas sentado en media cáscara de nuez y la guías con un manubrio.
   Pensado para el visor. Contra el mareo: la cáscara queda quieta a tu alrededor, el horizonte nunca se inclina, las curvas son anchas y los bordes se oscurecen un poco al girar.
   Todo en metros. `carro` va por la pista y lleva dentro la cáscara, el manubrio, el letrero y al jugador (`dolly`). El bosque es el de siempre, ESC veces más grande. */
{
const T=THREE,$=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},Y=V(0,1,0);
const quest=/OculusBrowser|Quest/i.test(navigator.userAgent),phone=matchMedia('(pointer:coarse)').matches;
let opt={};try{opt=JSON.parse(localStorage.ventana||'{}')}catch{}const guarda=()=>{try{localStorage.ventana=JSON.stringify(opt)}catch{}};

/* Dificultad. max: metros por segundo. guia: cuánto te lleva sola por el camino. solo: avanza sin apretar nada. giro: radianes por segundo con el manubrio a tope */
const NIVEL={1:{max:5.2,guia:1,solo:true,giro:.75},2:{max:7.4,guia:0,solo:false,giro:.95}};
const ANCHO=5.6,LADO=ANCHO/2-.8,ESC=3,OJOS=1.25,VUELTAS=1.1,OLAS=5;       // LADO: hasta dónde llega la cáscara antes de rozar el borde

/* ---------- escena ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const S=new T.Scene(),C=new T.PerspectiveCamera(60,1,.08,1200),dolly=new T.Group(),carro=new T.Group(),mundo=new T.Group();dolly.add(C);carro.add(dolly);S.add(carro,mundo);mundo.scale.setScalar(ESC);
const bosque=Bosque.crear(mundo),sol=bosque.sun;S.fog=mundo.fog;S.fog.near*=ESC;S.fog.far/=ESC;for(const o of mundo.children)if(o.renderOrder>=5)o.visible=false;    // el polen y los haces no saben de escalas
Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:20,far:110});sol.shadow.camera.updateProjectionMatrix();sol.shadow.bias=-.0005;sol.shadow.normalBias=.04;const HACIASOL=sol.position.clone().normalize();
const g4=new T.DataTexture(new Uint8Array([120,185,235,255]),4,1,T.RedFormat);g4.minFilter=g4.magFilter=T.LinearFilter;g4.needsUpdate=true;
const toon=(c,o={})=>new T.MeshToonMaterial({color:c,gradientMap:g4,...o}),TINTA=new T.MeshBasicMaterial({color:'#4a2f22',side:T.BackSide});

/* ---------- la pista ----------  una espiral hacia adentro que baja; P[i] cada PASO metros: punto, rumbo y curva (positiva: a la derecha) */
const PASO=.5,P=[];{const cruda=u=>{const a=u*VUELTAS*2*PI,r=46-22*u+3.5*Math.sin(u*OLAS*2*PI)*ss(0,.08,u)*ss(1,.9,u),x=-Math.sin(a)*r,z=Math.cos(a)*r;return V(x,bosque.alt(x/ESC,z/ESC)*ESC+.3+4.5*(1-ss(0,1,u))+.45*Math.sin(u*9*PI)*ss(0,.1,u)*ss(1,.88,u),z)};
 let q=cruda(0),falta=0;P.push({p:q});for(let i=1;i<=8000;i++){const n=cruda(i/8000),d=n.distanceTo(q);falta+=d;if(falta>=PASO){falta-=PASO;P.push({p:n.clone().lerp(q,falta/d)})}q=n}
 P.forEach((o,i)=>{const a=P[Math.max(0,i-1)].p,b=P[Math.min(P.length-1,i+1)].p;o.r=Math.atan2(-(b.x-a.x),-(b.z-a.z));if(i){let d=o.r-P[i-1].r;d-=Math.round(d/2/PI)*2*PI;o.r=P[i-1].r+d}});
 const k=P.map((o,i)=>{const a=Math.max(0,i-4),b=Math.min(P.length-1,i+4);return-(P[b].r-P[a].r)/((b-a)*PASO)});P.forEach((o,i)=>o.k=k[i])}
const LARGO=(P.length-1)*PASO,META=LARGO-16,sal={p:V(),r:0,k:0},en=(s,o=sal)=>{const f=cl(s/PASO,0,P.length-1.001),i=Math.floor(f),t=f-i,a=P[i],b=P[i+1];o.p.lerpVectors(a.p,b.p,t);o.r=a.r+(b.r-a.r)*t;o.k=a.k+(b.k-a.k)*t;return o};
const lado=(s,d,y=0)=>{const q=en(s,{p:V(),r:0,k:0});return V(q.p.x+Math.cos(q.r)*d,q.p.y+y,q.p.z-Math.sin(q.r)*d)};      // un punto a d metros a la derecha del centro
{const X=[[-1,1],[-ANCHO/2-.5,.0],[-ANCHO/2-.05,.05],[-ANCHO/2+.05,.02],[-ANCHO/4,0],[0,.02],[ANCHO/4,0],[ANCHO/2-.05,.02],[ANCHO/2+.05,.05],[ANCHO/2+.5,0],[1,1]],Q=[],K=[],I=[],n=X.length,cc=h=>new T.Color(h),ti=[cc('#e2c48b'),cc('#d6b478')],bo=cc('#b98d57'),ve=cc('#7ea94a'),ab=cc('#5f9142'),c=new T.Color();
 P.forEach((o,i)=>{const h=o.p.y,suelo=(x,z)=>bosque.alt(x/ESC,z/ESC)*ESC-.05;X.forEach(([d,y],j)=>{const orilla=j===0||j===n-1;if(orilla){const s=Math.sign(j-1),d2=s*(ANCHO/2+.6+Math.max(0,h-.2)*1.25);d=d2}const x=o.p.x+Math.cos(o.r)*d,z=o.p.z-Math.sin(o.r)*d;Q.push(x,orilla?suelo(x,z):h+y,z);c.copy(orilla?ab:j===1||j===n-2?ve:j===2||j===n-3?bo:ti[Math.floor(i*PASO/4)%2]);K.push(c.r,c.g,c.b);if(i&&j){const a=(i-1)*n+j-1;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}})});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,toon('#ffffff',{vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;S.add(m)}
// lo sembrado que quedó sobre la pista se quita
{const m=new T.Matrix4(),p=V(),s=V(),q=new T.Quaternion(),c=new T.Color();for(const o of mundo.children){if(!o.isInstancedMesh||o.count<10&&o.material.isMeshBasicMaterial&&!o.material.fog)continue;o.geometry.computeBoundingSphere();const b=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox),an=Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z);
  let van=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(p,q,s);const x=p.x*ESC,z=p.z*ESC,lim=ANCHO/2+.9+an*s.x*ESC;let d=1e9,h=0;for(let k=0;k<P.length;k+=3){const e=(P[k].p.x-x)**2+(P[k].p.z-z)**2;if(e<d){d=e;h=P[k].p.y}}if(Math.sqrt(d)<lim+Math.max(0,h-.6)*1.25)continue;o.setMatrixAt(van,m);if(o.instanceColor){o.getColorAt(i,c);o.setColorAt(van,c)}van++}o.count=van;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
const o3=new T.Object3D(),copias=(geo,mat,L,sombra=false)=>{const m=new T.InstancedMesh(geo,mat,L.length);L.forEach((q,i)=>{o3.position.copy(q.p);o3.rotation.set(0,q.ry||0,0);o3.scale.setScalar(q.s||1);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);if(q.c)m.setColorAt(i,new T.Color(q.c))});m.castShadow=sombra;m.receiveShadow=!mat.side;m.frustumCulled=false;S.add(m);return m};
// honguitos en las dos orillas: marcan el borde y dan la velocidad
{const L=[],so=[];for(let s=3;s<LARGO-1;s+=4)for(const l of[-1,1]){const p=lado(s,l*(ANCHO/2+.28));L.push({p});so.push({p:p.clone().add(V(0,.3,0)),c:Math.round(s/4)%2?'#f0705a':'#ffc531'})}copias(new T.CylinderGeometry(.07,.1,.34,6,1,true).translate(0,.15,0),toon('#fff1d6'),L);const g=new T.SphereGeometry(.21,10,4,0,2*PI,0,PI/2);g.scale(1,.8,1);copias(g,toon('#ffffff'),so,true);const b=new T.SphereGeometry(.235,10,4,0,2*PI,0,PI/2);b.scale(1,.8,1);copias(b.translate(0,-.015,0),TINTA,so)}
// letreros pintados
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return[c.getContext('2d'),t]};
{const m=en(META,{p:V(),r:0,k:0}),a=new T.Group();a.position.copy(m.p);a.rotation.y=m.r;S.add(a);for(const x of[-1,1]){const q=new T.Mesh(new T.CylinderGeometry(.13,.18,3.8,10),toon('#9a6a45'));q.position.set(x*(ANCHO/2+.35),1.7,0);q.castShadow=true;a.add(q)}const[g,t]=tela(1024,192);g.fillStyle='#ffc531';g.fillRect(0,0,1024,192);g.strokeStyle='#0b3440';g.lineWidth=14;g.strokeRect(7,7,1010,178);g.fillStyle='#0b3440';g.textAlign='center';g.font='600 120px Outfit,sans-serif';g.fillText('FINISH',512,138);t.needsUpdate=true;const c=new T.Mesh(new T.PlaneGeometry(6.2,1.16),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));c.position.set(0,3.4,0);a.add(c)}
// bellotas: se juntan pasando por encima
const bellotas=[];for(let i=0;i<15;i++){const s=18+(META-30)*i/14,d=1.15*[0,1,1,-1,-1,0,1,-1][i%8],m=bosque.bellota(.2);m.position.copy(lado(s,d,.55));S.add(m);bellotas.push({s,d,m,on:true})}

/* ---------- la cáscara: queda quieta alrededor de quien juega ---------- */
const nuez=new T.Group();carro.add(nuez);const ruedas=[];
{const g=new T.SphereGeometry(1,40,18,0,2*PI,PI/2,PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+.022*Math.sin(a*14+y*5)*Math.min(1,-y*4+.25),pun=z<0?1+.10*Math.pow(Math.max(0,-z),6):1;p.setXYZ(i,x*.62*k,.66+y*.52*k,z*.92*k*pun)}g.computeVertexNormals();
 const f=new T.Mesh(g,toon('#a9713f'));f.castShadow=true;const d=new T.Mesh(g.clone().scale(.95,.97,.95).translate(0,.02,0),toon('#c58a55',{side:T.BackSide}));d.receiveShadow=true;nuez.add(f,d);
 const n=72,B=[];for(let i=0;i<n;i++){const a=i/n*2*PI,z=Math.cos(a),x=Math.sin(a),pun=z<0?1+.10*Math.pow(-z,6):1;B.push(V(x*.605,.665,z*.90*pun))}const c=new T.CatmullRomCurve3(B,true);nuez.add(Object.assign(new T.Mesh(new T.TubeGeometry(c,90,.026,8,true),toon('#8a5630')),{castShadow:true}));
 for(const[x,z]of[[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]]){const r=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.2,.2,.1,18).rotateZ(PI/2),toon('#6b3d2a')),k=new T.Mesh(new T.SphereGeometry(.07,10,8),toon('#ffc531'));k.position.x=Math.sign(x)*.05;r.add(m,k);for(let i=0;i<5;i++){const q=new T.Mesh(new T.SphereGeometry(.03,8,6),toon('#e8c08a'));q.position.set(Math.sign(x)*.05,Math.cos(i*1.257)*.13,Math.sin(i*1.257)*.13);r.add(q)}m.castShadow=true;r.position.set(x,.2,z);nuez.add(r);ruedas.push(r)}}
// manubrio de ramita
const PUNO=.23,EJE=V(0,.80,-.50),manubrio=new T.Group();manubrio.position.copy(EJE);carro.add(manubrio);
{const m=toon('#8a5a3c'),pon=(g,mt,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;manubrio.add(o);return o};pon(new T.CapsuleGeometry(.017,.5,4,10),m,0,0,0,0,PI/2);for(const x of[-1,1])pon(new T.CapsuleGeometry(.024,.10,4,12),toon('#a995f0'),x*PUNO,0,0,0,PI/2);pon(new T.SphereGeometry(.036,14,10),toon('#ffc531'),0,.005,0);
 const e=new T.Mesh(new T.CylinderGeometry(.018,.026,.42,10),m);e.position.set(0,.65,-.60);e.rotation.x=.5;nuez.add(e)}
// oscurece los bordes de la vista al girar; no tapa la cáscara, que está más cerca
const borde=new T.Mesh(new T.RingGeometry(.5,6,48,6),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0}},vertexShader:'varying float r;void main(){r=length(position.xy);gl_Position=projectionMatrix*vec4(position.xy*3.,-3.,1.);}',fragmentShader:'varying float r;uniform float k;void main(){gl_FragColor=vec4(.035,.10,.08,k*smoothstep(1.15-.55*k,1.75-.55*k,r));}'}));borde.frustumCulled=false;borde.renderOrder=50;carro.add(borde);

/* ---------- las dos te esperan en la meta ---------- */
const publico=[];const listo=Criaturas.cargar(new URL('../criaturas/',document.baseURI).href).then(k=>{[['rosada',-3.3],['verde',3.3]].forEach(([n,d],i)=>{const q=k.crear(n,.012),c=new T.Group();c.add(q);c.quien=q;c.scale.setScalar(2.1);const f=en(LARGO-8,{p:V(),r:0,k:0});c.position.set(d,0,-5.6).applyAxisAngle(Y,f.r).add(f.p).setY(f.p.y+.35);c.rotation.y=f.r-Math.atan2(d,5.6);const a=new T.Mesh(new T.CylinderGeometry(.95,1.1,1.2,18),toon('#9a6a45'));a.position.copy(c.position).y-=.6;a.castShadow=a.receiveShadow=true;S.add(a);c.visible=false;S.add(c);publico.push(c)});R.compile(S,C)});

/* ---------- juego ---------- */
let acomoda=null;            // al entrar te pone de frente y a tu altura ('todo'); al empezar, solo a tu altura ('alto')
const J={nivel:1,st:'menu',t:0,u:0,s:4,d:0,f:0,v:0,juntas:0,roces:0,rumbo:0,giro:0},mando={x:0,gas:0,freno:0};let toque=0,resto=0;            // f: desvío del rumbo de la pista, a la derecha. st: menu | cuenta | corre | pausa | meta
function empieza(n){Object.assign(J,{nivel:n,st:'cuenta',t:0,u:0,s:4,d:0,f:0,v:0,juntas:0,roces:0,giro:0});acomoda||='alto';for(const b of bellotas)b.on=true;tocar(true);suena('cuenta');pinta()}
function paso(dt){const D=NIVEL[J.nivel],q=en(J.s),fin=J.st==='meta',gas=fin?0:D.solo||mando.gas,quiere=fin?Math.min(D.max,Math.max(0,LARGO-8-J.s)*1.2):gas*D.max*(1-mando.freno),sube=quiere>J.v;
 J.v+=cl(quiere-J.v,-(fin?4.5:mando.freno>.1?4.5:1.5)*dt,(sube?2.4:0)*dt);const ds=J.v*dt,x=fin?0:mando.x,agarre=cl(J.v/2,0,1),guia=fin?1:D.guia;
 // con guía el camino te lleva y el manubrio te mueve dentro de él; sin guía, tú tomas cada curva
 const g=x*D.giro*agarre-(guia?.0:q.k*J.v)-guia*(J.f*1.7+J.d*.14)*agarre;J.f=cl(J.f+g*dt,-.9,.9);const av=ds*Math.cos(J.f)/(1-q.k*J.d);J.s+=av;J.d+=ds*Math.sin(J.f);
 toque-=dt;if(Math.abs(J.d)>LADO){const l=Math.sign(J.d);J.d=l*LADO;if(J.f*l>0){if(toque<=0){J.roces++;suena('tope');vibra(.5,60)}toque=.5;J.f-=l*Math.min(Math.abs(J.f),.8*dt);J.v=Math.max(Math.min(J.v,D.max*.5),J.v-5*dt)}}
 for(const b of bellotas)if(b.on&&Math.abs(b.s-J.s)<.75&&Math.abs(b.d-J.d)<.85){b.on=false;J.juntas++;suena('junta');vibra(.35,40);pinta()}
 if(!fin&&J.s>=META){J.st='meta';J.u=0;suena('gana');vibra(.8,200);pinta()}J.s=Math.min(J.s,LARGO-8);
 for(const r of ruedas)r.rotation.x-=ds/.2}
const ojo={p:V(),r:0,k:0};
function mueve(t,dt){const s0=Math.floor(J.t);J.u+=dt;if(J.st==='cuenta'){const a=Math.floor(J.u-dt),b=Math.floor(J.u);if(b!==a&&b<3)suena('cuenta');if(b!==a)pinta();if(J.u>=3){J.st='corre';suena('empieza');vibra(.6,120);pinta()}}
 if(J.st==='corre'){J.t+=dt;if(Math.floor(J.t)!==s0)pinta()}
 if(J.st==='corre'||J.st==='meta'){resto=Math.min(resto+dt,.06);while(resto>=1/120){paso(1/120);resto-=1/120}}
 en(J.s,ojo);const r=ojo.r-J.f;J.giro+=(cl(Math.abs(r-J.rumbo)/dt,0,2)-J.giro)*(1-Math.exp(-dt*6));J.rumbo=r;carro.position.set(ojo.p.x+Math.cos(ojo.r)*J.d,ojo.p.y+.03,ojo.p.z-Math.sin(ojo.r)*J.d);carro.rotation.y=r;carro.updateMatrixWorld(true);
 manubrio.rotation.y+=(-mando.x*.5-manubrio.rotation.y)*(1-Math.exp(-dt*18));const anda=J.st==='corre'||J.st==='meta';borde.material.uniforms.k.value+=((anda?cl(J.giro/.55,0,1)*.62*cl(J.v/3,0,1):0)-borde.material.uniforms.k.value)*(1-Math.exp(-dt*5));borde.visible=borde.material.uniforms.k.value>.02;
 for(const b of bellotas){b.m.visible=b.on&&b.s-J.s>-3&&b.s-J.s<55;b.m.rotation.y=t*1.4+b.s}
 publico.forEach((c,i)=>{c.visible=J.s>LARGO-75;if(c.visible)Actuar.pose(c.quien,t+i,J.st==='meta'?(J.u+i*.6)%5.5:null,false)});
 rueda_(anda?J.v:0)}

/* ---------- sonido ---------- */
let ac=null,sale=null,mus=null,buf=null,ruedaS=null,quiero=false;const musicaSi=()=>opt.mus!==false,sonidoSi=()=>opt.snd!==false,trae=f=>fetch(new URL('../criaturas/'+f,document.baseURI).href).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)),VUELTA=64*60/112;
function sonido(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();sale=ac.createGain();sale.connect(ac.destination);
  // el rodar: aire grave que sube con la velocidad
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);let s=5,u=0;for(let i=0;i<d.length;i++){s=Math.imul(s,1103515245)+12345|0;u+=((s>>16&32767)/16384-1-u)*.08;d[i]=u*3}const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=b;o.loop=true;f.type='lowpass';f.frequency.value=150;g.gain.value=0;o.connect(f).connect(g).connect(sale);o.start();ruedaS={f,g}}
 ac.resume?.();volumen()}
function rueda_(v){if(!ruedaS)return;const k=cl(v/7.4,0,1);ruedaS.g.gain.setTargetAtTime(k*.4,ac.currentTime,.08);ruedaS.f.frequency.setTargetAtTime(110+170*k,ac.currentTime,.1)}
function suena(q){if(ac&&ac.state==='running'&&sonidoSi())Sonidos.toca(ac,sale,q)}
async function tocar(si){quiero=si;if(!ac)return;if(!si){if(mus){mus.g.gain.setTargetAtTime(0,ac.currentTime,.2);mus.s.stop(ac.currentTime+1);mus=null}return}if(mus)return;try{buf??=await trae('musica5.mp3')}catch{return}if(!quiero||mus)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=true;s.loopStart=.25;s.loopEnd=.25+VUELTA;g.gain.value=0;s.connect(g).connect(ac.destination);s.start(0,.25);mus={s,g};volumen()}
function volumen(){if(sale)sale.gain.value=sonidoSi()?.9:0;if(mus)mus.g.gain.setTargetAtTime(musicaSi()?.5:0,ac.currentTime,.15);$('mus').textContent=eti('mus');$('snd').textContent=eti('snd')}
const eti=k=>k==='mus'?'Music: '+(musicaSi()?'on':'off'):'Sound: '+(sonidoSi()?'on':'off'),cambia=k=>{opt[k]=opt[k]===false;guarda();sonido();if(k==='snd')suena('boton')};
const NOM={1:'Easy',2:'Hard'},reloj=()=>{const s=Math.floor(J.t);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},cuantas=()=>`${J.juntas} of ${bellotas.length} acorns`;

/* ---------- letrero y tablero de la cáscara: viajan contigo ---------- */
const btns=[],letrero=new T.Group(),B={},tab={};letrero.position.set(0,1.32,-2.1);carro.add(letrero);letrero.visible=false;
function boton(k,s,c,act,w,h,x,y,padre){const[q,tx]=tela(400,Math.round(400*h/w)),A=q.canvas.height,m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,fog:false}));m.position.set(x,y,.002);padre.add(m);let was;m.userData={k,act};m.label=s=>{if(s===was)return;was=s;q.fillStyle=c;q.fillRect(0,0,400,A);q.strokeStyle='#0b3440';q.lineWidth=10;q.strokeRect(5,5,390,A-10);q.fillStyle=k==='out'?'#ffffff':'#0b3440';let f=Math.min(80,A*.6);do q.font=`600 ${f}px Outfit,sans-serif`;while(q.measureText(s).width>360&&(f-=4)>20);q.textAlign='center';q.fillText(s,200,A/2+f*.34);tx.needsUpdate=true};m.label(s||' ');B[k]=m;btns.push(m);return m}
{const o=new T.Mesh(new T.BoxGeometry(1.36,.86,.04),toon('#8a5a38'));o.position.z=-.025;letrero.add(o);const[g,t]=tela(1024,300),m=new T.Mesh(new T.PlaneGeometry(1.26,.369),new T.MeshBasicMaterial({map:t,fog:false}));m.position.set(0,.215,.001);letrero.add(m);letrero.g=g;letrero.t=t;
 [['1','Easy','#8fd06a',()=>empieza(1)],['2','Hard','#ffc531',()=>empieza(2)],['mus','','#fff6e6',()=>cambia('mus')],['snd','','#fff6e6',()=>cambia('snd')],['home','Home','#a5ecd0',()=>{irse=true;const s=R.xr.getSession();s?s.end():location.href='../criaturas/'}],['out','Exit','#d9573f',()=>R.xr.getSession()?.end()]].forEach(([k,s,c,a],i)=>boton(k,s,c,a,.405,.17,(i%3-1)*.428,-.085-Math.floor(i/3)*.19,letrero));
 const f=new T.Mesh(new T.BoxGeometry(.60,.17,.03),toon('#8a5a38'));f.position.set(0,-.535,-.02);letrero.add(f);boton('sigue','Keep going','#8fd06a',()=>sigue(),.56,.14,0,-.535,letrero);B.sigue.marco=f;
 const p=new T.Group();p.position.set(0,.80,-.86);p.rotation.x=-.55;carro.add(p);const[g2,t2]=tela(512,150),q=new T.Mesh(new T.PlaneGeometry(.41,.12),new T.MeshBasicMaterial({map:t2,fog:false})),w=new T.Mesh(new T.BoxGeometry(.66,.15,.02),toon('#8a5a38'));w.position.z=-.012;q.position.set(-.105,0,.001);p.add(w,q);Object.assign(tab,{g:g2,t:t2,p});boton('menu','Menu','#fff6e6',()=>pausa(),.19,.12,.215,0,p)}
function pausa(){if(J.st==='corre'||J.st==='cuenta'){J.antes=J.st;J.st='pausa';pinta()}}
function sigue(){if(J.st==='pausa'){J.st='cuenta';J.u=0;suena('cuenta');pinta()}}
function pinta(){const g=letrero.g,w=(s,y,px,c='#0b3440')=>{g.fillStyle=c;g.font=`600 ${px}px Outfit,sans-serif`;g.fillText(s,512,y,960)},menu=J.st==='menu'||J.st==='pausa'||J.st==='meta';letrero.visible=VR&&(menu||J.st==='cuenta');for(const m of btns)if(m.parent===letrero)m.visible=J.st!=='cuenta'&&(m!==B.sigue||J.st==='pausa');B.sigue.marco.visible=B.sigue.visible;tab.p.visible=VR;B.menu.visible=J.st==='corre'||J.st==='cuenta';
 g.fillStyle='#fff6e6';g.fillRect(0,0,1024,300);g.strokeStyle='#0b3440';g.lineWidth=12;g.strokeRect(6,6,1012,288);g.textAlign='center';
 if(J.st==='menu'){w('Nutshell Run',100,86,'#d9573f');w('Hold the bar with both paws and turn it',178,46);w('Pull it toward you to slow down',240,42)}
 else if(J.st==='cuenta'){w(String(cl(3-Math.floor(J.u),1,3)),165,170,'#d9573f');w(J.nivel===1?'It rolls by itself. You steer!':'Right trigger to go, left trigger to brake',250,42)}
 else if(J.st==='meta'){w('You made it!',110,92,'#d9573f');w(`${reloj()}  ·  ${cuantas()}`,196,60);w(J.nivel===1?'Now try Hard':'You beat Hard!',256,42)}
 else{w('Paused',120,92,'#d9573f');w(`${reloj()}  ·  ${cuantas()}`,206,58)}letrero.t.needsUpdate=true;
 const h=tab.g;h.fillStyle='#fff6e6';h.fillRect(0,0,512,150);h.fillStyle='#0b3440';h.textAlign='center';h.font='600 74px Outfit,sans-serif';h.fillText(reloj(),130,102);h.fillStyle='#d9573f';h.font='600 52px Outfit,sans-serif';h.fillText(`${J.juntas} / ${bellotas.length}`,370,96);tab.t.needsUpdate=true;
 $('stat').textContent=J.st==='meta'?`You made it! ${reloj()} · ${cuantas()}`:J.st==='cuenta'?`${NOM[J.nivel]}. Drag left or right to steer · ${cl(3-Math.floor(J.u),1,3)}`:`${reloj()} · ${cuantas()}`}

/* ---------- visor ---------- */
let VR=false,irse=false,hands=[],modo='demo';const ray=new T.Raycaster(),rm=new T.Matrix4(),v1=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),dead=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
const buzz=(h,f,ms)=>h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(f,ms)?.catch?.(()=>{}),vibra=(f,ms)=>{for(const h of hands)if(h.tiene)buzz(h,f,ms)};
function mano(i){const aim=R.xr.getController(i),grip=R.xr.getControllerGrip(i),h={aim,grip,src:null,side:null,over:null,tiene:null,con:new Set(),pos:V(),q:new T.Quaternion(),pata:new T.Group()};h.pata.visible=false;carro.add(h.pata);
 h.line=new T.Mesh(new T.CylinderGeometry(.0018,.0018,1,6).translate(0,.5,0).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));h.line.visible=false;aim.add(h.line);h.dot=new T.Mesh(new T.SphereGeometry(.012,12,8),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));h.dot.visible=false;S.add(h.dot);
 aim.addEventListener('connected',e=>{h.src=e.data;h.side=e.data.handedness;h.pata.clear();h.pata.add((h.patas??={})[h.side]??=Reino.pata(h.side==='left'?-1:1))});aim.addEventListener('disconnected',()=>{h.src=h.side=h.over=h.tiene=null;h.con.clear();h.pata.visible=h.dot.visible=h.line.visible=false});
 aim.addEventListener('selectstart',()=>{sonido();if(h.over&&!h.tiene){buzz(h,.7,60);if(h.over!==B.snd)suena('boton');h.over.userData.act()}else toma(h,'gatillo')});grip.addEventListener('squeezestart',()=>{sonido();toma(h,'agarre')});aim.addEventListener('selectend',()=>suelta(h,'gatillo'));grip.addEventListener('squeezeend',()=>suelta(h,'agarre'));dolly.add(aim,grip);return h}
const cerca=h=>v1.copy(h.pos).sub(EJE).length()<.55;           // no hay que atinarle: basta con tener la mano por delante
const enPista=()=>J.st==='corre'||J.st==='cuenta';
function toma(h,con){if(!h.src)return;h.con.add(con);if(h.tiene||!enPista()||!cerca(h))return;h.tiene={p:h.pos.clone(),l:h.side==='left'?-1:1};buzz(h,.4,40);suena('toma')}
function suelta(h,con){h.con.delete(con);if(!h.con.size)h.tiene=null}
// como una bici (una mano adelante y la otra atrás) o como un volante (una baja y la otra sube): sirven las dos. Jalar las dos hacia ti frena
function conManos(){let x=0,z=0,c=0,ax=0,gas=0,fr=0;for(const h of hands){const g=h.src&&!h.src.hand&&h.src.gamepad;if(g){const a=dead(g.axes[2]||0);if(Math.abs(a)>Math.abs(ax))ax=a;const k=g.buttons[0]?.value||0;if(h.side==='right')gas=k;else fr=k;const m=!!(g.buttons[4]?.pressed||g.buttons[5]?.pressed);if(m&&!h.menu){buzz(h,.5,50);suena('boton');J.st==='pausa'?sigue():pausa()}h.menu=m}const a=h.tiene;if(!a)continue;const dz=h.pos.z-a.p.z,dy=h.pos.y-a.p.y;x+=a.l*(dz-dy)/PUNO;z+=dz;c++}
 const conDedos=hands.some(h=>h.src?.hand);let m=c?x/c/.5:0;m=Math.abs(m)<.06?0:cl(m-Math.sign(m)*.06,-1,1);mando.x+=((Math.abs(ax)>Math.abs(m)?ax:m)-mando.x)*.35;mando.gas=conDedos?1:gas;mando.freno=Math.max(NIVEL[J.nivel].solo?0:fr,c===2?cl((z/2-.07)/.12,0,1):0)}      // en Easy el gatillo solo agarra: así nadie frena sin querer
function enVR(){const E=R.xr.getReferenceSpace(),W=R.xr.getFrame?.()?.getViewerPose(E);if(W&&acomoda){const todo=acomoda==='todo',o=W.transform;acomoda=null;v1.set(0,0,-1).applyQuaternion(q1.set(o.orientation.x,o.orientation.y,o.orientation.z,o.orientation.w)).setY(0);if(v1.lengthSq()<1e-6)v1.set(0,0,-1);const a=todo?Math.atan2(-v1.x,-v1.z):-dolly.rotation.y;dolly.rotation.set(0,-a,0);dolly.position.set(o.position.x,o.position.y,o.position.z).applyAxisAngle(Y,-a).negate().add(V(0,OJOS,0));dolly.updateMatrixWorld(true);for(const h of hands)h.tiene=null}
 carro.getWorldQuaternion(q2).invert();for(const h of hands){h.over=null;if(!h.src){h.pata.visible=false;continue}h.aim.updateMatrixWorld(true);h.grip.updateMatrixWorld(true);h.aim.getWorldQuaternion(h.q).premultiply(q2);carro.worldToLocal((h.grip.visible?h.grip:h.aim).getWorldPosition(h.pos));h.pata.visible=true;h.pata.scale.setScalar(.55);
  // si apretaste antes de llegar, lo toma al acercarte; en los letreros las manos quedan libres para señalar
  if(!enPista())h.tiene=null;else if(!h.tiene&&h.con.size)toma(h,[...h.con][0]);
 
  if(h.tiene){h.pata.position.set(h.tiene.l*PUNO,.02,.02).applyAxisAngle(Y,manubrio.rotation.y).add(EJE);h.pata.rotation.set(-.1,manubrio.rotation.y-h.tiene.l*-.15,0)}else{h.pata.position.copy(h.pos);h.pata.quaternion.copy(h.q)}
  ray.ray.origin.setFromMatrixPosition(h.aim.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rm.extractRotation(h.aim.matrixWorld));const L=btns.filter(m=>m.visible&&m.parent.visible),anda=enPista(),q=!h.tiene&&!(anda&&(h.con.size||v1.copy(h.pos).sub(EJE).length()<.38))&&ray.intersectObjects(L,false)[0];h.line.visible=h.dot.visible=!!q;if(q){h.over=q.object;h.line.scale.z=q.distance;h.dot.position.copy(q.point)}}
 conManos();for(const m of btns){const k=m.userData.k;m.material.color.set(hands.some(h=>h.over===m)?'#ffffff':'#e4dfd6');if(k==='mus'||k==='snd')m.label(eti(k))}}
async function entrar(){$('vr').disabled=true;sonido();try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']});await listo;VR=true;if(!hands.length)hands=[0,1].map(mano);C.position.set(0,0,0);C.quaternion.identity();
  s.addEventListener('end',()=>{VR=false;tocar(false);for(const h of hands){h.tiene=null;h.con.clear();h.pata.visible=h.dot.visible=h.line.visible=false}if(irse){location.href='../criaturas/';return}dolly.position.set(0,0,0);dolly.quaternion.identity();setTimeout(portada,50)});
  R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');await R.xr.setSession(s);R.xr.setFoveation(1);R.xr.getReferenceSpace()?.addEventListener?.('reset',()=>{acomoda='todo'});acomoda='todo';menu();tocar(true)}catch(e){console.warn(e);VR=false;$('msg').hidden=false;$('msg').textContent='Could not enter VR. '+String(e.message||e).slice(0,140)}$('vr').disabled=false}
function menu(){Object.assign(J,{st:'menu',t:0,u:0,s:4,d:0,f:0,v:0,juntas:0,giro:0});mando.x=mando.gas=mando.freno=0;for(const b of bellotas)b.on=true;pinta()}

/* ---------- pantalla: vista rápida ---------- */
let AN=0,AL=0,dedo=null;function pantalla(){if(innerWidth!==AN||innerHeight!==AL){AN=innerWidth;AL=innerHeight;R.setSize(AN,AL,false);C.aspect=AN/AL;C.fov=C.aspect<1?78:62;C.updateProjectionMatrix()}C.position.set(0,OJOS+.12,.12);C.rotation.set(C.aspect<1?-.26:-.16,0,0);mando.gas=1;mando.freno=0;if(!dedo)mando.x*=.85}
$('c').onpointerdown=e=>{if(modo==='demo'||dedo)return;sonido();dedo={id:e.pointerId,x:e.clientX};$('c').setPointerCapture?.(e.pointerId)};$('c').onpointermove=e=>{if(dedo?.id===e.pointerId)mando.x=cl((e.clientX-dedo.x)/80,-1,1)};$('c').onpointerup=$('c').onpointercancel=e=>{if(dedo?.id===e.pointerId)dedo=null};
function portada(){modo='demo';$('card').hidden=false;$('bar').hidden=true;AN=0;menu();tocar(false)}
$('touch').onclick=()=>{modo='dedo';sonido();$('card').hidden=true;$('bar').hidden=false;empieza(1)};$('easy').onclick=()=>empieza(1);$('hard').onclick=()=>empieza(2);$('mus').onclick=()=>cambia('mus');$('snd').onclick=()=>cambia('snd');$('stop').onclick=portada;$('vr').onclick=entrar;
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();if(document.hidden)pausaVisor()});const pausaVisor=()=>{if(VR)pausa()};
if(navigator.xr&&(quest||!phone))navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(!ok)return;$('vr').hidden=false;$('touch').className='';if(quest){$('touch').hidden=true;$('lead').textContent='Sit in a nutshell and ride down the forest road. Hold the bar with both hands and turn it to steer. Best played sitting down. If you feel dizzy, stop and take a break.'}}).catch(()=>{});
let antes=0,par=false;R.setAnimationLoop(ms=>{const t=ms/1000,dt=cl(t-antes,.001,.05);antes=t;if(!VR)pantalla();mueve(t,dt);if(VR)enVR();sol.target.position.copy(carro.position).divideScalar(ESC);sol.position.copy(sol.target.position).addScaledVector(HACIASOL,20);bosque.tick(t,900);R.shadowMap.needsUpdate=(par=!par)||!VR;R.render(S,C)});
volumen();menu();document.fonts?.load?.('600 40px Outfit').then(()=>pinta()).catch(()=>{});
listo.then(()=>{$('msg').hidden=true}).catch(()=>{$('msg').textContent='Could not load the creatures. Check your connection and reload.'});
}
