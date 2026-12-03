import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Имкони дастрасӣ аз шабака
    port: 5173,
  },
  worker: {
    format: 'es',
  },
})
