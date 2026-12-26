import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [
          /^\/robots\.txt$/,
          /^\/sitemap\.xml$/,
          /^\/feed\.xml$/,
          /^\/llms\.txt$/,
          /^\/llms-full\.txt$/,
          /^\/bd6195022dd24dc87c5c15c2961cb712\.txt$/,
          /^\/\.well-known\//,
          /^\/api\//,
          /^\/assets\//,
          /^\/sw\.js$/,
          /^\/registerSW\.js$/,
          /^\/manifest\.webmanifest$/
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
