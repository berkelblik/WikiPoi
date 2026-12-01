import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relatieve paden (0.24.4, W1a): de webversie werkt zo zowel op
  // wikipoi.europoi.nl als op berkelblik.github.io/WikiPoi/, en de app
  // (Capacitor) laadt de bestanden ook zonder vaste beginmap.
  base: './',
  server: {
    fs: {
      // Nodig om de bestaande pijplijn-modules in ../src/ te kunnen
      // hergebruiken zonder ze te dupliceren in app/.
      allow: ['..'],
    },
  },
})
