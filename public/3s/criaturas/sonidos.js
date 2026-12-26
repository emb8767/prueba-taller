/* Todos los efectos de las cuatro tablas, en un solo lugar: uno distinto para cada acción, graves y suaves (ninguna nota pasa de La4, 440 Hz).
   Cada voz: [frecuencia inicial, final, duración, espera, volumen, timbre]. Timbres: sine, triangle, y «soplo», que es aire filtrado a esa frecuencia.
   Uso: Sonidos.toca(contexto, salida, 'encaja', n). La prueba quest_sonidos.py comprueba que no haya dos parecidos. */
const Sonidos=(()=>{const T='triangle',S='sine',A='soplo';
const LISTA={
 // con la mano
 toma:()=>[[230,320,.09,0,.13,T]],                                                        // tomar algo: pellizco hacia arriba
 lanza:()=>[[240,560,.3,0,.42,A],[200,110,.26,.04,.05,S]],                                 // lanzar: aire
 // bosque: bellotas
 rebota:()=>[[170,85,.16,0,.3,S],[180,120,.05,0,.2,A]],                                   // choca con la criatura o el suelo
 avisa:()=>[[150,200,.16,0,.3,T],[165,225,.2,.2,.3,T]],                                   // la boca se va a abrir
 come:n=>{const e=[262,294,330][(n-1)%3];return[[210,95,.1,0,.42,T],[190,95,.1,.2,.42,T],[170,95,.1,.4,.42,T],[e,e,.3,.5,.22,T],[e*4/3,e*4/3,.4,.62,.18,T]]},   // tres mordidas y nota alegre
 no:()=>[[190,150,.14,0,.32,T],[160,115,.2,.17,.32,T]],                                   // boca cerrada: «no, no»
 mano:()=>[[120,240,.34,0,.26,S],[240,225,.16,.34,.18,S]],                                // la verde levanta la mano
 atrapa:()=>[[300,500,.05,0,.4,A],[120,80,.12,0,.5,S],[175,175,.16,.16,.3,T],[220,220,.26,.34,.3,T]],   // la atrapa: palmada
 oro:()=>[262,330,392].map((f,i)=>[f,f,.34,i*.11,.16,T]),                                 // sale la dorada
 comeoro:()=>[392,330,392,440].map((f,i)=>[f,f,i===3?.7:.16,.5+i*.13,.18,S]),             // se come la dorada
 nivel:()=>[[147,147,.5,.45,.2,S],...[196,247,294].map((f,i)=>[f,f,.3,.45+i*.14,.2,T])],  // sube de nivel
 // reino: castillo
 aviso2:()=>[196,233,277].map((f,i)=>[f,f*1.06,.16,i*.17,.17,T]),                         // la rosada se agacha: va a saltar
 salta:()=>[[105,290,.36,0,.2,S],[100,275,.36,.02,.08,T]],                                // salta: resorte
 piso:()=>[[95,42,.4,0,.5,S],[140,70,.3,0,.5,A]],                                         // cae al suelo: ¡pum!
 cae:()=>[[125,62,.13,0,.24,S],[95,60,.09,.13,.10,S]],                                    // una pieza toca el suelo: toc, toc
 encaja:()=>[[420,300,.03,0,.25,A],[262,262,.2,.02,.17,T],[330,330,.24,.1,.17,T]],        // la pieza encaja: clic y dos notas
 cansa:()=>[[250,120,.8,0,.16,T],[230,170,.7,.05,.10,A]],                                 // la rosada se cansa: suspiro
 // reino: la ladrona y las golosinas
 risa:()=>[165,196,165,196].map((f,i)=>[f,f*1.12,.1,i*.12,.18,T]),                        // la verde va a robar: risita
 roba:()=>[[330,165,.13,0,.18,S],[165,330,.13,.14,.18,S]],                                // se la lleva: ¡zas!
 nam:()=>[[420,260,.05,0,.32,A],[210,170,.05,.02,.07,T],[380,230,.05,.12,.26,A]],            // come a mordiditas: crac, crac
 hipo:()=>[[130,250,.14,0,.2,T],[90,70,.08,.16,.2,S]],                                    // hipo
 dulce:()=>[196,247,294,247].map((f,i)=>[f,f,.2,i*.1,.16,T]),                             // recibe la golosina
 nueva:()=>[[392,392,.6,0,.16,S],[196,196,.7,0,.12,S],[392,392,.6,.3,.13,S]],             // pieza nueva en la bandeja: campanita
 repone:()=>[[294,294,.05,0,.12,S],[294,294,.05,.09,.12,S]],                              // vuelve una golosina a la mesita
 // tablero que se inclina (roll/)
 tope:()=>[[196,150,.06,0,.2,T],[120,90,.05,.03,.12,S]],                                  // choca con un seto
 junta:()=>[[294,294,.09,0,.15,S],[440,440,.3,.09,.12,S]],                                // junta una bellota
 uy:()=>[[330,98,.6,0,.2,S]],                                                             // se cae del tablero: silbido hacia abajo
 flor:()=>[[220,220,.1,0,.13,T],[277,277,.1,.1,.13,T],[330,330,.35,.2,.13,S]],            // llega a una flor: desde ahí sigues si te caes
 // partida
 cuenta:()=>[[247,247,.3,0,.16,S],[330,330,.16,0,.05,S]],                                 // 3, 2, 1
 empieza:()=>[[262,262,.1,0,.15,T],[392,392,.42,.1,.16,T]],                               // ¡ya!
 apura:()=>[[196,196,.07,0,.18,S],[196,196,.07,.13,.18,S]],                               // últimos 5 segundos: latido
 gana:()=>[[98,98,.9,0,.2,S],...[196,262,330,392].map((f,i)=>[f,f,i===3?.8:.3,i*.15,.17,T])],
 pierde:()=>[262,220,196].map((f,i)=>[f,f*.98,.34,i*.2,.15,T]),
 // letreros
 boton:()=>[[392,392,.04,0,.12,S],[196,196,.06,.05,.12,S]],seguro:()=>[[196,196,.1,0,.16,T],[262,294,.16,.12,.16,T]]};
const ruido=new WeakMap(),diario=[];
function soplo(ac){let b=ruido.get(ac);if(!b){b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=b.getChannelData(0);let s=11;for(let i=0;i<d.length;i++){s=Math.imul(s,1103515245)+12345|0;d[i]=(s>>16&32767)/16384-1}ruido.set(ac,b)}return b}
function toca(ac,salida,nombre,n=1,vol=1){const voces=LISTA[nombre];if(!voces)throw Error('sonido sin definir: '+nombre);diario.push(nombre);if(diario.length>60)diario.shift();
 for(const[f,f2,d,w,v,tipo]of voces(n)){const t=ac.currentTime+w,g=ac.createGain();let o;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*vol,t+Math.min(.015,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(tipo===A){o=ac.createBufferSource();o.buffer=soplo(ac);o.loop=true;const q=ac.createBiquadFilter();q.type='lowpass';q.Q.value=2;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(q).connect(g)}
  else{o=ac.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(g)}
  g.connect(salida);o.start(t);o.stop(t+d+.03)}}
return{LISTA,toca,diario}})();
