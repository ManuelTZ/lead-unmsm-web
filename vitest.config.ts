import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@content': fileURLToPath(new URL('./content', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    // Las advertencias de datos inválidos de prueba no deben confundirse con las del build.
    onConsoleLog: (log) => !log.includes('[contenido]'),
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs', 'worker/**/*.test.ts'],
  },
});
