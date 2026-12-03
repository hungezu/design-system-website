import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:5174', '/release-assets': 'http://127.0.0.1:5174' } },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('src/runtime/vendor/runtime.js') || id.includes('src\\runtime\\vendor\\runtime.js')) {
            return 'runtime-legacy'
          }
          if (!id.includes('node_modules')) return undefined
          if (/node_modules[\\/](recharts|d3-|victory-vendor)/.test(id)) return 'vendor-charts'
          if (/node_modules[\\/](@fullcalendar|temporal-polyfill|preact)/.test(id)) return 'vendor-calendar'
          if (/node_modules[\\/](highlight\.js|react-markdown|remark-|micromark|mdast|unist)/.test(id)) return 'vendor-markdown'
          if (/node_modules[\\/](react-aria|@react-aria|@react-stately|@internationalized)/.test(id)) return 'vendor-aria'
          return undefined
        },
      },
    },
  },
})
