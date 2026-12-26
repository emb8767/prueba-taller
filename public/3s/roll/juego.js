/* Roll to the Nest: tablero de prueba. Se inclina con las manos y la rosada, hecha bolita, rueda hasta su nido.
   Pensado para el visor: el mundo y el jugador no se mueven, solo se inclina el tablero (unos 67 cm), que queda a la altura de quien juega.
   Todo en metros. El centro de la cara de arriba del tablero es el origen de `tabla`; x a la derecha, z hacia el jugador. */
{
const T=THREE,$=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),Y=V(0,1,0);
const quest=/OculusBrowser|Quest/i.test(navigator.userAgent),phone=matchMedia('(pointer:coarse)').matches;
let opt={};try{opt=JSON.parse(localStorage.ventana||'{}')}catch{}const guarda=()=>{try{localStorage.ventana=JSON.stringify(opt)}catch{}};

/* ---------- el tablero ----------  S salida, N nido, b bellota, c flor (desde ahí sigues si te caes), # seto, espacio: hueco */
const MAPA=['b..#...N.',
            '.#.#.#.#.',
            '.  ...  .',
            '...#c#...',
            '##.   .##',
            'b.c   c.b',
            '.#..b..#.',
            '.#.   .#.',
            '..S...b..'];
// Dificultad: inclinación máxima, cuánto acelera y si hay baranda alrededor
const NIVEL={1:{max:12,G:2.5,baranda:true},2:{max:18,G:3.3,baranda:false}};
const N=MAPA.length,L=.075,RB=.029,MEDIO=N*L/2,FRENA=.6,REBOTE=.35,VMAX=.85;
const celda=(x,z)=>MAPA[Math.floor((z+MEDIO)/L)]?.[Math.floor((x+MEDIO)/L)]??' ',centro=(i,j)=>V((i+.5)*L-MEDIO,0,(j+.5)*L-MEDIO);
const setos=[],bellotas=[],flores=[];let salida,nido;
MAPA.forEach((f,j)=>[...f].forEach((c,i)=>{const p=centro(i,j);if(c==='#')setos.push(p);if(c==='b')bellotas.push({p,on:true});if(c==='c')flores.push({p,on:false});if(c==='S')salida=p;if(c==='N')nido=p}));

