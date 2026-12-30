import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

const alias = { '@shared': resolve('src/shared') }

export default defineConfig({
  main: {
    resolve: { alias },
    build: {
      externalizeDeps: { exclude: ['zod'] },
      rollupOptions: {
        // judge.js runs in its own process through Electron's utilityProcess
        input: { index: resolve('src/main/index.ts'), judge: resolve('src/judge/index.ts') },
        output: { entryFileNames: '[name].js' }
      }
    }
  },
  preload: { resolve: { alias } },
  renderer: {
    root: resolve('src/renderer'),
    resolve: { alias },
    plugins: [react()],
    worker: { format: 'es' },
    build: { minify: true, chunkSizeWarningLimit: 5000, rollupOptions: { input: resolve('src/renderer/index.html') } }
  }
})
