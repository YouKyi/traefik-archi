import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    // Une page statique par langue : GitHub Pages sert /fr/ sans passer par une 404.
    rolldownOptions: { input: ['index.html', 'fr/index.html'] },
  },
})
