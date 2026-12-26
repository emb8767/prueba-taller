"""Lo que comparten las pruebas del tablero (public/3s/roll): abrirlo con sus variables a la vista, y un jugador simulado que lo recorre."""
from comun import *
async def abre(g, PORT):
    js = leer('3s/roll/juego.js'); a = 'let antes=0,'; assert js.count(a) == 1
    js = js.replace(a, 'window.dbg=()=>({J,S,C,R,T,dolly,hands,pie,tabla,letrero,incl,meta,head,B,bellotas,flores,MAPA,MEDIO,L,NIVEL,RB,setos,nido,salida,celda,centro,empieza,coloca,paso,n,opt,mus,ac,sale,entera,quien,rueda,bola,paso});' + a)
    await g.route('**/roll/juego.js', lambda r: r.fulfill(content_type='text/javascript', body=js)); await g.goto(f'http://localhost:{PORT}/3s/roll/'); await g.wait_for_function("window.dbg&&!!dbg().quien", timeout=20000)
# Juega sin esperar al reloj: busca el camino por casillas y se inclina hacia la siguiente, con el retraso y la torpeza de una persona.
BOT = """([nivel,rondas,retraso,torpe])=>{const D=dbg(),{J,L,MEDIO,MAPA,n}=D,N=MAPA.length,ce=v=>Math.floor((v+MEDIO)/L),pasa=(i,j)=>MAPA[j]?.[i]&&!' #'.includes(MAPA[j][i]),sal=[];
 const fin=[ce(D.nido.x),ce(D.nido.z)],dist=Array.from({length:N},()=>Array(N).fill(1e9));dist[fin[1]][fin[0]]=0;const Q=[fin];while(Q.length){const[i,j]=Q.shift();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(pasa(i+a,j+b)&&dist[j+b][i+a]>dist[j][i]+1){dist[j+b][i+a]=dist[j][i]+1;Q.push([i+a,j+b])}}
 const m=Math.sin(D.NIVEL[nivel].max*Math.PI/180);let sx=0,sz=0;for(let r=0;r<rondas;r++){D.empieza(nivel);J.st='juega';const cola=[];let t=0,caidas=0,ix=0,iz=0;sx=sz=0;
  while(t<180&&J.st!=='gana'){const p=J.p,v=J.v,i=ce(p.x),j=ce(p.z);let b=[i,j];if(pasa(i,j))for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(pasa(i+a,j+c)&&dist[j+c][i+a]<dist[b[1]][b[0]])b=[i+a,j+c];const q=D.centro(b[0],b[1]);
   sx+=(Math.random()-.5)*.02-sx*.02;sz+=(Math.random()-.5)*.02-sz*.02;let x=(q.x-p.x)*2.6-v.x*1.15+sx*torpe,z=(q.z-p.z)*2.6-v.z*1.15+sz*torpe;const k=Math.min(1,m/(Math.hypot(x,z)||1));cola.push([x*k,z*k]);const u=cola.length>retraso*120?cola.shift():[0,0];ix+=(u[0]-ix)*.1;iz+=(u[1]-iz)*.1;n.set(ix,Math.sqrt(1-ix*ix-iz*iz),iz);
   D.paso(1/120);t+=1/120;if(J.st==='cae'){caidas++;t+=1.6;D.coloca(J.desde);J.st='juega';ix=iz=0;cola.length=0}}
  sal.push([J.st==='gana',+t.toFixed(1),caidas,J.juntas])}D.empieza(1);const g=sal.filter(s=>s[0]);return{gana:g.length/rondas,seg:g.map(s=>s[1]).sort((a,b)=>a-b)[g.length>>1],caidas:sal.reduce((a,s)=>a+s[2],0)/rondas}}"""
