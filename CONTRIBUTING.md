# Cómo contribuir

Si solo quieres publicar una noticia o un evento, no necesitas esta guía: usa el [panel](docs/guias/panel-y-publicacion.md).

## Preparar el proyecto

Necesitas Git y Node.js 22.

```bash
git clone https://github.com/ManuelTZ/lead-unmsm-web.git
cd lead-unmsm-web
npm install
npx playwright install chromium
npm run dev
```

La web queda en `http://localhost:4321`. El archivo `.env` es opcional; `.env.example` muestra las variables disponibles.

## Hacer un cambio

1. Parte de `main` actualizado y crea una rama corta.

   ```bash
   git switch main
   git pull
   git switch -c feat/filtro-de-eventos
   ```

2. Haz un solo cambio, con la prueba que lo demuestra.
3. Comprueba el resultado.

   ```bash
   npm run verify
   npm run test:e2e
   ```

4. Sube la rama y abre un pull request. Fusiónalo solo si CI está en verde.
5. Elimina la rama después de fusionarla.

## Nombres

| Prefijo     | Para qué                                  |
| ----------- | ----------------------------------------- |
| `feat/`     | Una función nueva                         |
| `fix/`      | Una corrección                            |
| `docs/`     | Solo documentación                        |
| `refactor/` | Reorganizar sin cambiar el comportamiento |
| `chore/`    | Mantenimiento                             |

Los commits usan los mismos prefijos: `feat: añade el filtro de eventos`.

Las ramas `cms/…` las crea el panel para sus borradores. No se editan ni se borran a mano.

## Reglas

- No subas contraseñas, tokens ni datos personales. El repositorio es público.
- No publiques cifras, eventos ni integrantes inventados.
- Justifica cada dependencia nueva.
- Anota las decisiones importantes en [decisiones](docs/tecnica/decisiones.md).

[`AGENTS.md`](AGENTS.md) contiene las mismas reglas en detalle para asistentes de programación.