/* ---------- escena ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(50,1,.05,420),dolly=new T.Group();dolly.add(C);S.add(dolly);
const bosque=Bosque.crear(S);Object.assign(bosque.sun.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6});bosque.sun.shadow.camera.updateProjectionMatrix();bosque.sun.shadow.bias=-.0002;bosque.sun.shadow.normalBias=.004;
const g4=new T.DataTexture(new Uint8Array([120,185,235,255]),4,1,T.RedFormat);g4.minFilter=g4.magFilter=T.LinearFilter;g4.needsUpdate=true;
const toon=(c,o={})=>new T.MeshToonMaterial({color:c,gradientMap:g4,...o}),TINTA=new T.MeshBasicMaterial({color:'#4a2f22',side:T.BackSide}),TINTAV=new T.MeshBasicMaterial({color:'#1f4a35',side:T.BackSide});
const pie=new T.Group(),tabla=new T.Group();S.add(pie);pie.add(tabla);
const o3=new T.Object3D(),copias=(geo,mat,L_,sombra=false)=>{const m=new T.InstancedMesh(geo,mat,L_.length);L_.forEach((q,i)=>{o3.position.copy(q.p);o3.rotation.set(0,q.ry||0,0);o3.scale.set(...(q.s||[1,1,1]));o3.updateMatrix();m.setMatrixAt(i,o3.matrix);if(q.c)m.setColorAt(i,new T.Color(q.c))});m.castShadow=sombra;m.receiveShadow=!mat.side;m.frustumCulled=false;return m};
{const suelo=[],alto=.026;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(MAPA[j][i]!==' '){const p=centro(i,j);p.y=-alto/2;suelo.push({p,c:(i+j)%2?'#f6dfae':'#e3b878'})}
 const e=.0035;tabla.add(copias(new T.BoxGeometry(L,alto,L),toon('#ffffff'),suelo,true),copias(new T.BoxGeometry(L+2*e,alto+2*e,L+2*e),TINTA,suelo.map(q=>({p:q.p.clone().add(V(0,-e*1.2,0))}))));
 // setos: bloques redondos de hojas
 const seto=(m)=>{const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=k=>Math.sign(k)*Math.pow(Math.abs(k),.42);p.setXYZ(i,q(p.getX(i))*(L/2-.004+m),q(p.getY(i))*(.021+m),q(p.getZ(i))*(L/2-.004+m))}g.computeVertexNormals();return g},H=setos.map((p,i)=>({p:p.clone().setY(.021),c:i%2?'#7fc25b':'#6cb04f'}));tabla.add(copias(seto(0),toon('#ffffff'),H,true),copias(seto(.003),TINTAV,H));
 const fl=[];setos.forEach((p,i)=>{for(let k=0;k<2;k++){const a=i*2.4+k*2.7;fl.push({p:V(p.x+Math.cos(a)*.017,.0425,p.z+Math.sin(a)*.017),c:['#fff6e6','#ff9dbb','#ffd75e'][(i+k)%3]})}});tabla.add(copias(new T.SphereGeometry(.0055,8,6),toon('#ffffff'),fl))}
// baranda de troncos, solo en Easy
const baranda=new T.Group();tabla.add(baranda);{const g=new T.CapsuleGeometry(.011,2*MEDIO+.02,4,12),b=new T.CapsuleGeometry(.0145,2*MEDIO+.02,4,12),m=toon('#b5774a');for(const[x,z,r]of[[MEDIO+.011,0,1],[-MEDIO-.011,0,1],[0,MEDIO+.011,0],[0,-MEDIO-.011,0]])for(const[G,M]of[[g,m],[b,TINTA]]){const o=new T.Mesh(G,M);o.position.set(x,.013,z);o.rotation.set(r?PI/2:0,0,r?0:PI/2);o.castShadow=M===m;baranda.add(o)}}
// tocón que lo sostiene; su alto se ajusta al del jugador
const tocon=new T.Mesh(new T.CylinderGeometry(.085,.15,1,20).translate(0,-.5,0),toon('#9a6a45'));tocon.castShadow=tocon.receiveShadow=true;pie.add(tocon);{const b=new T.Mesh(new T.CylinderGeometry(.0885,.1535,1,20).translate(0,-.5,0),TINTA);tocon.add(b);const k=new T.Mesh(new T.SphereGeometry(.05,20,14),toon('#7d5236'));k.position.y=-.03;pie.add(k)}
// nido, flores y bellotas
const nidoG=new T.Group();nidoG.position.copy(nido);tabla.add(nidoG);{const m=toon('#b98850');for(const[r,y,g]of[[.030,.006,.0075],[.0315,.015,.007]]){const o=new T.Mesh(new T.TorusGeometry(r,g,8,28).rotateX(PI/2),m),b=new T.Mesh(new T.TorusGeometry(r,g+.0025,8,28).rotateX(PI/2),TINTA);o.position.y=b.position.y=y;o.castShadow=true;nidoG.add(o,b)}const f=new T.Mesh(new T.CircleGeometry(.03,24).rotateX(-PI/2),toon('#ffe58a'));f.position.y=.0015;nidoG.add(f)}
const faro=new T.Mesh(new T.CylinderGeometry(.034,.034,.20,28,1,true).translate(0,.10,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'varying float y;void main(){y=position.y/.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;uniform float t;void main(){gl_FragColor=vec4(1.,.86,.35,(.50+.12*sin(t*3.))*(1.-y)*(1.-y));}'}));nidoG.add(faro);
for(const f of flores){f.m=new T.Group();f.m.position.copy(f.p);for(let i=0;i<6;i++){const a=i*PI/3,q=new T.Mesh(new T.SphereGeometry(.009,10,6),f.mat??=toon('#ffffff'));q.position.set(Math.cos(a)*.015,.001,Math.sin(a)*.015);q.scale.y=.25;f.m.add(q)}const k=new T.Mesh(new T.SphereGeometry(.009,10,6),toon('#ffc531'));k.scale.y=.4;k.position.y=.001;f.m.add(k);tabla.add(f.m)}
for(const b of bellotas){b.m=bosque.bellota(.0135);tabla.add(b.m)}
const sombra=new T.Mesh(new T.CircleGeometry(RB*.95,24).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#3a2418',transparent:true,opacity:.38,depthWrite:false}));tabla.add(sombra);

/* ---------- la rosada: bolita al rodar, entera al ganar ---------- */
const bola=new T.Group(),rueda=new T.Group();bola.add(rueda);tabla.add(bola);let entera=null,quien=null;
const listo=Criaturas.cargar(new URL('../criaturas/',document.baseURI).href).then(k=>{const c=k.crear('rosada',.022),p=c.userData.partes,b=new T.Box3().setFromObject(p.cuerpo),m=b.getCenter(V()),s=b.getSize(V());
 for(const n of['brazo_i','brazo_d','pata_i','pata_d'])p[n].scale.setScalar(.62);const e=new T.Group();c.position.copy(m).negate();e.add(c);e.scale.set(2*RB/s.x,2*RB/s.y,2*RB/s.z);rueda.add(e);
 quien=k.crear('rosada',.012);quien.traverse(o=>{o.receiveShadow=false});entera=new T.Group();entera.add(quien);entera.visible=false;nidoG.add(entera);R.compile(S,C)});

