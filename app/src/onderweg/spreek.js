/**
 * spreek.js
 *
 * Voorleeswachtrij voor stap 7 "Onderweg", via
 * @capacitor-community/text-to-speech (Android: native TTS; browser:
 * speechSynthesis). Teksten worden na elkaar uitgesproken, nooit door elkaar;
 * TextToSpeech.speak() wacht tot de tekst helemaal is uitgesproken.
 * Zelfde principe als de wachtrij in EuroPoi (src/audioEngine.js).
 *
 * Elke tekst heeft een eigen taal (lang). Lukt uitspreken in die taal niet
 * (bijv. geen stem voor die taal op het toestel), dan volgt één nieuwe
 * poging in appTaal() (stem van de bedieningstaal, 0.23.0).
 *
 * Naast tekst kan de wachtrij een fietsbel bevatten: een kort geluid dat de
 * gebruiker voorbereidt op het bericht dat volgt, in plaats van een
 * gesproken naam. De volgende tekst start pas als de bel is uitgeklonken.
 * - bel(): één belletje (lijstweergave);
 * - dubbeleBel(): bel 1, na tussenpozeMs bel 2 (eco-scherm);
 * - belNu(): direct, buiten de wachtrij (tikken op het eco-scherm).
 * Geluid: "Bike bell" (freesound_community, Pixabay, nr. 40094), ingekort
 * tot één belletje; Pixabay Content License.
 *
 * Audio van eigen POI's (0.11.0): speelAudio() zet een mp3 (internetlink
 * of gekoppeld lokaal bestand, zie mp3bron.js) in de wachtrij. De bronnen
 * worden na elkaar geprobeerd; begint een bron niet binnen AUDIO_START_MS
 * te klinken (geen verbinding, laadfout), dan volgt de volgende bron, en
 * als geen enkele bron lukt de terugvaltekst (voorlezen), zoals EuroPoi
 * (src/audioEngine.js, 7 s). Afspelen via HTML-audio in de WebView.
 *
 * Bel via een melding (0.30.1-beta, N1a): HTML-audio klinkt niet als WikiPoi
 * niet zichtbaar is. bel() en dubbeleBel() kunnen daarom een functie
 * `melding` meekrijgen; die beslist bij het afspelen of er een Android-
 * melding komt (met de fietsbel als meldingsgeluid) en plaatst hem. Geeft
 * hij true (of een belofte met true), dan klinkt geen HTML-bel maar wacht de
 * wachtrij BEL_MELDING_MS (de bel van de melding), ook bij de dubbele bel
 * (een melding klinkt één keer, N1b).
 *
 * mp3 via Android (0.30.7-beta, M9a): ook HTML-audio voor mp3's ligt stil
 * als WikiPoi niet zichtbaar is. speelAudio() kan daarom een functie `natief`
 * meekrijgen; die beslist bij het afspelen (net als `melding`) of de mp3 via
 * de eigen Android-module gaat (eigenGeluid.js). Wachttijden lopen dan in
 * Android zelf.
 *
 * Muziek zachter (0.30.7-beta, M4a): zolang de wachtrij iets laat horen,
 * vraagt WikiPoi Android om andere geluiden (Spotify e.d.) zachter te zetten;
 * FOCUS_NA_MS na het laatste item weer normaal (alleen in de Android-app).
 *
 * Diagnose (proef achtergrond-GPS): met zetDiagnose(fn) krijgt fn(soort,
 * tekst) een melding bij begin, einde en mislukken van bel, voorlezen en
 * mp3 (mp3-start, mp3-einde, mp3-fout, mp3-terugval), voor het logboek
 * (logboek.js).
 */
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import { appTaal } from '../taal.js'
import belUrl from './fietsbel.mp3'
import { maakTijdgrenzen } from './tijdgrens.js'
import { BEL_MELDING_MS } from './poiMelding.js'
import { natiefMogelijk, speelNatief, stopNatief, focusAan, focusUit } from './eigenGeluid.js'

