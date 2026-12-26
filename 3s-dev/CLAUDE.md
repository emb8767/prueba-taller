# Proyecto 3s: ventana 3D, juego de cubos y criaturas

Notas para Claude Code. Estado al 26 de diciembre de 2026.

- **Público:** https://emb8767.github.io/prueba-taller/3s/ (juego) y https://emb8767.github.io/prueba-taller/3s/criaturas/ (criaturas).
- **Código publicado:** `public/3s/`. Vite lo copia tal cual, sin compilar.
- **Herramientas:** `3s-dev/` (pruebas, referencias, notas). No se publica en la página, pero el repositorio es público.
- El resto del repositorio es la landing del taller. **No la toques** al trabajar en 3s.

## Retomar aquí

El usuario **aprobó todas las demos** (cubos, criaturas con saludo y mirada, bosque, sonidos graves) y pidió seguir con el juego «Dale de comer a la gigante».

**Dos tablas de 15 puntos** (plan aprobado): tabla 1 con la rosada; tabla 2 con la verde, igual pero además atrapa la bellota con la mano (se pierde esa bellota y la racha; **no quita puntos**: el usuario probó quitarlos y era muy agresivo). Niveles por puntos: 1 (0 a 4) abre y cierra la boca; 2 (5 a 9) se mueve; 3 (10 a 14) se voltea y hay que rodearla. En el bosque no hay «Cambiar» ni «Actuar»; en la página del cuarto sí queda «Cambiar».

**Última versión (26 de diciembre de 2026):** inicio con banners y cuatro mini games: Playroom, Acorn Forest, Ice Cream Castle y Roll to the Nest (`/3s/roll/`, el tablero que se inclina). **El usuario quiere en el inicio todos los mini games que se estén probando**, no solo los aprobados: cada juego nuevo entra con su banner. Las 45 pruebas pasan en el simulador antes de publicar.

**Falta que el usuario pruebe en el Quest. Al volver, pregúntale:**
- **Tablero (`/3s/roll/`):** ¿divierte?, ¿es cómodo inclinarlo?, ¿gusta su canción?
- **Pasos contra el mareo** en cuarto, bosque y castillo: ¿se siente bien?, ¿los pasos son muy largos o cortos?, ¿molesta el parpadeo? Que lo pruebe solo cuando ya no esté mareado, y poco rato.
- **Inicio:** ¿los banners se ven bien?, ¿molesta que Home saque de VR?
- **Castillo:** ¿Hard ya se puede ganar?, ¿se nota el robo de la verde? **Bosque:** ¿se nota la dorada? **Sonidos y música:** ¿alguno molesta?

**Orden aprobado para seguir** (una etapa a la vez, después de sus respuestas):
1. ~~Rivales y bellotas en la pista en primera persona~~: descartado, la pista marea. Propuesta sin aprobar: una carrera que corre alrededor del jugador, que se queda en el centro y ayuda con las manos.
2. Inicio dentro del visor, para cambiar de juego sin salir de VR.
3. Práctica en el Playroom: agarrar, lanzar y girar.
4. Más adelante: dos jugadores (solo cuando lo pida) y app del Quest con su ícono.

**Por dentro, cuatro tablas** (el jugador ve dos juegos con Easy y Hard; ver «Inicio y mini games»): 1 y 2 en el bosque (bellotas); 3 y 4 en el reino de helado. En la 3 la rosada tumba el castillo y el jugador lo repara; en la 4, además, la verde roba piezas y se distrae con golosinas.. El jugador es una tercera criatura de **patitas lilas en las cuatro tablas** (pedido del usuario, para que sea homogéneo). Pregúntale: ¿divierte?, ¿es fácil o difícil?, ¿las patitas se sienten bien?, ¿se nota el robo de la verde?
**Después, con su visto bueno:** más castillos, niveles dentro del reino y música propia.

**Solo si lo pide:** en el bosque, comida con truco, gran final y periódico; brincos, engaños y ronda de 60 s.

**Antes de publicar:** todas las pruebas en BIEN y su visto bueno. `todo.py` tarda más de 10 minutos; repartidas en 4 grupos a la vez, bastante menos. No corras a la vez dos veces la misma prueba: comparten nombres de captura.

## Cómo trabajar con el usuario

