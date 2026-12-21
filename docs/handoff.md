# Handoff: taller de IA para emprendedores

Exportado de Claude Docs el 21 de diciembre de 2026. Versión editable: https://claude.ai/artifact/26dK6evShNiaDPPj1bH6yT

Todo el trabajo de la sesión está en la rama `claude/cierre-sesion-taller` del repo público `emb8767/prueba-taller`, todavía sin fusionar a `main`. El siguiente paso es fusionarla para publicar el sitio y, después, fijar fechas y precios reales.

## Primeros pasos al retomar

1. **Publica el sitio.** Abre [el pull request de la rama](https://github.com/emb8767/prueba-taller/pull/new/claude/cierre-sesion-taller), créalo y fusiónalo a `main`. GitHub Actions publica solo: el sitio queda en emb8767.github.io/prueba-taller/sitio/ y la Panadería Demo sigue en emb8767.github.io/prueba-taller/.
2. **Abre una sesión nueva de Claude Code con el repo** `emb8767/prueba-taller`, en la nube o en tu computadora (app de escritorio de Claude o Claude Code en la terminal).
3. **Pídele que lea `docs/resumen-sesion.md`**, que tiene el contexto completo, y este documento.
4. **Elige la primera tarea pendiente** de la lista de abajo.

## Dónde está todo

**Repo `emb8767/prueba-taller` (público)**, rama `claude/cierre-sesion-taller`:

| Ruta | Qué es |
| --- | --- |
| `public/sitio/` | Sitio del embudo: `index.html` (clase gratis), `taller-1.html`, `taller-2.html` y `site.css` |
| `docs/resumen-sesion.md` | Resumen completo para retomar |
| `docs/embudo-y-entrenamientos.md` | Modelo de negocio, temarios, precios y calendario |
| `docs/taller-ia-documento.md` | Documento original del taller |
| `docs/ecosistema.md` | Guía neutral del ecosistema para el Taller 2 |
| `docs/informe-laboratorios-ia.html` | Informe sobre labs de IA; fuera de `public/` para no publicarlo hasta verificar sus fuentes |
| `docs/lienzo/` | Las cuatro direcciones visuales del lienzo |
| `src/`, `.github/workflows/` | Prueba de GitHub Pages (Panadería Demo), ya publicada |

Otras ramas del repo: `docs/ecosistema-claude-code` (tu guía original) y `claude/docs-ecosistema-1797782750` (versión neutral, ya incluida en la rama de cierre). Puedes borrarlas cuando fusiones.

**En claude.ai (privados de tu cuenta):**

| Pieza | Enlace |
| --- | --- |
| Sitio | [Taller IA para emprendedores](https://claude.ai/artifact/DfJcijFkJyiQDTmdUVGMPE) |
| Modelo de negocio y temarios | [Embudo y entrenamientos](https://claude.ai/artifact/ERTBMtfd1dPpxHZoY23pxA) |
| Documento original del taller | [Taller de IA y agentes de código para emprendedores](https://claude.ai/artifact/QEajBshLAY5eQfCWsSk8A6) |
| Guía del ecosistema | [Ecosistema para desarrollar software comercial con un agente de código](https://claude.ai/artifact/JZRRdP5Vkr5g79rR1gL48e) |
| Informe sobre labs de IA | [Laboratorios de IA y las ideas de sus clientes](https://claude.ai/artifact/PdFYDjp34Y6PSdqSHLWUcP) |
| Lienzo de diseño | [Clase gratis: 3 direcciones visuales](https://claude.ai/artifact/RmN9K5vCNLJdpXCidb8cvp) |

## El proyecto

Tres etapas por Zoom, en español de Puerto Rico, para Puerto Rico y EE. UU. Fechas y precios son de ejemplo.

| Etapa | Formato y fechas | Resultado | Precio de ejemplo |
| --- | --- | --- | --- |
| Clase gratis | 90 min, jue 28 ene 2027, 7:00 p.m. hora de Puerto Rico | Idea revisada con IA, guía de 15 prompts y checklist | Gratis, a cambio del email |
| Taller 1: Fundamentos y validación | 10 h: sáb 20 feb, semana de experimento con consulta el mié 24, sáb 27 feb | Página publicada y una semana de datos reales | $147 PR / $197 EE. UU.; $97 / $127 para asistentes a la clase |
| Taller 2: Tu MVP | 5 sábados de 3 h (13 y 20 mar; 3, 10 y 17 abr) y 4 consultas | MVP en línea con usuarios, datos y pagos de prueba | $497; $297 para quien termina el Taller 1; paquete de los dos $447 |

Taller 1: solo Gmail y GitHub, sin tarjeta, con Google AI Studio y GitHub Pages. Taller 2: un solo stack (AI Studio o Antigravity, GitHub, Cloudflare Pages o Netlify, Supabase, Stripe en modo de prueba, Resend, Sentry y PostHog), que puede pedir tarjeta al pasar a producción.

## Hecho y verificado

- **GitHub Pages funciona** con el repo público, `base: './'`, las acciones actualizadas y Pages en “GitHub Actions”. La Panadería Demo está publicada.
- **Sitio de tres páginas** con la dirección visual de la transformación de la estudiante, gráficas de evidencia, escalera interactiva, calendario del Taller 1 y muro de sesiones del Taller 2. Probado en computadora, celular y modo oscuro.
- **Documentos:** embudo y temarios, documento original del taller con los cambios de Zoom y Puerto Rico, guía neutral del ecosistema e informe sobre labs de IA con 24 fuentes.
- **Investigación:** Claude Design existe en planes de pago; hay skills públicas de diseño en github.com/anthropics/skills; los dominios se pueden comprar y configurar por API o MCP; GitHub Pages exige el email verificado de quien sube cambios.

## Pendiente

- [ ] Fusionar `claude/cierre-sesion-taller` a `main` para publicar el sitio.
- [ ] Fijar fechas, precios y política de devolución reales, y cambiarlos en el sitio y en los documentos.
- [ ] Conectar los tres formularios a Google Forms: `FORM_URL` y `ENTRY` al principio del script de cada página.
- [ ] Probar con un Gmail nuevo desde Puerto Rico el nivel Starter y la cuota gratis de Google AI Studio.
- [ ] Preparar la guía de 15 prompts y la checklist de validación que se regalan en la clase gratis.
- [ ] Verificar las fuentes del informe de IA antes de compartirlo; compartir desde claude.ai los artifacts que vayan a los estudiantes.
- [ ] Contratar un plan de pago de Zoom: el gratis corta a los 40 minutos.
- [ ] Sustituir el ejemplo de María por el caso real de la primera estudiante.
- [ ] Decidir si el documento original del taller se actualiza con los cambios del Taller 1.

## Preferencias y reglas de trabajo

- Responder en español.
- Priorizar opciones gratis, con pocas cuentas y sin tarjeta.
- Pedir permiso antes de publicar o crear cosas públicas.
- Nunca escribir contraseñas: el inicio de sesión lo hace el usuario.
- Diseños con fuerza visual y conectados con el negocio, no plantillas.
- El repo es público: no subir datos personales ni material sin verificar a la carpeta que se publica.
