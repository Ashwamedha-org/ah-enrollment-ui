import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server: the browser only ever talks to http://localhost:5173.
// Calls to /api/* are forwarded to quote-service on 8081, so the API sees
// same-origin traffic and no CORS configuration is needed locally.
// In Azure the same path split is done by Front Door / APIM.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true, // must match the SPA redirect URI registered in Entra
    proxy: {
      '/api': {
        target: process.env.QUOTE_API_URL ?? 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: true,
  },
});