- Habla español. Prueba en un teléfono Android con Chrome y en un Meta Quest 3S. Escribe mensajes cortos.
- **Los juegos son para el Quest.** El celular es solo para que él vea rápido el prototipo sin ponerse el visor (lo dijo el 25 de diciembre de 2026). Diseña y ajusta para el Quest.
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
| Girar a la criatura con la mano en VR | Publicado y confirmado por el usuario en el Quest y el celular |
| Criaturas, etapa 3: saludo al tocarlas y mirada | Publicada y confirmada por el usuario |
| Brillo ovalado en la nariz de la verde | Publicado. Mismo aspecto en celular y Quest simulado |
| Video de 5 s de la criatura gigante en el bosque | Hecho. Corregido el 25 de diciembre: cuernos y orejas completos, nariz ovalada. Código en `3s-dev/video/` |
| Bosque de la criatura gigante (`/3s/criaturas/?bosque`), celular y Quest | Publicado y confirmado por el usuario |
| **Juego «Dale de comer a la gigante»**, dentro del bosque | Publicado. El usuario probó la versión anterior y pidió estos cambios; **falta que pruebe las canastas fijas, el giro fluido y la dorada** |
| **Tablas 3 y 4, reino de helado** (`/3s/criaturas/?reino` entra directo) y patitas en las cuatro tablas | Hechas y probadas en el simulador. **Falta que el usuario las pruebe en el Quest** |
| Inicio con banners, Easy y Hard, botón Home | Publicado. **Falta que lo pruebe en el Quest** |
| Roll to the Nest, tablero que se inclina (`/3s/roll/`) | Publicado, con banner en el inicio. **Falta que lo pruebe en el Quest** |
| Nutshell Run, pista en primera persona (`/3s/race/`) | **Descartada:** el usuario la probó en el Quest y se mareó todo el tiempo. Fuera del inicio; el código sigue en su carpeta |
| Dos jugadores, celular contra Quest | Anotado. **No empezar hasta que lo pida** |
| Fotos y video en capas con Replicate | Plan en `fotos-y-video-en-capas.md`, sin empezar. Solo si lo pide |

## Lo que sigue

### Si el bosque o el juego van lentos en el Quest
Quita en este orden: contornos de arbustos y hongos (`linea`), pasto (`P.length<1700`), haces de luz y sombras de los árboles.

### Juego «Dale de comer a la gigante»
En el claro del bosque, lanzarle bellotas a la boca a la criatura gigante. Botones «Stage 1» y «Stage 2» en pantalla y en los letreros de VR; la 2 se abre al pasar la 1.

1. **Hecho:** lanzar, comer, niveles 1 a 3, música, dos tablas, canastas fijas, dorada y controles del Quest (ver «Retomar aquí»).
2. **Después, si lo pide:** brincos, engaños y ronda de 60 s con récord.

### Otras ideas con código (sin empezar)
Un video de la criatura rosada con su propio escenario, y un video más largo con las dos y sonido.

### Dos jugadores (solo cuando lo pida)
Opción elegida: competencia. El Quest muestra un código, el celular lo escribe, la ronda empieza a la vez, cada uno en su cuarto, y se ven los puntos del otro en vivo. Idea técnica: PeerJS con su servidor gratuito para encontrarse y datos directos entre aparatos. Falla en algunas redes sin TURN. Hay que equilibrar la dificultad entre dedo y brazo.

### Sin IA de imagen ni de video
Todo se hace con código: modelos, escenas, cámara, animación y videos. El usuario preguntó si hacían falta modelos de imagen o video y se le confirmó que no; no propongas Replicate para esto salvo que lo pida. El video del bosque salió directo de Three.js, sin ninguna IA de video. La referencia que dio el usuario, una escena gris de prueba, sirvió solo como idea (figura en un claro, árboles, niebla, respiración); no se copió código.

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
- Referencias: `referencias/criaturas.jpg` (diseño elegido) y `criaturas.mp4` (movimientos). El diseño bueno es **el de la imagen**: cuernos con hojas y brote sin flor. Los sonidos salen del audio de ese video.
- `criaturas.js` las carga y las arma. Los colores se pintan en el sombreador (bloques GLSL dentro de `esculpir.py`), por eso los bordes quedan nítidos de cerca.
- Cada parte tiene su pivote y se puede animar: `criatura.userData.partes.cola.rotation.y = .3`.
  Verde: `cuerpo, brazo_i, brazo_d, cola, cabeza (oreja_*, cuerno_*, ojo_*, nariz), bellota (capucha)`. Rosada: `cuerpo, brazo_*, pata_*, colita, brote, ojo_*`.
