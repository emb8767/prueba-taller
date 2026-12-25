# Video: la criatura gigante del bosque

`gigante-del-bosque.mp4`: 5 segundos, 1920x1080, 24 cuadros por segundo, sin audio. La cámara rodea a la criatura 283 grados, de cuerpo entero a un primer plano de la cara.

- `escena.js`: bosque, luz, cámara y actuación. `draw(cuadro)` dibuja siempre lo mismo para el mismo cuadro.
- `render.py`: guarda los cuadros como JPG.

```bash
python video/render.py 640 360 1 salida/prueba 0 30 60 90 119      # vistazo rápido
python video/render.py 1920 1080 4 salida/final 0-119              # final; el tercer número suaviza el movimiento
ffmpeg -framerate 24 -i salida/final/%03d.jpg -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset slow -crf 20 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart salida/video.mp4
```

**Corregido el 25 de diciembre de 2026:** la cámara se queda un poco más lejos al final y apunta más alto, así que la cabeza, las orejas y los cuernos caben en los 120 cuadros. El brillo de la nariz es un óvalo.

**Como guía para un modelo de video:** este video ya define cámara y movimiento. Se puede dar a un modelo que acepte video de referencia, junto con `referencias/criaturas.jpg`.
