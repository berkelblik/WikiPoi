/**
 * voorleestekst.js
 *
 * Pure functies (zonder React of geluid) voor de tekst die bij een POI wordt
 * voorgelezen (stap 7) en geëxporteerd (stap 6, kolom desc), zodat beide
 * dezelfde regel volgen. Netwerkloze test: test-voorleestekst.js.
 *
 * Naam bij het voorlezen (0.13.0): een zin uit Wikidata begint met het soort
 * object ("Oorlogsmonument, ter herdenking …") en noemt de naam niet; ook
 * eigen beschrijvingen doen dat vaak niet. Daarom komt de naam vóór de
 * toelichting als die er nog niet in staat (keuze 1B). Volgorde: klokzin →
 * naam → toelichting (keuze 2A). Wikipedia-samenvattingen beginnen meestal
 * met de naam en blijven dan ongewijzigd.
 *
 * Afstand (0.19.3, T3b): ligt de POI bij het voorlezen verder dan
 * AFSTAND_NOEMEN_M weg (hij triggert bij het routepunt, maar ligt zelf ver
 * van de route), dan begint de aankondiging met de afstand in plaats van de
 * klokrichting, en volgt altijd de naam: "Op 900 meter: Hervormde kerk. …"
 * (keuzes A1, B1, C zonder klok, D1, E1). Ook op het eco-scherm.
 *
 * Naam met categoriewoord (0.24.3, C1a–C5a): klinkt de naam in een andere
 * taal dan de aankondigingen (Spaanse telefoon, Nederlandse kerk), dan gaat
 * er een categoriewoord in de taal van de aankondigingen aan vooraf:
 * "Iglesia:" (Spaanse stem) "Hervormde kerk." (Nederlandse stem). Een naam die
 * niet in voorleestaal 1 is, krijgt de stem van de toelichting (N5a, taal.js).
 *
 * Markering (0.37.0-beta, MK1c): in de beschrijving van een eigen POI klinkt
 * `[{fr}Bastogne]` met een Franse stem en `[term]` met de stem van de naam
 * (kolom namelang); zie markering.js. Op het scherm en voor ElevenLabs gaat
 * de tekst zonder haakjes (leesbareToelichting); de export houdt ze
 * (toelichtingVan).
 */
import { afstandZin, basisTaal, klokZin, labelTaal, telefoonTaal, toelichtingTaal } from '../taal.js'
import { markeringDelen, zonderMarkering } from '../markering.js'
import { aankondigTaal, categorieWoord } from '../aankondigtaal.js'

/** Vanaf deze afstand (m) tot de POI wordt de afstand genoemd (keuze A1). */
export const AFSTAND_NOEMEN_M = 300

/** Wordt bij deze afstand (m) tot de POI de afstand genoemd? */
export function afstandNoemen(afstand) {
  return Number.isFinite(afstand) && afstand > AFSTAND_NOEMEN_M
}

