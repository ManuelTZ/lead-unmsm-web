import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  vite: {
    resolve: {
      alias: { '@content': fileURLToPath(new URL('./content', import.meta.url)) },
    },
  },
});
