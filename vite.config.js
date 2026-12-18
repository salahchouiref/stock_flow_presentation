import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relative : le dossier dist/ se déploie tel quel sur n'importe quel hébergeur statique.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5180 },
})
