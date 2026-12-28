import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  // El valor nuevo de Astro 7 une palabras separadas por un salto de línea.
  compressHTML: true,
  vite: {
    resolve: {
      alias: { '@content': fileURLToPath(new URL('./content', import.meta.url)) },
    },
  },
});