// Wachttijden (veiligheidsgrenzen, tussenpoze) via tijdgrens.js: die verlopen ook als de
// klokjes van de WebView bevroren zijn; useOnderweg roept tikSpreek() aan bij elke positie
// (0.30.0-beta, A2b/A3).
const tijd = maakTijdgrenzen()

/** Verlopen wachttijden afhandelen (bij elke binnenkomende positie). */
export function tikSpreek() {
  return tijd.tik()
}

const TEMPO = 1.0

// Veiligheidsgrens: blijft 'ended' uit (bijv. geluid geblokkeerd), dan gaat
// de wachtrij na deze tijd toch verder. De bel zelf duurt 2,4 s.
const BEL_MAX_MS = 4000

// Een mp3 die niet binnen deze tijd begint te klinken, telt als mislukt
// (zoals EuroPoi). Daarna klinkt hij zo lang als hij duurt.
const AUDIO_START_MS = 7000
// Marge boven de duur van een mp3 voordat de wachtrij toch verdergaat.
const AUDIO_MARGE_MS = 15000

// Hoelang op het plaatsen van een melding wordt gewacht (N1a).
const MELDING_ANTWOORD_MS = 2000

// Muziek pas weer normaal als de wachtrij zo lang leeg is (M4a): niet tussen
// bel, aankondiging en toelichting van één POI op en neer.
const FOCUS_NA_MS = 1500

// Standaard tijd tussen bel 1 en bel 2 bij dubbeleBel().
export const DUBBELE_BEL_TUSSENPOZE_MS = 1000

// Diagnosefunctie (soort, tekst) of null.
let diagnose = null

export function zetDiagnose(fn) {
  diagnose = typeof fn === 'function' ? fn : null
}

function meld(soort, tekst = '') {
  if (!diagnose) return
  try {
    diagnose(soort, tekst)
  } catch {
    // Diagnose mag het voorlezen nooit hinderen.
  }
}

let wachtrij = []
let bezig = false
// Wordt bij stopSpreken() opgehoogd; een lopende lus die een andere
// generatie ziet, stopt zonder verder iets te doen.
let generatie = 0
// Geluiden (bel, mp3) die nu klinken, zodat stopSpreken() ze kan afbreken.
const actieveGeluiden = new Set()

function foutBericht(err) {
  return err && err.message ? err.message : String(err)
}

async function spreekUit(tekst, lang, gen) {
  meld('spreek-start', `${lang}, ${tekst.length} tekens`)
  try {
    await TextToSpeech.speak({ text: tekst, lang, rate: TEMPO })
    meld('spreek-einde', lang)
    return
  } catch (err) {
    if (gen !== generatie) return
    meld('spreek-fout', `${lang}: ${foutBericht(err)}`)
    const terug = appTaal()
    if (lang === terug) {
      console.warn('WikiPoi voorlezen mislukt:', err)
      return
    }
    console.warn('WikiPoi voorlezen in ' + lang + ' mislukt, terugval ' + terug + ':', err)
  }
  const terug = appTaal()
  try {
    await TextToSpeech.speak({ text: tekst, lang: terug, rate: TEMPO })
    meld('spreek-einde', terug)
  } catch (err) {
    meld('spreek-fout', `${terug}: ${foutBericht(err)}`)
    console.warn('WikiPoi voorlezen mislukt:', err)
  }
}

