# Resumen para retomar: taller de IA para emprendedores

Cierre de la sesión en la nube del 19 al 21 de diciembre de 2026. Sustituye a los resúmenes v1 y v2. Repo: `emb8767/prueba-taller` (público).

Para retomar en una sesión nueva de Claude Code: abre este repo, cambia a la rama `claude/cierre-sesion-taller` (o a `main` si ya la fusionaste) y pide que lea este archivo.

## 1. El negocio: un embudo de tres etapas

| Etapa | Formato | Resultado | Precio de ejemplo |
| --- | --- | --- | --- |
| Clase gratis (lead magnet) | 90 min por Zoom, jue 28 ene 2027, 7:00 p.m. AST | Idea revisada con IA, guía de 15 prompts, checklist | Gratis, a cambio del email |
| Taller 1: Fundamentos y validación | 10 h: sáb 20 feb (5 h), semana de experimento, consulta mié 24, sáb 27 feb (4 h) | Página publicada y una semana de datos | $97–147 PR, $127–197 EE. UU. |
| Taller 2: Tu MVP | 5 sábados de 3 h (13 y 20 mar; 3, 10 y 17 abr, sin el 27 mar por Semana Santa) + 4 consultas | MVP en línea: usuarios, datos, pagos de prueba | $297–497; paquete T1+T2 $447 |

- Audiencia: Puerto Rico y EE. UU., en español de Puerto Rico. Todo por Zoom (hace falta plan de pago de Zoom: el gratis corta a los 40 min).
- Taller 1: solo Gmail y GitHub, sin tarjeta. Herramientas: Google AI Studio (Build) y GitHub Pages. La app con Gemini y el nivel Starter pasan al Taller 2.
- Taller 2: un solo stack enseñado (AI Studio o Antigravity, GitHub, Cloudflare Pages o Netlify, Supabase, Stripe en modo de prueba, Resend, Sentry y PostHog). Puede pedir tarjeta al pasar a producción: decirlo en la venta.
- Fechas y precios son de ejemplo. Todo el detalle está en `docs/embudo-y-entrenamientos.md`.

## 2. Qué hay en este repo

| Ruta | Qué es |
| --- | --- |
| `src/`, `index.html`, `vite.config.ts`, `.github/workflows/deploy-pages.yml` | Prueba de GitHub Pages (Panadería Demo), ya publicada en emb8767.github.io/prueba-taller/ |
| `public/sitio/` | Sitio del embudo: `index.html` (clase gratis), `taller-1.html`, `taller-2.html` y `site.css`. Al fusionar a `main` queda en emb8767.github.io/prueba-taller/sitio/ |
| `docs/embudo-y-entrenamientos.md` | Modelo de negocio, temarios, precios, calendario y decisiones pendientes |
| `docs/taller-ia-documento.md` | Documento original del taller (prontuario, checklist, guía del instructor, mercado) |
| `docs/ecosistema.md` | Guía neutral del ecosistema para software comercial con agentes de código |
| `docs/informe-laboratorios-ia.html` | Informe con referencias sobre labs de IA que compiten con clientes y absorben ideas. Fuentes sin verificar: no está en `public/` a propósito |
| `docs/lienzo/` | Las cuatro direcciones visuales del lienzo de diseño (solo se ven dentro del lienzo de Claude) |
| `docs/resumen-sesion.md` | Este archivo |

## 3. Artifacts y documentos en claude.ai (privados de tu cuenta)

| Nombre | Enlace |
| --- | --- |
| Sitio: Taller IA para emprendedores | https://claude.ai/artifact/DfJcijFkJyiQDTmdUVGMPE |
| Documento: Embudo y entrenamientos | https://claude.ai/artifact/ERTBMtfd1dPpxHZoY23pxA |
| Documento: Taller de IA y agentes de código (original) | https://claude.ai/artifact/QEajBshLAY5eQfCWsSk8A6 |
| Documento: Ecosistema para software comercial con un agente de código | https://claude.ai/artifact/JZRRdP5Vkr5g79rR1gL48e |
| Informe: Laboratorios de IA y las ideas de sus clientes | https://claude.ai/artifact/PdFYDjp34Y6PSdqSHLWUcP |
| Lienzo: cuatro direcciones visuales | https://claude.ai/artifact/RmN9K5vCNLJdpXCidb8cvp |

El documento original del taller no se modificó después de los cambios de Zoom y Puerto Rico, a petición del usuario; los cambios del Taller 1 viven en el documento del embudo.

## 4. El sitio

- Dirección visual elegida: D, "la transformación del estudiante": idea en el chat → página publicada → evidencia de la primera semana. Paleta de Puerto Rico: azul adoquín `#1f3b73`, flamboyán `#f0532d`; tipografías Anybody e Instrument Sans.
- Clase gratis: recorrido de María (ejemplo inventado y marcado), gráfica de cuadros (4 de 14 mensajes terminaron en apartado), mensajes por día con el pico anotado, escalera de evidencia interactiva, agenda en barras de minutos, mitos contra datos, camino a los talleres, preguntas frecuentes.
- Taller 1: calendario visual de 8 días, entregables, agenda de cada sábado, precio con garantía, reserva.
- Taller 2: muro de adoquines con las 5 sesiones, para quién es, reglas para el agente, stack, nota sobre la tarjeta, solicitud.
- Los tres formularios están en modo de prueba: rellenar `FORM_URL` y `ENTRY` (Google Forms) al principio del script de cada página.
- En el visor de artifacts de claude.ai, los enlaces entre páginas pueden no funcionar; en GitHub Pages sí.

## 5. Verificado en la sesión

- El flujo de GitHub Pages funciona: repo público, `base: './'`, acciones actualizadas (checkout v7, setup-node v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5) y Pages activado con Source: GitHub Actions.
- GitHub Pages no compila si quien sube los cambios no verificó su email.
- Claude Design existe (Anthropic Labs, abril de 2026, planes de pago). Skills públicas de diseño en `github.com/anthropics/skills` (`frontend-design`, `algorithmic-art`, `theme-factory`, `web-artifacts-builder`, `canvas-design`).
- Dominios: se pueden comprar y configurar por API (Cloudflare, Porkbun, Name.com, Namecheap) y por MCP de terceros; la API de GitHub Pages acepta el dominio propio con el campo `cname`.

## 6. Pendiente

1. Fusionar `claude/cierre-sesion-taller` a `main` para publicar el sitio en GitHub Pages.
2. Fijar fechas y precios reales; política de devolución.
3. Conectar los tres formularios a Google Forms.
4. Probar con un Gmail nuevo desde Puerto Rico el nivel Starter y la cuota gratis de AI Studio.
5. Verificar las fuentes del informe de IA antes de compartirlo; compartir los artifacts que vayan a los estudiantes.
6. Grabar o escribir la guía de 15 prompts y la checklist de validación de la clase gratis.
7. Sustituir el ejemplo de María por el caso real de la primera estudiante.
8. Decidir si el documento original del taller se actualiza con los cambios del Taller 1.

## 7. Preferencias del usuario

- Responder en español.
- Priorizar opciones gratis, con pocas cuentas y sin tarjeta.
- Pedir permiso antes de publicar o crear cosas públicas.
- Nunca escribir contraseñas: el inicio de sesión lo hace el usuario.
- Diseños con fuerza visual y conectados con el negocio, no plantillas.
