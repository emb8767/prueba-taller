/* Tablas 3 y 4 del juego: el reino de helado. Vive en la página del bosque (criaturas/?bosque), que le presta el dibujante, el sonido y los botones (`host`).
   Tiene su propia escena, cámara y patitas. En la 3 la rosada tumba el castillo; en la 4, además, la verde roba piezas y se distrae con golosinas. */
const ReinoJuego={crear(host){
const T=THREE,{R,opt,cv}=host,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),azar=(a,b)=>a+Math.random()*(b-a),giroA=x=>Math.atan2(Math.sin(x),Math.cos(x));
let demo=true,VR=false,on=false;
const S=new T.Scene(),C=new T.PerspectiveCamera(56,1,.05,200),dolly=new T.Group();dolly.add(C);S.add(dolly);
const reino=Reino.crear(S),{huecos,piezas}=reino,N=huecos.length,Y=V(0,1,0),v1=V(),v2=V(),v3=V(),ojo=V(0,1.5,1.3),fwd=V(0,0,-1);

/* ---------- sonidos, graves y suaves ---------- */
let ac=null,sale=null,voz=null;
function sonido(){host.sonido();const a=host.audio();if(!a||a===ac)return;ac=a;sale=ac.createGain();sale.gain.value=.9;sale.connect(ac.destination);fetch(new URL('rosada.mp3',document.baseURI).href).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>voz=b).catch(()=>{})}
function tono(f,f2=f,d=.15,w=0,vol=.16,tipo='triangle',p=null){if(!ac||ac.state!=='running'||opt.snd===false)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain(),n=ac.createStereoPanner();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(p){v3.copy(p).sub(ojo);const L=Math.max(.4,Math.hypot(v3.x,v3.z));n.pan.value=cl((v3.x*-fwd.z+v3.z*fwd.x)/L,-1,1)*.8}o.connect(g).connect(n).connect(sale);o.start(t);o.stop(t+d+.03)}
const SON={toma:p=>tono(220,300,.1,0,.13,'triangle',p),encaja:p=>[262,330].forEach((f,i)=>tono(f,f,.2,i*.08,.16,'triangle',p)),cae:p=>tono(150,75,.12,0,.14,'sine',p),avisa:p=>[196,233,277].forEach((f,i)=>tono(f,f*1.06,.16,i*.17,.17,'triangle',p)),piso:p=>tono(95,42,.4,0,.5,'sine',p),
 risa:p=>[165,196,165].forEach((f,i)=>tono(f,f*1.1,.13,i*.14,.17,'triangle',p)),nam:p=>tono(140,95,.09,0,.12,'sine',p),hipo:p=>tono(130,250,.14,0,.18,'triangle',p),feliz:p=>[196,247,294].forEach((f,i)=>tono(f,f,.18,i*.1,.15,'triangle',p)),
 gana:()=>[196,262,330,392].forEach((f,i)=>tono(f,f,.42,i*.15,.17)),pierde:()=>[262,220,196].forEach((f,i)=>tono(f,f,.34,i*.2,.14)),cuenta:()=>tono(262,262,.12,0,.13)};
function canta(){if(!voz||opt.snd===false)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=voz;g.gain.value=.45;s.connect(g).connect(sale);s.start()}

/* ---------- el juego ----------
   Dificultad: RITMO. Desde el segundo `desde`, tumba `n` piezas en cada salto y espera `cada` segundos.
   Si ya faltan 3 o más, salta pero no tumba nada: así quien va despacio también puede ganar. CANSA: segundos finales en que ya no salta, por tabla. */
const RONDA=90,CANSA={3:32,4:34},cansa=()=>CANSA[J.tabla],RITMO=[{desde:0,n:[1,1],cada:8.5},{desde:35,n:[1,2],cada:8.5},{desde:62,n:[2,2],cada:8.5}],ANILLO=1.55;
const J={tabla:3,st:'idle',t:0,prox:0,RONDA,suerte:Math.random};       // idle | count | run | win | lose
const puestas=()=>huecos.reduce((n,h)=>n+!!h.k,0),jugando=()=>J.st==='count'||J.st==='run';
function pon(k,h){k.st='puesta';k.h=h;k.v.set(0,0,0);k.p.copy(h.p);k.m.quaternion.identity();k.t=0;h.k=k}
function reinicia(){for(const h of huecos)h.k=null;for(const q of hands)q.tiene=null;dedo.k=null;for(const k of piezas){k.queda=1;pon(k,huecos[k.i])}for(const k of golos)repon(k);verde.tiene=null;verde.prox=LADRONA.llega;verde.muda();verde.pasa('vuelve')}
function empieza(espera=3){sonido();reinicia();Object.assign(J,{st:'count',t:espera,prox:.6});rosa.fase='anda';rosa.u=0;SON.cuenta();pinta()}
function termina(){reinicia();J.st='idle';rosa.fase='anda';rosa.u=0;pinta()}
function acaba(){const ok=puestas()===N;J.st=ok?'win':'lose';J.fin=0;J.logro=puestas();for(const q of hands)q.tiene&&suelta(q,true);if(dedo.k){dedo.k.st='cae';dedo.k=null}rosa.pasa('fiesta');verde.pasa('fiesta');if(ok){SON.gana();canta()}else SON.pierde();pinta();host.acaba(ok,J.tabla)}
// tumba una pieza que no sostenga a otra, de las más cercanas a la criatura; cae del lado del jugador para que se vea
function tumba(){const L=huecos.filter(h=>h.k&&!huecos.some(o=>o.base===h&&o.k));if(!L.length)return null;const d=h=>Math.hypot(h.p.x-rosa.p.x,h.p.z-rosa.p.z);L.sort((a,b)=>d(a)-d(b));const h=L[Math.floor(J.suerte()*Math.min(5,L.length))],k=h.k;h.k=null;k.h=null;return arroja(k)}
// la manda al suelo, cerca del jugador y lejos de otras piezas; `hacia`: ángulo de donde viene, para que no cruce el castillo
function arroja(k,hacia=null){k.st='cae';k.rebota=0;k.lanza=0;k.en=0;k.queda=1;const h=k,yo=Math.atan2(ojo.x,ojo.z),mia=hacia===null?yo:yo+cl(giroA(hacia-yo)*.5,-1,1),ab=hacia===null?1.25:.25;let mejor=-1,x=0,z=0;for(let i=0;i<14;i++){const a=mia+(VR?azar(-ab,ab):azar(-.48,.48)),r=VR?azar(1.08,1.5):azar(1.02,1.25),X=Math.sin(a)*r,Z=Math.cos(a)*r;let l=Math.min(1,Math.hypot(X-ojo.x,Z-ojo.z)*1.1);for(const o of piezas)if(o!==k&&o.st!=='puesta'){const e=o.st==='cae'&&o.va?o.va:o.p;l=Math.min(l,Math.hypot(e.x-X,e.z-Z))}if(l>mejor){mejor=l;x=X;z=Z}}
 k.va={x,z};const vy=azar(1.6,2.2),t=(vy+Math.sqrt(vy*vy+2*G*(h.p.y-k.r)))/G;k.v.set((x-h.p.x)/t,vy,(z-h.p.z)/t);k.w.set(azar(-4,4),0,azar(-4,4));return k}