// Start één belletje en geeft een belofte terug die klaar is als de bel is
// uitgeklonken (of mislukt, of de veiligheidsgrens verstreken is). Een fout
// is nooit fataal: dan volgt gewoon de tekst.
function startBel() {
  return new Promise((klaar) => {
    let audio = null
    let timer = null
    let afgerond = false
    // hoe: 'einde', 'fout' of 'tijd' (veiligheidsgrens verstreken).
    const einde = (hoe, tekst = '') => {
      if (afgerond) return
      afgerond = true
      if (timer !== null) timer()
      timer = null
      if (audio) actieveGeluiden.delete(audio)
      meld(hoe === 'einde' ? 'bel-einde' : hoe === 'tijd' ? 'bel-tijd' : 'bel-fout', tekst)
      klaar()
    }
    try {
      meld('bel-start')
      audio = new Audio(belUrl)
      actieveGeluiden.add(audio)
      audio.addEventListener('ended', () => einde('einde'), { once: true })
      audio.addEventListener('error', () => einde('fout', 'laadfout'), { once: true })
      timer = tijd.na(BEL_MAX_MS, () => einde('tijd'))
      const p = audio.play()
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          console.warn('WikiPoi fietsbel mislukt:', err)
          einde('fout', foutBericht(err))
        })
      }
    } catch (err) {
      console.warn('WikiPoi fietsbel mislukt:', err)
      einde('fout', foutBericht(err))
    }
  })
}

// Speelt één audiobron af. Geeft een belofte met true als de bron heeft
// geklonken (tot het einde, of tot een fout of stop ná de start) en false
// als hij niet binnen AUDIO_START_MS begon te klinken.
function speelBron(bron) {
  return new Promise((klaar) => {
    let audio = null
    let timer = null
    let gestart = false
    let afgerond = false
    const omschrijving = `${bron.soort} ${bron.naam}`
    const einde = (gelukt, soort, tekst) => {
      if (afgerond) return
      afgerond = true
      if (timer !== null) timer()
      timer = null
      if (audio) {
        actieveGeluiden.delete(audio)
        if (!gelukt) {
          try {
            audio.pause()
            audio.removeAttribute('src')
            audio.load()
          } catch {
            // Niets aan de hand.
          }
        }
      }
      meld(soort, tekst)
      klaar(gelukt)
    }
    try {
      meld('mp3-start', omschrijving)
      audio = new Audio()
      actieveGeluiden.add(audio)
      audio.preload = 'auto'
      audio.addEventListener(
        'playing',
        () => {
          gestart = true
          if (timer !== null) timer()
          timer = null
          // Veiligheidsgrens: blijft 'ended' uit (bijv. de verbinding valt
          // weg), dan gaat de wachtrij na de duur plus een marge toch verder.
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            timer = tijd.na(audio.duration * 1000 + AUDIO_MARGE_MS, () =>
              einde(true, 'mp3-einde', `${bron.soort}, tijdgrens`)
            )
          }
        },
        { once: true }
      )
      audio.addEventListener('ended', () => einde(true, 'mp3-einde', bron.soort), { once: true })
      // Gepauzeerd ná de start (stopSpreken() of het systeem, bijv. een
      // telefoongesprek): telt als afgerond, zodat de wachtrij verder kan.
      // Bij een gewoon einde komt 'pause' vlak vóór 'ended' (audio.ended).
      audio.addEventListener('pause', () => {
        if (gestart && !audio.ended) einde(true, 'mp3-einde', `${bron.soort}, onderbroken`)
      })
      // Voor stopSpreken() vóór de start (nog aan het laden).
      audio.wikipoiStop = () => einde(true, 'mp3-einde', `${bron.soort}, gestopt`)
      audio.addEventListener('error', () => {
        const code = audio.error ? audio.error.code : '?'
        // Fout na de start: wat al klonk, is gehoord; geen terugval.
        einde(gestart, 'mp3-fout', `${omschrijving}: ${gestart ? 'onderbroken' : 'laadfout'} (code ${code})`)
      })
      timer = tijd.na(AUDIO_START_MS, () => {
        if (!gestart) einde(false, 'mp3-fout', `${omschrijving}: begon niet binnen ${AUDIO_START_MS / 1000} s`)
      })
      audio.src = bron.src
      const p = audio.play()
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          if (!gestart) einde(false, 'mp3-fout', `${omschrijving}: ${foutBericht(err)}`)
        })
      }
    } catch (err) {
      einde(false, 'mp3-fout', `${omschrijving}: ${foutBericht(err)}`)
    }
  })
}

