# prueba-taller

Prueba de publicación en GitHub Pages para el taller de IA para emprendedores.

- Landing estática en React + Vite ("Panadería Demo"): sin servidor ni claves.
- `.github/workflows/deploy-pages.yml` compila y publica en cada cambio a `main`.
- Único paso a mano en GitHub: Settings › Pages › Source: **GitHub Actions**.
- `vite.config.ts` usa `base: './'` para que la página cargue dentro de la subcarpeta de GitHub Pages.

El número de WhatsApp de `src/App.tsx` es de ejemplo: cámbialo por el del negocio.