const G=5,golos=[0,1,2].map(i=>{const m=reino.golosina(i);return{i,tipo:'dulce',dulce:true,m,p:m.position,r:.1,v:V(),t:0,st:'puesta',q0:new T.Quaternion().setFromAxisAngle(V(0,1,0),reino.giroMesa)}}),todas=[...piezas,...golos];
function repon(k){const a=(k.i-1)*.15,g=reino.giroMesa;k.st='puesta';k.m.visible=J.tabla===4;k.queda=1;k.lanza=0;k.t=0;k.v.set(0,0,0);k.p.set(reino.mesa.p.x+Math.cos(g)*a,reino.mesa.alto+.21,reino.mesa.p.z-Math.sin(g)*a);k.y=k.p.y;k.m.quaternion.copy(k.q0)}
const tomable=k=>k.st==='suelo'||k.st==='nueva'||k.st==='cae'||k.dulce&&k.st==='puesta'&&J.tabla===4;
for(const k of todas){k.w=V();k.escala=1}
function sirve(k){return huecos.filter(h=>!h.k&&h.tipo===k.tipo&&(!h.base||h.base.k)&&!piezas.some(o=>o!==k&&o.st==='vuela'&&o.h===h))}
// el hueco que le toca: el más cercano a la pieza o, si no, el que se apunta
function elige(k,ray,tol=.2,lejos=2.8){let m=null,b=.3;for(const h of sirve(k)){const d=h.p.distanceTo(k.p);if(d<b){b=d;m=h}}if(m||!ray)return m;b=tol;for(const h of sirve(k)){if(h.p.distanceTo(ray.origin)>lejos)continue;const d=ray.distanceToPoint(h.p);if(d<b){b=d;m=h}}return m}
function vuela(k,h){k.st='vuela';k.h=h;k.t=0;k.de=k.p.clone();k.dq=k.m.quaternion.clone()}
function encaja(k){const h=k.h;pon(k,h);k.t=.001;SON.encaja(h.p);if(k.mano)buzz(k.mano,.7,60);k.mano=null;pinta();if(J.st==='run'&&J.t<=cansa()&&puestas()===N)acaba()}
const Q0=new T.Quaternion(),q1=new T.Quaternion();
function fisica(dt){for(const k of todas){
  if(k.st==='vuela'){k.t+=dt/.26;const u=Math.min(1,k.t),e=u*u*(3-2*u);if(k.h.k||k.h.base&&!k.h.base.k){k.st='cae';k.h=null;k.rebota=0;k.va=null;continue}k.p.lerpVectors(k.de,k.h.p,e);k.p.y+=Math.sin(u*PI)*.12;k.m.quaternion.slerpQuaternions(k.dq,Q0,e);if(u>=1)encaja(k)}
  else if(k.st==='cae'){k.v.y-=G*dt;k.p.addScaledVector(k.v,dt);const s=k.w.length();if(s>.01)k.m.quaternion.premultiply(q1.setFromAxisAngle(v1.copy(k.w).divideScalar(s),s*dt));
   if(k.lanza){k.lanza-=dt;const h=k.lanza>0&&elige(k);if(h){vuela(k,h);continue}}
   const d=Math.hypot(k.p.x,k.p.z),m=Reino.RP+k.r*.8;if(k.p.y<Reino.PLATO+.75&&d<m&&(k.lanza||k.rebota>0)){const f=m/Math.max(.01,d);k.p.x*=f;k.p.z*=f;const n=(k.v.x*k.p.x+k.v.z*k.p.z)/(m*m);if(n<0){k.v.x-=1.4*n*k.p.x;k.v.z-=1.4*n*k.p.z}}
   const y=k.r*.86+reino.alt(k.p.x,k.p.z);if(k.p.y<y){k.p.y=y;if(k.v.y<-.5)SON.cae(k.p);k.rebota++;k.v.y=k.v.y<-.7?-k.v.y*.34:0;k.v.x*=.45;k.v.z*=.45;k.w.multiplyScalar(.4);if(!k.v.y&&Math.hypot(k.v.x,k.v.z)<.08){k.st='suelo';k.lanza=0;k.en=0}}
   if(d>3.4&&k.p.y<.6){k.v.x*=.8;k.v.z*=.8;const f=3/d;k.p.x+=(k.p.x*f-k.p.x)*.1;k.p.z+=(k.p.z*f-k.p.z)*.1}}
  else if(k.st==='suelo'){k.en=(k.en||0)+dt;k.m.quaternion.slerp(k.q0||Q0,1-Math.exp(-dt*8));k.p.y+=(k.r*.86+reino.alt(k.p.x,k.p.z)-k.p.y)*(1-Math.exp(-dt*8))}
  else if(k.st==='nueva'){k.t+=dt;k.p.y=k.y+.05*Math.abs(Math.sin(k.t*3.5));k.m.quaternion.setFromAxisAngle(Y,k.t*1.2)}
  else if(k.st==='mano')k.m.quaternion.slerp(k.q0||Q0,1-Math.exp(-dt*9));
  // al encajar hace un saltito de tamaño; si la miras o apuntas, crece un poco
  let e=1;if(k.st==='puesta'&&k.t>0){k.t+=dt*3;e=1+.16*Math.sin(Math.min(1,k.t)*PI);if(k.t>1)k.t=0}k.escala+=((k.mira?1.1:1)-k.escala)*(1-Math.exp(-dt*16));k.m.scale.setScalar(e*k.escala*(k.queda??1))}}
function reloj(dt,t){J.fin=(J.fin||0)+dt;if(!jugando())return;const a=Math.ceil(J.t);J.t-=dt;const b=Math.ceil(J.t);if(b!==a){if(J.st==='count'&&b>0||J.st==='run'&&b<=5&&b>0)SON.cuenta();pinta()}
 if(J.t<=0){if(J.st==='count'){J.st='run';J.t=RONDA;J.prox=.4;pinta()}else{acaba();return}}
 if(J.st==='run')J.prox-=dt}

