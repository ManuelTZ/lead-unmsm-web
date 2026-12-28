import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// Compila el sitio con contenido de ejemplo para probar estados que el contenido real aún no tiene.
export default defineConfig({
  output: 'static',
  outDir: './dist-fixture',
  vite: {
    resolve: {
      alias: [
        // La portada usa el contenido real; lo demás, los ejemplos.
        {
          find: /^@content\/general\/home\.json$/,
          replacement: path('./content/general/home.json'),
        },
        { find: '@content', replacement: path('./tests/fixtures/content') },
      ],
    },
  },
});