// Speelt één audiobron af via de eigen Android-module (M9a). Zelfde
// betekenis van de uitkomst als speelBron().
async function speelBronNatief(bron) {
  const omschrijving = `${bron.soort} ${bron.naam}`
  meld('mp3-start', `${omschrijving} (android)`)
  try {
    const r = (await speelNatief(bron.src)) || {}
    if (r.gestart) {
      if (r.fout) meld('mp3-fout', `${omschrijving}: ${r.fout}`)
      else meld('mp3-einde', `${bron.soort}, ${r.einde || 'einde'} (android)`)
      return true
    }
    meld('mp3-fout', `${omschrijving}: ${r.fout || 'begon niet'} (android)`)
    return false
  } catch (err) {
    meld('mp3-fout', `${omschrijving}: ${foutBericht(err)} (android)`)
    return false
  }
}

// Moet deze mp3 via Android (M9a)? item.natief beslist op het moment zelf.
function viaAndroid(item) {
  if (!item.natief || !natiefMogelijk()) return false
  try {
    return item.natief() === true
  } catch {
    return false
  }
}

// Bronnen na elkaar proberen; lukt geen enkele, dan de terugvaltekst(en).
async function speelAudioItem(item, gen) {
  if (item.overgeslagen) meld('mp3-fout', item.overgeslagen)
  const android = viaAndroid(item)
  for (const bron of item.bronnen) {
    const gelukt = android ? await speelBronNatief(bron) : await speelBron(bron)
    if (gen !== generatie) return
    if (gelukt) return
  }
  if (item.terugval.length === 0) return
  meld('mp3-terugval', 'voorlezen')
  for (const deel of item.terugval) {
    await spreekUit(deel.tekst, deel.lang, gen)
    if (gen !== generatie) return
  }
}

function wacht(ms) {
  return new Promise((klaar) => tijd.na(ms, klaar))
}

async function speelDubbeleBel(tussenpozeMs, gen) {
  const eerste = startBel()
  await wacht(tussenpozeMs)
  if (gen !== generatie) return
  const tweede = startBel()
  await Promise.all([eerste, tweede])
}

// Bel via een melding (N1a): true als de melding de bel geeft (geplaatst,
// daarna BEL_MELDING_MS gewacht), false als de gewone bel moet klinken.
async function belViaMelding(fn) {
  let geplaatst = false
  try {
    const r = await Promise.race([
      Promise.resolve(fn()),
      wacht(MELDING_ANTWOORD_MS).then(() => 'tijd'),
    ])
    if (r === 'tijd') {
      meld('melding-fout', 'geen antwoord binnen ' + MELDING_ANTWOORD_MS / 1000 + ' s')
      geplaatst = true
    } else {
      geplaatst = r === true
    }
  } catch (err) {
    meld('melding-fout', foutBericht(err))
    geplaatst = false
  }
  if (!geplaatst) return false
  meld('bel-melding')
  await wacht(BEL_MELDING_MS)
  return true
}

// Muziek zachter (M4a). focusUitTimer: geplande "weer normaal" (annuleerfunctie).
let focusUitTimer = null

function muziekZachter() {
  if (!natiefMogelijk()) return
  if (focusUitTimer) focusUitTimer()
  focusUitTimer = null
  focusAan()
    .then((gekregen) => {
      if (!gekregen) meld('muziek-fout', 'Android staat zachter zetten niet toe')
    })
    .catch((err) => meld('muziek-fout', foutBericht(err)))
}

function muziekNormaal(direct = false) {
  if (!natiefMogelijk()) return
  if (focusUitTimer) focusUitTimer()
  focusUitTimer = null
  const uit = () => {
    focusUitTimer = null
    focusUit().catch(() => {})
  }
  if (direct) uit()
  else focusUitTimer = tijd.na(FOCUS_NA_MS, () => !bezig && uit())
}

