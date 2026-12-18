/**
 * taal.js
 *
 * Taalhulpjes voor WikiPoi.
 *
 * - appTaal(): stem van de bedieningstaal (0.23.0, vertaal.js), bijv. 'nl-NL'
 *   of 'en-GB'. Ook de terugvaltaal als voorlezen in een andere taal niet
 *   lukt, en de taal van de aankondigingen van het keuzevenster.
 * - telefoonTaal(): taal van het toestel (navigator.language), gebruikt als
 *   voorkeurstaal voor Wikipedia-artikelen en Wikidata-namen en voor de
 *   klokrichting onderweg.
 * - klokZin(): korte zin met de klokrichting ("Auf 3 Uhr.") voor de
 *   aankondiging onderweg.
 * - afstandZin(): begin van de aankondiging van een POI die ver weg ligt
 *   ("Op 900 meter:"), 0.19.3, T3b.
 *   Beide sinds 0.24.2 (T1a) in de taal van de aankondigingen: de taal van
 *   de telefoon, met de bedieningstaal als terugval (aankondigtaal.js).
 *   Talen buiten de zes bedieningstalen: zinnen uit aankondigtaal.js.
 * - toelichtingTaal(): in welke taal de toelichting van een POI is, zodat
 *   die met een passende stem wordt voorgelezen.
 * - labelTaal(): in welke taal de naam van een POI is, voor het uitspreken
 *   van de naam bij POI's zonder toelichting.
 */

import { stemTaal } from './vertaal.js'
import { aankondigTaal, afstandTekst, klokTekst } from './aankondigtaal.js'

/** Stem van de bedieningstaal (0.23.0, E1); vóór 0.23.0 altijd 'nl-NL'. */
export function appTaal() {
  return stemTaal()
}

/** Taal van klokzin en afstandszin: die van de aankondigingen (0.24.2, T1a). */
function zinTaal() {
  return aankondigTaal()
}

const TAALCODE_RE = /^[a-z]{2,3}(-[a-z0-9]+)*$/i

/** Volledige taalcode van het toestel, bijv. 'nl-NL' of 'it-IT'. */
export function telefoonTaal() {
  const t = typeof navigator !== 'undefined' && navigator.language
  return t && TAALCODE_RE.test(t) ? t : appTaal()
}

/** Alleen de taal, zonder regio: 'fr-BE' → 'fr'. */
export function basisTaal(code) {
  return String(code || '').toLowerCase().split('-')[0]
}

/** Taal uit een Wikipedia-URL: 'https://fr.wikipedia.org/wiki/…' → 'fr'. */
export function taalVanUrl(url) {
  const m = /^https?:\/\/([a-z0-9-]+)\.wikipedia\.org\//i.exec(url || '')
  return m ? m[1].toLowerCase() : null
}

// 'mul' (taalonafhankelijk label) en onbekende waarden zijn geen bruikbare
// voorleestaal.
function bruikbaar(code) {
  return code && code !== 'mul' && TAALCODE_RE.test(code) ? code : null
}

/**
 * Taal van de toelichting die voor een POI wordt voorgelezen/geëxporteerd:
 * - met samenvatting die zelf een taal meegeeft (zin uit Wikidata,
 *   gemeente-terugval): die taal;
 * - met samenvatting: de taal van het Wikipedia-artikel;
 * - anders: de taal van de Wikidata-omschrijving (xml:lang);
 * - eigen POI: de taal uit de kolom lang van de CSV (0.37.0-beta, LV1a);
 * - onbekend: de taal van de telefoon.
 *
 * @param {object} poi
 * @param {{summary?:object}|null} entry - samenvatting uit stap 5, of null
 * @returns {string} taalcode, bijv. 'fr' of 'nl-NL'
 */
