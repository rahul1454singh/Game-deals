/**
 * @file vite.config.js
 * @description Vite bundler and Vitest unit-test configuration for GAME DEALS.
 * @layer Config
 * @usedBy Vite CLI (dev/build/preview) and Vitest test runner.
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.js'],
  },
});
