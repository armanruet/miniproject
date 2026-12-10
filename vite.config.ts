import { defineConfig } from 'vitest/config';

// Vite dev server + Vitest wiring (REQ-001 AC2: fixed port 5173;
// DES-001/DEC-005: node environment — DOM/Canvas specs opt in per file).
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
    },
  },
});
