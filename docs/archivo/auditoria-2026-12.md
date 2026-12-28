# Auditoría de diciembre de 2026

> Documento histórico. Explica cómo se llegó hasta aquí y puede no coincidir con el estado actual.

Alcance: repositorio completo, incluidos los cambios sin commit de pilares y equipo. Se usaron las listas de revisión de audit-suite, OWASP Security Audit y Design, adaptadas a un sitio Astro estático sin backend propio.

## Veredicto

Aprobado con cambios. La arquitectura estática es adecuada; los fallos estaban en estados que el contenido real, todavía vacío, no permitía ver.

## Corregido

| Área          | Problema                                                               | Solución                                              |
| ------------- | ---------------------------------------------------------------------- | ----------------------------------------------------- |
| Conversión    | La convocatoria cerrada bloqueaba la inscripción a eventos             | Acciones independientes (ADR-031)                     |
| Conversión    | La convocatoria abierta no tenía botón para postular                   | Botón en Inicio, retirado al cerrar                   |
| Contenido     | Un campo opcional vacío ocultaba la entrada sin aviso                  | Limpieza previa y advertencia en el build (ADR-033)   |
| Contenido     | Eventos vencidos como próximos; noticias en orden inverso              | Estado y orden por fecha (ADR-032)                    |
| Contenido     | Los aliados del CMS no se mostraban                                    | Lista en Alianzas                                     |
| Interacción   | Los filtros por pilar no ocultaban las tarjetas                        | Regla global para `[hidden]`                          |
| Interacción   | Popup de demostración publicado; su enlace no cerraba el aviso         | Desactivado; el enlace cierra y navega                |
| UX            | Agenda vacía con filtros, pilares sin salida y “Por anunciar” repetido | Estados vacíos con acción y cargos ocupados (ADR-034) |
| UX            | Eventos sin hora ni calendario                                         | Horario opcional y Google Calendar                    |
| SEO           | Eventos y noticias compartían la misma imagen social                   | Usan su propia imagen                                 |
| Accesibilidad | Varios enlaces “LinkedIn” idénticos para lectores de pantalla          | Incluyen el nombre de la persona                      |
| Seguridad     | Panel desde CDN sin versión exacta; enlaces `javascript:` en LinkedIn  | Versión con hash; solo dominios de LinkedIn           |
| Seguridad     | Sin cabeceras de protección                                            | Cabeceras en `netlify.toml` (ADR-036)                 |
| Operación     | Node distinto en Netlify y CI; CI no revisaba enlaces                  | `.nvmrc` común; CI ejecuta `verify`                   |
| Estructura    | Validadores duplicados, `features.ts` y `robots.txt` estático sin uso  | `src/lib/contentFields.ts`; archivos retirados        |

## Pendiente

1. **Reemplazo de Git Gateway.** Resuelto en código por ADR-038; falta crear la OAuth App y activarla en Netlify.
2. **Astro 7 y Vitest 5.** Quedan 12 alertas de `npm audit` en herramientas de desarrollo que solo se resuelven con cambios de versión mayor.
3. **Aviso de privacidad del formulario.** Recoge nombre y correo; el texto debe aprobarlo LEAD UNMSM.
4. **Contenido real.** Fotos, cifras verificables, integrantes, aliados y formas de colaboración.
5. **Validación con 5–8 usuarios** antes del rediseño de la Fase 7.
6. **Política de scripts (CSP).** Requiere retirar los scripts y estilos en línea.
