/**
 * stemmen.js
 *
 * Voor welke talen heeft de telefoon een stem, en welke taal krijgen de
 * aankondigingen onderweg (0.24.2, T1a)?
 *
 * - stemTalen(): talen waarvoor de telefoon kan voorlezen. Op het toestel via
 *   TextToSpeech.getSupportedLanguages() (@capacitor-community/text-to-speech),
 *   in de browser via speechSynthesis.getVoices() (die lijst komt soms pas
 *   na het event 'voiceschanged'). null als het niet te bepalen is.
 * - bepaalAankondigTaal(): de keuze uit aankondigtaal.js (kiesAankondigTaal)
 *   met de telefoontaal, de stem van de bediening als terugval en de
 *   stemmen hierboven; zet hem ook (zetAankondigTaal).
 */
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { kiesAankondigTaal, zetAankondigTaal } from './aankondigtaal.js'
import { telefoonTaal } from './taal.js'
import { stemTaal } from './vertaal.js'
import { zetStemLijst } from './stemKeuze.js'

// Zo lang wachten op de stemmenlijst van de browser.
const WACHT_OP_STEMMEN_MS = 1500

function browserStemmen() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve(null)
  const synth = window.speechSynthesis
  const lijst = () => synth.getVoices().map((v) => v.lang)
  const nu = lijst()
  if (nu.length > 0) return Promise.resolve(nu)
  return new Promise((klaar) => {
    const klok = setTimeout(() => {
      synth.removeEventListener('voiceschanged', bij)
      const l = lijst()
      klaar(l.length > 0 ? l : null)
    }, WACHT_OP_STEMMEN_MS)
    function bij() {
      clearTimeout(klok)
      synth.removeEventListener('voiceschanged', bij)
      const l = lijst()
      klaar(l.length > 0 ? l : null)
    }
    synth.addEventListener('voiceschanged', bij)
  })
}

/**
 * Alle stemmen van de telefoon (0.38.0-beta, ST1a), in de volgorde waarin
 * TextToSpeech.speak({ voice }) ze nummert; null als het niet lukt. Zet de
 * lijst ook in spreek.js (zetStemLijst), zodat een gekozen stem gebruikt wordt.
 */
export async function laadStemLijst() {
  const haal = async () => {
    try {
      const r = await TextToSpeech.getSupportedVoices()
      return r && Array.isArray(r.voices) ? r.voices : null
    } catch {
      return null
    }
  }
  let lijst = await haal()
  // Browser: de lijst komt soms pas na 'voiceschanged' (zie browserStemmen).
  if ((!lijst || lijst.length === 0) && typeof window !== 'undefined' && window.speechSynthesis) {
    await browserStemmen()
    lijst = await haal()
  }
  zetStemLijst(lijst)
  return lijst
}

/** Talen waarvoor de telefoon een stem heeft, of null (onbekend). */
export async function stemTalen() {
  try {
    const r = await TextToSpeech.getSupportedLanguages()
    if (r && Array.isArray(r.languages) && r.languages.length > 0) return r.languages
  } catch {
    // Niet beschikbaar: dan de browserlijst.
  }
  try {
    return await browserStemmen()
  } catch {
    return null
  }
}

/**
 * Taal van de aankondigingen bepalen en (met zet, standaard) zetten.
 * Instellingen (I1) toont hem alleen: zet = false.
 * @returns {Promise<{taal:string, reden:string, telefoon:string, stemBekend:boolean}>}
 */
export async function bepaalAankondigTaal({ zet = true } = {}) {
  const stemmen = await stemTalen()
  const keuze = kiesAankondigTaal({ telefoon: telefoonTaal(), terugval: stemTaal(), stemmen })
  if (zet) zetAankondigTaal(keuze.taal)
  return { ...keuze, stemBekend: Array.isArray(stemmen) }
}

/** Regel voor het logboek (altijd Nederlands): "aankondigingen: ur (stem aanwezig)". */
export function aankondigLogTekst(k) {
  if (k.reden === 'telefoon') {
    return `aankondigingen: ${k.taal} (${k.stemBekend ? 'stem aanwezig' : 'stemmen onbekend'})`
  }
  const waarom = k.reden === 'geenStem' ? 'geen stem' : 'geen zinnen voor deze taal'
  return `aankondigingen: ${k.telefoon} → ${k.taal} (${waarom})`
}
