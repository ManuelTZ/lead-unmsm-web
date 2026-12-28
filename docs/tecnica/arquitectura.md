# Arquitectura

## Decisión base

Astro + TypeScript, salida estática.

```text
Equipo editorial
      │
      ▼
  Sveltia CMS
      │
      ▼
ContentRepository ───────► Astro ───────► archivos estáticos ───────► CDN
      ▲                       │
      │                       ├── countdown (cliente)
JSON en Git                   └── popups editoriales (cliente)
```

## Por qué separar `ContentRepository`

Los componentes no deberían saber si el contenido viene de archivos locales, Sanity u otra fuente. Así se puede validar el producto antes de añadir un servicio externo y luego migrar tipo de contenido por tipo de contenido.

## Capas

- `src/pages`: rutas.
- `worker`: acceso al panel cuando la web se publica en Cloudflare.
- `src/components`: UI reutilizable.
- `content`: contenido editable en JSON. Eventos, noticias, equipo y pilares tienen un archivo por entrada; `content/general` reúne portada, contacto, aliados, avisos y datos del sitio.
- `src/data`: lectura, validación y orden del contenido.
- `src/models`: tipos de dominio.
- `src/services/content`: acceso a contenido.
- `src/lib`: lógica pura testeable.
- `src/config`: configuración de sitio y features.
- `src/styles`: tokens y CSS global.

## Backend

No hay backend en MVP. Si aparece una función que realmente necesita persistencia/autenticación, crear un ADR en `docs/tecnica/decisiones.md` antes de introducirla.

## CMS

Sveltia CMS edita los JSON del repositorio (ver ADR-039). Un cambio de CMS se hace por adaptador. No importar SDK del CMS dentro de componentes visuales.
