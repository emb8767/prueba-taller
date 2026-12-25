# Proyecto 3s: ventana 3D, juego de cubos y criaturas

Notas para Claude Code. Estado al 25 de diciembre de 2026.

- **Público:** https://emb8767.github.io/prueba-taller/3s/ (juego) y https://emb8767.github.io/prueba-taller/3s/criaturas/ (criaturas).
- **Código publicado:** `public/3s/`. Vite lo copia tal cual, sin compilar.
- **Herramientas:** `3s-dev/` (pruebas, referencias, notas). No se publica en la página, pero el repositorio es público.
- El resto del repositorio es la landing del taller. **No la toques** al trabajar en 3s.

## Cómo trabajar con el usuario

- Habla español. Prueba en un teléfono Android con Chrome y en un Meta Quest 3S. Escribe mensajes cortos.
- Avanza **una etapa a la vez** y espera su resultado antes de la siguiente. En cosas grandes, primero el plan.
- **Haz tú las simulaciones y pruebas** antes de entregar (`3s-dev/pruebas/todo.py`). Pidió esto de forma expresa.
- Explica qué probar en cada aparato, en palabras sencillas, y di con claridad qué no pudiste comprobar.
- Un `git push` a `main` publica en vivo en cerca de un minuto. Sube solo lo que ya pasó las pruebas.
- Antes de gastar en Replicate: qué modelo, cuántas ejecuciones y costo aproximado.

## Estado

| Parte | Estado |
|---|---|
| Ventana con seguimiento de cara (celular) | Confirmado por el usuario |
| Agarrar y lanzar cubos, celular y Quest | Confirmado por el usuario en los dos |
| Ronda de 60 s con puntos, récord, sonido y Salir en VR | Confirmado por el usuario en el Quest |
| Criaturas, etapa 1: quietas, rodearlas en VR y celular | Publicado. Parecido aprobado por el usuario |
| Criaturas, etapa 2: movimientos con sonido | Publicada y confirmada por el usuario |
| Criaturas, etapa 3: saludo al tocarlas y mirada | Hecha y probada en el simulador. **Falta que el usuario la vea** en el celular y el Quest |
| Video de 5 s de la criatura gigante en el bosque | Hecho y aprobado por el usuario; no pide rehacerlo. Código en `3s-dev/video/` |
| Dos jugadores, celular contra Quest | Anotado. **No empezar hasta que lo pida** |
| Fotos y video en capas con Replicate | Plan en `fotos-y-video-en-capas.md`, sin empezar |

## Lo que sigue

### Criaturas, etapa 2: movimientos con sonido
Referencias en `referencias/criaturas.jpg` (diseño elegido) y `criaturas.mp4` (movimientos). El diseño bueno es **el de la imagen**, no el del video: cuernos con hojas y brote sin flor.

- Siempre: respirar, parpadear, mover cola y orejas.
- Verde: se inclina y sonríe, alza la bellota, salta. Sonido `verde.mp3`.
- Rosada: brinca de un pie a otro, mueve los brazos, da una vuelta completa. Sonido `rosada.mp3`.
- Final: salto con estrellitas de colores. Sonido `fanfarria.mp3`.
- Los cuatro cortes están en `referencias/audio/`; salen del audio del video del usuario. No tiene voz. Cópialos a `public/3s/criaturas/` al usarlos, con opción de silencio.
- En VR el sonido debe salir desde la criatura (`PannerNode`).
- Respeta `prefers-reduced-motion`.
- Con el celular acostado, la tarjeta de inicio va a la derecha y la criatura a la izquierda.

### Criaturas, etapa 3: reacciones
Al tocarlas (celular) o apuntarles y apretar (Quest, o pellizco con la mano): `saludo.mp3` y luego su movimiento. Que sigan al jugador con la mirada.

### Dos jugadores (solo cuando lo pida)
Opción elegida: competencia. El Quest muestra un código, el celular lo escribe, la ronda empieza a la vez, cada uno en su cuarto, y se ven los puntos del otro en vivo. Idea técnica: PeerJS con su servidor gratuito para encontrarse y datos directos entre aparatos. Falla en algunas redes sin TURN. Hay que equilibrar la dificultad entre dedo y brazo.

### Escenas 3D como guía para modelos de video
Idea que trajo el usuario: renderizar una escena sencilla de Three.js como guía de cámara y movimiento, y dársela a un modelo de video junto con una imagen de referencia. Las criaturas y su cuarto ya sirven de guía. Sirve para hacer videos, no para el juego en vivo.

## Cómo está hecho

### Juego (`public/3s/index.html`)
Un solo archivo con todo. Three.js 0.160 (`three.min.js`), física `cannon-es.js`, caras con MediaPipe (`fl/`).

- **Ventana:** proyección fuera de eje. La cámara virtual se pone en el ojo y nunca gira; cambia el tronco de visión. En pantalla se mide en cm; en VR, en metros (`VR=true`, `W=4.2`, `H=2.8`).
- **Física:** siempre usa cubos de 13 cm. `K` convierte de física a escena.
- **Dedo:** la velocidad del lanzamiento sale de los eventos del dedo, no de los cuadros.
- **Ronda:** `game.st` pasa por `idle`, `count`, `run`, `last`, `end`. En `last` todavía cuentan los cubos lanzados a tiempo.

