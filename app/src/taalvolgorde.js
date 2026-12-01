/**
 * taalvolgorde.js
 *
 * In welke talen, in welke volgorde WikiPoi Wikipedia-artikelen en namen
 * zoekt. Los van App.jsx, zodat het zonder React en zonder netwerk te
 * testen is (test-taalvolgorde.js).
 *
 * Sinds 0.24.0 (taalrollen T2 + T4a): de volgorde komt uit de instelling
 * "Voorleestaal" (instellingen.js, voorlees1/voorlees2):
 *   1e keus → 2e keus → taal van het land van de route → en → fr → de
 * De laatste drie zijn een noodgreep (V3a): liever een tekst dan geen.
 * De taal van het land komt uit Wikidata (wikidata-search.js#fetchLandTaal);
 * lukt dat niet, dan zonder. Vóór 0.24.0 stond de keuze in stap 2
 * ("Taal van de teksten": automatisch of een eigen volgorde); een bewaarde
 * eigen volgorde wordt één keer overgenomen (instellingen.js,
 * migreerTaalKeuze, V4b).
 *
 * Sinds 0.24.5 (T3a) heeft elke POI zijn eigen landtaal (land-per-poi.js):
 * volgordeVoorPoi() voor artikel, naam en "artikel via de ligging"
 * (artikel-via-ligging.js), routeVolgorde() voor de zoekvraag zelf.
 */

import { t, heeft } from './vertaal.js'

// 8 sinds 0.24.5: twee voorleestalen + soms meerdere landtalen + en/fr/de.
export const MAX_TALEN = 8

// Talen die als voorleestaal te kiezen zijn (V1b): alle talen waarvoor de
// bediening een naam heeft (taal.<code> in talen/*.js). 'nb' ontbreekt
// bewust: dat is dezelfde taal als 'no' (Noorse Wikipedia = no).
// prettier-ignore
export const VOORLEES_TALEN = [
  'nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'da', 'sv', 'pl', 'no', 'fi', 'cs', 'sk', 'sl', 'hr',
  'hu', 'ro', 'bg', 'el', 'et', 'lv', 'lt', 'lb', 'ga', 'ca', 'eu', 'fy', 'ru', 'uk', 'tr',
]

// Keuzes in Instellingen: 1e keus 'bediening' (= zoals de bedieningstaal)
// of een taal; 2e keus een taal of 'geen'.
export const VOORLEES_BEDIENING = 'bediening'
export const VOORLEES_GEEN = 'geen'

// Noodgreep na de voorleestalen en de taal van het land.
export const TERUGVAL_TALEN = ['en', 'fr', 'de']

const TAALCODE_RE = /^[a-z]{2,3}$/

