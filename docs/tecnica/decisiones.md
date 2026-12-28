# Decisiones de arquitectura (ADR ligero)

Las decisiones no se reescriben: cuando una cambia, se añade otra que la reemplaza. Por eso las antiguas pueden mencionar rutas y herramientas que ya no existen.

## ADR-001 — Static-first

**Estado:** aceptado.

Se usa Astro con salida estática. La mayoría del sitio es contenido; countdown y quiz son las únicas interacciones de cliente necesarias en el MVP.

## ADR-002 — No copiar el referente LEAD UNI

**Estado:** aceptado.

El ZIP suministrado se trata como benchmark funcional. No se reutilizan assets, endpoints, copy, código ni composición visual.

## ADR-003 — CMS después de validar funciones

**Estado:** aceptado.

Primero datos locales detrás de `ContentRepository`; CMS en Fase 6.

## ADR-004 — Identidad pre-UX/UI

**Estado:** aceptado.

Azul noche/carbón azulado + rosa, sin gradientes dominantes. La identidad final se valida en Fase 7 con logos y material oficial. El footer reutiliza el isotipo local y dibuja sus iconos de navegación y redes como SVG accesibles, evitando una librería adicional y solicitudes externas. Su fondo ocupa todo el ancho y continúa el cierre de la página; el contenido no se presenta como una tarjeta flotante.

## ADR-005 — Toolchain reproducible en Windows y CI

**Estado:** aceptado.

Se fija Node.js 22 como línea común con CI, se versiona `package-lock.json` y se declara `@types/node` 22 para mantener TypeScript estricto en Vitest y Playwright. Prettier usa `endOfLine: auto` para que `format:check` sea estable con clones Windows configurados con `core.autocrlf`, sin cambiar el formato semántico del código.

## ADR-006 — Colecciones institucionales vacías antes que identidades ficticias

**Estado:** aceptado.

Las colecciones de personas se modelan vacías hasta recibir datos oficiales. No se crean nombres, cargos, biografías, fotografías ni enlaces de demostración para representar integrantes reales.

## ADR-007 — Prensa solo con fuentes verificables

**Estado:** aceptado.

La colección de prensa permanece vacía hasta contar con apariciones reales. Cada entrada requiere medio, fecha y URL pública verificable; no se crean menciones de demostración.

## ADR-008 — CMS diferido hasta tener responsable operativo

**Estado:** aceptado temporalmente.

El repositorio local seguirá siendo la fuente activa. La integración con un CMS se retomará cuando el equipo designe quién administrará credenciales, permisos, publicación y continuidad del servicio.

## ADR-009 — Canonical solo con dominio público confirmado

**Estado:** aceptado.

El layout genera títulos y metadatos Open Graph/Twitter desde una única fuente. Las etiquetas `canonical` y `og:url` solo se publican cuando `PUBLIC_SITE_URL` contiene una URL HTTPS válida; así el prototipo no declara `localhost` ni un dominio de ejemplo como URL oficial.

## ADR-010 — El prototipo no permite indexación

**Estado:** aceptado.

`robots.txt` bloquea el rastreo mientras `PUBLIC_PROTOTYPE` esté activo o falte un dominio público válido. En producción permite el rastreo y anuncia un sitemap generado desde las rutas institucionales y los slugs del repositorio de contenido, sin mantener una lista editorial duplicada.

## ADR-011 — Imagen social editorial sin wordmark inventado

**Estado:** aceptado temporalmente.

La vista previa social usa una composición abstracta original en carbón y rosa, generada con ImageGen y sin texto ni logos inventados. Open Graph y Twitter reciben una URL absoluta solo cuando existe `PUBLIC_SITE_URL`; la pieza puede sustituirse por material oficial sin cambiar el contrato de metadatos.

## ADR-012 — Presupuesto de 750 KB para la imagen social

**Estado:** aceptado.

La auditoría del build mostró HTML y CSS pequeños y ningún bundle JavaScript cliente independiente; la imagen social era el único recurso dominante con 2 MB. Se conserva como PNG de 1731 × 909, recomprimido a menos de 750 KB, y una prueba impide que futuras sustituciones excedan ese presupuesto.

