import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Phase 7 QA test runner (Vitest + React Testing Library, jsdom). */
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
