import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    proxy: {
      '/server': {
        target: 'http://localhost/Templates-Dashboard',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
