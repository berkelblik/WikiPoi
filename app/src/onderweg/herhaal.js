/**
 * herhaal.js
 *
 * Opnieuw voorlezen tijdens dezelfde rit (0.25.3, H1a/H2b). Een POI die al
 * aan de beurt was, wordt opnieuw voorgelezen als je eerst zijn cirkel uit
 * bent geweest (met een kleine marge tegen GPS-ruis aan de rand) én er
 * minstens de wachttijd voorbij is sinds de vorige keer. Zo herhaalt hij
 * zich niet tijdens een pauze binnen een (grote) cirkel.
 *
 * Puur, zonder React: netwerkloos getest in test-herhaal.js.
 *
 * Staat per POI-id: { tijd, buiten } — tijd = laatste keer aan de beurt
 * (ms), buiten = sindsdien de cirkel uit geweest.
 */

// Keuzes in Instellingen, in minuten; 0 = nooit (één keer per rit).
export const HERHAAL_KEUZES = [10, 30, 60, 0]
export const STANDAARD_HERHAAL_MIN = 10

// Pas "buiten" als je zoveel verder weg bent dan de straal (GPS-ruis).
export const UIT_MARGE_M = 25

/** Wachttijd in ms bij een instelling in minuten; 0/ongeldig → 0 (nooit). */
export function wachtMs(minuten) {
  return HERHAAL_KEUZES.includes(minuten) && minuten > 0 ? minuten * 60000 : 0
}

/**
 * Bijwerken bij een nieuwe positie: POI's die al aan de beurt waren en nu
 * duidelijk buiten hun cirkel liggen, krijgen buiten = true. Wijzigt `staat`.
 * pois: [{ id, afstandTriggerpunt, straal }]
 */
export function werkBij(staat, pois) {
  ;(pois || []).forEach((p) => {
    const s = staat[p.id]
    if (!s || s.buiten) return
    if (Number.isFinite(p.afstandTriggerpunt) && p.afstandTriggerpunt > p.straal + UIT_MARGE_M)
      s.buiten = true
  })
  return staat
}

/** Mag een POI die al aan de beurt was opnieuw? */
export function magOpnieuw(staat, id, nu, wacht) {
  const s = staat[id]
  return Boolean(wacht > 0 && s && s.buiten && nu - s.tijd >= wacht)
}

/** POI is (opnieuw) aan de beurt: tijd vastleggen, weer "binnen". Wijzigt `staat`. */
export function noteer(staat, id, nu) {
  staat[id] = { tijd: nu, buiten: false }
  return staat
}
