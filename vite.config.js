import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // `vite dev` serves the frontend directly (fast, no rewrite interference);
    // API calls are proxied to a separately-running `vercel dev` instance
    // which runs the actual serverless functions against the real DB.
    proxy: {
      '/api': 'http://localhost:3111',
    },
  },
})
