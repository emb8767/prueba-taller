# Taller de IA y agentes de código para emprendedores

Exportado de Claude Docs el 21 de diciembre de 2026 (versión del 19 de diciembre).

## Recomendaciones de contenido

Para una audiencia no técnica que quiere emprender, el taller debe responder “¿cómo lanzo mi negocio con IA?” y no “¿cómo funciona la IA?”. Mantén el núcleo práctico (agente de código y web publicada), añade validación de la idea, captación de clientes y un plan de 30 días, y reduce los temas técnicos a lo que el emprendedor necesita para decidir.

| Tema | Decisión | Por qué |
| --- | --- | --- |
| Usar un agente de código para crear la web | Mantener | Es el momento “wow”: ven que pueden construir sin saber programar. |
| Página web profesional publicada | Mantener | Entregable tangible; que sea la de su negocio real, no un ejercicio. |
| Prompting | Mantener | Base de todo; enséñalo con tareas de negocio (propuesta, correo, investigación), no con trucos. |
| Validar la idea con IA | Añadir | Investigar clientes, competencia y precios antes de construir evita el error más caro del emprendedor. |
| Propuesta de valor, oferta y precio | Añadir | La web necesita un mensaje claro; sin oferta no hay ventas. |
| Captar clientes: formulario, contenido y seguimiento | Añadir | Una web sin forma de captar contactos no genera negocio. |
| Puntos de guardado (versiones) | Añadir | Enseñar a “deshacer” antes de dejar que el agente toque archivos; quita el miedo a romper algo. |
| Costos reales y cuándo pagar herramientas | Añadir | Lo gratis tiene límites y condiciones; necesitan saber cuánto cuesta escalar. |
| Demo day y plan de 30 días | Añadir | Cierra con compromiso y te da testimonios para futuros talleres. |
| Fortalezas y debilidades de los modelos | Reducir | Acórtalo y enfócalo en alucinaciones y en verificar lo que dice el modelo. |
| Intelligence Index de Artificial Analysis | Reducir | 15 minutos dentro de “cómo elegir herramienta”; el índice mide capacidades que rara vez deciden qué compra un emprendedor. |
| ZDR, términos y memoria | Reducir | Tradúcelo a “qué pasa con tus datos y los de tus clientes”, sin jerga. Memoria = las instrucciones permanentes del agente. |
| Web app con API y claves | Reducir | Hazla con una plantilla tuya ya preparada; manejar claves es el mayor riesgo para principiantes. |
| Detalles técnicos de terminal y Git | Reducir | Solo lo mínimo para guardar versiones y publicar. |

Con 10 horas no cabe todo con profundidad: el prontuario de abajo prioriza construir y lanzar, y deja la teoría en bloques cortos.

## Prontuario

**Título:** De idea a negocio con IA: construye y lanza tu presencia digital sin saber programar

**Duración:** 10 horas en 2 días por Zoom (5 horas de contenido por día, más almuerzo y pausas cortas cada hora).

**Modalidad:** en línea por Zoom. Las horas de la agenda están en hora de Puerto Rico (AST, UTC−4 todo el año).

**Audiencia:** personas no técnicas en Puerto Rico y Estados Unidos que quieren emprender o lanzar un negocio apoyado en IA. El taller se da en español de Puerto Rico. No se requiere experiencia en programación.

**Descripción:** taller práctico en el que cada participante valida su idea con IA, construye y publica la web de su negocio con un agente de código, crea una app de demostración para captar clientes y sale con un plan de 30 días. Incluye cómo escribir buenas instrucciones al modelo, qué hacen bien y mal los modelos, y qué cuidar en privacidad y seguridad.

### Objetivos de aprendizaje

Al terminar, el participante podrá:

1. Explicar en palabras simples qué hace bien un modelo de IA, dónde se equivoca y cómo verificar lo que dice.
2. Escribir instrucciones (prompts) efectivas para tareas de su negocio.
3. Usar IA para investigar clientes, competencia y precios, y redactar su propuesta de valor.
4. Dirigir un agente de código para construir, mejorar y publicar una web profesional.
5. Construir una app de demostración que capte o atienda clientes.
6. Reconocer qué pasa con sus datos y los de sus clientes al usar herramientas gratuitas, y aplicar las protecciones básicas.
7. Elegir herramientas y estimar costos a medida que su negocio crece.