/** Basistaal in kleine letters: 'nl-NL' → 'nl', 'fr_BE' → 'fr'. */
export function basis(code) {
  return String(code || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')[0]
}

/** Naam van een taal in de taal van de bediening: 'de' → 'Duits' (nl). */
export function taalNaam(code) {
  const b = basis(code)
  return heeft(`taal.${b}`) ? t(`taal.${b}`) : b
}

/** Unieke, geldige basistalen, hoogstens MAX_TALEN, in volgorde. */
function uniek(codes) {
  const uit = []
  for (const c of codes) {
    const b = basis(c)
    if (!TAALCODE_RE.test(b) || uit.includes(b)) continue
    uit.push(b)
    if (uit.length >= MAX_TALEN) break
  }
  return uit
}

/** Geldige waarde voor de 1e keus ('bediening' of een taal uit VOORLEES_TALEN), anders null. */
export function geldigeVoorlees1(w) {
  return w === VOORLEES_BEDIENING || VOORLEES_TALEN.includes(w) ? w : null
}

/** Geldige waarde voor de 2e keus ('geen' of een taal uit VOORLEES_TALEN), anders null. */
export function geldigeVoorlees2(w) {
  return w === VOORLEES_GEEN || VOORLEES_TALEN.includes(w) ? w : null
}

/**
 * De gekozen voorleestalen, zonder dubbele: [1e] of [1e, 2e].
 * @param {{voorlees1:string, voorlees2:string}} inst - instellingen
 * @param {string} bediening - huidige bedieningstaal, bijv. 'nl'
 * @returns {string[]}
 */
export function voorleesTalen(inst, bediening) {
  const i = inst || {}
  const v1 = geldigeVoorlees1(i.voorlees1) || VOORLEES_BEDIENING
  const v2 = geldigeVoorlees2(i.voorlees2) || VOORLEES_GEEN
  const eerste = v1 === VOORLEES_BEDIENING ? bediening : v1
  return uniek([eerste, v2 === VOORLEES_GEEN ? null : v2].filter(Boolean))
}

/**
 * De volgorde die bij het zoeken geldt (T4a, V3a):
 * 1e keus → 2e keus → taal van het land → en → fr → de.
 * @param {{voorlees1:string, voorlees2:string}} inst
 * @param {string} bediening
 * @param {?string} landTaal - bijv. 'fr', of null als onbekend
 * @returns {string[]}
 */
export function zoekVolgorde(inst, bediening, landTaal) {
  return volgordeVoorPoi(voorleesTalen(inst, bediening), landTaal)
}

/**
 * Volgorde voor één POI (0.24.5, T3a): voorleestalen → landtaal van die POI
 * → en → fr → de.
 * @param {string[]} voorlees - bijv. ['es', 'en']
 * @param {?string} landTaal
 * @returns {string[]}
 */
export function volgordeVoorPoi(voorlees, landTaal) {
  return uniek([...(voorlees || []), landTaal, ...TERUGVAL_TALEN].filter(Boolean))
}

/**
 * Volgorde voor de zoekvraag over de hele route (0.24.5, T3a): voorleestalen
 * → alle landtalen langs de route → en → fr → de. Zo staan de artikelen in
 * alle landtalen in het resultaat en kiest de app daarna per POI.
 * @param {string[]} voorlees
 * @param {string[]} landTalen
 * @returns {string[]}
 */
export function routeVolgorde(voorlees, landTalen) {
  return uniek([...(voorlees || []), ...(landTalen || []), ...TERUGVAL_TALEN].filter(Boolean))
}

/**
 * Keuzes voor een keuzelijst: de talen uit VOORLEES_TALEN met hun naam in
 * de bedieningstaal, op alfabet van die naam.
 * @returns {Array<{code:string, naam:string}>}
 */
export function voorleesOpties() {
  return VOORLEES_TALEN.map((code) => ({ code, naam: taalNaam(code) })).sort((a, b) =>
    a.naam.localeCompare(b.naam)
  )
}

/** "Spaans → Engels" */
export function volgordeTekst(talen) {
  return (talen || []).map(taalNaam).join(' → ')
}

/** "Spaans, Engels" */
export function lijstTekst(talen) {
  return (talen || []).map(taalNaam).join(', ')
}

/**
 * Bewaarde keuze uit stap 2 van vóór 0.24.0 (JSON { modus, talen }) omzetten
 * naar voorlees1/voorlees2 (V4b). Alleen een eigen volgorde telt; de eerste
 * twee talen die als voorleestaal te kiezen zijn, worden 1e en 2e keus
 * (één taal: 2e keus 'geen'). Anders null.
 * @param {*} oud - geparste JSON
 * @returns {{voorlees1:string, voorlees2:string}|null}
 */
export function voorleesUitOudeKeuze(oud) {
  if (!oud || typeof oud !== 'object' || oud.modus !== 'eigen' || !Array.isArray(oud.talen)) return null
  const talen = uniek(oud.talen).filter((c) => VOORLEES_TALEN.includes(c))
  if (talen.length === 0) return null
  return { voorlees1: talen[0], voorlees2: talen[1] || VOORLEES_GEEN }
}
