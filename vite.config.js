import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Separa el vendor del código de la app:
        //  - El chunk de vendor cambia poco -> el navegador lo cachea entre deploys.
        //  - Los chunks se descargan en paralelo en vez de uno solo de 289 kB.
        // Devolver `undefined` deja el módulo en el chunk por defecto (la app).
        manualChunks (id) {
          if (!id.includes('node_modules')) return
          if (id.includes('react-router') || id.includes('@remix-run')) return 'router'
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'react'
          return 'vendor'
        }
      }
    },
    commonjsOptions: {
      transformMixedEsModules: true
    }
  }
})