### Herramientas (todas gratis, sin tarjeta)

| Herramienta | Para qué | Cuenta |
| --- | --- | --- |
| Google AI Studio (modo Build) | Prompting, construir la web y la app en el navegador, sin instalar nada | Gmail personal |
| Google Antigravity | Demostración del instructor de un agente de código más avanzado; opcional para participantes | Gmail personal |
| GitHub | Guardar versiones del proyecto y publicar la web | GitHub |
| Artificial Analysis | Comparar modelos en el bloque de elegir herramientas | Ninguna |

### Agenda del día 1: de idea a presencia en línea

Horas en hora de Puerto Rico. En invierno, el Este de EE. UU. va una hora por detrás (9:00 AST = 8:00 ET) y el Pacífico cuatro; si hay participantes en el Pacífico, considera empezar a las 12:00.

| Hora | Bloque | Actividad y entregable |
| --- | --- | --- |
| 9:00–9:30 | Bienvenida y demo en vivo | El instructor construye una web en 5 minutos en pantalla compartida. Cada participante presenta su idea en una frase. |
| 9:30–10:15 | Cómo “piensa” un modelo | Fortalezas, debilidades y alucinaciones. Ejercicio: atrapar al modelo inventando un dato. |
| 10:15–11:00 | Prompting para tu negocio | Estructura: rol, contexto, tarea, formato y ejemplos. Ejercicio: biblioteca personal de 5 prompts. |
| 11:00–11:15 | Receso |  |
| 11:15–12:00 | Valida tu idea con IA | Cliente ideal, competencia y precios, verificando fuentes. Entregable: propuesta de valor y oferta en una página. |
| 12:00–12:30 | Almuerzo |  |
| 12:30–13:45 | Construye tu web con el agente | Primer borrador, iterar diseño y texto, guardar versiones. |
| 13:45–14:15 | Publica tu web | Publicación en GitHub Pages. Entregable: enlace público de la web. |
| 14:15–14:30 | Cierre del día | Tarea: mostrar la web a 3 personas y anotar su reacción. |

### Agenda del día 2: de web a negocio

| Hora | Bloque | Actividad y entregable |
| --- | --- | --- |
| 9:00–9:20 | Repaso | Cada uno muestra su web y lo que le dijeron sus 3 personas. |
| 9:20–10:00 | Qué pasa con tus datos | Entrenamiento con tus datos, revisión humana, ZDR explicado sin jerga, datos de clientes, propiedad del contenido. Ejercicio: activar los opt-outs disponibles. |
| 10:00–11:00 | App de demo para captar clientes | Desde una plantilla del instructor: cotizador, formulario inteligente o asistente de preguntas frecuentes con Gemini. Entregable: app funcionando. |
| 11:00–11:15 | Receso |  |
| 11:15–11:45 | Instrucciones permanentes y seguridad | La “memoria” del agente como reglas del proyecto; claves secretas, permisos del agente y prompt injection. |
| 11:45–12:15 | Elegir herramientas y costos | Intelligence Index de Artificial Analysis en 10 minutos; gratis contra pago; cuándo vale la pena pagar; trámites básicos en Puerto Rico (registro en el Departamento de Estado y de comerciante en SURI). |
| 12:15–12:45 | Almuerzo |  |
| 12:45–13:30 | Consigue clientes | Contenido para redes, correo de seguimiento y una automatización simple. Botón de WhatsApp en la web y cobro con ATH Móvil Business. |
| 13:30–14:15 | Demo day | 3 minutos por participante compartiendo pantalla: problema, solución, web y app. Cada uno pega sus enlaces en el chat. |
| 14:15–14:30 | Plan de 30 días y cierre | Entregable: plan de 30 días. Encuesta de salida. |

### Entregables del participante

- [ ] Biblioteca personal de 5 prompts para su negocio
- [ ] Propuesta de valor y oferta en una página
- [ ] Web profesional publicada con enlace público
- [ ] App de demostración funcionando
- [ ] Plan de 30 días

### Evaluación y certificado

No hay examen. El certificado de participación se entrega a quien asista a ambos días y presente en el demo day la web publicada y la app.

## Checklist del estudiante

