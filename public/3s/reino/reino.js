/* El reino de helado: mundo, castillo y piezas que se caen. 1 unidad = 1 metro; el castillo va en el centro.
   Uso: const r=Reino.crear(escena); r.huecos: dónde va cada pieza; r.piezas: las piezas; r.pata(lado): patita de la tercera criatura.
   Todo lo quieto se une en pocas mallas (color por vértice y contorno) para que corra bien en el Quest. */
const Reino=(()=>{const T=THREE,PI=Math.PI,E=.68,PLATO=.22,RP=.84,V=(x,y,z)=>new T.Vector3(x,y,z);
let sd=7;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz));
/* ---------- formas ---------- */
const torno=(p,n=24)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
function cose(g,w,h){const n=g.attributes.normal,W=w+1;for(let j=0;j<=h;j++){const a=j*W,b=a+w,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g}
function caja(w,h,d,r=.03,s=4){const g=new T.BoxGeometry(w,h,d,s,s,s),p=g.attributes.position,n=g.attributes.normal,v=V(),i=V(),c=T.MathUtils.clamp;
 // las divisiones se juntan en las orillas: ahí está la curva
 const cu=(x,m)=>{const t=x/m;return Math.abs(t)>.99?x:Math.abs(t)>.3?Math.sign(t)*(m-r*.7):0};
 for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);v.set(cu(v.x,w/2),cu(v.y,h/2),cu(v.z,d/2));i.set(c(v.x,-w/2+r,w/2-r),c(v.y,-h/2+r,h/2-r),c(v.z,-d/2+r,d/2-r));v.sub(i);if(v.lengthSq()<1e-9)v.fromBufferAttribute(n,k);v.normalize();n.setXYZ(k,v.x,v.y,v.z);i.addScaledVector(v,r);p.setXYZ(k,i.x,i.y,i.z)}return g}
function bola(r,w=32,h=24){const g=new T.SphereGeometry(r,w,h),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,a=Math.atan2(z,x),k=1+.018*(Math.sin(x*7+y*3)*Math.cos(z*6-y*4)+Math.sin(y*11+a*2)*.5);k+=Math.exp(-(((y+.55)/.13)**2))*(.17+.05*Math.sin(a*7)+.035*Math.sin(a*12+1));if(y<-.62)y=-.62+(y+.62)*.12;p.setXYZ(i,x*r*k,y*r*(y>-.6?k:1),z*r*k)}g.computeVertexNormals();return cose(g,w,h)}
function chorro(r,alto,cae,f=0,n=48,m=12,ond=6){const P=[],I=[],U=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*PI*2,t=j/m,L=cae*(.45+.55*Math.pow(.5+.5*Math.sin(a*ond+f),1.4)+.18*Math.sin(a*(ond+5)+f*2));let x,y;if(t<.45){const q=t/.45*PI/2;x=r*Math.sin(q);y=alto*Math.cos(q)}else{const q=(t-.45)/.55;x=r*(1+.05*Math.sin(q*PI))-(q>.9?r*.07*(q-.9)*10:0);y=-L*q}P.push(x*Math.cos(a),y,-x*Math.sin(a));U.push(0,0)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return cose(g,n,m)}
const cono=(r,h,n=26)=>torno([[0,-.001],[r*.9,0],[r,.02*h],[r*.97,.05*h],[r*.5,h*.52],[r*.06,h*.98],[0,h]],n),esf=(r,w=14,h=10)=>new T.SphereGeometry(r,w,h);
/* ---------- materiales ---------- */
let g4,mats;
function tela(f,w=256,h=256){const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const ladr=(a,b)=>tela((g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle=a;for(let j=0;j<4;j++)for(let i=-1;i<3;i++){g.beginPath();g.roundRect(i*w/2+(j%2)*w/4+5,j*h/4+5,w/2-10,h/4-10,14);g.fill()}});
function prepara(){if(g4)return;g4=new T.DataTexture(new Uint8Array([150,205,240,255]),4,1,T.RedFormat);g4.minFilter=g4.magFilter=T.LinearFilter;g4.needsUpdate=true;
 const toon=map=>new T.MeshToonMaterial({color:'#fff',vertexColors:true,gradientMap:g4,...(map?{map}:{})});
 mats={c:toon(),linea:new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide}),rosa:toon(ladr('#ffc9d8','#ffeef3')),menta:toon(ladr('#a5ecd0','#e2fbf0')),miel:toon(ladr('#ffd98c','#fff3cf')),lila:toon(ladr('#c3adf5','#ece4ff')),
  barq:toon(tela((g,w,h)=>{g.fillStyle='#f3b865';g.fillRect(0,0,w,h);for(const[lw,c,o]of[[20,'#cf8636',0],[5,'#ffd794',15]]){g.lineWidth=lw;g.strokeStyle=c;for(const s of[1,-1])for(let i=-2;i<4;i++){g.beginPath();g.moveTo(i*w/2+o,s>0?0:h);g.lineTo(i*w/2+w+o,s>0?h:0);g.stroke()}}})),
  dulce:toon(tela((g,w,h)=>{g.fillStyle='#fff7ea';g.fillRect(0,0,w,h);g.fillStyle='#ff6f91';for(let i=-4;i<8;i+=2){g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32+64);g.lineTo(w,i*32+96);g.lineTo(0,i*32+32);g.fill()}},128,256))}}