/* ---------- la rosada: anda a brincos, avisa, salta y se ríe ---------- */
const rosa={g:new T.Group(),p:V(0,0,-ANILLO),a:PI,meta:PI,dir:PI,fase:'anda',u:0,alto:0,aplasta:0,c:null,de:null,k:1};S.add(rosa.g);rosa.g.scale.setScalar(.85);rosa.p=rosa.g.position;rosa.p.set(0,0,-ANILLO);
rosa.pasa=f=>{rosa.fase=f;rosa.u=0;if(rosa.c){rosa.de=Actuar.foto(rosa.c);rosa.k=0}};
const lejosDeTi=a=>Math.abs(giroA(a-Math.atan2(ojo.x,ojo.z)))>.95;
function vive(t,dt){const r=rosa,c=r.c;if(!c)return;r.u+=dt;let alto=0,ap=0,u=null,feliz=false,mirar=Math.atan2(ojo.x-r.p.x,ojo.z-r.p.z);
 const adentro=Math.atan2(-r.p.x,-r.p.z),cansada=J.st==='run'&&J.t<=cansa();
 if(r.fase==='anda'){if(cansada)r.pasa('cansada');else{const f=r.u%.62/.62;if(r.u===dt||f<r.f){const d=giroA(r.meta-r.a);r.desde=r.a;if(Math.abs(d)<.12){r.paso=0;let m=r.a;for(let i=0;i<12;i++){m=r.a+azar(.5,2.4)*(Math.random()<.5?-1:1);if(lejosDeTi(m))break}r.meta=m}else{let p=cl(d,-.34,.34);const s=giroA(r.a+p-Math.atan2(ojo.x,ojo.z));if(Math.abs(s)<.8&&Math.abs(s)<Math.abs(giroA(r.a-Math.atan2(ojo.x,ojo.z)))){r.meta=r.a-Math.sign(p)*1.5;p=0}r.paso=p}
    if(J.st==='run'&&J.prox<=0&&lejosDeTi(r.a)){r.pasa('avisa');SON.avisa(r.p)}}r.f=f;
   if(r.fase==='anda'){const k=cl((f-.15)/.6,0,1);r.a=r.desde+(r.paso||0)*k;alto=(r.paso?.17:.05)*4*k*(1-k);ap=f<.15?-.07*Math.sin(f/.15*PI):f>.75?-.09*Math.sin((f-.75)/.25*PI):.04;if(r.paso)mirar=r.a+Math.sign(r.paso)*1.2}}}
 if(r.fase==='avisa'){mirar=adentro;ap=-.13*Math.min(1,r.u/.25)+.025*Math.sin(r.u*26);if(r.u>1.15)r.pasa('salta')}
 if(r.fase==='salta'){mirar=adentro;const k=cl(r.u/.72,0,1);alto=.62*4*k*(1-k);ap=.08*Math.sin(k*PI);u=3.05+.5*k;if(k>=1){SON.piso(r.p);polvo.nace(r.p);tiembla=1;const w=RONDA-J.t,q=RITMO.findLast(x=>w>=x.desde),n=Math.round(q.n[0]+J.suerte()*(q.n[1]-q.n[0])+(J.suerte===Math.random?azar(-.2,.2):0));const lleno=N-puestas()>=3;if(J.st==='run')for(let i=0;i<(lleno?0:cl(n,q.n[0],q.n[1]));i++)tumba();J.prox=q.cada-3+(lleno?4:0);r.pasa('rie');pinta()}}
 if(r.fase==='rie'){feliz=true;ap=-.14*Math.exp(-r.u*7)+.035*Math.sin(r.u*22)*Math.exp(-r.u*1.4);if(r.u>1.2)r.pasa(cansada?'cansada':'anda')}
 if(r.fase==='cansada'){feliz=true;ap=-.10+.03*Math.sin(r.u*2.6);if(J.st!=='run'&&J.st!=='win'&&J.st!=='lose')r.pasa('anda')}
 if(r.fase==='fiesta'){if(J.st==='win'){u=2.86+r.u%2.6;estrellas.position.copy(r.p);estrellas.pon(r.u%2.6-.14)}else feliz=r.u<2;if(r.u>7.6){estrellas.pon(null);r.pasa('anda')}}else if(estrellas.visible)estrellas.pon(null);
 Actuar.pose(c,t,u,false,null,null);if(r.fase==='fiesta'||r.fase==='salta')c.rotation.y=0;if(r.fase==='salta')c.position.y=0;if(feliz){c.userData.cara.feliz.value=1;for(const o of['ojo_i','ojo_d'])c.userData.partes[o].scale.y=1}c.userData.cara.cierra.value=r.fase==='cansada'?1:0;
 if(r.de){r.k+=dt/.16;if(r.k>=1)r.de=null;else Actuar.mezcla(c,r.de,r.k)}
 r.p.set(Math.sin(r.a)*ANILLO,alto,Math.cos(r.a)*ANILLO);r.dir+=giroA(mirar-r.dir)*(1-Math.exp(-dt*9));r.g.rotation.y=r.dir;r.aplasta+=(ap-r.aplasta)*(1-Math.exp(-dt*30));r.g.scale.set(.85*(1-r.aplasta*.5),.85*(1+r.aplasta),.85*(1-r.aplasta*.5))}
/* ---------- la verde: roba piezas del suelo y se las come; una golosina la distrae ----------
   Dificultad: LADRONA. `llega`: segundos antes del primer robo; `cada`: descanso entre robos; `paso`: m/s; `come`: lo que tarda en comerse la pieza;
   `dulce`: lo que tarda con una golosina; `contenta`: cuánto más descansa si se la diste; `espera`: lo que respeta a una pieza recién caída; `repone`: lo que tarda la mesita en dar otra. */
