/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/preparation-tests.js'],
    // Les worktrees des autres sessions ont leurs propres tests : on ne les lance pas ici.
    exclude: [...configDefaults.exclude, '.claude/**'],
    coverage: {
      // Tout le code compte, même les fichiers qu'aucun test n'importe.
      include: ['src/**/*.{js,jsx}', 'api/**/*.js', 'partage/**/*.js', '*.config.js'],
      reporter: ['text', 'lcov'],
    },
  },
})
