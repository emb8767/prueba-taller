/* Gigante del bosque: 120 cuadros deterministas. draw(f) dibuja el cuadro f; nada depende del reloj. */
const T=THREE,q=new URLSearchParams(location.search),W=+(q.get('w')||640),H=+(q.get('h')||360),FPS=24,N=120,ESC=9,GROSOR=.0053;
const cv=document.createElement('canvas');document.body.appendChild(cv);
const R=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.autoClear=false;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.info.autoReset=false;
const RAD=Math.PI/180,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},s5=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
const col=h=>new T.Color(h),glc=h=>{const c=col(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};

/* ---------- luz y cielo ---------- */
const SAZ=62*RAD,SEL=25*RAD,SUN=new T.Vector3(Math.sin(SAZ)*Math.cos(SEL),Math.sin(SEL),Math.cos(SAZ)*Math.cos(SEL));
const SUNV=`vec3(${SUN.x.toFixed(5)},${SUN.y.toFixed(5)},${SUN.z.toFixed(5)})`;
const CIELO=`
const vec3 SOL=${SUNV};
vec3 cielo(vec3 d){float s=max(dot(d,SOL),0.);float s2=max(dot(normalize(vec3(d.x,.12,d.z)),normalize(vec3(SOL.x,.12,SOL.z))),0.);
 vec3 hor=mix(${glc('#e4ebc6')},${glc('#ffe2a4')},s2*s2);
 vec3 c=mix(hor,${glc('#93cfc8')},smoothstep(.10,.42,d.y));c=mix(c,${glc('#3f98ae')},smoothstep(.34,.95,d.y));
 return c+${glc('#ffc978')}*(.20*pow(s,7.)+.32*pow(s,40.));}
`;
T.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vNie;\n#endif';
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvNie=mvPosition.xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear;uniform float fogFar;varying vec3 vNie;\n'+CIELO+'\n#endif';
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{float dn=length(vNie);vec3 wd=vNie*mat3(viewMatrix)/dn;float wy=cameraPosition.y+wd.y*dn;
 float a=1.-exp(-pow(max(dn-fogNear,0.)*fogFar,1.25));a=min(1.,a*(1.+.45*exp(-max(wy,0.)*.28)));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,cielo(normalize(vec3(wd.x,max(wd.y,.015),wd.z))),a*.97);}
#endif`;
const S=new T.Scene();S.fog=new T.Fog('#ffffff',20,.0150);
const C=new T.PerspectiveCamera(35,W/H,.3,420);
{const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:'varying vec3 d;'+CIELO+`
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);vec3 c=cielo(v);vec2 p=v.xz/(v.y+.22)*2.6;float k=n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;k=smoothstep(.50,.66,k)*smoothstep(.06,.25,v.y);
  c=mix(c,mix(${glc('#ffeec6')},${glc('#fff8e6')},k),k*.62);float s=dot(v,SOL);c+=${glc('#fff0b8')}*smoothstep(.9975,.9990,s)*1.6;gl_FragColor=vec4(c,1.);}`});
 const o=new T.Mesh(new T.SphereGeometry(1,48,24),m);o.frustumCulled=false;o.renderOrder=-10;S.add(o)}
const sun=new T.DirectionalLight('#fff0d8',2.45);sun.position.copy(SUN).multiplyScalar(70);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-34,right:34,top:26,bottom:-26,near:10,far:140});sun.shadow.mapSize.set(+(q.get('sm')||3072),+(q.get('sm')||3072));sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
S.add(sun,sun.target,new T.HemisphereLight('#d2eef2','#93a86a',1.5));

