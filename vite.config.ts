import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // Follow the same PORT as the backend unless an explicit target is set.
  const apiTarget = env.VITE_API_PROXY_TARGET || `http://localhost:${env.PORT || 8787}`;
  const proxy: Record<string, import('vite').ProxyOptions> = {
    '/api': {
      target: apiTarget,
      changeOrigin: true,
      configure(proxyServer) {
        proxyServer.on('error', (_err, _req, res) => {
          if (!res || !('writeHead' in res) || res.headersSent) return;
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: {
                code: 'BACKEND_OFFLINE',
                message: 'Could not reach the compiler backend. Start it with "npm run dev" (or "npm run server:dev") and try again.',
              },
            }),
          );
        });
      },
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      css: false,
      restoreMocks: true,
    },
  };
});
