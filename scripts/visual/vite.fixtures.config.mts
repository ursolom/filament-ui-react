import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/** Serves/builds only the visual-fixture page (scripts/visual/fixtures.html). */
export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: { input: new URL('./fixtures.html', import.meta.url).pathname },
  },
});
