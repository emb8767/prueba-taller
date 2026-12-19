import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' hace que la página funcione dentro de la subcarpeta de GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: './',
})
