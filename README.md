<p align="center">
  <img src="public/brand/lead-mark.png" alt="Isotipo de LEAD" width="120" />
</p>

<h1 align="center">LEAD UNMSM</h1>

<p align="center">Web institucional de LEAD en la Universidad Nacional Mayor de San Marcos.</p>

<p align="center">
  <a href="https://lead-unmsm.netlify.app">Ver la web</a> ·
  <a href="docs/README.md">Documentación</a> ·
  <a href="CONTRIBUTING.md">Cómo contribuir</a>
</p>

<p align="center">
  <a href="https://github.com/ManuelTZ/lead-unmsm-web/actions/workflows/ci.yml"><img src="https://github.com/ManuelTZ/lead-unmsm-web/actions/workflows/ci.yml/badge.svg?branch=main" alt="Estado de las pruebas" /></a>
</p>

![Portada de la web de LEAD UNMSM](docs/imagenes/portada.png)

Presenta los pilares, el equipo, los eventos y las noticias del chapter, y recibe mensajes de estudiantes y aliados. El equipo actualiza el contenido desde un panel, sin tocar código.

> **Estado:** prototipo publicado y sin indexar. Faltan el contenido definitivo y la aprobación de los textos. Ver [estado por fase](docs/producto/estado.md).

## Empezar

Necesitas Git y Node.js 22.

```bash
git clone https://github.com/ManuelTZ/lead-unmsm-web.git
cd lead-unmsm-web
npm install
npm run dev
```

Abre `http://localhost:4321`.

## Estructura

```text
content/            Lo que se lee en la web; se edita desde el panel
├── events/         Eventos
├── news/           Noticias
├── members/        Equipo
├── pillars/        Pilares
└── general/        Portada, contacto, aliados, avisos y datos del sitio
public/             Archivos que se sirven tal cual
├── admin/          Panel de contenido
└── brand/          Logos
src/                Código de la web
├── pages/          Una ruta por archivo
├── components/     Piezas de la interfaz
├── layouts/        Plantilla común
├── styles/         Colores, tipografía y estilos
├── data/           Lee, valida y ordena el contenido
├── services/       Acceso al contenido desde las páginas
├── models/         Tipos de datos
├── lib/            Funciones con sus pruebas
└── config/         Configuración del sitio
worker/             Acceso al panel en Cloudflare
tests/              Pruebas en el navegador y contenido de ejemplo
scripts/            Comprobaciones automáticas
docs/               Documentación
```

## Comandos

| Comando            | Qué hace                                                  |
| ------------------ | --------------------------------------------------------- |
| `npm run dev`      | Abre la web en local                                      |
| `npm run build`    | Genera la web en `dist/`                                  |
| `npm run verify`   | Revisa formato, tipos, pruebas unitarias, build y enlaces |
| `npm run test:e2e` | Prueba la web en un navegador, en escritorio y móvil      |
| `npm run format`   | Da formato a los archivos                                 |

`test:e2e` necesita un navegador: instálalo una vez con `npx playwright install chromium`.

## Cómo se publica

1. Alguien guarda un borrador en el [panel](https://lead-unmsm.netlify.app/admin/) o abre un pull request.
2. Otra persona lo revisa y lo publica en `main`.
3. Netlify ejecuta `npm run verify` y actualiza la web. Si algo falla, sigue en línea la versión anterior.

## Tecnología

[Astro](https://astro.build) y TypeScript para la web, [Sveltia CMS](https://sveltiacms.app) para el panel, [Vitest](https://vitest.dev) y [Playwright](https://playwright.dev) para las pruebas y [Netlify](https://www.netlify.com) para publicar. No usa base de datos.

## Marca

El nombre y los logos pertenecen a LEAD. Sus reglas de uso están en [public/brand](public/brand/README.md).