async function verwerk() {
  if (bezig) return
  bezig = true
  const gen = generatie
  muziekZachter()
  while (gen === generatie && wachtrij.length > 0) {
    const item = wachtrij.shift()
    if (item.onStart) item.onStart()
    const isBel = item.soort === 'bel' || item.soort === 'dubbeleBel'
    if (isBel && item.melding && (await belViaMelding(item.melding))) {
      // De melding gaf de bel.
    } else if (item.soort === 'bel') {
      await startBel()
    } else if (item.soort === 'dubbeleBel') {
      await speelDubbeleBel(item.tussenpozeMs, gen)
    } else if (item.soort === 'audio') {
      await speelAudioItem(item, gen)
    } else {
      await spreekUit(item.tekst, item.lang, gen)
    }
    // Afgebroken met stopSpreken(): een eventuele nieuwe lus beheert 'bezig'.
    if (gen !== generatie) return
    if (item.onEinde) item.onEinde()
  }
  bezig = false
  muziekNormaal()
}

/**
 * Tekst achteraan de wachtrij zetten.
 * lang (standaard appTaal()), onStart en onEinde zijn optioneel.
 */
export function spreek(tekst, { lang = appTaal(), onStart, onEinde } = {}) {
  const schoon = String(tekst || '').trim()
  if (!schoon) return
  wachtrij.push({ soort: 'tekst', tekst: schoon, lang: lang || appTaal(), onStart, onEinde })
  verwerk()
}

/**
 * Eén fietsbel achteraan de wachtrij zetten.
 * onStart, onEinde en melding (N1a, zie boven) zijn optioneel.
 */
export function bel({ onStart, onEinde, melding } = {}) {
  wachtrij.push({ soort: 'bel', onStart, onEinde, melding })
  verwerk()
}

/**
 * Dubbele fietsbel achteraan de wachtrij zetten: bel 1 direct (onStart),
 * bel 2 na tussenpozeMs; onEinde als bel 2 is uitgeklonken.
 */
export function dubbeleBel({ tussenpozeMs = DUBBELE_BEL_TUSSENPOZE_MS, onStart, onEinde, melding } = {}) {
  wachtrij.push({ soort: 'dubbeleBel', tussenpozeMs, onStart, onEinde, melding })
  verwerk()
}

/**
 * Audio achteraan de wachtrij zetten (0.11.0).
 * - bronnen: [{ src, soort: 'link'|'lokaal', naam }], in afspeelvolgorde
 *   (mp3bron.js, audioBronnen);
 * - terugval: [{ tekst, lang }], voorgelezen als geen bron lukt;
 * - overgeslagen: reden waarom een link niet geprobeerd wordt (logboek);
 * - natief (M9a): functie die bij het afspelen true geeft als de mp3 via
 *   Android moet (WikiPoi niet zichtbaar);
 * - onStart en onEinde zijn optioneel.
 * Zonder bronnen wordt meteen de terugvaltekst voorgelezen.
 */
export function speelAudio({
  bronnen = [],
  terugval = [],
  overgeslagen = '',
  natief,
  onStart,
  onEinde,
} = {}) {
  const tekst = terugval
    .map((d) => ({ tekst: String(d.tekst || '').trim(), lang: d.lang || appTaal() }))
    .filter((d) => d.tekst)
  if (bronnen.length === 0 && tekst.length === 0) return
  wachtrij.push({ soort: 'audio', bronnen, terugval: tekst, overgeslagen, natief, onStart, onEinde })
  verwerk()
}

/** Eén fietsbel direct, buiten de wachtrij (klinkt eventueel door spraak heen). */
export function belNu() {
  startBel()
}

/** Huidige tekst of bel afbreken en de wachtrij leegmaken. */
export async function stopSpreken() {
  generatie += 1
  wachtrij = []
  bezig = false
  Array.from(actieveGeluiden).forEach((audio) => {
    if (typeof audio.wikipoiStop === 'function') audio.wikipoiStop()
    try {
      audio.pause()
    } catch {
      // Niets aan de hand.
    }
  })
  actieveGeluiden.clear()
  stopNatief().catch(() => {})
  muziekNormaal(true)
  try {
    await TextToSpeech.stop()
  } catch {
    // Niets aan de hand: er werd niets uitgesproken.
  }
}
