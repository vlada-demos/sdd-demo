import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', 'API_');
  const proxy = {
    '/api': {
      target: env.API_URL ?? 'http://localhost:3001',
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, ''),
    },
  };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
    test: {
      environment: 'jsdom',
      execArgv: ['--no-experimental-webstorage'],
      setupFiles: './test/setup.ts',
      restoreMocks: true,
    },
  };
});