/* ---------- juego ---------- */
const J={nivel:1,st:'listo',t:0,juntas:0,caidas:0,p:V(),v:V(),desde:salida,u:0};      // listo: espera a que inclines | juega | cae | vuelve | gana
const incl={x:0,z:0},meta={x:0,z:0},n=V(0,1,0),qi=new T.Quaternion(),v1=V(),v2=V(),v3=V(),q1=new T.Quaternion();let tope=0;
const jugando=()=>J.st==='juega'||J.st==='cae'||J.st==='vuelve';
function coloca(p){J.p.set(p.x,RB,p.z);J.v.set(0,0,0);rueda.quaternion.setFromAxisAngle(V(1,0,0),-.75);bola.visible=true}
function empieza(nivel){Object.assign(J,{nivel,st:'listo',t:0,juntas:0,caidas:0,desde:salida,u:0});for(const b of bellotas)b.m.visible=b.on=true;for(const f of flores){f.on=false;f.mat.color.set('#ffffff')}baranda.visible=NIVEL[nivel].baranda;coloca(salida);if(entera)entera.visible=false;faro.visible=true;tocar(true);pinta()}
function rebota(nx,nz){const d=J.v.x*nx+J.v.z*nz;if(d>=0)return;J.v.x-=(1+REBOTE)*d*nx;J.v.z-=(1+REBOTE)*d*nz;if(d<-.13&&tope<=0){tope=.16;suena('tope');vibra(cl(-d,.2,.7),30)}}
function paso(dt){const D=NIVEL[J.nivel],p=J.p,v=J.v;v.x+=D.G*n.x*dt;v.z+=D.G*n.z*dt;v.multiplyScalar(Math.exp(-FRENA*dt)).clampLength(0,VMAX);p.x+=v.x*dt;p.z+=v.z*dt;
 for(const s of setos){const m=L/2-.003,qx=cl(p.x,s.x-m,s.x+m),qz=cl(p.z,s.z-m,s.z+m),dx=p.x-qx,dz=p.z-qz,d=Math.hypot(dx,dz);if(d<RB&&d>1e-6){p.x=qx+dx/d*RB;p.z=qz+dz/d*RB;rebota(dx/d,dz/d)}}
 if(D.baranda){const b=MEDIO-RB*.9;for(const e of['x','z'])if(Math.abs(p[e])>b){const s=Math.sign(p[e]);p[e]=s*b;e==='x'?rebota(-s,0):rebota(0,-s)}}
 const w=Math.hypot(v.x,v.z)*dt/RB;if(w>1e-6)rueda.quaternion.premultiply(q1.setFromAxisAngle(v1.set(v.z,0,-v.x).normalize(),w));
 // se cae cuando el centro ya pasó el borde, con 7 mm de perdón
 const h=.007;if([[h,h],[h,-h],[-h,h],[-h,-h]].every(([a,b])=>celda(p.x+a,p.z+b)===' ')){J.st='cae';J.u=0;J.caidas++;suena('uy');vibra(.5,120);pinta();return}
 for(const b of bellotas)if(b.on&&Math.hypot(b.p.x-p.x,b.p.z-p.z)<RB+.012){b.on=b.m.visible=false;J.juntas++;suena('junta');vibra(.35,40);pinta()}
 for(const f of flores)if(!f.on&&Math.hypot(f.p.x-p.x,f.p.z-p.z)<L*.55){for(const o of flores){o.on=o===f;o.mat.color.set(o.on?'#ff7fa8':'#ffffff')}J.desde=f.p;suena('flor');vibra(.3,40)}
 if(Math.hypot(nido.x-p.x,nido.z-p.z)<.028){J.st='gana';J.u=0;faro.visible=false;tocar(false);suena('gana');canta();vibra(.8,200);pinta()}}
