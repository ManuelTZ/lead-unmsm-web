# Estado por fase

Este archivo se actualiza al cerrar cada PR.

| Fase           | Estado                                                                                                              | Gate principal                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 0. Fundaciones | 2026-08-15: `npm run verify` y CI del PR #1 verdes; repositorio sincronizado con GitHub                             | `npm run verify`                |
| 1. Navegación  | 2026-08-15: seis rutas y encabezados principales verificados en desktop y móvil                                     | E2E desktop + móvil             |
| 2. Eventos     | 2026-08-30: estado vacío oficial y colección CMS listos; falta recibir el primer evento                             | unit + E2E; CTA real pendiente  |
| 3. Countdown   | 2026-08-30: comunica convocatoria cerrada; apertura y fechas quedan administrables                                  | Vitest + E2E; fecha pendiente   |
| 4. Perfil      | Retirado del producto (ADR-027)                                                                                     | —                               |
| 5. Noticias    | 2026-08-30: estado vacío oficial y colección CMS listos; falta la primera publicación                               | unit + E2E; contenido pendiente |
| 6. CMS         | 2026-12-27: Sveltia, contenido JSON y Cloudflare configurados; falta validar una publicación real (ADR-039)         | unit + E2E; alta externa        |
| 7. UX/UI final | 2026-08-17: salto por teclado y página actual accesible en desktop/móvil; validación UX pendiente                   | E2E; investigación pendiente    |
| 8. Lanzamiento | 2026-08-30: SEO, accesibilidad, enlaces y Cloudflare preparados; la web está publicada como prototipo y sin indexar | unit + E2E; checklist pendiente |
| 9. Handover    | 2026-08-30: guía de Cloudflare y del panel creada; falta registrar propietarios y realizar transferencia            | documentación + accesos         |

## Regla de actualización

Al cerrar un PR, reemplaza el estado de la fase correspondiente por una nota concreta, por ejemplo:

> 2026-08-15 — Fase 2.1: listado de eventos conectado a datos reales; unit + E2E verdes. Pendiente detalle.

No marques una fase completa si su gate tiene pruebas rojas o datos demo que deberían ser reales.

## Pendientes conocidos

- **Contenido real:** fotos, integrantes, aliados y formas de colaboración.
- **Aviso de privacidad:** publicado en `/privacidad`; falta la revisión legal de LEAD UNMSM (ADR-044).
- **Pruebas con usuarios:** falta hacer el [plan](plan-de-pruebas-con-usuarios.md).
- **Actualización de herramientas:** Astro 7 y Vitest 5, que corrigen alertas de `npm audit` en dependencias de desarrollo.
- **Política de scripts (CSP):** requiere retirar los scripts y estilos en línea.
