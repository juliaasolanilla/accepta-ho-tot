import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// base relativa: el mateix build funciona a GitHub Pages (/accepta-ho-tot/) i a Firebase Hosting (/)
// perquè fem servir el mode hash de Vue Router.
export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    // noms sense guió baix: GitHub Pages (Jekyll) ignora els fitxers que comencen per «_»
    rollupOptions: { output: { chunkFileNames: 'assets/c-[hash].js' } }
  }
})
