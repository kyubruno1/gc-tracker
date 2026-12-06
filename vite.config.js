import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Ajuste o 'base' para '/<nome-do-seu-repositorio>/' no GitHub Pages
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/gc-tracker/',
})