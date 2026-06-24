import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'docs',
    rollupOptions: {
      output: {
        manualChunks: {
          'pdf-worker': ['pdfjs-dist'],
          'chart': ['recharts'],
          'vendor': ['react', 'react-dom', 'react-router-dom', 'dexie'],
        },
      },
    },
  },
})