/* ---------- materiales ---------- */
const uT={value:0};
const tonos=(()=>{const d=new Uint8Array([108,114,142,194,236,255,255,255]),t=new T.DataTexture(d,8,1,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const VAIVEN=k=>`#include <begin_vertex>
#ifdef USE_INSTANCING
{float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.9;float a=${k.toFixed(4)}*position.y*position.y;transformed.x+=a*(sin(uT*1.7+ph)+.4*sin(uT*3.9+ph*2.));transformed.z+=a*.7*sin(uT*1.3+ph*1.7);}
#endif`;
function toon(k=0,o={}){const m=new T.MeshToonMaterial({vertexColors:true,gradientMap:tonos,...o});m.customProgramCacheKey=()=>'toon'+k;
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',VAIVEN(k))};return m}
function linea(k,g){const m=new T.MeshBasicMaterial({color:'#17363a',side:T.BackSide});m.customProgramCacheKey=()=>'linea'+k+g;
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',VAIVEN(k)+`\ntransformed+=normalize(normal)*${g.toFixed(4)};`)};return m}

/* ---------- geometría: une piezas con color por vértice ---------- */
function une(L){let nv=0,ni=0;for(const l of L){nv+=l.g.attributes.position.count;ni+=l.g.index?l.g.index.count:l.g.attributes.position.count}
 const P=new Float32Array(nv*3),Q=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni);let v=0,i=0;const c=new T.Color(),p=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 for(const l of L){const g=l.g,m=l.m||new T.Matrix4();nm.getNormalMatrix(m);const c0=col(l.a),c1=col(l.b||l.a);g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y,A=g.attributes.position,B=g.attributes.normal;
  for(let k=0;k<A.count;k++){p.fromBufferAttribute(A,k);n.fromBufferAttribute(B,k);const t=(p.y-y0)/(y1-y0||1);c.copy(c0).lerp(c1,l.e?t**l.e:t);if(l.f)l.f(c,p,n);p.applyMatrix4(m);n.applyMatrix3(nm).normalize();P.set([p.x,p.y,p.z],(v+k)*3);Q.set([n.x,n.y,n.z],(v+k)*3);K.set([c.r,c.g,c.b],(v+k)*3)}
  if(g.index)for(let k=0;k<g.index.count;k++)I[i++]=g.index.getX(k)+v;else for(let k=0;k<A.count;k++)I[i++]=k+v;v+=A.count}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(Q,3));o.setAttribute('color',new T.BufferAttribute(K,3));o.setIndex(new T.BufferAttribute(I,1));return o}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const torno=(pts,n=20)=>{const c=new T.SplineCurve(pts.map(p=>new T.Vector2(...p))).getPoints(pts.length*2);for(const p of c)p.x=Math.max(0,p.x);if(c[0].y>c[c.length-1].y||pts[0][0]===0)c.reverse();return new T.LatheGeometry(c,n)};
function bolita(r,w=14,h=10,amp=0,sd=0){const g=new T.SphereGeometry(r,w,h),p=g.attributes.position;if(amp)for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amp*(Math.sin(x*4.1/r+sd)*Math.cos(z*3.7/r+sd*2)+.6*Math.sin(y*5.3/r+sd*3));p.setXYZ(i,x*k,y*k,z*k)}if(amp){g.computeVertexNormals();const n=g.attributes.normal,W1=w+1;for(let j=0;j<=h;j++){const a=j*W1,b=a+w;const m=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}}return g}
/* altura unitaria: cada árbol mide 1; se escala por instancia */
const lej=(a,b,c)=>pino(a,b,c,10);
function pino(sd,pisos,ancho,seg=20){const r=rng(sd),L=[{g:torno([[.075,0],[.048,.05],[.038,.2],[.03,.34]],10),a:'#5b3a2c',b:'#8a5a3c'}];
 for(let i=0;i<pisos;i++){const t=i/(pisos-1),y=.17+.58*t,h=.36-.09*t,w=ancho*(1-.62*t),g=torno([[0,h],[w*.16,h*.93],[w*.42,h*.62],[w*.74,h*.26],[w*.98,h*.05],[w*.95,-h*.05],[w*.6,-h*.02],[0,h*.05]],seg),p=g.attributes.position,n=9+i;
  for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k),d=Math.hypot(x,z)/w,a=Math.atan2(z,x),s=1+.07*d*d*Math.cos(a*n+i);p.setXYZ(k,x*s,p.getY(k)-.018*d*d*Math.cos(a*n+i),z*s)}
  L.push({g,m:M4(0,y,0,(r()-.5)*.08,r()*6,(r()-.5)*.08),a:'#4f7d4c',b:'#c9e58c',e:.8})}return une(L)}
function copa(sd,forma,lejos=0){const r=rng(sd),L=[{g:torno([[.085,0],[.05,.06],[.04,.25],[.05,.45]],10),a:'#6a4530',b:'#9a6a45'}],B=[];
 if(forma==='redondo'){B.push([0,.66,0,.27]);for(let i=0;i<6;i++){const a=i*1.047+r()*.5;B.push([Math.cos(a)*.21,.53+r()*.13,Math.sin(a)*.21,.16+r()*.045])}B.push([.05,.84,.03,.16])}
 else if(forma==='alto'){B.push([0,.42,0,.17],[.02,.58,0,.185],[-.02,.74,.02,.15],[0,.88,0,.11])}
 else{B.push([0,.56,0,.2],[.24,.6,.05,.17],[-.22,.64,-.06,.18],[.03,.76,-.1,.2],[-.06,.55,.22,.16],[.08,.58,-.24,.15])}
 for(const b of B)L.push({g:bolita(b[3],lejos?9:14,lejos?6:10,.035,r()*9),m:M4(b[0],b[1],b[2],0,r()*6,0,1,.88,1),a:'#4d7a47',b:'#cbe786',e:.8});return une(L)}
const HOJA=(w,h,curva,n=4)=>{const P=[],Q=[],I=[];for(let i=0;i<=n;i++){const t=i/n,x=w*(1-t)*(.75+.8*t*(1-t)),y=h*Math.sin(t*1.35)/Math.sin(1.35)*(1-.25*curva*t*t),z=curva*h*t*t*.7;P.push(-x,y,z,x,y,z);Q.push(-.25,.95,.2,.25,.95,.2);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);return g};
const mata=sd=>{const r=rng(sd),L=[];for(let i=0;i<9;i++)L.push({g:HOJA(.055+.03*r(),.6+.4*r(),.5+.6*r(),3),m:M4((r()-.5)*.25,0,(r()-.5)*.25,0,i*.698+r()*.5,0),a:'#4c7f3a',b:'#d3ea84'});return une(L)};
const helecho=sd=>{const r=rng(sd),L=[];for(let i=0;i<9;i++){const g=HOJA(.17,.8+.3*r(),1.5,9),p=g.attributes.position;for(let k=0;k<p.count;k++){const row=k>>1;p.setX(k,p.getX(k)*(row%2?1:.45))}L.push({g,m:M4(0,0,0,0,i*.698+r()*.3,0),a:'#2f6b3c',b:'#8fd06a'})}return une(L)};
const arbusto=sd=>{const r=rng(sd),L=[];for(let i=0;i<5;i++){const a=i*1.257+r();const s=i?.3+.12*r():.44;L.push({g:bolita(s,14,10,.05,r()*9),m:M4(i?Math.cos(a)*.42:0,s*.72,i?Math.sin(a)*.42:0),a:'#417344',b:'#b9dd77',e:.8})}return une(L)};
const hongo=c=>{const L=[{g:torno([[.13,0],[.1,.15],[.085,.42],[.1,.6]],12),a:'#e8d3ab',b:'#fff3da'},{g:torno([[0,1],[.2,.965],[.38,.82],[.46,.6],[.43,.52],[.2,.54],[0,.56]],18),a:c,b:c}];for(const[a,e]of[[0,1.2],[1.3,.62],[2.6,.75],[3.9,.6],[5.1,.72],[.6,.25],[3.2,.22]])L.push({g:bolita(.06,8,6),m:M4(Math.cos(a)*Math.cos(e)*.43,.57+Math.sin(e)*.4,Math.sin(a)*Math.cos(e)*.43,0,0,0,1,.7,1),a:'#fff6e0'});return une(L)};
const flor=c=>{const L=[{g:new T.CylinderGeometry(.02,.03,.7,5).translate(0,.35,0),a:'#4c8a3c',b:'#8cc65a'}];for(let i=0;i<5;i++){const a=i*1.2566;L.push({g:bolita(.13,8,6),m:M4(Math.cos(a)*.15,.76,Math.sin(a)*.15,0,-a,.25,1,.42,.75),a:c})}L.push({g:bolita(.09,8,6),m:M4(0,.8,0),a:'#ffc531'});return une(L)};
const roca=sd=>une([{g:bolita(1,16,12,.09,sd),m:M4(0,.32,0,0,sd,0,1,.68,.85),a:'#7d8a80',b:'#bcc3a8',f:(c,p,n)=>{if(n.y>.45+.2*Math.sin(p.x*5+sd))c.lerp(col('#8fbf55'),.85)}}]);

