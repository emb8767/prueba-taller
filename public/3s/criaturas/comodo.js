/* Contra el mareo, en el Quest: la imagen no se desliza sola. Con las palancas se avanza y se gira por pasos,
   y el parpadeo suave tapa cada paso. Apretar la palanca derecha (clic) cambia a movimiento continuo y de regreso; se recuerda.
   Lo usan el cuarto, el bosque (criaturas/index.html) y el castillo (reino/juego.js). */
(()=>{const ANGULO=Math.PI/6,PAUSA=.42;   // 30 grados; la pausa deja menos de tres parpadeos por segundo
window.Comodo={PARPADEO:.8,crear(opt,cambio){let espera=0;const C={
 libre:()=>opt.libre===true,
 tick(dt){espera=Math.max(0,espera-dt)},
 clic(h,g){const c=!!g.buttons?.[3]?.pressed;if(c&&!h.clic){opt.libre=!C.libre();h.listo=false;cambio(h)}h.clic=c},
 // cuántos metros avanzar en este cuadro, con la palanca en x,z
 avanza(x,z,dt,vel,paso){const L=Math.min(1,Math.hypot(x,z));if(C.libre())return L*vel*dt;if(L<.35||espera>0)return 0;espera=PAUSA;return paso},
 // cuántos radianes girar: un paso por empujón, y hay que soltar la palanca para el siguiente
 gira(h,x,dt,vel){if(C.libre())return x*vel*dt;const a=Math.abs(x);if(a<.25)h.listo=true;else if(a>.5&&h.listo){h.listo=false;return Math.sign(x)*ANGULO}return 0},
 // lo que llevas en la mano da el paso contigo: si no, saldría disparado al soltarlo
 lleva(dolly,m,mueve,puntos){dolly.updateMatrixWorld(true);m.copy(dolly.matrixWorld).invert();mueve();dolly.updateMatrixWorld(true);m.premultiply(dolly.matrixWorld);for(const p of puntos)p.applyMatrix4(m)}};return C}}})();
