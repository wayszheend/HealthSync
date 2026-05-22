import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://10.0.2.2/VSCODE/HealthSync/backend',
        changeOrigin: true,
      },
    },
  },
})