/* ---------- cámara: una sola vuelta, siempre en el mismo sentido ---------- */
const AZ0=297,AZ1=14;                                     // grados; 0 = frente de la criatura (+z)
const vel=u=>ss(-.06,.24,u)*(1-ss(.46,.97,u)),INT=(()=>{const a=[0];for(let i=0;i<2000;i++)a.push(a[i]+vel((i+.5)/2000));return a.map(x=>x/a[2000])})();
const avance=u=>{const x=cl(u)*2000,i=Math.min(1999,Math.floor(x));return mix(INT[i],INT[i+1],x-i)};
const CARA=new T.Vector3(),OBJ=new T.Vector3();
function camAt(f,o={}){const u=cl(f/(N-1)),a=avance(u),az=(AZ0+(AZ1-AZ0)*a)*RAD,k=s5(.08,1,a)*.35+.65*ss(.42,.985,u);
 const r=mix(24.6,12.6,k),y=mix(4.1,5.62,ss(.35,.96,u))+1.5*Math.sin(Math.PI*ss(.05,.9,u));
 o.p=new T.Vector3(Math.sin(az)*r,y,Math.cos(az)*r);o.az=az;o.k=k;o.a=a;
 const c=ss(.5,.985,u);o.t=new T.Vector3(mix(-.45*Math.cos(az),Math.sin(az)*1.2,c),mix(5.55,7.48,ss(.34,.72,u)),mix(.45*Math.sin(az),Math.cos(az)*1.2,c));return o}
function ponCam(f){const o=camAt(f);C.position.copy(o.p);C.up.set(0,1,0);C.lookAt(o.t);C.updateMatrixWorld(true);return o}

