# Contexto para la sesión de Claude Code: ecosistema de herramientas + reporte de Qovery

> Investigación hecha el 20 de diciembre de 2026. Doc original (editable): https://claude.ai/artifact/JZRRdP5Vkr5g79rR1gL48e
>
> Uso sugerido en Claude Code: guarda este archivo en el repo (por ejemplo `docs/ecosistema.md`) y referéncialo desde `CLAUDE.md`, o pégalo como contexto al inicio de la tarea.

---

## Parte 1. Ecosistema de herramientas para desarrollar con Claude Code en la nube

Claude Code escribe, prueba y corrige código, pero el ciclo de vida completo depende de unas 25 categorías de plataformas externas, agrupadas aquí en 7 fases.

La mayoría se conecta a Claude Code mediante MCP (Model Context Protocol), el estándar abierto de Anthropic para enlazar el agente con bases de datos, navegadores, documentación y servicios. Desde 2026, Claude Code carga las herramientas MCP solo cuando las necesita, así que tener muchos conectores casi no consume contexto. Otras piezas, como CI/CD, usan el modo headless (`claude -p`) o la GitHub Action oficial.

### Fase 1: Planear y diseñar

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Gestión de proyectos e issues | Convertir tickets en tareas para el agente y actualizar su estado | Linear, Jira, GitHub Issues, Notion |
| Diseño a código | Leer diseños y componentes para implementarlos fielmente | Figma (MCP), v0, Storybook |
| Contexto y documentación | Dar al agente docs actualizadas de librerías y del propio código | Context7, Sourcegraph |
| Investigación web | Buscar y leer páginas, APIs y comparativas | Firecrawl, Parallel, Bright Data |

### Fase 2: Dónde corre el agente

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Entornos en la nube y sandboxes | Ejecutar el agente en una máquina aislada, sobre todo en modo desatendido | Claude Code en la web, GitHub Codespaces, E2B, Daytona, Cloudflare Sandbox |
| Secretos y variables de entorno | Guardar API keys y credenciales fuera del código y fuera del alcance del agente | Doppler, Infisical, 1Password, AWS Secrets Manager |

Regla práctica: si el agente corre sin aprobación humana en cada paso (por ejemplo con `--dangerously-skip-permissions`), debe hacerlo en un sandbox, nunca en una laptop o un runner compartido.

### Fase 3: Versionar, integrar y verificar

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Control de versiones | Historial, ramas y pull requests; fuente única de verdad del código | GitHub, GitLab, Bitbucket |
| CI/CD | Compilar, probar y desplegar en cada cambio; también disparar al agente con @claude | GitHub Actions (claude-code-action), GitLab CI, CircleCI, Jenkins |
| Revisión de código | Revisar PRs automáticamente antes de que un humano apruebe | Claude Code Review, CodeRabbit, Greptile, SonarQube |
| Testing y QA | Pruebas unitarias, de integración y end-to-end en navegador | Playwright, Vitest, Jest, Cypress, QA.tech |
| Seguridad de código y dependencias | Detectar vulnerabilidades, secretos filtrados y paquetes maliciosos | Snyk, Semgrep, Dependabot, Socket |

Fuera de GitHub, Claude Code funciona en cualquier pipeline (GitLab, Jenkins u otro runner) con el modo headless `claude -p` y una API key.

### Fase 4: Desplegar e infraestructura

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Hosting / PaaS | Publicar frontends y APIs con deploy automático desde git | Vercel, Netlify, Cloudflare Workers y Pages, Railway, Render, Fly.io |
| Nube de propósito general | Cómputo, redes y servicios gestionados a escala | AWS, Google Cloud, Azure |
| Infraestructura como código y contenedores | Definir la infraestructura en archivos que el agente puede escribir y versionar | Terraform, Pulumi, Docker, Kubernetes |
| Dominios, DNS y CDN | Dominio propio, certificados y entrega rápida de contenido | Cloudflare, Namecheap, Amazon Route 53 |