let resto=0;
function mueve(t,dt){const D=NIVEL[J.nivel],m=Math.sin(D.max*PI/180);let k=Math.hypot(meta.x,meta.z);k=k>m?m/k:1;const s=1-Math.exp(-dt*13),fin=J.st==='gana';incl.x+=((fin?0:meta.x*k)-incl.x)*s;incl.z+=((fin?0:meta.z*k)-incl.z)*s;n.set(incl.x,Math.sqrt(1-incl.x**2-incl.z**2),incl.z);tabla.quaternion.setFromUnitVectors(Y,n);tope-=dt;
 const vi=Math.ceil(J.t);if(J.st==='listo'&&Math.hypot(incl.x,incl.z)>.035)J.st='juega';if(jugando())J.t+=dt;J.u+=dt;
 if(J.st==='juega'){resto=Math.min(resto+dt,.05);while(resto>=1/120&&J.st==='juega'){paso(1/120);resto-=1/120}}
 else if(J.st==='cae'){J.v.y-=2.6*dt;J.p.addScaledVector(J.v,dt);if(J.u>.95){J.st='vuelve';J.u=0;coloca(J.desde);suena('repone')}}
 else if(J.st==='vuelve'&&J.u>.7)J.st='juega';
 bola.position.copy(J.p);bola.scale.setScalar(J.st==='vuelve'?cl(J.u/.3,.05,1)*(1+.18*Math.sin(cl(J.u/.5,0,1)*PI)):1);sombra.visible=J.st!=='cae'&&J.st!=='gana';sombra.position.set(J.p.x,.0012,J.p.z);
 if(J.st==='gana'){const k=cl(J.u/.35,0,1);bola.position.lerp(nido,k).setY(RB*(1-k*.4)+.05*Math.sin(k*PI));bola.visible=k<1;if(entera){entera.visible=k>=1;entera.scale.setScalar(.17*(.6+.4*cl((J.u-.35)/.2,0,1)));Actuar.pose(quien,t,2.7+(J.u%2.9),false)}}
 for(const b of bellotas)if(b.on){b.m.position.set(b.p.x,.021+.003*Math.sin(t*3+b.p.x*40),b.p.z);b.m.rotation.y=t*1.2}
 faro.material.uniforms.t.value=t;if(Math.ceil(J.t)!==vi)pinta();rueda_(J.st==='juega'?Math.hypot(J.v.x,J.v.z):0)}

/* ---------- sonido ---------- */
let ac=null,sale=null,voz=null,mus=null,buf=null,ruedaS=null,quiero=false;const musicaSi=()=>opt.mus!==false,sonidoSi=()=>opt.snd!==false,base=f=>new URL('../criaturas/'+f,document.baseURI).href,trae=f=>fetch(base(f)).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b));
function sonido(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();sale=ac.createGain();sale.connect(ac.destination);trae('rosada.mp3').then(b=>voz=b).catch(()=>{});
  // el rodar: aire grave que sube con la velocidad
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);let s=5,u=0;for(let i=0;i<d.length;i++){s=Math.imul(s,1103515245)+12345|0;u+=((s>>16&32767)/16384-1-u)*.08;d[i]=u*3}const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=b;o.loop=true;f.type='lowpass';f.frequency.value=150;g.gain.value=0;o.connect(f).connect(g).connect(sale);o.start();ruedaS={f,g}}
 ac.resume?.();volumen()}
