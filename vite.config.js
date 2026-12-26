import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,ico}'],
        globIgnores: ['**/*.html'],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'sp-pages-cache',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 24 * 60 * 60
              }
            }
          }
        ]
      },
      includeAssets: [
        'assets/shareplate_logo.png',
        'assets/shareplate_logo.jpg',
        'assets/shareplate_logo.ico'
      ],
      manifest: {
        id: '/',
        scope: '/',
        lang: 'en-PK',
        dir: 'ltr',
        name: 'SharePlate - Surplus Food Sharing in Lahore',
        short_name: 'SharePlate',
        description: 'Connect surplus hospitality and household food in Lahore with verified shelters and volunteers.',
        categories: ['food', 'social', 'lifestyle'],
        orientation: 'portrait-primary',
        theme_color: '#0B3B2E',
        background_color: '#FBF9F5',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/assets/shareplate_logo.png?v=2',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/assets/shareplate_logo.png?v=2',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          maps: ['leaflet', 'leaflet.markercluster'],
          realtime: ['axios', 'socket.io-client']
        }
      }
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}']
  }
});
