# Video: la criatura gigante del bosque

`gigante-del-bosque.mp4`: 5 segundos, 1920x1080, 24 cuadros por segundo, sin audio. La cámara rodea a la criatura 283 grados, de cuerpo entero a un primer plano de la cara.

- `escena.js`: bosque, luz, cámara y actuación. `draw(cuadro)` dibuja siempre lo mismo para el mismo cuadro.
- `render.py`: guarda los cuadros como JPG.

```bash
python video/render.py 640 360 1 salida/prueba 0 30 60 90 119      # vistazo rápido
python video/render.py 1920 1080 4 salida/final 0-119              # final; el tercer número suaviza el movimiento
ffmpeg -framerate 24 -i salida/final/%03d.jpg -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart salida/video.mp4
```

**Por mejorar:** en el primer plano se cortan las puntas de las orejas y los cuernos. El brillo cuadrado de la nariz ya está corregido en `esculpir.py`: saldrá bien si se vuelve a dibujar el video; el `.mp4` guardado es anterior.

**Como guía para un modelo de video:** este video ya define cámara y movimiento. Se puede dar a un modelo que acepte video de referencia, junto con `referencias/criaturas.jpg`.
