import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    headers: {
      'Content-Security-Policy':
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: blob:; " +
        "font-src 'self' data:; " +
        "connect-src 'self' blob: ws://localhost:5173; " +
        "object-src 'none'; " +
        "base-uri 'self'; " +
        "frame-ancestors 'none'; " +
        "form-action 'self';",
    },
    proxy: {
    '/api': {
      target: 'http://127.0.0.1:3001',
      changeOrigin: true,
    },
  },
  },
  build: {
  rolldownOptions: {
    output: {
      codeSplitting: {
        groups: [
          {
            name: "react-vendor",
            test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
          },
          {
            name: "pdf-vendor",
            test: /[\\/]node_modules[\\/](react-pdf|pdfjs-dist)[\\/]/,
          },
          {
            name: "markdown-vendor",
            test: /[\\/]node_modules[\\/](react-markdown|remark-[^/]+|rehype-[^/]+|katex)[\\/]/,
          },
        ],
      },
    },
  },
},
})