const LADRONA={llega:9,cada:7,paso:1.15,come:12,dulce:6,contenta:8,espera:.8,repone:6},E2=.85;
const verde={g:new T.Group(),dir:0,fase:'espera',u:0,prox:LADRONA.llega,tiene:null,meta:null,casa:V(-2.3,0,-1.05),c:null,de:null,k:1,anda:0,aplasta:0};S.add(verde.g);verde.g.scale.setScalar(E2);verde.p=verde.g.position;verde.p.copy(verde.casa);
verde.pasa=f=>{verde.fase=f;verde.u=0;if(verde.c){verde.de=Actuar.foto(verde.c);verde.k=0}};
// su rincón: a un lado del jugador, el mismo lado en el que ya está
verde.muda=()=>{const yo=Math.atan2(ojo.x,ojo.z),a=yo+(giroA(Math.atan2(verde.p.x,verde.p.z)-yo)<0?-1:1)*azar(1.9,2.15);verde.casa.set(Math.sin(a)*2.55,0,Math.cos(a)*2.55)};
const plana=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),boca=o=>o.set(verde.p.x+Math.sin(verde.dir)*.36,verde.p.y+.5,verde.p.z+Math.cos(verde.dir)*.36);
const robable=k=>k.st==='suelo'&&k.en>LADRONA.espera&&!(VR&&plana(k.p,ojo)<.6);
// camino más corto en una cuadrícula de 20 cm, rodeando todo; se recalcula 4 veces por segundo. Devuelve el punto más lejano al que puede ir derecho
const LAR=36,PAS=.2,cola=new Int16Array(LAR*LAR),desde=new Int16Array(LAR*LAR),cen=i=>(i-LAR/2+.5)*PAS,celda=x=>cl(Math.floor(x/PAS)+LAR/2,0,LAR-1);
const libre=(x,z,O)=>O.every(([a,b,r])=>Math.hypot(x-a,z-b)>=r),derecho=(p,x,z,O)=>{const d=Math.hypot(x-p.x,z-p.z),n=Math.ceil(d/.08);for(let i=1;i<=n;i++)if(!libre(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n,O))return false;return true};
function ruta(p,q,cerca,O){const en=Math.max(cerca,.16);if(derecho(p,q.x+(p.x-q.x)*Math.min(1,cerca/Math.max(.01,plana(p,q))),q.z+(p.z-q.z)*Math.min(1,cerca/Math.max(.01,plana(p,q))),O))return[q.x,q.z];
 desde.fill(-1);let a=0,b=0,fin=-1;const ini=celda(p.z)*LAR+celda(p.x);cola[b++]=ini;desde[ini]=ini;while(a<b){const c=cola[a++],i=c%LAR,j=(c-i)/LAR;if(Math.hypot(cen(i)-q.x,cen(j)-q.z)<en){fin=c;break}
  for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+u,z=j+v,k=z*LAR+x;if(x<0||z<0||x>=LAR||z>=LAR||desde[k]>=0||!libre(cen(x),cen(z),O))continue;desde[k]=c;cola[b++]=k}}
 if(fin<0)return null;const L=[];for(let c=fin;c!==ini;c=desde[c])L.push(c);for(const c of L){const x=cen(c%LAR),z=cen(Math.floor(c/LAR));if(derecho(p,x,z,O))return[x,z]}const c=L.at(-1);return c===undefined?[q.x,q.z]:[cen(c%LAR),cen(Math.floor(c/LAR))]}
// camina hacia un punto sin tocar el castillo, a la rosada, al jugador ni los muebles; true al llegar
function camina(q,cerca,dt){const p=verde.p,r=verde.ruta??={t:0,q:new T.Vector3()};if(plana(p,q)<cerca)return true;const O=[[0,0,Reino.RP+.22],[rosa.p.x,rosa.p.z,.55],[letrero.position.x,letrero.position.z,.55],[reino.mesa.p.x,reino.mesa.p.z,.5],[reino.bandeja.p.x,reino.bandeja.p.z,.5]];if(VR)O.push([ojo.x,ojo.z,.55]);
 r.t-=dt;if(r.t<=0||plana(r.q,q)>.05||r.a&&Math.hypot(r.a[0]-p.x,r.a[1]-p.z)<.06){r.t=.25;r.q.copy(q);r.a=ruta(p,q,cerca,O.map(([a,b,R])=>[a,b,Math.min(R,Math.max(.05,Math.hypot(p.x-a,p.z-b)-.01))]))}
 const m=r.a||[q.x,q.z],x=m[0]-p.x,z=m[1]-p.z,d=Math.max(.001,Math.hypot(x,z)),s=Math.min(d,LADRONA.paso*dt);p.x+=x/d*s;p.z+=z/d*s;for(const[a,b,R]of O){const X=p.x-a,Z=p.z-b,l=Math.max(.01,Math.hypot(X,Z));if(l<R){const f=Math.min(R-l,1.2*dt)/l;p.x+=X*f;p.z+=Z*f}}verde.va=Math.atan2(x,z);verde.anda=1;return false}
