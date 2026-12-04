import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' : le build fonctionne depuis n'importe quel dossier (GitHub Pages, Netlify, clé USB…).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // React + Framer Motion + React Router pèsent ~175 kB gzip : c'est attendu.
  build: { chunkSizeWarningLimit: 600 },
});