- `actuar.js` tiene los movimientos: `Actuar.pose(criatura, T, u, calma)` depende solo de los relojes, así que cualquier instante se puede dibujar y revisar. La actuación empieza al entrar, al cambiar y con «Actuar».
- `buscar()` calcula hacia dónde está quien mira y `pose` gira la cabeza de la verde o el cuerpo de la rosada. No busca si está detrás, si la tienen agarrada o si gira sola.
- La cara cambia con `userData.cara`: `feliz` (ojos cerrados de contento) y `boca` (solo la verde). Se pinta en `esculpir.py`.
- Sonido: `actuar()` programa los cortes; en VR pasan por `pan` (`PannerNode`). «Silenciar» se guarda en `localStorage.ventana.snd`, igual que en el juego.
- En pantalla, la ventana gira alrededor de la criatura (`orb`), y se ocultan las paredes que quedan del lado de la cámara. En VR el jugador se mueve con `dolly`.
- En VR se gira a la criatura con la mano (`giro`, `tomar`, `soltar`, `girar`): apuntarle, mantener gatillo, agarre o pellizco, y mover la mano. Confirmado por el usuario en el Quest. Si dura menos de 0.35 s y casi no se mueve, la saluda (`saluda()`); en el celular, igual con un toque.

### Bosque (`criaturas/bosque.js`, misma página con `?bosque`)
- Es otro lugar de la página de criaturas, no una página aparte: comparte controles, saludo, mirada, sonido y pruebas. `K` (9) agranda a la criatura a unos 10 m y `LENTO` (.72) baja la velocidad de sus movimientos y el tono de su voz.
- Es el bosque del video aligerado: sin brillo, rayos ni desenfoque en pantalla, con menos plantas y la niebla calculada por vértice. Unos 370 000 triángulos por vista en el celular y menos de 750 000 entre los dos ojos en el Quest simulado. Celular y Quest dibujan lo mismo.
- Entre `CLARO` (5 m) y `BORDE` (18.8 m) solo hay arbolitos bajos, para rodearla sin que nada la tape. `libre()` detiene al jugador y `alt()` da la altura del suelo.
- En pantalla usa su propia cámara (`enBosque`), baja y dentro del claro; no la ventana del cuarto.
- En VR la sombra se rehace un cuadro sí y otro no.

- **Nada de `fract(sin(...))` en los shaders:** cada gráfica lo redondea distinto. En el celular del usuario salía una línea vertical en el cielo que esta PC no mostraba. El azar de las nubes y del suelo va en una tabla (`tz`).

- **Todos los textos de `/3s/` van en inglés** (pedido del usuario): tarjetas, botones, mensajes, letreros en VR. Cuidado con los apóstrofos: van entre comillas simples y rompen la página. Tabla = Stage, nivel = Level. Con el usuario se habla en español.
- **El bosque va primero** en las tarjetas de entrada (`/3s/` y `/3s/criaturas/`): primer botón y único amarillo. Pedido del usuario.