function devuelve(){const k=verde.tiene;verde.tiene=null;if(k&&!k.dulce){arroja(k,Math.atan2(verde.p.x,verde.p.z));k.en=-3}pinta()}
// agradecida por la golosina, ella misma manda la pieza a su hueco; si todavía no se puede poner, la devuelve
function repara(){const k=verde.tiene,h=k&&!k.dulce&&sirve(k)[0];if(!h){devuelve();return}verde.tiene=null;k.queda=1;k.mano=null;vuela(k,h);pinta()}
// se la comió: sale una nueva en la bandeja, donde ella no roba
function hornea(){const k=verde.tiene;verde.tiene=null;k.queda=1;k.st='nueva';k.t=0;k.m.quaternion.identity();const n=piezas.filter(o=>o!==k&&o.st==='nueva').length;k.p.set(reino.bandeja.p.x+[0,-.17,.17][n%3],reino.bandeja.alto+k.r*.9,reino.bandeja.p.z+(n?.05:0));k.y=k.p.y;SON.feliz(k.p);pinta()}
function recibe(k){for(const h of hands)if(h.tiene===k)h.tiene=null;repara();verde.tiene=k;k.st='verde';SON.feliz(verde.p);verde.pasa('golosina')}
function regala(k){k.st='regalo';k.t=0;k.de=k.p.clone();k.lanza=0}
// ¿le apuntan o le lanzan la golosina a ella?
function aElla(k,r){v2.copy(verde.p);v2.y+=.55;if(r&&r.direction.dot(v3.copy(v2).sub(r.origin))>0&&r.distanceToPoint(v2)<.5)return true;const s=Math.hypot(k.v.x,k.v.z);if(s<.8)return false;const x=v2.x-k.p.x,z=v2.z-k.p.z;return(k.v.x*x+k.v.z*z)/(s*Math.max(.01,Math.hypot(x,z)))>.9}
function ladrona(t,dt){const r=verde,c=r.c;if(!c||J.tabla!==4)return;r.u+=dt;r.anda=0;let mirar=Math.atan2(ojo.x-r.p.x,ojo.z-r.p.z),feliz=false,abre=0,u=null,brazos=0,cabeceo=0,ap=0;const corre=J.st==='run';if(corre)r.prox-=dt;
 for(const k of golos){if(k.st==='regalo'){k.t+=dt/.55;const e=Math.min(1,k.t);boca(v1);k.p.lerpVectors(k.de,v1,e);k.p.y+=Math.sin(e*PI)*.35;if(e>=1){if(r.tiene?.dulce)k.st='cae',k.v.set(0,0,0),k.rebota=1;else recibe(k)}}
  else if(k.st==='cae'&&k.lanza>0&&!r.tiene?.dulce&&k.p.distanceTo(boca(v1))<.42)recibe(k);
  else if(k.st==='fuera'&&(k.t-=dt)<=0){repon(k);SON.toma(k.p)}
  else if(k.st==='puesta'){k.p.y=k.y+(r.tiene&&!r.tiene.dulce?.035*Math.abs(Math.sin(t*5+k.i*.7)):0)}}
 if(r.fase!=='golosina'&&r.fase!=='huele'&&r.fase!=='fiesta'){const k=golos.find(k=>k.st==='suelo');if(k){r.meta=k;devuelve();r.pasa('huele')}}
 if(r.fase==='espera'){if(corre&&J.t>cansa()&&r.prox<=0){let m=null,b=9;for(const k of piezas)if(robable(k)){const d=plana(k.p,r.p);if(d<b){b=d;m=k}}if(m){r.meta=m;SON.risa(r.p);r.pasa('va')}}}
 else if(r.fase==='va'){const k=r.meta;abre=.5;if(k.st!=='suelo'||r.u>9||VR&&plana(k.p,ojo)<.5){r.prox=2;r.pasa('vuelve')}else if(camina(k.p,.44,dt)){k.st='verde';r.tiene=k;k.t=0;k.de=k.p.clone();r.muda();SON.risa(r.p);r.pasa('lleva');pinta()}}
 else if(r.fase==='lleva'){feliz=true;brazos=1;if(r.u>.45&&(r.u>9||camina(r.casa,.12,dt)))r.pasa('come')}
 else if(r.fase==='come'||r.fase==='golosina'){const k=r.tiene,D=r.fase==='come'?LADRONA.come:LADRONA.dulce,f=r.u%.62/.62;brazos=1;feliz=true;abre=.5+.5*Math.sin(f*PI*2);cabeceo=.13*Math.sin(f*PI*2);ap=.02*Math.sin(f*PI*2);if(f<r.f)SON.nam(r.p);r.f=f;k.queda=1-.62*Math.min(1,r.u/D);
  if(r.u>=D){r.prox=LADRONA.cada+(k.dulce?LADRONA.contenta:0);if(k.dulce){k.st='fuera';k.t=LADRONA.repone;k.m.visible=false;r.tiene=null;r.pasa('vuelve')}else{SON.hipo(r.p);hornea();r.pasa('hipo')}}}
 else if(r.fase==='hipo'){ap=.16*Math.exp(-r.u*5)*Math.cos(r.u*18);abre=r.u<.5?1:0;if(r.u>1.1)r.pasa('vuelve')}
 else if(r.fase==='huele'){const k=r.meta;feliz=true;abre=.6;if(k.st!=='suelo')r.pasa('vuelve');else if(camina(k.p,.44,dt)||r.u>7)recibe(k)}
 else if(r.fase==='vuelve'){if(camina(r.casa,.12,dt)||r.u>9)r.pasa('espera')}
 else if(r.fase==='fiesta'){if(r.tiene){const k=r.tiene;r.tiene=null;k.dulce?repon(k):arroja(k,Math.atan2(r.p.x,r.p.z))}if(J.st==='win')u=1.9+r.u%2.6;if(r.u>7.6||!['win','lose'].includes(J.st))r.pasa('vuelve')}
 if(r.anda)mirar=r.va;const q=c.userData,pr=q.partes,paso=r.anda*(r.u*2.9%1),alto=r.anda*.09*4*paso*(1-paso);Actuar.pose(c,t+1.7,u,false,null,null);
 if(feliz){q.cara.feliz.value=1;pr.ojo_i.scale.y=pr.ojo_d.scale.y=1}if(u===null)q.cara.boca.value=abre;pr.cabeza.rotation.x+=cabeceo;pr.bellota.visible=!r.tiene;if(brazos){pr.brazo_i.rotateX(-.5);pr.brazo_d.rotateX(-.5)}if(r.anda)c.rotation.z+=.09*Math.sin(r.u*2.9*PI);
 if(r.de){r.k+=dt/.16;if(r.k>=1)r.de=null;else Actuar.mezcla(c,r.de,r.k)}
 r.p.y=alto;r.dir+=giroA(mirar-r.dir)*(1-Math.exp(-dt*8));r.g.rotation.y=r.dir;r.aplasta+=(ap-r.aplasta)*(1-Math.exp(-dt*30));r.g.scale.set(E2*(1-r.aplasta*.5),E2*(1+r.aplasta),E2*(1-r.aplasta*.5));
 const k=r.tiene;if(k){boca(v1);if(k.dulce)k.p.copy(v1);else{k.t=Math.min(1,k.t+dt/.4);k.p.lerpVectors(k.de,v1,k.t)}k.m.quaternion.setFromAxisAngle(Y,r.dir)}}
const estrellas=Actuar.estrellas();S.add(estrellas);
// nubecita al caer; el temblor se ve en las piezas, nunca en la cámara
let tiembla=0;const polvo={m:new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial({color:'#fff7fb',emissive:'#ffd3e4',emissiveIntensity:.5}),14),t:9,c:V()};polvo.m.frustumCulled=false;polvo.m.visible=false;S.add(polvo.m);polvo.nace=p=>{polvo.t=0;polvo.c.copy(p)};
{const o=new T.Object3D();polvo.tick=dt=>{polvo.t+=dt/.7;polvo.m.visible=polvo.t<1;if(!polvo.m.visible)return;const u=polvo.t;for(let i=0;i<14;i++){const a=i/14*PI*2,r=.25+.5*Math.sqrt(u);o.position.set(polvo.c.x+Math.sin(a)*r,.05+.1*u,polvo.c.z+Math.cos(a)*r);o.scale.setScalar(Math.max(.001,(.05+.04*(i%3))*Math.sin(Math.min(1,u*1.05+.12)*PI)));o.updateMatrix();polvo.m.setMatrixAt(i,o.matrix)}polvo.m.instanceMatrix.needsUpdate=true}}
function tembleque(t,dt){tiembla=Math.max(0,tiembla-dt/.6);for(const k of piezas)if(k.st==='puesta'){const a=tiembla*.012;k.p.copy(k.h.p);if(a){k.p.x+=a*Math.sin(t*50+k.i*2);k.p.z+=a*Math.cos(t*46+k.i)}}}

