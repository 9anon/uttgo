import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  build: {
    outDir: '../',       // output to Z:\public_html\ root
    emptyOutDir: false,  // never wipe root — PHP files must stay
    assetsDir: 'assets',
  },
  server: {
    proxy: {
      '/api': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/get_search_suggestions.php': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/add_code.php': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/postImage': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/blogImage': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/avatarImage': { target: 'https://www.uttgo.com', changeOrigin: true },
      '/slipImage': { target: 'https://www.uttgo.com', changeOrigin: true },
    },
  },
})