/* ---------- terreno ---------- */
const alt=(x,z)=>{const r=Math.hypot(x,z);return ss(13,40,r)*((vn(x*.07+9,z*.07+4)-.45)*3.2+(vn(x*.17,z*.17)-.5)*.9)+ss(38,110,r)*11};
const VERD=[col('#6d9e45'),col('#90ba55'),col('#5a8a48'),col('#b6cb68')];
const colSuelo=(x,z,c)=>{const a=vn(x*.16+3,z*.16+8),b=vn(x*.5+30,z*.5);c.copy(VERD[2]).lerp(VERD[0],ss(.2,.5,a)).lerp(VERD[1],ss(.45,.8,a)).lerp(VERD[3],.55*ss(.6,.9,b));return c};
{const nr=150,na=192,P=[],K=[],I=[],c=new T.Color();for(let i=0;i<=nr;i++){const r=150*(i/nr)**1.9;for(let j=0;j<na;j++){const a=j/na*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;P.push(x,alt(x,z),z);K.push(...colSuelo(x,z,c).toArray());if(i<nr){const p=i*na+j,s=i*na+(j+1)%na;I.push(p,p+na,s,s,p+na,s+na)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.MeshToonMaterial({vertexColors:true,gradientMap:tonos});m.customProgramCacheKey=()=>'suelo';
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader='varying vec3 vP;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float r=length(vP.xz);float n1=nn(vP.xz*1.7),n2=nn(vP.xz*4.6+9.);float w=clamp(fwidth(vP.x)+fwidth(vP.z),0.,1.);
   diffuseColor.rgb*=mix(1.,.86+.28*smoothstep(.42,.58,n1*.6+n2*.4),1.-w);
   float claro=1.-smoothstep(4.5,8.5,r+2.6*(nn(vP.xz*.55+4.)-.5)+1.*(n1-.5));diffuseColor.rgb=mix(diffuseColor.rgb,mix(${glc('#a9a35a')},${glc('#c9b975')},smoothstep(.35,.65,n1)),claro*.62);
   vec2 e=vec2(vP.x,vP.z-.35)/vec2(2.9,2.5);vec2 k=(vP.xz-vec2(-2.7,-1.9))/vec2(2.7,1.7);diffuseColor.rgb*=1.-.5*max(exp(-dot(e,e)*dot(e,e)*.9),.8*exp(-dot(k,k)*dot(k,k)));}`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o)}

/* ---------- siluetas lejanas en capas ---------- */
for(const[r,base,amp,c1,sd,ar]of[[72,7.5,2.6,'#3f7f68',3,1],[96,12.5,5,'#4f9384',11,1],[130,21,10,'#6fae9f',23,.7]]){const n=1440,P=[],K=[],I=[],a0=col(c1),b=new T.Color();
 for(let j=0;j<=n;j++){const jj=j%n,a=jj/n*Math.PI*2,nx=Math.cos(a)*6+sd,ny=Math.sin(a)*6+sd,w=vn(nx,ny)*.7+vn(nx*2.3,ny*2.3)*.3,per=6+Math.floor(hash(Math.floor(jj/60),sd)*2)*4,ph=(jj%per)/per,tri=1-Math.abs(ph*2-1),kk=Math.floor(jj/per),al=(.5+.9*hash(kk,sd+5))*ar;
  const y=base+(w-.5)*2*amp+al*3.2*Math.pow(tri,.8);P.push(Math.sin(a)*r,-3,Math.cos(a)*r,Math.sin(a)*r,y,Math.cos(a)*r);b.copy(a0).multiplyScalar(.95);K.push(b.r,b.g,b.b,a0.r,a0.g,a0.b);if(j<n){const p=j*2;I.push(p,p+2,p+1,p+1,p+2,p+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);S.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))}

/* ---------- siembra ---------- */
const FR=[];for(let f=0;f<N;f+=1){const o=camAt(f),d=o.t.clone().sub(o.p).normalize();FR.push({p:o.p,d,x:new T.Vector3(-d.z,0,d.x).normalize(),R:Math.hypot(o.p.x,o.p.z)})}
/* cuadros en que un objeto (x,z,radio,alto) tapa a la criatura, y distancia mínima a la cámara */
function tapa(x,z,rad,al){let n=0,dm=1e9,ini=0;FR.forEach((F,f)=>{const dx=x-F.p.x,dz=z-F.p.z,D=Math.hypot(dx,dz);dm=Math.min(dm,D);const fw=(dx*F.d.x+dz*F.d.z)/Math.hypot(F.d.x,F.d.z),la=dx*F.x.x+dz*F.x.z;if(fw<=.2||fw>F.R-1.5)return;
  const cx=-(F.p.x*F.x.x+F.p.z*F.x.z)/F.R,s=la/fw,w=rad/fw,cw=4.3/F.R;if(Math.abs(s-cx)<w+cw){const vis=F.p.y+(al-F.p.y)*F.R/fw;if(vis>.55){n++;if(f<16)ini++}}});return{n,dm,ini}}
const arboles=[],mat4=new T.Matrix4();
function siembra(L,geo,m,out,cast=true,tint=null){if(!L.length)return;const I=new T.InstancedMesh(geo,m,L.length),O=out?new T.InstancedMesh(geo,out,L.length):null;
 L.forEach((t,i)=>{const e=M4(t.x,alt(t.x,t.z)-(t.h||0),t.z,t.rx||0,t.ry||0,t.rz||0,t.sx||t.s,t.s,t.sx||t.s);I.setMatrixAt(i,e);if(O)O.setMatrixAt(i,e);if(t.c)I.setColorAt(i,t.c)});I.castShadow=cast;I.receiveShadow=true;I.frustumCulled=false;S.add(I);if(O){O.frustumCulled=false;S.add(O)}}
{const r=rng(20261),tipos=[[pino(1,4,.27),.27],[pino(2,5,.23),.23],[pino(3,3,.3),.3],[copa(4,'redondo'),.38],[copa(5,'ancho'),.4],[copa(6,'alto'),.19],[copa(7,'redondo'),.38]],L=tipos.map(()=>[]);
 const pal=['#5fae6e','#7fc262','#a9cf5a','#4f9d7c','#6fb35a','#c9cf55','#3f9080','#8fc970','#e6c255'].map(col);let n=0,g=0;
 const pon=(x,z,k,s,cc)=>{const rad=tipos[k][1]*s;arboles.push({x,z,rad,s});L[k].push({x,z,s,ry:r()*6.28,rx:(r()-.5)*.05,rz:(r()-.5)*.05,h:.05,c:cc||pal[Math.floor(r()*pal.length)].clone().lerp(col('#ffffff'),r()*.12)});n++};
 while(n<150&&g++<30000){const a=r()*6.283,rr=n<34?10+r()*13:n<118?25+r()*14:37+r()*12,x=Math.sin(a)*rr,z=Math.cos(a)*rr,k=Math.floor(r()*tipos.length);let s=rr<14?2.6+r()*1.6:rr<24?3.6+r()*2:5.2+r()*3.6;if(k===5)s*=1.15;const rad=tipos[k][1]*s;
  const o=tapa(x,z,rad,s);if(o.dm<rad+2.2||o.n>0)continue;if(arboles.some(t=>Math.hypot(t.x-x,t.z-z)<(t.rad+rad)*.92))continue;pon(x,z,k,s)}
 window.pon0=n;
 // árboles pequeños que pasan muy rápido por delante, cerca del comienzo (dan escala)
 for(const[f,ade,lat,k,s]of[[27,7.2,0,0,3.3],[36,6.6,0,3,3.0]]){const F=FR[f],x=F.p.x+F.d.x*ade,z=F.p.z+F.d.z*ade;for(let i=arboles.length-1;i>=0;i--){}pon(x,z,k,s);const o=tapa(x,z,tipos[k][1]*s,s);(window.cruza=window.cruza||[]).push({f,...o})}
 // arbolitos a los pies: le llegan a los tobillos
 for(const[x,z,k,s]of[[4.6,2.7,0,1.5],[5.4,1.4,3,1.25],[-5.6,2.2,1,1.6],[-6.3,.9,6,1.2],[5.2,-3.2,2,1.6],[1.6,-5.4,0,1.45],[-1.2,-6.1,3,1.35],[6.1,-1.9,5,1.5],[-7.2,-3.6,0,1.7],[3.3,5.2,1,1.1]])pon(x,z,k,s);
 window.nArb=n;tipos.forEach((t,i)=>siembra(L[i],t[0],toon(.012),linea(.012,.0085)));
 // cortina lejana de árboles, sin contorno
 const F2=tipos.map(()=>[]);for(let i=0;i<230;i++){const a=r()*6.283,rr=47+r()*20,k=r()<.55?Math.floor(r()*3):3+Math.floor(r()*4);F2[k].push({x:Math.sin(a)*rr,z:Math.cos(a)*rr,s:6.5+r()*4.5,ry:r()*6.28,h:.3,c:pal[Math.floor(r()*pal.length)]})}
 [lej(1,3,.29),lej(2,4,.25),lej(3,3,.31),copa(4,'redondo',1),copa(5,'ancho',1),copa(6,'alto',1),copa(7,'redondo',1)].forEach((g,i)=>siembra(F2[i],g,toon(0),null,false))}
{const r=rng(77),libre=(x,z,rad,al)=>{const o=tapa(x,z,rad,al);return o.n===0&&o.dm>rad+(al<1.2?6:3)},lejosArb=(x,z,d)=>arboles.every(t=>Math.hypot(t.x-x,t.z-z)>t.rad*.5+d);
 const gen=(n,r0,r1,smin,smax,rad,cs,opt={})=>{const L=[];let g=0;while(L.length<n&&g++<n*40){const a=r()*6.283,rr=r0+(r1-r0)*Math.pow(r(),opt.p||.7),x=Math.sin(a)*rr,z=Math.cos(a)*rr,s=smin+(smax-smin)*r();if(opt.den&&vn(x*.35+opt.den,z*.35)<.48)continue;if(!libre(x,z,rad*s,(opt.al||1)*s))continue;if(!lejosArb(x,z,rad*s*.6))continue;L.push({x,z,s,ry:r()*6.28,h:(opt.h||0)*s,c:cs?col(cs[Math.floor(r()*cs.length)]):undefined})}return L};
 const V=['#7fc262','#a9cf5a','#5fae6e','#4f9d7c','#c9cf55'];
 siembra(gen(60,9,44,.7,1.5,.9,V),arbusto(1),toon(.004),linea(.004,.016));siembra(gen(46,9,44,.6,1.4,.9,V),arbusto(2),toon(.004),linea(.004,.016));
 siembra(gen(150,7,34,.7,1.35,1,['#9fd06a','#6fbf6a','#c4d85f']),helecho(3),toon(.02,{side:T.DoubleSide}));
 siembra(gen(26,7.5,40,.5,1.5,1,null),roca(1),toon(0),linea(0,.018));siembra(gen(30,6,34,.22,.7,1,null),roca(4),toon(0),linea(0,.03));
 siembra(gen(60,5.5,30,.35,.85,.46,null,{den:3}),hongo('#f0603f'),toon(0),linea(0,.03));siembra(gen(46,5.5,30,.3,.7,.46,null,{den:15}),hongo('#f2a33a'),toon(0),linea(0,.03));
 siembra(gen(260,5,34,.45,.75,.2,null,{den:22}),flor('#fff4dd'),toon(.05),null,false);siembra(gen(200,5,34,.45,.75,.2,null,{den:41}),flor('#ff9d86'),toon(.05),null,false);siembra(gen(160,5,34,.45,.8,.2,null,{den:60}),flor('#b9a2ee'),toon(.05),null,false);
 // pasto: tono igual al suelo, más claro
 const P=[[],[]],c=new T.Color(),bl=col('#fff3a0');let g=0;while(P[0].length+P[1].length<5600&&g++<60000){const a=r()*6.283,rr=4.2+36*Math.pow(r(),.75),x=Math.sin(a)*rr,z=Math.cos(a)*rr;if(rr<8&&r()>ss(4,9,rr)*.8)continue;if(vn(x*.42+2,z*.42+5)<.3||tapa(x,z,.2,.6).dm<6.5)continue;const s=.28+.42*r();colSuelo(x,z,c);P[r()<.5?0:1].push({x,z,s,ry:r()*6.28,c:c.clone().multiplyScalar(1.55).lerp(bl,.12*r())})}
 P.forEach((L,i)=>siembra(L,mata(i+5),toon(.12,{side:T.DoubleSide}),null,false))}

/* ---------- haces de luz: cintas que siempre miran a la cámara ---------- */
const uHaz={value:1},uLej={value:20};{const r=rng(5),P=[],A=[],I=[],n=20;for(let i=0;i<n;i++){const a=r()*6.283,rr=15+r()*24,x=Math.sin(a)*rr,z=Math.cos(a)*rr,w=.7+1.5*r(),k=.5+.5*r();for(let j=0;j<4;j++){P.push(x,0,z);A.push(j%2*2-1,j>1?1:0,w,k)}const b=i*4;I.push(b,b+1,b+2,b+1,b+3,b+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('a',new T.Float32BufferAttribute(A,4));g.setIndex(I);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT,uHaz,lej:uLej},vertexShader:`attribute vec4 a;varying vec3 v;varying float k;uniform float uT;void main(){vec3 L=normalize(${SUNV}+vec3(0.,.55,0.));vec3 c=position+L*(a.y*30.-2.);vec3 s=normalize(cross(L,cameraPosition-position));c+=s*a.x*a.z*(1.+.5*a.y);v=vec3(a.x,a.y,length(cameraPosition-position));k=a.w*(.75+.25*sin(uT*1.1+position.x));gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
 fragmentShader:`varying vec3 v;varying float k;uniform float uHaz,lej;void main(){float e=1.-v.x*v.x;float al=e*e*smoothstep(0.,.18,v.y)*(1.-smoothstep(.35,1.,v.y))*smoothstep(lej,lej+7.,v.z);gl_FragColor=vec4(${glc('#ffd98c')}*al*k*.17*uHaz,1.);}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;S.add(o)}

const uCer={value:3},uBri={value:1};
/* ---------- polen y luciérnagas ---------- */
{const r=rng(9),n=620,P=[],A=[];for(let i=0;i<n;i++){const a=r()*6.283,rr=3.6+24*Math.pow(r(),.7);P.push(Math.sin(a)*rr,.4+10*Math.pow(r(),1.4),Math.cos(a)*rr);A.push(r()*6.28,.5+r(),r()<.22?1:0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('a',new T.Float32BufferAttribute(A,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT,h:{value:H},cer:uCer,bri:uBri,lej:uLej},vertexShader:`attribute vec3 a;uniform float uT,h,cer,bri,lej;varying vec2 k;void main(){vec3 p=position;p+=vec3(sin(uT*.7*a.y+a.x),.7*sin(uT*.9+a.x*3.)+.16*uT,cos(uT*.6*a.y+a.x*2.))*.45;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;gl_PointSize=min((a.z>.5?.34:.15)*a.y*h/(d*.63),h*.028);float cen=mix(smoothstep(.34,.55,abs(gl_Position.x/gl_Position.w)),1.,smoothstep(lej-3.,lej+2.,d));k=vec2(bri*cen*smoothstep(cer,cer+4.,d)*(1.-smoothstep(30.,48.,d))*(a.z>.5?.65+.35*sin(uT*4.+a.x*5.):.75),a.z);}`,
 fragmentShader:`varying vec2 k;void main(){float d=length(gl_PointCoord-.5)*2.;float c=k.y>.5?exp(-d*d*5.)*.55+smoothstep(.36,.2,d):smoothstep(1.,.35,d)*.55;gl_FragColor=vec4(mix(${glc('#ffeebb')},${glc('#ffe45c')},k.y)*c*k.x*(1.-smoothstep(.9,1.,d)),1.);}`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=6;S.add(o)}

/* ---------- pájaros que levantan vuelo ---------- */
const aves=[];{const r=rng(31),ma=new T.MeshBasicMaterial({color:'#fff3da',side:T.DoubleSide}),mo=new T.MeshBasicMaterial({color:'#28505a',side:T.DoubleSide});
 const ala=new T.BufferGeometry();ala.setAttribute('position',new T.Float32BufferAttribute([0,0,.13,0,0,-.12,.36,.02,.02,.36,.02,.02,0,0,-.12,.62,0,-.12],3));
 for(let i=0;i<13;i++){const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.1,10,8),i%3?ma:mo);b.scale.set(.75,.7,2);const c=new T.Mesh(new T.ConeGeometry(.08,.22,4),b.material);c.rotation.x=-Math.PI/2;c.scale.z=.3;c.position.z=-.25;const A=new T.Mesh(ala,b.material),B=new T.Mesh(ala,b.material);B.scale.x=-1;g.add(b,c,A,B);g.traverse(o=>{if(o.isMesh)o.castShadow=true});S.add(g);
  aves.push({g,A,B,t0:.05+.07*i+r()*.12,x:-6+r()*4.5,z:6+r()*4,vx:-2.6-r()*2.2,vz:.4+(r()-.5)*2.6,vy:3+r()*1.6,f:15+r()*5,e:1.15+r()*.45})}}
function vuela(t){for(const b of aves){const s=t-b.t0-.0,u=Math.max(0,s+.5),x=b.x+b.vx*u*(1+.25*u),z=b.z+b.vz*u*(1+.2*u),y=alt(b.x,b.z)+.3+b.vy*u*(1-.07*u)+.12*Math.sin(u*b.f);b.g.position.set(x,y,z);b.g.scale.setScalar(b.e);b.g.rotation.set(0,Math.atan2(b.vx,b.vz),0);b.g.rotateX(-.45*Math.exp(-u));const w=Math.sin(u*b.f)*.95+.15;b.A.rotation.z=w;b.B.rotation.z=-w;b.g.visible=u<3.2}}

/* ---------- criatura ---------- */
let bicho,P0={};const uCie={value:0};
const RIM=s=>s.replace('#include <opaque_fragment>',`{vec3 nn=normalize(vNormal);float fr=1.-abs(dot(nn,normalize(vViewPosition)));vec3 l=normalize(mat3(viewMatrix)*${SUNV}),up=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
 float bl=smoothstep(-.15,.7,dot(nn,l))*smoothstep(.2,-.6,l.z),b2=smoothstep(.0,.8,dot(nn,up))*.35+.18*smoothstep(.1,.8,dot(nn,normalize(vec3(-l.x,0.,-.2))));
 outgoingLight+=${glc('#ffdf95')}*(diffuseColor.rgb*.75+.25)*(smoothstep(.45,.85,fr)*bl*1.7+smoothstep(.55,.9,fr)*b2);}\n#include <opaque_fragment>`);
const listo=Criaturas.cargar(new URL('../../public/3s/criaturas/',location.href).href).then(k=>{for(const q of k.meta.verde.partes)if(/^ojo/.test(q.nombre)){const i=q.pintura.indexOf('vec3 c=C_OJO;');if(i<0)throw Error('ojo');q.pintura=q.pintura.slice(0,i)+'if(length(b)>.93)discard;'+q.pintura.slice(i).replace(/return c;/,'return mix(c,vec3(.022,.045,.06),uCie);')}
 bicho=k.crear('verde',GROSOR);bicho.scale.setScalar(ESC);
 bicho.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=false;o.frustumCulled=false;const f=o.material.onBeforeCompile,ojo=/^ojo/.test(o.parent.name),x0=ojo?-o.position.x:0;if(o.material.isMeshToonMaterial)o.material.onBeforeCompile=s=>{f(s);s.fragmentShader=RIM(s.fragmentShader);
   if(ojo){s.uniforms.uCie=uCie;s.fragmentShader='uniform float uCie;\n'+s.fragmentShader;s.vertexShader='uniform float uCie;\n'+s.vertexShader.replace('vMod=position;',`vMod=position;{float e=(position.x-(${x0.toFixed(5)}))/.0535;transformed.y+=uCie*.20*(.45-e*e);}`)}};
  else{o.material.polygonOffset=true;o.material.polygonOffsetFactor=1.5;o.material.polygonOffsetUnits=30}});
 for(const n of['ojo_i','ojo_d']){const e=bicho.userData.partes[n];e.position.add(new T.Vector3(n==='ojo_i'?-.27:.27,.2,.94).normalize().multiplyScalar(.007))}
 const p=bicho.userData.partes;for(const n in p)P0[n]=p[n].position.clone();p.cabeza.rotation.order='YXZ';S.add(bicho)});
const golpe=(t,a,d)=>{const x=(t-a)/d;return x<0||x>1?0:Math.sin(Math.PI*x)*Math.sin(Math.PI*2.5*x)},campana=(t,a,b,c,d)=>ss(a,b,t)*(1-ss(c,d,t));
const env=a=>{a=(a/RAD)%360;if(a>180)a-=360;if(a<-180)a+=360;return a};
function actua(f){const t=f/FPS,p=bicho.userData.partes,o=camAt(f),re=Math.sin(t*2*Math.PI/2.3-.4);
 p.cuerpo.scale.set(1+.010*re,1+.007*re,1+.020*re);const hy=.0045*re;
 for(const n of['cabeza','brazo_i','brazo_d','bellota'])p[n].position.copy(P0[n]);p.cabeza.position.y+=hy;for(const n of['brazo_i','brazo_d']){p[n].position.y+=hy*.6;p[n].position.z+=.003*re}p.bellota.position.y+=hy*.5;p.bellota.position.z+=.003*re;
 p.brazo_i.rotation.x=.018*re;p.brazo_d.rotation.x=.018*re;
 p.cola.rotation.y=.13*Math.sin(t*2.3+.4);p.cola.rotation.z=.055*Math.sin(t*2.3-.5)+.02*Math.sin(t*4.1);p.cola.rotation.z+=.17*ss(2.9,4.2,t);p.cola.rotation.x=.03*Math.sin(t*1.9);
 // la cabeza: al principio mira a la cámara de reojo, vuelve al frente y la sigue cuando llega
 const a0=cl(env(o.az),-180,180),ini=1-ss(.55,1.5,t),w=ss(3.0,3.95,t);const azc=env(o.az);                 // azc baja de -63 a -180, salta a 180 y termina en 14
 const lejos=16*Math.sin(t*1.5+.5)*.35,yaw=mix(mix(lejos,cl(azc,-34,34)*(t<1.6?1:0),ini),cl(azc,0,40),w);
 const cab=new T.Vector3(0,.66*ESC,0),d=Math.hypot(o.p.x,o.p.z)-1.8,pit=-Math.atan2(o.p.y-cab.y,d);
 const lad=s5(3.85,4.55,t);p.cabeza.rotation.y=yaw*RAD;p.cabeza.rotation.x=mix(.05-.12*ini,pit*.9,w)+.012*re-.02*Math.sin(Math.PI*lad);p.cabeza.rotation.z=.02*Math.sin(t*1.7)*(1-lad)+.105*lad;
 p.oreja_i.rotation.z=.03*Math.sin(t*2.7)+.20*golpe(t,.55,.5)+.17*golpe(t,3.35,.45)-.07*lad;p.oreja_d.rotation.z=-.03*Math.sin(t*2.5+1)-.20*golpe(t,2.1,.5)-.18*golpe(t,4.3,.45)+.07*lad;
 p.oreja_i.rotation.y=.10*golpe(t,.55,.5);p.oreja_d.rotation.y=-.12*golpe(t,2.1,.5);
 p.cuerno_i.rotation.z=.010*Math.sin(t*9.1)+.008*Math.sin(t*14.3+1);p.cuerno_d.rotation.z=.010*Math.sin(t*8.6+2)+.008*Math.sin(t*13.1);p.cuerno_i.rotation.x=.012*Math.sin(t*7.3);p.cuerno_d.rotation.x=.012*Math.sin(t*7.9+1);
 const pa=1-campana(t,3.92,4.02,4.06,4.2);uCie.value=1-ss(0,.55,pa);for(const n of['ojo_i','ojo_d'])p[n].scale.y=mix(.11,1,pa);
 p.nariz.scale.setScalar(1+.05*golpe(t,4.25,.5));bicho.updateMatrixWorld(true)}

/* ---------- imagen final: muestras por cuadro (movimiento + suavizado), brillo, rayos y foco ---------- */
const HF=T.HalfFloatType,rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:HF,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});
const A0=rt(W,H,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});A0.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const AC=rt(W,H),w4=W>>2,h4=H>>2,Q=[rt(w4,h4),rt(w4,h4),rt(w4,h4),rt(w4,h4),rt(w4,h4),rt(w4,h4)];
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const pasada=(fs,u,o={})=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 uv_;\n'+fs,...o});
const U=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
const pAc=pasada('uniform sampler2D c,z;uniform float w,n,f,foco;void main(){vec3 k=min(texture2D(c,uv_).rgb,vec3(6.));float d=texture2D(z,uv_).x;float e=n*f/(f-d*(f-n));gl_FragColor=vec4(k,smoothstep(foco+3.,foco+22.,e))*w;}',U({c:null,z:null,w:1,n:.3,f:420,foco:10}),{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true});
const pBaja=pasada(`uniform sampler2D c;uniform vec2 px;uniform float modo;void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec4 k=texture2D(c,uv_+(vec2(float(i),float(j))-1.5)*px);if(modo<.5)s+=vec4(k.rgb*k.a,k.a);else if(modo<1.5){float l=max(k.r,max(k.g,k.b));s+=vec4(k.rgb*smoothstep(.82,1.5,l),1.);}else s+=vec4(k.rgb*smoothstep(.985,1.,k.a),1.);}gl_FragColor=s/16.;}`,U({c:null,px:new T.Vector2(1/W,1/H),modo:0}));
const pBl=pasada('uniform sampler2D c;uniform vec2 d;void main(){vec4 s=vec4(0.);float t=0.;for(int i=-8;i<=8;i++){float x=float(i)/8.,w=exp(-x*x*2.6);s+=texture2D(c,uv_+d*x)*w;t+=w;}gl_FragColor=s/t;}',U({c:null,d:new T.Vector2()}));
const pRay=pasada('uniform sampler2D c;uniform vec2 s;uniform float k;void main(){vec4 a=vec4(0.);vec2 d=(s-uv_)*.72/48.;vec2 p=uv_;float w=1.,t=0.;for(int i=0;i<48;i++){vec2 q=clamp(p,0.,1.);a+=texture2D(c,q)*w;t+=w;w*=.972;p+=d;}gl_FragColor=a/t*k;}',U({c:null,s:new T.Vector2(),k:1}));
const pFin=pasada(`uniform sampler2D c,b,g,r;uniform float dof,sol;uniform vec2 sp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 a=texture2D(c,uv_);vec4 bb=texture2D(b,uv_);vec3 k=mix(a.rgb,bb.rgb/max(bb.a,1e-3),smoothstep(.02,.25,a.a)*dof*step(1e-3,bb.a));
 k+=texture2D(g,uv_).rgb*.38;k+=texture2D(r,uv_).rgb*vec3(1.,.86,.58)*.30;
 vec2 v=uv_-.5;k*=1.-dot(v,v)*.42;
 float l=dot(k,vec3(.25,.65,.1));k=mix(vec3(l),k,1.10);k=mix(k*vec3(.95,1.0,1.03),k*vec3(1.02,1.0,.965),smoothstep(.05,.6,l));
 k=max(k*1.05,0.);vec3 o=.70+.30*(1.-exp(-(k-.70)/.30));k=mix(k,o,step(.70,k));
 k=mix(12.92*k,1.055*pow(k,vec3(1./2.4))-.055,step(.0031308,k));gl_FragColor=vec4(k+(h(gl_FragCoord.xy)-.5)/255.,1.);}`,U({c:null,b:null,g:null,r:null,dof:0,sol:0,sp:new T.Vector2()}));
