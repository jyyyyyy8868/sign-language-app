import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages 项目页子路径（https://用户名.github.io/sign-language-app/）
  base: '/sign-language-app/',
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2018',
    chunkSizeWarningLimit: 1600,
  },
})