export function toelichtingTaal(poi, entry) {
  if (entry && entry.summary) {
    const t =
      bruikbaar(entry.summary.lang) ||
      bruikbaar(poi.articleLanguage) ||
      bruikbaar(taalVanUrl(poi.wikipediaUrl))
    if (t) return t
  } else {
    const t = bruikbaar(poi.descriptionLanguage)
    if (t) return t
    // Eigen POI (0.37.0-beta, LV1a): taal uit de kolom lang van de CSV. Zelfde
    // taal als het toestel → de stem van het toestel (met regio, bijv. 'nl-NL').
    const eigen = poi.eigen ? bruikbaar(poi.lang) : null
    if (eigen) return basisTaal(eigen) === basisTaal(telefoonTaal()) ? telefoonTaal() : eigen
  }
  return telefoonTaal()
}

/**
 * Taal van de toelichting zoals de bron hem opgeeft, zonder gok (0.35.1-beta,
 * LC2a), voor de kolom lang van de CSV-export: de taal van de samenvatting
 * (DeepL-vertaling, zin uit Wikidata), anders van het Wikipedia-artikel;
 * zonder samenvatting de taal van de Wikidata-omschrijving. Onbekend: null
 * (niet de taal van de telefoon, zoals toelichtingTaal). Ongewijzigd, dus ook
 * Wikipedia-namen als 'simple'; de export maakt er een taalcode van.
 *
 * @param {object} poi
 * @param {{summary?:object}|null} entry
 * @returns {?string}
 */
export function bekendeTekstTaal(poi, entry) {
  const goed = (c) => (c && c !== 'mul' ? String(c) : null)
  if (entry && entry.summary) {
    return goed(entry.summary.lang) || goed(poi.articleLanguage) || goed(taalVanUrl(poi.wikipediaUrl))
  }
  return goed(poi.descriptionLanguage)
}

/**
 * Taal van de naam voor de kolom namelang van de CSV-export (0.36.0-beta,
 * NW1a/NW2a): de taal waarin de naam staat (labelLanguage: Wikidata-label of
 * Wikipedia-titel), zonder gok met de telefoontaal. Een naam zonder vaste
 * taal ('mul' of onbekend) krijgt de taal van de tekst (tekstTaal), net als
 * onderweg (N5a: zelfde stem als de toelichting); zonder tekst: null.
 *
 * @param {object} poi
 * @param {?string} [tekstTaal] - wat in de kolom lang komt, of leeg
 * @returns {?string}
 */
export function bekendeNaamTaal(poi, tekstTaal = null) {
  const c = poi && poi.labelLanguage
  if (c && c !== 'mul') return String(c)
  return tekstTaal || null
}

/**
 * Taal van de naam (label) van een POI: de taal die de Wikidata-
 * labelservice meegaf (labelLanguage). Bij 'mul', onbekend of dezelfde
 * basistaal als het toestel: de taal van het toestel (met regio, bijv.
 * 'nl-NL', voor de juiste stem).
 *
 * Vangnet (0.24.3, N5a): een naam zonder bekende taal ('mul' =
 * taalonafhankelijk, of onbekend) krijgt bij een toelichting de stem van de
 * toelichting in plaats van die van het toestel. Zo spreekt een Spaanse stem
 * "Hervormde kerk" niet onverstaanbaar uit. Een naam in een echte taal houdt
 * zijn stem ("Monument aux morts" Frans, ook bij een Nederlandse toelichting);
 * de Engelse naam bij een Nederlandse kerk lost N4a op (naam in de taal van
 * het land, wikidata-search.js).
 *
 * @param {object} poi
 * @param {?string} [toelichting] - taal van de toelichting (toelichtingTaal), of null
 * @returns {string} taalcode, bijv. 'fr' of 'nl-NL'
 */
export function labelTaal(poi, toelichting = null) {
  const t = bruikbaar(poi && poi.labelLanguage)
  if (!t && toelichting && !(poi && poi.eigen)) return toelichting
  const toestel = telefoonTaal()
  if (!t || basisTaal(t) === basisTaal(toestel)) return toestel
  return t
}

// Klokrichting per taal (basistaal van het toestel). Alleen talen waarvoor
// de zin met zekerheid klopt; voor andere talen vervalt de klokrichting.
// Getallen als cijfers: de stem van die taal spreekt ze zelf goed uit.
const KLOK_ZINNEN = {
  nl: (uur) => `Op ${uur} uur.`,
  de: (uur) => `Auf ${uur} Uhr.`,
  en: (uur) => `At ${uur} o'clock.`,
  fr: (uur) => (uur === 1 ? 'À 1 heure.' : `À ${uur} heures.`),
  es: (uur) => (uur === 1 ? 'A la 1.' : `A las ${uur}.`),
  it: (uur) => `A ore ${uur}.`,
}