/* ---------- lote: junta piezas en una malla por material, más una de contornos ---------- */
const TINTA='#5a2b4a';
function lote(){const L={};const mete=(k,g,m,c,mas,uv)=>{const q=L[k]??={P:[],N:[],K:[],U:[],I:[],n:0},A=g.attributes.position,B=g.attributes.normal,U=g.attributes.uv,p=V(),n=V(),nm=new T.Matrix3().getNormalMatrix(m),w=new T.Color(c);
  for(let i=0;i<A.count;i++){p.fromBufferAttribute(A,i).applyMatrix4(m);n.fromBufferAttribute(B,i).applyMatrix3(nm).normalize();if(mas)p.addScaledVector(n,mas);q.P.push(p.x,p.y,p.z);q.N.push(n.x,n.y,n.z);q.K.push(w.r,w.g,w.b);q.U.push(U?U.getX(i)*uv[0]:0,U?U.getY(i)*uv[1]:0)}
  const I=g.index;for(let i=0,e=I?I.count:A.count;i<e;i++)q.I.push((I?I.getX(i):i)+q.n);q.n+=A.count};
 const o={L,pon(g,c,m=M4(),{t='c',uv=[1,1],l=.007,lc=TINTA}={}){mete(t,g,m,t==='c'?c:'#ffffff',0,uv);if(l)mete('linea',g,m,lc,l,uv);g.dispose();return o},
  cierra(padre,sombra=true){const out=new T.Group();for(const k in L){const q=L[k],g=new T.BufferGeometry();for(const[n,a,s]of[['position',q.P,3],['normal',q.N,3],['color',q.K,3],['uv',q.U,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(q.I);const m=new T.Mesh(g,mats[k]);m.castShadow=sombra&&k!=='linea';m.receiveShadow=k!=='linea';out.add(m)}padre?.add(out);return out}};return o}
const FR='#ff9dbb',ME='#a5ecd0',VA='#ffeab0',MO='#c3adf5',CH='#8a5138',CR='#fff7ea';
const rio=z=>-2.6+.8*Math.sin(z*.8+.6)+(z<-3?(z+3)*.55:0),alt=(x,z)=>{const r=Math.hypot(x,z);return(Math.max(0,r-3.4)**1.2)*.05*(1.1+Math.sin(x*.55+1)*Math.cos(z*.5))};

// patita del jugador: la misma en el bosque y en el reino
function pata(lado){prepara();const q=lote(),l=.004,lc='#3f2a66',li='#a995f0',s=.62,m=(...a)=>M4(0,0,0,0,0,0,s).multiply(M4(...a));
  q.pon(torno([[0,-.05],[.075,-.05],[.088,.02],[.08,.12],[.082,.25],[.092,.40],[.06,.45],[0,.46]],24),li,m(0,0,0,PI/2,0,0,1,1,.86),{l,lc});q.pon(esf(.108,24,18),li,m(0,.004,-.045,0,0,0,1,.74,1.02),{l,lc});
  for(const[a,e]of[[-.62,.9],[-.2,1],[.24,1],[.66,.9]])q.pon(esf(.043*e),'#fff1dc',m(Math.sin(a)*.115,0,-.05-Math.cos(a)*.105,0,0,0,1,.86,1.25),{l:.003,lc});q.pon(esf(.043),'#fff1dc',m(-lado*.108,-.012,.005,0,0,0,1.1,.8,1),{l:.003,lc});
  for(const[x,z]of[[0,.12],[.035,.2],[-.035,.21]])q.pon(esf(.018,10,8),'#cdbfff',m(x,.076,z,0,0,0,1,.35,1.6),{l:0});return q.cierra(null)}

function crear(S){prepara();
 S.add(new T.Mesh(new T.SphereGeometry(150,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=mix(vec3(1.,.80,.70),vec3(1.,.66,.78),smoothstep(-.02,.13,y));c=mix(c,vec3(.66,.62,.95),smoothstep(.10,.38,y));c=mix(c,vec3(.38,.60,.95),smoothstep(.32,.8,y));gl_FragColor=linearToOutputTexel(vec4(pow(c,vec3(2.2)),1.));}'})));
 const sun=new T.DirectionalLight('#fff0dc',1.75);sun.position.set(-3,6,3.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:14});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;const fill=new T.DirectionalLight('#ffd0ec',.6);fill.position.set(4,2,-4);S.add(sun,fill,new T.HemisphereLight('#fff4fb','#e9b9d6',1.55));
 // suelo, río y chispitas
 {const g=new T.PlaneGeometry(64,64,110,110).rotateX(-PI/2),p=g.attributes.position,K=[],a=new T.Color('#ffe3ee'),b=new T.Color('#c9f3df'),d=new T.Color('#ffd0dd'),c=new T.Color(),ss=T.MathUtils.smoothstep;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,alt(x,z));const m=.5+.5*Math.sin(x*1.1+Math.sin(z*.9)*1.4)*Math.cos(z*.9+.5);c.copy(b).lerp(a,ss(m,.3,.6)).lerp(d,ss(m,.78,.9));K.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();const m=new T.Mesh(g,mats.c);m.receiveShadow=true;S.add(m);
  const cinta=(w,y,mat)=>{const P=[],I=[];for(let i=0;i<=150;i++){const z=7-i*.14;for(const s of[-1,-.33,.33,1])P.push(rio(z)+s*w,alt(rio(z)+s*w,z)+y,z);if(i<150)for(let j=0;j<3;j++){const k=i*4+j;I.push(k,k+1,k+4,k+1,k+5,k+4)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();S.add(new T.Mesh(q,mat))};
  cinta(.62,.03,new T.MeshLambertMaterial({color:'#fff3e2',side:T.DoubleSide}));cinta(.5,.045,new T.MeshPhongMaterial({color:'#7a3f2a',specular:'#ffd9b8',shininess:70,side:T.DoubleSide}));
  const I=new T.InstancedMesh(new T.CapsuleGeometry(.011,.045,2,5),new T.MeshToonMaterial({gradientMap:g4}),600),o=new T.Object3D(),cs=['#ff6f91','#ffc531','#5cc9b5','#8f7bea','#ffffff','#ff9a4d'].map(c=>new T.Color(c));for(let n=0;n<600;){const x=(rnd()-.5)*10,z=(rnd()-.5)*10;if(Math.abs(x-rio(z))<.75||Math.hypot(x,z)<RP)continue;o.position.set(x,alt(x,z)+.009,z);o.rotation.set(PI/2,0,rnd()*6);o.updateMatrix();I.setMatrixAt(n,o.matrix);I.setColorAt(n++,cs[Math.floor(rnd()*6)])}I.receiveShadow=true;S.add(I)}
 // lo lejano: paletas, conos gigantes, cerros y nubes
 const F=lote(),en=(x,y,z,s,r=0)=>M4(x,y,z,0,r,0,s),por=(a,...m)=>a.clone().multiply(M4(...m));
 for(const[x,z,s,c,r]of[[-3.6,-1.4,1.15,FR,.9],[3.1,-2.3,1.25,ME,-.6],[-4.5,-4,1.6,VA,.5],[4.6,-4.4,1.7,MO,-.5],[2.2,-5,1.2,FR,-.3],[-3.9,1.9,.9,MO,1.9],[-.8,-5.4,1.1,ME,.1],[3.5,1.3,1,VA,-1.9],[2.7,3.7,1.2,FR,-2.5],[-2.1,4.4,1.3,ME,2.7],[.6,5.6,1.5,MO,3.1]]){const f=Math.max(1,5.3/Math.hypot(x,z)),X=x*f,Z=z*f,G=en(X,alt(X,Z),Z,s*Math.sqrt(f)*1.1,r);F.pon(caja(.09,.5,.04,.018),'#e9bd84',por(G,0,.2,0),{l:.009});F.pon(caja(.42,.72,.17,.084),c,por(G,0,.78,0),{l:.011});F.pon(caja(.44,.3,.19,.09),CH,por(G,0,1.03,0),{l:.011});for(const e of[-.08,.08])F.pon(caja(.035,.3,.02,.01),'#ffffff',por(G,e,.66,.085),{l:0})}
 for(const[x,z,s,a,b]of[[-8.5,-11,1.45,FR,VA],[8,-12,1.6,ME,FR],[-1.5,-17,1.7,VA,MO],[15,-18,1.9,MO,FR],[-17,-16,1.9,ME,VA],[4.2,-19,1.3,FR,ME],[14,4,1.6,FR,ME],[-14,5,1.6,VA,FR],[8,14,1.7,ME,MO],[-6,16,1.8,MO,VA]]){const G=en(x,alt(x,z)-.75*s,z,s);F.pon(cono(1,2.2,30),0,por(G,0,2.2,0,PI),{t:'barq',uv:[9,2.4],l:.02});F.pon(bola(.98,26,18),a,por(G,0,2.75,0),{l:.022});F.pon(bola(.8,26,18),b,por(G,.05,3.85,0),{l:.022});F.pon(chorro(.6,.45,.5,x,36,8),CH,por(G,.05,4,0),{l:.022});F.pon(esf(.22),'#ff3f5f',por(G,.05,4.62,0),{l:.02})}
 for(const[x,z,r,c]of[[-13,-14,4,'#ffd0de'],[13,-15,4.4,'#d3f5e4'],[3,-24,6,'#ffe9bd'],[-8,-24,6.5,'#dccdfb'],[21,-22,7,'#ffd0de'],[-24,-22,7,'#ffe9bd'],[22,6,6,'#dccdfb'],[-22,8,6,'#d3f5e4'],[14,20,6.5,'#ffe9bd'],[-13,22,6.5,'#ffd0de'],[1,25,6.5,'#d3f5e4']])F.pon(bola(r,26,16),c,M4(x,-r*.12,z),{l:.035});F.cierra(S,false);
 {const m=new T.MeshToonMaterial({color:'#fff3fa',gradientMap:g4,emissive:'#ffb9d8',emissiveIntensity:.28}),g=esf(1,16,12),L=[];for(const[x,y,z,s]of[[-13,11,-32,1.5],[9,14,-36,1.9],[25,10,-34,1.6],[-30,15,-30,2],[-2,18,-40,1.5],[34,13,8,1.8],[-34,12,10,1.7],[12,14,34,1.9],[-14,15,33,1.7]]){const a=Math.atan2(x,z);for(const[u,b,r]of[[-1.7,0,1],[-.5,.5,1.4],[1,.3,1.2],[2.2,-.1,.8]])L.push(M4(x+Math.cos(a)*u*s,y+b*s,z-Math.sin(a)*u*s,0,0,0,r*s,r*s*.8,r*s))}const I=new T.InstancedMesh(g,m,L.length);L.forEach((q,i)=>I.setMatrixAt(i,q));I.frustumCulled=false;S.add(I)}

 /* ---------- castillo: lo que no se cae ---------- */
 const L=.62,K=lote(),A=M4(0,PLATO,0,0,0,0,E),k=(x,y,z,rx=0,ry=0,rz=0,...s)=>A.clone().multiply(M4(x,y,z,rx,ry,rz,...s));
 K.pon(torno([[0,0],[RP-.03,0],[RP,.03],[RP,PLATO-.04],[RP-.04,PLATO],[0,PLATO]],56),0,M4(),{t:'miel',uv:[12,.8]});K.pon(chorro(RP+.012,.012,.11,.5,120,10,16),CR,M4(0,PLATO-.004,0));
 for(const[x,z,r]of[[0,L,0],[0,-L,0],[-L,0,PI/2],[L,0,PI/2]]){K.pon(caja(1.24,.4,.13,.03),0,k(x,.2,z,0,r),{t:'rosa',uv:[3,1]});K.pon(caja(1.24,.05,.19,.025),CR,k(x,.42,z,0,r))}
 const TO=[[-L,L,.62,'menta'],[L,L,.56,'rosa'],[L,-L,.74,'miel'],[-L,-L,.78,'lila']],R1=.2;
 for(const[x,z,h,t]of TO){K.pon(torno([[0,0],[R1*1.12,0],[R1*1.14,.04],[R1,.1],[R1,h]],28),0,k(x,0,z),{t,uv:[5,h*2.6]});K.pon(torno([[0,-.05],[R1*.9,-.05],[R1*1.2,-.03],[R1*1.25,.02],[R1*1.2,.07],[0,.07]],28),CR,k(x,h,z));
  const b=Math.atan2(x,z);for(const[a,f]of[[b+.35,.6],[b-.4,.78]])K.pon(caja(.075,.13,.03,.014),'#6b3a63',k(x+Math.sin(a)*R1*.99,h*f,z+Math.cos(a)*R1*.99,0,a),{l:.009,lc:CR})}
 K.pon(torno([[0,0],[.34,0],[.34,.6],[.38,.64]],36),0,k(0,0,0),{t:'rosa',uv:[6,1.8]});K.pon(chorro(.37,.08,.17,1,60,12),CH,k(0,.64,0));
 for(const a of[-.45,.45,PI-.45,PI+.45])K.pon(caja(.1,.15,.03,.02),'#6b3a63',k(Math.sin(a)*.345,.38+.09,Math.cos(a)*.345,0,a),{l:.009,lc:CR});
 {const s=new T.Shape();s.moveTo(-.15,0);s.lineTo(-.15,.18);s.absarc(0,.18,.15,PI,0,true);s.lineTo(.15,0);K.pon(new T.ExtrudeGeometry(s,{depth:.03,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:14}),'#d9975a',k(0,.01,L+.06));for(const[x,y]of[[-.07,.09],[.05,.13],[-.03,.22],[.07,.23],[0,.05],[.09,.06]])K.pon(esf(.018,8,6),'#5b3020',k(x,y+.02,L+.106),{l:0})}
 K.cierra(S);

 /* ---------- piezas que se caen y sus huecos ---------- */
 const huecos=[],piezas=[],oro=new T.MeshBasicMaterial({color:'#ffd84d',transparent:true,opacity:.6}),orol=new T.MeshBasicMaterial({color:'#ff9d00',side:T.BackSide});
 // arma(lote, matriz): dibuja la pieza con su centro en el origen
 const TIPOS={techo:c=>(q,m)=>{const r=R1,y=-r*1.75;q.pon(bola(r*1.12),c,m(0,y+r*.68,0));q.pon(cono(r*.92,r*2.1),0,m(0,y+r*1.48,0),{t:'barq',uv:[7,2.2]});q.pon(esf(r*.2),'#ff4d6d',m(0,y+r*3.62,0))},
  bola1:()=>(q,m)=>q.pon(bola(.3),FR,m(0,0,0)),bola2:()=>(q,m)=>q.pon(bola(.23),ME,m(0,0,0)),bola3:()=>(q,m)=>{q.pon(bola(.165),VA,m(0,0,0));q.pon(chorro(.135,.11,.1,2,36,10),CH,m(0,.04,0))},
  cereza:()=>(q,m)=>{q.pon(esf(.085,18,14),'#ff3f5f',m(0,-.02,0));q.pon(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.05,0),V(.02,.11,0),V(.07,.17,0)]),6,.01,5),'#5a8f4a',m(0,0,0),{l:.004})},
  malva:c=>(q,m)=>{q.pon(caja(.2,.19,.2,.06),c||'#b4efd9',m(0,0,0))}};
 const pieza=(tipo,c,x,y,z,r,base=null)=>{const arma=TIPOS[tipo](c),q=lote();arma(q,(...a)=>M4(0,0,0,0,0,0,E).multiply(M4(...a)));const g=q.cierra(S);
  // el hueco: la misma forma en dorado, de una sola malla
  const f=new T.Group();for(const n in q.L){const m=g.children[Object.keys(q.L).indexOf(n)];f.add(new T.Mesh(m.geometry,n==='linea'?orol:oro))}f.visible=false;const p=V(x*E,PLATO+y*E,z*E);f.position.copy(p);S.add(f);
  const h={i:huecos.length,tipo,p,base,k:null,f,r:r*E};huecos.push(h);const e={i:piezas.length,tipo,m:g,r:r*E,st:'puesta',h:null,p:g.position,v:V(),t:0};piezas.push(e);return h};
 TO.forEach(([x,z,h],i)=>pieza('techo',[FR,MO,ME,VA][i],x,h+.07+R1*1.75,z,.27));
 const b1=pieza('bola1',0,0,.89,0,.26),b2=pieza('bola2',0,.01,1.21,0,.2,b1),b3=pieza('bola3',0,0,1.46,0,.15,b2);pieza('cereza',0,0,1.665,0,.09,b3);
 for(const[x,z]of[[-.24,L],[.24,L],[-.24,-L],[.24,-L],[-L,0],[L,0]])pieza('malva',0,x,.54,z,.1);
 /* ---------- mesita de golosinas y paletas para distraer a la verde ---------- */
 const mesa={p:V(2,0,.04),alto:.78,r:.27},ry=Math.atan2(-mesa.p.x,1.3-mesa.p.z);{const q=lote(),m=(...a)=>M4(mesa.p.x,0,mesa.p.z,0,ry).multiply(M4(...a));
  q.pon(torno([[0,0],[.2,0],[.21,.03],[.09,.09],[.06,.2],[.06,.6],[.12,.7],[0,.7]],24),0,m(),{t:'dulce',uv:[2,3]});q.pon(torno([[0,.69],[.25,.69],[.27,.72],[.27,.76],[.25,.78],[0,.78]],36),FR,m());q.pon(chorro(.272,.012,.1,2,60,8,8),CR,m(0,.775,0));mesa.g=q.cierra(S)}
 // bandeja donde sale, nueva, la pieza que la verde se comió
 const bandeja={p:V(1.85,0,1.1),alto:.62};{const q=lote(),m=(...a)=>M4(bandeja.p.x,0,bandeja.p.z).multiply(M4(...a));q.pon(torno([[0,0],[.22,0],[.23,.03],[.1,.09],[.07,.2],[.07,.45],[.14,.54],[0,.54]],24),0,m(),{t:'barq',uv:[5,3]});q.pon(torno([[0,.53],[.27,.53],[.31,.58],[.31,.62],[.28,.60],[0,.60]],36),ME,m());bandeja.g=q.cierra(S)}
 const golosina=i=>{const q=lote(),c=['#ff6f91','#8f7bea','#ff9a4d'][i%3],P=[];for(let j=0;j<=40;j++){const a=j/40*PI*4.4,r=.008+.066*j/40;P.push(V(Math.cos(a)*r,Math.sin(a)*r,.034*Math.sqrt(1-(r/.1)**2)))}
  q.pon(new T.CylinderGeometry(.009,.009,.2,8),CR,M4(0,-.12,0),{l:.004});q.pon(esf(.095,24,16),c,M4(0,.04,0,0,0,0,1,1,.36),{l:.005});for(const r of[0,PI])q.pon(new T.TubeGeometry(new T.CatmullRomCurve3(P),40,.008,5),'#ffffff',M4(0,.04,0,0,r),{l:0});return q.cierra(S)};
 return{huecos,piezas,pata,alt,sun,oro,mats,mesa,bandeja,golosina,giroMesa:ry}}
return{crear,pata,RP,PLATO}})();