## ADR-013 — El countdown no es una región viva por segundo

**Estado:** aceptado.

Los valores del contador usan `role="timer"`, cuyo contenido se consulta bajo demanda y no interrumpe al lector de pantalla en cada actualización. Solo el mensaje de estado usa `role="status"` y `aria-atomic="true"` para anunciar una fecha inválida. Cuando la convocatoria está cerrada, Inicio omite por completo el contador, su etiqueta y cualquier mensaje de cierre.

## ADR-014 — El menú móvil expone y sincroniza su estado

**Estado:** aceptado.

El control del menú conserva el elemento nativo `details/summary`, identifica el panel con `aria-controls` y sincroniza `aria-expanded` y su nombre accesible. Escape cierra el menú y devuelve el foco al control para mantener un recorrido de teclado predecible.

## ADR-015 — La auditoría de enlaces del build es determinista

**Estado:** aceptado.

`npm run verify` audita después del build los destinos internos, fragmentos, protocolos externos y la protección de enlaces que abren pestañas nuevas. La disponibilidad remota se comprobará cuando existan URLs oficiales, para no introducir fallos de red inestables en la verificación local o en CI.

## ADR-016 — Netlify y Decap CMS para la primera operación editorial

**Estado:** aceptado temporalmente.

La primera publicación usará el plan gratuito de Netlify con su subdominio `netlify.app`, y Decap CMS con Identity y Git Gateway en modo de invitación. Los editores administran archivos JSON desde `/admin/` sin tocar código ni recibir acceso directo a GitHub. La solución conserva el sitio estático, evita una base de datos y permite transferir el contenido junto con el repositorio.

El límite mensual de créditos de Netlify se vigilará y los cambios editoriales se agruparán. Si el volumen supera el plan gratuito, se reevaluará el hosting sin cambiar los modelos de contenido ni los componentes.

## ADR-017 — El contenido editorial se valida al leerlo

**Estado:** aceptado.

Los archivos generados por Decap CMS se validan antes de exponerlos al repositorio de contenido. Una entrada incompleta se omite del build en lugar de derribar todo el despliegue, mientras los campos necesarios también se marcan explícitamente como obligatorios en el panel. Las pruebas aceptan colecciones vacías o con contenido válido para no bloquear futuras publicaciones reales.

## ADR-018 — Una noticia por archivo con slug automático

**Estado:** aceptado.

Noticias usa una colección de carpeta de Decap CMS en `content/news/`, fuera del directorio reservado por Astro para sus colecciones. Cada publicación se guarda como un JSON independiente y su ruta se deriva del nombre generado con fecha y título (`{{fields.publishedAt}}-{{slug}}`). Los editores ya no escriben el slug, dos noticias no pueden compartir la misma ruta de archivo y las ediciones simultáneas dejan de competir por un único `news.json`.

## ADR-019 — Un evento por archivo con slug automático

**Estado:** aceptado.

Eventos usa una colección de carpeta de Decap CMS en `content/events/`. Cada evento se guarda como un JSON independiente y su ruta se deriva del nombre generado con fecha y título (`{{fields.date}}-{{slug}}`). Los editores ya no escriben el slug y las ediciones de eventos distintos no modifican un archivo compartido. La fecha usa el widget nativo `datetime` con la hora desactivada y se persiste como `YYYY-MM-DD`, porque Decap CMS no incluye un widget nativo llamado `date`.

## ADR-020 — Los JSON administrados por Decap no pasan por el gate estilístico

**Estado:** aceptado.

Los archivos JSON de content/ y src/content/ son serializados por Decap CMS y pueden diferir del estilo de Prettier sin dejar de ser válidos. Se excluyen de format:check para que una diferencia puramente estilística no bloquee el despliegue; su sintaxis sigue siendo comprobada por el build y su forma por los parsers y pruebas de contenido.

Noticias usa el mismo widget datetime sin hora que Eventos y persiste publishedAt como YYYY-MM-DD. Así, Decap exige y conserva la fecha necesaria para generar el nombre del archivo y publicar la entrada.

