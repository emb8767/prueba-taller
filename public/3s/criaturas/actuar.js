/* Movimientos de las criaturas. Actuar.pose(criatura, T, u, calma, s, mira) la coloca según dos relojes, sin guardar nada:
   T: segundos de vida, para respirar, parpadear y mover cola y orejas. u: segundos desde que empezó su actuación, o null.
   s: segundos desde que empezó a saludar, o null. mira: {yaw, pit, k}, hacia dónde está quien la mira, en radianes, y cuánto le hace caso.
   calma: con «reducir movimiento» solo parpadea, sonríe y alza la bellota o los brazos; no salta, gira ni se mece. */
const Actuar=(()=>{const T3=THREE,{sin,PI,max,abs,exp}=Math;
const TIEMPOS={verde:{fin:5,fanfarria:2.05,salto:2.2},rosada:{fin:5.6,fanfarria:2.85,salto:3}};    // segundos; el salto suelta las estrellitas
const ir=(a,b,x)=>{const k=Math.min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)},dura=(a,b,c,d,x)=>ir(a,b,x)*(1-ir(c,d,x));
const brinco=(u,a,d,h)=>{const k=(u-a)/d;return k>0&&k<1?4*h*k*(1-k):0},golpe=(u,c,w)=>exp(-(((u-c)/w)**2));
const V=(...a)=>new T3.Vector3(...a),v=V(),w=V(),q=new T3.Quaternion(),Q0=new T3.Quaternion();
const MANO=V(-.07,-.123,.175),haciaD=new T3.Quaternion().setFromUnitVectors(MANO.clone().normalize(),V(.60,.74,.30).normalize()),
 MANOI=V(.07,-.123,.175),haciaI=new T3.Quaternion().setFromUnitVectors(MANOI.clone().normalize(),V(-.62,-.62,.48).normalize());
const haciaH=new T3.Quaternion().setFromUnitVectors(MANOI.clone().normalize(),V(-.88,.30,.42).normalize()),HOLA=1.35,qh=new T3.Quaternion(),qz=new T3.Quaternion(),Z=V(0,0,1);
const parpadeo=T=>{for(const c of[3.9,9.1]){const k=T%c;if(k<.16)return 1-.84*sin(k/.16*PI)}return 1};
function base(c){const d=c.userData;if(!d.base){d.base={};for(const[n,p]of Object.entries(d.partes))d.base[n]=p.position.clone()}return d.base}

function pose(c,T,u,calma,s=null,mira=null){const{nombre,partes:p,cara}=c.userData,b=base(c),fin=TIEMPOS[nombre].fin,on=u!=null&&u>=0&&u<fin;if(!on)u=-9;const hola=s==null?0:dura(0,.2,1.08,HOLA,s);if(s==null)s=-9;
 const mk=mira?mira.k:0,my=mira?mira.yaw*mk:0,mp=mira?mira.pit*mk:0;
 const m=calma?0:1,r=m*sin(T*1.9),sy=1+.013*r,sx=1-.006*r;let y=0,sq=0,rz=0,ry=0,x=0;
 // respirar: el cuerpo se ensancha y lo que cuelga de él lo acompaña
 p.cuerpo.scale.set(sx,sy,sx);for(const n in p)if(p[n].parent===c)p[n].position.set(b[n].x*sx,b[n].y*sy,b[n].z*sx);
 const feliz=on&&dura(.12,.22,fin-.45,fin-.35,u)>.5||hola>.5;cara.feliz.value=feliz?1:0;const ojo=feliz?1:parpadeo(T);p.ojo_i.scale.y=p.ojo_d.scale.y=ojo;for(const n of['ojo_i','ojo_d']){p[n].position.x=b[n].x+.010*my;p[n].position.y=b[n].y+.012*mp}   // los ojos se adelantan un poco a la cabeza
 if(nombre==='verde'){
  const alza=dura(.55,1,fin-.65,fin-.05,u),incl=m*dura(0,.35,.65,1,u),fiesta=m*dura(2.95,3.2,4.1,4.5,u);
  y=m*(brinco(s,.12,.36,.07)+brinco(u,1.05,.5,.10)+brinco(u,2.2,.72,.27));sq=m*(-.06*golpe(u,1,.08)-.06*golpe(u,1.6,.08)-.12*golpe(u,2.1,.1)+.05*golpe(u,2.45,.16)-.11*golpe(u,3,.09));
  const mece=fiesta*sin((u-3)*7);rz=-.07*incl+.05*mece;y+=abs(sin(rz))*.11;cara.boca.value=max(hola,dura(.3,.5,fin-.6,fin-.4,u));
  p.cabeza.rotation.set(.12*incl+m*.015*sin(T*1.1)-.55*mp,m*.07*sin(T*.5)+.75*my,-.16*incl+m*.03*sin(T*.7)-.07*mece+.13*hola);
  const aire=m*(golpe(u,1.3,.15)+1.6*golpe(u,2.6,.22));
  p.cola.rotation.set(0,m*.13*sin(T*1.5)+.14*mece,m*.05*sin(T*1.5+.8)-.16*aire);
  for(const[n,s,f]of[['oreja_i',-1,0],['oreja_d',1,2.3]]){const k=(T+f*2.1)%5.3,t=k<.45?sin(k/.45*PI*3)*(1-k/.45):0;p[n].rotation.z=s*(m*(.04*sin(T*1.3+f)+.16*t-.22*aire)-.10*incl)}
  p.brazo_d.quaternion.slerpQuaternions(Q0,haciaD,alza);p.brazo_i.quaternion.slerpQuaternions(Q0,haciaI,alza);p.brazo_i.scale.setScalar(1+.2*hola);if(hola)p.brazo_i.quaternion.slerp(qh.copy(haciaH).premultiply(qz.setFromAxisAngle(Z,m*.28*sin(s*15))),hola);
  p.brazo_d.scale.setScalar(1+.14*alza);if(alza)p.brazo_d.rotateZ(.10*mece);
  // la bellota va pegada a la mano derecha
  w.copy(b.bellota).sub(b.brazo_d).sub(MANO).lerp(v.set(.03,.055,.03),alza);v.copy(MANO).multiplyScalar(p.brazo_d.scale.x).applyQuaternion(p.brazo_d.quaternion).add(p.brazo_d.position).add(w);
  p.bellota.position.copy(v);p.bellota.rotation.z=-.22*alza;
 }else{
  const baile=m*dura(0,.12,1.6,1.7,u),paso=baile*sin(u/.84*2*PI),vuelta=m*ir(1.72,2.5,u),fiesta=m*dura(3.7,3.9,4.7,5.1,u),mece=fiesta*sin((u-3.7)*7),arriba=dura(.05,.35,fin-.6,fin-.1,u);
  cara.boca.value=on?1:0;y=baile*abs(sin(u/.84*2*PI))*.085+m*(brinco(s,.12,.36,.07)+brinco(u,1.74,.74,.10)+brinco(u,3,.72,.27));sq=m*(-.05*golpe(u,1.68,.07)-.05*golpe(u,2.55,.07)-.13*golpe(u,2.9,.1)+.05*golpe(u,3.25,.16)-.12*golpe(u,3.8,.09));
  rz=.13*paso+.09*mece+.07*hola;y+=abs(sin(rz))*.15;x=-.03*paso;ry=2*PI*vuelta+.75*my;
  const aire=m*golpe(u,3.35,.24),pie=paso+mece*.6;
  for(const[n,s]of[['pata_i',-1],['pata_d',1]]){const k=max(0,s*pie);p[n].rotation.x=-.75*k-.35*aire;p[n].position.y+=.035*k;p[n].position.z+=.05*k}
  for(const[n,z]of[['brazo_i',-1],['brazo_d',1]])p[n].rotation.z=z*(.32*arriba+(z>0?hola*(.2+m*.3*sin(s*15)):0)+m*(arriba*.22*sin(u*11+z)+.06*sin(T*1.9+.5)));
  p.brote.rotation.set(m*.05*sin(T*1.2)+.2*aire,0,m*.08*sin(T*1.6)-.9*rz+(baile+fiesta)*.12*sin(u*9));p.colita.rotation.y=m*(.12*sin(T*2.2)+.3*(baile+fiesta)*sin(u*14));
 }
 c.position.set(x,y,0);c.rotation.set(nombre==='rosada'?-.22*mp:0,ry,rz);c.scale.set(1-sq*.5,1+sq,1-sq*.5)}

/* estrellitas de colores del salto final: salen del piso hacia arriba y afuera, y se encogen */
function estrellas(){const N=30,s=new T3.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.022:.05;s[i?'lineTo':'moveTo'](r*Math.cos(a),r*sin(a))}
 const M=new T3.InstancedMesh(new T3.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false}).translate(0,0,-.006),new T3.MeshBasicMaterial({color:'#ffffff'}),N),o=new T3.Object3D(),L=[];M.frustumCulled=false;M.visible=false;
 for(let i=0;i<N;i++){const f=(i*.618034)%1,a=i/N*2*PI+f*.2;L.push({a,f,sube:2.1+1.5*f,afuera:.42+.38*((i*.37)%1)});M.setColorAt(i,new T3.Color(['#ffd23f','#ff6f91','#3fd0c9','#fff6e6','#8ee06a','#ff9a3c'][i%6]))}
 M.pon=t=>{M.visible=t!=null&&t>=0&&t<1.7;if(!M.visible)return;L.forEach((e,i)=>{const r=.5+e.afuera*t;o.position.set(r*Math.cos(e.a),.03+max(0,e.sube*t-1.9*t*t),r*sin(e.a));o.rotation.set(0,e.a+PI/2+t*2,t*(3+3*e.f));o.scale.setScalar(max(.001,ir(0,.12,t)*(1-ir(.9+.5*e.f,1.2+.5*e.f,t))));o.updateMatrix();M.setMatrixAt(i,o.matrix)});M.instanceMatrix.needsUpdate=true};return M}
/* foto de la pose actual, para pasar suave de un movimiento a otro si la tocan a la mitad */
const todo=c=>[c,...Object.values(c.userData.partes)],foto=c=>todo(c).map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
const mezcla=(c,f,k)=>todo(c).forEach((o,i)=>{o.position.lerp(f[i][0],1-k);o.quaternion.slerp(f[i][1],1-k);o.scale.lerp(f[i][2],1-k)});
return{MANOI,haciaH,pose,estrellas,foto,mezcla,ir,TIEMPOS,HOLA}})();
