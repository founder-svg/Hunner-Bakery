import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? '/Hunner-Bakery/' : '/',
  build: {
    rollupOptions: {
      output: {
        // Stable entry names keep previously cached HTML working after a redeploy.
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] ?? assetInfo.name ?? '';
          if (name.endsWith('.css')) return 'assets/app.css';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