function rueda_(v){if(!ruedaS)return;ruedaS.g.gain.setTargetAtTime(cl(v/VMAX,0,1)*.55,ac.currentTime,.05);ruedaS.f.frequency.setTargetAtTime(120+200*cl(v/VMAX,0,1),ac.currentTime,.08)}
function suena(q){if(ac&&ac.state==='running'&&sonidoSi())Sonidos.toca(ac,sale,q)}
function canta(){if(!voz||!sonidoSi())return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=voz;g.gain.value=.4;s.connect(g).connect(sale);s.start(ac.currentTime+.7)}
async function tocar(si){quiero=si;if(!ac)return;if(!si){if(mus){mus.g.gain.setTargetAtTime(0,ac.currentTime,.2);mus.s.stop(ac.currentTime+1);mus=null}return}if(mus)return;try{buf??=await trae('musica6.mp3')}catch{return}if(!quiero||mus)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=true;s.loopStart=.25;s.loopEnd=.25+48*60/84;g.gain.value=0;s.connect(g).connect(ac.destination);s.start(0,.25);mus={s,g};volumen()}
function volumen(){if(sale)sale.gain.value=sonidoSi()?.9:0;if(mus)mus.g.gain.setTargetAtTime(musicaSi()?.5:0,ac.currentTime,.15);$('mus').textContent=eti('mus');$('snd').textContent=eti('snd')}
const eti=k=>k==='mus'?'Music: '+(musicaSi()?'on':'off'):'Sound: '+(sonidoSi()?'on':'off'),cambia=k=>{opt[k]=opt[k]===false;guarda();sonido();if(k==='snd')suena('boton')};
const NOM={1:'Easy',2:'Hard'},reloj=()=>{const s=Math.floor(J.t);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const texto=()=>J.st==='gana'?`She is home! ${reloj()} · ${J.juntas} of ${bellotas.length} acorns`:J.st==='listo'?`${NOM[J.nivel]}. ${VR?'Grab the board and tilt it':'Drag to tilt the board'}`:`${reloj()} · ${J.juntas} of ${bellotas.length} acorns`;

/* ---------- letrero detrás del tablero ---------- */
const btns=[],letrero=new T.Group(),B={};letrero.position.set(0,0,-1.3);S.add(letrero);letrero.visible=false;
{const pega=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);letrero.add(o);return o},tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return[c.getContext('2d'),t]};
 pega(new T.BoxGeometry(1.36,.86,.05),toon('#8a5a38'),0,0,-.03).castShadow=true;for(const x of[-.58,.58])pega(new T.CylinderGeometry(.04,.05,2.6,8),toon('#5b3a2c'),x,-.75,-.08);
 const[g,t]=tela(1024,300);pega(new T.PlaneGeometry(1.26,.369),new T.MeshBasicMaterial({map:t,fog:false}),0,.215,.001);letrero.g=g;letrero.t=t;
 [['1','Easy','#8fd06a',()=>otra(1)],['2','Hard','#ffc531',()=>otra(2)],['mus','','#fff6e6',()=>cambia('mus')],['snd','','#fff6e6',()=>cambia('snd')],['home','Home','#a5ecd0',()=>{irse=true;const s=R.xr.getSession();s?s.end():location.href='../criaturas/'}],['out','Exit','#d9573f',()=>R.xr.getSession()?.end()]].forEach(([k,s,c,act],i)=>{const[q,tx]=tela(400,168),m=pega(new T.PlaneGeometry(.405,.17),new T.MeshBasicMaterial({map:tx,fog:false}),(i%3-1)*.428,-.085-Math.floor(i/3)*.19,.001);let was;m.userData={k,act};m.label=s=>{if(s===was)return;was=s;q.fillStyle=c;q.fillRect(0,0,400,168);q.strokeStyle='#0b3440';q.lineWidth=10;q.strokeRect(5,5,390,158);q.fillStyle=k==='out'?'#ffffff':'#0b3440';let f=80;do q.font=`600 ${f}px Outfit,sans-serif`;while(q.measureText(s).width>360&&(f-=4)>30);q.textAlign='center';q.fillText(s,200,84+f*.34);tx.needsUpdate=true};m.label(s||' ');B[k]=m;btns.push(m)})}