## ADR-021 — Multimedia del hero administrable y con movimiento seguro

**Estado:** aceptado.

La portada permite elegir desde Decap entre ningún fondo, una imagen o un video local subido a `public/uploads`. El video usa una imagen de portada opcional, carga solo metadatos y no se reproduce cuando el usuario prefiere movimiento reducido. La animación decorativa usa una única esfera difuminada de gran tamaño que aparece y desaparece en tres zonas durante un ciclo de veinticuatro segundos. Cada cambio amplio de posición sucede cuando la luz está apagada y, mientras está visible, solo conserva una deriva mínima para producir una respiración lenta del fondo sin recorridos perceptibles ni saltos. El campo estrellado combina 65 estrellas principales con 220 puntos profundos generados de forma determinista en posiciones, tamaños, tonos y luminosidades diferentes, evitando mosaicos o cuadrículas visibles sin depender de imágenes externas. Solo una parte de esas estrellas titila y cada una usa un ritmo y desfase distinto. Las tres profundidades aplican un parallax progresivo de hasta nueve píxeles al mover el puntero y veintidós al desplazarse por la portada. Todas las capas son decorativas, no exponen contenido semántico y el movimiento se desactiva con `prefers-reduced-motion`.

## ADR-022 — Imágenes editoriales locales con texto alternativo

**Estado:** aceptado.

Eventos y noticias pueden publicar una imagen principal subida por Decap, visible tanto en la tarjeta como en el detalle. Cada imagen editorial exige una descripción accesible y solo se aceptan rutas locales de `public/uploads` o `public/brand`; una configuración incompleta se omite junto con la entrada para no publicar contenido visual sin contexto. Equipo conserva su fotografía individual con texto alternativo derivado del nombre.

## ADR-023 — LEAD Americas como enlace institucional administrable

**Estado:** aceptado.

La navegación muestra un botón externo hacia LEAD Americas en escritorio y móvil. Su URL vive en la configuración editorial, se valida como HTTPS y se abre en una pestaña nueva sin conceder acceso a la página de origen.

## ADR-024 — Contacto mediante Netlify Forms

**Estado:** aceptado.

Inicio y Alianzas terminan con el mismo formulario estático detectado por Netlify Forms, con campo trampa contra automatizaciones y página propia de confirmación. En Alianzas, el CTA navega directamente a ese formulario en lugar de depender de una URL externa vacía. La entrega a `leadunmsm@gmail.com` se configura como notificación del formulario en Netlify, evitando un backend, credenciales o servicios adicionales dentro del repositorio.

## ADR-025 — Popups editoriales limitados y descartables por sesión

**Estado:** aceptado.

Decap permite añadir, ordenar, activar y eliminar avisos con una página objetivo, demora, imagen y CTA opcionales. Las imágenes se restringen a archivos locales y exigen una descripción accesible. Solo se muestra el primer aviso activo que coincide con la ruta; al cerrarlo queda descartado durante la sesión para evitar interrupciones repetidas. Los enlaces se restringen a rutas internas o HTTPS y el diálogo nativo conserva foco, teclado y cierre con Escape.

## ADR-026 — Inicio compuesto por secciones tipadas y reordenables

**Estado:** aceptado.

Inicio incorpora una lista editorial de secciones permitidas: Eventos, Noticias, Equipo y Alianzas. Decap permite añadirlas, eliminarlas, ordenarlas y ocultarlas; el parser descarta tipos desconocidos y duplicados. Los bloques reutilizan las colecciones existentes y conservan textos introductorios editables, evitando un constructor de páginas arbitrario difícil de mantener.

## ADR-027 — Retiro de la experiencia “Tu perfil”

**Estado:** aceptado.

La navegación, la portada, el CMS, el sitemap y la ruta pública dejan de exponer el test “Tu perfil”. También se eliminan su componente, datos, lógica y pruebas exclusivas para evitar mantener una funcionalidad fuera del alcance actual del producto.

## ADR-028 — El panel solo expone controles editoriales confiables

