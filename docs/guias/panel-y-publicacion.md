# Panel de contenido y publicación

La web se publica en Cloudflare: <https://lead-unmsm.lead-unmsm.workers.dev>. El contenido se administra desde [/admin/](https://lead-unmsm.lead-unmsm.workers.dev/admin/) con [Sveltia CMS](https://sveltiacms.app/) y queda versionado en GitHub. Los editores usan formularios y no tocan código; entran con su cuenta de GitHub, que debe ser colaboradora del repositorio.

La configuración de Cloudflare y del acceso está en [Cloudflare](cloudflare.md).

## Qué pueden administrar

- nombre, descripción y redes sociales;
- estado, formulario y fecha de una convocatoria;
- portada;
- eventos y enlaces de inscripción;
- noticias;
- estructura ejecutiva, pilares, integrantes y alianzas;
- popups con imagen opcional;
- fotografías y otros archivos subidos a `public/uploads`.

## Acceso de editores con GitHub

1. La persona crea una cuenta personal de GitHub con verificación en dos pasos. Conviene que active **Keep my email addresses private** en la configuración de correo.
2. En el repositorio, abrir **Settings → Collaborators → Add people** e invitarla.
3. Acepta la invitación, entra en `/admin/` y pulsa el botón de GitHub.

Cada persona usa su propia cuenta. Un colaborador puede escribir en todo el repositorio, no solo en el contenido. Al dejar el equipo se le retira de **Collaborators**; sus publicaciones se conservan.

El repositorio es público: los borradores también se pueden ver en GitHub.

No guardar contraseñas, tokens ni accesos dentro del repositorio.

## Flujo editorial

1. El editor entra en `/admin/` con GitHub.
2. Crea o modifica contenido. Portada, Eventos y Noticias muestran una vista previa con el diseño de la web.
3. Al guardar queda un **borrador**: un pull request en GitHub que no cambia la web.
4. Otra persona lo revisa, lo pasa a **listo** y lo publica. El panel fusiona el cambio en `main` y Cloudflare reconstruye la web.

## Formulario de contacto

**Escríbenos**, en Inicio y Alianzas, abre un formulario de Google. Su enlace se cambia desde **Alianzas → Formulario de contacto**; las preguntas y los avisos por correo, en Google Forms. Sin enlace, la web ofrece Instagram y LinkedIn.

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
- propietario de la cuenta de Cloudflare y de la GitHub App;
- editores agregados como colaboradores en GitHub;
- correo de recuperación y proceso de relevo anual.

Referencia oficial: [Sveltia con GitHub](https://sveltiacms.app/en/docs/backends/github).
