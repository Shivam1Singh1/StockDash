import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    // Loopback only. The template bound to `::`, which publishes the dev
    // server (and the HMR websocket) to every interface on the network;
    // `npm run dev -- --host` opts back in when testing on a phone.
    host: 'localhost',
    port: 8080,
    // Fail loudly on a busy port rather than silently moving to 8081 and
    // leaving bookmarks, proxies and test runners pointed at nothing.
    strictPort: true,
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    // Charting and the React runtime change far less often than app code, so
    // splitting them keeps the app chunk small and cacheable. Without this the
    // build emitted one oversized bundle and warned about it.
    rollupOptions: {
      output: {
        // Matched on module id rather than package name so the rule applies
        // only to modules actually bundled (an SSR build externalises them).
        manualChunks(id) {
          const file = id.replace(/\\/g, '/');
          if (!file.includes('/node_modules/')) return undefined;
          if (/\/node_modules\/(recharts|d3-|victory-)/.test(file)) return 'charts';
          if (
            /\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(
              file,
            )
          ) {
            return 'react';
          }
          return undefined;
        },
      },
    },
  },
});
