import { configDefaults, defineConfig } from 'vitest/config';

// Vite dev server + Vitest wiring (REQ-001 AC2: fixed port 5173;
// DES-001/DEC-005: node environment — DOM/Canvas specs opt in per file).
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'node',
    // REQ-001 AC1: `npm test` from the repo root must run THE project's suite.
    // Sprint worktrees under .worktrees/ are separate checkouts (each with
    // their own spec files) — they are not part of this checkout's run.
    exclude: [...configDefaults.exclude, '**/.worktrees/**'],
    coverage: {
      provider: 'v8',
    },
  },
});
