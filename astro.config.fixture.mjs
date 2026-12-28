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
        // Estos archivos usan el contenido real; lo demás, los ejemplos.
        {
          find: /^@content\/general\/(contact|home|metrics|press)\.json$/,
          replacement: `${path('./content/general')}/$1.json`,
        },
        { find: '@content', replacement: path('./tests/fixtures/content') },
      ],
    },
  },
});