function pinta(){const g=letrero.g,w=(s,y,px,c='#0b3440')=>{g.fillStyle=c;g.font=`600 ${px}px Outfit,sans-serif`;g.fillText(s,512,y,960)};g.fillStyle='#fff6e6';g.fillRect(0,0,1024,300);g.strokeStyle='#0b3440';g.lineWidth=12;g.strokeRect(6,6,1012,288);g.textAlign='center';
 if(J.st==='listo'){w('Roll her to the nest!',100,82,'#d9573f');w('Grab the board with your paws and tilt it',182,46);w('Flowers save your place',246,42)}
 else if(J.st==='gana'){w('She is home!',110,96,'#d9573f');w(`${reloj()}  ·  ${J.juntas} of ${bellotas.length} acorns`,196,60);w(J.nivel===1?'Now try Hard':'You beat Hard!',256,42)}
 else{w(reloj(),128,120);w(`${J.juntas} of ${bellotas.length} acorns`,216,64,'#d9573f')}letrero.t.needsUpdate=true;$('stat').textContent=texto()}
let duda={k:null,t:0};const dudo=k=>duda.k===k&&performance.now()<duda.t;
// a mitad de un juego, los botones que lo cortan piden dos toques
function aprieta(m){const{k,act}=m.userData;if(!jugando()||k==='mus'||k==='snd'||dudo(k)){duda.k=null;if(k!=='snd')suena('boton');act()}else{suena('seguro');duda={k,t:performance.now()+3000}}}
function otra(k){acomoda=true;empieza(k)}

/* ---------- visor ---------- */
let VR=false,irse=false,hands=[],acomoda=false,modo='demo';const head=V(0,1.6,.6),fwd=V(0,0,-1),ray=new T.Raycaster(),rm=new T.Matrix4(),dead=v=>Math.abs(v)<.15?0:(v-Math.sign(v)*.15)/.85;
const buzz=(h,f,ms)=>h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(f,ms)?.catch?.(()=>{}),vibra=(f,ms)=>{for(const h of hands)if(h.tiene)buzz(h,f,ms)};
function mano(i){const aim=R.xr.getController(i),grip=R.xr.getControllerGrip(i),h={aim,grip,src:null,side:null,over:null,tiene:null,pos:V(),q:new T.Quaternion(),pata:new T.Group()};h.pata.visible=false;S.add(h.pata);
 h.line=new T.Mesh(new T.CylinderGeometry(.0018,.0018,1,6).translate(0,.5,0).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));h.line.visible=false;aim.add(h.line);h.dot=new T.Mesh(new T.SphereGeometry(.012,12,8),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));h.dot.visible=false;S.add(h.dot);
 aim.addEventListener('connected',e=>{h.src=e.data;h.side=e.data.handedness;h.pata.clear();h.pata.add((h.patas??={})[h.side]??=Reino.pata(h.side==='left'?-1:1))});aim.addEventListener('disconnected',()=>{h.src=h.side=h.over=h.tiene=null;h.pata.visible=h.dot.visible=h.line.visible=false});
 aim.addEventListener('selectstart',()=>{sonido();if(h.over&&!h.tiene){buzz(h,.7,60);aprieta(h.over)}else toma(h,'gatillo')});grip.addEventListener('squeezestart',()=>{sonido();toma(h,'agarre')});aim.addEventListener('selectend',()=>suelta(h,'gatillo'));grip.addEventListener('squeezeend',()=>suelta(h,'agarre'));dolly.add(aim,grip);return h}