**Estado:** aceptado.

Métricas y Prensa se retiran de Decap porque el equipo no observa una correspondencia confiable entre esas ediciones y la página Nosotros. Los datos locales permanecen desacoplados para no alterar la vista pública; podrán volver al panel cuando su flujo de edición tenga una prueba visible y estable. El formulario de contacto tampoco publica el correo destinatario: esa dirección vive únicamente en las notificaciones privadas de Netlify.

## ADR-029 — El contenido público no expone notas internas

**Estado:** aceptado.

Los encabezados de Eventos, Noticias, Nosotros y Alianzas usan lenguaje institucional dirigido al visitante. Se retiran de Nosotros y Alianzas los bloques estáticos que describían objetivos de implementación, copy provisional o categorías sin contenido real; la página solo muestra información pública útil y colecciones que sí corresponden con una fuente editorial comprobable.

## ADR-030 — Los pilares relacionan estructura, integrantes y eventos

**Estado:** aceptado.

LEAD UNMSM se modela como el único chapter del sitio y sus áreas operativas como pilares editoriales estables. El Consejo Ejecutivo se obtiene de los cargos de Presidencia, Vicepresidencia y Chief of Staff; las direcciones y demás integrantes se relacionan con un pilar mediante su slug. Los eventos aceptan varios pilares responsables para representar actividades colaborativas, mientras una lista vacía identifica una actividad institucional.

Nosotros funciona como mapa de la organización y cada pilar tiene una página que reúne su propósito, dirección, integrantes y eventos relacionados. Eventos conserva la agenda global y reutiliza las mismas relaciones para filtrar y enlazar contenidos. Los periodos y estados activos permiten realizar el relevo anual sin borrar el historial ni duplicar datos entre páginas.

## ADR-031 — Inscripción a eventos y postulación son acciones independientes

**Estado:** aceptado.

El botón de un evento depende solo de su formulario y de su fecha; el estado de la convocatoria general ya no lo bloquea. Inicio muestra “Postula a LEAD” cuando la convocatoria está abierta y tiene un formulario válido, y lo retira al vencer el plazo. Un plazo sin zona horaria se interpreta en hora de Lima y uno sin hora vale hasta el final de ese día.

## ADR-032 — El estado y el orden de los eventos se derivan de su fecha

**Estado:** aceptado.

Un evento “próximo” pasa a “finalizado” cuando termina su fecha en Lima, aunque nadie lo edite. Se calcula al compilar y se corrige en el navegador si el evento terminó después del último despliegue. Los próximos se ordenan del más cercano al más lejano; los anteriores y las noticias, del más reciente al más antiguo. La hora es opcional y, sin hora de fin, el calendario recibe un evento de día completo para no inventar su duración.

## ADR-033 — Un campo opcional vacío equivale a no tenerlo

**Estado:** aceptado; amplía ADR-017.

Los campos vaciados en el CMS se eliminan antes de validar, por lo que ya no ocultan la entrada completa. Un horario o un enlace de LinkedIn inválido se retira sin ocultar el evento o a la persona. Cuando una entrada sí debe omitirse, el build escribe una advertencia `[contenido]` con el archivo y los campos por revisar.

## ADR-034 — La web solo muestra cargos ocupados

**Estado:** aceptado; ajusta ADR-030.

Nosotros omite los cargos sin titular en lugar de repetir “Por anunciar”. El Consejo Ejecutivo aparece cuando tiene al menos una persona activa.

## ADR-035 — Las pruebas de interfaz usan también contenido de ejemplo

**Estado:** aceptado.

`npm run build:fixture` compila el sitio con `tests/fixtures` en `dist-fixture/`, que nunca se publica. Así se prueban eventos, equipo, aliados, popups y convocatoria aunque el contenido real esté vacío, y una edición editorial no altera esas pruebas.

## ADR-036 — Panel con versión fija y cabeceras de seguridad

**Estado:** aceptado.

