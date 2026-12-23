/**
 * kaartlagen.js
 *
 * De kaartlagen van RouteMap.jsx met hun naamsvermelding, en wat er met een kaartbeeld wordt meegestuurd.
 * 0.39.1-beta (OK2a–OK4a) volgens het OSM Tile Usage Policy
 * (https://operations.osmfoundation.org/policies/tiles/): naamsvermelding met link, "Kaartfout melden", en:
 * een website stuurt zijn adres mee (Referer), een app juist niet. De app maakt zich bekend met de naam in de
 * User-Agent (OK1a: android.appendUserAgent in capacitor.config.json). Puur, getest in test-kaartlagen.js.
 */

export const KAARTLAGEN = {
  osm: {
    // Zonder {s}-subdomeinen (a/b/c): OSM raadt die sinds 2023 af.
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    label: 'OSM',
    vermelding: [
      { tekst: '© OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright' },
      { tekst: 'Leaflet', url: 'https://leafletjs.com' },
    ],
    foutMelden: 'https://www.openstreetmap.org/fixthemap',
  },
  sat: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    label: 'SAT',
    // Volledige naamsvermelding volgens de Esri-voorwaarden (0.25.0, E1a):
    // "Powered by Esri" plus de bronnen van de luchtfoto's.
    vermelding: [
      { tekst: 'Powered by Esri', url: 'https://www.esri.com' },
      { tekst: '© Esri, Maxar, Earthstar Geographics' },
      { tekst: 'Leaflet', url: 'https://leafletjs.com' },
    ],
    foutMelden: null,
  },
}

/**
 * referrerPolicy voor de kaartbeelden. Webversie: alleen het domein meesturen (OSM weigert websites zonder
 * Referer met "Access blocked"). App: niets, anders ging https://localhost/ mee.
 */
export function referrerBeleid(web) {
  return web ? 'strict-origin-when-cross-origin' : 'no-referrer'
}
