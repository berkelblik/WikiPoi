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
 * Soort stem (0.38.1-beta, GV1a; Peter 23 dec: per taal zelf kiezen is
 * gokken): instelling stemSoort 'man' / 'vrouw' / 'android'. Bij man of vrouw
 * kiest WikiPoi in elke taal zelf een stem van dat soort (kiesStem), met de
 * lijst in stemGeslacht.js. Volgorde: zelf gekozen stem → soort stem →
 * standaardstem van Android.
 *
 * Puur (geen React, geen Capacitor): netwerkloos getest in test-stemKeuze.js.
 */

import { geslachtVan } from './stemGeslacht.js'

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

/** 'fr-BE' → 'fr'; 'pt_BR' → 'pt'; Noors 'no' → 'nb' (zo heten de stemmen). */
export function basis(code) {
  const b = String(code || '')
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')[0]
  return b === 'no' ? 'nb' : b
}

/** 'fr-BE' → 'be'; zonder streek ''. */
function streek(code) {
  const deel = String(code || '')
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')
    .slice(1)
    .find((d) => /^[a-z]{2}$/.test(d))
  return deel || ''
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
 * @returns {Array<{index:number, nr:number, uri:string, lang:string, naam:string, geslacht:?string}>}
 */
export function stemmenVoorTaal(stemmen, taal, opties = {}) {
  const b = basis(taal)
  const uit = []
  ;(stemmen || []).forEach((v, index) => {
    if (bruikbaar(v, opties) && basis(v.lang) === b) {
      uit.push({
        index,
        nr: uit.length + 1,
        uri: v.voiceURI,
        lang: v.lang,
        naam: v.name || '',
        geslacht: geslachtVan(v.voiceURI),
      })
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

// Streek als de tekst er geen noemt ('en') en de telefoon een andere taal heeft.
const HOOFDSTREEK = { en: 'gb', bn: 'in' }

/**
 * Welke stem klinkt er voor een taal? Eerst de zelf gekozen stem, dan een
 * stem van de gevraagde soort (GV1a), anders de standaardstem (stem: null).
 *
 * Bij de soort: liefst de streek van de tekst ('pt-BR'), dan die van de
 * telefoon, dan het land van de taal zelf (fr → Frankrijk, en → Groot-
 * Brittannië), dan een andere streek; binnen een streek de eerste.
 *
 * @param {Array<object>} stemmen - getSupportedVoices()
 * @param {object} keuze - leesStemKeuze()
 * @param {string} taal
 * @param {{web?:boolean, soort?:string, telefoon?:string}} [opties]
 * @returns {{stem:?object, bron:'zelf'|'soort'|'standaard', weg:?string}}
 *   stem zoals in stemmenVoorTaal; weg = zelf gekozen stem die er niet meer is
 */
export function kiesStem(stemmen, keuze, taal, { web = false, soort = 'android', telefoon = '' } = {}) {
  const b = basis(taal)
  const lijstTaal = stemmenVoorTaal(stemmen, b, { web })
  const uri = keuze ? keuze[b] || null : null
  const zelf = uri ? lijstTaal.find((s) => s.uri === uri) : null
  if (zelf) return { stem: zelf, bron: 'zelf', weg: null }
  if (soort === 'man' || soort === 'vrouw') {
    const wens = [
      streek(taal),
      basis(telefoon) === b ? streek(telefoon) : '',
      HOOFDSTREEK[b] || (b === 'nb' ? 'no' : b),
    ]
    const rang = (s) => {
      const i = wens.indexOf(streek(s.lang) || '-')
      return i < 0 ? wens.length : i
    }
    const [beste] = lijstTaal
      .filter((s) => s.geslacht === soort)
      .sort((x, y) => rang(x) - rang(y) || x.index - y.index)
    if (beste) return { stem: beste, bron: 'soort', weg: uri }
  }
  return { stem: null, bron: 'standaard', weg: uri }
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
 * Regel voor het logboek (altijd Nederlands; ST2a, GV3a), bij de start van een
 * rit: per taal de stem en of die man of vrouw is.
 * "stemmen (soort: man): fr = stem 2 (fr-fr-x-frb-local, man), cs = standaard
 * (geen mannenstem bekend), nl = stem 1 (nl-nl-x-lfc-local, vrouw, zelf gekozen)".
 *
 * @param {Array<object>} stemmen
 * @param {object} keuze
 * @param {{web?:boolean, soort?:string, telefoon?:string, talen?:string[]}} [opties]
 *   talen: talen die in de route voorkomen (talenVanPois); de talen met een
 *   zelf gekozen stem komen er altijd bij
 */
export function stemLogTekst(stemmen, keuze, { talen = [], ...opties } = {}) {
  const soort = opties.soort || 'android'
  const kop = `stemmen (soort: ${soort === 'android' ? 'zoals Android' : soort})`
  const alle = [...new Set([...talen.map(basis), ...Object.keys(keuze || {})])].filter(Boolean).sort()
  if (alle.length === 0) return `${kop}: standaard`
  const delen = alle.map((taal) => {
    const { stem, bron, weg } = kiesStem(stemmen, keuze, taal, opties)
    const reden = []
    if (stem) reden.push(stemLogNaam(stem.uri))
    if (bron === 'zelf') reden.push('zelf gekozen')
    if (weg) reden.push(`gekozen stem niet gevonden: ${weg}`)
    if (!stem && soort !== 'android') {
      reden.push(soort === 'man' ? 'geen mannenstem bekend' : 'geen vrouwenstem bekend')
    }
    const naam = stem ? `stem ${stem.nr}` : 'standaard'
    return `${taal} = ${naam}${reden.length > 0 ? ` (${reden.join(', ')})` : ''}`
  })
  return `${kop}: ${delen.join(', ')}`
}

/** "fr-fr-x-frd-local, man" of "nl-NL-language, man/vrouw onbekend" (logboek). */
export function stemLogNaam(uri) {
  return `${uri}, ${geslachtVan(uri) || 'man/vrouw onbekend'}`
}