/**
 * Klokrichting als korte zin (taal: zie zinTaal).
 *
 * @param {number|null} uur - 1–12, of null/onbekend
 * @param {string} [taal] - taalcode; standaard zinTaal()
 * @returns {{tekst:string, lang:string}|null} null bij onbekende richting of
 *   een taal zonder vertaling
 */
export function klokZin(uur, taal = zinTaal()) {
  if (!Number.isInteger(uur) || uur < 1 || uur > 12) return null
  const maak = KLOK_ZINNEN[basisTaal(taal)]
  const tekst = maak ? maak(uur) : klokTekst(taal, uur)
  return tekst ? { tekst, lang: taal } : null
}

/**
 * Afstand afgerond voor het uitspreken (0.19.3, T3b, keuze B1): onder 1 km
 * op 50 m, vanaf 1 km op 0,1 km.
 *
 * @param {number} meters
 * @returns {{eenheid:'m'|'km', waarde:number}|null} null bij een ongeldige afstand
 */
export function afstandAfgerond(meters) {
  if (!Number.isFinite(meters) || meters < 0) return null
  const m = Math.round(meters / 50) * 50
  if (m < 1000) return { eenheid: 'm', waarde: m }
  return { eenheid: 'km', waarde: Math.round(meters / 100) / 10 }
}

// Getal met decimale komma (behalve Engels); hele kilometers zonder ",0".
function getal(waarde, komma) {
  const t = Number.isInteger(waarde) ? String(waarde) : waarde.toFixed(1)
  return komma ? t.replace('.', ',') : t
}

// Afstandszin per taal (zelfde talen als KLOK_ZINNEN); eindigt op een
// dubbele punt, daarna volgt de naam.
const AFSTAND_ZINNEN = {
  nl: ({ eenheid, waarde }) =>
    eenheid === 'm' ? `Op ${waarde} meter:` : `Op ${getal(waarde, true)} kilometer:`,
  de: ({ eenheid, waarde }) =>
    eenheid === 'm'
      ? `In ${waarde} Metern:`
      : `In ${getal(waarde, true)} ${waarde === 1 ? 'Kilometer' : 'Kilometern'}:`,
  en: ({ eenheid, waarde }) =>
    eenheid === 'm'
      ? `${waarde} metres away:`
      : `${getal(waarde, false)} ${waarde === 1 ? 'kilometre' : 'kilometres'} away:`,
  fr: ({ eenheid, waarde }) =>
    eenheid === 'm'
      ? `À ${waarde} mètres :`
      : `À ${getal(waarde, true)} ${waarde < 2 ? 'kilomètre' : 'kilomètres'} :`,
  es: ({ eenheid, waarde }) =>
    eenheid === 'm'
      ? `A ${waarde} metros:`
      : `A ${getal(waarde, true)} ${waarde === 1 ? 'kilómetro' : 'kilómetros'}:`,
  it: ({ eenheid, waarde }) =>
    eenheid === 'm'
      ? `A ${waarde} metri:`
      : `A ${getal(waarde, true)} ${waarde === 1 ? 'chilometro' : 'chilometri'}:`,
}

/**
 * Afstand tot de POI als begin van de aankondiging ("Op 900 meter:"), in de
 * taal van het toestel. Of de afstand genoemd wordt (drempel) beslist
 * voorleestekst.js.
 *
 * @param {number} meters
 * @param {string} [taal] - taalcode; standaard zinTaal()
 * @returns {{tekst:string, lang:string}|null} null bij een ongeldige afstand
 *   of een taal zonder vertaling
 */
export function afstandZin(meters, taal = zinTaal()) {
  const a = afstandAfgerond(meters)
  if (!a) return null
  const maak = AFSTAND_ZINNEN[basisTaal(taal)]
  const tekst = maak ? maak(a) : afstandTekst(taal, a)
  return tekst ? { tekst, lang: taal } : null
}