### Fase 5: Servicios del backend

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Base de datos | Guardar los datos de la aplicación; el agente puede consultar y migrar por MCP | Supabase, Neon, PlanetScale, MongoDB Atlas, Turso |
| ORM y migraciones | Definir el esquema en código y versionar sus cambios | Drizzle, Prisma |
| Autenticación | Registro, inicio de sesión, OAuth y permisos | Clerk, Supabase Auth, Auth0, WorkOS |
| Pagos | Cobros, suscripciones e impuestos | Stripe, Paddle, Lemon Squeezy |
| Email y notificaciones | Correos transaccionales, SMS y push | Resend, Postmark, SendGrid, Twilio |
| Almacenamiento de archivos | Imágenes, documentos y otros blobs | AWS S3, Cloudflare R2, Supabase Storage, UploadThing |
| Caché, colas y jobs | Tareas en segundo plano, reintentos y datos en memoria | Upstash (Redis, QStash), Inngest, Trigger.dev |

### Fase 6: Operar y mejorar

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Errores y observabilidad | Capturar excepciones, logs, métricas y trazas | Sentry, Datadog, Grafana, Better Stack |
| Incidentes y guardias | Alertar a la persona de turno y coordinar la respuesta | PagerDuty, incident.io |
| Analítica de producto | Medir uso, embudos y grabaciones de sesión | PostHog, Amplitude, Mixpanel |
| Feature flags | Activar funciones por grupos y lanzar de forma gradual | PostHog, LaunchDarkly, Statsig |
| Comunicación del equipo | Avisar despliegues, fallos y pedir aprobaciones | Slack, Microsoft Teams |

### Fase 7: Si la app usa IA

| Categoría | Para qué sirve | Ejemplos |
| --- | --- | --- |
| Modelos e inferencia | Acceso a los modelos por API, directo o a través de una nube | Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry |
| Datos vectoriales y RAG | Buscar en documentos propios por significado | pgvector, Pinecone, Turbopuffer |
| Evals y observabilidad de LLMs | Medir calidad de respuestas, costos y regresiones entre versiones | Langfuse, Braintrust, LangSmith |

### Capa pegamento y stack mínimo

Los gateways de MCP (Composio, MintMCP) centralizan conexiones, permisos y auditoría cuando hay muchas herramientas conectadas.

| Fase | Herramienta |
| --- | --- |
| Código | Claude Code |
| Versiones y CI/CD | GitHub + GitHub Actions |
| Hosting | Vercel |
| Base de datos y auth | Supabase |
| Pagos | Stripe |
| Email | Resend |
| Errores | Sentry |
| Analítica y flags | PostHog |
| Dominio | Cloudflare |

---

## Parte 2. Resumen del reporte de Qovery: "The AI Tech Stack I'd Pick for 2027: 7 Layers"

- Autor: Guillaume Da Silva (Staff Solutions Architect, Qovery). Publicado el 26 de agosto de 2026, actualizado el 19 de noviembre de 2026.
- Enlace: https://www.qovery.com/blog/ai-tech-stack-2027-seven-layers
- Nota: el autor trabaja en Qovery y recomienda su propio producto para la capa de infraestructura; hay que leer esa recomendación con eso en mente.

Resumen en nuestras palabras (no es texto literal del artículo):

