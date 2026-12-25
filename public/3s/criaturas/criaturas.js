/* Criaturas: carga las mallas de fuente/esculpir.py y las arma por partes, cada una con su pivote para poder animarla.
   Uso: const c=await Criaturas.cargar(url); const v=c.crear('verde'); escena.add(v); v.userData.partes.cola.rotation.y=.3 */
const Criaturas=(()=>{const T=THREE;
const COL={BLANCO:'#ffffff',VERDE:'#6fb796',VOSC:'#3f7b75',CREMA:'#fbe9c8',MARCA:'#a9dc94',BOCA:'#7a5a49',PATA:'#a1946a',PATAO:'#5d5341',OREJA:'#cdb48c',CUERNO:'#b3a578',CUERNOO:'#857a52',HOJA:'#a4d465',HOJAO:'#5f9a4a',
 OJO:'#17323e',OJOB:'#4f8d8b',NUEZ:'#cf8a3d',NUEZC:'#edb163',CAPU:'#8a4b34',CAPUO:'#5f2f26',ROSA:'#fbb9ad',ROSAC:'#fde3cd',ROSAO:'#f3a096',PANZA:'#fbeacb',MEJ:'#f79a98',BORDER:'#662a3e',BOCAR:'#a83b4c',LENG:'#f58a85',TALLO:'#6fa348',OJOR:'#56202f',OJORB:'#a2505c'};
const v3=h=>{const c=new T.Color(h);return`vec3(${[c.r,c.g,c.b].map(x=>x.toFixed(4))})`};
const AYUDA=Object.entries(COL).map(([k,h])=>`#define C_${k} ${v3(h)}`).join('\n')+`
float aa(float d){return clamp(.5-d/max(fwidth(d),1e-6),0.,1.);}
float oval(vec2 d,vec2 r){return(length(d/r)-1.)*min(r.x,r.y);}
float trazo(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec2 rota(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
`;
let escala;const tonos=()=>{if(escala)return escala;const d=new Uint8Array([120,120,150,205,255,255,255,255]);escala=new T.DataTexture(d,8,1,T.RedFormat);escala.minFilter=escala.magFilter=T.LinearFilter;escala.needsUpdate=true;return escala};
function piel(glsl,cara){const m=new T.MeshToonMaterial({color:'#ffffff',gradientMap:tonos()});m.customProgramCacheKey=()=>glsl;
 m.onBeforeCompile=s=>{s.uniforms.uFeliz=cara.feliz;s.uniforms.uBoca=cara.boca;s.uniforms.uCierra=cara.cierra;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMod;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMod=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMod;uniform float uFeliz,uBoca,uCierra;\n'+AYUDA+'vec3 pinta(vec3 p){'+glsl+'}').replace('#include <color_fragment>','diffuseColor.rgb*=pinta(vMod);')};return m}
function borde(color,g){const m=new T.MeshBasicMaterial({color,side:T.BackSide});m.customProgramCacheKey=()=>'borde'+g;
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normalize(normal)*${g.toFixed(5)};`)};return m}
const PADRE={oreja_i:'cabeza',oreja_d:'cabeza',cuerno_i:'cabeza',cuerno_d:'cabeza',ojo_i:'cabeza',ojo_d:'cabeza',nariz:'cabeza',capucha:'bellota'};
async function cargar(base){const at=f=>new URL(f,base).href,[meta,buf]=await Promise.all([fetch(at('criaturas.json')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),fetch(at('criaturas.bin')).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})]);
 function crear(nombre,grosor=.0095){const M=meta[nombre],raiz=new T.Group(),partes={},piv={},cara={feliz:{value:0},boca:{value:0},cierra:{value:0}};   // cara: ojos cerrados de contento (0 o 1) y boca abierta (0 a 1, solo la verde); cierra: 1 cierra la boca de la rosada, que normalmente está abierta
  for(const p of M.partes){const g=new T.BufferGeometry(),i16=new Int16Array(buf,p.v,p.nv*6),i8=new Int8Array(buf,p.v,p.nv*12),pos=new Float32Array(p.nv*3),nor=new Int8Array(p.nv*3);
   for(let i=0;i<p.nv;i++)for(let k=0;k<3;k++){pos[i*3+k]=i16[i*6+k]/20000;nor[i*3+k]=i8[i*12+8+k]}
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3,true));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,p.i,p.ni),1));
   const G=new T.Group(),m=new T.Mesh(g,piel(p.pintura,cara)),L=[m];if(p.grosor)L.push(new T.Mesh(g,borde(p.borde||M.borde,grosor*p.grosor)));G.name=p.nombre;m.castShadow=m.receiveShadow=true;
   for(const o of L){o.position.set(-p.pivote[0],-p.pivote[1],-p.pivote[2]);G.add(o)}partes[p.nombre]=G;piv[p.nombre]=p.pivote}
  for(const[n,G]of Object.entries(partes)){const P=nombre==='verde'&&PADRE[n],q=P?piv[P]:[0,0,0];G.position.set(...piv[n].map((v,i)=>v-q[i]));(P?partes[P]:raiz).add(G)}
  raiz.userData={nombre,partes,piv,cara};return raiz}
 return{crear,meta}}
return{cargar}})();