/* ---------- letrero fijo ---------- */
const btns=[],letrero=new T.Group();{const a=-1.13,r=2.15;letrero.position.set(Math.sin(a)*r,0,Math.cos(a)*r);letrero.rotation.y=Math.atan2(0-letrero.position.x,1.3-letrero.position.z);S.add(letrero)}
{const mat=c=>new T.MeshLambertMaterial({color:c}),pega=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);letrero.add(o);return o};pega(new T.BoxGeometry(1.06,1.66,.06),mat('#ff9dbb'),0,1.13,0).castShadow=true;for(const x of[-.44,.44])pega(new T.CylinderGeometry(.045,.045,2.05,10),mat('#fff7ea'),x,1.02,-.055);for(const x of[-.44,.44])pega(new T.SphereGeometry(.09,16,12),mat('#ff4d6d'),x,2.08,-.055);
 const c=document.createElement('canvas');c.width=512;c.height=384;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;pega(new T.PlaneGeometry(.94,.705),new T.MeshBasicMaterial({map:t}),0,1.565,.032);letrero.g=c.getContext('2d');letrero.t=t;
 const boton=(n,s,bg,fg,x,y,w,act)=>{const k=document.createElement('canvas'),px=Math.round(w*808);k.width=px;k.height=150;const tx=new T.CanvasTexture(k);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=pega(new T.PlaneGeometry(w,.186),new T.MeshBasicMaterial({map:tx}),x,y,.033);m.userData.act=act;let was;
  m.label=s=>{if(was===s)return;was=s;const g=k.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,px,150);g.strokeStyle='#5a2b4a';g.lineWidth=10;g.strokeRect(5,5,px-10,140);g.fillStyle=fg;let f=82;do g.font=`600 ${f}px Outfit,sans-serif`;while(g.measureText(s).width>px-44&&(f-=4)>30);g.textAlign='center';g.fillText(s,px/2,75+f*.34);tx.needsUpdate=true};m.label(s);letrero[n]=m;btns.push(m)};
 boton('play','Play','#ffc531','#5a2b4a',0,1.09,.94,()=>host.jugar(jugando()?0:J.tabla));boton('t3','Stage 3','#ff9dbb','#5a2b4a',-.24,.885,.46,()=>host.elige(3));boton('t4','Stage 4','#a5ecd0','#5a2b4a',.24,.885,.46,()=>host.elige(4));
 boton('bosque','Forest','#8fd06a','#5a2b4a',-.24,.68,.46,()=>host.bosque());boton('snd','Mute','#fff7ea','#5a2b4a',.24,.68,.46,host.mudo);boton('out','Exit','#8f7bea','#ffffff',0,.475,.94,()=>R.xr.getSession()?.end())}
const mm=()=>{const s=Math.max(0,Math.ceil(J.t));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let clave='';function pinta(){const n=puestas(),robo=!!verde.tiene&&!verde.tiene.dulce,nueva=piezas.some(k=>k.st==='nueva'),k=[nueva,J.st,Math.ceil(J.t),n,J.tabla,robo].join();if(k===clave)return;clave=k;const g=letrero.g,w=(s,y,px,c='#5a2b4a',p=600)=>{g.fillStyle=c;g.font=`${p} ${px}px Outfit,sans-serif`;g.fillText(s,256,y,470)};g.fillStyle='#fff7ea';g.fillRect(0,0,512,384);g.strokeStyle='#5a2b4a';g.lineWidth=14;g.strokeRect(7,7,498,370);g.textAlign='center';
 if(J.st==='idle'){w('Stage '+J.tabla,58,36,'#d9405f');w('Fix the castle!',118,60);w('Pink knocks pieces down.',178,38,'#5a2b4a',400);w('Put them where it glows.',226,38,'#5a2b4a',400);if(J.tabla===4)w('Candy stops the green thief.',274,38,'#5a2b4a',400);w('Press Play',338,42,'#d9405f')}
 else if(J.st==='count'){w(Math.max(1,Math.ceil(J.t)),240,220,'#d9405f');w('Get ready',328,52)}
 else if(J.st==='run'){w(mm(),150,140,J.t<=cansa()?'#d9405f':'#5a2b4a');w(`${n} of ${N} pieces`,232,58,'#5a2b4a');w(robo?'Green has one! Give her candy':nueva?'New piece on the tray!':J.t<=cansa()?(n===N?'Perfect!':'She is tired. Finish it!'):n===N?'All fixed. Get ready!':'Put them where it glows',318,40,'#d9405f')}
 else if(J.st==='win'){w('You did it!',150,86,'#d9405f');w('The castle is complete',232,44);w(J.tabla===3?'Watch out for the green one…':'You beat all 4 stages!',318,38,'#5a2b4a',400)}
 else{w('So close!',150,86,'#d9405f');w(`${J.logro} of ${N} pieces`,232,54);w('Press Play to try again',318,38,'#5a2b4a',400)}
 letrero.t.needsUpdate=true;
 host.pinta()}
const boton=()=>jugando()?'End game':J.st==='idle'?'Play':'Again';
function texto(){const n=puestas(),robo=!!verde.tiene&&!verde.tiene.dulce;return J.st==='idle'?`Stage ${J.tabla}. Drag to look around, then press Play`:J.st==='count'?`Stage ${J.tabla}. Get ready… ${Math.max(1,Math.ceil(J.t))}`:J.st==='run'?`${mm()} · ${n} of ${N} · ${n===N?'All fixed!':robo?'Drag a candy to the green one':'Drag pieces to the glow'}`:J.st==='win'?(J.tabla===3?'You did it! Watch out for the green one…':'You win! You beat all 4 stages'):`So close! ${J.logro} of ${N} pieces`}

/* ---------- huecos que brillan ---------- */
function brillan(t){const L=[...hands.map(h=>h.tiene),dedo.k].filter(Boolean),A=[...hands.map(h=>h.hueco),dedo.hueco];for(const h of huecos){const v=!h.k&&(!h.base||h.base.k)&&!piezas.some(k=>k.st==='vuela'&&k.h===h);h.f.visible=v;if(!v)continue;const m=L.some(k=>k.tipo===h.tipo),e=A.includes(h)?1.12+.03*Math.sin(t*14):m?1+.05*Math.sin(t*7):.94;h.f.scale.setScalar(e)}reino.oro.opacity=.55+.2*Math.sin(t*4)}

/* ---------- celular y computadora: vista rápida ---------- */
const orb={yaw:.25,pit:.36,vy:0},dedo={k:null,id:null,hueco:null,x:0,y:0,r:new T.Raycaster()};let drag=null;
function size(){const a=innerWidth/innerHeight;if(C.aspect===a)return;C.aspect=a;C.fov=a<1?64:50;C.updateProjectionMatrix()}
function enPantalla(dt){size();if(demo)orb.yaw+=dt*.12;else if(!drag){orb.yaw+=orb.vy*dt;orb.vy*=Math.exp(-dt*4)}const d=C.aspect<1?4.3:4,y=C.aspect<1?(demo?.25:.6):-.12;C.position.set(Math.sin(orb.yaw)*Math.cos(orb.pit)*d,y+Math.sin(orb.pit)*d,Math.cos(orb.yaw)*Math.cos(orb.pit)*d);C.lookAt(0,y,0);C.updateMatrixWorld();ojo.copy(C.position).setLength(1.6);C.getWorldDirection(fwd)}
const rayo=()=>dedo.r.setFromCamera({x:dedo.x/innerWidth*2-1,y:1-dedo.y/innerHeight*2},C),plano=new T.Plane();
function cercaRayo(r,tol,lejos){let m=null,b=1;for(const k of todas){if(!tomable(k))continue;const d=v1.copy(k.p).sub(r.origin).dot(r.direction);if(d<0||d>lejos)continue;const e=r.distanceToPoint(k.p)/(k.r+tol);if(e<b){b=e;m=k}}return m}
function baja(e){if(demo||dedo.k||drag)return;sonido();dedo.x=e.clientX;dedo.y=e.clientY;rayo();const k=cercaRayo(dedo.r.ray,.09,9);try{cv.setPointerCapture(e.pointerId)}catch{}if(k){dedo.k=k;dedo.id=e.pointerId;k.st='mano';SON.toma(k.p)}else drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:orb.yaw,pit:orb.pit,t:e.timeStamp}}
function mueve(e){if(dedo.k&&e.pointerId===dedo.id){dedo.x=e.clientX;dedo.y=e.clientY}else if(drag&&e.pointerId===drag.id){const y=drag.yaw-(e.clientX-drag.x)*.008,d=Math.max(8,e.timeStamp-drag.t);orb.vy=cl((y-orb.yaw)/d*1000,-5,5);orb.yaw=y;orb.pit=cl(drag.pit+(e.clientY-drag.y)*.005,.12,1);drag.t=e.timeStamp}}
function sube(e){if(dedo.k&&e.pointerId===dedo.id){const k=dedo.k,h=dedo.hueco;dedo.k=dedo.hueco=null;if(h)vuela(k,h);else if(k.dulce&&aElla(k,dedo.r.ray))regala(k);else{k.st='cae';k.rebota=1;k.lanza=0;k.va=null;k.v.set(0,0,0);k.w.set(0,0,0)}}else if(drag?.id===e.pointerId)drag=null}
function conDedo(dt){const k=dedo.k;if(!k)return;rayo();dedo.hueco=elige(k,dedo.r.ray,.26,9);C.getWorldDirection(v2);v1.set(0,.6,0).addScaledVector(v2,-.95);plano.setFromNormalAndCoplanarPoint(v2,v1);if(dedo.r.ray.intersectPlane(plano,v1)){v1.y=Math.max(k.r,v1.y);k.p.lerp(v1,1-Math.exp(-dt*22))}}

