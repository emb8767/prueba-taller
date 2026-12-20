# Ecosistema para desarrollar software comercial con un agente de código

> Versión neutral respecto de proveedores y agentes. Revisada el 20 de diciembre de 2026 a partir de la investigación original (https://claude.ai/artifact/JZRRdP5Vkr5g79rR1gL48e).
>
> Sirve igual con Claude Code, Codex, Antigravity, GitHub Copilot, Cursor u otro agente. Los productos que aparecen son **ejemplos intercambiables, no recomendaciones**; sus planes y precios cambian a menudo, así que hay que verificarlos antes de elegir.

---

## 1. Cómo usar esta guía

1. **Elige por capacidad y por estándar, no por marca.** Cada capa nombra el estándar abierto que permite cambiar de proveedor sin reescribir la app.
2. **Adopta por etapas.** No hace falta todo el primer día: la sección 3 dice qué necesitas en el MVP, antes de cobrar y antes de vender a empresas.
3. **El agente es una pieza más.** Escribe y prueba código, pero el ciclo de vida completo depende de las capas de abajo y de las prácticas de la sección 5.

## 2. Principios vendor agnostic

| Principio | En la práctica |
| --- | --- |
| Estándares abiertos en cada frontera | Git, contenedores OCI (Docker), Postgres, API compatible con S3, OpenTelemetry, OIDC/SAML, SMTP, MCP, APIs de modelos con formato común |
| Una pieza intercambiable por capa | La app habla con una interfaz propia (por ejemplo, un módulo de "pagos" o de "modelo"), no con el SDK del proveedor esparcido por todo el código |
| Datos exportables | Antes de elegir, comprueba que puedes exportar todo (base de datos, usuarios, archivos, analítica) en un formato estándar |
| Configuración como código | Infraestructura, CI, permisos y flags en archivos versionados en git, no solo en paneles web |
| Plan de salida | Para cada proveedor crítico, anota qué lo reemplazaría y cuánto costaría migrar |
| Cuentas de la empresa | Todo a nombre de una organización con dos o más administradores, nunca en cuentas personales |
| Opción autoalojada | Cuando exista una alternativa de código abierto que puedas correr tú, anótala como salida aunque no la uses hoy |

## 3. Qué necesitas en cada etapa

| Capa | MVP (día 1) | Antes de cobrar | Antes de vender a empresas |
| --- | --- | --- | --- |
| Agente de código y reglas del proyecto | Sí | Sí | Sí |
| Control de versiones y CI | Sí | Sí | Sí |
| Tests automáticos | Sí | Sí | Sí |
| Hosting y dominio | Sí | Sí | Sí |
| Secretos fuera del código | Sí | Sí | Sí |
| Errores y logs | Sí | Sí | Sí |
| Base de datos con respaldos | Si guardas datos | Sí, con restauración probada | Sí, con RPO/RTO definidos |
| Autenticación | Si hay usuarios | Sí | SSO/SAML, SCIM y roles |
| Entornos separados (staging) | Opcional | Sí | Sí |
| Pagos | No | Sí | Facturación e impuestos por país |
| Email transaccional | Opcional | Sí | Sí |
| Analítica de producto | Opcional | Sí | Sí |
| Legal: privacidad y términos | Básico | Sí | Contratos, DPA y SOC 2 o equivalente |
| Seguridad de la app y de dependencias | Escaneo básico | Sí | Pruebas de penetración y auditoría |
| Accesibilidad | Básica | WCAG 2.1 AA | WCAG 2.1 AA documentada |
| Control de costos | Alertas de gasto | Presupuestos | Presupuestos por equipo |
| Guardias, incidentes y página de estado | No | Opcional | Sí, con SLA |
| Soporte y documentación pública | Email | Sí | Sí, con tiempos de respuesta |

## 4. Capas del ciclo de vida

Cada tabla dice qué resuelve la capa, qué estándar protege de quedar atrapado y algunos ejemplos. Los ejemplos incluyen, cuando existe, una opción de código abierto o autoalojada.

### Fase 1: Planear y diseñar

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Requisitos y decisiones | Especificar antes de pedir código; registrar decisiones de arquitectura (ADR) | Markdown en el repo | Archivos `docs/` y `adr/` en git |
| Gestión de trabajo | Convertir tickets en tareas para el agente y seguir su estado | API y conexión por MCP | GitHub Issues, GitLab Issues, Jira, Linear, Plane (OSS) |
| Diseño a código | Implementar diseños y componentes con fidelidad | Tokens de diseño exportables | Figma, Penpot (OSS), Storybook |
| Contexto y documentación | Dar al agente documentación actual de librerías y del propio código | MCP | Servidores MCP de documentación, búsqueda de código del propio host de git |
| Investigación web | Buscar y leer páginas, APIs y comparativas | Citar fuentes primarias | Búsqueda web integrada del agente, servicios de scraping |

### Fase 2: Dónde trabaja el agente

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Agente de código | Escribir, probar y corregir código | Lee las reglas del repo; tiene modo no interactivo para CI | Claude Code, Codex, Antigravity, GitHub Copilot (agente), Cursor |
| Reglas del proyecto | Instrucciones permanentes: stack, comandos, convenciones y prohibiciones | `AGENTS.md` como archivo común; los agentes que usan otro nombre (como `CLAUDE.md`) lo referencian | Un solo archivo de reglas versionado en el repo |
| Entorno aislado | Ejecutar al agente en una máquina desechable por tarea | Contenedores OCI | Sesiones en la nube de cada agente, Codespaces o Dev Containers, sandboxes en la nube |
| Secretos | Guardar credenciales fuera del código y fuera del alcance del agente | Inyección por variables de entorno; rotación | Secretos del CI o del hosting, Infisical (OSS), Vault (OSS), gestores de secretos de cada nube |

### Fase 3: Versionar, integrar y verificar

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Control de versiones | Historial, ramas y pull requests; la fuente única de verdad | Git | GitHub, GitLab, Bitbucket, Forgejo (OSS) |
| Protección de ramas | Que nada llegue a producción sin revisión ni tests | Revisión obligatoria, CODEOWNERS, checks requeridos | Configuración de ramas del host de git |
| CI/CD | Compilar, probar y desplegar en cada cambio; lanzar al agente desde el pipeline | Pipelines como código (YAML en el repo) | GitHub Actions, GitLab CI, Bitbucket Pipelines, Jenkins (OSS) |
| Revisión de código con IA | Primer filtro de PRs antes del humano | Complementa tests y SAST, no los reemplaza | Revisores de cada agente, CodeRabbit, Greptile |
| Tests | Unitarios, de integración y end-to-end en navegador | Corren en CI y bloquean el merge | Vitest, Jest, pytest, Playwright, Cypress |
| Seguridad de código y dependencias | Vulnerabilidades, secretos filtrados, paquetes maliciosos, licencias | SAST, SBOM (SPDX o CycloneDX) | Dependabot o Renovate (OSS), Semgrep, CodeQL, Trivy (OSS), Snyk, Socket |
| Evals (si la app usa IA) | Detectar regresiones de calidad del modelo antes del merge | Conjunto de casos versionado en el repo | Ver Fase 7 |

### Fase 4: Desplegar e infraestructura

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Hosting / PaaS | Publicar frontend y API con despliegue desde git y vistas previas por PR | Contenedores OCI o build estático; revisar que el plan permita uso comercial | Cloudflare Pages y Workers, Netlify, Vercel, Render, Fly.io, Railway, Coolify en un VPS (OSS) |
| Nube general | Cómputo, red y servicios gestionados a escala | Infraestructura como código | AWS, Google Cloud, Azure |
| Infraestructura como código | Definir la infraestructura en archivos que el agente puede proponer y que un humano aprueba | Archivos versionados con plan previo | OpenTofu (OSS) o Terraform, Pulumi, Kubernetes |
| Entornos | Desarrollo, staging y producción separados; datos de prueba | Misma configuración, distintas credenciales | Vistas previas del hosting, ramas de base de datos |
| Dominio, DNS, CDN y WAF | Dominio propio, certificados, caché y protección contra bots y abuso | DNS estándar; registrador distinto del hosting si quieres reducir dependencia | Cloudflare, Route 53, DNS del registrador |

### Fase 5: Servicios del backend

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Base de datos | Datos de la app | Postgres estándar (evita funciones exclusivas si quieres poder migrar) | Supabase, Neon, AWS RDS, Cloud SQL, Postgres autoalojado |
| Respaldos y recuperación | Volver a un punto en el tiempo tras un error, del agente o humano | RPO y RTO definidos; restauración probada al menos una vez | Respaldos del proveedor más copia externa con `pg_dump` |
| Migraciones | Esquema en código y cambios versionados y reversibles | Migraciones en el repo, revisadas en PR | Drizzle, Prisma, Alembic, Flyway |
| Autenticación | Registro, inicio de sesión, OAuth, roles y, para empresas, SSO y SCIM | OIDC, OAuth 2.0, SAML, SCIM | Supabase Auth, Clerk, Auth0, WorkOS, Keycloak (OSS) |
| Multi-inquilino y auditoría | Separar los datos de cada cliente y registrar quién hizo qué | Aislamiento por inquilino; log de auditoría inmutable | Diseño propio; seguridad a nivel de fila en Postgres |
| Pagos | Cobros, suscripciones, impuestos y facturas | Webhooks firmados; el proveedor maneja los datos de tarjeta | Stripe, Paddle (vendedor registrado), Lemon Squeezy, procesadores locales |
| Email y notificaciones | Correos transaccionales, SMS y push | SMTP; SPF, DKIM y DMARC configurados | Resend, Postmark, Amazon SES, Twilio |
| Archivos | Imágenes, documentos y otros blobs | API compatible con S3 | AWS S3, Cloudflare R2, Backblaze B2, MinIO (OSS) |
| Colas, jobs y caché | Tareas en segundo plano, reintentos y datos en memoria | Protocolo Redis; tareas idempotentes | Upstash, Inngest, Trigger.dev, Redis o Valkey (OSS) |

### Fase 6: Operar y mejorar

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Errores y observabilidad | Excepciones, logs, métricas y trazas | OpenTelemetry | Sentry, Grafana (OSS), Datadog, Better Stack, GlitchTip (OSS) |
| Disponibilidad y página de estado | Saber que la app cayó antes que el cliente y comunicarlo | Chequeos externos | Better Stack, UptimeRobot, Uptime Kuma (OSS) |
| Incidentes y guardias | Alertar a la persona de turno y coordinar la respuesta | Runbooks en el repo | PagerDuty, incident.io, Grafana OnCall (OSS) |
| Pruebas de carga | Saber cuánto aguanta la app | Scripts versionados | k6 (OSS), Locust (OSS) |
| Analítica de producto | Uso, embudos y retención | Exportación de eventos; cumplir consentimiento de cookies | PostHog (OSS), Plausible (OSS), Umami (OSS), Amplitude |
| Feature flags | Lanzar por grupos y apagar rápido | OpenFeature | PostHog, Unleash (OSS), LaunchDarkly |
| Costos | Que la nube, las APIs y los agentes no disparen la factura | Alertas y presupuestos por proveedor | Paneles de facturación de cada proveedor |
| Soporte y documentación | Atender clientes y publicar ayuda y cambios | Base de conocimiento exportable | Email compartido, helpdesk, sitio de documentación |
| Comunicación del equipo | Avisos de despliegue, fallos y aprobaciones | Webhooks | Slack, Microsoft Teams, Google Chat |

### Fase 7: Si la app usa IA

| Capa | Qué resuelve | Estándar o criterio | Ejemplos |
| --- | --- | --- | --- |
| Modelos e inferencia | Acceso a modelos por API | Capa propia que aísla al proveedor; poder cambiar de modelo | Anthropic, OpenAI, Google, Mistral; vía AWS Bedrock, Vertex AI o Azure; modelos abiertos con vLLM u Ollama |
| Datos vectoriales y RAG | Buscar en documentos propios por significado | Postgres con pgvector como punto de partida | pgvector, Qdrant (OSS), Pinecone |
| Evals | Medir calidad, costo y regresiones entre versiones | Casos versionados que corren en CI | Langfuse (OSS), Braintrust, LangSmith, promptfoo (OSS) |
| Seguridad de IA | Prompt injection, fuga de datos y abuso de herramientas | OWASP Top 10 para aplicaciones con LLM | Filtros de entrada y salida, permisos mínimos para las herramientas |
| Orquestación | Flujos de varios pasos con herramientas | Pasos sin estado, reintentos explícitos, llamadas idempotentes; MCP para herramientas | SDKs de agentes de cada proveedor, LangGraph, Vercel AI SDK |

## 5. Prácticas que ninguna herramienta resuelve sola

1. **Guardrails antes que autonomía.** El agente trabaja en ramas y abre PRs; nunca empuja a `main` ni toca producción directamente.
2. **Mínimo privilegio para el agente.** Tokens con el alcance justo y de corta duración. Nunca llaves de nube de larga duración ni permisos de administrador. Base de datos de producción, si acaso, solo lectura.
3. **Sandbox para el modo desatendido.** Si el agente corre sin aprobación en cada paso, que sea en un entorno desechable, nunca en una laptop ni en un runner compartido.
4. **Solo servidores MCP de confianza.** Cada conector amplía lo que el agente puede leer y hacer; revisa quién lo publica y qué permisos pide.
5. **Instrumentar desde el primer día.** La calidad de una app con IA puede degradarse sin lanzar errores.
6. **Respaldos probados.** Un respaldo que nunca se restauró no cuenta.
7. **Revisión humana proporcional al riesgo.** Cuanto más código genera el agente, más pesa la revisión, sobre todo en autenticación, pagos, migraciones y permisos.
8. **Cumplimiento desde el diseño.** Privacidad, consentimiento, accesibilidad y retención de datos se planean antes de lanzar, no después.

## 6. Equivalencias entre agentes

| Necesidad | Qué buscar en cualquier agente |
| --- | --- |
| Reglas permanentes del proyecto | Que lea `AGENTS.md` o un archivo propio que pueda apuntar a él |
| Uso en CI o scripts | Un modo no interactivo o headless (por ejemplo, `claude -p` en Claude Code o `codex exec` en Codex) |
| Integración con PRs | Una GitHub Action, una app o un bot que responda en issues y PRs |
| Herramientas externas | Soporte de MCP |
| Entorno en la nube | Sesiones remotas aisladas, o la posibilidad de correr en tu propio contenedor |
| Control de permisos | Lista de comandos permitidos, aprobaciones y registro de lo que hizo |

Verifica estas funciones en la documentación oficial de cada agente: cambian con frecuencia.

## 7. Stack de referencia, intercambiable por capa

Cada fila da opciones que cubren lo mismo. Si eliges cualquiera, la app no cambia mientras respetes el estándar de la columna central.

| Capa | Estándar que mantener | Opciones (gestionadas → autoalojadas) |
| --- | --- | --- |
| Agente | `AGENTS.md`, MCP, git | Claude Code · Codex · Antigravity · Copilot · Cursor |
| Código, CI y revisión | Git, pipelines YAML | GitHub + Actions · GitLab + CI · Forgejo + Woodpecker |
| Tests y seguridad | SBOM, SAST | Vitest/pytest + Playwright · Dependabot/Renovate · Semgrep/CodeQL |
| Secretos | Variables de entorno | Secretos del CI y del hosting · Infisical · Vault |
| Hosting | OCI o estático | Cloudflare · Netlify · Vercel · Render · Fly.io · Coolify en VPS |
| Base de datos | Postgres | Supabase · Neon · RDS/Cloud SQL · Postgres propio |
| Autenticación | OIDC, SAML | Supabase Auth · Clerk · Auth0 · Keycloak |
| Pagos | Webhooks firmados | Stripe · Paddle · Lemon Squeezy · procesador local |
| Email | SMTP, DKIM | Resend · Postmark · Amazon SES |
| Archivos | API S3 | S3 · R2 · B2 · MinIO |
| Errores y observabilidad | OpenTelemetry | Sentry · Better Stack · Grafana · GlitchTip |
| Analítica y flags | Exportación de eventos, OpenFeature | PostHog · Plausible · Umami · Unleash |
| Dominio y DNS | DNS estándar | Cloudflare · Route 53 · DNS del registrador |

Antes de elegir un plan gratis para un negocio, confirma que permite **uso comercial**. Algunos planes gratis o de aficionado lo prohíben.

## 8. Resumen del reporte de Qovery: "The AI Tech Stack I'd Pick for 2027: 7 Layers"

- Autor: Guillaume Da Silva (Staff Solutions Architect, Qovery). Publicado el 26 de agosto de 2026, actualizado el 19 de noviembre de 2026: https://www.qovery.com/blog/ai-tech-stack-2027-seven-layers
- **Sesgo:** el autor recomienda su propio producto para la capa de infraestructura.
- Resumen en nuestras palabras:

| Capa | Idea principal |
| --- | --- |
| Modelos e inferencia | Mantenerla intercambiable: el precio por capacidad fija cae rápido (el autor estima unas 10 veces al año) |
| Agentes de código | Cada agente autónomo necesita un entorno desechable por tarea |
| Revisión y quality gates | La revisión con IA no sustituye tests ni SAST; la responsabilidad es humana |
| Orquestación y MCP | Orquestación delgada: pasos sin estado, reintentos explícitos, llamadas idempotentes |
| Recuperación y datos | Postgres con pgvector como opción por defecto para empezar |
| Evals y observabilidad | Evals como gate de CI; medir tasa de éxito, costo por tarea, intervención humana y fallos por cambio |
| Infraestructura agéntica | Acciones acotadas, chequeo de políticas antes de ejecutar, auditoría y reversibilidad; nada de llaves de nube de larga duración |

Sus conclusiones coinciden con los principios de esta guía: una pieza intercambiable por capa unida por estándares, guardrails antes que autonomía, instrumentar desde el primer día y dar al agente acceso acotado.

## 9. Fuentes y su sesgo

| Fuente | Tipo | Nota |
| --- | --- | --- |
| [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions.md) | Documentación oficial | Específica de un agente |
| [Run Claude Code in a sandbox (Cloudflare)](https://developers.cloudflare.com/sandbox/coding-agents/claude-code/index.md) | Documentación de proveedor | Presenta su propio sandbox |
| [The AI Tech Stack I'd Pick for 2027 (Qovery)](https://www.qovery.com/blog/ai-tech-stack-2027-seven-layers) | Blog de proveedor | Recomienda su producto |
| [Best MCP Servers for Claude Code (MintMCP)](https://www.mintmcp.com/blog/mcp-servers-claude-code) | Blog de proveedor | Vende un gateway de MCP |
| [Best MCP servers for Claude Code and Codex (Composio)](https://composio.dev/blog/best-mcp-servers-claude-code-codex) | Blog de proveedor | Vende un gateway de MCP |
| [Claude Code Sandbox Best Practices (Novita)](https://blogs.novita.ai/claude-code-sandbox-best-practices/) | Blog de proveedor | Vende infraestructura de sandbox |
| [A Practical Vibe Coding Tech Stack (DataCamp)](https://datacamp.com/blog/vibe-coding-tech-stack) | Blog educativo | Sin producto propio en el stack |
| [Running Claude Code in CI/CD (Developer Toolkit)](https://developertoolkit.ai/en/claude-code/ship/ci-cd-integration.md) | Guía de terceros | Sin verificar |
| [Claude Code Playbook: MCP Servers](https://ao92265.github.io/claude-code-playbook/docs/mcp-servers/) | Guía personal | Fuente débil; usar solo como pista |

Para decidir, prioriza la documentación oficial de cada estándar y de cada proveedor, y verifica planes, precios y uso comercial el día que elijas.