### Bellotas (`criaturas/bellotas.js`)
- Modo dentro del bosque; `jugar(1|2)` empieza una tabla y `jugar(0)` termina.
- Física propia y mínima, sin `cannon-es`: vuelo, suelo y rebote en dos esferas (cuerpo y cabeza). La velocidad sale de los últimos 70 ms de la mano o del dedo, como en los cubos.
- **Dificultad: tabla `NIVEL`**, arriba del archivo: tiempos de boca, ayuda, tamaño de la boca y cuánto mueve la cabeza.
- **Boca:** cerrada, aviso (se saborea, .75 s) y abierta. Solo come si la boca *dibujada* está abierta (`J.abierta`); si no, rebota y dice que no con la cabeza.
- **Ayuda al tiro** (`lanza`): si estás frente a la boca y el tiro va casi bien, se corrige hacia donde estaba la boca al lanzar. En el celular se compara el dedo con el lugar de la boca en la pantalla.
- **Nivel 3** (`J.gira`): mira hacia otra de las tres canastas; cambia de rumbo al comer o a los 14 s.
- **Tres canastas y tres letreros fijos** (`bosque.sitios`, `CAMINO`=9 m, cada 120°), unidos por un camino libre. El puntero solo alcanza letreros a menos de 6 m, para no tocar «Exit» a través de la criatura. En las pruebas, apunta al letrero más cercano: por detrás no tienen botones. No se mueven nunca: el usuario rechazó la canasta que reaparecía y el panel que lo seguía. **No hay viaje apuntando a una canasta** (lo rechazó).
- **Dorada** (`J.oro`, `tickOro`): vale 2, dura 10 s en la canasta y 10 s en la mano. En el celular se toma poniéndose frente a esa canasta.
- **Formas:** tabla `FORMA`, con la boca y las esferas de rebote de cada una. La rosada no tiene cuello: se mueve entera. Su boca se cierra con `cara.cierra` (0 fuera del juego, su sonrisa de siempre).
- **Mano de la verde:** sube con el aviso de la boca (`J.arriba`, probabilidad `NIVEL.mano`) y solo atrapa si está arriba al llegar la bellota. La boca queda abierta más tiempo para poder esperar a que la baje. `J.suerte` se cambia en las pruebas.
- **Ganar:** `juego.gana` hace la fiesta y a los 9 s deja el bosque libre para escoger otra vez.
- **Controles del Quest, contra el mareo (`criaturas/comodo.js`; cuarto, bosque y castillo):** de entrada la imagen nunca se desliza sola. La palanca izquierda avanza por pasos (`BRINCO`: 1.1 m en el bosque, 0.5 m en los otros) con un parpadeo suave, menos de tres por segundo; la derecha gira 30 grados por empujón. **Un clic en la palanca derecha** cambia a fluido (`PASO` 2.8 m/s, `GIRO` 1.75 rad/s, bordes oscuros) y de regreso; se guarda en `opt.libre`. Es lo que recomienda Meta: lo cómodo de entrada y lo continuo opcional. Antes el usuario había rechazado los giros a saltos y los letreros de girar; el 26 de diciembre, tras marearse en la pista, pidió «las mejores prácticas para no marear». Por eso no hay letrero, solo el clic y una línea en la tarjeta. Pregúntale si así le gusta.
- **Regla para cualquier juego nuevo:** la vista solo cambia cuando la persona mueve la cabeza o el cuerpo, o por pasos tapados que ella pide.
- **Música:** una canción por tabla (`CANCION` en `criaturas/index.html`): `musica.mp3` (`fuente/musica.py`) y `musica2..4.mp3` (`fuente/musicas.py`). Ninguna nota pasa de 440 Hz y `techo` apaga los agudos de las nuevas hasta parecerse a la primera, que es la aprobada. Solo suena durante el juego (`tocar(n)`). Si cambias tempo o compases, cambia también `CANCION`.
- **Efectos:** todos en `criaturas/sonidos.js`, uno distinto por acción, para las cuatro tablas. `quest_sonidos.py` comprueba que ninguno sea agudo ni se parezca a otro, y que no haya acciones sin sonido.
- **Apagar:** «Music» y «Sound» son dos botones separados, siempre a la vista en letreros y celular (lo pidió el usuario). Se guardan en `localStorage.ventana` como `mus` y `snd`.
- Quest: se toma una bellota apretando a menos de `ALCANCE` (2.6 m) de una canasta; lejos, la más cercana da un brinquito. Al empezar te pone junto a la canasta más cercana. Mientras se juega no se gira ni se saluda con la mano.
- Celular: la bellota espera abajo y se desliza hacia arriba; arrastrar en otra parte rodea a la criatura, que se voltea sola hacia ti.

### Inicio y mini games
- **El usuario no quiere tablas secuenciales:** son cuatro mini games y cada quien escoge. `/3s/criaturas/` es el inicio con un banner por juego: **Playroom** (`?playroom`, el cuarto, para practicar los controles), **Acorn Forest** (`?bosque`), **Ice Cream Castle** (`?reino`) y **Roll to the Nest** (`/3s/roll/`), que tiene página aparte. Sin nada en la dirección, el script de la página se corta al principio (`break pagina`).
- **Easy y Hard, sin candados.** Por dentro siguen siendo `jugar(1..4)`: 1 y 2 en el bosque, 3 y 4 en el castillo (`NOMBRE`). Ganar no lleva a otro juego.
- **Banners:** los hace `banners.py` desde los propios juegos. Van en una fila en el Quest y de dos en dos en el celular. Vuelve a correrlo si cambian las criaturas o los mundos.
- **Etapas aprobadas:** 1, este inicio y el botón Home, que sale de VR y vuelve a la página (hecha). 2, el inicio dentro del visor, para cambiar de juego sin salir de VR. 3, práctica en el Playroom: bellotas, canasta y metas cortas (*grab, throw, turn*).