const pasa=(m,dst)=>{qm.material=m;R.setRenderTarget(dst);R.render(qs,oc)};
const borr=(a,b,d,src)=>{pBl.uniforms.c.value=src.texture;pBl.uniforms.d.value.set(d/w4,0);pasa(pBl,a);pBl.uniforms.c.value=a.texture;pBl.uniforms.d.value.set(0,d/h4);pasa(pBl,b)};
const halt=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
function draw(f,ns){const t=f/FPS,u=f/(N-1);ns=ns||Math.max(1,Math.round(+(q.get('ns')||8)*(.6+.9*vel(u))));uT.value=t;uHaz.value=1;uCer.value=mix(3,12,ss(.45,.8,u));uBri.value=1-.72*vel(u);{const p=camAt(f).p;uLej.value=Math.hypot(p.x,p.z)+1}
 actua(f);vuela(t);R.shadowMap.needsUpdate=true;R.setClearColor(0,0);R.setRenderTarget(AC);R.clear();
 const foco=C.position.length();
 for(let i=0;i<ns;i++){ponCam(cl(f+((i+.5)/ns-.5)*.55,0,N-1));C.setViewOffset(W,H,halt(i+1,2)-.5,halt(i+1,3)-.5,W,H);C.updateProjectionMatrix();
  R.setRenderTarget(A0);R.clear();R.render(S,C);const k=pAc.uniforms;k.c.value=A0.texture;k.z.value=A0.depthTexture;k.w.value=1/ns;k.foco.value=Math.hypot(C.position.x,C.position.z)+2;pasa(pAc,AC)}
 ponCam(f);C.clearViewOffset();C.updateProjectionMatrix();const b=pBaja.uniforms;b.c.value=AC.texture;
 b.modo.value=0;pasa(pBaja,Q[0]);const dof=ss(.45,.95,u);borr(Q[1],Q[2],W*(.0016+.0035*dof)*1.0,Q[0]);
 b.modo.value=1;pasa(pBaja,Q[0]);borr(Q[1],Q[3],W*.009,Q[0]);
 const sp=SUN.clone().multiplyScalar(200).add(C.position).project(C),fr=C.getWorldDirection(new T.Vector3()).dot(SUN);
 b.modo.value=2;pasa(pBaja,Q[0]);pRay.uniforms.c.value=Q[0].texture;pRay.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5);pRay.uniforms.k.value=ss(.55,.92,fr);pasa(pRay,Q[4]);
 const k=pFin.uniforms;k.c.value=AC.texture;k.b.value=Q[2].texture;k.g.value=Q[3].texture;k.r.value=Q[4].texture;k.dof.value=.35+.65*dof;pasa(pFin,null);
 return{f,az:camAt(f).az/RAD}}
window.grab=(f,ns)=>{draw(f,ns);return cv.toDataURL('image/jpeg',.96)};
listo.then(()=>{window.LISTO=1}).catch(e=>{window.ERR=String(e)});