// el tablero es lo único que se toma: basta con estar a menos de 70 cm, no hay que atinarle
function toma(h,con){if(!VR||h.tiene||!h.src||J.st==='gana')return;v1.copy(h.pos).sub(pie.position);if(v1.length()>.7)return;const d=Math.hypot(v1.x,v1.z)||1,k=cl(d,.26,.42)/d;h.tiene={con,p:h.pos.clone(),q:h.q.clone(),x:v1.x*k,z:v1.z*k,x0:incl.x,z0:incl.z};buzz(h,.5,40);suena('toma')}
function suelta(h,con){if(h.tiene?.con===con)h.tiene=null}
// girar la muñeca inclina, y subir o bajar un lado también; con dos manos se promedia
function conManos(){let x=0,z=0,c=0;for(const h of hands){const a=h.tiene;if(!a)continue;v1.copy(Y).applyQuaternion(q1.copy(a.q).invert().premultiply(h.q));const s=(h.pos.y-a.p.y)/(a.x*a.x+a.z*a.z);x+=a.x0+v1.x*.8-s*a.x;z+=a.z0+v1.z*.8-s*a.z;c++}
 if(c){meta.x=x/c;meta.z=z/c;return}
 // sin tomarlo, la palanca izquierda lo inclina hacia donde miras
 meta.x=meta.z=0;for(const h of hands){const g=h.src&&!h.src.hand&&h.src.gamepad;if(!g||h.side!=='left')continue;const ax=dead(g.axes[2]||0),ay=dead(g.axes[3]||0),m=Math.sin(NIVEL[J.nivel].max*PI/180);v1.copy(fwd).multiplyScalar(-ay);v2.crossVectors(fwd,Y).multiplyScalar(ax);v1.add(v2);meta.x=v1.x*m;meta.z=v1.z*m}}
function enVR(dt){const P=R.xr.getFrame?.()?.getViewerPose(R.xr.getReferenceSpace());if(P){const o=P.transform;dolly.updateMatrixWorld(true);head.set(o.position.x,o.position.y,o.position.z).applyMatrix4(dolly.matrixWorld);fwd.set(0,0,-1).applyQuaternion(q1.set(o.orientation.x,o.orientation.y,o.orientation.z,o.orientation.w)).applyQuaternion(dolly.quaternion).setY(0);if(fwd.lengthSq()<1e-6)fwd.set(0,0,-1);fwd.normalize();
  // te pone frente al tablero y lo sube o baja a tu altura, de pie o sentado
  if(acomoda){acomoda=false;const a=PI-Math.atan2(fwd.x,fwd.z);dolly.position.sub(head).applyAxisAngle(Y,a).add(head);dolly.rotateY(a);dolly.position.x-=head.x;dolly.position.z+=.56-head.z;fwd.set(0,0,-1);const y=cl(head.y-.58,.45,1.15);alto(y);dolly.updateMatrixWorld(true);for(const h of hands)h.tiene=null}}
 for(const h of hands){h.over=null;if(!h.src){h.pata.visible=false;continue}h.aim.updateMatrixWorld(true);h.aim.getWorldQuaternion(h.q);(h.grip.visible?h.grip:h.aim).getWorldPosition(h.pos);h.pata.visible=true;h.pata.position.copy(h.pos);h.pata.quaternion.copy(h.q);h.pata.scale.setScalar(h.tiene?.5:.55);
  ray.ray.origin.setFromMatrixPosition(h.aim.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rm.extractRotation(h.aim.matrixWorld));
  // con la mano en el tablero el gatillo lo toma; para un botón hay que apuntar hacia arriba, al letrero
  const junto=Math.hypot(h.pos.x,h.pos.z)<.62&&Math.abs(h.pos.y-pie.position.y)<.25&&ray.ray.direction.y<.1,q=!h.tiene&&!junto&&ray.intersectObjects(btns,false)[0];h.line.visible=h.dot.visible=!!q;if(q){h.over=q.object;h.line.scale.z=q.distance;h.dot.position.copy(q.point)}}
 conManos();for(const m of btns){const k=m.userData.k;m.material.color.set(hands.some(h=>h.over===m)?'#ffffff':'#e4dfd6');m.label(dudo(k)?'Sure?':k==='mus'||k==='snd'?eti(k):k==='home'?'Home':k==='out'?'Exit':NOM[k])}}
