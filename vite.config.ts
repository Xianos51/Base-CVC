import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const commit = process.env.VITE_COMMIT ?? execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
const base = process.env.VITE_BASE ?? (process.env.VITE_PAGES_ROOT === 'true' ? '/' : '/Base-CVC/')

export default defineConfig({
  base,
  plugins: [react()],
  define: {
    'import.meta.env.VITE_BUILD_TIME': JSON.stringify(new Date().toISOString()),
    'import.meta.env.VITE_COMMIT': JSON.stringify(commit),
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id: string): string | undefined {
          if (id.includes('node_modules/psychrolib')) return 'psychrometrics'
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
          if (id.includes('/content/questions/')) return 'content-questions'
          if (id.includes('/content/modules/')) return 'content-modules'
          if (id.includes('/content/cases/')) return 'content-cases'
          if (id.includes('/content/manifest.') || id.includes('/content/official-inventory.')) return 'content-inventory'
          if (id.includes('/content/')) return 'content-registry'
          return undefined
        },
      },
    },
  },
})
