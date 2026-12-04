import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relatieve paden (0.24.4, W1a): de webversie werkt zo zowel op
  // wikipoi.europoi.nl als op berkelblik.github.io/WikiPoi/, en de app
  // (Capacitor) laadt de bestanden ook zonder vaste beginmap.
  base: './',
  build: {
    rolldownOptions: {
      output: {
        // Eén bundel, geen losse stukken die pas later worden opgehaald
        // (0.30.5-beta, W2a). De webdelen van de Capacitor-plugins (o.a.
        // voorlezen, GPS) laadde de browser pas bij het eerste gebruik; stond
        // de pagina nog open van vóór een nieuwe versie, dan bestond dat
        // bestand niet meer en mislukte het voorlezen ("Failed to fetch
        // dynamically imported module", logboek 2 dec en 4 dec).
        codeSplitting: false,
      },
    },
  },
  server: {
    fs: {
      // Nodig om de bestaande pijplijn-modules in ../src/ te kunnen
      // hergebruiken zonder ze te dupliceren in app/.
      allow: ['..'],
    },
  },
})