Decap CMS se carga en una versión exacta con hash de integridad; actualizarlo exige cambiar ambos valores. Netlify publica cabeceras contra iframes externos, detección de tipos y envío de formularios a terceros. La política no restringe todavía los scripts porque el sitio usa scripts y estilos en línea. Netlify, CI y desarrollo usan Node 22 desde `.nvmrc`.

**Pendiente:** Netlify declara obsoleto Git Gateway y solo corregirá fallos graves de seguridad. Antes de sumar editores hay que decidir su reemplazo.

## ADR-037 — Rediseño “seis hilos”

**Estado:** aceptado; reemplaza el fondo azul noche y las estrellas de la portada, y adelanta la Fase 7 por pedido expreso del responsable del proyecto.

Una cinta entra en la portada y se abre en un hilo por pilar, con su nombre y enlace. Representa el mensaje “nuestros pilares, un mismo propósito” y toma la forma del isotipo sin modificarlo. El color de cada hilo depende del orden del pilar y lo acompaña en Nosotros, su página, los filtros y los eventos. La cantidad de hilos sigue al CMS.

La base vuelve a carbón y rosa, como pide `AGENTS.md`. El campo rosa claro se reserva para invitar a escribir. Se retiran los rótulos sobre los títulos, también del CMS, porque repetían el contenido. El interruptor de animación de Inicio controla ahora el despliegue de la cinta, que ocurre una vez y respeta el movimiento reducido.

**Dependencia:** `@fontsource-variable/archivo` (licencia OFL). Aloja la tipografía en el sitio, sin peticiones a terceros; el archivo principal pesa unos 103 KB.

**Pendiente:** la validación con 5–8 personas de `docs/producto/plan-de-pruebas-con-usuarios.md` no se ha hecho.

## ADR-038 — Los editores entran con su cuenta de GitHub

**Estado:** aceptado; reemplaza Identity y Git Gateway de ADR-016 y resuelve el pendiente de ADR-036.

Netlify declaró obsoleto Git Gateway. Decap pasa a su conexión directa con GitHub y Netlify se limita a completar el inicio de sesión. Contenido, formularios y flujo editorial no cambian.

El costo es que cada editor necesita una cuenta de GitHub con permiso de escritura en el repositorio. A cambio, cada cambio queda a nombre de su autor y el relevo anual se resuelve en un solo lugar. El panel pide el permiso `public_repo`, suficiente mientras el repositorio sea público.

**Pendiente:** proteger `main` para exigir las pruebas antes de fusionar, comprobando que no impida publicar desde el panel.

## ADR-039 — Sveltia CMS reemplaza a Decap

**Estado:** aceptado; reemplaza el panel de ADR-016 y ADR-036. El acceso de ADR-038 se mantiene.

El panel de Decap resultaba incómodo. Sveltia usa los mismos archivos, el mismo acceso con GitHub y el mismo flujo de borradores, y permite aplicar la marca, ordenar el menú como la web, mostrar vistas previas propias y ocultar campos que no corresponden. También reduce las fotos al subirlas. Se descartó Pages CMS: invita por correo sin cuenta de GitHub, pero cada guardado publica sin revisión y consume un despliegue.

El flujo queda en dos estados, borrador y listo para publicar. Se desactivan bancos de imágenes, enlaces externos y generación de imágenes porque la web solo admite archivos propios. El panel no guarda los campos ocultos; la configuración general admite que falten.

**Costo:** las vistas previas son una copia aproximada del diseño y se mantienen a mano. Sveltia recomienda usar siempre su última versión; aquí se fija con hash de integridad, como en ADR-036, y hay que actualizarla periódicamente.

**Dependencia:** `yaml` (solo desarrollo, ya presente de forma indirecta). Permite que las pruebas lean la configuración por su estructura.

## ADR-040 — Una sola carpeta de contenido y documentación por temas

**Estado:** aceptado.

El contenido estaba repartido entre `content/` y `src/content/`. Ahora todo vive en `content/`, fuera del código, y `content/general/` reúne los archivos únicos. La documentación se agrupa por temas, sin numeración. Se retiran los scripts y la guía para crear el repositorio, que ya cumplieron su función; siguen en el historial de Git.