/* ---------- Quest ---------- */
let hands=[],coloca=false;const ray=new T.Raycaster(),rm=new T.Matrix4(),head=V(0,1.6,1.3),PASO=1.5,GIRO=1.75,INICIO=1.3,dead=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85,velo={k:0,mueve:0};
velo.m=new T.Mesh(new T.SphereGeometry(.4,24,16),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform float k;void main(){float a=degrees(acos(clamp(-normalize(d).z,-1.,1.)));gl_FragColor=vec4(.10,.04,.09,.5*k*smoothstep(36.,54.,a));}'}));velo.m.renderOrder=999;velo.m.frustumCulled=false;velo.m.visible=false;C.add(velo.m);
const buzz=(h,f,ms)=>h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(f,ms)?.catch?.(()=>{});
function makeHand(i){const aim=R.xr.getController(i),grip=R.xr.getControllerGrip(i),h={aim,grip,src:null,side:null,over:null,tiene:null,mira:null,hueco:null,path:[],ray:new T.Ray(),pos:V(),q:new T.Quaternion(),pata:new T.Group()};S.add(h.pata);h.pata.visible=false;
 h.line=new T.Mesh(new T.CylinderGeometry(.0018,.0018,1,6).translate(0,.5,0).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff'}));h.line.visible=false;aim.add(h.line);h.dot=new T.Mesh(new T.SphereGeometry(.014,12,8),new T.MeshBasicMaterial({color:'#ffffff'}));h.dot.visible=false;S.add(h.dot);
 aim.addEventListener('connected',e=>{h.src=e.data;h.side=e.data.handedness;h.pata.clear();h.pata.add((h.patas??={})[h.side]??=Reino.pata(h.side==='left'?-1:1))});aim.addEventListener('disconnected',()=>{if(h.tiene)suelta(h,true);h.src=h.side=h.over=h.mira=null;h.pata.visible=h.dot.visible=h.line.visible=false});
 aim.addEventListener('selectstart',()=>{if(!on)return;sonido();if(h.over&&!h.tiene){buzz(h,.7,60);host.firme(h.over.userData.act,jugando());return}toma(h)});aim.addEventListener('selectend',()=>suelta(h));grip.addEventListener('squeezestart',()=>toma(h));grip.addEventListener('squeezeend',()=>suelta(h));return h}
function toma(h){if(!on||h.tiene||!h.mira)return;const k=h.mira;for(const o of hands)if(o.tiene===k)o.tiene=null;h.tiene=k;k.st='mano';k.lanza=0;k.mira=false;h.path=[];buzz(h,.5,40);SON.toma(k.p)}
function suelta(h,sin=false){const k=h.tiene;if(!k)return;h.tiene=null;const a=h.path[0],z=h.path.at(-1),d=a&&z?z.t-a.t:0;k.v.set(0,0,0);if(d>.01&&!sin)k.v.copy(z.p).sub(a.p).divideScalar(d).clampLength(0,7);k.w.set(0,0,0);k.rebota=1;k.va=null;k.mano=h;
 const e=sin?null:elige(k,k.v.length()<1.4?h.ray:null);h.hueco=null;if(e){vuela(k,e);return}if(k.dulce&&!sin&&aElla(k,h.ray)){buzz(h,.6,50);regala(k);return}k.st='cae';k.lanza=sin?0:1.5}
function cabeza(){const p=R.xr.getFrame?.()?.getViewerPose(R.xr.getReferenceSpace());if(!p)return false;const o=p.transform;dolly.updateMatrixWorld(true);head.set(o.position.x,o.position.y,o.position.z).applyMatrix4(dolly.matrixWorld);fwd.set(0,0,-1).applyQuaternion(q1.set(o.orientation.x,o.orientation.y,o.orientation.z,o.orientation.w)).applyQuaternion(dolly.quaternion).setY(0);if(fwd.lengthSq()<1e-6)fwd.set(0,0,-1);fwd.normalize();return true}
function gira(a){dolly.position.sub(head).applyAxisAngle(Y,a).add(head);dolly.rotateY(a);fwd.applyAxisAngle(Y,a)}
function enVR(t,dt){if(!cabeza())return;
 // al llegar te pone frente al castillo, sin importar dónde estabas parado en tu cuarto
 if(coloca){coloca=false;gira(giroA(PI-Math.atan2(fwd.x,fwd.z)));dolly.position.x-=head.x;dolly.position.z+=INICIO-head.z;head.x=0;head.z=INICIO}const dy=dolly.position.y;
 for(const h of hands){const g=h.src&&!h.src.hand&&h.src.gamepad;if(!g)continue;const x=dead(g.axes[2]||0),z=dead(g.axes[3]||0);if(h.side==='left'){if(x||z){velo.mueve=1;v1.copy(fwd).multiplyScalar(-z);v2.crossVectors(fwd,Y).multiplyScalar(x);v1.add(v2).clampLength(0,1).multiplyScalar(PASO*dt);
    // el castillo y el borde detienen a la palanca, no a tus pasos
    v2.copy(head).add(v1);const r=Math.hypot(v2.x,v2.z),r0=Math.hypot(head.x,head.z);if(r<1.02&&r<r0){const f=Math.max(r0,.01)/r;v2.x*=f;v2.z*=f}if(r>3.1&&r>r0){v2.x*=3.1/r;v2.z*=3.1/r}v1.copy(v2).sub(head);v1.y=0;dolly.position.add(v1);head.add(v1)}}else if(x){velo.mueve=Math.max(velo.mueve,.7*Math.abs(x));gira(-x*GIRO*dt)}}
 dolly.position.y=dy;ojo.copy(head);velo.k+=(velo.mueve-velo.k)*(1-Math.exp(-dt*14));velo.m.material.uniforms.k.value=velo.k;velo.m.visible=velo.k>.01;velo.mueve=0;dolly.updateMatrixWorld(true);
 for(const h of hands){h.over=h.mira=null;if(!h.src){h.pata.visible=false;continue}h.pata.visible=true;h.ray.origin.setFromMatrixPosition(h.aim.matrixWorld);h.ray.direction.set(0,0,-1).applyMatrix4(rm.extractRotation(h.aim.matrixWorld));h.aim.getWorldQuaternion(h.q);if(h.grip.visible)h.grip.getWorldPosition(h.pos);else h.pos.copy(h.ray.origin);h.pata.position.copy(h.pos);h.pata.quaternion.copy(h.q);const s=h.tiene?.93:1;h.pata.scale.set(s,s,s);
  const k=h.tiene;if(k){v1.copy(h.pos).addScaledVector(h.ray.direction,.09+k.r).add(v2.set(0,.04,0));k.p.lerp(v1,1-Math.exp(-dt*26));h.path.push({t,p:v1.clone()});while(h.path.length>2&&t-h.path[1].t>.07)h.path.shift();const e=elige(k,h.ray);if(e&&e!==h.hueco)buzz(h,.25,25);h.hueco=e;h.dot.visible=h.line.visible=false;continue}
  h.hueco=null;ray.ray.copy(h.ray);ray.far=3.6;const q0=ray.intersectObjects(btns,false)[0],q=q0&&!delante(h.ray,q0.distance)?q0:null;if(q)h.over=q.object;else{let b=.3;for(const o of todas)if(tomable(o)){const d=Math.max(0,o.p.distanceTo(h.pos)-o.r);if(d<b*.5){b=d*2;h.mira=o}}h.mira??=cercaRayo(h.ray,.1,3.4)}
  h.line.visible=true;h.line.scale.z=q?q.distance:h.mira?Math.max(.1,h.mira.p.distanceTo(h.ray.origin)-h.mira.r):1;h.dot.visible=!!q;if(q)h.dot.position.copy(q.point)}
 for(const k of todas)k.mira=false;for(const h of hands)if(h.mira){if(h.mira!==h.antes)buzz(h,.15,15);h.mira.mira=true}for(const h of hands)h.antes=h.mira;for(const b of btns)b.material.color.set(hands.some(h=>h.over===b)?'#ffffff':'#e6dfe2')}
// jugando, algo que se puede tomar o la verde delante del letrero va primero
function delante(r,lejos){if(!jugando())return false;const k=cercaRayo(r,.1,3.4);if(k&&v1.copy(k.p).sub(r.origin).dot(r.direction)<lejos)return true;if(J.tabla!==4)return false;v2.copy(verde.p);v2.y+=.55;return v1.copy(v2).sub(r.origin).dot(r.direction)<lejos-.1&&r.distanceToPoint(v2)<.6}
function tick(t,dt,vr,esDemo){dt=cl(dt,.001,.05);demo=esDemo;letrero.visible=VR;if(VR){enVR(t,dt);for(const[n,s]of[['t3',host.nombre(3)],['t4',host.nombre(4)],['bosque','Forest'],['out','Exit'],['play',boton()]])letrero[n].label(host.duda(letrero[n].userData.act)?'Sure?':s);letrero.snd.label(opt.snd===false?'Unmute':'Mute')}else{enPantalla(dt);conDedo(dt)}reloj(dt,t);vive(t,dt);ladrona(t,dt);fisica(dt);tembleque(t,dt);polvo.tick(dt);brillan(t);R.render(S,C)}
// tabla 3: solo la rosada; tabla 4: también la verde y su mesita de golosinas
function entra(n,vr){const cambia=!on||VR!==vr;on=true;VR=vr;J.tabla=n;verde.g.visible=reino.mesa.g.visible=reino.bandeja.g.visible=n===4;for(const k of golos)k.m.visible=n===4;if(cambia){orb.vy=0;drag=null;velo.k=0;velo.m.visible=false;C.position.set(0,0,0);C.quaternion.identity();dolly.position.set(0,0,vr?INICIO:0);dolly.quaternion.identity();coloca=vr;if(vr)for(const h of hands)dolly.add(h.aim,h.grip);else C.aspect=0}termina()}
function sale_(){termina();on=VR=false;velo.m.visible=false;for(const h of hands){h.over=h.mira=null;h.pata.visible=h.dot.visible=h.line.visible=false}}
reinicia();
{const c=host.kit.crear('rosada',.0075),v=host.kit.crear('verde',.0075);for(const k of[c,v])k.traverse(o=>{if(o.isMesh)o.receiveShadow=false});rosa.c=c;rosa.g.add(c);verde.c=v;verde.g.add(v)}
document.fonts?.load?.('600 40px Outfit').then(()=>{clave='';pinta()}).catch(()=>{});
return{S,C,J,entra,sale:sale_,empieza,termina,tick,baja,mueve,sube,texto,boton,jugando,manos(){if(!hands.length)hands=[0,1].map(makeHand)},get on(){return on},
 // para las pruebas
 get dentro(){return{J,rosa,verde,golos,huecos,piezas,hands,head,fwd,dolly,R,T,letrero,puestas,tumba,velo,elige,vuela,regala,camina,robable,S,C,orb,dedo,ac,mesa:reino.mesa,bandeja:reino.bandeja,delante,btns}}}}
};
