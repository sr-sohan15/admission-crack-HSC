import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'AdmissionCrack — 15-Day Varsity Crash Mission',
        short_name: 'AdmissionCrack',
        description: 'বই ও কোচিং ছাড়াই ১৫ দিনে ভার্সিটি চান্স নিশ্চিত করার AI শর্টকাট প্ল্যাটফর্ম',
        theme_color: '#060D1A',
        background_color: '#060D1A',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/admission-crack-HSC/',
        start_url: '/admission-crack-HSC/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: 'favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^http:\/\/localhost:5000\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-questions-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7 // ৭ দিন অফলাইনে সেভ থাকবে
              }
            }
          }
        ]
      }
    })
  ],
  base: "/admission-crack-HSC/",
})