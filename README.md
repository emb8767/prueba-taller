# prueba-taller

Materiales del taller de IA para emprendedores (Puerto Rico y EE. UU.) y prueba de publicación en GitHub Pages.

- `index.html`, `src/`: landing de prueba "Panadería Demo" (React + Vite), publicada en https://emb8767.github.io/prueba-taller/.
- `public/sitio/`: sitio del embudo (clase gratis, Taller 1 y Taller 2). Vite lo copia tal cual, así que queda en https://emb8767.github.io/prueba-taller/sitio/.
- `docs/`: documentos del taller, guía del ecosistema, informe sobre labs de IA (sin publicar), lienzo de diseño, el handoff ([`docs/handoff.md`](docs/handoff.md)) y el resumen para retomar el trabajo ([`docs/resumen-sesion.md`](docs/resumen-sesion.md)).

Publicación: `.github/workflows/deploy-pages.yml` compila y publica en cada cambio a `main`. En GitHub: Settings › Pages › Source: **GitHub Actions**. `vite.config.ts` usa `base: './'` para que la página cargue dentro de la subcarpeta de GitHub Pages.

Fechas, precios, números de WhatsApp y emails son de ejemplo.
