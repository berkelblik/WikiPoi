/**
 * useOnderweg.js
 *
 * React-hook voor stap 8 "Onderweg": volgt de GPS-positie zolang de route
 * loopt, berekent per POI de afstand tot het triggerpunt (het punt op de
 * route dat het dichtst bij de POI ligt, snapPoint uit App.jsx) en leest een
 * POI voor zodra je binnen de triggerstraal komt — per rit één keer.
 *
 * Triggerstraal (0.18.1, keuze S1): de straal van de vervoerwijze; sinds
 * 0.19.1 gaat een radius > 0 uit de CSV (eigen POI's) voor (trigger.js).
 * (De keuze "Automatisch" uit 0.18.0, met afstand POI–route + 50 m, is
 * vervallen.)
 *
 * Afstand (0.19.1, keuze T1, trigger.js): de kleinste van de afstand tot
 * het triggerpunt op de route en de afstand tot de POI zelf. Zo triggert
 * een POI bij het volgen van de route én als je er werkelijk langs komt
 * terwijl de route ergens anders loopt. Het logboek noemt beide afstanden
 * en de afstand POI–route (T2).
 *
 * Positiefilter (0.18.0, positieFilter.js): GPS-metingen gaan eerst door
 * het filter (nauwkeurigheid ≤ 35 m met terugval, sprongfilter per
 * vervoerwijze, gemiddelde over 5 metingen); alleen de gefilterde positie
 * bepaalt pointer, rijrichting en trigger. De simulatie gaat er niet door
 * ("Naar volgende POI" is een bewuste sprong).
 *
 * Track (0.18.0, track.js, keuze B2): elke ruwe meting (met de uitkomst
 * van het filter) en elke gefilterde positie; de lijn van de gefilterde
 * posities staat op de kaart (trackLijn), na afloop op te slaan als GPX.
 * 0.18.1: alleen met optie trackOpnemen; bij stilstand pauzeert de opname
 * (trackGepauzeerd) en gaat bij beweging verder in een nieuw segment
 * (trackLijn = [[[lat, lng], …], …], één lijn per segment).
 * 0.19.1 (P5/P6): alleen pauze bij aantoonbaar stilstaan (posities binnen
 * 5 m); uitblijvende posities geven geen pauze meer (tik() alleen bij de
 * simulatie). Pas een pauze van 20 s telt (track.pauzeTelt()): die komt in
 * het logboek en alleen dan worden de POI's uit "Later" aangeboden, hoogstens
 * één keer per 5 min tenzij er iets nieuws in "Later" staat.
 *
 * Rijrichting: niet uit coords.heading (op Android via @capacitor/geolocation
 * vaak leeg), maar berekend uit twee GPS-punten die minstens
 * MIN_VERPLAATSING_VOOR_RICHTING_M uit elkaar liggen. Bij stilstand blijft de
 * laatst bekende richting staan (zelfde gedrag als EuroPoi).
 *
 * Aankondiging: een fietsbel en daarna de klokrichting in de taal van het
 * toestel ("Auf 3 Uhr."). De naam wordt uitgesproken (in de taal van het
 * label) als die niet al in de toelichting staat (0.13.0,
 * voorleestekst.js): "Op 3 uur. Neergestorte vlieger. Oorlogsmonument, …".
 *
 * Met het eco-scherm open (optie eco) is het verloop anders: bel 1 op het
 * moment dat je de straal binnenkomt (het eco-scherm toont dan de POI), na
 * 1 s bel 2, daarna de toelichting — zonder klokzin, want de klok staat op
 * het scherm. De hook geeft die POI terug als ecoPoi, zolang hij wordt
 * voorgelezen of je nog binnen de straal bent.
 *
 * Simulatie (testmodus): met optie simulatie = de routepunten gebruikt
 * "Route starten" geen GPS, maar schuift de positie elke seconde verder
 * langs de route (simulatie.js). Die posities gaan door verwerkPositie, net
 * als echte GPS-posities, zodat trigger, bellen en eco-scherm ongewijzigd
 * werken. Snelheid volgt de vervoerwijze; versnelling, pauze en "Naar
 * volgende POI" via simVersnelling, simPauze en simVolgendePoi.
 *
 * Positiebron (positieBron.js): standaard 'voorgrond' (@capacitor/
 * geolocation); met optie achtergrond = true de voorgrondservice van
 * @capacitor-community/background-geolocation, zodat posities ook met het
 * scherm uit binnenkomen (proef achtergrond-GPS).
 *
 * Logboek (logboek.js): per rit posities, schermstand, hartslag, triggers,
 * bel en voorlezen, voor de proef achtergrond-GPS. Bron 'simulatie' bij
 * een gesimuleerde rit.
 *
 * Eigen POI's met audio (0.11.0, mp3bron.js): na bel (en klokzin) klinkt
 * de mp3 — internetlink (online) of gekoppeld lokaal bestand — in plaats
 * van de voorgelezen toelichting. Lukt geen enkele bron, dan wordt de
 * toelichting alsnog voorgelezen (zonder klokzin, die klonk al).
 *
 * Meerdere POI's tegelijk (0.19.0, poiKeuze.js, keuzes O1–O7): komen er
 * twee of meer tegelijk binnen hun straal, dan klinkt één bel, worden de
 * namen genoemd en opent een keuzevenster (keuze); zonder keuze na 10 s
 * de dichtstbijzijnde. Komt er een bij tijdens het voorlezen: venster "Ook
 * hier" zonder bel. Niet gekozen of al gepasseerde POI's gaan naar "Later
 * beluisteren" (later); bij een pauze van de track worden die aangeboden.
 * Met het scherm uit geen venster: dichtstbijzijnde eerst, rest naar later.
 *
 * Melding per POI (0.30.1-beta, N1a/N2a–N2e; poiMelding.js, meldingen.js):
 * met de achtergrond-GPS en WikiPoi niet zichtbaar geeft een Android-melding
 * de fietsbel (meldingsgeluid) en toont klokteken, naam, klokrichting en
 * afstand. controleerTriggers werkt de melding bij elke positie bij en haalt
 * hem weg buiten de cirkel; Stop haalt alles weg. Een tik op de melding opent
 * het eco-scherm voor die POI (onMeldingTik). Sinds 0.32.0-beta (N2d-b) met
 * foto via het eigen Android-onderdeel WikiPoiMelding (nativeMelding.js); de
 * foto's worden bij de start van de rit vooraf opgehaald.
 *
 * Accu (0.30.2-beta, Z1a; accu.js): accupercentage bij de start, elke
 * 10 min en een samenvatting bij Stop in het logboek; gemeten bij de
 * posities (geen timers), via Device.getBatteryInfo().
 *
 * Bouwstap 4 van "Onderweg": eco-scherm; sinds 0.18.0 met track.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { afstand, peiling, klokRichting } from './geo.js'
import {
  spreek,
  bel,
  dubbeleBel,
  speelAudio,
  stopSpreken,
  tikSpreek,
  zetDiagnose,
  zetAchtergrond,
} from './spreek.js'
import { audioBronnen } from './mp3bron.js'
import { startPositieBron } from './positieBron.js'
import { logboek, koppelBrowser } from './logboek.js'
import { deeplLogTekst, deeplStandTekst, leesDeepl } from '../deepl.js'
import { deeplBeschikbaar } from '../deeplHttp.js'
import {
  elevenStandTekst,
  leesEleven,
  leesLaatsteMaak,
  laatsteMaakRegel,
  ritRegel,
  stemVoorPoi,
} from '../elevenlabs.js'
import { elevenBeschikbaar } from '../elevenlabsHttp.js'
import { luister as luisterStemmen } from './elevenOpslag.js'
import { afstandNoemen, audioOpening, talenVanPois, voorleesDelen } from './voorleestekst.js'
import { maakSimulatie, volgendeDoel, SIM_SNELHEID_KMU, SIM_VOORLOOP_M } from './simulatie.js'
import { maakPositieFilter, MAX_SNELHEID_KMU, tellersTekst } from './positieFilter.js'
import { track, segmentenVan } from './track.js'
import { groteCirkel, triggerAfstand, triggerStraalVan, triggerTekst } from './trigger.js'
import { t, tIn, bedieningsTaal } from '../vertaal.js'
import { leesbareToelichting } from './voorleestekst.js'
import { Device } from '@capacitor/device'
import { Haptics } from '@capacitor/haptics'
import { maakAccuMeter } from './accu.js'
import { meldingenMogelijk, toonMelding, haalWeg, luisterTik } from './meldingen.js'
import { fotoMeldingMogelijk, fotosVooraf, fotosWissen, fotoBewaar, luisterFotos } from './nativeMelding.js'
import { fotoUrlVan, fotoLijst, fotosRegel, fotoAchtervoegsel, adressenTekst } from './meldingFoto.js'
import { fotosViaBrowser } from './fotoBrowser.js'
import {
  maakStaat as maakMeldingStaat,
  meldingId,
  meldingInhoud,
  noteerGetoond,
  noteerWeg,
  bijPositie as meldingenBijPositie,
} from './poiMelding.js'
import { aankondigTaal } from '../aankondigtaal.js'
import { aankondigLogTekst, bepaalAankondigTaal, laadStemLijst } from '../stemmen.js'
import { leesStemKeuze, stemLogTekst } from '../stemKeuze.js'
import { leesInstellingen } from '../instellingen.js'
import { telefoonTaal } from '../taal.js'
import { isWeb } from '../platform.js'
import { netwerkFoutRegels, wisNetwerkFouten } from '../foutmelding.js'
import * as Herhaal from './herhaal.js'
import { version as APP_VERSIE } from '../../package.json'
import {
  besluitBinnen,
  keuzeVerlopen,
  kiesUit,
  volgendeUitWachtrij,
  pauzeKeuze,
  magPauzeAanbieden,
  aankondigingTekst,
  pauzeTekst,
  voegToe,
  KEUZE_MS,
  PAUZE_KEUZE_MS,
} from './poiKeuze.js'

// Minimale verplaatsing voordat de rijrichting wordt (bij)gewerkt. Kleiner
// maakt de richting bij stilstand onrustig door GPS-ruis.
const MIN_VERPLAATSING_VOOR_RICHTING_M = 10

// Aantal dichtstbijzijnde POI's dat de hook teruggeeft voor de lijst.
const AANTAL_DICHTSTBIJ = 3

// Straal per vervoerwijze, gelijk aan EuroPoi (src/config.js, TRANSPORT).
// Naam op het scherm: vervoer.<sleutel> in talen/*.js (0.23.0).
export const VERVOER = {
  wandelaar: { straal: 30 },
  fietser: { straal: 100 },
  motorrijder: { straal: 160 },
}
export const STANDAARD_VERVOER = 'fietser'

// Triggerstraal: de straal van de vervoerwijze (0.18.1, keuze S1).
export function triggerStraal(vervoer) {
  return (VERVOER[vervoer] || VERVOER[STANDAARD_VERVOER]).straal
}

// voorleesDelen (klokzin → naam → toelichting) staat in voorleestekst.js
// (0.13.0), samen met de regel voor de CSV-export.

// Alle delen van een POI in de wachtrij: onStart bij het eerste deel (of de
// bel), onEinde na het laatste. Soort:
// - 'handmatig': zonder bel (de gebruiker begint zelf);
// - 'lijst': één bel, dan klokzin, naam (indien nodig) en toelichting;
// - 'eco': dubbele bel, dan naam (indien nodig) en toelichting, zonder klokzin.
// Heeft de POI audio (eigen POI met mp3-link of gekoppeld bestand), dan
// klinkt die in plaats van de toelichting, met de toelichting als terugval.
// zonderBel (0.19.0): geen bel, bijv. na een keuze in het venster (de bel
// klonk al bij de aankondiging). afstand (0.19.3, T3b): afstand (m) tot de
// POI op het moment van voorlezen; verder dan AFSTAND_NOEMEN_M wordt die
// genoemd in plaats van de klokrichting (ook bij eco). Geeft false als er
// niets voor te lezen is.
function spreekPoi(
  poi,
  samenvattingen,
  klok,
  { soort = 'handmatig', zonderBel = false, afstand = null, melding, onStart, onEinde } = {}
) {
  if (afstandNoemen(afstand)) {
    logboek.noteer('voorlezen', `${poi.label}: afstand genoemd (${Math.round(afstand)} m)`)
  }
  const online = typeof navigator === 'undefined' || navigator.onLine !== false
  const audio = audioBronnen(poi, online)
  if (audio.bronnen.length > 0) {
    speelPoiAudio(poi, samenvattingen, klok, audio, { soort, zonderBel, afstand, melding, onStart, onEinde })
    return true
  }
  // ElevenLabs (0.33.0-beta, E6a): een vooraf gemaakte stem voor naam + toelichting;
  // de aankondiging (klok/afstand) blijft de telefoonstem (E2a).
  const eleven = elevenBeschikbaar ? stemVoorPoi(poi, samenvattingen, leesEleven()) : null
  if (eleven && eleven.url) {
    logboek.noteer('voorlezen', `${poi.label} [ElevenLabs]`)
    speelPoiAudio(
      poi,
      samenvattingen,
      klok,
      { bronnen: [{ src: eleven.url, soort: 'ElevenLabs', naam: poi.label }], overgeslagen: '' },
      { soort, zonderBel, afstand, melding, onStart, onEinde, zonderNaam: true }
    )
    return true
  }
  if (eleven && eleven.reden) logboek.noteer('voorlezen', `${poi.label} [telefoonstem: ${eleven.reden}]`)
  const delen = voorleesDelen(poi, samenvattingen, soort === 'eco' ? null : klok, afstand)
  if (delen.length === 0) return false
  let startGebruikt = false
  if (soort === 'lijst' && !zonderBel) {
    bel({ onStart, melding })
    startGebruikt = true
  } else if (soort === 'eco' && !zonderBel) {
    dubbeleBel({ onStart, melding })
    startGebruikt = true
  }
  delen.forEach((deel, i) => {
    spreek(deel.tekst, {
      lang: deel.lang,
      onStart: i === 0 && !startGebruikt ? onStart : undefined,
      onEinde: i === delen.length - 1 ? onEinde : undefined,
    })
  })
  return true
}

// Variant van spreekPoi voor een POI met audio: bel (lijst/eco), klokzin
// (niet bij eco) of, ver weg, afstand en naam (0.19.3), dan de audio met de
// toelichting zonder klokzin als terugval.
function speelPoiAudio(
  poi,
  samenvattingen,
  klok,
  audio,
  { soort, zonderBel, afstand, melding, onStart, onEinde, zonderNaam = false }
) {
  let startGebruikt = false
  if (soort === 'lijst' && !zonderBel) {
    bel({ onStart, melding })
    startGebruikt = true
  } else if (soort === 'eco' && !zonderBel) {
    dubbeleBel({ onStart, melding })
    startGebruikt = true
  }
  // ElevenLabs (zonderNaam): de naam zit al in de mp3, dus alleen klokzin of afstand.
  audioOpening(poi, soort === 'eco' ? null : klok, afstand, { zonderNaam }).forEach((deel) => {
    spreek(deel.tekst, { lang: deel.lang, onStart: startGebruikt ? undefined : onStart })
    startGebruikt = true
  })
  speelAudio({
    bronnen: audio.bronnen,
    overgeslagen: audio.overgeslagen,
    terugval: voorleesDelen(poi, samenvattingen, null),
    onStart: startGebruikt ? undefined : onStart,
    onEinde,
  })
}

// Foto's van de POI's alvast laden, zodat ze in de cache van de WebView
// staan als het eco-scherm ze later onderweg (mogelijk zonder bereik) toont.
function laadFotosVooraf(pois, samenvattingen) {
  if (typeof Image === 'undefined') return
  pois.forEach((poi) => {
    const url = fotoUrlVan(samenvattingen ? samenvattingen[poi.id] : null)
    if (url) {
      const img = new Image()
      img.src = url
    }
  })
}

// Ruwe meting uit de vorm van de Geolocation-API ({ coords, timestamp }),
// of null bij een ongeldige positie.
function leesMeting(pos) {
  const c = pos && pos.coords
  if (!c || !Number.isFinite(c.latitude) || !Number.isFinite(c.longitude)) return null
  return {
    lat: c.latitude,
    lng: c.longitude,
    nauwkeurigheid: c.accuracy,
    tijd: Number.isFinite(pos.timestamp) ? pos.timestamp : Date.now(),
  }
}

// Is het scherm te zien? (O5: met het scherm uit of een andere app op de
// voorgrond geen keuzevenster.)
function labelVan(pois, id) {
  const p = (pois || []).find((x) => x.id === id)
  return p ? p.label : String(id)
}

// Per POI: triggerafstand (T1: de kleinste van triggerpunt op de route en
// de POI zelf; afstandTriggerpunt), beide afstanden apart, triggerstraal
// (radius uit de CSV of die van de vervoerwijze) en klokrichting.
// Gesorteerd op triggerafstand. Los van React, zodat de triggercontrole ook
// rechtstreeks bij een positie kan (0.30.0-beta, A1).
function afstandenVan(pois, positie, rijrichting, vervoerStraal) {
  if (!positie) return []
  return (pois || [])
    .map((p) => {
      const t = triggerAfstand(positie, p)
      // Straal: CSV, vervoerwijze of grote cirkel om de POI (0.23.1).
      const { straal, soort } = triggerStraalVan(p, vervoerStraal)
      return {
        ...p,
        afstandTriggerpunt: t.afstand,
        afstandPoi: t.totPoi,
        afstandRoutepunt: t.totRoutepunt,
        straal,
        straalSoort: soort,
        eigenStraal: soort === 'csv',
        groteCirkel: groteCirkel(p),
        klok: rijrichting === null ? null : klokRichting(rijrichting, peiling(positie, p)),
      }
    })
    .filter((p) => Number.isFinite(p.afstandTriggerpunt))
    .sort((a, b) => a.afstandTriggerpunt - b.afstandTriggerpunt)
}

function foutTekst(err) {
  return err && err.message ? err.message : String(err)
}

function schermZichtbaar() {
  return typeof document === 'undefined' || document.visibilityState !== 'hidden'
}

// Fout als { sleutel, params } (0.23.0): Onderweg toont hem vertaald, het
// logboek krijgt de Nederlandse tekst.
function gpsFout(err) {
  if (err && err.sleutel) return { sleutel: err.sleutel }
  return { sleutel: 'gps.fout', params: { bericht: err && err.message ? err.message : String(err) } }
}

// Korte toestelomschrijving voor het logboek: het deel tussen haakjes van
// de user-agent, bijv. "Linux; Android 16; 25053PC47G Build/…; wv".
function toestelTekst() {
  if (typeof navigator === 'undefined' || !navigator.userAgent) return ''
  const m = navigator.userAgent.match(/\(([^)]*)\)/)
  return m ? m[1] : navigator.userAgent.slice(0, 120)
}

// Logboek beginnen voor een nieuwe rit en koppelen aan zichtbaarheid,
// hartslag en de diagnosemeldingen van bel en voorlezen. Geeft een
// functie terug die alles weer loskoppelt en het logboek afsluit.
function beginLogboek(bron, pois, samenvattingen) {
  logboek.begin(bron, toestelTekst(), APP_VERSIE)
  // Landtalen van de POI's (0.24.5, L8a): "landtalen POI's: nl 34, de 12".
  const LP = typeof window !== 'undefined' ? window.WikiPoiLandPerPoi : null
  const landRegel = LP ? LP.landTalenLogTekst(pois) : null
  if (landRegel) logboek.noteer('info', landRegel)
  // Stand van DeepL (0.26.1, D7a): aan / uit (sleutel bewaard) / geen sleutel; nooit de sleutel zelf.
  logboek.noteer('info', deeplBeschikbaar ? deeplStandTekst(leesDeepl()) : 'DeepL: niet in de webversie')
  // Vertalingen (0.24.6, V8a): "vertaald (DeepL): 12 POI's, 2 zonder vertaling".
  const deeplRegel = deeplLogTekst(pois, samenvattingen)
  if (deeplRegel) logboek.noteer('info', deeplRegel)
  // ElevenLabs (0.33.0-beta, E8a): stand (nooit de sleutel), aantal POI's met stem, laatste keer maken.
  if (elevenBeschikbaar) {
    const eleven = leesEleven()
    logboek.noteer('info', elevenStandTekst(eleven))
    // E15a (0.33.2-beta): "stem voor N van M POI's" niet hier (de samenvattingen kunnen nog de oude
    // zijn, proefrit 8 dec: "0 van 4"), maar in het effect bij elevenRitRef.
    const maak = laatsteMaakRegel(leesLaatsteMaak())
    if (maak) logboek.noteer('info', 'ElevenLabs: ' + maak)
  } else {
    logboek.noteer('info', 'ElevenLabs: niet in de webversie')
  }
  // Netwerkfouten van vóór de rit (0.25.0, F4a): zoeken, samenvattingen,
  // foto's … met de technische details en het tijdstip waarop ze gebeurden.
  netwerkFoutRegels().forEach(({ tijd, regel }) =>
    logboek.noteer('netwerk-fout', `${new Date(tijd).toTimeString().slice(0, 8)} ${regel}`)
  )
  wisNetwerkFouten()
  const ontkoppel = koppelBrowser(logboek)
  zetDiagnose((soort, tekst) => logboek.noteer(soort, tekst))
  // Taal van de aankondigingen (0.24.2, T1a): telefoontaal als daar zinnen
  // én een stem voor zijn, anders de bedieningstaal.
  bepaalAankondigTaal()
    .then((k) => logboek.noteer('info', aankondigLogTekst(k)))
    .catch((err) => console.warn('Taal van de aankondigingen bepalen mislukt:', err))
  // Stem per taal (0.38.0-beta, ST1a/ST2a): stemmenlijst laden (nummers voor speak) en de keuze noteren.
  laadStemLijst()
    .then((l) => {
      // Soort stem en talen van de route (0.38.1-beta, GV3a): per taal de stem, man of vrouw.
      const opties = {
        web: isWeb,
        soort: leesInstellingen().stemSoort,
        telefoon: telefoonTaal(),
        talen: talenVanPois(pois, samenvattingen),
      }
      logboek.noteer('info', stemLogTekst(l, leesStemKeuze(), opties))
    })
    .catch(() => {})
  return () => {
    zetDiagnose(null)
    logboek.stop()
    ontkoppel()
  }
}

export function useOnderweg(
  pois,
  {
    vervoer = STANDAARD_VERVOER,
    samenvattingen = {},
    eco = false,
    simulatie = null,
    achtergrond = false,
    trackOpnemen = true,
    keuzeMs = KEUZE_MS,
    herhaalMin = Herhaal.STANDAARD_HERHAAL_MIN,
    onMeldingTik = null,
  } = {}
) {
  const [actief, setActief] = useState(false)
  const [positie, setPositie] = useState(null) // { lat, lng, nauwkeurigheid, tijd }
  const [rijrichting, setRijrichting] = useState(null) // graden, of null = onbekend
  const [fout, setFout] = useState(null) // { sleutel, params } of null
  // R7a (0.31.0-beta): melding als de achtergrond-GPS niet lukte en de gewone GPS het overnam.
  const [bronMelding, setBronMelding] = useState(null) // { sleutel } of null
  // G3a (0.31.1-beta): achtergrond-GPS 'starten' (scherm nog even aan laten) → 'klaar' (eerste positie
  // met het scherm aan) of 'opnieuw' (K4a: idem na een herstart, G1a); null bij voorgrond/simulatie of na
  // de terugval, en zodra het scherm na "klaar" uitgaat (de tekst heeft dan zijn werk gedaan).
  // V4a (0.31.2-beta): 'simulatie' / 'web' = "Houd het scherm aan …" (geen achtergrond-GPS).
  const [gpsStart, setGpsStart] = useState(null)
  const [voorgelezen, setVoorgelezen] = useState({}) // { [poi.id]: true } deze rit
  const [nuAanHetVoorlezen, setNuAanHetVoorlezen] = useState(null) // label of null
  // POI voor het eco-scherm: { id, klaar } (klaar = uitgesproken), of null.
  const [ecoTrigger, setEcoTrigger] = useState(null)
  // Simulatie: { meters, lengte, versnelling, gepauzeerd, klaar }, of null.
  const [simStatus, setSimStatus] = useState(null)
  // Laatst automatisch voorgelezen POI (id), voor de herhaalknop op het
  // eco-scherm; blijft staan tot de volgende POI aan de beurt is.
  const [laatstePoiId, setLaatstePoiId] = useState(null)
  // Lijnen van de gefilterde posities van deze rit, één per segment.
  const [trackLijn, setTrackLijn] = useState([])
  const [trackGepauzeerd, setTrackGepauzeerd] = useState(false)
  // Keuzevenster (0.19.0): { soort, ids, tot } of null; "Later beluisteren": ids.
  const [keuze, setKeuze] = useState(null)
  const [later, setLater] = useState([])

  const bronRef = useRef(null) // { bron, stop } van positieBron.js
  // Voor de triggercontrole rechtstreeks bij een positie (0.30.0-beta, A1): met het scherm uit of
  // een andere app vooraan bevriest Android de render van React, maar posities komen wel binnen.
  const actiefRef = useRef(false)
  const rijrichtingRef = useRef(null)
  const triggerControleRef = useRef(null)
  const logboekStopRef = useRef(null)
  const richtingPuntRef = useRef(null)
  const voorgelezenRef = useRef({})
  // Opnieuw voorlezen (0.25.3, H1a/H2b): per POI { tijd, buiten }, zie herhaal.js.
  const herhaalRef = useRef({})
  const herhaalMsRef = useRef(Herhaal.wachtMs(herhaalMin))
  useEffect(() => {
    herhaalMsRef.current = Herhaal.wachtMs(herhaalMin)
  }, [herhaalMin])
  const samenvattingenRef = useRef(samenvattingen)
  const poisRef = useRef(pois)
  const ecoRef = useRef(eco)
  const vervoerRef = useRef(vervoer)
  const simRef = useRef(null)
  const filterRef = useRef(null)
  if (filterRef.current === null) filterRef.current = maakPositieFilter()
  const keuzeRef = useRef(null)
  const laterRef = useRef([])
  const wachtendRef = useRef([]) // ids die na de huidige aan de beurt zijn
  const bezigIdRef = useRef(null) // POI die nu automatisch wordt voorgelezen
  const poisMetAfstandRef = useRef([])
  // Meldingen per POI (0.30.1-beta, N2a): staat uit poiMelding.js.
  const meldingStaatRef = useRef(maakMeldingStaat())
  const onMeldingTikRef = useRef(onMeldingTik)
  useEffect(() => {
    onMeldingTikRef.current = onMeldingTik
  }, [onMeldingTik])
  // Accupercentage in het logboek (0.30.2-beta, Z1a).
  const accuRef = useRef(null)
  if (accuRef.current === null) {
    accuRef.current = maakAccuMeter({
      meet: () => Device.getBatteryInfo(),
      noteer: (soort, tekst) => logboek.noteer(soort, tekst),
    })
  }
  const pauzeAangebodenRef = useRef(false) // O7: één aanbod per pauze
  const vorigAanbodRef = useRef(null) // P6: { tijd, ids } van het laatste aanbod

  useEffect(() => {
    samenvattingenRef.current = samenvattingen
  }, [samenvattingen])

  useEffect(() => {
    poisRef.current = pois
  }, [pois])

  useEffect(() => {
    ecoRef.current = eco
  }, [eco])

  // Andere vervoerwijze tijdens een simulatie: andere snelheid.
  useEffect(() => {
    vervoerRef.current = vervoer
    filterRef.current.zetMaxSnelheid(MAX_SNELHEID_KMU[vervoer] || MAX_SNELHEID_KMU[STANDAARD_VERVOER])
    if (simRef.current) {
      simRef.current.zetSnelheid(SIM_SNELHEID_KMU[vervoer] || SIM_SNELHEID_KMU[STANDAARD_VERVOER])
    }
  }, [vervoer])

  // Pauzestatus van de track bijwerken. Het scherm toont de pauze na 3 s;
  // het logboek en het pauze-aanbod (O7) pas als de pauze telt (20 s, P6),
  // zodat kort stilstaan geen regels oplevert.
  const pauzeRef = useRef(false)
  const langePauzeRef = useRef(false)
  const [langePauze, setLangePauze] = useState(false)
  const werkPauzeBij = useCallback(() => {
    const nu = track.gepauzeerd()
    if (nu !== pauzeRef.current) {
      pauzeRef.current = nu
      setTrackGepauzeerd(nu)
    }
    const lang = track.pauzeTelt()
    if (lang === langePauzeRef.current) return
    langePauzeRef.current = lang
    setLangePauze(lang)
    if (lang) {
      logboek.noteer('info', 'track gepauzeerd (stilstand)')
    } else {
      const p = track.laatstePauze()
      const s = p && Number.isFinite(p.eind) ? Math.round((p.eind - p.start) / 1000) : null
      logboek.noteer('info', s === null ? 'track verder' : `track verder (pauze ${s} s)`)
    }
  }, [])

  // Gefilterde (of gesimuleerde) positie tonen: rijrichting, positie, track.
  const toonPositie = useCallback((p) => {
    const punt = { lat: p.lat, lng: p.lng }
    const vorig = richtingPuntRef.current
    if (!vorig) {
      richtingPuntRef.current = punt
    } else if (afstand(vorig, punt) >= MIN_VERPLAATSING_VOOR_RICHTING_M) {
      rijrichtingRef.current = peiling(vorig, punt)
      setRijrichting(rijrichtingRef.current)
      richtingPuntRef.current = punt
    }
    const d = track.huidig()
    if (d) {
      const aantal = d.gefilterd.length
      track.positie(p)
      if (d.gefilterd.length !== aantal) setTrackLijn(segmentenVan(d))
      werkPauzeBij()
    }
    setPositie({ ...punt, nauwkeurigheid: p.nauwkeurigheid, tijd: p.tijd })
    // A1: cirkels meteen controleren, niet pas als React het scherm bijwerkt.
    if (triggerControleRef.current) triggerControleRef.current(punt)
  }, [werkPauzeBij])

  // Simulatie: geen filter.
  const verwerkPositie = useCallback(
    (pos) => {
      tikSpreek() // A2b/A3: verlopen wachttijden van bel en voorlezen afhandelen
      accuRef.current.tik() // Z1a: hoogstens eens per minuut
      const m = leesMeting(pos)
      if (!m) return
      logboek.positie({ tijd: m.tijd, nauwkeurigheid: m.nauwkeurigheid })
      // Eerst de positie: na een pauze komt de meting dan in het nieuwe segment.
      toonPositie(m)
      track.meting(m, 'geaccepteerd')
    },
    [toonPositie]
  )

  // Echte GPS: eerst door het positiefilter.
  const verwerkGps = useCallback(
    (pos) => {
      tikSpreek() // A2b/A3: verlopen wachttijden van bel en voorlezen afhandelen
      accuRef.current.tik() // Z1a: hoogstens eens per minuut
      const m = leesMeting(pos)
      if (!m) return
      const r = filterRef.current.verwerk(m)
      if (!r || r.status === 'dubbel') return
      logboek.positie({ tijd: m.tijd, nauwkeurigheid: m.nauwkeurigheid })
      if (r.status !== 'geaccepteerd') {
        track.meting(m, r.status)
        return
      }
      if (r.sprongGeaccepteerd) logboek.noteer('filter', 'sprong geaccepteerd (vorige posities waren fout)')
      // Eerst de positie: na een pauze komt de meting dan in het nieuwe segment.
      toonPositie(r.punt)
      track.meting(m, r.status)
    },
    [toonPositie]
  )

  const stopBron = useCallback(() => {
    zetAchtergrond(null)
    if (bronRef.current) {
      bronRef.current.stop()
      bronRef.current = null
    }
  }, [])

  const stopLogboek = useCallback(() => {
    if (logboekStopRef.current) {
      const t = filterRef.current.tellers()
      if (t.geaccepteerd + t.nauwkeurigheid + t.sprong > 0) logboek.noteer('filter', tellersTekst(t))
      accuRef.current.stop()
      track.stop()
      logboekStopRef.current()
      logboekStopRef.current = null
    }
  }, [])

  // Alle meldingen per POI weg (N2b: Stop, nieuwe rit, verlaten van stap 8).
  const meldingenWeg = useCallback(() => {
    const staat = meldingStaatRef.current
    const ids = Object.keys(staat.actief).map((id) => staat.ids[id])
    meldingStaatRef.current = maakMeldingStaat()
    haalWeg(ids).catch((err) => logboek.noteer('melding-fout', 'weghalen: ' + foutTekst(err)))
  }, [])

  // Tik op een melding (N2c): WikiPoi is weer zichtbaar; eco-scherm voor die
  // POI (Onderweg opent het via onMeldingTik). De melding is dan al weg.
  useEffect(
    () =>
      luisterTik((poiId) => {
        const p = (poisRef.current || []).find((x) => String(x.id) === poiId)
        if (!p) return
        noteerWeg(meldingStaatRef.current, p.id)
        logboek.noteer('melding', 'tik: ' + p.label)
        setLaatstePoiId(p.id)
        setEcoTrigger({ id: p.id, klaar: bezigIdRef.current !== p.id })
        if (onMeldingTikRef.current) onMeldingTikRef.current(p)
      }),
    []
  )

  // Foto's vooraf klaar (N2d-b, F3a/F5a): één regel in het logboek. Alleen de
  // laatste ronde telt (een oudere rit kan nog nagekomen zijn).
  // Komt "klaar" binnen vóór het rondenummer bekend is, dan bewaren (fotoVroegRef).
  const fotoRondeRef = useRef(0)
  const fotoVroegRef = useRef(null)
  // 0.32.1-beta: niet bij start() zelf ophalen. "Route starten" haalt vlak daarvoor de ontbrekende
  // samenvattingen op; samenvattingenRef is dan nog de oude (proefrit 7 dec: "foto's vooraf: 0 van 0").
  // Daarom dit effect: bij het begin van de rit (wissen) en daarna bij elke nieuwe stand van de
  // samenvattingen (aanvullen). Het scherm is dan nog aan.
  // F7a/F8a (0.32.2-beta): uitslag van het browsergedeelte { gelukt, mislukt, fout, adressen } voor de logboekregel.
  const fotoBrowserRef = useRef(null)
  const fotoRitRef = useRef(null) // { wissen, sleutel } tijdens een rit met de achtergrond-GPS, anders null
  useEffect(
    () =>
      luisterFotos((e) => {
        if (fotoRondeRef.current === -1) fotoVroegRef.current = e
        else if (Number(e.ronde) === fotoRondeRef.current)
          logboek.noteer('info', fotosRegel(e, fotoBrowserRef.current))
      }),
    []
  )

  // E15a (0.33.2-beta): "ElevenLabs: stem voor N van M POI's" pas als de rit loopt en bij elke nieuwe stand
  // van de samenvattingen of de bewaarde stemmen; alleen een regel als het aantal verandert.
  const elevenRitRef = useRef(null)
  const [stemVersie, setStemVersie] = useState(0)
  useEffect(() => luisterStemmen(() => setStemVersie((v) => v + 1)), [])
  useEffect(() => {
    if (!actief || !elevenBeschikbaar) {
      elevenRitRef.current = null
      return
    }
    const regel = ritRegel(pois, samenvattingen, leesEleven())
    if (!regel || regel === elevenRitRef.current) return
    const eerder = elevenRitRef.current
    elevenRitRef.current = regel
    logboek.noteer('info', eerder ? regel + ' (bijgewerkt)' : regel)
  }, [actief, pois, samenvattingen, stemVersie])

  // H1a (0.32.1-beta): foto's voor het eco-scherm in de cache van de WebView laden. Ook niet in start()
  // (zelfde reden als hieronder), maar zodra de rit loopt en bij elke nieuwe stand van de samenvattingen.
  const ecoFotoSleutelRef = useRef(null)
  useEffect(() => {
    if (!actief) {
      ecoFotoSleutelRef.current = null
      return
    }
    const sleutel = fotoLijst(pois, samenvattingen)
      .map((f) => f.url)
      .join('|')
    if (sleutel === ecoFotoSleutelRef.current) return
    ecoFotoSleutelRef.current = sleutel
    laadFotosVooraf(pois, samenvattingen)
  }, [actief, pois, samenvattingen])

  useEffect(() => {
    const rit = fotoRitRef.current
    if (!actief || !rit) return
    const fotos = fotoLijst(pois, samenvattingen)
    const sleutel = fotos.map((f) => f.id + ' ' + f.url).join('|')
    if (!rit.wissen && sleutel === rit.sleutel) return
    const wissen = rit.wissen
    rit.wissen = false
    rit.sleutel = sleutel
    fotoRondeRef.current = -1
    fotoVroegRef.current = null
    // F7a (0.32.2-beta, proefrit 8 dec): eerst via het browsergedeelte (dat vond de foto wél), dan vult het
    // Android-onderdeel aan wat nog ontbreekt (het slaat bewaarde foto's over). Een nieuwere ronde (andere
    // lijst) of het einde van de rit stopt deze.
    const verouderd = () => fotoRitRef.current !== rit || rit.sleutel !== sleutel
    ;(async () => {
      if (wissen) await fotosWissen()
      logboek.noteer('info', `foto's vooraf ophalen: ${fotos.length}${wissen ? '' : ' (aangevuld)'}`)
      // Bij aanvullen alleen de foto's die deze rit nog niet via de browser bewaard heeft.
      if (wissen || !rit.viaBrowser) rit.viaBrowser = new Set()
      const nieuw = fotos.filter((f) => !rit.viaBrowser.has(f.id + ' ' + f.url))
      const bewaar = (id, data) =>
        fotoBewaar(id, data).then(() => rit.viaBrowser.add(id + ' ' + nieuw.find((f) => f.id === id).url))
      const browser = await fotosViaBrowser(nieuw, bewaar, { gestopt: verouderd })
      browser.gelukt += fotos.length - nieuw.length
      if (verouderd()) return
      browser.adressen = adressenTekst(fotos)
      const r = await fotosVooraf(fotos, { wissen: false })
      fotoBrowserRef.current = browser
      fotoRondeRef.current = Number(r && r.ronde)
      const vroeg = fotoVroegRef.current
      fotoVroegRef.current = null
      if (vroeg && Number(vroeg.ronde) === fotoRondeRef.current)
        logboek.noteer('info', fotosRegel(vroeg, browser))
    })().catch((err) => logboek.noteer('melding-fout', "foto's vooraf: " + foutTekst(err)))
  }, [actief, pois, samenvattingen])

  const stopSim = useCallback(() => {
    if (simRef.current) {
      simRef.current.stop()
      simRef.current = null
    }
    setSimStatus(null)
  }, [])

  const start = useCallback(async () => {
    fotoRitRef.current = null
    setFout(null)
    setBronMelding(null)
    setGpsStart(null)
    setPositie(null)
    setRijrichting(null)
    rijrichtingRef.current = null
    actiefRef.current = false
    richtingPuntRef.current = null
    voorgelezenRef.current = {}
    herhaalRef.current = {}
    setVoorgelezen({})
    setEcoTrigger(null)
    setLaatstePoiId(null)
    setTrackLijn([])
    setTrackGepauzeerd(false)
    pauzeRef.current = false
    langePauzeRef.current = false
    setLangePauze(false)
    vorigAanbodRef.current = null
    keuzeRef.current = null
    setKeuze(null)
    laterRef.current = []
    setLater([])
    wachtendRef.current = []
    bezigIdRef.current = null
    filterRef.current.reset()
    filterRef.current.zetMaxSnelheid(
      MAX_SNELHEID_KMU[vervoerRef.current] || MAX_SNELHEID_KMU[STANDAARD_VERVOER]
    )
    meldingenWeg()
    stopSim()
    stopBron()
    stopLogboek()
    if (Array.isArray(simulatie) && simulatie.length >= 2) {
      logboekStopRef.current = beginLogboek('simulatie', poisRef.current, samenvattingenRef.current)
      accuRef.current.start()
      // S3a (0.30.7-beta): de simulatie overschrijft de bewaarde track van de laatste echte rit niet.
      if (trackOpnemen) track.begin('simulatie', { bewaren: false })
      const sim = maakSimulatie(simulatie, {
        snelheidKmu:
          SIM_SNELHEID_KMU[vervoerRef.current] || SIM_SNELHEID_KMU[STANDAARD_VERVOER],
        onPositie: verwerkPositie,
        onStatus: setSimStatus,
      })
      simRef.current = sim
      actiefRef.current = true
      sim.start()
      setActief(true)
      setGpsStart('simulatie')
      return
    }
    const soort = achtergrond ? 'achtergrond' : 'voorgrond'
    logboekStopRef.current = beginLogboek(soort, poisRef.current, samenvattingenRef.current)
    // N2d-b (F3a/F4a): foto's voor de meldingen vooraf ophalen, zie het effect bij fotoRitRef. Alleen met
    // de achtergrond-GPS: alleen dan komen er meldingen.
    fotoRitRef.current = soort === 'achtergrond' && fotoMeldingMogelijk() ? { wissen: true, sleutel: null } : null
    accuRef.current.start()
    if (trackOpnemen) track.begin(soort)
    const opPositie = (pos) => {
      setFout(null)
      verwerkGps(pos)
    }
    const opFout = (f) => {
      logboek.noteer('gps-fout', tIn('nl', f.sleutel, f.params))
      setFout(f)
    }
    const opInfo = (tekst) => logboek.noteer('info', tekst)
    // R7a (0.31.0-beta): lukt de achtergrond-GPS niet (geen toestemming, fout vóór de eerste positie),
    // dan neemt de gewone GPS het over: de rit gaat door, met het scherm aan.
    let ontvangen = false
    let klaarGezet = false
    let uitgesteld = null
    let teruggevallen = false
    let klaarGemeld = false
    setGpsStart(soort === 'achtergrond' ? 'starten' : 'web')
    const valTerug = async (f) => {
      if (teruggevallen) return
      teruggevallen = true
      setGpsStart(null)
      logboek.noteer('gps-fout', 'achtergrond-GPS: ' + tIn('nl', f.sleutel, f.params) + '; terug naar voorgrond')
      setBronMelding({ sleutel: 'gps.achtergrondNiet' })
      const oud = bronRef.current
      bronRef.current = null
      if (oud) await oud.stop()
      try {
        const b = await startPositieBron('voorgrond', { onPositie: opPositie, onFout: opFout, onInfo: opInfo })
        if (!actiefRef.current) {
          await b.stop()
          return
        }
        bronRef.current = b
        logboek.noteer('info', `bron actief: ${b.bron}`)
      } catch (err) {
        const g = gpsFout(err)
        logboek.noteer('gps-fout', tIn('nl', g.sleutel, g.params))
        stopLogboek()
        setFout(g)
        actiefRef.current = false
        setActief(false)
      }
    }
    const handlers =
      soort === 'achtergrond'
        ? {
            onPositie: (pos) => {
              ontvangen = true
              opPositie(pos)
              // G3a: "Klaar" pas als de positie met het scherm aan binnenkomt en een herstart (G1a) gedaan is.
              const b = bronRef.current
              if (
                !klaarGemeld &&
                !teruggevallen &&
                b &&
                b.bron === 'achtergrond' &&
                !(b.herstartNodig && b.herstartNodig()) &&
                schermZichtbaar()
              ) {
                klaarGemeld = true
                const opnieuw = !!(b.herstartGedaan && b.herstartGedaan())
                setGpsStart(opnieuw ? 'opnieuw' : 'klaar')
                logboek.noteer('info', `scherm mag uit${opnieuw ? ' (na herstart)' : ''}`)
                // K2a/T2a: twee korte trillingen, zodat je "Klaar" voelt zonder te kijken (scherm is aan,
                // dus de tweede via een timer mag).
                Haptics.vibrate({ duration: 400 }).catch(() => {})
                setTimeout(() => Haptics.vibrate({ duration: 400 }).catch(() => {}), 650)
              }
            },
            onFout: (f) => {
              if (ontvangen || teruggevallen) return opFout(f)
              if (!klaarGezet) uitgesteld = uitgesteld || f
              else valTerug(f)
            },
            onInfo: opInfo,
          }
        : { onPositie: opPositie, onFout: opFout, onInfo: opInfo }
    try {
      let bron = null
      try {
        bron = await startPositieBron(soort, handlers)
      } catch (err) {
        if (soort !== 'achtergrond') throw err
        uitgesteld = uitgesteld || gpsFout(err)
      }
      bronRef.current = bron
      klaarGezet = true
      // M9a/M4a (0.30.7-beta): mp3 via Android en muziek zachter, alleen met de achtergrond-GPS en
      // WikiPoi niet zichtbaar; spreek.js vraagt dit bij elk geluid opnieuw.
      zetAchtergrond(() => !!bronRef.current && bronRef.current.bron === 'achtergrond' && !schermZichtbaar())
      if (bron) logboek.noteer('info', `bron actief: ${bron.bron}`)
      actiefRef.current = true
      setActief(true)
      if (uitgesteld) await valTerug(uitgesteld)
    } catch (err) {
      const f = gpsFout(err)
      logboek.noteer('gps-fout', tIn('nl', f.sleutel, f.params))
      stopLogboek()
      setFout(f)
      actiefRef.current = false
      setActief(false)
    }
  }, [
    simulatie,
    achtergrond,
    trackOpnemen,
    stopBron,
    stopSim,
    stopLogboek,
    verwerkPositie,
    verwerkGps,
    meldingenWeg,
  ])

  // K1a: "Klaar" wegtikken (×); "GPS wordt gestart" blijft staan.
  const gpsStartWeg = useCallback(() => setGpsStart((g) => (g === 'starten' ? g : null)), [])

  // G3a/K1a: "Klaar" verdwijnt zodra het scherm uitgaat; "GPS wordt gestart" blijft staan (G1a: bij scherm
  // aan volgt dan de herstart). Alleen de weergave hangt hiervan af.
  useEffect(() => {
    if (!actief || typeof document === 'undefined') return undefined
    const opWissel = () => {
      if (document.visibilityState === 'hidden') setGpsStart((g) => (g === 'klaar' || g === 'opnieuw' ? null : g))
    }
    document.addEventListener('visibilitychange', opWissel)
    return () => document.removeEventListener('visibilitychange', opWissel)
  }, [actief])

  // Elke seconde: pauzestatus bijwerken (de duur van een pauze loopt door
  // zonder nieuwe posities). Bij de simulatie ook pauzeren zonder nieuwe
  // posities (simulatie op pauze); bij echte GPS niet meer (P5: een gat in
  // de metingen is geen stilstand).
  useEffect(() => {
    if (!actief) return undefined
    const iv = setInterval(() => {
      if (simRef.current) track.tik()
      werkPauzeBij()
    }, 1000)
    return () => clearInterval(iv)
  }, [actief, werkPauzeBij])

  // Venster openen of bijwerken; een meegegeven tot (M3: POI's erbij in een
  // open venster) blijft staan, anders begint het aftellen.
  // Afteltijd: instelling (0.22.0, B5), standaard KEUZE_MS.
  const keuzeMsRef = useRef(KEUZE_MS)
  useEffect(() => {
    keuzeMsRef.current = Number.isFinite(keuzeMs) && keuzeMs > 0 ? keuzeMs : KEUZE_MS
  }, [keuzeMs])
  const zetKeuze = useCallback((k) => {
    keuzeRef.current = k
      ? {
          ...k,
          tot: Number.isFinite(k.tot)
            ? k.tot
            : Date.now() + (k.soort === 'pauze' ? PAUZE_KEUZE_MS : keuzeMsRef.current),
        }
      : null
    setKeuze(keuzeRef.current)
  }, [])

  const naarLater = useCallback((ids) => {
    const nieuw = (ids || []).filter((id) => id !== null && id !== undefined && !laterRef.current.includes(id))
    if (nieuw.length === 0) return
    laterRef.current = voegToe(laterRef.current, nieuw)
    setLater(laterRef.current)
    logboek.noteer('keuze', 'later beluisteren: ' + nieuw.map((id) => labelVan(poisRef.current, id)).join(', '))
  }, [])

  const uitLater = useCallback((id) => {
    if (!laterRef.current.includes(id)) return
    laterRef.current = laterRef.current.filter((x) => x !== id)
    setLater(laterRef.current)
  }, [])

  // "Stil": voorlezen stoppen; wat nog in de wachtrij stond gaat naar "Later".
  const stopVoorlezen = useCallback(() => {
    stopSpreken()
    setNuAanHetVoorlezen(null)
    setEcoTrigger(null)
    bezigIdRef.current = null
    naarLater(wachtendRef.current)
    wachtendRef.current = []
  }, [naarLater])

  const stop = useCallback(() => {
    stopBron()
    stopSim()
    stopVoorlezen()
    meldingenWeg()
    stopLogboek()
    pauzeRef.current = false
    setTrackGepauzeerd(false)
    langePauzeRef.current = false
    setLangePauze(false)
    zetKeuze(null)
    fotoRitRef.current = null
    actiefRef.current = false
    setActief(false)
  }, [stopBron, stopSim, stopVoorlezen, stopLogboek, zetKeuze, meldingenWeg])

  // Bij verlaten van de pagina/component GPS-volgen, simulatie, voorlezen en
  // logboek stoppen.
  useEffect(
    () => () => {
      stopBron()
      if (simRef.current) simRef.current.stop()
      stopSpreken()
      meldingenWeg()
      stopLogboek()
    },
    [stopBron, stopLogboek, meldingenWeg]
  )

  const simPauze = useCallback(() => {
    const sim = simRef.current
    if (sim) sim.pauzeer(!sim.status().gepauzeerd)
  }, [])

  const simVersnelling = useCallback((v) => {
    if (simRef.current) simRef.current.zetVersnelling(v)
  }, [])

  // Naar SIM_VOORLOOP_M vóór de eerstvolgende POI die nog niet aan de beurt
  // was. Geeft false als er verderop geen POI meer is.
  const simVolgendePoi = useCallback(() => {
    const sim = simRef.current
    if (!sim) return false
    const posities = poisRef.current
      .filter((p) => !voorgelezenRef.current[p.id] && !p.alleenBijPoi)
      .map((p) => sim.afstandVan(p.snapPoint || p))
    const doel = volgendeDoel(posities, sim.status().meters, SIM_VOORLOOP_M)
    if (doel === null) return false
    sim.springNaar(doel)
    return true
  }, [])

  // Handmatig voorlezen (tik op een POI in de lijst); telt niet als
  // "voorgelezen" voor de automatische trigger.
  const leesVoor = useCallback((poi) => {
    logboek.noteer('handmatig', poi.label)
    spreekPoi(poi, samenvattingenRef.current, poi.klok, {
      afstand: poi.afstandPoi,
      onStart: () => setNuAanHetVoorlezen(poi.label),
      onEinde: () => setNuAanHetVoorlezen(null),
    })
  }, [])

  // Herhaalknop op het eco-scherm: het lopende voorlezen (en wat nog in de
  // wachtrij stond) stoppen en de toelichting van deze POI direct opnieuw
  // voorlezen, zonder bel en zonder klokzin. De POI staat dan weer op het
  // eco-scherm tot hij is uitgesproken (en daarna zolang je binnen de straal
  // bent).
  const herhaal = useCallback(async (poi) => {
    if (!poi) return
    logboek.noteer('herhaal', poi.label)
    await stopSpreken()
    setNuAanHetVoorlezen(null)
    spreekPoi(poi, samenvattingenRef.current, null, {
      soort: 'handmatig',
      onStart: () => {
        setNuAanHetVoorlezen(poi.label)
        setEcoTrigger({ id: poi.id, klaar: false })
      },
      onEinde: () => {
        setNuAanHetVoorlezen(null)
        setEcoTrigger((huidig) => (huidig && huidig.id === poi.id ? { ...huidig, klaar: true } : huidig))
      },
    })
  }, [])

  // Afstanden en klokrichting per POI voor het scherm (afstandenVan, boven).
  const poisMetAfstand = useMemo(
    () => afstandenVan(pois, positie, rijrichting, triggerStraal(vervoer)),
    [pois, positie, rijrichting, vervoer]
  )

  // Laatste afstanden/klokrichting, voor besluiten buiten de render om.
  useEffect(() => {
    poisMetAfstandRef.current = poisMetAfstand
  }, [poisMetAfstand])

  const zoekPoi = useCallback(
    (id) =>
      poisMetAfstandRef.current.find((p) => p.id === id) ||
      poisRef.current.find((p) => p.id === id) ||
      null,
    []
  )

  // Inhoud van de melding (N2a): bedieningstaal, toelichting zoals voorgelezen.
  const meldingInhoudVan = useCallback(
    (p) =>
      meldingInhoud(p, {
        opUur: (uur) => t('onderweg.opUur', { uur }).replace(/^[,\s]+/, ''),
        toelichting: leesbareToelichting(p, samenvattingenRef.current),
        komma: bedieningsTaal() !== 'en',
      }),
    []
  )

  // Bel via een melding (N1a/N2a): alleen met de achtergrond-GPS en als
  // WikiPoi niet zichtbaar is. Beslist pas op het moment van de bel (de POI
  // kan in de wachtrij hebben gestaan); geeft false → gewone bel.
  const meldingVoor = useCallback(
    (poi) => () => {
      if (!meldingenMogelijk() || !bronRef.current || bronRef.current.bron !== 'achtergrond') return false
      if (schermZichtbaar()) return false
      const staat = meldingStaatRef.current
      const p = poisMetAfstandRef.current.find((x) => x.id === poi.id) || poi
      const inhoud = meldingInhoudVan(p)
      // M2a (0.30.3-beta): pas als "getoond" noteren als de melding echt geplaatst is; anders ziet
      // werkMeldingenBij hem nog niet in de balk en concludeert ten onrechte "weggeveegd" (proefrit 4 dec).
      // N2d-b (0.32.0-beta): met foto via WikiPoiMelding; de uitslag komt in het logboek (F5a).
      const fotoUrl = fotoUrlVan(samenvattingenRef.current ? samenvattingenRef.current[p.id] : null)
      return toonMelding(meldingId(staat, p.id), inhoud, p.id, fotoUrl).then((uitslag) => {
        if (meldingStaatRef.current === staat) noteerGetoond(staat, p.id, inhoud.titel + '|' + inhoud.tekst)
        logboek.noteer(
          'melding',
          `${p.label} (${inhoud.tekst || 'zonder klok/afstand'})${fotoAchtervoegsel(uitslag)}`
        )
        return true
      })
    },
    [meldingInhoudVan]
  )

  // Volgende uit de wachtrij; via een ref, omdat speelAuto en volgende
  // elkaar aanroepen.
  const volgendeRef = useRef(() => {})
  const biedPauzeAanRef = useRef(() => {})

  // POI automatisch voorlezen (bel tenzij zonderBel, eco of lijst).
  const speelAuto = useCallback(
    (id, { zonderBel = false } = {}) => {
      const p = zoekPoi(id)
      if (!p) {
        volgendeRef.current()
        return
      }
      uitLater(id)
      bezigIdRef.current = id
      const soort = ecoRef.current ? 'eco' : 'lijst'
      const gestart = spreekPoi(p, samenvattingenRef.current, Number.isFinite(p.klok) ? p.klok : null, {
        soort,
        zonderBel,
        afstand: p.afstandPoi,
        melding: meldingVoor(p),
        onStart: () => {
          setNuAanHetVoorlezen(p.label)
          setLaatstePoiId(p.id)
          if (soort === 'eco') setEcoTrigger({ id: p.id, klaar: false })
        },
        onEinde: () => {
          setNuAanHetVoorlezen(null)
          setEcoTrigger((huidig) => (huidig && huidig.id === p.id ? { ...huidig, klaar: true } : huidig))
          if (bezigIdRef.current === id) {
            bezigIdRef.current = null
            volgendeRef.current()
          }
        },
      })
      if (!gestart) {
        bezigIdRef.current = null
        volgendeRef.current()
      }
    },
    [zoekPoi, uitLater, meldingVoor]
  )

  // Volgende uit de wachtrij (O6). Niet zolang er op een keuze wordt
  // gewacht; staat er een venster "Ook hier" open, dan is het nu aan die
  // POI('s), zonder de 10 s af te wachten.
  const volgende = useCallback(() => {
    if (bezigIdRef.current) return
    const k = keuzeRef.current
    if (k && k.soort === 'overlap') return
    if (k && k.soort === 'ook') {
      zetKeuze(null)
      wachtendRef.current = voegToe(wachtendRef.current, k.ids)
    }
    const r = volgendeUitWachtrij(wachtendRef.current, (id) => {
      const p = poisMetAfstandRef.current.find((x) => x.id === id)
      return !!p && p.afstandTriggerpunt <= p.straal
    })
    wachtendRef.current = r.rest
    naarLater(r.later)
    if (r.speel) speelAuto(r.speel)
    else if (langePauzeRef.current) biedPauzeAanRef.current()
  }, [naarLater, speelAuto, zetKeuze])

  useEffect(() => {
    volgendeRef.current = volgende
  }, [volgende])

  // Besluit uit poiKeuze.js uitvoeren.
  const voer = useCallback(
    (r, { uitVenster = false } = {}) => {
      if (r.onderbreek) {
        const huidig = bezigIdRef.current
        bezigIdRef.current = null
        stopSpreken()
        setNuAanHetVoorlezen(null)
        if (huidig) naarLater([huidig])
      }
      naarLater(r.later)
      if (r.wachtend.length > 0) wachtendRef.current = voegToe(wachtendRef.current, r.wachtend)
      if (r.keuze) {
        zetKeuze(r.keuze)
        const namen = r.keuze.ids.map((id) => labelVan(poisRef.current, id))
        logboek.noteer('keuze', `venster ${r.keuze.soort}: ${namen.join(', ')}`)
        if (r.aankondig) {
          bel()
          spreek(aankondigingTekst(namen), { lang: aankondigTaal() })
        }
      }
      if (r.speel) speelAuto(r.speel, { zonderBel: uitVenster })
      else volgende()
    },
    [naarLater, zetKeuze, speelAuto, volgende]
  )

  // Meldingen bij een nieuwe positie (N2b): weghalen buiten straal + marge.
  // Niet meer bijwerken (M7a, 0.30.4-beta): elke update belde opnieuw.
  const werkMeldingenBij = useCallback((poisMetAfstand) => {
    const staat = meldingStaatRef.current
    if (Object.keys(staat.actief).length === 0) return
    const r = meldingenBijPositie(staat, poisMetAfstand)
    if (r.weg.length === 0) return
    const ids = r.weg.map((id) => meldingId(staat, id))
    r.weg.forEach((id) => {
      noteerWeg(staat, id)
      logboek.noteer('melding', 'weg (cirkel uit): ' + labelVan(poisRef.current, id))
    })
    haalWeg(ids).catch((err) => logboek.noteer('melding-fout', 'weghalen: ' + foutTekst(err)))
  }, [])

  // Automatische trigger: alle POI's binnen hun straal die deze rit nog niet
  // aan de beurt waren (dichtstbijzijnde eerst); poiKeuze.js beslist of er
  // voorgelezen, gekozen of gewacht wordt (0.19.0).
  // Sinds 0.30.0-beta (A1) rechtstreeks bij elke positie (toonPositie →
  // triggerControleRef), niet meer in een useEffect: met het scherm uit of
  // een andere app vooraan werkte React het scherm niet bij en bleef de
  // trigger uit (proefrit Almen 3 dec). Hier ook poisMetAfstandRef bijwerken,
  // zodat klokrichting en afstand in de aankondiging kloppen.
  function controleerTriggers(punt) {
    if (!actiefRef.current) return
    const poisMetAfstand = afstandenVan(
      poisRef.current,
      punt,
      rijrichtingRef.current,
      triggerStraal(vervoerRef.current)
    )
    poisMetAfstandRef.current = poisMetAfstand
    werkMeldingenBij(poisMetAfstand)
    // Eerst bijhouden welke al voorgelezen POI's je cirkel uit bent; een
    // POI mag opnieuw na de cirkel uit + de wachttijd (0.25.3, H1a/H2b).
    const nu = Date.now()
    Herhaal.werkBij(herhaalRef.current, poisMetAfstand)
    const nieuw = poisMetAfstand.filter(
      (p) =>
        p.afstandTriggerpunt <= p.straal &&
        (!voorgelezenRef.current[p.id] || Herhaal.magOpnieuw(herhaalRef.current, p.id, nu, herhaalMsRef.current))
    )
    if (nieuw.length === 0) return
    const opnieuw = new Set(nieuw.filter((p) => voorgelezenRef.current[p.id]).map((p) => p.id))
    const volgendeMap = { ...voorgelezenRef.current }
    nieuw.forEach((p) => {
      volgendeMap[p.id] = true
      Herhaal.noteer(herhaalRef.current, p.id, nu)
    })
    voorgelezenRef.current = volgendeMap
    if (opnieuw.size < nieuw.length) setVoorgelezen(volgendeMap)
    const soort = ecoRef.current ? 'eco' : 'lijst'
    const zichtbaar = schermZichtbaar()
    nieuw.forEach((p) => {
      // H4a: een herhaling herkenbaar in het logboek; ✓ en teller blijven unieke POI's tellen.
      // A4: ook of het scherm zichtbaar was.
      logboek.noteer(
        'trigger',
        (opnieuw.has(p.id) ? '(opnieuw) ' : '') + triggerTekst(p, soort) + (zichtbaar ? '' : ' [scherm verborgen]')
      )
    })
    voer(
      besluitBinnen({
        nieuw,
        bezig: !!bezigIdRef.current,
        keuze: keuzeRef.current,
        zichtbaar,
      })
    )
  }
  // De functie wordt na elke render vervangen (useEffect), zodat hij de nieuwste voer() gebruikt;
  // aanroepen kan ook als React daarna niet meer rendert (scherm verborgen).
  useEffect(() => {
    triggerControleRef.current = controleerTriggers
  })

  // Venster verloopt zonder keuze (O3).
  useEffect(() => {
    if (!keuze) return undefined
    const t = setTimeout(() => {
      const k = keuzeRef.current
      if (!k || k.tot !== keuze.tot) return
      zetKeuze(null)
      logboek.noteer('keuze', `geen keuze (${k.soort})`)
      voer(keuzeVerlopen(k), { uitVenster: true })
    }, Math.max(0, keuze.tot - Date.now()))
    return () => clearTimeout(t)
  }, [keuze, voer, zetKeuze])

  // Pauze van de track (O7): POI's uit "Later" aanbieden, één keer per
  // pauze; zodra de pauze telt (20 s, P6), of zodra het voorlezen tijdens
  // de pauze klaar is (via volgende()). Hoogstens één keer per 5 min, tenzij
  // er sinds het vorige aanbod iets nieuws in "Later" staat.
  const biedPauzeAan = useCallback(() => {
    if (pauzeAangebodenRef.current) return
    const k = pauzeKeuze({
      gepauzeerd: langePauzeRef.current,
      later: laterRef.current,
      bezig: !!bezigIdRef.current,
      keuze: keuzeRef.current,
    })
    if (!k) return
    const nu = Date.now()
    if (!magPauzeAanbieden({ nu, vorige: vorigAanbodRef.current, later: k.ids })) return
    pauzeAangebodenRef.current = true
    vorigAanbodRef.current = { tijd: nu, ids: k.ids }
    zetKeuze(k)
    logboek.noteer('keuze', `pauze: ${k.ids.length} later beluisteren aangeboden`)
    spreek(pauzeTekst(k.ids.length), { lang: aankondigTaal() })
  }, [zetKeuze])

  useEffect(() => {
    biedPauzeAanRef.current = biedPauzeAan
  }, [biedPauzeAan])

  useEffect(() => {
    if (langePauze) biedPauzeAan()
    else pauzeAangebodenRef.current = false
  }, [langePauze, biedPauzeAan])

  // Tik in het venster.
  const kies = useCallback(
    (id) => {
      const k = keuzeRef.current
      if (!k) return
      zetKeuze(null)
      logboek.noteer('keuze', `gekozen: ${labelVan(poisRef.current, id)}`)
      // Aankondiging of pauzezin die nog loopt: afbreken, de keuze gaat voor.
      if (k.soort !== 'ook' && !bezigIdRef.current) stopSpreken()
      voer(kiesUit(k, id), { uitVenster: true })
    },
    [voer, zetKeuze]
  )

  // "Later" (overlap/ook) of "Sluiten" (pauze) in het venster.
  const keuzeLater = useCallback(() => {
    const k = keuzeRef.current
    if (!k) return
    zetKeuze(null)
    if (k.soort !== 'pauze') naarLater(k.ids)
    volgende()
  }, [naarLater, volgende, zetKeuze])

  // POI uit "Later beluisteren" voorlezen (zonder bel, met klokzin).
  const speelLater = useCallback(
    (poi) => {
      if (!poi) return
      uitLater(poi.id)
      const p = zoekPoi(poi.id) || poi
      spreekPoi(p, samenvattingenRef.current, Number.isFinite(p.klok) ? p.klok : null, {
        afstand: p.afstandPoi,
        onStart: () => setNuAanHetVoorlezen(p.label),
        onEinde: () => setNuAanHetVoorlezen(null),
      })
    },
    [uitLater, zoekPoi]
  )

  const dichtstbij = poisMetAfstand.slice(0, AANTAL_DICHTSTBIJ)

  // POI voor het eco-scherm: zichtbaar zolang hij wordt voorgelezen, en
  // daarna zolang je nog binnen de straal bent.
  const ecoKandidaat = ecoTrigger ? poisMetAfstand.find((p) => p.id === ecoTrigger.id) : null
  const ecoPoi =
    ecoKandidaat && (!ecoTrigger.klaar || ecoKandidaat.afstandTriggerpunt <= ecoKandidaat.straal)
      ? ecoKandidaat
      : null
  const aantalVoorgelezen = Object.keys(voorgelezen).length
  const laatstePoi = laatstePoiId ? pois.find((p) => p.id === laatstePoiId) || null : null
  const keuzePois = keuze
    ? {
        soort: keuze.soort,
        tot: keuze.tot,
        pois: keuze.ids.map((id) => pois.find((p) => p.id === id)).filter(Boolean),
      }
    : null
  const laterPois = later.map((id) => pois.find((p) => p.id === id)).filter(Boolean)

  return {
    actief,
    positie,
    rijrichting,
    fout,
    bronMelding,
    gpsStart,
    gpsStartWeg,
    start,
    stop,
    dichtstbij,
    voorgelezen,
    aantalVoorgelezen,
    nuAanHetVoorlezen,
    leesVoor,
    stopVoorlezen,
    ecoPoi,
    laatstePoi,
    herhaal,
    simStatus,
    simPauze,
    simVersnelling,
    simVolgendePoi,
    trackLijn,
    trackGepauzeerd,
    keuze: keuzePois,
    kies,
    keuzeLater,
    later: laterPois,
    speelLater,
  }
}