// Kleine letters, zonder accenten, leestekens als spatie, enkele spaties.
function vergelijkbaar(tekst) {
  return String(tekst || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/**
 * Staat de naam al in de tekst? Vergelijking zonder hoofdletters, accenten
 * en leestekens, op hele woorden ("Kerk" telt niet in "kerkgebouw"). Een
 * toevoeging tussen haakjes aan het eind van de naam ("Sint-Jan (Laren)")
 * hoeft niet in de tekst te staan.
 *
 * @param {string} naam
 * @param {string} tekst
 * @returns {boolean} true als de naam erin staat (of er geen naam is)
 */
export function naamInTekst(naam, tekst) {
  const volledig = vergelijkbaar(naam)
  if (!volledig) return true
  const t = ` ${vergelijkbaar(tekst)} `
  if (t.includes(` ${volledig} `)) return true
  const kern = vergelijkbaar(String(naam).replace(/\s*\([^()]*\)\s*$/, ''))
  return Boolean(kern) && kern !== volledig && t.includes(` ${kern} `)
}

/** Naam als zin: met een punt, tenzij die al op . ! of ? eindigt. */
export function naamZin(naam) {
  const n = String(naam || '').trim()
  if (!n) return ''
  return /[.!?…]$/.test(n) ? n : `${n}.`
}

/**
 * "Naam. Toelichting" als de naam niet al in de toelichting staat; zonder
 * toelichting leeg. Tekst van de ElevenLabs-stem (elevenTekst). Tot 0.34.1-beta
 * ook de kolom desc van de CSV-export; sinds 0.35.0-beta (X4a) alleen de
 * toelichting, want EuroPoi zegt de naam zelf al.
 *
 * @param {string} naam
 * @param {string} toelichting
 * @returns {string}
 */
export function tekstMetNaam(naam, toelichting) {
  const t = String(toelichting || '').trim()
  if (!t) return ''
  if (naamInTekst(naam, t)) return t
  return `${naamZin(naam)} ${t}`
}

/**
 * Toelichting van een POI: de samenvatting uit stap 5 (Wikipedia of zin uit
 * Wikidata), anders de eigen beschrijving of de Wikidata-omschrijving.
 * Dezelfde keuze als de CSV-export.
 */
export function toelichtingVan(poi, samenvattingen) {
  const entry = samenvattingen ? samenvattingen[poi.id] || null : null
  return (entry && entry.summary ? entry.summary.extractShort || '' : poi.description || '').trim()
}

/**
 * Toelichting zoals hij op het scherm, in de melding en voor ElevenLabs
 * staat (0.37.0-beta, MK2a/MK3a): bij een eigen POI zonder haakjes en
 * taalcodes van de markering; anders gelijk aan toelichtingVan.
 */
export function leesbareToelichting(poi, samenvattingen) {
  const t = toelichtingVan(poi, samenvattingen)
  return poi && poi.eigen ? zonderMarkering(t) : t
}

// Stem voor een taalcode uit een markering: zelfde taal als het toestel →
// de stem van het toestel (met regio).
function stemVoor(code) {
  return basisTaal(code) === basisTaal(telefoonTaal()) ? telefoonTaal() : code
}

// Toelichting als delen { tekst, lang }: bij een eigen POI per gemarkeerd
// stuk een eigen stem (MK1c), anders één deel.
function toelichtingDelen(poi, tekst, tekstTaal) {
  if (!poi.eigen) return [{ tekst, lang: tekstTaal }]
  const naamTaal = poi.namelang ? labelTaal(poi) : null
  return markeringDelen(tekst, { tekstTaal, naamTaal, stem: stemVoor })
}

// Opeenvolgende delen met dezelfde basistaal samenvoegen tot één deel (één
// stem, geen pauze); de taalcode van het laatste deel blijft.
function voegSamen(delen) {
  const uit = []
  delen.forEach((deel) => {
    const vorig = uit[uit.length - 1]
    if (vorig && basisTaal(vorig.lang) === basisTaal(deel.lang)) {
      uit[uit.length - 1] = { tekst: `${vorig.tekst} ${deel.tekst}`, lang: deel.lang }
    } else {
      uit.push(deel)
    }
  })
  return uit
}

// Naamdeel, met een categoriewoord ervoor als de naam in een andere taal
// klinkt dan de aankondigingen (C3a) en de categorie een woord heeft (C1a).
function metCategorie(poi, naamDeel) {
  const taal = aankondigTaal()
  if (basisTaal(naamDeel.lang) === basisTaal(taal)) return [naamDeel]
  const woord = categorieWoord(poi.categoryKey, taal)
  return woord ? [{ tekst: woord, lang: taal }, naamDeel] : [naamDeel]
}

// Afstandszin als de afstand genoemd wordt (en er een vertaling is), anders null.
function afstandDeel(afstand) {
  return afstandNoemen(afstand) ? afstandZin(afstand) : null
}

/**
 * Wat er bij een POI wordt voorgelezen, als lijst van delen
 * { tekst, lang } (elk deel met de stem van zijn taal):
 * - klokrichting ("Op 3 uur.") in de taal van het toestel, als die richting
 *   bekend is en er een vertaling voor die taal is (taal.js, klokZin);
 * - naam, in de taal van het label, als die niet al in de toelichting staat;
 * - toelichting, in de taal van die tekst; bij een eigen POI met markering
 *   per gemarkeerd stuk de stem van zijn taal (0.37.0-beta, MK1c).
 * Zonder toelichting: naam en dan klokrichting (de bel zegt anders niets).
 * Ligt de POI verder dan AFSTAND_NOEMEN_M weg (0.19.3): afstand in plaats van
 * de klokrichting, dan altijd de naam, dan de toelichting.
 * Delen met dezelfde basistaal worden één deel.
 *
 * @param {object} poi
 * @param {object|null} samenvattingen - per POI-id { summary, … } uit stap 5
 * @param {number|null} klok - klokrichting 1–12, of null (eco, terugval)
 * @param {number|null} [afstand] - afstand (m) tot de POI bij het voorlezen,
 *   of null (niet noemen)
 * @returns {{tekst:string, lang:string}[]}
 */
export function voorleesDelen(poi, samenvattingen, klok, afstand = null) {
  const entry = samenvattingen ? samenvattingen[poi.id] || null : null
  const beschrijving = toelichtingVan(poi, samenvattingen)
  const tekstTaal = beschrijving ? toelichtingTaal(poi, entry) : null
  const toelichting = beschrijving ? toelichtingDelen(poi, beschrijving, tekstTaal) : []
  const naam = naamZin(poi.label)
  const naamDelen = naam ? metCategorie(poi, { tekst: naam, lang: labelTaal(poi, tekstTaal) }) : []
  const ver = afstandDeel(afstand)
  if (ver) {
    return voegSamen([ver, ...naamDelen, ...toelichting].filter(Boolean))
  }
  const richting = klokZin(klok)
  if (toelichting.length === 0) {
    return voegSamen([...naamDelen, richting].filter(Boolean))
  }
  const leesbaar = poi.eigen ? zonderMarkering(beschrijving) : beschrijving
  const metNaam = naamDelen.length > 0 && !naamInTekst(poi.label, leesbaar) ? naamDelen : []
  return voegSamen([richting, ...metNaam, ...toelichting].filter(Boolean))
}

/**
 * Wat er bij een POI met audio vóór de mp3 wordt uitgesproken (0.19.3, H1):
 * ver weg de afstand en de naam ("Op 900 meter: Hervormde kerk."), ook bij
 * eco; anders de klokzin (null bij eco of onbekende richting).
 *
 * @param {object} poi
 * @param {number|null} klok - klokrichting 1–12, of null (eco)
 * @param {number|null} [afstand] - afstand (m) tot de POI, of null
 * @param {{zonderNaam?: boolean}} [opties] - zonderNaam: geen naam na de afstand
 *   (ElevenLabs, 0.33.0-beta: de naam zit in de mp3)
 * @returns {{tekst:string, lang:string}[]}
 */
export function audioOpening(poi, klok, afstand = null, { zonderNaam = false } = {}) {
  const ver = afstandDeel(afstand)
  // ElevenLabs (0.33.0-beta): de naam zit al in de mp3, alleen de afstand.
  if (ver && zonderNaam) return [ver]
  if (ver) {
    const naam = naamZin(poi.label)
    return voegSamen([ver, ...(naam ? metCategorie(poi, { tekst: naam, lang: labelTaal(poi) }) : [])])
  }
  const richting = klokZin(klok)
  return richting ? [richting] : []
}

/**
 * Talen die bij deze POI's te horen zijn (0.38.1-beta, GV2a/GV3a): de
 * aankondiging, de naam, de toelichting en gemarkeerde woorden, als
 * basiscodes ('nl', 'fr', …) zonder dubbele.
 *
 * @param {object[]} pois
 * @param {object|null} samenvattingen
 * @returns {string[]}
 */
export function talenVanPois(pois, samenvattingen) {
  const talen = new Set()
  ;(pois || []).forEach((poi) =>
    voorleesDelen(poi, samenvattingen, 12).forEach((deel) => talen.add(basisTaal(deel.lang)))
  )
  return [...talen].filter(Boolean)
}
