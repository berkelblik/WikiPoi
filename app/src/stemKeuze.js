/**
 * stemKeuze.js
 *
 * Stem per taal (0.38.0-beta, ST1a, ST2a): in Instellingen kies je per taal
 * een vaste stem van de telefoon (bijv. voor nl, fr en de telkens een
 * mannenstem), zodat aankondiging, naam, tekst en markering bij elkaar passen.
 * Android zegt niet of een stem een man of een vrouw is; je kiest daarom op
 * het gehoor ("Proberen").
 *
 * Bewaard per basistaal ('fr', niet 'fr-FR') op de naam van de stem
 * (voiceURI, bijv. 'fr-fr-x-frd-local'), in localStorage onder STEM_SLEUTEL.
 * TextToSpeech.speak() wil een nummer (index in getSupportedVoices()); dat
 * nummer wordt pas bij het spreken opgezocht (stemIndex), want de lijst kan
 * veranderen als er stemmen bij komen of weg gaan. Een verdwenen stem → de
 * standaardstem (geen nummer).
 *
 * In de app alleen stemmen die zonder internet werken (localService);
 * onderweg is er niet altijd verbinding. In de webversie alle stemmen van de
 * browser (daar zijn de goede stemmen vaak online).
 *
 * Puur (geen React, geen Capacitor): netwerkloos getest in test-stemKeuze.js.
 */

export const STEM_SLEUTEL = 'wikipoi.stemmen'

// Stemmenlijst van de telefoon (getSupportedVoices), gezet door laadStemLijst (stemmen.js) bij de
// start van een rit en in Instellingen; spreek.js zoekt er het nummer van de gekozen stem in.
let lijst = null

export function zetStemLijst(l) {
  lijst = Array.isArray(l) ? l : null
}

export function stemLijst() {
  return lijst
}

function standaardOpslag() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

/** 'fr-BE' → 'fr'; 'pt_BR' → 'pt'. */
export function basis(code) {
  return String(code || '')
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')[0]
}

/** Bewaarde keuzes: { fr: 'fr-fr-x-frd-local', … }; ongeldig of leeg → {}. */
export function leesStemKeuze(opslag = standaardOpslag()) {
  try {
    const tekst = opslag ? opslag.getItem(STEM_SLEUTEL) : null
    const ruw = tekst ? JSON.parse(tekst) : null
    const uit = {}
    if (ruw && typeof ruw === 'object') {
      Object.keys(ruw).forEach((k) => {
        if (/^[a-z]{2,3}$/.test(k) && typeof ruw[k] === 'string' && ruw[k]) uit[k] = ruw[k]
      })
    }
    return uit
  } catch {
    return {}
  }
}

/**
 * Stem voor een taal bewaren; uri leeg of null = weer de standaardstem.
 * @returns {object} de keuzes zoals ze nu bewaard zijn
 */
export function bewaarStemKeuze(taal, uri, opslag = standaardOpslag()) {
  const keuze = leesStemKeuze(opslag)
  const b = basis(taal)
  if (!b) return keuze
  if (uri) keuze[b] = String(uri)
  else delete keuze[b]
  try {
    if (opslag) {
      if (Object.keys(keuze).length > 0) opslag.setItem(STEM_SLEUTEL, JSON.stringify(keuze))
      else opslag.removeItem(STEM_SLEUTEL)
    }
  } catch {
    // Bewaren is een gemak, geen voorwaarde.
  }
  return keuze
}

/** Is deze stem te kiezen? In de app alleen stemmen zonder internet. */
function bruikbaar(v, { web = false } = {}) {
  return Boolean(v && v.voiceURI && v.lang) && (web || v.localService !== false)
}

/**
 * Stemmen voor één taal, met hun nummer in de hele lijst (index) en een
 * volgnummer (nr, 1, 2, …) voor op het scherm.
 *
 * @param {Array<{voiceURI:string, name?:string, lang:string, localService?:boolean}>} stemmen
 * @param {string} taal
 * @param {{web?:boolean}} [opties]
 * @returns {Array<{index:number, nr:number, uri:string, lang:string, naam:string}>}
 */
export function stemmenVoorTaal(stemmen, taal, opties = {}) {
  const b = basis(taal)
  const uit = []
  ;(stemmen || []).forEach((v, index) => {
    if (bruikbaar(v, opties) && basis(v.lang) === b) {
      uit.push({ index, nr: uit.length + 1, uri: v.voiceURI, lang: v.lang, naam: v.name || '' })
    }
  })
  return uit
}

/**
 * Talen waarvoor er minstens één stem te kiezen is, als basiscodes
 * ('de', 'fr', …), in de volgorde van de lijst, zonder dubbele.
 */
export function talenMetStemmen(stemmen, opties = {}) {
  const gezien = new Set()
  ;(stemmen || []).forEach((v) => {
    if (bruikbaar(v, opties)) gezien.add(basis(v.lang))
  })
  return [...gezien].filter(Boolean)
}

/**
 * Nummer van de gekozen stem voor een taal in de hele lijst, voor
 * TextToSpeech.speak({ voice }); null als er niets gekozen is of de stem
 * er niet (meer) is.
 */
export function stemIndex(stemmen, keuze, taal) {
  const uri = keuze ? keuze[basis(taal)] : null
  if (!uri || !Array.isArray(stemmen)) return null
  const i = stemmen.findIndex((v) => v && v.voiceURI === uri)
  return i >= 0 ? i : null
}

// Korte proefzin in de taal zelf (voor "Proberen").
const PROEFZINNEN = {
  nl: 'Dit is een proef van WikiPoi.',
  de: 'Das ist eine Probe von WikiPoi.',
  en: 'This is a WikiPoi test.',
  fr: 'Ceci est un essai de WikiPoi.',
  es: 'Esto es una prueba de WikiPoi.',
  it: 'Questa è una prova di WikiPoi.',
  pt: 'Isto é um teste do WikiPoi.',
}

/** Proefzin voor een taal; zonder eigen zin "WikiPoi: <naam van de taal in die taal>." */
export function proefZin(taal) {
  const b = basis(taal)
  if (PROEFZINNEN[b]) return PROEFZINNEN[b]
  try {
    const naam = new Intl.DisplayNames([b], { type: 'language' }).of(b)
    if (naam && naam !== b) return `WikiPoi: ${naam}.`
  } catch {
    // dan de algemene zin
  }
  return 'WikiPoi.'
}

/**
 * Regel voor het logboek (altijd Nederlands, ST2a), bij de start van een rit:
 * "stemmen: fr = stem 2 (fr-fr-x-frd-local), nl = stem 1 (nl-nl-x-bmh-local)"
 * of "stemmen: standaard"; een gekozen stem die er niet meer is:
 * "de = standaard (gekozen stem niet gevonden: …)".
 */
export function stemLogTekst(stemmen, keuze, opties = {}) {
  const talen = Object.keys(keuze || {}).sort()
  if (talen.length === 0) return 'stemmen: standaard'
  const delen = talen.map((taal) => {
    const lijst = stemmenVoorTaal(stemmen, taal, opties)
    const s = lijst.find((x) => x.uri === keuze[taal])
    return s
      ? `${taal} = stem ${s.nr} (${s.uri})`
      : `${taal} = standaard (gekozen stem niet gevonden: ${keuze[taal]})`
  })
  return `stemmen: ${delen.join(', ')}`
}
