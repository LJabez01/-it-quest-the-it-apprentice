import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' so the production build also works when hosted in a subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ['pyodide'] },
  server: { port: 5173, open: false },
  // The main bundle (~1.3 MB, ~410 KB gzip) includes all the lesson and handbook content.
  // This is a local learning app, so that is fine; the warning limit is raised to keep the build quiet.
  build: { chunkSizeWarningLimit: 1600 },
});
