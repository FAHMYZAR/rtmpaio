import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:1985',
        changeOrigin: true,
      },
      '/api/settings': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/api/stream-keys': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/api/health': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/rtc': {
        target: 'http://localhost:1985',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