Completa la parte “Antes del taller” a más tardar 3 días antes del día 1. Si algo falla, escríbele al instructor antes de llegar: perder tiempo en cuentas el primer día retrasa a todo el grupo.

### Antes del taller

- [ ] Confirma que tienes 18 años o más (lo exigen los términos de Google AI Studio).
- [ ] Usa una computadora (Windows, Mac o Chromebook) con cámara, micrófono y el cargador conectado. Una tableta o un celular no sirven para construir. Si puedes, usa dos pantallas o divide la pantalla entre Zoom y el navegador.
- [ ] Instala o actualiza [Google Chrome](https://www.google.com/chrome/).
- [ ] Usa una cuenta de Gmail personal, no una de tu trabajo o escuela. Si no tienes, crea una en [accounts.google.com/signup](https://accounts.google.com/signup).
- [ ] Entra a [aistudio.google.com](https://aistudio.google.com) con ese Gmail y acepta los términos. No pide tarjeta.
- [ ] Crea una cuenta en [github.com](https://github.com/signup) con tu correo personal, [verifica el email](https://github.com/settings/emails) (sin eso GitHub Pages no publica) y [activa la verificación en dos pasos](https://github.com/settings/security).
- [ ] Guarda tus contraseñas en un gestor de contraseñas o en el de Chrome; nunca las compartas, ni con el instructor.
- [ ] Prueba Zoom desde Chrome o la app con el [link de prueba](https://zoom.us/test). No necesitas cuenta de Zoom.
- [ ] Conéctate a la sesión de prueba de 30 minutos para dejar las cuentas listas antes del taller.
- [ ] Ten el celular cargado y con datos para usarlo como hotspot si se va la luz o el internet.
- [ ] Escribe tu idea de negocio en 3 frases: qué problema resuelves, para quién y cómo.
- [ ] Reúne lo que tengas de tu marca: nombre, logo, colores, fotos propias y 2 o 3 webs que te gusten.
- [ ] Haz una lista de 3 competidores o alternativas que usan hoy tus clientes.

Para leer, opcional: [qué es GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages), [el modo Build de AI Studio](https://ai.google.dev/gemini-api/docs/aistudio-build-mode) y [los términos de la Gemini API](https://ai.google.dev/gemini-api/terms) (qué pasa con tus datos en el plan gratis). Si usas GitHub Copilot, desactiva que usen tus interacciones para entrenar en [github.com/settings/copilot/features](https://github.com/settings/copilot/features).

### Día 1

- [ ] Guarda tus 5 mejores prompts en un documento propio.
- [ ] Termina tu propuesta de valor y tu oferta en una página.
- [ ] Construye tu web y guarda una versión cada vez que algo quede bien.
- [ ] Publica la web y copia el enlace público.
- [ ] Tarea: enseña la web a 3 personas y anota qué entendieron y qué no.

### Día 2

- [ ] Revisa la configuración de privacidad de cada herramienta que uses y desactiva el uso de tus datos para entrenar donde sea posible.
- [ ] Construye tu app de demostración desde la plantilla.
- [ ] Escribe las reglas permanentes de tu proyecto (tono, colores, lo que el agente no debe tocar).
- [ ] Prepara tu presentación de 3 minutos para el demo day.
- [ ] Llena tu plan de 30 días.

### Reglas de seguridad para todo el taller

- [ ] No pongas datos personales de clientes, contraseñas, números de tarjeta ni documentos confidenciales en herramientas gratuitas de IA.
- [ ] No pegues claves secretas (API keys) en el código de la página ni en chats; guárdalas solo donde la herramienta indique.
- [ ] Al compartir pantalla en Zoom, comparte solo la ventana del navegador, no toda la pantalla: así no se ven tu correo, tus notificaciones ni tus claves.
- [ ] Verifica cualquier dato, cifra, ley o precio que te dé la IA antes de publicarlo.
- [ ] Revisa lo que el agente cambió antes de aceptar y guarda versiones para poder volver atrás.

### Después del taller

- [ ] Semana 1: consigue 5 conversaciones con posibles clientes usando tu web.
- [ ] Semana 2: mejora la web y la oferta con lo que te dijeron.
- [ ] Semana 3: publica contenido 3 veces por semana y mide visitas y contactos.
- [ ] Semana 4: intenta tu primera venta o preventa y decide qué herramienta pagar, si alguna.

## Guía del instructor

Usa Google AI Studio en modo Build como herramienta principal: funciona en el navegador, solo pide un Gmail y no requiere tarjeta. Su agente es el mismo de Antigravity, así que enseñas un harness real sin instalaciones ([documentación de Build mode](https://ai.google.dev/gemini-api/docs/aistudio-build-mode)). Deja Antigravity como demostración tuya del “siguiente nivel”.

### Datos clave para explicar privacidad

- **AI Studio y la Gemini API gratis:** son “servicios no pagados”. Google usa lo que envías y las respuestas para mejorar sus productos, y revisores humanos pueden leerlo; Google pide no enviar información sensible, confidencial o personal ([términos de la Gemini API](https://ai.google.dev/gemini-api/terms)). Al activar facturación, el uso pasa a tratarse como servicio pagado. En Puerto Rico y EE. UU. el plan gratis siempre sigue estas reglas de servicio no pagado; solo en la UE, Suiza y Reino Unido aplican las de pago.
- **Antigravity (planes personales):** la forma de evitar que se usen tus datos para entrenar es desactivar “Enable Telemetry” ([respuesta del equipo en el foro de Google](https://discuss.ai.google.dev/t/antigravity-privacy/138277)). Es una oferta en preview y Google ha cambiado las cuotas varias veces.
- **GitHub Copilot Free (si alguien lo usa):** desde el 24 de abril de 2026 usa la interacción para entrenar salvo opt-out en /settings/copilot/features ([anuncio de GitHub](https://github.blog/news-insights/product-news/updates-to-github-copilot-interaction-data-usage-policy/)).
- **ZDR (retención cero de datos):** explícalo como el acuerdo en que el proveedor no guarda tus prompts ni respuestas. Suele estar en contratos empresariales o de API pagada, nunca en planes gratis. Mensaje para el grupo: “si es gratis, asume que tus datos ayudan a mejorar el producto”.
- **Gemini CLI:** dejó de funcionar para cuentas gratis el 18 de junio de 2026; lo reemplazó Antigravity CLI. Evita tutoriales viejos.
- **Nivel Starter de Google Cloud:** permite publicar hasta 2 apps desde AI Studio sin proyecto de Google Cloud ni cuenta de facturación. No califican las cuentas de Workspace, las que tienen o tuvieron facturación de Google Cloud ni las de “actividad insuficiente”, así que un Gmail recién creado podría no calificar. Plan B: el participante muestra su app en pantalla compartida durante el demo day.
- **GitHub Pages:** con cuenta gratis exige repo público y solo sirve la parte estática. La web necesita `base: './'` en vite.config.ts (sin eso sale en blanco) y un flujo de GitHub Actions que la compile. La app con Gemini no funciona ahí porque necesita su servidor.
- **Zoom:** sus funciones de IA (resúmenes y transcripción) procesan lo que se dice en la reunión. Si las activas o grabas, avísalo al inicio y pide consentimiento.

### Materiales que debes preparar

- [ ] Presentación de apoyo (pocas diapositivas; el taller es práctico).
- [ ] Web de demostración construida por ti, para el arranque del día 1.
- [ ] Plantilla de app de demo en AI Studio para que cada participante la copie (cotizador, formulario inteligente o asistente de preguntas frecuentes).
- [ ] Biblioteca de 15 prompts para negocio: investigación, propuesta de valor, textos de la web, correos y contenido.
- [ ] Hoja de una página “Qué pasa con tus datos” con los opt-outs de cada herramienta.
- [ ] Plantillas: propuesta de valor, reglas permanentes del proyecto y plan de 30 días.
- [ ] Formulario de inscripción, encuesta de salida y certificado.
- [ ] Repo plantilla con `base: './'` y el flujo de GitHub Actions ya incluidos; el participante solo activa Settings › Pages › Source: GitHub Actions.
- [ ] Documento único de enlaces (checklist, plantillas, repo) para pegar en el chat de Zoom al inicio de cada bloque.
- [ ] Demos pregrabadas de cada paso, por si alguien pierde la conexión.

### Ensayo obligatorio (una semana antes)

- [ ] Haz todo el flujo con un Gmail y un GitHub nuevos, sin tarjeta, como lo hará un participante.
- [ ] Publica la web en GitHub Pages con el repo plantilla: vite.config.ts con base: ‘./’ y el flujo de GitHub Actions que compila el sitio. Comprueba que el flujo termina y que la web carga en usuario.github.io/repo.
- [ ] Publica la app con Gemini desde AI Studio con el nivel Starter de Google Cloud, sin facturación. Comprueba con un Gmail nuevo creado desde Puerto Rico que califica: no califican Workspace, cuentas con facturación de Google Cloud ni las de “actividad insuficiente”.
- [ ] Cronometra cada bloque y mide cuántas iteraciones del agente aguanta la cuota gratuita.
- [ ] Haz un ensayo por Zoom con 2 o 3 personas: pantalla compartida, salas de grupos y el flujo completo de principio a fin.

### Logística

- Grupo recomendado: 12 a 15 personas; con más, añade un asistente por cada 8 participantes.
- Envía la checklist 7 días antes y un recordatorio 3 días antes; haz una sesión de prueba por Zoom de 30 minutos, unos días antes, para crear y verificar las cuentas y probar audio y pantalla compartida.
- Pide permiso para grabar, para capturas de pantalla y para testimonios del demo day.
- Zoom: en el plan gratis las reuniones se cortan a los 40 minutos; usa un plan de pago. Los participantes entran sin cuenta de Zoom.
- Nombra a los asistentes coanfitriones y usa salas de grupos para quien se atasque. No uses el control remoto de Zoom: da acceso al Gmail del participante; guía de palabra.
- Haz una pausa de 5 a 10 minutos cada 50 o 60 minutos, deja la cámara opcional y pide un “listo” en el chat al terminar cada ejercicio.
- Anuncia el horario en hora de Puerto Rico y hora del Este, y escribe los materiales en español de Puerto Rico, con los nombres de botones en inglés como aparecen en GitHub y AI Studio.

### Riesgos y plan B

| Riesgo | Plan B |
| --- | --- |
| Un participante agota su cuota gratuita | Sigue el proyecto en tu pantalla compartida y retoma con su cuenta al día siguiente, cuando se renueve la cuota. |
| AI Studio falla o cambia la interfaz | Antigravity en la laptop del participante, o GitHub Codespaces en el navegador. |
| No logran publicar en GitHub Pages | Compartir el enlace de la app desde AI Studio y publicar después con tu ayuda. |
| Se va la luz o el internet de un participante | Celular como hotspot, grabación del taller y versiones guardadas en cada paso para retomar. Para ti: hotspot propio y demos pregrabadas. |
| Alguien llega sin cuentas | Lo envías a una sala de grupos con un asistente para crear las cuentas mientras el grupo sigue. |

## Investigación de mercado

Los talleres pagados de “vibe coding” para no técnicos cuestan de $45 por 2.5 horas en línea a $999 por un día presencial; el punto más común son unos $300 por 3 a 10 horas en vivo. Un taller gratis de 10 horas, presencial y en español entrega un valor comparable a $300–$1,000 en el mercado.

*Chart: Los talleres comparables cobran entre $18 y $118 por hora en vivo (Precios de las páginas de cada oferta, consultadas en diciembre de 2026; Innovators Alliance con código promocional (octubre de 2025))*

Lo presencial con grupo pequeño cobra la prima más alta: el de Austin limita a 12 plazas, incluye almuerzo y no graba.

### Ofertas comparables

| Oferta | Formato | Duración | Precio | Temas principales |
| --- | --- | --- | --- | --- |
| [Vibe Coding Workshop (Asian Efficiency)](https://www.asianefficiency.com/coding-workshop/) | Presencial, Austin, 12 plazas | 1 día (8:30–17:00) | $999 | Prompting, web y app, frontend y backend, bases de datos, elegir tecnología |
| [Curso de Vibe Coding (Coderhouse)](https://hackceleration.com/es/curso/mejor/vibe-coding) | En vivo en línea, en español | 6 semanas, 12 h en vivo | 638 € sin promoción | De idea a MVP, prototipado rápido, frontend y backend con IA |
| [Vibe Coding for Non-Developers (Codecademy)](https://www.codecademy.com/workshops/vibe-coding-for-non-developers-build-your-first-ai-powered-prototype-erik-malkemus/overview) | En vivo en línea | 2 sesiones, unas 10 h | $300 ($240 con cupón) | Planificar con IA, base de datos, agentes; proyecto: asistente de facturas por correo |
| [From First Prompt to Live AI App (Maven)](https://maven.com/sinziana-paduroiu/ai-app-bootcamp-for-bootstrapped-beginners) | En vivo en línea | 2 sesiones, 6 h | $299 | Comparar constructores sin código, elegir modelos, costos por tokens, privacidad antes de lanzar |
| [Vibe Coding Pro Bootcamp (Founder Institute)](https://fi.co/bootcamp/vibe-coding-pro) | En vivo en línea | 3 sesiones de 1 h | $299; las herramientas se pagan aparte | Flujo de trabajo, construir y depurar la app, sesión de preguntas |
| [Survive & Thrive (Innovators Alliance)](https://fi.co/event/survive-thrive-vibe-coding-workshop-to-bring-your-idea-to-life-philadelphia-fall-2025.) | En línea | 3 h | $79 con código | Construir una app desde cero para fundadores no técnicos |
| [Intro to Vibecoding Workshop (Luma)](https://luma.com/7lfe8krp) | Zoom | 2.5 h | $45 | Panorama de IA y publicar una app con Claude Code y Vercel |
| [AI Startup Sprint (Maven, Guild Academy)](https://maven.com/guild-academy/ai-startup) | En vivo en línea, unas 10 personas | 2 días, unas 6 h en vivo | No publicado | Propuesta de valor; día 1 “el producto correcto”, día 2 “construirlo bien” |
| [AI BootCamp V24 (Anexo)](https://www.eventbrite.com/e/ai-artificial-intelligence-bootcamp-v24-tickets-1985456676366) | Presencial, Guaynabo, PR | 7 h | No publicado (venta cerrada) | IA empresarial; 24 ediciones y más de 2,000 participantes desde junio de 2023 |
| [Emprendimiento Digital 2026 (MinTIC e iNNpulsa)](https://mintic.gov.co/portal/inicio/Sala-de-prensa/Noticias/428735:MinTIC-e-iNNpulsa-Colombia-abren-espacios-para-transformar-los-emprendimientos-con-Inteligencia-Artificial) | Virtual, gobierno de Colombia | Talleres cortos | Gratis | Contenido, video y sitios web con IA; páginas de venta y automatización |

### Qué nos dice el mercado

- **Temas que casi todos incluyen:** prompting, construir y publicar una web o app, y elegir herramientas.
- **Temas que pocos incluyen:** validar la idea y el modelo de negocio, privacidad de datos y costos reales. Ahí está tu diferenciación.
- **Formato:** casi toda la oferta es en inglés y en línea. Lo presencial y en español es escaso y se cobra más.
- **Demanda en Puerto Rico:** una columna de El Nuevo Día reporta que el 85% de los emprendedores de la isla ya usa IA y el 60% nunca ha recibido capacitación formal ([El Nuevo Día](https://www.elnuevodia.com/opinion/la-opinion-experta/cuesta-dinero-no-saber-usar-la-inteligencia-artificial/)). Son datos de la autora, no un estudio publicado.
- **Competencia gratis:** hay talleres gubernamentales y charlas de una hora gratuitas, pero son cortos y sin construcción guiada.

## Sugerencias de posicionamiento y monetización

Usa la primera edición gratis como piloto: sale con testimonios, casos reales y un taller probado que luego puedes cobrar. Estas son recomendaciones propias, no datos del mercado.

### Mensaje

- Propósito en una frase: “En dos días, en español y sin saber programar, sales con tu web publicada, una app para captar clientes y un plan de 30 días”.
- Diferenciadores frente a la oferta revisada: presencial, en español, validación del negocio y privacidad de datos incluidas, y demo day.
- No prometas ingresos; promete entregables concretos.

### Inscripción

- Abre una lista de espera y pide un formulario corto: idea de negocio, nivel con la tecnología, si tiene computadora y desde dónde se conecta (Puerto Rico o qué estado).
- Considera un depósito pequeño reembolsable al asistir para reducir ausencias, comunes en eventos gratis.
- Limita el cupo a 15 para que el demo day quepa en el tiempo.

### Cómo convertir el piloto en negocio

1. **Edición pagada del mismo taller:** con 10 horas en vivo por Zoom, un precio de $75 a $150 para Puerto Rico y de $100 a $200 para EE. UU. queda por debajo de los $300 que cobra Codecademy por 10 horas en línea.
2. **Acompañamiento de 4 semanas:** sesiones semanales en grupo para cumplir el plan de 30 días.
3. **Servicios hechos por ti:** web o app lista para quien prefiera no construirla.
4. **Alianzas:** incubadoras, universidades, municipios y gremios que pagan o patrocinan cohortes. En Puerto Rico, por ejemplo: Colmena66, Parallel18, Grupo Guayacán y el SBTDC.
5. **Curso grabado:** reutiliza (con permiso) las grabaciones de las demostraciones para un curso a tu ritmo.

### Métricas del piloto

| Métrica | Meta sugerida |
| --- | --- |
| Participantes que completan ambos días | 80% o más |
| Webs publicadas al cierre del día 1 | 90% o más |
| Apps de demo funcionando en el demo day | 75% o más |
| Recomendarían el taller (encuesta de salida, 0 a 10) | 9 o más de promedio |
| Interesados en un siguiente nivel pagado | 30% o más |

### Mantenimiento entre ediciones

- Revisa términos, cuotas gratuitas e interfaces de cada herramienta antes de cada edición: cambiaron varias veces en 2026.
- Aclara en tus materiales que no estás afiliado a Google, GitHub ni otros proveedores.

## Fuentes

Consultadas en diciembre de 2026.

- [Google AI Studio: Build mode](https://ai.google.dev/gemini-api/docs/aistudio-build-mode)
- [Términos adicionales de la Gemini API](https://ai.google.dev/gemini-api/terms)
- [Planes de Google Antigravity](https://antigravity.google/pricing)
- [Privacidad en Antigravity (foro de Google AI)](https://discuss.ai.google.dev/t/antigravity-privacy/138277)
- [Cuotas de Gemini CLI y su reemplazo](https://www.cloudzero.com/blog/google-antigravity-pricing/)
- [GitHub: uso de datos de interacción de Copilot](https://github.blog/news-insights/product-news/updates-to-github-copilot-interaction-data-usage-policy/)
- [GitHub: cambios a los planes individuales de Copilot](https://github.blog/changelog/2026-04-20-changes-to-github-copilot-plans-for-individuals/)
- [Vibe Coding Workshop, Asian Efficiency](https://www.asianefficiency.com/coding-workshop/)
- [Comparativa de cursos de vibe coding en español, Hack’celeration](https://hackceleration.com/es/curso/mejor/vibe-coding)
- [Vibe Coding for Non-Developers, Codecademy](https://www.codecademy.com/workshops/vibe-coding-for-non-developers-build-your-first-ai-powered-prototype-erik-malkemus/overview)
- [From First Prompt to Live AI App, Maven](https://maven.com/sinziana-paduroiu/ai-app-bootcamp-for-bootstrapped-beginners)
- [Vibe Coding Pro Bootcamp, Founder Institute](https://fi.co/bootcamp/vibe-coding-pro)
- [Survive & Thrive, Innovators Alliance](https://fi.co/event/survive-thrive-vibe-coding-workshop-to-bring-your-idea-to-life-philadelphia-fall-2025.)
- [Intro to Vibecoding Workshop, Luma](https://luma.com/7lfe8krp)
- [AI Startup Sprint, Maven](https://maven.com/guild-academy/ai-startup)
- [AI BootCamp V24, Eventbrite](https://www.eventbrite.com/e/ai-artificial-intelligence-bootcamp-v24-tickets-1985456676366)
- [Emprendimiento Digital 2026, MinTIC](https://mintic.gov.co/portal/inicio/Sala-de-prensa/Noticias/428735:MinTIC-e-iNNpulsa-Colombia-abren-espacios-para-transformar-los-emprendimientos-con-Inteligencia-Artificial)
- [“Cuesta dinero no saber usar la inteligencia artificial”, El Nuevo Día](https://www.elnuevodia.com/opinion/la-opinion-experta/cuesta-dinero-no-saber-usar-la-inteligencia-artificial/)
