# Fotos y video en capas con Replicate (plan, sin empezar)

Plan escrito el 24 de diciembre de 2026. Los modelos y precios cambian: verifícalos antes de usarlos. Ningún modelo de Replicate se ha ejecutado todavía.

## Reglas para usar Replicate

- **El token nunca va en la página.** Llama a Replicate desde un servidor o script y entrega a la página solo los archivos resultantes.
- **Descarga los resultados enseguida.** Los enlaces de salida son temporales.
- **Lee el esquema antes de llamar.** Los parámetros cambian; consulta `GET https://api.replicate.com/v1/models/{dueño}/{modelo}` y mira `latest_version.openapi_schema`.
- **Todo se procesa antes, no en vivo.** En el teléfono solo corren el seguimiento y el dibujo.
- Empieza siempre con una sola imagen, o con un clip de 3 a 5 segundos a 720p.

### Modelos revisados el 24 de diciembre de 2026

| Para qué | Modelo | Lo que se comprobó |
|---|---|---|
| Separar una foto en capas | `qwen/qwen-image-layered` | Existe en Replicate, licencia Apache 2.0. De 2 a 8 capas RGBA. **Primera opción.** |
| Recortar un objeto o rellenar el fondo | `google/nano-banana-3` | Entradas: `prompt`, `image_input`, `aspect_ratio`, `resolution`, `transparent_background`, `thinking_level`, `output_format` |
| Profundidad de una foto | `david20321/depth-anything-v3-metric-large` | Entrada `image`. Devuelve `depth_png` de 16 bits, `scale_m_per_unit` y `offset_m`. Metros = valor × escala + desplazamiento. Su ejemplo usa el dueño `wolfire`; verifica cuál responde |
| Máscara de algo que se mueve | `lucataco/sam3-video` | Entradas: `video`, `prompt` (texto), `mask_only`, `return_zip`. Con `mask_only: true` devuelve un video en blanco y negro |
| Máscara, alternativa | `meta/sam-2-video` | Se indica el objeto con puntos en lugar de texto |
| Borrar un objeto de un video | `jd7h/propainter` | Unos $0.029 por ejecución según su página. **Revisa la licencia** antes de un uso comercial |
| Profundidad de un video | `chenxwh/depth-any-video` | Entradas: `input_image_or_video`, `input_is_video`, `denoise_steps`. Pocas ejecuciones: pruébalo primero con un clip corto |

**Dos confusiones a evitar:**

- `ideogram-ai/layerize` en Replicate separa **solo texto**. El que separa objetos es Ideogram 4.6 Layerize; lo encontré en otros proveedores (fal, Krea, Runware), no en Replicate.
- Nano Banana 3 separa una foto en capas en la API de Google, pero **la página de Replicate no menciona esa función**. Ahí úsalo para recortar un objeto por llamada o para pedir el fondo sin objetos.

---

## Etapas

Cada etapa termina con una prueba del usuario. No avances hasta que la confirme.

### Etapa 0. Ventana con seguimiento de cara ✅

Hecha. El código está en `public/3s/index.html`.

### Etapa 1. Foto en capas, sin IA

**Objetivo:** ver una foto con profundidad usando PNG transparentes cargados a mano.

1. Agrega el botón "Cargar capas" con `<input type="file" multiple accept="image/*">`. Todas las imágenes deben tener el mismo tamaño de lienzo.
2. Muestra primero una **vista de comprobación**: miniaturas sobre fondo a cuadros, ordenadas de fondo a frente, con opción de reordenar.
3. Coloca cada capa en un plano a distancia `d` detrás de la pantalla. Para que de frente la foto se vea idéntica al original, agranda cada plano:

   ```
   escala = (Z0 + d) / Z0        // Z0 = distancia de reposo, 32 cm en teléfono
   ```

4. Usa `MeshBasicMaterial` con `transparent: true` y `depthWrite: false`, sin luces, y `renderOrder` de fondo a frente. Marca las texturas como `SRGBColorSpace`.
5. Agrega un control de profundidad por capa.

**El problema de los bordes.** Al mover la cabeza se ve más allá de la foto. El margen que necesita cada lado es:

```
margen = |x| * gain * d / Z0
```

Con `x = 8 cm`, `gain = 1` y `Z0 = 32 cm`, una capa a 3 cm necesita 0.75 cm por lado; una a 14 cm necesita 3.5 cm, la mitad del ancho de un teléfono. Por eso conviene **empezar con el fondo a 3 o 4 cm**, ampliar un poco la foto y limitar el movimiento. Extender el fondo con IA queda para la etapa 2.

**Prueba del usuario:** cargar 3 capas y mover la cabeza.
**Se aprueba si:** de frente se ve como la foto original, las capas cercanas se mueven más que las lejanas y no aparecen bordes vacíos.

### Etapa 2. Capas automáticas con Replicate

**Objetivo:** subir una foto normal y recibir las capas.