### Criaturas (`public/3s/criaturas/`)
- `fuente/esculpir.py` modela cada parte con campos de distancia y escribe `criaturas.bin` y `criaturas.json`. Tarda unos segundos:
  `python public/3s/criaturas/fuente/esculpir.py public/3s/criaturas`
- `criaturas.js` las carga y las arma. Los colores se pintan en el sombreador (bloques GLSL dentro de `esculpir.py`), por eso los bordes quedan nítidos de cerca.
- Cada parte tiene su pivote y se puede animar: `criatura.userData.partes.cola.rotation.y = .3`.
  Verde: `cuerpo, brazo_i, brazo_d, cola, cabeza (oreja_*, cuerno_*, ojo_*, nariz), bellota (capucha)`. Rosada: `cuerpo, brazo_*, pata_*, colita, brote, ojo_*`.
- `actuar.js` tiene los movimientos: `Actuar.pose(criatura, T, u, calma)` depende solo de los relojes, así que cualquier instante se puede dibujar y revisar. La actuación empieza al entrar, al cambiar y con «Actuar».
- `buscar()` calcula hacia dónde está quien mira y `pose` gira la cabeza de la verde o el cuerpo de la rosada. No busca si está detrás, si la tienen agarrada o si gira sola.
- La cara cambia con `userData.cara`: `feliz` (ojos cerrados de contento) y `boca` (solo la verde). Se pinta en `esculpir.py`.
- Sonido: `actuar()` programa los cortes; en VR pasan por `pan` (`PannerNode`). «Silenciar» se guarda en `localStorage.ventana.snd`, igual que en el juego.
- En pantalla, la ventana gira alrededor de la criatura (`orb`), y se ocultan las paredes que quedan del lado de la cámara. En VR el jugador se mueve con `dolly`.
- En VR se gira a la criatura con la mano (`giro`, `tomar`, `soltar`, `girar`): apuntarle, mantener gatillo, agarre o pellizco, y mover la mano. Confirmado por el usuario en el Quest. Si dura menos de 0.35 s y casi no se mueve, la saluda (`saluda()`); en el celular, igual con un toque.

## Errores ya resueltos (no los repitas)

- **`@mediapipe/face_mesh` en GPU** daba `NaN` en el teléfono del usuario. Se usa `tasks-vision` con `delegate: 'CPU'`. Valida cada medida con `Number.isFinite`.
- **Cubos dormidos** en cannon-es no notan que les quitaron el apoyo: al agarrar uno se despiertan todos (`wake()`), y siguen despiertos mientras se mueve (`stir()`). Sin `stir`, si lo dejabas quieto medio segundo antes de sacarlo, el de arriba se quedaba flotando en su sitio. Que ruede y acabe encima del de al lado es normal.
- **Puntos dobles** al rebotar en el arco: cada cubo cuenta una vez por lanzamiento (`c.done`).
- **Manos sin control** en el Quest también reportan un `gamepad` con botones: distínguelas con `inputSource.hand` (`bare(h)`).
- **La cámara** exige HTTPS o `localhost`.
- El botón de VR **no aparece en celulares** a propósito.

## Probar

Preparar una vez (Python 3.10 o más, Node 20 o más y Google Chrome):

```bash
cd 3s-dev
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
npm install
python pruebas/preparar.py
```

Correr:

```bash
python pruebas/todo.py             # todo
python pruebas/todo.py juego       # o: criaturas
python pruebas/cel_criaturas.py 360 640
```

- La primera línea dice qué gráfica usa Chrome. Si dice SwiftShader, no está usando la GPU.
- En Linux, `comun.py` y `video/render.py` abren Chrome con `--use-angle=vulkan`. Sin eso, en una sesión sin pantalla (`DISPLAY` vacío) Chrome cae a SwiftShader aunque haya gráfica. Comprobado con una AMD Radeon 780M.
- Sin gráfica: `SIN_GPU=1`. Chrome en otra ruta: `CHROME=/ruta/a/chrome`.
- Las capturas quedan en `3s-dev/salida/`. **Míralas**; hay fallos que solo se ven.
- Las pruebas se escribieron en una máquina sin gráfica, a 5-10 cuadros por segundo. En una rápida, si alguna falla, revisa primero si es la prueba y no la página.
- Los gestos de las pruebas (deslizar, lanzar) se miden por **tiempo**, nunca por número de cuadros: contando cuadros, en una PC rápida el gesto queda tan corto que el cubo no llega y la prueba falla sin que la página tenga nada malo.
- El Quest se simula con IWER. No comprueba vibración, fluidez real ni comodidad: eso solo lo dice el usuario.

### Ver la versión local en el Quest o el celular, sin publicar

1. En la PC: `python 3s-dev/servir.py` (puerto 8000).
2. Quest en modo desarrollador, conectado por USB, con `adb` instalado: `adb reverse tcp:8000 tcp:8000`.
3. En el navegador del Quest: `http://localhost:8000/3s/`.

Con el celular Android es igual, con la depuración USB activada.

## Reglas

- No recrear personajes protegidos (King Kong, Pokémon y otros). Las criaturas del usuario sí.
- Ninguna clave en el repositorio ni en las páginas. El token de Replicate va en `.env` local o en secretos de GitHub.
- La página es pública: nada de fotos de personas ni datos privados.
