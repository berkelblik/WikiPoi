/**
 * poiMelding.js
 *
 * Melding per POI op de achtergrond (0.30.1-beta, N2a–N2e). Proefrit Almen
 * 3 dec: met een andere app vooraan werkten trigger en voorlezen, maar de
 * fietsbel (HTML-audio) klonk niet en het eco-scherm was niet te zien.
 * Daarom krijgt de POI die aan de beurt is een Android-melding met de
 * fietsbel als geluid (N1a, meldingen.js). Zolang je in de cirkel bent,
 * worden klokrichting en afstand bijgewerkt (zonder opnieuw te bellen); de
 * melding verdwijnt als je de cirkel uit bent (straal + UIT_MARGE_M, net
 * als bij opnieuw voorlezen) of bij Stop.
 *
 * Alles wordt aangestuurd vanuit controleerTriggers (bij elke positie), niet
 * via timers of React-effecten (zie CLAUDE.md "Achtergrond").
 *
 * Puur, zonder Capacitor: netwerkloos getest in test-poiMelding.js. De staat
 * is { volgende, ids: { [poiId]: nummer }, actief: { [poiId]: sleutel } };
 * sleutel = de laatst getoonde tekst, zodat een melding alleen wordt
 * bijgewerkt als klok of afstand zichtbaar verandert.
 */
import { UIT_MARGE_M } from './herhaal.js'

// Meldingsnummers voor POI's; ruim boven de vaste melding van de
// achtergrond-GPS en de meldingen van de plugin zelf.
export const EERSTE_ID = 7001

// Duur van fietsbel.mp3 (2,4 s) + een korte marge: zolang wacht het
// voorlezen na het plaatsen van de melding (N1a).
export const BEL_MELDING_MS = 2500

// Wijzerplaat als teken in de titel: 🕐 (1 uur) … 🕛 (12 uur).
const KLOKKEN = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛']

/** Klokteken bij een klokrichting 1–12, anders ''. */
export function klokTeken(uur) {
  return Number.isInteger(uur) && uur >= 1 && uur <= 12 ? KLOKKEN[uur - 1] : ''
}

/** Nieuwe, lege staat. */
export function maakStaat() {
  return { volgende: EERSTE_ID, ids: {}, actief: {} }
}

/** Vast meldingsnummer per POI (deze rit). Wijzigt `staat`. */
export function meldingId(staat, poiId) {
  const sleutel = String(poiId)
  if (!staat.ids[sleutel]) {
    staat.ids[sleutel] = staat.volgende
    staat.volgende += 1
  }
  return staat.ids[sleutel]
}

/** Afstand voor in de melding: "80 m" (op 10 m), vanaf 1 km "1,2 km". */
export function afstandKort(meters, komma = true) {
  if (!Number.isFinite(meters) || meters < 0) return ''
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  const km = (Math.round(meters / 100) / 10).toFixed(1)
  return `${komma ? km.replace('.', ',') : km} km`
}

// Eerste zin(nen) van de toelichting, hoogstens max tekens.
function kortVan(tekst, max = 240) {
  const schoon = String(tekst || '')
    .replace(/\s+/g, ' ')
    .trim()
  if (schoon.length <= max) return schoon
  const stuk = schoon.slice(0, max)
  const punt = stuk.lastIndexOf('. ')
  return punt > 60 ? stuk.slice(0, punt + 1) : stuk.replace(/\s+\S*$/, '') + ' …'
}

/**
 * Inhoud van de melding.
 * - poi: { label, klok, afstandPoi }
 * - opUur: (uur) => tekst als "op 2 uur" (bedieningstaal), of null
 * - toelichting: tekst die wordt voorgelezen (voor de uitgeklapte melding)
 * - komma: decimale komma (alles behalve Engels)
 * Geeft { titel, tekst, lang } terug.
 */
export function meldingInhoud(poi, { opUur = null, toelichting = '', komma = true } = {}) {
  const uur = Number.isInteger(poi.klok) ? poi.klok : null
  const teken = klokTeken(uur)
  const titel = (teken ? teken + ' ' : '') + String(poi.label || '')
  const delen = []
  if (uur !== null && opUur) delen.push(opUur(uur))
  const a = afstandKort(poi.afstandPoi, komma)
  if (a) delen.push(a)
  return { titel, tekst: delen.filter(Boolean).join(' · '), lang: kortVan(toelichting) }
}

/** Melding staat (voor deze POI) en wordt bijgehouden. Wijzigt `staat`. */
export function noteerGetoond(staat, poiId, sleutel) {
  staat.actief[String(poiId)] = sleutel
  return staat
}

/** Melding is weg (verwijderd of fout). Wijzigt `staat`. */
export function noteerWeg(staat, poiId) {
  delete staat.actief[String(poiId)]
  return staat
}

/** Heeft deze POI nu een melding? */
export function heeftMelding(staat, poiId) {
  return Object.prototype.hasOwnProperty.call(staat.actief, String(poiId))
}

/**
 * Bij een nieuwe positie: welke meldingen moeten weg (cirkel uit, of de POI
 * staat niet meer in de lijst) en welke moeten worden bijgewerkt (tekst
 * veranderd)? Wijzigt `staat` niet; de aanroeper noteert na het uitvoeren.
 * - pois: [{ id, label, klok, afstandPoi, afstandTriggerpunt, straal }]
 * - inhoud: (poi) => { titel, tekst, lang }
 * Geeft { weg: [poiId], bijwerken: [{ poi, inhoud, sleutel }] }.
 */
export function bijPositie(staat, pois, inhoud) {
  const weg = []
  const bijwerken = []
  Object.keys(staat.actief).forEach((sleutelId) => {
    const p = (pois || []).find((x) => String(x.id) === sleutelId)
    if (!p || !Number.isFinite(p.afstandTriggerpunt) || p.afstandTriggerpunt > p.straal + UIT_MARGE_M) {
      weg.push(p ? p.id : sleutelId)
      return
    }
    const i = inhoud(p)
    const sleutel = i.titel + '|' + i.tekst
    if (sleutel !== staat.actief[sleutelId]) bijwerken.push({ poi: p, inhoud: i, sleutel })
  })
  return { weg, bijwerken }
}