### Tablero de la rosada (`public/3s/roll/`)
- El mundo y el jugador no se mueven: solo se inclina el tablero, de unos 67 cm, a la altura de quien juega.
- `MAPA` es el tablero (S salida, N nido, b bellota, c flor, # seto, espacio hueco) y `NIVEL` la dificultad: Easy con baranda, Hard sin ella y más inclinado. Sin vidas: si se cae, vuelve a la última flor.
- **Control:** tomar el tablero con una o dos manos (gatillo, agarre o pellizco) e inclinarlo; la palanca izquierda también sirve. Con la mano en el tablero no se apunta al letrero, para no apretar botones sin querer.
- `comun_roll.py` tiene un jugador simulado: gana siempre, en unos 15 s en Easy y 30 s en Hard. Es más hábil que una persona. Canción propia: `musica6.mp3` (`python musicas.py 6`).

### Pista en primera persona (`public/3s/race/`), descartada
- **Marea demasiado en el Quest, todo el tiempo, aun con todas las medidas de abajo.** El usuario: «No es el formato de juego para vr». No proponer juegos que lleven al jugador en un vehículo ni seguir puliendo esta pista.
- El usuario pidió un juego de canicas «POV parecido a Mario Kart». Personajes, pista y objetos son nuestros. Primera prueba: una pista de unos 250 m, sin rivales. Easy tarda unos 46 s y Hard unos 33 s.
- `carro` recorre la pista y lleva dentro la cáscara, el manubrio, el letrero y al jugador (`dolly`). La posición es `s` (metros recorridos), `d` (a la derecha del centro) y `f` (desvío del rumbo). El bosque es el mismo, `ESC` = 3 veces más grande; se quita lo sembrado sobre la pista.
- **Contra el mareo, no lo quites:** la cáscara queda quieta alrededor del jugador, el horizonte no se inclina, curvas de radio mayor de 8 m, bordes oscuros al girar (`borde`) y nunca un giro de golpe, tampoco al rozar la orilla.
- **Control:** tomar el manubrio con gatillo, agarre o pellizco. Gira como bici (una mano adelante) o como volante (una mano abajo). Jalarlo con las dos manos frena. La palanca izquierda también guía. En Easy avanza sola, el camino te lleva y el gatillo solo agarra; en Hard el derecho acelera y el izquierdo frena. Menu, o A, B, X, Y, hace pausa.
- `comun_race.py` tiene un conductor simulado. Canción propia: `musica5.mp3` (`python musicas.py 5`).

### Reino de helado (`public/3s/reino/`)
- Vive en la página del bosque: `ReinoJuego.crear(host)` (`juego.js`) recibe de `criaturas/index.html` el dibujante, el sonido y los botones, y tiene su propia escena, cámara y manos. `jugar(1..4)` empieza una tabla; `alReino` y `vuelve` cambian de mundo y pasan los controles de un `dolly` al otro. `?reino` entra directo al castillo; `/3s/reino/` solo redirige allí.
- `Reino.pata(lado)` es la patita del jugador; el bosque usa la misma.
- `reino.js` arma el mundo, el castillo y las piezas. `lote()` une lo quieto en una malla por material: no agregues mallas sueltas.
- **Piezas** (`piezas`, `huecos`): 14. `st` pasa por `puesta`, `cae`, `suelo`, `mano`, `vuela`. `base` dice qué pieza la sostiene: solo se cae lo de arriba y se pone lo de abajo primero. Física propia, sin `cannon-es`.
- **Dificultad: `RITMO`, `RONDA` y `CANSA`** en `juego.js`. En los últimos segundos (`CANSA`, por tabla) ella se cansa y no salta más. Si ya faltan 3 piezas, salta pero no tumba. **El usuario no podía ganar la tabla 4**: se había medido con un jugador de 4 a 6 s por pieza, demasiado rápido. Mide con 8 a 10 s por pieza: ahora gana casi siempre a 8 s, y a 10 s un 60 % en la 3 y más del 90 % en la 4.
- **La rosada** (`rosa.fase`): `anda`, `avisa`, `salta`, `rie`, `cansada`, `fiesta`. Nunca salta cerca de ti (`lejosDeTi`). El temblor va en las piezas, nunca en la cámara.
- **La verde** (tabla 4, `verde.fase`): `espera`, `va`, `lleva`, `come`, `hipo`, `huele`, `golosina`, `vuelve`, `fiesta`. **Dificultad: `LADRONA`.** Si nadie la detiene se come la pieza, le da hipo y sale una nueva en la bandeja de menta (`hornea`, `st` `nueva`), donde ella no roba; lo pidió el usuario. No roba lo que está a menos de 60 cm del jugador. `ruta()` busca el camino en una cuadrícula; rodear a tientas se atascaba entre el jugador y el castillo.
- **Golosinas** (`golos`): tres en la mesita; al soltarla apuntándole o lanzársela, la atrapa y ella misma pone la pieza en su hueco (`repara`); en el suelo, la atrae.
- **Quest:** gatillo, agarre o pellizco toman la pieza, de cerca o señalando. Al soltar encaja si está cerca del hueco o si lo apuntas (`elige`). Mismas palancas que el bosque; el castillo y el borde detienen a la palanca.
- **Letreros:** a mitad de un juego, los botones que lo cortan piden dos toques («Sure?», `firme`), en los dos mundos; el usuario acabó en el bosque sin querer. En el reino, una pieza o la verde delante del letrero tiene prioridad (`delante`). `quest_menus.py` aprieta cada botón y comprueba a dónde lleva.
- **Celular:** solo vista rápida. Sin letrero (tapaba la cámara) y las piezas caen al centro.
- `3s-dev/reino/` es la escena de la imagen de concepto, no el juego.

### Tono de los sonidos
El usuario pidió quitar los sonidos agudos porque molestan. Los de las criaturas se bajaron de tono sin cambiar su duración (`rubberband` de ffmpeg: verde y saludo .66, rosada .58, fanfarria .72, y menos brillo sobre 2200 Hz); los originales siguen en `referencias/audio/`. En el juego, `beep()` baja a .6 los tonos de más de 300 Hz. Los sonidos nuevos, también graves y suaves.

## Errores ya resueltos (no los repitas)

- **`@mediapipe/face_mesh` en GPU** daba `NaN` en el teléfono del usuario. Se usa `tasks-vision` con `delegate: 'CPU'`. Valida cada medida con `Number.isFinite`.
- **Cubos dormidos** en cannon-es no notan que les quitaron el apoyo: al agarrar uno se despiertan todos (`wake()`), y siguen despiertos mientras se mueve (`stir()`). Sin `stir`, si lo dejabas quieto medio segundo antes de sacarlo, el de arriba se quedaba flotando en su sitio. Que ruede y acabe encima del de al lado es normal.
- **Puntos dobles** al rebotar en el arco: cada cubo cuenta una vez por lanzamiento (`c.done`).
- **Manos sin control** en el Quest también reportan un `gamepad` con botones: distínguelas con `inputSource.hand` (`bare(h)`).
- **Brillo cuadrado en la nariz:** se pinta en `esculpir.py`. Al regenerar solo por pintura, comprueba que `criaturas.bin` no cambie.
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
python pruebas/todo.py juego       # o: criaturas, bosque, bellotas
python pruebas/cel_criaturas.py 360 640
```

- La primera línea dice qué gráfica usa Chrome. Si dice SwiftShader, no está usando la GPU.
- En Linux, `comun.py` y `video/render.py` abren Chrome con `--use-angle=vulkan`. Sin eso, en una sesión sin pantalla (`DISPLAY` vacío) Chrome cae a SwiftShader aunque haya gráfica. Comprobado con una AMD Radeon 780M.
- Sin gráfica: `SIN_GPU=1`. Chrome en otra ruta: `CHROME=/ruta/a/chrome`.
- Las capturas quedan en `3s-dev/salida/`. **Míralas**; hay fallos que solo se ven.
- Las pruebas se escribieron en una máquina sin gráfica, a 5-10 cuadros por segundo. En una rápida, si alguna falla, revisa primero si es la prueba y no la página.
- Los gestos de las pruebas (deslizar, lanzar) se miden por **tiempo**, nunca por número de cuadros: contando cuadros, en una PC rápida el gesto queda tan corto que el cubo no llega y la prueba falla sin que la página tenga nada malo.
- `quest_criaturas.py` tarda unos 2 minutos: dale un límite de 200 s o más.
- Última corrida completa: 45 de 45 (26 de diciembre).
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
