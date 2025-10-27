import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
 server: {
    proxy: {
      // 代理所有以 /api 开头的请求到 Spring Boot 后端
      '/api': {
        target: 'http://localhost:8080', // Spring Boot 默认端口
        changeOrigin: true,
        //rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