| # | Capa | Qué resuelve | Herramientas que menciona | Consejo clave |
| --- | --- | --- | --- | --- |
| 1 | Modelos e inferencia | Generar texto, código y salidas estructuradas | OpenAI, Anthropic Claude, Google Gemini, Mistral; modelos abiertos con vLLM u Ollama | Mantenerla intercambiable: el precio por capacidad fija cae alrededor de 10x al año |
| 2 | IDE y agentes de código | Escribir y editar código con un humano supervisando | Cursor, GitHub Copilot, Claude Code, Windsurf; Devin para tickets bien definidos | Cada agente autónomo necesita un entorno desechable por tarea |
| 3 | Revisión de código y quality gates | Filtrar PRs antes de la aprobación humana | Cubic, CodeRabbit, Graphite Diamond, Greptile, Semgrep, CodeQL | La revisión con IA no sustituye tests ni SAST; la responsabilidad sigue siendo humana |
| 4 | Frameworks de agentes, orquestación y MCP | Conectar modelos con herramientas y flujos de varios pasos | LangGraph, CrewAI, OpenAI Agents SDK, Vercel AI SDK, servidores MCP | Orquestación delgada: pasos sin estado, reintentos explícitos, llamadas idempotentes |
| 5 | Recuperación, embeddings y datos | Anclar al agente en los datos propios | Postgres + pgvector, Qdrant, Pinecone, LanceDB | Postgres con pgvector como opción por defecto para startups |
| 6 | Evals y observabilidad | Medir calidad, costo y deriva | Langfuse, LangSmith, Braintrust, convenciones GenAI de OpenTelemetry | Evals como gate de CI; seguir tasa de éxito, costo por tarea resuelta, tasa de intervención humana y tasa de fallos por cambio |
| 7 | Infraestructura agéntica y despliegue | Ejecutar lo que produce el agente de forma segura en tu nube | Qovery, Kubernetes, Terraform, Pulumi | Acciones acotadas, chequeo de políticas antes de ejecutar, auditoría completa y reversibilidad; nunca dar al agente llaves de nube de larga duración ni permisos de admin del clúster |

Conclusiones principales:

1. Una herramienta intercambiable por capa, unidas por interfaces estándar (MCP, APIs compatibles con OpenAI, git, OpenTelemetry).
2. Guardrails antes que autonomía. Orden sugerido de adopción: modelos → agente en el IDE → guardrails de infraestructura → revisión → evals → orquestación.
3. Instrumentar desde el primer día, porque la calidad de la IA puede degradarse sin lanzar errores.
4. La revisión de código pesa más a medida que la IA aumenta el volumen de PRs.
5. Los agentes deben operar a través de una API de control con acceso acotado, no con credenciales de nube crudas.

### Cómo se cruzan los dos documentos

- Las fases 1–6 de la Parte 1 cubren el ciclo de vida de cualquier app; las capas 1, 4, 5 y 6 de Qovery profundizan en lo que la Parte 1 resume como "Fase 7: Si la app usa IA".
- Qovery añade dos ideas que conviene aplicar en la sesión de Claude Code: entorno desechable por tarea (Fase 2) y evals como gate de CI (Fase 3).

---

## Fuentes

- Claude Code GitHub Actions (docs de Anthropic): https://code.claude.com/docs/en/github-actions.md
- Run Claude Code in a sandbox (Cloudflare): https://developers.cloudflare.com/sandbox/coding-agents/claude-code/index.md
- MCP Servers Guide (Claude Code Playbook): https://ao92265.github.io/claude-code-playbook/docs/mcp-servers/
- Running Claude Code in CI/CD (Developer Toolkit): https://developertoolkit.ai/en/claude-code/ship/ci-cd-integration.md
- Claude Code Sandbox Best Practices (Novita): https://blogs.novita.ai/claude-code-sandbox-best-practices/
- The AI Tech Stack I'd Pick for 2027: 7 Layers (Qovery): https://www.qovery.com/blog/ai-tech-stack-2027-seven-layers
- A Practical Vibe Coding Tech Stack (DataCamp): https://datacamp.com/blog/vibe-coding-tech-stack
- Best MCP Servers for Claude Code in 2026 (MintMCP): https://www.mintmcp.com/blog/mcp-servers-claude-code
- Best MCP servers for Claude Code and Codex (Composio): https://composio.dev/blog/best-mcp-servers-claude-code-codex