1. Script o servidor: foto → `qwen/qwen-image-layered` con 4 capas → descarga → página.
2. Comprueba que las capas apiladas reproduzcan la foto. Muestra las dos lado a lado.
3. Si el fondo tiene huecos o queda corto, pide a `google/nano-banana-3` el fondo sin objetos y extendido hacia los lados. Compara su alineación con la foto: puede desplazarla.
4. Ordena las capas por distancia. Puedes automatizarlo con el mapa de profundidad: usa la mediana de profundidad dentro de cada capa.

**Prueba del usuario:** una foto suya con algo cerca, algo a media distancia y un fondo lejano.
**Se aprueba si:** los objetos salen completos y detrás de ellos no hay huecos.

### Etapa 3. Volumen dentro de cada capa

**Objetivo:** que las capas no parezcan recortes de cartón.

1. Obtén el mapa de profundidad de la foto original.
2. Cambia cada plano por una malla de unas 128 × 128 divisiones y desplaza sus vértices según la profundidad.
3. Escala también `x` e `y` de cada vértice con `(Z0 + d) / Z0`, con la `d` de ese vértice. Si no, la foto se deforma vista de frente.
4. Suaviza la profundidad cerca de los bordes de la capa para evitar estiramientos.
5. Agrega un control "Volumen" de 0 a 100 %. Con 0 % debe quedar igual que la etapa 2.

**Prueba del usuario:** comparar 0 % y 100 % con la misma foto.
**Se aprueba si:** una cara o un objeto redondo se ve con volumen y sin bordes estirados.

### Etapa 4. Video con cámara fija

**Objetivo:** alguien se mueve dentro de la escena y el fondo queda detrás.

Hazla en cuatro pasos, cada uno con su prueba:

- **4.1 Video plano.** Pon el video en un plano al fondo con `VideoTexture`. Debe tener `muted`, `playsInline` y `loop`, y empezar con un toque.
- **4.2 Máscara.** Pasa el clip por `lucataco/sam3-video` con `prompt: "person"` y `mask_only: true`. Muestra el video y la máscara lado a lado.
- **4.3 Fondo limpio.** Prueba primero la **mediana temporal** de los cuadros: es gratis y basta si la persona se mueve lo suficiente. Si no, edita un solo cuadro con `google/nano-banana-3`. Usa `jd7h/propainter` solo si el fondo también cambia.
- **4.4 Composición.** Fondo limpio atrás y persona recortada adelante.

Para evitar problemas de compatibilidad con video transparente en Android, une **color arriba y máscara abajo en un solo MP4**. Así quedan siempre sincronizados:

```bash
ffmpeg -i color.mp4 -i mascara.mp4 -filter_complex \
 "[1:v][0:v]scale2ref[m][c];[c][m]vstack=inputs=2,format=yuv420p" \
 -c:v libx264 -crf 18 -movflags +faststart combinado.mp4
```

```glsl
// fragment shader: mitad superior = color, mitad inferior = máscara
vec3 color = texture2D(map, vec2(vUv.x, 0.5 + vUv.y * 0.5)).rgb;
float a    = texture2D(map, vec2(vUv.x, vUv.y * 0.5)).r;
gl_FragColor = vec4(color, smoothstep(0.1, 0.9, a));
```

**No proceses cuadro por cuadro con un modelo de imágenes.** El fondo inventado cambiaría en cada cuadro y parpadearía, y el costo se multiplica: 10 segundos a 24 fps son 240 imágenes.

**Cómo grabar:** teléfono en trípode, sin moverlo, enfoque y exposición bloqueados, 5 a 10 segundos.
**Se aprueba si:** la persona se separa del fondo al mover la cabeza, sin parpadeo ni halo notable.

### Etapa 5. Video con profundidad

**Objetivo:** volumen en todo el video.

1. Obtén un video de profundidad con un modelo **hecho para video**. Uno de fotos aplicado cuadro por cuadro parpadea.
2. Combínalo igual que en 4.4, ahora con tres franjas: color, máscara y profundidad.
3. Desplaza la malla en el *vertex shader* leyendo la franja de profundidad.
4. Vigila los fps. Si bajan de 30, reduce la malla o el video.

La compresión a 8 bits puede dejar escalones en la profundidad. Suavízala o limita el volumen.

**Se aprueba si:** la profundidad es estable y el teléfono mantiene un movimiento fluido.

### Etapa 6. Monitor grande

**Objetivo:** la misma experiencia en la PC. Puede adelantarse, porque no depende de las etapas 1 a 5.

1. Abre la página en Chrome con una webcam y pon el tamaño real del monitor en Ajustes.
2. Comprueba la distancia que muestra la página contra una cinta métrica. Si no coincide, agrega una calibración: el usuario se pone a 60 cm y se corrige `f`.
3. Solo si la distancia sigue inestable, evalúa una segunda webcam y triangulación.

**Se aprueba si:** la distancia tiene un error menor a unos 5 cm y la ilusión convence a 60 cm.

### Fuera de alcance por ahora

- Varias personas a la vez: la perspectiva solo es correcta para un par de ojos.
- Ver en vivo lo que hay detrás del monitor.
- Imagen distinta para cada ojo, que requiere gafas o un monitor 3D.
