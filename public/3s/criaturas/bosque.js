/* El bosque del video (3s-dev/video/escena.js) aligerado para correr en vivo en el Quest y el celular.
   Uso: const b=Bosque.crear(escena); b.alt(x,z): altura del suelo; b.tick(t,dt,alto): mueve hojas, polen y pájaros; b.brillo(criatura): luz dorada en el contorno.
   1 unidad = 1 metro. La criatura mide unos 10 m y va en el centro. Entre CLARO y BORDE no hay árboles grandes, para rodearla sin que tapen. */
const Bosque=(()=>{const T=THREE,ESC=9,CLARO=5,BORDE=18.8,CAMINO=9,SITIOS=[0,1,2].map(i=>i*Math.PI*2/3),RAD=Math.PI/180;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
const col=h=>new T.Color(h),glc=h=>{const c=col(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const alt=(x,z)=>{const r=Math.hypot(x,z);return ss(13,40,r)*((vn(x*.07+9,z*.07+4)-.45)*3.2+(vn(x*.17,z*.17)-.5)*.9)+ss(38,110,r)*11};

/* ---------- luz, cielo y niebla ---------- */
const SAZ=62*RAD,SEL=25*RAD,SUN=new T.Vector3(Math.sin(SAZ)*Math.cos(SEL),Math.sin(SEL),Math.cos(SAZ)*Math.cos(SEL)),SUNV=`vec3(${SUN.toArray().map(v=>v.toFixed(5))})`;
const CIELO=`
const vec3 SOL=${SUNV};
vec3 cielo(vec3 d){float s=max(dot(d,SOL),0.);float s2=max(dot(normalize(vec3(d.x,.12,d.z)),normalize(vec3(SOL.x,.12,SOL.z))),0.);
 vec3 hor=mix(${glc('#e4ebc6')},${glc('#ffe2a4')},s2*s2);
 vec3 c=mix(hor,${glc('#93cfc8')},smoothstep(.10,.42,d.y));c=mix(c,${glc('#3f98ae')},smoothstep(.34,.95,d.y));
 return c+${glc('#ffc978')}*(.20*pow(s,7.)+.32*pow(s,40.));}
`;
// la niebla se calcula por vértice: en el Quest cuesta mucho menos que por punto de pantalla
function niebla(){const K=T.ShaderChunk;
 K.fog_pars_vertex='#ifdef USE_FOG\nuniform float fogNear;uniform float fogFar;varying vec4 vNie;\n'+CIELO+'\n#endif';
 K.fog_vertex=`#ifdef USE_FOG
{float dn=length(mvPosition.xyz);vec3 wd=mvPosition.xyz*mat3(viewMatrix)/dn;float wy=cameraPosition.y+wd.y*dn;
 float a=1.-exp(-pow(max(dn-fogNear,0.)*fogFar,1.25));a=min(1.,a*(1.+.45*exp(-max(wy,0.)*.28)));vNie=vec4(cielo(normalize(vec3(wd.x,max(wd.y,.015),wd.z))),a*.97);}
#endif`;
 K.fog_pars_fragment='#ifdef USE_FOG\nvarying vec4 vNie;\n#endif';K.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(vNie.rgb,1.)).rgb,vNie.a);\n#endif'}

/* ---------- materiales ---------- */
const uT={value:0};let tonos;
const VAIVEN=k=>`#include <begin_vertex>
#ifdef USE_INSTANCING
{float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9;float a=${k.toFixed(4)}*position.y*position.y;transformed.x+=a*(sin(uT*1.7+ph)+.4*sin(uT*3.9+ph*2.));transformed.z+=a*.7*sin(uT*1.3+ph*1.7);}
#endif`;
const mueve=(m,id,k,mas='')=>{m.customProgramCacheKey=()=>id;m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',VAIVEN(k)+mas)};return m};
const toon=(k=0,o={})=>mueve(new T.MeshToonMaterial({vertexColors:true,gradientMap:tonos,...o}),'toon'+k,k);
const linea=(k,g)=>mueve(new T.MeshBasicMaterial({color:'#17363a',side:T.BackSide}),'linea'+k+g,k,`\ntransformed+=normalize(normal)*${g.toFixed(4)};`);

/* ---------- piezas: se unen en una sola malla con color por vértice ---------- */
function une(L){let nv=0,ni=0;for(const l of L){nv+=l.g.attributes.position.count;ni+=l.g.index?l.g.index.count:l.g.attributes.position.count}
 const P=new Float32Array(nv*3),Q=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint16Array(ni);let v=0,i=0;const c=new T.Color(),p=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 for(const l of L){const g=l.g,m=l.m||new T.Matrix4();nm.getNormalMatrix(m);const c0=col(l.a),c1=col(l.b||l.a);g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y,A=g.attributes.position,B=g.attributes.normal;
  for(let k=0;k<A.count;k++){p.fromBufferAttribute(A,k);n.fromBufferAttribute(B,k);const t=(p.y-y0)/(y1-y0||1);c.copy(c0).lerp(c1,l.e?t**l.e:t);if(l.f)l.f(c,p,n);p.applyMatrix4(m);n.applyMatrix3(nm).normalize();P.set([p.x,p.y,p.z],(v+k)*3);Q.set([n.x,n.y,n.z],(v+k)*3);K.set([c.r,c.g,c.b],(v+k)*3)}
  if(g.index)for(let k=0;k<g.index.count;k++)I[i++]=g.index.getX(k)+v;else for(let k=0;k<A.count;k++)I[i++]=k+v;v+=A.count;g.dispose()}
 return geo(P,Q,K,I)}
function geo(P,Q,K,I){const o=new T.BufferGeometry(),f=(n,a)=>a&&o.setAttribute(n,new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),3));f('position',P);f('normal',Q);f('color',K);o.setIndex(Array.isArray(I)?I:new T.BufferAttribute(I,1));return o}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const torno=(pts,n)=>{const c=pts.map(p=>new T.Vector2(...p));if(c[0].y>c[c.length-1].y||pts[0][0]===0)c.reverse();return new T.LatheGeometry(c,n)};
function bolita(r,w,h,amp=0,sd=0){const g=new T.SphereGeometry(r,w,h),p=g.attributes.position;if(!amp)return g;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amp*(Math.sin(x*4.1/r+sd)*Math.cos(z*3.7/r+sd*2)+.6*Math.sin(y*5.3/r+sd*3));p.setXYZ(i,x*k,y*k,z*k)}
 g.computeVertexNormals();const n=g.attributes.normal,W1=w+1;for(let j=0;j<=h;j++){const a=j*W1,b=a+w,m=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}return g}
// cada árbol mide 1 de alto; se agranda al sembrarlo
function pino(sd,pisos,ancho,seg){const r=rng(sd),L=[{g:torno([[.075,0],[.04,.12],[.03,.34]],6),a:'#5b3a2c',b:'#8a5a3c'}];
 for(let i=0;i<pisos;i++){const t=i/(pisos-1),y=.17+.58*t,h=.36-.09*t,w=ancho*(1-.62*t),g=torno([[0,h],[w*.2,h*.9],[w*.6,h*.42],[w*.98,h*.03],[w*.9,-h*.05],[0,h*.05]],seg);L.push({g,m:M4(0,y,0,(r()-.5)*.08,r()*6,(r()-.5)*.08),a:'#4f7d4c',b:'#c9e58c',e:.8})}return une(L)}
function copa(sd,forma,w,h){const r=rng(sd),L=[{g:torno([[.085,0],[.045,.12],[.05,.45]],6),a:'#6a4530',b:'#9a6a45'}],B=[];
 if(forma==='redondo'){B.push([0,.68,0,.28]);for(let i=0;i<5;i++){const a=i*1.257+r()*.5;B.push([Math.cos(a)*.21,.53+r()*.13,Math.sin(a)*.21,.17+r()*.045])}}
 else if(forma==='alto')B.push([0,.42,0,.17],[.02,.58,0,.185],[-.02,.74,.02,.15],[0,.88,0,.11]);
 else B.push([0,.56,0,.2],[.24,.6,.05,.17],[-.22,.64,-.06,.18],[.03,.76,-.1,.2],[-.06,.55,.22,.16]);
 for(const b of B)L.push({g:bolita(b[3],w,h,.035,r()*9),m:M4(b[0],b[1],b[2],0,r()*6,0,1,.88,1),a:'#4d7a47',b:'#cbe786',e:.8});return une(L)}
const hoja=(w,h,curva,n)=>{const P=[],Q=[],I=[];for(let i=0;i<=n;i++){const t=i/n,x=w*(1-t)*(.75+.8*t*(1-t)),y=h*Math.sin(t*1.35)/Math.sin(1.35)*(1-.25*curva*t*t),z=curva*h*t*t*.7;P.push(-x,y,z,x,y,z);Q.push(-.25,.95,.2,.25,.95,.2);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}return geo(P,Q,null,I)};
const mata=sd=>{const r=rng(sd),L=[];for(let i=0;i<5;i++)L.push({g:hoja(.07+.035*r(),.6+.4*r(),.5+.6*r(),2),m:M4((r()-.5)*.3,0,(r()-.5)*.3,0,i*1.257+r()*.6,0),a:'#4c7f3a',b:'#d3ea84'});return une(L)};
const helecho=sd=>{const r=rng(sd),L=[];for(let i=0;i<8;i++){const g=hoja(.17,.8+.3*r(),1.5,6),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setX(k,p.getX(k)*((k>>1)%2?1:.45));L.push({g,m:M4(0,0,0,0,i*.785+r()*.3,0),a:'#2f6b3c',b:'#8fd06a'})}return une(L)};
const arbusto=sd=>{const r=rng(sd),L=[];for(let i=0;i<5;i++){const a=i*1.257+r(),s=i?.3+.12*r():.44;L.push({g:bolita(s,8,5,.05,r()*9),m:M4(i?Math.cos(a)*.42:0,s*.72,i?Math.sin(a)*.42:0),a:'#417344',b:'#b9dd77',e:.8})}return une(L)};
const hongo=c=>{const L=[{g:torno([[.13,0],[.085,.42],[.1,.6]],8),a:'#e8d3ab',b:'#fff3da'},{g:torno([[0,1],[.2,.965],[.38,.82],[.46,.6],[.43,.52],[0,.56]],12),a:c}];for(const[a,e]of[[0,1.2],[1.3,.62],[2.6,.75],[3.9,.6],[5.1,.72]])L.push({g:bolita(.065,5,3),m:M4(Math.cos(a)*Math.cos(e)*.43,.57+Math.sin(e)*.4,Math.sin(a)*Math.cos(e)*.43,0,0,0,1,.7,1),a:'#fff6e0'});return une(L)};
const flor=()=>{const L=[{g:new T.CylinderGeometry(.02,.03,.7,3,1,true).translate(0,.35,0),a:'#4c8a3c',b:'#8cc65a'}];for(let i=0;i<5;i++){const a=i*1.2566;L.push({g:bolita(.14,4,2),m:M4(Math.cos(a)*.15,.76,Math.sin(a)*.15,0,-a,.25,1,.42,.75),a:'#ffffff'})}L.push({g:bolita(.09,4,3),m:M4(0,.8,0),a:'#ffc531'});return une(L)};
const roca=sd=>une([{g:bolita(1,12,8,.09,sd),m:M4(0,.32,0,0,sd,0,1,.68,.85),a:'#7d8a80',b:'#bcc3a8',f:(c,p,n)=>{if(n.y>.45+.2*Math.sin(p.x*5+sd))c.lerp(col('#8fbf55'),.85)}}]);

function crear(S){
 {const d=new Uint8Array([108,114,142,194,236,255,255,255]);tonos=new T.DataTexture(d,8,1,T.RedFormat);tonos.minFilter=tonos.magFilter=T.LinearFilter;tonos.needsUpdate=true}
 niebla();S.background=null;S.fog=new T.Fog('#ffffff',20,.0150);
 // el azar de las nubes y del suelo va en una tabla: calculado con sin() cada gráfica lo redondea distinto, y en el celular salían cortes rectos
 const az=new Uint8Array(4096),ra=rng(21);for(let i=0;i<4096;i++)az[i]=ra()*256;const tz=new T.DataTexture(az,64,64,T.RedFormat);tz.needsUpdate=true;
 {const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{tz:{value:tz}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',
  fragmentShader:'varying vec3 d;uniform highp sampler2D tz;'+CIELO+`
 float h(ivec2 p){return texelFetch(tz,p&63,0).r;}float n(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+ivec2(1,0)),f.x),mix(h(i+ivec2(0,1)),h(i+ivec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);vec3 c=cielo(v);if(v.y>.06){vec2 p=v.xz/(v.y+.22)*2.6;float k=n(p)*.6+n(p*2.3+7.)*.4;k=smoothstep(.50,.66,k)*smoothstep(.06,.25,v.y)*(1.-.8*smoothstep(.45,.85,v.y));c=mix(c,mix(${glc('#ffeec6')},${glc('#fff8e6')},k),k*.62);}
  c+=${glc('#fff0b8')}*smoothstep(.9975,.9990,dot(v,SOL))*1.6;gl_FragColor=vec4(min(c,1.),1.);\n#include <colorspace_fragment>\n}`});
  const o=new T.Mesh(new T.SphereGeometry(1,32,16),m);o.frustumCulled=false;o.renderOrder=3;S.add(o)}
 const sun=new T.DirectionalLight('#fff0d8',2.45);sun.position.copy(SUN).multiplyScalar(60);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-22,right:22,top:16,bottom:-16,near:25,far:100});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;
 S.add(sun,sun.target,new T.HemisphereLight('#d2eef2','#93a86a',1.5));
 // terreno
 const VERD=['#6d9e45','#90ba55','#5a8a48','#b6cb68'].map(col),suelo=(x,z,c)=>{const a=vn(x*.16+3,z*.16+8),b=vn(x*.5+30,z*.5);return c.copy(VERD[2]).lerp(VERD[0],ss(.2,.5,a)).lerp(VERD[1],ss(.45,.8,a)).lerp(VERD[3],.55*ss(.6,.9,b))};
 {const nr=72,na=120,P=[],K=[],I=[],c=new T.Color();for(let i=0;i<=nr;i++){const r=150*(i/nr)**1.9;for(let j=0;j<na;j++){const a=j/na*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;P.push(x,alt(x,z),z);K.push(...suelo(x,z,c).toArray());if(i<nr){const p=i*na+j,s=i*na+(j+1)%na;I.push(p,p+na,s,s,p+na,s+na)}}}
  const g=geo(P,null,K,I);g.computeVertexNormals();const m=new T.MeshToonMaterial({vertexColors:true,gradientMap:tonos});m.customProgramCacheKey=()=>'suelo';
  m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
   s.uniforms.tz={value:tz};s.fragmentShader='varying vec2 vP;uniform highp sampler2D tz;\nfloat hh(ivec2 p){return texelFetch(tz,p&63,0).r;}float nn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+ivec2(1,0)),f.x),mix(hh(i+ivec2(0,1)),hh(i+ivec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float r=length(vP),n1=nn(vP*1.7),w=clamp(fwidth(vP.x)+fwidth(vP.y),0.,1.);diffuseColor.rgb*=mix(1.,.86+.28*smoothstep(.40,.60,n1),1.-w);
   float claro=1.-smoothstep(4.5,8.5,r+2.*(n1-.5));diffuseColor.rgb=mix(diffuseColor.rgb,mix(${glc('#a9a35a')},${glc('#c9b975')},smoothstep(.35,.65,n1)),claro*.62);
   float cam=1.-smoothstep(.75,1.25,abs(r-${CAMINO.toFixed(1)}+.5*(n1-.5))+.5*(nn(vP*.9+9.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,mix(${glc('#b08f5c')},${glc('#d8bd86')},smoothstep(.3,.7,n1)),cam*.85);float e=r/3.;diffuseColor.rgb*=1.-.42*exp(-e*e*e*e*.9);}`)};
  const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o)}
 // siluetas lejanas
 {const P=[],K=[],I=[],b=new T.Color(),n=720;for(const[r,base,amp,c1,sd,ar]of[[72,7.5,2.6,'#3f7f68',3,1],[96,12.5,5,'#4f9384',11,1],[130,21,10,'#6fae9f',23,.7]]){const a0=col(c1),v0=P.length/3;
  for(let j=0;j<=n;j++){const q=j%n,a=q/n*Math.PI*2,nx=Math.cos(a)*6+sd,ny=Math.sin(a)*6+sd,w=vn(nx,ny)*.7+vn(nx*2.3,ny*2.3)*.3,per=6,tri=1-Math.abs((q%per)/per*2-1),y=base+(w-.5)*2*amp+(.5+.9*hash(Math.floor(q/per),sd+5))*ar*3.2*tri**.8;
   P.push(Math.sin(a)*r,-3,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);b.copy(a0).multiplyScalar(.95);K.push(b.r,b.g,b.b,a0.r,a0.g,a0.b);if(j<n){const p=v0+j*2;I.push(p,p+2,p+1,p+1,p+2,p+3)}}}
  S.add(new T.Mesh(geo(P,null,K,I),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))}
 // siembra
 // tres sitios fijos alrededor de la criatura, unidos por un camino en círculo que se deja libre
 const enCamino=(r,m=0)=>Math.abs(r-CAMINO)<1.55+m;
 const arboles=[],matas=[];function siembra(L,g,m,out,cast=false){if(!L.length)return;const I=new T.InstancedMesh(g,m,L.length),O=out&&new T.InstancedMesh(g,out,L.length);
  L.forEach((t,i)=>{const e=M4(t.x,alt(t.x,t.z)-(t.h||0),t.z,0,t.ry,0,t.s);I.setMatrixAt(i,e);if(O)O.setMatrixAt(i,e);if(t.c)I.setColorAt(i,t.c)});I.castShadow=cast;I.receiveShadow=true;for(const o of[I,O])if(o){o.frustumCulled=false;S.add(o)}}
 const pal=['#5fae6e','#7fc262','#a9cf5a','#4f9d7c','#6fb35a','#c9cf55','#3f9080','#8fc970','#e6c255'].map(col);
 {const r=rng(20261),tipos=[[1,4,.27],[3,3,.3],[4,'redondo',.38],[5,'ancho',.4],[6,'alto',.19]],hacer=(t,lejos)=>typeof t[1]==='number'?pino(t[0],lejos?3:t[1],t[2],lejos?7:10):copa(t[0],t[1],lejos?6:8,lejos?4:6),A=tipos.map(()=>[]),F=tipos.map(()=>[]);
  const pon=(x,z,k,s)=>{arboles.push({x,z,r:tipos[k][2]*s});A[k].push({x,z,s,ry:r()*6.28,h:.05,c:pal[Math.floor(r()*pal.length)].clone().lerp(col('#ffffff'),r()*.12)})};
  for(const[x,z,k,s]of[[11.6,5.2,0,1.5],[13.2,1.2,2,1.25],[-12.3,2.2,1,1.6],[11.4,-5.6,3,1.6],[3.6,-12.6,0,1.45],[-3.4,-13,2,1.35],[-10.8,-6.6,0,1.7],[-11.5,8,1,1.9],[12.5,7,0,2],[-13.5,-7,3,1.8],[10.5,-11,2,1.9]])pon(x,z,k,s);   // arbolitos: dan la escala
  for(let g=0;arboles.length<95&&g<6000;g++){const a=r()*6.283,rr=arboles.length<50?22+r()*7:27+r()*13,x=Math.sin(a)*rr,z=Math.cos(a)*rr,k=Math.floor(r()*5),s=(rr<27?4+r()*2.4:5.6+r()*3.6)*(k===4?1.15:1),rad=tipos[k][2]*s;if(rr-rad<BORDE+1.2||arboles.some(t=>Math.hypot(t.x-x,t.z-z)<(t.r+rad)*.85))continue;pon(x,z,k,s)}
  for(let i=0;i<170;i++){const a=r()*6.283,rr=44+r()*22;F[Math.floor(r()*5)].push({x:Math.sin(a)*rr,z:Math.cos(a)*rr,s:6.5+r()*4.5,ry:r()*6.28,h:.3,c:pal[Math.floor(r()*pal.length)]})}
  tipos.forEach((t,i)=>{siembra(A[i],hacer(t),toon(.012),linea(.012,.0085),true);siembra(F[i],hacer(t,true),toon(0))})}
 {const r=rng(77),V=['#7fc262','#a9cf5a','#5fae6e','#4f9d7c','#c9cf55'],gen=(n,r0,r1,smin,smax,rad,cs,den=0,h=0)=>{const L=[];for(let g=0;L.length<n&&g<n*40;g++){const a=r()*6.283,rr=r0+(r1-r0)*Math.pow(r(),.7),x=Math.sin(a)*rr,z=Math.cos(a)*rr,s=smin+(smax-smin)*r();if(enCamino(rr,rad*s*.5)||den&&vn(x*.35+den,z*.35)<.48||arboles.some(t=>Math.hypot(t.x-x,t.z-z)<t.r*.5+rad*s*.6))continue;if(rad>.4)matas.push({x,z,r:rad*s});L.push({x,z,s,ry:r()*6.28,h:h*s,c:cs?col(cs[Math.floor(r()*cs.length)]):null})}return L};
  siembra(gen(52,20,42,.7,1.5,.9,V),arbusto(1),toon(.004),linea(.004,.016));siembra(gen(16,8,18,.35,.6,.9,V),arbusto(2),toon(.004),linea(.004,.02));siembra(gen(90,7.5,32,.6,1.1,1,['#9fd06a','#6fbf6a','#c4d85f']),helecho(3),toon(.02,{side:T.DoubleSide}));
  siembra(gen(34,8,36,.25,1.1,1),roca(1),toon(0),linea(0,.02));siembra(gen(45,6,28,.3,.75,.46,null,3),hongo('#f0603f'),toon(0),linea(0,.03));siembra(gen(35,6,28,.25,.6,.46,null,15),hongo('#f2a33a'),toon(0),linea(0,.03));
  siembra([...gen(100,5.5,28,.4,.65,.2,['#fff4dd'],22),...gen(85,5.5,28,.4,.65,.2,['#ff9d86'],41),...gen(70,5.5,28,.4,.7,.2,['#b9a2ee'],60)],flor(),toon(.05));
  const P=[],c=new T.Color(),bl=col('#fff3a0');for(let g=0;P.length<1700&&g<30000;g++){const a=r()*6.283,rr=4.4+28*Math.pow(r(),.75),x=Math.sin(a)*rr,z=Math.cos(a)*rr;if(enCamino(rr,-.35)||rr<8&&r()>ss(4,9,rr)*.8||vn(x*.42+2,z*.42+5)<.3)continue;P.push({x,z,s:.26+.36*r(),ry:r()*6.28,c:suelo(x,z,c).clone().multiplyScalar(1.55).lerp(bl,.12*r())})}
  siembra(P,mata(5),toon(.12,{side:T.DoubleSide}))}
 // haces de luz
 {const r=rng(5),P=[],A=[],I=[];for(let i=0;i<11;i++){const a=r()*6.283,rr=20+r()*17,w=.7+1.5*r(),k=.5+.5*r();for(let j=0;j<4;j++){P.push(Math.sin(a)*rr,0,Math.cos(a)*rr);A.push(j%2*2-1,j>1?1:0,w,k)}const b=i*4;I.push(b,b+1,b+2,b+1,b+3,b+2)}
  const g=geo(P,null,null,I);g.setAttribute('a',new T.Float32BufferAttribute(A,4));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT},vertexShader:`attribute vec4 a;varying vec3 v;varying float k;uniform float uT;void main(){vec3 L=normalize(${SUNV}+vec3(0.,.55,0.));vec3 c=position+L*(a.y*30.-2.);vec3 s=normalize(cross(L,cameraPosition-position));c+=s*a.x*a.z*(1.+.5*a.y);v=vec3(a.x,a.y,length(cameraPosition-position));k=a.w*(.75+.25*sin(uT*1.1+position.x));gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
   fragmentShader:`varying vec3 v;varying float k;void main(){float e=1.-v.x*v.x;gl_FragColor=vec4(${glc('#ffd98c')}*e*e*smoothstep(0.,.18,v.y)*(1.-smoothstep(.35,1.,v.y))*smoothstep(5.,13.,v.z)*k*.30,1.);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;S.add(o)}
 // polen y luciérnagas
 const uH={value:900};{const r=rng(9),n=300,P=[],A=[];for(let i=0;i<n;i++){const a=r()*6.283,rr=4+22*Math.pow(r(),.7);P.push(Math.sin(a)*rr,.4+9*Math.pow(r(),1.4),Math.cos(a)*rr);A.push(r()*6.28,.5+r(),r()<.25?1:0)}
  const g=geo(P);g.setIndex(null);g.setAttribute('a',new T.Float32BufferAttribute(A,3));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT,uH},vertexShader:`attribute vec3 a;uniform float uT,uH;varying vec2 k;void main(){vec3 p=position+vec3(sin(uT*.7*a.y+a.x),.7*sin(uT*.9+a.x*3.),cos(uT*.6*a.y+a.x*2.))*.6;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.1);gl_PointSize=min((a.z>.5?.26:.11)*a.y*projectionMatrix[1][1]*uH*.5/d,uH*.03);k=vec2(smoothstep(.8,2.5,d)*(1.-smoothstep(26.,42.,d))*(a.z>.5?.65+.35*sin(uT*4.+a.x*5.):.75),a.z);}`,
   fragmentShader:`varying vec2 k;void main(){float d=length(gl_PointCoord-.5)*2.;float c=k.y>.5?exp(-d*d*5.)*.55+smoothstep(.36,.2,d):smoothstep(1.,.35,d)*.55;gl_FragColor=vec4(mix(${glc('#ffeebb')},${glc('#ffe45c')},k.y)*c*k.x*(1.-smoothstep(.9,1.,d)),1.);}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=6;S.add(o)}
 // pájaros que dan vueltas en lo alto
 const N=9,A=new T.InstancedMesh(geo([0,0,.3,0,0,-.3,.9,0,-.12, 0,0,.3,-.9,0,-.12,0,0,-.3, 0,.05,.5,.09,0,-.4,-.09,0,-.4],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],null,[0,1,2,3,4,5,6,7,8]),mueve(new T.MeshBasicMaterial({color:'#fff6e4',side:T.DoubleSide}),'ave',0,'\ntransformed.y+=abs(position.x)*.75*sin(uT*7.+instanceMatrix[3].y*3.);'),N),o=new T.Object3D();A.frustumCulled=false;S.add(A);
 const tick=(t,alto)=>{uT.value=t;uH.value=alto;for(let i=0;i<N;i++){const a=t*(.16+.012*(i%3))+i*.42+(i%2)*.15,r=21+3*Math.sin(i*2.1);o.position.set(Math.sin(a)*r,15+1.8*Math.sin(i*1.7)+.4*Math.sin(t*.7+i),Math.cos(a)*r);o.rotation.set(0,a+Math.PI/2,-.25,'YXZ');o.updateMatrix();A.setMatrixAt(i,o.matrix)}A.instanceMatrix.needsUpdate=true};tick(0,900);
 // nadie atraviesa a la criatura, los arbolitos ni sale del claro
 const chicos=arboles.filter(t=>Math.hypot(t.x,t.z)<BORDE);
 function libre(p){for(const t of chicos){const dx=p.x-t.x,dz=p.z-t.z,d=Math.hypot(dx,dz),m=t.r+.3;if(d<m){const k=d>1e-3?m/d:0;p.x=t.x+(k?dx*k:m);p.z=t.z+dz*k}}const r=Math.hypot(p.x,p.z),q=cl(r,CLARO,BORDE);if(r<1e-3)p.z=q;else{p.x*=q/r;p.z*=q/r}return p}
 // contorno dorado del lado del sol, como en el video
 const brillo=c=>c.traverse(o=>{if(!o.isMesh||!o.material.isMeshToonMaterial)return;const f=o.material.onBeforeCompile;o.material.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 nn=normalize(vNormal);float fr=1.-abs(dot(nn,normalize(vViewPosition)));vec3 l=normalize(mat3(viewMatrix)*${SUNV}),up=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
 float bl=smoothstep(-.15,.7,dot(nn,l))*smoothstep(.2,-.6,l.z),b2=smoothstep(.0,.8,dot(nn,up))*.35;outgoingLight+=${glc('#ffdf95')}*(diffuseColor.rgb*.75+.25)*(smoothstep(.45,.85,fr)*bl*1.7+smoothstep(.55,.9,fr)*b2);}\n#include <opaque_fragment>`)}});
 // piezas para el juego de las bellotas
 const conBorde=(g,l)=>{const o=new T.Group(),m=new T.Mesh(g,new T.MeshToonMaterial({vertexColors:true,gradientMap:tonos}));m.castShadow=true;o.add(m,new T.Mesh(g,linea(0,l)));return o};let gb;
 const bellota=r=>{gb??=une([{g:torno([[.001,-1.15],[.12,-1],[.5,-.72],[.72,-.25],[.74,.12],[0,.2]],14),a:'#edb163',b:'#cf8a3d'},{g:torno([[.6,.0],[.88,.08],[.86,.34],[.55,.62],[.12,.74],[.1,1.02],[0,1.04]],14),a:'#5f2f26',b:'#9a583c'}].map(l=>({...l,m:M4(0,0,0,0,0,0,r)})));return conBorde(gb,r*.07)};
 // la dorada usa la misma forma con otros colores
 const dorar=(o,si,r)=>{gd??=une([{g:torno([[.001,-1.15],[.12,-1],[.5,-.72],[.72,-.25],[.74,.12],[0,.2]],14),a:'#fff0a0',b:'#ffc21a'},{g:torno([[.6,.0],[.88,.08],[.86,.34],[.55,.62],[.12,.74],[.1,1.02],[0,1.04]],14),a:'#d98a00',b:'#ffb300'}].map(l=>({...l,m:M4(0,0,0,0,0,0,r)})));for(const m of o.children)m.geometry=si?gd:gb;o.children[0].material.emissive.set(si?'#9a5a00':'#000000')};let gd;
 // canasta de mimbre llena de bellotas, sobre un tocón
 const canasta=()=>{const L=[{g:new T.CylinderGeometry(.40,.50,.5,14).translate(0,.25,0),a:'#5b3a2c',b:'#9a6a45'},{g:new T.CylinderGeometry(.36,.36,.02,14).translate(0,.51,0),a:'#e8c993'}],s=.125;
  for(let i=0;i<4;i++)L.push({g:new T.TorusGeometry(.33+.035*i,.05,6,18).rotateX(Math.PI/2).translate(0,.57+.085*i,0),a:i%2?'#b9833f':'#d9a95c'});L.push({g:new T.CylinderGeometry(.42,.32,.32,16).translate(0,.69,0),a:'#a87434'},{g:new T.TorusGeometry(.45,.055,7,20).rotateX(Math.PI/2).translate(0,.88,0),a:'#e6bd72'},{g:new T.TorusGeometry(.43,.035,6,16,Math.PI).translate(0,.88,0),a:'#c8934a'});
  for(const[x,z,y]of[[-.2,.12,0],[.18,.15,0],[0,-.2,0],[.26,-.1,0],[-.26,-.12,0],[0,.02,.12],[.02,.27,0]])for(const l of[{g:torno([[.001,-1.1],[.5,-.7],[.72,-.2],[.72,.1],[0,.2]],8),a:'#edb163',b:'#cf8a3d'},{g:torno([[.6,.0],[.88,.1],[.6,.6],[0,.75]],8),a:'#5f2f26',b:'#9a583c'}])L.push({...l,m:M4(x,.95+y,z,-1.2+x*3,x*9,z*4,s)});return conBorde(une(L),.013)};
 // lugar de cada sitio: dónde te paras (p), la canasta a tu derecha (c) y el letrero a tu izquierda (l)
 const sitios=SITIOS.map(a=>{const s=Math.sin(a),k=Math.cos(a),en=(f,d)=>({x:s*(CAMINO-f)+k*d,z:k*(CAMINO-f)-s*d});return{a,p:en(0,0),c:en(.75,1.1),l:en(1.5,-1.5)}});for(const q of sitios)chicos.push({...q.c,r:.35},{...q.l,r:.25});
 return{alt,tick,libre,brillo,sun,arboles,bellota,dorar,canasta,sitios}}
return{crear,ESC,CLARO,BORDE,CAMINO,SITIOS}})();