function alto(y){pie.position.y=y;tocon.position.y=-.06;tocon.scale.y=y-.06;letrero.position.y=y+.58;bosque.sun.target.position.set(0,y-.3,0);bosque.sun.target.updateMatrixWorld()}
async function entrar(){$('vr').disabled=true;sonido();try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']});VR=true;await listo;if(!hands.length)hands=[0,1].map(mano);C.position.set(0,0,0);C.quaternion.identity();dolly.position.set(0,0,.56);dolly.quaternion.identity();
  s.addEventListener('end',()=>{VR=letrero.visible=false;tocar(false);for(const h of hands){h.tiene=null;h.pata.visible=h.dot.visible=h.line.visible=false}if(irse){location.href='../criaturas/';return}dolly.position.set(0,0,0);dolly.quaternion.identity();setTimeout(portada,50)});
  R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');await R.xr.setSession(s);R.xr.setFoveation(1);letrero.visible=true;acomoda=true;empieza(1)}catch(e){console.warn(e);VR=false;$('msg').hidden=false;$('msg').textContent='Could not enter VR. '+String(e.message||e).slice(0,140)}$('vr').disabled=false}

/* ---------- pantalla: vista rápida ---------- */
let W=0,H=0,dedo=null;function pantalla(){if(innerWidth!==W||innerHeight!==H){W=innerWidth;H=innerHeight;R.setSize(W,H,false);C.aspect=W/H;C.fov=C.aspect<1?58:42;C.updateProjectionMatrix()}const d=cl(.78/C.aspect,1.02,1.75),y=pie.position.y,baja=H<520?.17:C.aspect<1?.12:.05;C.position.set(0,y+d*.78,d*.70);C.lookAt(0,y-baja,.02);if(!dedo&&modo==='demo'){const t=performance.now()/1000;meta.x=meta.z=0;tabla.rotation.y=0;C.position.x=.25*Math.sin(t*.4);C.lookAt(0,y-baja*1.6,.02)}}
$('c').onpointerdown=e=>{if(modo==='demo'||dedo)return;sonido();dedo={id:e.pointerId,x:e.clientX,y:e.clientY};$('c').setPointerCapture?.(e.pointerId)};$('c').onpointermove=e=>{if(dedo?.id!==e.pointerId)return;const m=Math.sin(NIVEL[J.nivel].max*PI/180)/90;meta.x=(e.clientX-dedo.x)*m;meta.z=(e.clientY-dedo.y)*m};$('c').onpointerup=$('c').onpointercancel=e=>{if(dedo?.id===e.pointerId){dedo=null;meta.x=meta.z=0}};
function portada(){modo='demo';$('card').hidden=false;$('bar').hidden=true;W=0;C.position.set(0,0,0);empieza(1);tocar(false)}
$('touch').onclick=()=>{modo='dedo';sonido();$('card').hidden=true;$('bar').hidden=false;empieza(1)};$('easy').onclick=()=>empieza(1);$('hard').onclick=()=>empieza(2);$('mus').onclick=()=>cambia('mus');$('snd').onclick=()=>cambia('snd');$('stop').onclick=portada;$('vr').onclick=entrar;
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
if(navigator.xr&&(quest||!phone))navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(!ok)return;$('vr').hidden=false;$('touch').className='';if(quest){$('touch').hidden=true;$('lead').textContent='Grab the board with one or two hands and tilt it to roll the pink creature to her nest. Use the trigger, the grip or a pinch. You can play standing or sitting.'}}).catch(()=>{});
let antes=0,par=false;R.shadowMap.autoUpdate=false;R.setAnimationLoop(ms=>{const t=ms/1000,dt=cl(t-antes,.001,.05);antes=t;VR?enVR(dt):pantalla();mueve(t,dt);bosque.tick(t,VR?head.y:C.position.y);R.shadowMap.needsUpdate=(par=!par)||!VR;R.render(S,C)});
alto(1);volumen();empieza(1);tocar(false);document.fonts?.load?.('600 40px Outfit').then(()=>pinta()).catch(()=>{});
listo.then(()=>{$('msg').hidden=true}).catch(()=>{$('msg').textContent='Could not load the creature. Check your connection and reload.'});
}
