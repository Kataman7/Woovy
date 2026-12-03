/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/preparation-tests.js'],
    coverage: {
      // Tout le code compte, même les fichiers qu'aucun test n'importe.
      include: ['src/**/*.{js,jsx}', 'api/**/*.js', 'partage/**/*.js', '*.config.js'],
      reporter: ['text', 'lcov'],
    },
  },
})
