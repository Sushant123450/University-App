import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isProd = mode === 'production'
  
  return {
    plugins: [react()],
    define: {
      __API_URL__: isProd ? '"https://gus.msltech.ai/booking/api"' : '"http://localhost:3004/booking/api"',
    },
    server: {
      port: 3000,
    },
  }
})