## ADR-041 — Retirar Métricas, Prensa y los documentos históricos

**Estado:** aceptado; cierra lo que quedaba de Métricas y Prensa tras su retiro del panel.

Ninguna página usaba esas dos colecciones ni podían editarse. Se eliminan sus datos, modelos y funciones. Si vuelven a hacer falta, se añaden junto con la sección que las muestre; la regla de ADR-007 sobre fuentes verificables sigue vigente. Una prueba avisa si algún archivo de `content/general` queda sin edición en el panel.

También se retira `docs/archivo`. Sus pendientes vigentes pasan a `docs/producto/estado.md`; el resto sigue en el historial de Git.

## ADR-042 — Preparar la publicación en Cloudflare

**Estado:** aceptado. La web, el acceso, un borrador y el formulario se probaron en Cloudflare (`docs/guias/cloudflare.md`). La convivencia con Netlify termina en ADR-043.

Netlify limita las publicaciones mensuales y resuelve también el acceso y el formulario. Cloudflare admite más publicaciones gratuitas. Se eligió Workers en lugar de Pages porque Cloudflare lo recomienda para proyectos nuevos y permite servir la web y el acceso desde un solo proyecto. A cambio, un dominio propio tendrá que administrarse en Cloudflare.

- **Acceso:** `worker/index.ts` sigue el protocolo del autenticador de Sveltia, reducido a esta web: solo entrega el acceso a su propio origen, usa estado y PKCE, y renueva los accesos vencidos. Se escribió aquí, en lugar de desplegar el autenticador aparte, para no mantener un segundo proyecto. Es código sensible y cualquier cambio exige sus pruebas.
- **Permisos:** una GitHub App instalada solo en este repositorio reemplaza a la OAuth App, que alcanzaba todos los repositorios públicos de cada editor.
- **Formulario:** un botón abre un formulario de Google. Es gratis, el equipo ya lo usa para inscripciones y se cambia desde el panel; a cambio, la persona sale de la web y ve el diseño de Google. Sin enlace se mantiene el formulario propio, que solo funciona en Netlify; en Cloudflare se ofrecen Instagram y LinkedIn para no perder mensajes.
- **Convivencia:** el mismo código funciona en ambos servicios. `public/_headers` reemplaza las cabeceras de `netlify.toml`.

`wrangler` se ejecuta con versión fija desde `npm run deploy:cloudflare` y no se añade como dependencia: solo lo usa Cloudflare al publicar.

## ADR-043 — Retirar Netlify

**Estado:** aceptado; reemplaza lo relativo a Netlify de ADR-016, ADR-024, ADR-038 y ADR-042.

La dirección de Netlify nunca se difundió ni recibió mensajes, así que no hace falta redirigirla. Se eliminan `netlify.toml`, su acceso al panel, el formulario propio, sus asuntos y la página de confirmación. Sin enlace de Google Forms, el contacto ofrece Instagram y LinkedIn.

## ADR-044 — Aviso de privacidad

**Estado:** aceptado.

`/privacidad` informa lo que pide el artículo 18 de la Ley N.° 29733 y se enlaza junto al botón de contacto y en el pie. El texto vive en la página, no en el panel, porque describe cómo funciona la web y debe cambiar junto con ella: por ejemplo, al añadir analítica, otro formulario o correo.

**Pendiente de LEAD UNMSM:** revisión legal, domicilio del responsable, plazo concreto de conservación y registro del banco de datos ante la autoridad.

## ADR-045 — Astro 7 y Vitest 5

**Estado:** aceptado.

Corrige las alertas críticas de `npm audit`. Astro se fija en 7.3: es la última serie que admite Node 22.12; las siguientes exigen 22.22 o posterior. `compressHTML: true` conserva los espacios entre palabras, que el valor nuevo elimina.

**Pendiente:** quedan cinco alertas en `svgo` y sus dependencias, que solo actúan al compilar y sobre archivos propios. Las corrige Astro 7.5, que exige Node 22.23.4: antes hay que actualizar Node en los equipos de quienes desarrollan.
