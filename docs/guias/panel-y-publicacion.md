# Netlify + panel de contenido (Sveltia CMS)

La web está preparada para publicarse como sitio estático en Netlify y administrarse desde `/admin/` con [Sveltia CMS](https://sveltiacms.app/). El contenido queda versionado en GitHub, pero los editores usan formularios y no necesitan tocar código. Entran con su cuenta de GitHub, que debe ser colaboradora del repositorio.

> La web se publica en Cloudflare: <https://lead-unmsm.lead-unmsm.workers.dev>. El panel está en [/admin/](https://lead-unmsm.lead-unmsm.workers.dev/admin/). Su configuración está en [Mudanza a Cloudflare](mudanza-a-cloudflare.md). Netlify sigue activo durante el cambio; las secciones que lo mencionan dejarán de aplicarse al apagarlo.

## Qué pueden administrar

- nombre, descripción y redes sociales;
- estado, formulario y fecha de una convocatoria;
- portada;
- eventos y enlaces de inscripción;
- noticias;
- estructura ejecutiva, pilares, integrantes y alianzas;
- popups con imagen opcional;
- fotografías y otros archivos subidos a `public/uploads`.

## Activación inicial en Netlify

Esta parte la realiza una sola vez la persona propietaria de las cuentas:

1. Confirmar que el repositorio está en GitHub y que la rama de publicación es `main`.
2. Crear una cuenta en Netlify y elegir **Add new project → Import an existing project**.
3. Conectar el repositorio. Netlify leerá `netlify.toml`, ejecutará `npm run verify` y publicará `dist`.
4. El proyecto usa la dirección confirmada `https://lead-unmsm.netlify.app` mediante `PUBLIC_SITE_URL`.
5. Mantener `PUBLIC_PROTOTYPE=true` hasta aprobar los textos y la revisión final. Lanzar un nuevo deploy después de cualquier cambio de entorno.
6. Configurar el acceso con GitHub, como se explica a continuación.

## Acceso de editores con GitHub

### Configuración, una sola vez

La hace la persona dueña del repositorio y del proyecto de Netlify:

1. En GitHub, abrir **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Completar el nombre (`Panel LEAD UNMSM`), la página principal (`https://lead-unmsm.netlify.app`) y el **Authorization callback URL**: `https://api.netlify.com/auth/done`.
3. Registrar la aplicación, copiar el **Client ID** y generar un **Client secret**.
4. En Netlify, abrir **Project configuration → Security → OAuth → Install provider**, elegir GitHub, pegar ambos valores y guardar.

El secreto se pega solo en Netlify. No va en el repositorio, en un chat ni en un correo.

### Dar acceso a un editor

1. La persona crea una cuenta personal de GitHub con verificación en dos pasos. Conviene que active **Keep my email addresses private** en la configuración de correo.
2. En el repositorio, abrir **Settings → Collaborators → Add people** e invitarla.
3. Acepta la invitación, entra en `/admin/` y pulsa el botón de GitHub.

Cada persona usa su propia cuenta. Un colaborador puede escribir en todo el repositorio, no solo en el contenido. Al dejar el equipo se le retira de **Collaborators**; sus publicaciones se conservan.

El repositorio es público: los borradores también se pueden ver en GitHub.

Git Gateway e Identity ya no se usan: pueden desactivarse en Netlify cuando todos hayan entrado con GitHub.

No guardar contraseñas, tokens de Netlify ni accesos de GitHub dentro del repositorio.

## Flujo editorial

1. El editor entra en `/admin/` con GitHub.
2. Crea o modifica contenido. Portada, Eventos y Noticias muestran una vista previa con el diseño de la web.
3. Al guardar queda un **borrador**: un pull request en GitHub que no cambia la web.
4. Otra persona lo revisa, lo pasa a **listo** y lo publica. El panel fusiona el cambio en `main` y Netlify reconstruye la web.

Los borradores no consumen créditos de despliegue; cada publicación sí.

Conviene agrupar correcciones relacionadas en una publicación. El plan Free usa un límite mensual de créditos y cada despliegue de producción consume créditos.

## Entrega del formulario de contacto

El formulario compartido por Inicio y Alianzas se detecta automáticamente durante el deploy porque usa Netlify Forms; no requiere un backend propio. Después del primer despliegue que incluya el formulario:

1. Entrar al proyecto en Netlify y abrir **Forms**.
2. Seleccionar `contacto-lead-unmsm`.
3. Abrir **Form notifications → Add notification → Email notification**.
4. Configurar `leadunmsm@gmail.com` como destinatario y guardar.
5. Enviar un mensaje de prueba desde el dominio publicado y confirmar recepción y carpeta de spam.

Los asuntos se editan desde **Alianzas → Formulario de contacto**. El destinatario no se muestra en la página y se mantiene exclusivamente en la configuración de notificaciones de Netlify.

## Organización del panel

El menú sigue el orden de la web:

| Grupo              | Contenido                                   |
| ------------------ | ------------------------------------------- |
| Inicio             | Portada: título, botones, fondo y secciones |
| Eventos y noticias | Eventos, Noticias                           |
| Nosotros           | Pilares, Equipo                             |
| Alianzas           | Aliados, Formulario de contacto             |
| Todo el sitio      | Avisos emergentes, Datos generales y redes  |

La barra superior incluye **Ayuda**, con los pasos para el equipo (`public/admin/ayuda.html`). Algunos campos aparecen solo cuando corresponden: por ejemplo, Pilar al elegir Dirección de pilar o Integrante.

En **Portada → Secciones de Inicio** cada bloque puede añadirse, reordenarse, ocultarse o eliminarse, y reutiliza los datos de Eventos, Noticias y Equipo.

Las fotos se convierten a WebP y se reducen a 1600 px al subirlas; ningún archivo puede superar 10 MB. Los bancos de imágenes, los enlaces externos y las imágenes generadas están desactivados porque la web solo admite archivos propios. Los pilares no se eliminan: se desactivan.

### Mantenimiento del panel

- `public/admin/config.yml`: menú, campos y textos de ayuda. `src/lib/cmsConfig.test.ts` comprueba que coincidan con lo que usa la web.
- `public/admin/panel.js` y `vista-previa.css`: vista previa. Es una copia aproximada; si cambia el diseño de la web, se actualiza a mano.
- La versión de Sveltia está fija en `public/admin/index.html` con su hash de integridad. Para actualizarla se cambian ambos y se prueba el panel. Conviene revisarla cada pocos meses.

La estructura de **Nosotros** se administra mediante dos colecciones: **Pilares** y **Equipo**. Cada integrante define su cargo, periodo, orden y, cuando corresponde, el pilar al que pertenece. Presidencia, Vicepresidencia y Chief of Staff se dejan sin pilar y debe existir una sola persona activa en cada cargo; las direcciones e integrantes seleccionan uno. En el periodo se escribe solo el año o rango porque la web añade la palabra “Gestión”. Los eventos pueden asociarse con uno o varios pilares, y esa única relación alimenta tanto la agenda general como las páginas de cada pilar; si no se selecciona ninguno, el evento se considera institucional. Un registro histórico no debe borrarse: se desactiva para conservar el relevo anual sin mostrarlo como equipo vigente.

Los eventos admiten hora de inicio y fin (hora de Lima) y pasan solos a “finalizado” al terminar su fecha. Si una entrada publicada no aparece en la web, busca `[contenido]` en el registro del deploy: indica el archivo y los campos por corregir.

## Antes del lanzamiento indexable

- reemplazar los textos provisionales;
- confirmar el nombre gratuito definitivo o conectar un dominio propio;
- comprobar eventos, formularios, equipo, métricas y fotografías;
- cambiar `PUBLIC_PROTOTYPE` a `false`;
- ejecutar `npm run verify` y `npm run test:e2e`;
- comprobar `/robots.txt`, `/sitemap.xml` y una vista previa social del dominio publicado.

## Transferencia entre equipos

La propiedad debe quedar en cuentas institucionales o transferibles. Registrar fuera de Git:

- propietario de la organización o repositorio de GitHub;
- propietario del equipo y proyecto de Netlify;
- editores agregados como colaboradores en GitHub;
- correo de recuperación y proceso de relevo anual.

Referencias oficiales: [subdominio de Netlify](https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/), [proveedores OAuth](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) y [Sveltia con GitHub](https://sveltiacms.app/en/docs/backends/github).
