import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'
import viteCompression from 'vite-plugin-compression' // ✅ Import for Gzip

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    basicSsl(),
    // ✅ 1. COMPRESSION: Reduces file size by 70%
    viteCompression({
      algorithm: 'gzip',
      ext: '.gz',
    })
  ],
  server: {
    host: true, 
    port: 5173, 
  },
  // ✅ 2. BUILD OPTIMIZATION (The Secret Sauce)
  build: {
    outDir: 'dist',
    sourcemap: false, // Don't generate source maps for production (saves space)
    chunkSizeWarningLimit: 1600, // Increases warning limit
    rollupOptions: {
      output: {
        // ✅ 3. CODE SPLITTING: Separates Vendor (React/Libraries) from your Code
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor'; // All libraries go into a separate cacheable file
          }
        },
      },
    },
  },
})