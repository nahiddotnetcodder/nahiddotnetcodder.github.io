import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { localApiPlugin } from './server/localApiPlugin.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Relative base './' ensures the built app works cleanly on both
  // GitHub Pages subpaths (https://user.github.io/repo/) and custom domains.
  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react(), localApiPlugin()],
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion', 'lenis'],
            icons: ['lucide-react'],
          },
        },
      },
    },
    server: {
      port: 5173,
      strictPort: false,
    },
  };
});
