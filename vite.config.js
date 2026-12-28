import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [
    react(), tailwindcss(),
    VitePWA({
      injectRegister: false,
      includeManifestIcons: false,
      scope: './',
      manifest: {
        name: 'Odisha ExamLab',
        short_name: 'ExamLab',
        description: 'Practise typing, spreadsheets, documents and presentations for Odisha skill tests.',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#ffda62',
        background_color: '#fffdf6',
        icons: [192, 512].map(size => ({
          src: 'examlab-' + size + '.png', sizes: size + 'x' + size, type: 'image/png', purpose: 'any maskable',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
      },
    }),
  ],
})
