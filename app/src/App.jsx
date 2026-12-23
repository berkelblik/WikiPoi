import { useState, useEffect, useMemo, useRef } from 'react'
import '../../src/europoi-csv.js'
import '../../src/wikidata-search.js'
import '../../src/route-buffer.js'
import '../../src/route-blokken.js'
import '../../src/osm-fallback.js'
import '../../src/wikipedia-summary.js'
import '../../src/artikel-via-ligging.js'
import '../../src/land-per-poi.js'
import '../../src/wikidata-zin.js'
import '../../src/commons-foto.js'
import '../../src/poi-categories.js'
import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import RouteMap from './components/RouteMap.jsx'
import Onderweg from './onderweg/Onderweg.jsx'
import CategoryDot from './components/CategoryDot.jsx'
import { t, getal, zetTaal, bedieningsTaal } from './vertaal.js'
import { installerenUrl } from './over/bronnen.js'
import { tr } from './rijk.jsx'
import { pluscode } from './onderweg/pluscode.js'
import {
  isLink,
  isAudioBestand,
  koppelSleutels,
  normPluscode,
  zonderExtensie,
  grootteTekst,
} from './onderweg/mp3bron.js'
import * as AudioOpslag from './onderweg/audioOpslag.js'
import './App.css'
import { version as APP_VERSION } from '../package.json'
// Getoonde versie in de kop en bij Over zonder "-beta": daar staat al "· bèta" achter (0.30.0-beta).
// Logboek, updatecontrole, User-Agent en Instellingen gebruiken het volledige nummer.
const TOON_VERSIE = APP_VERSION.replace(/-beta$/i, '')
import { talenVanPois, toelichtingVan } from './onderweg/voorleestekst.js'
import { zonderMarkering } from './markering.js'
import { bekendeNaamTaal, bekendeTekstTaal } from './taal.js'
import { alleenBijPoi, overlappendeGekozen } from './onderweg/trigger.js'
import { VERVOER, STANDAARD_VERVOER } from './onderweg/useOnderweg.js'
import Welkom from './over/Welkom.jsx'
import OverWikiPoi from './over/OverWikiPoi.jsx'
import { welkomTonen, welkomBegrepen, welkomVergeten } from './over/welkom.js'
import Instellingen from './over/Instellingen.jsx'
import { controleer, autoControleNodig, leesLaatste, bewaarLaatste } from './over/update.js'
import { isWeb, webAchtervoegsel } from './platform.js'
import { foutUitleg, noteerNetwerkFout, noteerFoutRegel, samenvattingFoutRegel } from './foutmelding.js'
import {
  CORRIDOR_MAX_METERS,
  CORRIDOR_MIN_METERS,
  CORRIDOR_STEP_METERS,
  leesInstellingen,
  bewaarInstellingen,
  migreerTaalKeuze,
  standaardTerug,
  kmTekst,
} from './instellingen.js'
import {
  effectieveBron,
  zoektWiki,
  gebruiktEigen,
  grensMeters,
  leesBron,
  bewaarBron,
  leesEigenMelden,
  bewaarEigenMelden,
} from './zoekbron.js'
import {
  bewaarDeepl,
  kiesDeeplArtikel,
  leesDeepl,
  nogTeVertalen,
  taalVanUrl,
  vertaalSamenvattingen,
  zonderVertaalFout,
} from './deepl.js'
import { KeepAwake } from '@capacitor-community/keep-awake'
import { actieveDeeplSleutel, deeplHttp } from './deeplHttp.js'
import ElevenStap6 from './ElevenStap6.jsx'
import { actieveEleven } from './elevenlabsHttp.js'
import { laadStemmen, luister as luisterStemmen, huidigeStand as stemStand, kopieerVoorExport } from './onderweg/elevenOpslag.js'
import { leesEleven, stemmenVoorExport, stemBestandsnaam } from './elevenlabs.js'
// Eigen icoon in de kop (0.26.1, i.p.v. de gele "W"); bron: resources/icoon.svg.
import appIcoon from './assets/icoon.svg'
import { basis, taalNaam, voorleesTalen, volgordeVoorPoi, routeVolgorde, volgordeTekst, lijstTekst } from './taalvolgorde.js'

// WikiPoi — één doorlopende flow in acht stappen (sinds 0.16.0):
//   1. Route (GPX)  2. Bronnen (zoeken in + eigen POI's uit een CSV)
//   3. Categorieën (+ optioneel OSM)  4. Zoeken  5. Kaart met corridor-slider
//   6. Wikipedia-samenvattingen  7. CSV voor EuroPoi
//   8. Onderweg (zelfstandig gebruik: GPS volgen langs de route)
// Een stap wordt pas bruikbaar als de vorige klaar is. Wie route, zoekbron,
// categorieën of de OSM-schakelaar wijzigt, maakt eerdere zoekresultaten
// ongeldig; die worden dan gewist (resetResults). Bij "Alleen eigen POI's"
// zijn stap 3 en 6 ingeklapt (niet nodig).
// Taal van de teksten (taalvolgorde.js): sinds 0.24.0 de Voorleestaal uit
// Instellingen (1e keus → 2e keus → taal van het land → en → fr → de);
// tot en met 0.23.5 een keuze in stap 2. Heeft een POI geen artikel in de eerste taal, dan zoekt stap 6 op
// dezelfde plek naar een artikel in een taal die hoger staat dan zijn eigen
// artikel (artikel-via-ligging.js; sinds 0.17.3 niet alleen de eerste taal).
// Eigen POI's (CSV, stap 2) staan los van de zoekresultaten: importeren of
// verwijderen na het zoeken vraagt geen nieuwe zoekactie.

// Corridor langs de route: de slider bepaalt hoe breed de strook aan
// weerszijden van de route is waarbinnen POI's meegaan. De bounding box van
// de zoekopdracht krijgt aan alle kanten een marge van de MAXIMALE
// corridorbreedte, zodat schuiven daarna alleen nog lokaal filtert.
// Grenzen en stapgrootte: instellingen.js; de beginwaarde is een instelling
// (0.22.0, B3).

// Wikidata-items met verschillende QID's binnen deze afstand van elkaar
// worden als één POI behandeld (één gebouw, meerdere items).
const WIKIDATA_MERGE_METERS = 10
// Time-out per Overpass-poging, per server (ms). De query vraagt de server
// zelf om maximaal 25 s rekentijd; 30 s laat ruimte voor netwerkvertraging.
// Slechtste geval per categorie: 2 rondes x 2 servers x 30 s + 3 s pauze.
const OSM_TIMEOUT_MS = 30000

// Eigen POI's uit een CSV (EuroPoi-formaat): eigen categorie en kleur, geen
// Wikipedia. Een gevonden POI met dezelfde naam (hoofdletters/spaties
// genegeerd) binnen deze afstand van een eigen POI vervalt: de eigen POI wint.
// Of ze meedoen tot de grens eigen POI's (instelling, standaard 2 km) of alleen binnen de corridor, en
// of er ook (of alleen) in Wikidata wordt gezocht: zie zoekbron.js (0.15.0).
const EIGEN_CATEGORY_KEY = 'eigen'
const EIGEN_DUBBEL_METERS = 100
// Keuzerondjes "Zoeken in" bovenaan stap 2 (0.15.0/0.16.0, zoekbron.js);
// teksten: stap2.bron.<key> en stap2.bron.<key>.uitleg.
const ZOEKBRON_KEUZES = ['wiki', 'eigen', 'beide']
// Zoveel overgeslagen regels worden met regelnummer en reden getoond.
const EIGEN_MAX_REDENEN = 5
// Zoveel niet-gekoppelde audiobestanden worden bij naam genoemd.
const AUDIO_MAX_NAMEN = 5

// Heeft deze POI een toelichting die het melden waard is (0.12.0)? Eigen
// POI's altijd (bewust toegevoegd). Anders: een Wikipedia-samenvatting of
// een zin uit Wikidata. Een korte Wikidata-omschrijving of alleen de naam
// telt niet. Nog niet opgehaald: wel als er een artikel is (wordt bij stap
// 5 of 6 opgehaald), niet zonder artikel. Ophalen mislukt terwijl er wel
// een artikel is (bijv. geen verbinding): telt mee, om niet op een
// tijdelijke fout af te vallen.
function heeftTekst(p, summaries) {
  if (p.eigen) return true
  const entry = summaries[p.id]
  if (!entry) return Boolean(p.wikipediaUrl)
  if (entry.summary) return true
  return Boolean(p.wikipediaUrl) && Boolean(entry.summaryError)
}

function vergelijkNaam(naam) {
  return String(naam || '').trim().toLowerCase().replace(/\s+/g, ' ')
}

// Alle categorieën met QID's gaan samen in één Wikidata-verzoek (gemeten:
// ± 3× sneller dan één verzoek per categorie, en minder kans op een fout
// bij drukte). De resultaatlimiet schaalt mee met het aantal categorieën,
// zodat er niet minder POI's gevonden worden dan met losse verzoeken.
const WIKIDATA_LIMIT_PER_CATEGORY = 300

const SUMMARY_MAX_SENTENCES = 3

// Foto bij een samenvatting: eerst de foto met bronvermelding (entry.foto,
// Commons), anders de thumbnail van het artikel (bijv. een lokaal
// Wikipedia-bestand, zonder maker en licentie).
function fotoUrlVan(entry) {
  if (!entry) return null
  if (entry.foto && entry.foto.url) return entry.foto.url
  return entry.summary && entry.summary.thumbnailUrl ? entry.summary.thumbnailUrl : null
}

// Triggerstraal per POI in de EuroPoi-CSV: 0, EuroPoi kiest zelf (op basis
// van vervoerswijze en, in route-modus, de afstand tot de route). Eigen
// POI's met een radius > 0 in hun CSV houden die (0.19.1).
const DEFAULT_TRIGGER_RADIUS_METERS = 0

// "40 m" of "1,5 km" (melding afwijkende pluscode, 0.19.2).
function afstandTekst(meters) {
  return meters < 1000 ? `${Math.round(meters)} m` : `${getal(meters / 1000, 1)} km`
}

// Melding na het inlezen van eigen POI's (stap 2), in de taal van de
// bediening (0.23.0). Een bewaarde import van vóór 0.23.0 heeft alleen de
// Nederlandse tekst (imp.melding).
function eigenMelding(imp) {
  const d = imp && imp.meldingData
  if (!d) return imp ? imp.melding || '' : ''
  let tekst = t('stap2.csv.ingelezen', { bestand: d.bestand, aantal: d.aantal })
  if (d.metLink > 0) tekst += t('stap2.csv.metLink', { aantal: d.metLink })
  tekst += '.'
  if (d.samengevoegd.length > 0) {
    const lijst = d.samengevoegd.map((m) => t('stap2.csv.regelMet', m)).join(', ')
    tekst += t('stap2.csv.samengevoegd', { aantal: d.samengevoegd.length, lijst })
  }
  if (d.geenLink > 0) tekst += t('stap2.csv.geenLink', { aantal: d.geenLink })
  if (d.afwijkend.length > 0) {
    const lijst = d.afwijkend
      .slice(0, 5)
      .map((w) => t('stap2.csv.afwijkendRegel', { regel: w.regel, naam: w.naam, afstand: afstandTekst(w.meters) }))
      .join(', ')
    const meer = d.afwijkend.length > 5 ? t('stap2.csv.enNog', { aantal: d.afwijkend.length - 5 }) : ''
    tekst += t('stap2.csv.afwijkend', { lijst, meer })
  }
  return tekst
}

const MAP_HEIGHT = '320px'

// Zoekresultaten van meerdere zoekopdrachten samenvoegen: bij hetzelfde id
// wint het EERST gevonden item (en dus diens categoryKey). Het gecombineerde
// QID-verzoek komt eerst, "Gebouwd erfgoed" (hasProperty) als laatste — een
// kerk die ook rijksmonument is, houdt zo het specifiekere kerk-icoon.
// Items zonder id worden altijd behouden.
function dedupeFirstWins(items) {
  const seen = new Set()
  return items.filter((item) => {
    if (!item.id) return true
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

// Bepaalt de categorie van een item uit het gecombineerde QID-verzoek: de
// eerste categorie (in de volgorde van poi-categories.js) waarvan een QID in
// item.matchedTypes voorkomt. Zelfde "eerste wint"-principe als vroeger met
// één verzoek per categorie.
function categoryKeyForMatchedTypes(item, categories) {
  const types = item.matchedTypes || []
  const match = categories.find((c) => c.qids.some((qid) => types.includes(qid)))
  return match ? match.key : null
}

// Laatste deel van een link als korte naam ("…/B-8-Staringkoepel-DEF-NL.mp3").
function linkNaam(link) {
  try {
    const delen = new URL(link).pathname.split('/').filter(Boolean)
    return decodeURIComponent(delen[delen.length - 1] || link)
  } catch {
    return String(link)
  }
}

function errorText(err) {
  return t('alg.fout', { bericht: err && err.message ? err.message : String(err) })
}

// Afzender bij elk verzoek aan Wikidata, Wikipedia en Commons (0.25.0, A1a,
// A2a: alleen de GitHub-link, geen e-mailadres). De modules in src/ lezen
// dit via de kop Api-User-Agent.
globalThis.WIKIPOI_API_USER_AGENT = `WikiPoi/${APP_VERSION} (https://github.com/berkelblik/WikiPoi)`

// Netwerkfout in gewone taal (0.25.0, F1a); de technische details gaan
// naar het logboek (F4a, foutmelding.js).
function netwerkFoutTekst(err, dienst) {
  const u = foutUitleg(err, dienst)
  return t(u.sleutel, u.params)
}

// Korte reden ("te druk") voor in een zin, bijv. "Geen samenvatting (…)".
function netwerkFoutReden(err, dienst) {
  const u = foutUitleg(err, dienst)
  return t(u.redenSleutel, u.params)
}

// Routenaam = bestandsnaam van de GPX zonder extensie.
function routeNameFromFileName(fileName) {
  return String(fileName || '').replace(/\.gpx$/i, '').trim()
}

// Bestandsnaam voor de CSV, zonder tekens die Windows/Android weigeren.
// Zonder accenten (0.35.0-beta, X9b) ook de bestandsnaam, met "-zonder-accenten".
function csvFileName(routeName, zonderAccenten = false) {
  const safe = routeName.replace(/[\\/:*?"<>|]+/g, '-').trim()
  if (!zonderAccenten) return (safe || 'wikipoi') + '.csv'
  return (window.EuroPoiCsv.zonderAccenten(safe) || 'wikipoi') + '-zonder-accenten.csv'
}

// Rechts in de kop van een in- en uitklapbare lijst (0.25.1, K3b): woord +
// pijl, zodat duidelijk is dat de hele kop een knop is.
function KlapTeken({ open }) {
  return (
    <span className="klap-teken">
      {open ? t('stap5.inklappen') : t('alg.uitklappen')} <span aria-hidden="true">{open ? '▲' : '▼'}</span>
    </span>
  )
}

// Eén genummerde stap. Zolang de stap nog niet bruikbaar is, staat er
// alleen een aanwijzing wat eerst moet gebeuren.
function Step({ number, title, disabled, hint, children }) {
  return (
    <section className={disabled ? 'step step-disabled' : 'step'}>
      <h2 className="step-title">
        <span className="step-number">{number}</span>
        {title}
      </h2>
      {disabled ? <p className="step-hint">{hint}</p> : children}
    </section>
  )
}

function App() {
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeError, setRouteError] = useState('')
  const [selectedCategoryKeys, setSelectedCategoryKeys] = useState([])
  const [useOsm, setUseOsm] = useState(false)
  const [wikidataResults, setWikidataResults] = useState(null)
  const [osmResults, setOsmResults] = useState(null)
  const [mergedCount, setMergedCount] = useState(0)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchProgress, setSearchProgress] = useState('')
  // Seconden sinds de huidige voortgangsmelding verscheen (zie effect hieronder).
  const [progressSeconds, setProgressSeconds] = useState(0)
  const [searchError, setSearchError] = useState('')
  // Zoeken mislukt door het netwerk: knop "Opnieuw proberen" (0.25.0, F2a).
  const [searchOpnieuw, setSearchOpnieuw] = useState(false)
  // Melding als OpenStreetMap faalde; de Wikidata-resultaten blijven dan staan.
  const [osmWarning, setOsmWarning] = useState('')
  // Lange route in stukken gezocht (0.34.0-beta, Q1c–Q3a): { aantal, km, wikidata, osm }
  // met per bron { mislukt, stukken, reden }; null bij een korte route.
  const [stukkenInfo, setStukkenInfo] = useState(null)
  // Gelukte (en gesplitste) stukken van deze route: "Opnieuw proberen" vraagt
  // daarna alleen de stukken die nog ontbreken. Leeg bij een nieuwe route.
  const blokGeheugen = useRef(new Map())
  const [showMap, setShowMap] = useState(true)
  // Instellingen (0.22.0, onderwerp 5): standaardwaarden, ⚙ in de kopregel.
  // Taal van de bediening (0.23.0, B1): vóór de eerste weergave instellen.
  const [instellingen, setInstellingen] = useState(() => {
    // Eigen volgorde uit stap 2 (vóór 0.24.0) één keer overnemen (V4b).
    migreerTaalKeuze()
    const i = leesInstellingen()
    zetTaal(i.taal)
    return i
  })
  const taal = bedieningsTaal()
  const [toonInstellingen, setToonInstellingen] = useState(false)
  // Updatecontrole (D3): { bezig, uitkomst, laatsteMs }; melding = nieuwe
  // versie gevonden bij de automatische of handmatige controle.
  const [update, setUpdate] = useState(() => ({ bezig: false, uitkomst: null, laatsteMs: leesLaatste() }))
  const [updateMelding, setUpdateMelding] = useState(null)
  const eigenMaxM = instellingen.eigenMaxM
  const [corridorMeters, setCorridorMeters] = useState(() => instellingen.corridorM)
  // Samenvattingen per POI-id: { summary, summaryError }. Een id dat hier
  // (nog) niet in staat, is nog niet opgehaald.
  const [summariesById, setSummariesById] = useState({})
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const [routeName, setRouteName] = useState('')
  const [exportMessage, setExportMessage] = useState('')
  const [exportError, setExportError] = useState('')
  // Eigen POI's: { fileName, pois, melding, overgeslagen } of null.
  const [eigenImport, setEigenImport] = useState(null)
  const [eigenFout, setEigenFout] = useState('')
  // Lokale audiobestanden bij eigen POI's (0.11.0): bestandsnaam = pluscode,
  // zoals EuroPoi. { bestanden: [{ sleutel, url, naam }], geenAudio } of
  // null. Op het toestel bewaard in de app (0.14.0, audioOpslag.js; url =
  // afspeel-URL van het bewaarde bestand); in de browser een blob-URL,
  // alleen voor deze sessie.
  const [eigenAudio, setEigenAudio] = useState(null)
  const [audioOpslaan, setAudioOpslaan] = useState(false)
  // Gedownloade kopieën van mp3-links (0.14.0, alleen op het toestel):
  // perLink { <link>: { url, bytes } }; bezig { klaar, totaal } tijdens het
  // downloaden; resultaat { gelukt, totaal, fouten, melding } daarna.
  const [audioKopie, setAudioKopie] = useState({ perLink: {}, bezig: null, resultaat: null })
  // Alle bewaarde audio: { aantal, bytes }.
  const [audioTotaal, setAudioTotaal] = useState({ aantal: 0, bytes: 0 })
  // Volgnummer van de downloadronde: een nieuwe import of "Verwijderen"
  // breekt een lopende ronde af.
  const downloadRonde = useRef(0)
  // POI's zonder tekst (alleen naam of korte Wikidata-omschrijving) toch
  // melden en exporteren (0.12.0)? Standaard niet.
  const [ookZonderTekst, setOokZonderTekst] = useState(() => instellingen.ookZonderTekst)
  // Stap 7 (0.35.0-beta): CSV zonder accenten voor Google Spreadsheets (X9b,
  // standaard uit) en de ElevenLabs-stemmen als mp3 meesturen (X6a, standaard aan).
  const [csvZonderAccenten, setCsvZonderAccenten] = useState(false)
  const [stemmenMee, setStemmenMee] = useState(true)
  // Bewaarde ElevenLabs-stemmen (voor het aantal bij stap 7).
  const [stemmenStand, setStemmenStand] = useState(() => stemStand())
  useEffect(() => luisterStemmen(setStemmenStand), [])
  // Zelf gekozen POI's (0.19.4, S1a–S5a): POI's die vanzelf niet meedoen
  // (buiten de corridor, eigen POI te ver, zonder tekst) en die de gebruiker
  // bij stap 5 toch heeft aangevinkt. { [id]: true }; geldt tot een nieuwe
  // route of zoekactie (resetResults).
  const [gekozen, setGekozen] = useState({})
  // Kader "Niet opgenomen" bij stap 5 open of dicht (standaard dicht).
  const [toonNietOpgenomen, setToonNietOpgenomen] = useState(false)
  // Lijst van POI's die meedoen (stap 5): begint ingeklapt (0.25.2, K4a).
  const [toonDoenMee, setToonDoenMee] = useState(false)
  const doenMeeKop = useRef(null)
  // Lijst met POI's en samenvattingen in stap 6: begint ingeklapt (0.25.1, K2a).
  const [toonSamenvattingen, setToonSamenvattingen] = useState(false)
  const samenvattingenKop = useRef(null)
  // POI's waarmee de lopende rit is gestart (0.20.0, R4a): die blijven
  // meedoen, ook als na het ophalen blijkt dat ze geen tekst hebben. null =
  // geen rit.
  const [ritIds, setRitIds] = useState(null)
  // Melding bij eerste gebruik en scherm "Over WikiPoi" (0.21.0).
  const [toonWelkom, setToonWelkom] = useState(() => welkomTonen(APP_VERSION))
  const [toonOver, setToonOver] = useState(false)
  const nietOpgenomenKop = useRef(null)
  // Zoekbron en wanneer eigen POI's meedoen (beide stap 2), 0.15.0:
  // bewaard en bij het starten teruggezet (zoekbron.js).
  const [bron, setBron] = useState(leesBron)
  const [eigenMelden, setEigenMelden] = useState(leesEigenMelden)
  // Voorleestaal (0.24.0, T2): uit de instellingen. taalInfo: wat bij het
  // laatste zoeken gold { voorlees, talen, landTaal, landFout }, of null.
  const voorlees = voorleesTalen(instellingen, taal)
  const [taalInfo, setTaalInfo] = useState(null)
  // DeepL (0.24.6, D4a): POI's zonder vertaling en de soort fout, of null.
  const [deeplUitkomst, setDeeplUitkomst] = useState(null)

  const isNative = Capacitor.isNativePlatform()
  // ElevenLabs aan (0.33.1-beta, E11a): dan ook stap 6 bij "Alleen eigen POI's".
  const elevenAan = actieveEleven() !== null

  // Instellingen wijzigen (0.22.0): bewaren; corridor en "ook zonder tekst"
  // gaan meteen over op de nieuwe standaardwaarde als die gewijzigd is.
  function wijzigInstellingen(wijziging) {
    const nieuw = bewaarInstellingen({ ...instellingen, ...wijziging })
    if ('taal' in wijziging) zetTaal(nieuw.taal)
    setInstellingen(nieuw)
    if ('corridorM' in wijziging) setCorridorMeters(nieuw.corridorM)
    if ('ookZonderTekst' in wijziging) setOokZonderTekst(nieuw.ookZonderTekst)
  }
  // "Standaardwaarden terugzetten" (B6).
  function pasInstellingenToe(nieuw) {
    zetTaal(nieuw.taal)
    setInstellingen(nieuw)
    setCorridorMeters(nieuw.corridorM)
    setOokZonderTekst(nieuw.ookZonderTekst)
  }

  // Updatecontrole (D3/E1): handmatig vanuit Instellingen of automatisch bij
  // het opstarten. Een nieuwe versie geeft de melding onder de kopregel.
  const updateBezig = useRef(false)
  async function controleerOpUpdate(automatisch) {
    if (updateBezig.current) return
    updateBezig.current = true
    setUpdate((u) => ({ ...u, bezig: true }))
    const uitkomst = await controleer(APP_VERSION)
    const nu = Date.now()
    bewaarLaatste(nu)
    updateBezig.current = false
    // Automatisch: een fout blijft stil (ook niet in Instellingen).
    setUpdate((u) => ({
      bezig: false,
      uitkomst: automatisch && uitkomst.soort === 'fout' ? u.uitkomst : uitkomst,
      laatsteMs: nu,
    }))
    if (uitkomst.soort === 'nieuw') setUpdateMelding(uitkomst)
  }

  // Scherm aan zolang WikiPoi zoekt (stap 4) of toelichtingen ophaalt (stap 6)
  // (0.34.1-beta, S1a): met het scherm uit zet Android het browsergedeelte stil
  // en stopt het zoeken (proef Praag-route 17 dec). Daarna mag het weer uit.
  const bezigMetZoeken = searchLoading || summaryLoading
  useEffect(() => {
    if (!bezigMetZoeken) return undefined
    KeepAwake.keepAwake().catch((err) => console.warn('WikiPoi scherm aan mislukt:', err))
    return () => {
      KeepAwake.allowSleep().catch(() => {})
    }
  }, [bezigMetZoeken])

  // Automatisch: hoogstens één keer per dag, alleen met internet, even na de
  // start zodat het opstarten er geen last van heeft.
  // Niet in de webversie (0.24.4, W3a): die is na herladen altijd de nieuwste.
  useEffect(() => {
    if (isWeb || !instellingen.updateAuto) return undefined
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return undefined
    if (!autoControleNodig(leesLaatste(), Date.now())) return undefined
    const t = setTimeout(() => controleerOpUpdate(true), 3000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Taal van de pagina (schermlezer, afbreken) volgt de bediening.
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = taal
  }, [taal])

  // De standaard-aangevinkte categorieën komen uit poi-categories.js zelf;
  // dat kan pas ná de module-import ingelezen worden, dus in een effect.
  useEffect(() => {
    if (window.WikiPoiCategories && typeof window.WikiPoiCategories.getDefaultSelectedKeys === 'function') {
      setSelectedCategoryKeys(window.WikiPoiCategories.getDefaultSelectedKeys())
    }
  }, [])

  // Verstreken tijd bij de voortgangsmelding van stap 4: elke nieuwe melding
  // (volgende zoekopdracht) begint weer bij 0. Zo is bij een trage Wikidata-
  // server te zien dat de app nog bezig is, en hoe lang één verzoek duurt.
  useEffect(() => {
    if (!searchProgress) return undefined
    const startedAt = Date.now()
    setProgressSeconds(0)
    const timer = setInterval(() => {
      setProgressSeconds(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [searchProgress])

  const categoriesAvailable =
    !!window.WikiPoiCategories && typeof window.WikiPoiCategories.getCategories === 'function'
  const categoryList = useMemo(
    () => (categoriesAvailable ? window.WikiPoiCategories.getCategories(taal) : []),
    [categoriesAvailable, taal]
  )
  const coreCategories = categoryList.filter((c) => !c.group)
  const extraCategories = categoryList.filter((c) => c.group === 'nieuw')
  const maxExtraCategories = categoriesAvailable
    ? window.WikiPoiCategories.validateCategorySelection(selectedCategoryKeys).maxExtraCategories
    : 2
  const extraSelectedCount = extraCategories.filter((c) => selectedCategoryKeys.includes(c.key)).length

  // Categorienaam per key, voor popups, legenda en lijsten.
  const categoryLabelByKey = useMemo(() => {
    const labels = {}
    categoryList.forEach((c) => {
      labels[c.key] = c.label
    })
    labels[EIGEN_CATEGORY_KEY] = t('alg.eigenPoi')
    return labels
  }, [categoryList])

  const searchDone = wikidataResults !== null
  // Zonder eigen POI's wordt altijd in Wikidata gezocht.
  const bronEffectief = effectieveBron(bron, !!eigenImport)
  const alleenEigen = bronEffectief === 'eigen'

  // Alle POI's: na het zoeken de eigen POI's (CSV) plus de gevonden POI's
  // (Wikidata + eventueel OSM, al gefilterd bij het zoeken). Een gevonden POI
  // met dezelfde naam binnen EIGEN_DUBBEL_METERS van een eigen POI vervalt.
  // Koppeling lokale audiobestanden → eigen POI's (op pluscode).
  const audioKoppeling = useMemo(() => {
    const perPoi = {}
    if (!eigenAudio) return { perPoi, gekoppeld: 0, nietGekoppeld: [] }
    const pois = eigenImport ? eigenImport.pois : []
    const gebruikt = new Set()
    pois.forEach((p) => {
      const bestand = eigenAudio.bestanden.find((b) => p.koppelSleutels.includes(b.sleutel))
      if (bestand) {
        perPoi[p.id] = { url: bestand.url, naam: bestand.naam }
        gebruikt.add(bestand.sleutel)
      }
    })
    const nietGekoppeld = eigenAudio.bestanden.filter((b) => !gebruikt.has(b.sleutel)).map((b) => b.naam)
    return { perPoi, gekoppeld: Object.keys(perPoi).length, nietGekoppeld }
  }, [eigenAudio, eigenImport])

  const { allPois, eigenVervangen } = useMemo(() => {
    const gevonden = zoektWiki(bronEffectief) ? [...(wikidataResults || []), ...(osmResults || [])] : []
    const eigen =
      searchDone && eigenImport && gebruiktEigen(bronEffectief)
        ? eigenImport.pois.map((p) => ({
            ...p,
            audioLokaal: audioKoppeling.perPoi[p.id] || null,
            audioKopie: isLink(p.mp3) ? audioKopie.perLink[p.mp3.trim()] || null : null,
          }))
        : []
    const rb = window.WikiPoiRouteBuffer
    if (eigen.length === 0 || !rb || typeof rb.haversineDistance !== 'function') {
      return { allPois: [...eigen, ...gevonden], eigenVervangen: 0 }
    }
    const over = gevonden.filter(
      (p) =>
        !eigen.some(
          (e) =>
            vergelijkNaam(e.label) === vergelijkNaam(p.label) &&
            rb.haversineDistance(e, p) <= EIGEN_DUBBEL_METERS
        )
    )
    return { allPois: [...eigen, ...over], eigenVervangen: gevonden.length - over.length }
  }, [wikidataResults, osmResults, eigenImport, searchDone, audioKoppeling, audioKopie, bronEffectief])

  // Blob-URL's van audiobestanden (browser) vrijgeven bij vervangen of afsluiten.
  useEffect(() => {
    if (!eigenAudio) return undefined
    return () => {
      eigenAudio.bestanden.forEach((b) => {
        if (b.url.startsWith('blob:')) URL.revokeObjectURL(b.url)
      })
    }
  }, [eigenAudio])

  // Offline audio (0.14.0): bij het starten op het toestel de bewaarde eigen
  // POI's, gekoppelde bestanden en kopieën terugzetten, en links zonder
  // kopie (bijv. een download die werd onderbroken) alsnog downloaden.
  useEffect(() => {
    if (!isNative) return undefined
    let actief = true
    ;(async () => {
      try {
        const eigen = await AudioOpslag.laadEigen()
        if (!actief || !eigen) return
        const index = await AudioOpslag.leesIndex()
        const bestanden = await AudioOpslag.laadLokaal(index)
        const perLink = await AudioOpslag.laadKopieen(index)
        if (!actief) return
        setEigenImport((huidig) => huidig || eigen)
        if (bestanden.length > 0) setEigenAudio((huidig) => huidig || { bestanden, geenAudio: 0 })
        setAudioKopie({ perLink, bezig: null, resultaat: null })
        setAudioTotaal(AudioOpslag.totaal(index))
        downloadLinks(eigen, { stil: true })
      } catch (err) {
        console.warn('Bewaarde eigen POI\'s laden mislukt:', err)
      }
    })()
    return () => {
      actief = false
    }
    // Alleen bij het starten (isNative verandert niet).
  }, [isNative])

  // Bewaarde ElevenLabs-stemmen (0.33.0-beta, E4a) bij het starten laden.
  useEffect(() => {
    if (!isNative) return
    laadStemmen().catch((err) => console.warn('Bewaarde stemmen laden mislukt:', err))
  }, [isNative])

  // Per POI de afstand tot de route en het dichtstbijzijnde routepunt (= waar
  // EuroPoi straks aankondigt). Alleen herberekend bij een nieuwe route of
  // nieuwe zoekresultaten — niet bij het verschuiven van de slider.
  const routeMeasuredPois = useMemo(() => {
    const routePoints = routeInfo ? routeInfo.points : null
    const canMeasure =
      !!routePoints &&
      routePoints.length > 0 &&
      !!window.WikiPoiRouteBuffer &&
      typeof window.WikiPoiRouteBuffer.closestPointOnRoute === 'function'
    return allPois.map((c) => {
      const categoryLabel = categoryLabelByKey[c.categoryKey] || t('alg.onbekendeCategorie')
      if (!canMeasure) {
        return { ...c, categoryLabel, distanceToRoute: null, snapPoint: null }
      }
      const r = window.WikiPoiRouteBuffer.closestPointOnRoute(c, routePoints)
      return { ...c, categoryLabel, distanceToRoute: r.distance, snapPoint: r.point }
    })
  }, [allPois, routeInfo, categoryLabelByKey])
  const eigenCount = routeMeasuredPois.filter((p) => p.eigen).length
  // Eigen POI's verder dan de grens (instelling, standaard 2 km; bij 'altijd melden'): wel
  // zichtbaar, doen niet mee. Bij 'alleen binnen de corridor' toont stap 5 dat
  // per POI.
  const eigenTeVer =
    eigenMelden === 'altijd'
      ? routeMeasuredPois.filter(
          (p) => p.eigen && Number.isFinite(p.distanceToRoute) && p.distanceToRoute > eigenMaxM
        ).length
      : 0

  // Goedkope stap die wél bij elke sliderbeweging draait: binnen/buiten de
  // corridor markeren.
  // Artikel via de ligging gevonden (stap 6, 0.17.0): naam, artikel en
  // taal van dat artikel; de oorspronkelijke naam blijft bewaard
  // (naamWikidata, net als bij de naam uit de artikeltitel, 0.17.1).
  const mapPois = useMemo(
    () =>
      routeMeasuredPois.map((p) => {
        const lig = summariesById[p.id] && summariesById[p.id].viaLigging
        return {
          ...p,
          ...(lig
            ? {
                label: lig.naam,
                labelLanguage: lig.taal,
                wikipediaUrl: lig.url,
                articleLanguage: lig.taal,
                naamWikidata: p.label,
              }
            : null),
          // Eigen POI's doen mee tot de grens (eigenMaxM), ook buiten de corridor,
          // of (keuze 'corridor') alleen binnen de corridor.
          inCorridor:
            p.distanceToRoute === null
              ? true
              : p.distanceToRoute <= grensMeters(p.eigen, eigenMelden, corridorMeters, eigenMaxM),
          // Zelf aangevinkt bij stap 5 (0.19.4): doet altijd mee.
          zelfGekozen: Boolean(gekozen[p.id]),
          // Eigen POI buiten de corridor: alleen bij de POI zelf (0.19.5).
          alleenBijPoi: alleenBijPoi({ ...p, zelfGekozen: Boolean(gekozen[p.id]) }, corridorMeters),
        }
      }),
    [routeMeasuredPois, corridorMeters, eigenMelden, eigenMaxM, summariesById, gekozen]
  )
  const mapPoisSorted = useMemo(
    () => [...mapPois].sort((a, b) => (a.distanceToRoute ?? 0) - (b.distanceToRoute ?? 0)),
    [mapPois]
  )
  // POI's binnen de corridor, plus de zelf gekozen POI's (0.19.4): voor
  // samenvattingen (stap 6) en export (stap 7).
  const corridorPois = mapPoisSorted.filter((p) => p.inCorridor || p.zelfGekozen)
  // POI's binnen de corridor die ook gemeld worden (Onderweg) en meegaan in
  // de export: zonder tekst alleen als dat bij stap 6 is aangezet. Zelf
  // gekozen POI's altijd (0.19.4, S3a).
  const meldtMee = (p) => p.zelfGekozen || ookZonderTekst || heeftTekst(p, summariesById)
  const meldPois = corridorPois.filter((p) => meldtMee(p) || (ritIds && ritIds.has(p.id)))
  const zonderTekstCount = corridorPois.length - meldPois.length
  // Export (stap 7, 0.25.1, X1a/X2a): de knop telt de POI's die echt in de
  // CSV komen (dezelfde keuze als exportCsv), niet alle POI's in de corridor.
  const exportCount = corridorPois.filter(meldtMee).length
  const exportZonderTekst = corridorPois.length - exportCount
  // Gemaakte ElevenLabs-stemmen die met de CSV mee kunnen (X6a; alleen in de app).
  const exportStemmen = isNative
    ? stemmenVoorExport(corridorPois.filter(meldtMee), summariesById, leesEleven(), (k) =>
        stemmenStand.sleutels.has(k)
      )
    : []
  // Doet vanzelf mee (zonder vinkje): binnen de corridor en met tekst (of
  // 'ook zonder tekst'). De rest staat in het kader "Niet opgenomen".
  const meldtVanzelf = (p) => p.inCorridor && (ookZonderTekst || heeftTekst(p, summariesById))
  const nietOpgenomen = mapPoisSorted.filter((p) => !meldtVanzelf(p))
  const gekozenCount = nietOpgenomen.filter((p) => p.zelfGekozen).length
  const allesGekozen = nietOpgenomen.length > 0 && gekozenCount === nietOpgenomen.length
  // Waarschuwing alleen bij overlappende cirkels van zelf gekozen POI's
  // (0.25.4, S2a), gemeten met de straal van de standaard-vervoerwijze.
  const overlapCount = overlappendeGekozen(
    mapPoisSorted,
    (VERVOER[instellingen.vervoer] || VERVOER[STANDAARD_VERVOER]).straal
  )
  // Kaart: POI's die niet meedoen vervaagd (buiten de corridor of zonder
  // tekst); zelf gekozen POI's in volle kleur.
  const kaartPois = useMemo(
    () =>
      mapPois.map((p) => {
        const doetMee = p.zelfGekozen || (p.inCorridor && (ookZonderTekst || heeftTekst(p, summariesById)))
        return doetMee === p.inCorridor ? p : { ...p, inCorridor: doetMee }
      }),
    [mapPois, ookZonderTekst, summariesById]
  )
  // "Alles aanvinken" bij Niet opgenomen (0.25.4, S1a): alles aan, of alles
  // weer uit als alles al aan stond.
  function wisselAlleGekozen(ids, aan) {
    setGekozen((oud) => {
      const nieuw = { ...oud }
      ids.forEach((id) => {
        if (aan) nieuw[id] = true
        else delete nieuw[id]
      })
      return nieuw
    })
  }
  function wisselGekozen(id) {
    setGekozen((oud) => {
      const nieuw = { ...oud }
      if (nieuw[id]) delete nieuw[id]
      else nieuw[id] = true
      return nieuw
    })
  }
  // Waarom een POI niet vanzelf meedoet (kader "Niet opgenomen").
  function redenNietOpgenomen(p) {
    if (!p.inCorridor) {
      if (!p.eigen || eigenMelden === 'corridor') return t('stap5.reden.buiten')
      return t('stap5.reden.verder', { km: kmTekst(eigenMaxM) })
    }
    return t('stap5.reden.geenTekst')
  }
  // Eigen POI's hebben hun eigen beschrijving en gaan niet naar Wikipedia.
  const summaryMissingPois = corridorPois.filter((p) => !p.eigen && !(p.id in summariesById))
  // Ophalen tijdelijk mislukt (geen verbinding, te druk, te traag): met
  // "Opnieuw proberen" nog eens op te halen (0.25.0, F2a).
  const summaryOpnieuwPois = corridorPois.filter((p) => {
    const e = summariesById[p.id]
    return Boolean(e && !e.summary && e.summaryError && foutUitleg(e.summaryError, 'Wikipedia').tijdelijk)
  })
  // Vertaling eerder mislukt (stand-by, geen verbinding, tegoed): bij
  // "Opnieuw proberen" en "Route starten" opnieuw aan DeepL (0.34.1-beta, S2a).
  const vertaalOpnieuwIds = actieveDeeplSleutel() ? nogTeVertalen(summariesById, corridorPois.map((p) => p.id)) : []
  const eigenInCorridorCount = corridorPois.filter((p) => p.eigen).length
  const summaryFoundCount = corridorPois.filter(
    (p) => summariesById[p.id] && summariesById[p.id].summary && !summariesById[p.id].summary.viaWikidata
  ).length
  const wikidataZinCount = corridorPois.filter(
    (p) => summariesById[p.id] && summariesById[p.id].summary && summariesById[p.id].summary.viaWikidata
  ).length
  const viaLiggingPois = corridorPois.filter(
    (p) => summariesById[p.id] && summariesById[p.id].summary && summariesById[p.id].viaLigging
  )
  const viaLiggingCount = viaLiggingPois.length
  // Aantal per taal, in de volgorde van de taallijst (keuze C, 0.17.3).
  const viaLiggingPerTaal = (() => {
    const tel = {}
    viaLiggingPois.forEach((p) => {
      const t = summariesById[p.id].viaLigging.taal
      tel[t] = (tel[t] || 0) + 1
    })
    const volgorde = taalInfo ? taalInfo.talen : []
    return Object.keys(tel)
      .sort((a, b) => {
        const ia = volgorde.indexOf(a)
        const ib = volgorde.indexOf(b)
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
      })
      .map((taal) => ({ taal, aantal: tel[taal] }))
  })()
  // Landtalen van de gevonden POI's (0.24.5, L6a): "Nederlands (34 POI's), Duits (12 POI's)".
  const landTalenTelling =
    taalInfo && window.WikiPoiLandPerPoi ? window.WikiPoiLandPerPoi.telLandTalen(routeMeasuredPois) : []
  const landTalenLijst = landTalenTelling
    .map((x) => t('stap4.landPois', { taal: taalNaam(x.taal), aantal: x.aantal }))
    .join(', ')
  // De categorie (= routenaam) koppelt de POI's in EuroPoi aan de route;
  // die heet daar standaard naar het GPX-bestand. Waarschuwen bij verschil.
  const fileRouteName = routeInfo ? routeNameFromFileName(routeInfo.fileName) : ''
  const routeNameDiffers = fileRouteName !== '' && routeName.trim() !== fileRouteName

  function resetResults() {
    setWikidataResults(null)
    setTaalInfo(null)
    setOsmResults(null)
    setMergedCount(0)
    setSearchProgress('')
    setSearchError('')
    setSearchOpnieuw(false)
    setOsmWarning('')
    setStukkenInfo(null)
    setSummariesById({})
    setDeeplUitkomst(null)
    setSummaryError('')
    setExportMessage('')
    setExportError('')
    setGekozen({})
  }

  function toggleCategory(key) {
    if (searchLoading) return
    const isSelected = selectedCategoryKeys.includes(key)
    if (!isSelected) {
      const cat = categoryList.find((c) => c.key === key)
      if (cat && cat.group === 'nieuw' && extraSelectedCount >= maxExtraCategories) return
    }
    setSelectedCategoryKeys(
      isSelected ? selectedCategoryKeys.filter((k) => k !== key) : [...selectedCategoryKeys, key]
    )
    resetResults()
  }

  function toggleOsm() {
    if (searchLoading) return
    setUseOsm((v) => !v)
    resetResults()
  }

  // Andere zoekbron: eerdere resultaten gelden niet meer.
  function kiesBron(nieuw) {
    if (searchLoading || nieuw === bron) return
    setBron(nieuw)
    bewaarBron(nieuw)
    resetResults()
  }

  // Wanneer eigen POI's meedoen: alleen een filter, geen nieuwe zoekactie.
  function kiesEigenMelden(nieuw) {
    if (searchLoading) return
    setEigenMelden(nieuw)
    bewaarEigenMelden(nieuw)
    setExportMessage('')
  }

  function handleGpxFileChange(event) {
    const file = event.target.files && event.target.files[0]
    // Zelfde bestand opnieuw kiezen moet ook weer een change-event geven.
    event.target.value = ''
    if (!file) return
    setRouteError('')
    setRouteInfo(null)
    resetResults()
    blokGeheugen.current = new Map()

    if (
      !window.WikiPoiRouteBuffer ||
      typeof window.WikiPoiRouteBuffer.parseGpxLineString !== 'function'
    ) {
      setRouteError(t('alg.nietGeladen', { bestand: 'route-buffer.js' }))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = window.WikiPoiRouteBuffer.parseGpxLineString(String(reader.result))
        if (!parsed.points || parsed.points.length === 0) {
          setRouteError(t('stap1.geenPunten'))
          return
        }
        setRouteInfo({
          fileName: file.name,
          points: parsed.points,
          pointCount: parsed.points.length,
          name: parsed.name,
          bbox: window.WikiPoiRouteBuffer.getBoundingBox(parsed.points, CORRIDOR_MAX_METERS),
        })
        setRouteName(routeNameFromFileName(file.name))
      } catch (err) {
        setRouteError(errorText(err))
      }
    }
    reader.onerror = () => {
      setRouteError(t('alg.bestandNietLezen'))
    }
    reader.readAsText(file)
  }

  // Eigen POI's uit een CSV in EuroPoi-formaat (europoi-csv.js). Mislukt het
  // inlezen, dan blijft een eerdere import staan.
  function handleEigenCsvChange(event) {
    const file = event.target.files && event.target.files[0]
    event.target.value = ''
    if (!file) return
    setEigenFout('')
    if (!window.EuroPoiCsv || typeof window.EuroPoiCsv.fromEuroPoiCsv !== 'function') {
      setEigenFout(t('alg.nietGeladen', { bestand: 'europoi-csv.js' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const r = window.EuroPoiCsv.fromEuroPoiCsv(String(reader.result))
        if (r.error) {
          setEigenFout(`${file.name}: ${r.error}`)
          return
        }
        if (r.pois.length === 0) {
          const reden =
            r.skipped.length > 0
              ? t('stap2.csv.bijvRegel', { regel: r.skipped[0].line, reden: r.skipped[0].reason })
              : ''
          setEigenFout(t('stap2.csv.geenBruikbaar', { bestand: file.name, reden }))
          return
        }
        // mp3-kolom: internetlink, zoals in EuroPoi. Iets anders (bijv. een
        // bestandsnaam) wordt niet afgespeeld, maar wel ongewijzigd
        // geëxporteerd; lokale audio gaat via "Audiobestanden koppelen".
        const metLink = r.pois.filter((p) => isLink(p.mp3)).length
        const geenLink = r.pois.filter((p) => p.mp3 && !isLink(p.mp3)).length
        const nieuw = {
          fileName: file.name,
          pois: r.pois.map((p) => ({
            id: `eigen-${p.line}`,
            label: p.name,
            lat: p.lat,
            lng: p.lng,
            description: p.desc,
            mp3: p.mp3,
            // Taal van de beschrijving (0.35.0-beta, X7a): gaat ongewijzigd mee in de export.
            lang: p.lang || '',
            // Taal van de naam (0.36.0-beta, NW3a): de naam klinkt onderweg met die
            // stem (labelTaal) en gaat ongewijzigd mee in de export.
            namelang: p.namelang || '',
            ...(p.namelang ? { labelLanguage: p.namelang } : {}),
            // Triggerstraal uit de CSV (0.19.1): > 0 gaat voor die van de
            // vervoerwijze; 0 = die van de vervoerwijze.
            radius: p.radius > 0 ? p.radius : 0,
            // Pluscode uit de CSV (0.19.2): bepaalt de positie en gaat
            // ongewijzigd mee in de export.
            pluscode: p.pluscode || '',
            // Lokale audio: bestandsnaam = pluscode uit de CSV of berekend.
            koppelSleutels: koppelSleutels(p.pluscode, pluscode(p.lat, p.lng)),
            categoryKey: EIGEN_CATEGORY_KEY,
            eigen: true,
          })),
          // Melding na het inlezen (0.23.0): de gegevens worden bewaard en
          // de tekst pas bij het tonen gemaakt, in de taal van de bediening.
          meldingData: {
            bestand: file.name,
            aantal: r.pois.length,
            metLink,
            geenLink,
            samengevoegd: (r.merged || []).map((m) => ({ regel: m.line, met: m.metLine })),
            // PC3 (0.19.2): pluscode en lat/lng verschillen; de pluscode is gebruikt.
            afwijkend: (r.warnings || []).map((w) => ({ regel: w.line, naam: w.name, meters: w.meters })),
          },
          overgeslagen: r.skipped,
        }
        setEigenImport(nieuw)
        setExportMessage('')
        // Een nieuwe import vervangt alle bewaarde audio (keuze 4A, 0.14.0).
        setEigenAudio(null)
        if (isNative) {
          vervangBewaard(nieuw)
        }
      } catch (err) {
        setEigenFout(errorText(err))
      }
    }
    reader.onerror = () => {
      setEigenFout(t('alg.bestandNietLezen'))
    }
    reader.readAsText(file)
  }

  function verwijderEigenPois() {
    // Werd alleen in de eigen POI's gezocht, dan is er zonder CSV niets meer
    // over: opnieuw zoeken (nu in Wikidata).
    if (alleenEigen) resetResults()
    setEigenImport(null)
    setEigenFout('')
    setEigenAudio(null)
    setExportMessage('')
    downloadRonde.current += 1
    setAudioKopie({ perLink: {}, bezig: null, resultaat: null })
    if (isNative) {
      AudioOpslag.wisAlles()
        .then(verversTotaal)
        .catch((err) => console.warn('Wissen bewaarde audio mislukt:', err))
    }
  }

  // ---- Offline audio (0.14.0, alleen op het toestel) ----

  async function verversTotaal() {
    try {
      setAudioTotaal(AudioOpslag.totaal(await AudioOpslag.leesIndex()))
    } catch {
      setAudioTotaal({ aantal: 0, bytes: 0 })
    }
  }

  // Nieuwe import: oude eigen POI's en audio wissen, de nieuwe bewaren en
  // de mp3-links downloaden.
  async function vervangBewaard(nieuw) {
    downloadRonde.current += 1
    setAudioKopie({ perLink: {}, bezig: null, resultaat: null })
    try {
      await AudioOpslag.wisAlles()
      await AudioOpslag.bewaarEigen(nieuw)
    } catch (err) {
      console.warn('Eigen POI\'s bewaren mislukt:', err)
    }
    await verversTotaal()
    downloadLinks(nieuw)
  }

  // Alle mp3-links van de eigen POI's downloaden die nog geen kopie hebben.
  // stil: geen melding als er niets te doen is of geen internet is (bij het
  // starten van de app).
  async function downloadLinks(eigen, { stil = false } = {}) {
    const links = eigen.pois.filter((p) => isLink(p.mp3)).map((p) => p.mp3.trim())
    if (links.length === 0) return
    const ronde = downloadRonde.current + 1
    downloadRonde.current = ronde
    const afgebroken = () => downloadRonde.current !== ronde
    const index = await AudioOpslag.leesIndex()
    const totaalLinks = new Set(links).size
    const ontbrekend = [...new Set(links)].filter((l) => !index.kopie[l])
    if (ontbrekend.length === 0) {
      if (!stil) {
        setAudioKopie((k) => ({
          ...k,
          resultaat: { gelukt: totaalLinks, totaal: totaalLinks, fouten: [], melding: '' },
        }))
      }
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (!stil) {
        setAudioKopie((k) => ({
          ...k,
          resultaat: {
            gelukt: totaalLinks - ontbrekend.length,
            totaal: totaalLinks,
            fouten: [],
            // Tekst bij het tonen (stap2.kopie.offline).
            melding: 'offline',
          },
        }))
      }
      return
    }
    setAudioKopie((k) => ({ ...k, bezig: { klaar: 0, totaal: ontbrekend.length }, resultaat: null }))
    const { fouten } = await AudioOpslag.downloadKopieen(ontbrekend, {
      afgebroken,
      voortgang: (stand) => {
        if (!afgebroken()) setAudioKopie((k) => ({ ...k, bezig: stand }))
      },
    })
    if (afgebroken()) return
    const nu = await AudioOpslag.leesIndex()
    const perLink = await AudioOpslag.laadKopieen(nu)
    if (afgebroken()) return
    setAudioKopie({
      perLink,
      bezig: null,
      resultaat: { gelukt: totaalLinks - fouten.length, totaal: totaalLinks, fouten, melding: '' },
    })
    setAudioTotaal(AudioOpslag.totaal(nu))
  }

  // Lokale audiobestanden (mp3/wav) bij de eigen POI's: bestandsnaam =
  // pluscode (zoals de bulk-import van EuroPoi). Een nieuwe keuze vervangt
  // de vorige. Op het toestel bewaard in de app (0.14.0); in de browser
  // alleen voor deze sessie.
  async function handleAudioChange(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length === 0) return
    const bestanden = []
    let geenAudio = 0
    files.forEach((f) => {
      if (!isAudioBestand(f.name)) {
        geenAudio += 1
        return
      }
      const sleutel = normPluscode(zonderExtensie(f.name))
      if (!sleutel || bestanden.some((b) => b.sleutel === sleutel)) return
      bestanden.push({ sleutel, bestand: f, naam: f.name })
    })
    if (!isNative) {
      setEigenAudio({
        bestanden: bestanden.map((b) => ({ sleutel: b.sleutel, url: URL.createObjectURL(b.bestand), naam: b.naam })),
        geenAudio,
      })
      return
    }
    setAudioOpslaan(true)
    try {
      const bewaard = await AudioOpslag.bewaarLokaal(bestanden)
      setEigenAudio({ bestanden: bewaard, geenAudio, nietBewaard: bestanden.length - bewaard.length })
    } catch (err) {
      setEigenFout(t('stap2.audio.bewarenMislukt', { fout: errorText(err) }))
    } finally {
      setAudioOpslaan(false)
      verversTotaal()
    }
  }

  function verwijderAudio() {
    setEigenAudio(null)
    if (isNative) {
      AudioOpslag.wisLokaal()
        .then(verversTotaal)
        .catch((err) => console.warn('Ontkoppelen mislukt:', err))
    }
  }

  async function runSearch() {
    if (!routeInfo) return
    resetResults()
    // Alleen eigen POI's: niets op te halen, geen internet nodig. De eigen
    // POI's verschijnen zodra searchDone waar is (allPois).
    if (alleenEigen) {
      setMergedCount(0)
      setOsmResults([])
      setWikidataResults([])
      return
    }
    setSearchLoading(true)
    try {
      if (
        !window.WikiPoiWikidataSearch ||
        typeof window.WikiPoiWikidataSearch.searchWikidataBox !== 'function'
      ) {
        setSearchError(t('alg.nietGeladen', { bestand: 'wikidata-search.js' }))
        return
      }
      if (!categoriesAvailable) {
        setSearchError(t('alg.nietGeladen', { bestand: 'poi-categories.js' }))
        return
      }
      if (
        useOsm &&
        (!window.WikiPoiOsmFallback || typeof window.WikiPoiOsmFallback.searchOverpass !== 'function')
      ) {
        setSearchError(t('alg.nietGeladen', { bestand: 'osm-fallback.js' }))
        return
      }

      // Eén gecombineerd verzoek voor alle aangevinkte categorieën met QID's;
      // per item bepaalt matchedTypes daarna de categorie (categoryKey →
      // kleur en icoon). Daarna één verzoek per hasProperty-categorie
      // ("Gebouwd erfgoed"), zie dedupeFirstWins().
      const selected = categoryList.filter((c) => selectedCategoryKeys.includes(c.key))
      if (selected.length === 0) {
        setSearchError(t('stap4.kiesCategorie'))
        return
      }

      // Taal van de teksten (0.24.0, T4a): voorleestaal 1 en 2, dan de taal
      // van het land. Sinds 0.24.5 (T3a, L1c) per POI: eerst de landtaal op
      // meetpunten langs de route (± elke 20 km, land-per-poi.js), na het
      // zoeken per POI het land uit Wikidata (P17). De zoekvraag krijgt alle
      // landtalen langs de route; per POI wordt daarna gekozen. Lukt het
      // niet, dan zoeken we zonder; dat staat dan bij stap 4.
      const LP = window.WikiPoiLandPerPoi
      let meet = []
      if (routeInfo.points && routeInfo.points.length > 0) {
        setSearchProgress(t('stap4.landTaal'))
        meet = await LP.talenVanMeetpunten(LP.meetpunten(routeInfo.points), (p) =>
          window.WikiPoiWikidataSearch.fetchLandTaal(p).catch((err) => {
            noteerNetwerkFout('taal van het land', err, 'Wikidata')
            throw err
          })
        )
      }
      const landTalen = LP.talenLangsRoute(meet)
      const landTaal = landTalen[0] || null
      const landFout = meet.length > 0 && landTalen.length === 0
      const talen = routeVolgorde(voorlees, landTalen)

      const qidCategories = selected.filter((c) => c.qids.length > 0)
      const wikidataJobs = []
      if (qidCategories.length > 0) {
        wikidataJobs.push({
          label: qidCategories.length === 1 ? qidCategories[0].label : t('stap4.alleCategorieen'),
          query: {
            // Artikel en naam in de taalvolgorde (voorleestaal, 0.24.0).
            languages: talen,
            // Naam bij voorkeur in de taal van het land (0.24.3, N4a), en
            // per landtaal langs de route een eigen naamveld (0.24.5, T3a).
            landLanguage: landTaal,
            landLanguages: landTalen,
            instanceOf: qidCategories.flatMap((c) => c.qids),
            limit: WIKIDATA_LIMIT_PER_CATEGORY * qidCategories.length,
            optimizerHint: qidCategories.length > 1,
          },
          categoryKeyFor: (item) => categoryKeyForMatchedTypes(item, qidCategories),
        })
      }
      selected
        .filter((c) => c.hasProperty)
        .forEach((c) => {
          wikidataJobs.push({
            label: c.label,
            query: { languages: talen, landLanguage: landTaal, landLanguages: landTalen, hasProperty: c.hasProperty },
            categoryKeyFor: () => c.key,
          })
        })
      if (wikidataJobs.length === 0) {
        setSearchError(t('stap4.kiesCategorie'))
        return
      }
      const osmCategories = useOsm ? selected.filter((c) => c.osmTags && c.osmTags.length > 0) : []
      const total = wikidataJobs.length + osmCategories.length
      let done = 0

      // Zoeken in stukken (0.34.0-beta, Q1c): een route langer dan ± 25 km
      // gaat per stuk van ± 25 km; een time-out splitst het stuk (tot ± 6 km),
      // "te druk" wacht en probeert opnieuw. Een korte route blijft één vraag
      // met dezelfde rechthoek als vroeger (routeInfo.bbox).
      const RBk = window.WikiPoiRouteBlokken
      const rechthoek = (punten) => window.WikiPoiRouteBuffer.getBoundingBox(punten, CORRIDOR_MAX_METERS)
      const voortgangStuk = (bron, wat, nr) => ({ stuk, stukken }) =>
        setSearchProgress(
          stukken > 1
            ? t('stap4.voortgangStuk', { bron, wat, nr, totaal: total, stuk, stukken })
            : t('stap4.voortgang', { bron, wat, nr, totaal: total })
        )
      const nieuweStand = () => ({ mislukt: 0, stukken: 0, fout: null })
      const wdStand = nieuweStand()
      let results = []
      for (const job of wikidataJobs) {
        done += 1
        const r = await RBk.zoekInBlokken({
          points: routeInfo.points,
          geheugen: blokGeheugen.current,
          sleutel: 'wikidata|' + JSON.stringify(job.query),
          voortgang: voortgangStuk('Wikidata', job.label, done),
          zoek: (punten) =>
            window.WikiPoiWikidataSearch.searchWikidataBox(rechthoek(punten), { ...job.query, maxRetries: 0 }),
        })
        // Niets gelukt: zoals vroeger een foutmelding met "Opnieuw proberen".
        if (r.gelukt === 0 && r.laatsteFout) throw r.laatsteFout
        wdStand.stukken += r.stukken
        wdStand.mislukt += r.mislukt.length
        if (r.mislukt.length > 0) wdStand.fout = r.mislukt[r.mislukt.length - 1].fout
        results = results.concat(r.items.map((item) => ({ ...item, categoryKey: job.categoryKeyFor(item) })))
      }
      results = dedupeFirstWins(results)
      // Land per POI (0.24.5, T3a, L1c): officiële talen van het land van de
      // POI (P17); mislukt dat, dan alleen de meetpunten. Daarna per POI
      // artikel en naam kiezen in zijn eigen volgorde (kiesVoorLand).
      let p17 = {}
      if (results.length > 0) {
        try {
          p17 = await LP.haalP17Talen(results.map((item) => item.id))
        } catch (err) {
          console.warn('Land per POI (P17) mislukt, alleen meetpunten:', err)
          noteerNetwerkFout('land per POI', err, 'Wikidata')
        }
      }
      results = results.map((item) => {
        const land = LP.kiesLandTaal(item, p17[item.id], meet).taal
        return window.WikiPoiWikidataSearch.kiesVoorLand(item, volgordeVoorPoi(voorlees, land), land)
      })
      const categoryKeyById = new Map(results.map((item) => [item.id, item.categoryKey]))

      // Verschillende QID's op (vrijwel) dezelfde plek samenvoegen, bijv.
      // Broederenkerk + Waalse kerk in Zutphen — één pand, twee items.
      let merged = 0
      if (typeof window.WikiPoiWikidataSearch.dedupeByProximity === 'function') {
        const before = results.length
        results = window.WikiPoiWikidataSearch.dedupeByProximity(results, {
          thresholdMeters: WIKIDATA_MERGE_METERS,
          // Bij twee items met een artikel wint de beste taal (0.17.0).
          languages: talen,
        })
        merged = before - results.length
      }
      // Vangnet: categorie via het id herstellen als die bij samenvoegen wegviel.
      results = results.map((item) =>
        item.categoryKey ? item : { ...item, categoryKey: categoryKeyById.get(item.id) || null }
      )

      // OpenStreetMap per categorie: gelukte categorieën blijven bewaard, ook
      // als een latere categorie mislukt; de Wikidata-resultaten gaan nooit
      // verloren. Mislukt een categorie op alle servers (na alle rondes), dan
      // zijn de servers vrijwel zeker overbelast: de overige OSM-categorieën
      // worden dan overgeslagen om minutenlang wachten te voorkomen.
      let osm = []
      let osmFailure = null // { label, message } van de mislukte categorie
      const osmSkipped = []
      let osmSucceeded = 0
      const osmStand = nieuweStand()
      for (const category of osmCategories) {
        done += 1
        if (osmFailure) {
          osmSkipped.push(category.label)
          continue
        }
        setSearchProgress(
          t('stap4.voortgang', { bron: 'OpenStreetMap', wat: category.label, nr: done, totaal: total })
        )
        try {
          const tagFilterGroups = window.WikiPoiCategories.osmTagFiltersForKeys([category.key])
          // Ook OpenStreetMap in stukken (0.34.0-beta, Q4a).
          const r = await RBk.zoekInBlokken({
            points: routeInfo.points,
            geheugen: blokGeheugen.current,
            sleutel: 'osm|' + JSON.stringify(tagFilterGroups),
            voortgang: voortgangStuk('OpenStreetMap', category.label, done),
            zoek: (punten) =>
              window.WikiPoiOsmFallback.searchOverpass(rechthoek(punten), tagFilterGroups, {
                timeoutMs: OSM_TIMEOUT_MS,
                maxRetries: 0,
              }),
          })
          if (r.gelukt === 0 && r.laatsteFout) throw r.laatsteFout
          osmStand.stukken += r.stukken
          osmStand.mislukt += r.mislukt.length
          if (r.mislukt.length > 0) osmStand.fout = r.mislukt[r.mislukt.length - 1].fout
          osm = osm.concat(r.items.map((item) => ({ ...item, categoryKey: category.key })))
          osmSucceeded += 1
        } catch (err) {
          noteerNetwerkFout('OpenStreetMap ' + category.key, err, 'OpenStreetMap')
          osmFailure = {
            label: category.label,
            message: netwerkFoutReden(err, 'OpenStreetMap'),
          }
        }
      }
      if (osmFailure) {
        if (osmSucceeded === 0) {
          setOsmWarning(t('stap4.osmNiet', { bericht: osmFailure.message }))
        } else {
          setOsmWarning(
            t('stap4.osmDeels', {
              categorie: osmFailure.label,
              bericht: osmFailure.message,
              overgeslagen:
                osmSkipped.length > 0 ? t('stap4.osmOvergeslagen', { lijst: osmSkipped.join(', ') }) : '',
            })
          )
        }
      }
      osm = dedupeFirstWins(osm)
      // OSM-punten die al via Wikidata gevonden zijn, of geen bruikbare
      // tekst hebben, vallen af (osm-fallback.js).
      if (
        osm.length > 0 &&
        typeof window.WikiPoiOsmFallback.filterAndDedupeOsmCandidates === 'function'
      ) {
        osm = window.WikiPoiOsmFallback.filterAndDedupeOsmCandidates(osm, results)
      }
      // OSM-punten: landtaal van het dichtstbijzijnde meetpunt (0.24.5).
      osm = osm.map((item) => ({ ...item, landTaal: LP.kiesLandTaal(item, null, meet).taal }))

      setTaalInfo({ voorlees, talen, landTaal, landTalen, landFout })

      // Stukken (0.34.0-beta, Q2a/Q3a): aantal voor de regel in stap 4; mislukte
      // stukken met de reden, in het geheugen voor het logboek van de rit.
      const aantalStukken = RBk.verdeelRoute(routeInfo.points).length
      const meldStand = (stand, dienst) => {
        if (stand.mislukt === 0) return null
        noteerNetwerkFout(`zoeken: ${stand.mislukt} van ${stand.stukken} stukken`, stand.fout, dienst)
        return { mislukt: stand.mislukt, stukken: stand.stukken, reden: netwerkFoutReden(stand.fout, dienst) }
      }
      const wdMis = meldStand(wdStand, 'Wikidata')
      const osmMis = meldStand(osmStand, 'OpenStreetMap')
      setStukkenInfo(
        aantalStukken > 1 || wdMis || osmMis
          ? {
              aantal: aantalStukken,
              km: kmTekst(Math.round(RBk.routeLengte(routeInfo.points) / 1000) * 1000),
              wikidata: wdMis,
              osm: osmMis,
            }
          : null
      )

      setMergedCount(merged)
      setOsmResults(osm)
      setWikidataResults(results)
      setSearchProgress('')
    } catch (err) {
      noteerNetwerkFout('zoeken', err, 'Wikidata')
      setSearchError(netwerkFoutTekst(err, 'Wikidata'))
      setSearchOpnieuw(true)
      setSearchProgress('')
    } finally {
      setSearchLoading(false)
    }
  }

  // Haalt de ontbrekende samenvattingen op, alleen voor POI's binnen de
  // corridor: wie de slider verbreedt, haalt daarna alleen de nieuwe op.
  // Geeft de volledige, bijgewerkte verzameling terug, zodat de export die
  // direct kan gebruiken zonder op de state-update te wachten.
  // `nogEens` (0.25.0, F2a): POI's waarvan het ophalen eerder tijdelijk
  // mislukte; die worden opnieuw geprobeerd en overschrijven hun oude entry.
  async function fetchMissingSummaries(nogEens = []) {
    const nogEensIds = new Set(nogEens.map((p) => p.id))
    const candidates = summaryMissingPois.filter((p) => !nogEensIds.has(p.id)).concat(nogEens)
    const kandidaatIds = new Set(candidates.map((p) => p.id))
    const vertaalIds = vertaalOpnieuwIds.filter((id) => !kandidaatIds.has(id))
    if (candidates.length === 0) {
      if (vertaalIds.length === 0) return summariesById
      const nu = await vertaalMisluktOpnieuw(summariesById, vertaalIds)
      setSummariesById((prev) => ({ ...prev, ...nu }))
      return { ...summariesById, ...nu }
    }
    if (
      !window.WikiPoiWikipediaSummary ||
      typeof window.WikiPoiWikipediaSummary.fetchSummariesForCandidates !== 'function'
    ) {
      throw new Error(t('alg.nietGeladenKort', { bestand: 'wikipedia-summary.js' }))
    }
    // DeepL (0.24.6, D2a/V1a): met een geldige sleutel het artikel uit het
    // land van de POI (in zijn landtaal), dat daarna naar voorleestaal 1
    // wordt vertaald. Zulke POI's zoeken niet via de ligging.
    const deeplSleutel = actieveDeeplSleutel()
    const voorlees1 = (taalInfo ? taalInfo.voorlees : voorlees)[0]
    const uitLand = {}
    if (deeplSleutel) {
      candidates.forEach((p) => {
        const k = kiesDeeplArtikel(p, voorlees1)
        if (k) uitLand[p.id] = k
      })
    }
    const vondsten = await zoekViaLigging(candidates.filter((p) => !uitLand[p.id]))
    const urlVan = (p) => (uitLand[p.id] ? uitLand[p.id].url : vondsten[p.id] ? vondsten[p.id].url : p.wikipediaUrl)
    const enriched = await window.WikiPoiWikipediaSummary.fetchSummariesForCandidates(
      candidates.map((p) => (urlVan(p) !== p.wikipediaUrl ? { ...p, wikipediaUrl: urlVan(p) } : p)),
      { maxSentences: SUMMARY_MAX_SENTENCES }
    )
    // Taal van de samenvatting = taal van het opgehaalde artikel (nodig voor
    // de stem en om te weten of er vertaald moet worden).
    const metTaal = (summary, url) => (summary && !summary.lang && taalVanUrl(url) ? { ...summary, lang: taalVanUrl(url) } : summary)
    const added = {}
    enriched.forEach((item, index) => {
      const id = item.id || candidates[index].id
      const lig = vondsten[id]
      if (lig && item.summary) {
        added[id] = { summary: { ...item.summary, lang: lig.taal }, summaryError: '', viaLigging: lig }
      } else {
        added[id] = {
          summary: metTaal(item.summary || null, urlVan(candidates[index])),
          summaryError: item.summaryError || '',
        }
      }
    })
    // Artikel via de ligging (of uit het land) gevonden, maar ophalen
    // mislukt: dan alsnog het eigen artikel van de POI (als die er is).
    const opnieuw = candidates.filter(
      (p) => urlVan(p) !== p.wikipediaUrl && !added[p.id].summary && p.wikipediaUrl
    )
    if (opnieuw.length > 0) {
      const tweede = await window.WikiPoiWikipediaSummary.fetchSummariesForCandidates(opnieuw, {
        maxSentences: SUMMARY_MAX_SENTENCES,
      })
      tweede.forEach((item, index) => {
        added[opnieuw[index].id] = {
          summary: metTaal(item.summary || null, opnieuw[index].wikipediaUrl),
          summaryError: item.summaryError || '',
        }
      })
    }
    // Terugval voor Wikidata-items zonder samenvatting: een korte Nederlandse
    // zin uit Wikidata-eigenschappen (wikidata-zin.js, één verzoek). Mislukt
    // dit, dan blijft de Wikidata-omschrijving, zoals voorheen. Dezelfde
    // query levert de Wikidata-foto (P18), ook als er geen zin is.
    const zonderTekst = candidates.filter((p) => !(added[p.id] && added[p.id].summary))
    const fotoBestanden = {}
    if (
      zonderTekst.length > 0 &&
      window.WikiPoiWikidataZin &&
      typeof window.WikiPoiWikidataZin.haalWikidataZinnen === 'function'
    ) {
      try {
        const zinnen = await window.WikiPoiWikidataZin.haalWikidataZinnen(zonderTekst, { retryDelayMs: 1000 })
        zonderTekst.forEach((p) => {
          const r = zinnen[p.id]
          if (r && r.summary) added[p.id] = { summary: r.summary, summaryError: '' }
          if (r && r.fotoBestand) fotoBestanden[p.id] = r.fotoBestand
        })
      } catch (err) {
        console.warn('Zin uit Wikidata mislukt:', err)
        noteerNetwerkFout('zin uit Wikidata', err, 'Wikidata')
      }
    }
    // Vertalen naar voorleestaal 1 (0.24.6, D2a, D3a, D4a): uit de opslag
    // of via DeepL; mislukt dat, dan blijft de tekst zoals hij is (T4a) en
    // komt er één regel in stap 6.
    let toevoegen = added
    if (deeplSleutel) {
      const r = await vertaalSamenvattingen(added, candidates, { voorlees1, sleutel: deeplSleutel, http: deeplHttp })
      toevoegen = r.entries
      if (r.fout === 'sleutel') bewaarDeepl({ ...leesDeepl(), geldig: false, fout: 'sleutel' })
      setDeeplUitkomst((prev) => ({
        zonder: (prev ? prev.zonder : 0) + r.zonder,
        fout: r.fout || (prev ? prev.fout : null),
      }))
    }
    if (vertaalIds.length > 0) toevoegen = { ...toevoegen, ...(await vertaalMisluktOpnieuw(summariesById, vertaalIds)) }
    await voegFotosToe(candidates, toevoegen, fotoBestanden)
    // Per POI mislukt (0.25.0, F4a): één samenvattende regel voor het logboek.
    noteerFoutRegel(
      samenvattingFoutRegel(candidates.map((p) => (toevoegen[p.id] && !toevoegen[p.id].summary ? toevoegen[p.id].summaryError : null)))
    )
    setSummariesById((prev) => ({ ...prev, ...toevoegen }))
    return { ...summariesById, ...toevoegen }
  }

  // Samenvattingen waarvan de vertaling eerder mislukte opnieuw aan DeepL
  // vragen (0.34.1-beta, S2a). Geeft de bijgewerkte entries (alleen die ids);
  // werkt de DeepL-regel van stap 6 bij.
  async function vertaalMisluktOpnieuw(basisEntries, ids) {
    const deeplSleutel = actieveDeeplSleutel()
    if (!deeplSleutel || ids.length === 0) return {}
    const voorlees1 = (taalInfo ? taalInfo.voorlees : voorlees)[0]
    const r = await vertaalSamenvattingen(
      zonderVertaalFout(basisEntries, ids),
      corridorPois.filter((p) => ids.includes(p.id)),
      { voorlees1, sleutel: deeplSleutel, http: deeplHttp }
    )
    if (r.fout === 'sleutel') bewaarDeepl({ ...leesDeepl(), geldig: false, fout: 'sleutel' })
    setDeeplUitkomst((prev) => {
      const zonder = Math.max(0, (prev ? prev.zonder : 0) - ids.length + r.zonder)
      return { zonder, fout: r.fout || (zonder > 0 && prev ? prev.fout : null) }
    })
    return r.entries
  }

  // Ontbrekende samenvattingen ophalen bij "Route starten" (0.20.0, R1a):
  // dezelfde stap als bij stap 6/7. Geeft { opgehaald, zonder } terug.
  async function haalSamenvattingenVoorRit() {
    const ids = summaryMissingPois.map((p) => p.id)
    if (ids.length === 0 && vertaalOpnieuwIds.length === 0) return { opgehaald: 0, zonder: 0 }
    setSummaryError('')
    setSummaryLoading(true)
    try {
      const s = await fetchMissingSummaries()
      const opgehaald = ids.filter((id) => s[id] && s[id].summary).length
      return { opgehaald, zonder: ids.length - opgehaald }
    } finally {
      setSummaryLoading(false)
    }
  }

  // Artikel via de ligging (0.17.0): voor POI's zonder artikel in de eerste
  // taal van de taalvolgorde (voorleestaal 1, 0.24.0) een artikel op dezelfde plek
  // zoeken. Sinds 0.17.3 (B1) in alle talen die hoger staan dan het eigen
  // artikel, in volgorde; de eerste vondst wint. Geeft { id: vondst } terug;
  // mislukt het, dan {}.
  async function zoekViaLigging(candidates) {
    const L = window.WikiPoiArtikelViaLigging
    const talen = taalInfo ? taalInfo.talen : []
    const eerste = talen.length > 0 ? talen[0] : null
    if (!eerste || !L || typeof L.zoekArtikelenViaLiggingInTalen !== 'function') return {}
    const zonder = candidates.filter((p) => !p.eigen && basis(p.articleLanguage) !== eerste)
    if (zonder.length === 0) return {}
    // Id's van alle gevonden POI's (ook samengevoegde): hun artikelen
    // horen niet bij een andere POI.
    const andereIds = new Set()
    ;[...(wikidataResults || []), ...(osmResults || [])].forEach((p) => {
      if (p.id) andereIds.add(p.id)
      ;(p.mergedFrom || []).forEach((m) => m.id && andereIds.add(m.id))
    })
    // Per POI zijn eigen volgorde (0.24.5, T3a): de Wikipedia van zijn land.
    const voorleesBijZoeken = taalInfo ? taalInfo.voorlees : voorlees
    const talenVan = (p) => (p.landTaal ? volgordeVoorPoi(voorleesBijZoeken, p.landTaal) : talen)
    try {
      return await L.zoekArtikelenViaLiggingInTalen(zonder, talenVan, { andereIds })
    } catch (err) {
      console.warn('Artikel via ligging mislukt:', err)
      noteerNetwerkFout('artikel via de ligging', err, 'Wikipedia')
      return {}
    }
  }

  // Foto's bij de samenvattingen (entry.foto = { bestand, url, maker,
  // licentie }): de thumbnail van het artikel als die op Commons staat,
  // anders de Wikidata-foto (P18) van POI's zonder artikel. Daarna maker en
  // licentie via de Commons-API (commons-foto.js, één verzoek per 50
  // foto's). Mislukt dat, dan blijven de foto's zonder bronvermelding.
  async function voegFotosToe(candidates, added, fotoBestanden) {
    const CF = window.WikiPoiCommonsFoto
    if (!CF || typeof CF.haalFotoInfo !== 'function') return
    candidates.forEach((p) => {
      const entry = added[p.id] || { summary: null, summaryError: '' }
      const thumb = entry.summary && entry.summary.thumbnailUrl
      const bestand = thumb ? CF.bestandUitUploadUrl(thumb) : fotoBestanden[p.id] || null
      if (!bestand) return
      added[p.id] = {
        ...entry,
        foto: { bestand, url: thumb || CF.fotoUrl(bestand), maker: null, licentie: null },
      }
    })
    const bestanden = Object.values(added)
      .map((e) => (e.foto ? e.foto.bestand : null))
      .filter(Boolean)
    if (bestanden.length === 0) return
    try {
      const info = await CF.haalFotoInfo(bestanden, { retryDelayMs: 1000 })
      Object.keys(added).forEach((id) => {
        const foto = added[id].foto
        if (foto && info[foto.bestand]) added[id] = { ...added[id], foto: { ...foto, ...info[foto.bestand] } }
      })
    } catch (err) {
      console.warn('Maker en licentie van foto\'s (Commons) mislukt:', err)
      noteerNetwerkFout("foto's", err, 'Wikimedia Commons')
    }
  }

  async function runSummaries(opnieuw = []) {
    setSummaryError('')
    setExportMessage('')
    if (summaryMissingPois.length === 0 && opnieuw.length === 0 && vertaalOpnieuwIds.length === 0) return
    setSummaryLoading(true)
    try {
      await fetchMissingSummaries(opnieuw)
    } catch (err) {
      noteerNetwerkFout('samenvattingen', err, 'Wikipedia')
      setSummaryError(netwerkFoutTekst(err, 'Wikipedia'))
    } finally {
      setSummaryLoading(false)
    }
  }

  async function exportCsv() {
    setExportError('')
    setExportMessage('')
    try {
      if (!window.EuroPoiCsv || typeof window.EuroPoiCsv.toEuroPoiCsv !== 'function') {
        setExportError(t('alg.nietGeladen', { bestand: 'europoi-csv.js' }))
        return
      }
      const category = routeName.trim()
      if (!category) {
        setExportError(t('stap7.geenNaam'))
        return
      }
      if (corridorPois.length === 0) {
        setExportError(t('stap7.geenPois'))
        return
      }
      // Eerst de ontbrekende samenvattingen ophalen, zodat de CSV nooit per
      // ongeluk alleen de korte Wikidata-omschrijvingen bevat.
      let summaries = summariesById
      if (summaryMissingPois.length > 0 || vertaalOpnieuwIds.length > 0) {
        setSummaryError('')
        setSummaryLoading(true)
        try {
          summaries = await fetchMissingSummaries()
        } catch (err) {
          noteerNetwerkFout('samenvattingen (opslaan)', err, 'Wikipedia')
          setExportError(t('stap7.samenvattingMislukt', { fout: netwerkFoutReden(err, 'Wikipedia') }))
          return
        } finally {
          setSummaryLoading(false)
        }
      }
      // Zonder tekst alleen als dat bij stap 6 is aangezet (0.12.0).
      const exportPois = corridorPois.filter((p) => p.zelfGekozen || ookZonderTekst || heeftTekst(p, summaries))
      if (exportPois.length === 0) {
        setExportError(t('stap7.geenTekst'))
        return
      }
      // Tekst: alleen de Wikipedia-samenvatting (of de zin uit Wikidata),
      // zonder bronvermelding (die zou in EuroPoi worden voorgelezen; WikiPoi
      // toont hem bij stap 6). Zonder beide de Wikidata-omschrijving; eigen
      // POI's hun eigen beschrijving. Staat de naam er niet in, dan komt hij
      // ervóór ("Naam. Toelichting", 0.13.0), zodat ook EuroPoi hem noemt.
      // Leeg blijft leeg: EuroPoi leest dan zelf de naam.
      // X4a (0.35.0-beta): de naam niet meer vóór de tekst: EuroPoi zegt de
      // naam zelf al ("Naam. Op 80 meter. Op 2 uur.") en leest dan desc.
      // X7a: kolom lang = taal van de tekst (eigen POI's: uit hun CSV).
      const rows = exportPois.map((p) => {
        const desc = toelichtingVan(p, summaries)
        const entry = summaries[p.id] || null
        // LC1a–LC3a (0.35.1-beta): netjes gemaakte code, alleen de taal ("de"),
        // leeg als de taal niet bekend is (geen gok met de telefoontaal).
        const lang = !desc
          ? ''
          : p.eigen
            ? p.lang || ''
            : window.EuroPoiCsv.taalCode(bekendeTekstTaal(p, entry)).split('-')[0]
        return {
          lat: p.lat,
          lng: p.lng,
          name: p.label || '(zonder naam)',
          desc,
          category,
          // Eigen POI's houden hun straal uit de CSV (0.19.1).
          radius: p.eigen && p.radius > 0 ? p.radius : DEFAULT_TRIGGER_RADIUS_METERS,
          // Eigen pluscode ongewijzigd mee (0.19.2, PC4); anders berekend.
          pluscode: p.eigen ? p.pluscode || '' : '',
          mp3: p.eigen ? p.mp3 || '' : '',
          lang,
          // NW1a/NW2a (0.36.0-beta): taal van de naam, zodat EuroPoi (v1.9.17) de
          // naam met die stem zegt. Eigen POI's: ongewijzigd uit hun CSV (NW3a).
          namelang: p.eigen
            ? p.namelang || ''
            : window.EuroPoiCsv.taalCode(bekendeNaamTaal(p, lang)).split('-')[0],
        }
      })
      // Met BOM, zodat ook spreadsheetprogramma's (Excel) de tekens goed
      // tonen; EuroPoi leest het bestand met of zonder BOM.
      // X9b: zonder accenten ook zonder BOM (alleen ASCII; Google Spreadsheets
      // toonde de BOM als "ï»¿" vóór "lat"). De gewone CSV houdt de BOM.
      const csvText = csvZonderAccenten
        ? window.EuroPoiCsv.toEuroPoiCsv(rows, { zonderAccenten: true })
        : window.EuroPoiCsv.toEuroPoiCsvWithBom(rows)
      const fileName = csvFileName(category, csvZonderAccenten)
      if (isNative) {
        // X6a: gemaakte stemmen als <pluscode>.mp3 mee, voor "Bulk audio" in
        // EuroPoi (zelfde pluscode als in de CSV).
        let stemmen = []
        if (stemmenMee) {
          const rijVan = new Map(exportPois.map((p, i) => [p.id, rows[i]]))
          const lijst = stemmenVoorExport(exportPois, summaries, leesEleven(), (k) => stemStand().sleutels.has(k))
            .map((x) => ({
              sleutel: x.sleutel,
              naam: stemBestandsnaam(window.EuroPoiCsv.exportPluscode(rijVan.get(x.poi.id))),
            }))
            .filter((x) => x.naam)
          if (lijst.length > 0) stemmen = (await kopieerVoorExport(lijst)).uris
        }
        await shareCsvNative(csvText, fileName, rows.length, stemmen)
        return
      }
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setExportMessage(t('stap7.opgeslagen', { aantal: rows.length, bestand: fileName }))
    } catch (err) {
      setExportError(errorText(err))
    }
  }

  // Android-app: een download via de browser werkt in de WebView niet.
  // Daarom het bestand in de cache van de app zetten en het Android-
  // deelmenu openen; de gebruiker kiest zelf waarheen (Bestanden, Drive,
  // e-mail, WhatsApp, of een app zoals EuroPoi die CSV-bestanden aanneemt).
  async function shareCsvNative(csvText, fileName, count, stemmen = []) {
    const written = await Filesystem.writeFile({
      path: fileName,
      data: csvText,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    })
    try {
      await Share.share({
        title: fileName,
        files: [written.uri, ...stemmen],
        dialogTitle: t('stap7.delenTitel'),
      })
      let melding = t('stap7.aangeboden', { bestand: fileName, aantal: count })
      if (stemmen.length > 0) melding += ' ' + t('stap7.stemmenMee', { aantal: stemmen.length })
      setExportMessage(melding)
    } catch (err) {
      const text = err && err.message ? err.message : String(err)
      if (/cancel/i.test(text)) {
        setExportMessage(t('stap7.geannuleerd'))
        return
      }
      throw err
    }
  }

  function renderCategoryItem(cat, isExtra) {
    const checked = selectedCategoryKeys.includes(cat.key)
    const blocked = isExtra && !checked && extraSelectedCount >= maxExtraCategories
    const disabled = searchLoading || blocked || alleenEigen
    return (
      <li key={cat.key} className={disabled ? 'category-item is-disabled' : 'category-item'}>
        <label>
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={() => toggleCategory(cat.key)}
          />
          <span className="category-text">
            <span className="category-name">
              <CategoryDot categoryKey={cat.key} />
              {cat.label}
            </span>
            <span className="category-desc">{cat.description}</span>
          </span>
        </label>
      </li>
    )
  }

  const osmFoundCount = osmResults ? osmResults.length : 0

  return (
    <>
      <header className="app-header">
        <img className="app-logo" src={appIcoon} alt="" aria-hidden="true" />
        <div className="app-kopteksten">
          <div className="app-title">WikiPoi</div>
          <div className="app-subtitle">{t('kop.ondertitel')}</div>
          <div className="app-versieregel">{t('kop.versie', { versie: TOON_VERSIE }) + webAchtervoegsel}</div>
        </div>
        <div className="app-kopknoppen">
          <button
            type="button"
            className="app-info"
            onClick={() => setToonInstellingen(true)}
            aria-label={t('kop.instellingen')}
            title={t('kop.instellingen')}
          >
            <span className="app-info-icoon app-tandwiel" aria-hidden="true">
              ⚙
            </span>
            <span className="app-info-versie">{t('kop.instellingen')}</span>
          </button>
          <button
            type="button"
            className="app-info"
            onClick={() => setToonOver(true)}
            aria-label={t('kop.over')}
            title={t('kop.over')}
          >
            <span className="app-info-icoon" aria-hidden="true">
              i
            </span>
            <span className="app-info-versie">{t('kop.overKort')}</span>
          </button>
        </div>
      </header>
      {updateMelding && (
        <div className="update-melding" role="status">
          <span>
            {t('update.beschikbaar', {
              versie: updateMelding.versie,
              beta: updateMelding.prerelease ? t('update.beta') : '',
            })}
          </span>
          <a
            className="btn btn-yellow btn-small"
            href={updateMelding.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setUpdateMelding(null)}
          >
            {t('alg.bekijken')}
          </a>
          {/* 0.27.2 (I7a): uitleg over bijwerken (over de oude heen installeren). */}
          <a
            className="update-hoe"
            href={installerenUrl(bedieningsTaal())}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('update.hoe')}
          </a>
          <button type="button" className="btn btn-indigo btn-small" onClick={() => setUpdateMelding(null)}>
            {t('alg.later')}
          </button>
        </div>
      )}
      {toonInstellingen && (
        <Instellingen
          instellingen={instellingen}
          versie={APP_VERSION}
          routeTalen={talenVanPois(meldPois, summariesById)}
          update={update}
          onWijzig={wijzigInstellingen}
          onStandaard={() => pasInstellingenToe(standaardTerug())}
          onControleer={() => controleerOpUpdate(false)}
          onSluiten={() => setToonInstellingen(false)}
        />
      )}
      {toonWelkom && (
        <Welkom
          onBegrepen={() => {
            welkomBegrepen(APP_VERSION)
            setToonWelkom(false)
          }}
        />
      )}
      {toonOver && (
        <OverWikiPoi
          versie={TOON_VERSIE}
          onSluiten={() => setToonOver(false)}
          onWelkomOpnieuw={() => {
            welkomVergeten()
            setToonOver(false)
            setToonWelkom(true)
          }}
        />
      )}

      <main className="app-main">
        <Step number={1} title={t('stap1.titel')}>
          <label className={searchLoading ? 'btn btn-blue is-disabled' : 'btn btn-blue'}>
            <input
              type="file"
              accept=".gpx"
              onChange={handleGpxFileChange}
              disabled={searchLoading}
              hidden
            />
            {routeInfo ? t('stap1.ander') : t('stap1.kiezen')}
          </label>
          {routeInfo && (
            <p>
              <strong>{routeInfo.fileName}</strong>
              <br />
              <span className="muted">{t('stap1.punten', { aantal: routeInfo.pointCount })}</span>
            </p>
          )}
          {!routeInfo && !routeError && (
            <p className="muted">{t('stap1.uitleg')}</p>
          )}
          {routeError && <p className="error">{routeError}</p>}
        </Step>

        <Step number={2} title={t('stap2.titel')}>
          <fieldset className="keuze-groep keuze-groep-boven">
            <legend>{t('stap2.zoekenIn')}</legend>
            {ZOEKBRON_KEUZES.map((k) => {
              const uit = searchLoading || (k !== 'wiki' && !eigenImport)
              return (
                <label key={k} className={uit ? 'toggle-row is-disabled' : 'toggle-row'}>
                  <input
                    type="radio"
                    name="zoekbron"
                    checked={bronEffectief === k}
                    disabled={uit}
                    onChange={() => kiesBron(k)}
                  />
                  <span>
                    {t(`stap2.bron.${k}`)}
                    <br />
                    <span className="muted">{t(`stap2.bron.${k}.uitleg`)}</span>
                  </span>
                </label>
              )
            })}
            {!eigenImport && (
              <p className="muted">{t('stap2.voegCsvToe')}</p>
            )}
          </fieldset>
          {!alleenEigen && (
            <p className="muted">{t('stap2.voorlees', { talen: lijstTekst(voorlees) })}</p>
          )}
          <div className="eigen-pois">
            <label className={searchLoading ? 'btn btn-indigo btn-small is-disabled' : 'btn btn-indigo btn-small'}>
              <input
                type="file"
                accept=".csv,text/csv,text/comma-separated-values"
                onChange={handleEigenCsvChange}
                disabled={searchLoading}
                hidden
              />
              {eigenImport ? t('stap2.csvAnder') : t('stap2.csvToevoegen')}
            </label>
            {eigenImport && (
              <button
                type="button"
                className="btn btn-indigo btn-small"
                onClick={verwijderEigenPois}
                disabled={searchLoading}
              >
                {t('stap2.verwijderen')}
              </button>
            )}
            {!eigenImport && !eigenFout && (
              <p className="muted">{t('stap2.csvUitleg', { km: kmTekst(eigenMaxM) })}</p>
            )}
            {eigenImport && (
              <>
                <p className="success">
                  <CategoryDot categoryKey={EIGEN_CATEGORY_KEY} /> {eigenMelding(eigenImport)}
                </p>
                <fieldset className="keuze-groep">
                  <legend>{t('stap2.meldenTitel')}</legend>
                  <label className={searchLoading ? 'toggle-row is-disabled' : 'toggle-row'}>
                    <input
                      type="radio"
                      name="eigen-melden"
                      checked={eigenMelden === 'altijd'}
                      disabled={searchLoading}
                      onChange={() => kiesEigenMelden('altijd')}
                    />
                    <span>
                      {t('stap2.altijd')}
                      <br />
                      <span className="muted">{t('stap2.altijdUitleg', { km: kmTekst(eigenMaxM) })}</span>
                    </span>
                  </label>
                  <label className={searchLoading ? 'toggle-row is-disabled' : 'toggle-row'}>
                    <input
                      type="radio"
                      name="eigen-melden"
                      checked={eigenMelden === 'corridor'}
                      disabled={searchLoading}
                      onChange={() => kiesEigenMelden('corridor')}
                    />
                    <span>
                      {t('stap2.corridor')}
                      <br />
                      <span className="muted">{t('stap2.corridorUitleg')}</span>
                    </span>
                  </label>
                </fieldset>
                {eigenImport.overgeslagen.length > 0 && (
                  <div className="muted">
                    {t('stap2.overgeslagen', { aantal: eigenImport.overgeslagen.length })}
                    <ul className="eigen-redenen">
                      {eigenImport.overgeslagen.slice(0, EIGEN_MAX_REDENEN).map((s) => (
                        <li key={s.line}>{t('stap2.regel', { regel: s.line, reden: s.reason })}</li>
                      ))}
                      {eigenImport.overgeslagen.length > EIGEN_MAX_REDENEN && (
                        <li>{t('alg.enNogAndere', { aantal: eigenImport.overgeslagen.length - EIGEN_MAX_REDENEN })}</li>
                      )}
                    </ul>
                  </div>
                )}
              </>
            )}
            {eigenImport && (
              <div className="eigen-audio">
                <label
                  className={
                    searchLoading || audioOpslaan ? 'btn btn-indigo btn-small is-disabled' : 'btn btn-indigo btn-small'
                  }
                >
                  <input
                    type="file"
                    multiple
                    accept=".mp3,.wav,audio/mpeg,audio/wav,audio/x-wav"
                    onChange={handleAudioChange}
                    disabled={searchLoading || audioOpslaan}
                    hidden
                  />
                  {eigenAudio ? t('stap2.audio.ander') : t('stap2.audio.koppelen')}
                </label>
                {eigenAudio && (
                  <button
                    type="button"
                    className="btn btn-indigo btn-small"
                    onClick={verwijderAudio}
                    disabled={searchLoading || audioOpslaan}
                  >
                    {t('stap2.audio.ontkoppelen')}
                  </button>
                )}
                {!eigenAudio && (
                  <p className="muted">
                    {t('stap2.audio.uitleg')}
                    {isNative ? t('stap2.audio.uitlegApp') : ''}
                  </p>
                )}
                {audioOpslaan && <p className="muted">{t('stap2.audio.bewaren')}</p>}
                {eigenAudio && (
                  <>
                    <p className={audioKoppeling.gekoppeld > 0 ? 'success' : 'error'}>
                      {t('stap2.audio.gekoppeld', { aantal: audioKoppeling.gekoppeld })}
                    </p>
                    {audioKoppeling.nietGekoppeld.length > 0 && (
                      <div className="muted">
                        {t('stap2.audio.nietGekoppeld', { aantal: audioKoppeling.nietGekoppeld.length })}
                        <ul className="eigen-redenen">
                          {audioKoppeling.nietGekoppeld.slice(0, AUDIO_MAX_NAMEN).map((naam) => (
                            <li key={naam}>{naam}</li>
                          ))}
                          {audioKoppeling.nietGekoppeld.length > AUDIO_MAX_NAMEN && (
                            <li>{t('alg.enNogAndere', { aantal: audioKoppeling.nietGekoppeld.length - AUDIO_MAX_NAMEN })}</li>
                          )}
                        </ul>
                      </div>
                    )}
                    {eigenAudio.geenAudio > 0 && (
                      <p className="muted">
                        {t('stap2.audio.geenAudio', { aantal: eigenAudio.geenAudio })}
                      </p>
                    )}
                    {eigenAudio.nietBewaard > 0 && (
                      <p className="error">
                        {t('stap2.audio.nietBewaard', { aantal: eigenAudio.nietBewaard })}
                      </p>
                    )}
                  </>
                )}
                {audioKopie.bezig && (
                  <p className="muted">
                    {t('stap2.kopie.bezig', { klaar: audioKopie.bezig.klaar, totaal: audioKopie.bezig.totaal })}
                  </p>
                )}
                {audioKopie.resultaat && (
                  <>
                    <p
                      className={
                        audioKopie.resultaat.gelukt === audioKopie.resultaat.totaal ? 'success' : 'error'
                      }
                    >
                      {t('stap2.kopie.resultaat', {
                        gelukt: audioKopie.resultaat.gelukt,
                        aantal: audioKopie.resultaat.totaal,
                      })}
                      {audioKopie.resultaat.melding === 'offline'
                        ? ` ${t('stap2.kopie.offline')}`
                        : audioKopie.resultaat.melding
                          ? ` ${audioKopie.resultaat.melding}`
                          : ''}
                    </p>
                    {audioKopie.resultaat.fouten.length > 0 && (
                      <div className="muted">
                        {t('stap2.kopie.nietGelukt')}
                        <ul className="eigen-redenen">
                          {audioKopie.resultaat.fouten.slice(0, AUDIO_MAX_NAMEN).map((f) => (
                            <li key={f.link}>
                              {linkNaam(f.link)}: {f.reden}
                            </li>
                          ))}
                          {audioKopie.resultaat.fouten.length > AUDIO_MAX_NAMEN && (
                            <li>{t('alg.enNogAndere', { aantal: audioKopie.resultaat.fouten.length - AUDIO_MAX_NAMEN })}</li>
                          )}
                        </ul>
                      </div>
                    )}
                  </>
                )}
                {isNative && audioTotaal.aantal > 0 && (
                  <p className="muted">
                    {t('stap2.audio.totaal', { aantal: audioTotaal.aantal, grootte: grootteTekst(audioTotaal.bytes) })}
                  </p>
                )}
              </div>
            )}
            {eigenFout && <p className="error">{eigenFout}</p>}
          </div>
        </Step>

        <Step
          number={3}
          title={t('stap3.titel')}
          disabled={alleenEigen}
          hint={t('stap3.nietNodig')}
        >
          {!categoriesAvailable && (
            <p className="error">{t('alg.nietGeladen', { bestand: 'poi-categories.js' })}</p>
          )}
          {categoriesAvailable && (
            <>
              <ul className="category-list">{coreCategories.map((cat) => renderCategoryItem(cat, false))}</ul>
              <p className="category-group-title">
                {t('stap3.verzamel')} <span className="muted">{t('stap3.max', { max: maxExtraCategories })}</span>
              </p>
              <ul className="category-list">{extraCategories.map((cat) => renderCategoryItem(cat, true))}</ul>
              <label className={searchLoading || alleenEigen ? 'toggle-row is-disabled' : 'toggle-row'}>
                <input
                  type="checkbox"
                  checked={useOsm}
                  disabled={searchLoading || alleenEigen}
                  onChange={toggleOsm}
                />
                <span>
                  {t('stap3.osm')}
                  <br />
                  <span className="muted">{t('stap3.osmUitleg')}</span>
                </span>
              </label>
            </>
          )}
        </Step>

        <Step number={4} title={t('stap4.titel')} disabled={!routeInfo} hint={t('alg.eerstRoute')}>
          <button
            type="button"
            className="btn btn-yellow btn-wide"
            onClick={runSearch}
            disabled={searchLoading || (!alleenEigen && selectedCategoryKeys.length === 0)}
          >
            {searchLoading ? t('stap4.bezig') : searchDone ? t('stap4.opnieuw') : t('stap4.zoeken')}
          </button>
          {!alleenEigen && selectedCategoryKeys.length === 0 && (
            <p className="muted">{eigenImport ? t('stap4.kiesCategorieOf') : t('stap4.kiesCategorie')}</p>
          )}
          {searchProgress && (
            <p className="muted">
              {searchProgress}
              {progressSeconds > 0 ? ` — ${progressSeconds} s` : ''}
            </p>
          )}
          {searchLoading && <p className="muted">{t('alg.schermAan')}</p>}
          {searchDone && (
            <p>
              {tr('stap4.gevonden', { aantal: routeMeasuredPois.length })}
              {eigenCount > 0 && t('stap4.inclusiefEigen', { aantal: eigenCount })}
              {eigenVervangen > 0 && t('stap4.vervangen', { aantal: eigenVervangen })}
              {mergedCount > 0 && t('stap4.samengevoegd', { aantal: mergedCount })}
              {useOsm && !alleenEigen && t('stap4.viaOsm', { aantal: osmFoundCount })}.
            </p>
          )}
          {searchDone && taalInfo && (
            <p className="muted">
              {t('stap4.voorlees', { volgorde: volgordeTekst(taalInfo.voorlees) })}
              {landTalenTelling.length > 1
                ? landTalenTelling.every((x) => taalInfo.voorlees.includes(x.taal))
                  ? t('stap4.talenLanden', { lijst: landTalenLijst })
                  : t('stap4.voorleesLanden', { lijst: landTalenLijst })
                : taalInfo.landTaal
                ? taalInfo.voorlees.includes(taalInfo.landTaal)
                  ? t('stap4.taalLand', { taal: taalNaam(taalInfo.landTaal) })
                  : t('stap4.voorleesLand', { taal: taalNaam(taalInfo.landTaal) })
                : taalInfo.landFout
                  ? t('stap4.taalLandFout')
                  : '.'}
            </p>
          )}
          {searchDone && taalInfo && taalInfo.voorlees.join() !== voorlees.join() && (
            <p className="muted">{t('stap4.voorleesGewijzigd')}</p>
          )}
          {searchDone && eigenTeVer > 0 && (
            <p className="muted">{t('stap4.teVer', { aantal: eigenTeVer, km: kmTekst(eigenMaxM) })}</p>
          )}
          {searchDone && stukkenInfo && stukkenInfo.aantal > 1 && (
            <p className="muted">{t('stap4.stukken', { km: stukkenInfo.km, aantal: stukkenInfo.aantal })}</p>
          )}
          {stukkenInfo &&
            ['wikidata', 'osm'].map((bron) =>
              stukkenInfo[bron] ? (
                <p key={bron} className="error">
                  {t('stap4.stukkenMislukt', {
                    bron: bron === 'osm' ? 'OpenStreetMap' : 'Wikidata',
                    aantal: stukkenInfo[bron].mislukt,
                    totaal: stukkenInfo[bron].stukken,
                    reden: stukkenInfo[bron].reden,
                  })}
                </p>
              ) : null
            )}
          {stukkenInfo && (stukkenInfo.wikidata || stukkenInfo.osm) && !searchLoading && (
            <button type="button" className="btn btn-indigo btn-small" onClick={runSearch}>
              {t('stap4.stukkenOpnieuw')}
            </button>
          )}
          {osmWarning && <p className="error">{osmWarning}</p>}
          {searchError && <p className="error">{searchError}</p>}
          {searchError && searchOpnieuw && !searchLoading && (
            <button type="button" className="btn btn-indigo btn-small" onClick={runSearch}>
              {t('fout.opnieuw')}
            </button>
          )}
        </Step>

        <Step number={5} title={t('stap5.titel')} disabled={!routeInfo} hint={t('alg.eerstRoute')}>
          <button type="button" className="btn btn-indigo btn-small" onClick={() => setShowMap((v) => !v)}>
            {showMap ? t('stap5.verbergen') : t('stap5.tonen')}
          </button>
          {/* Kaart blijft in de pagina staan; alleen de hoogte wisselt, zodat
              Leaflet zijn toestand behoudt. */}
          <div className="map-frame" style={{ height: showMap ? MAP_HEIGHT : '0px' }}>
            <RouteMap
              routePoints={routeInfo ? routeInfo.points : null}
              pois={kaartPois}
              corridorMeters={corridorMeters}
            />
          </div>
          <label htmlFor="corridor-slider" className="field-label">
            {t('stap5.corridor', { meters: corridorMeters })}
          </label>
          <input
            id="corridor-slider"
            className="corridor-slider"
            type="range"
            min={CORRIDOR_MIN_METERS}
            max={CORRIDOR_MAX_METERS}
            step={CORRIDOR_STEP_METERS}
            value={corridorMeters}
            onChange={(e) => setCorridorMeters(Number(e.target.value))}
          />
          {!searchDone && <p className="muted">{t('stap5.naZoeken')}</p>}
          {searchDone && mapPois.length === 0 && (
            <p className="muted">{alleenEigen ? t('stap5.geenEigen') : t('stap5.geenPois')}</p>
          )}
          {searchDone && mapPois.length > 0 && (
            <>
              <p>
                {tr('stap5.doenMee', { mee: meldPois.length, aantal: mapPois.length })}
                {gekozenCount > 0 ? t('stap5.waarvanGekozen', { aantal: gekozenCount }) : ''}
                {nietOpgenomen.length > 0
                  ? t('stap5.nietOpgenomenAantal', { aantal: nietOpgenomen.length - gekozenCount })
                  : '.'}
              </p>
              {overlapCount >= 2 && <p className="waarschuwing">{t('stap5.overlap')}</p>}
              {meldPois.length > 0 && (
                <div className="niet-opgenomen">
                  <button
                    type="button"
                    ref={doenMeeKop}
                    className="niet-opgenomen-kop"
                    aria-expanded={toonDoenMee}
                    onClick={() => setToonDoenMee((v) => !v)}
                  >
                    <span>{t('stap5.doenMeeKop', { aantal: meldPois.length })}</span>
                    <KlapTeken open={toonDoenMee} />
                  </button>
                  {toonDoenMee && (
                    <>
                    <ul className="poi-list">
                      {meldPois.map((poi) => (
                        <li key={poi.id}>
                          <CategoryDot categoryKey={poi.categoryKey} />
                          <span>
                            {poi.label}{' '}
                            <span className="muted">
                              ({poi.categoryLabel},{' '}
                              {Number.isFinite(poi.distanceToRoute)
                                ? `${Math.round(poi.distanceToRoute)} m`
                                : t('alg.afstandOnbekend')}
                              {poi.zelfGekozen
                                ? poi.inCorridor && poi.eigen && poi.distanceToRoute > corridorMeters
                                  ? t('stap5.ookBijRouteRegel')
                                  : t('stap5.zelfGekozen')
                                : poi.alleenBijPoi
                                  ? t('stap5.alleenBijPoi')
                                  : !poi.eigen && !poi.wikipediaUrl && t('stap5.geenArtikel')}
                              )
                            </span>
                            {/* Eigen POI buiten de corridor (0.22.3, V1): ook bij de
                                route laten melden, zonder omweg via de grens. */}
                            {poi.inCorridor &&
                              poi.eigen &&
                              Number.isFinite(poi.distanceToRoute) &&
                              poi.distanceToRoute > corridorMeters && (
                                <label className="ook-bij-route">
                                  <input
                                    type="checkbox"
                                    checked={poi.zelfGekozen}
                                    onChange={() => wisselGekozen(poi.id)}
                                  />{' '}
                                  {t('stap5.ookBijRoute')}
                                </label>
                              )}
                          </span>
                        </li>
                      ))}
                    </ul>
                      <button
                        type="button"
                        className="btn btn-indigo btn-small niet-opgenomen-inklappen"
                        onClick={() => {
                          setToonDoenMee(false)
                          const kop = doenMeeKop.current
                          if (kop && kop.scrollIntoView) kop.scrollIntoView({ block: 'nearest' })
                        }}
                      >
                        {t('stap5.inklappen')}
                      </button>
                    </>
                  )}
                </div>
              )}
              {nietOpgenomen.length > 0 && (
                <div className="niet-opgenomen">
                  <button
                    type="button"
                    ref={nietOpgenomenKop}
                    className="niet-opgenomen-kop"
                    aria-expanded={toonNietOpgenomen}
                    onClick={() => setToonNietOpgenomen((v) => !v)}
                  >
                    <span>
                      {t('stap5.nietOpgenomen', {
                        aantal: nietOpgenomen.length,
                        aangevinkt: gekozenCount > 0 ? t('stap5.aangevinkt', { aantal: gekozenCount }) : '',
                      })}
                    </span>
                    <KlapTeken open={toonNietOpgenomen} />
                  </button>
                  {toonNietOpgenomen && (
                    <>
                      <label className="niet-opgenomen-regel alles-aanvinken">
                        <input
                          type="checkbox"
                          checked={allesGekozen}
                          onChange={() => wisselAlleGekozen(nietOpgenomen.map((p) => p.id), !allesGekozen)}
                        />
                        <span>{t('stap5.allesAanvinken', { aantal: nietOpgenomen.length })}</span>
                      </label>
                      <p className="muted">{t('stap5.nietOpgenomenUitleg')}</p>
                      <ul className="poi-list niet-opgenomen-lijst">
                        {nietOpgenomen.map((poi) => (
                          <li key={poi.id} className={poi.zelfGekozen ? '' : 'is-out'}>
                            <label className="niet-opgenomen-regel">
                              <input
                                type="checkbox"
                                checked={poi.zelfGekozen}
                                onChange={() => wisselGekozen(poi.id)}
                              />
                              <CategoryDot categoryKey={poi.categoryKey} faded={!poi.zelfGekozen} />
                              <span>
                                {poi.label}{' '}
                                <span className="muted">
                                  ({poi.categoryLabel},{' '}
                                  {Number.isFinite(poi.distanceToRoute)
                                    ? `${Math.round(poi.distanceToRoute)} m`
                                    : t('alg.afstandOnbekend')}
                                  , {redenNietOpgenomen(poi)})
                                </span>
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="btn btn-indigo btn-small niet-opgenomen-inklappen"
                        onClick={() => {
                          setToonNietOpgenomen(false)
                          const kop = nietOpgenomenKop.current
                          if (kop && kop.scrollIntoView) kop.scrollIntoView({ block: 'nearest' })
                        }}
                      >
                        {t('stap5.inklappen')}
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </Step>

        <Step
          number={6}
          title={t('stap6.titel')}
          disabled={!searchDone || (alleenEigen && !elevenAan)}
          hint={alleenEigen ? t('stap6.nietNodig') : t('alg.eerstZoeken')}
        >
          {/* Alleen eigen POI's (0.33.1-beta, E11a): geen samenvattingen, wel de ElevenLabs-knop. */}
          {alleenEigen ? (
            <>
              <p className="muted">{t('stap6.alleenEleven')}</p>
              <ElevenStap6
                pois={meldPois}
                samenvattingen={summariesById}
                routePunten={routeInfo ? routeInfo.points : null}
                samenvattingenKlaar
              />
            </>
          ) : (
            <>
          <p>
            {tr('stap6.gevonden', { gevonden: summaryFoundCount, aantal: corridorPois.length })}
            {wikidataZinCount > 0 ? t('stap6.zinUitWikidata', { aantal: wikidataZinCount }) : '.'}
          </p>
          {viaLiggingCount > 0 && viaLiggingPerTaal.length === 1 && (
            <p className="muted">
              {t('stap6.liggingEen', { aantal: viaLiggingCount, taal: taalNaam(viaLiggingPerTaal[0].taal) })}
            </p>
          )}
          {viaLiggingPerTaal.length > 1 && (
            <p className="muted">
              {t('stap6.liggingMeer', {
                aantal: viaLiggingCount,
                lijst: viaLiggingPerTaal
                  .map((v) => t('stap6.liggingTaal', { aantal: v.aantal, taal: taalNaam(v.taal) }))
                  .join(', '),
              })}
            </p>
          )}
          {eigenInCorridorCount > 0 && (
            <p className="muted">{t('stap6.eigen', { aantal: eigenInCorridorCount })}</p>
          )}
          <p className="muted">{t('stap6.optioneel')}</p>
          <label className="toggle-row">
            <input type="checkbox" checked={ookZonderTekst} onChange={() => setOokZonderTekst((v) => !v)} />
            <span>
              {t('stap6.zonderTekst')}
              <br />
              <span className="muted">{t('stap6.zonderTekstUitleg')}</span>
            </span>
          </label>
          {zonderTekstCount > 0 && !ookZonderTekst && (
            <p className="muted">
              {t('stap6.zonderTekstAantal', { aantal: zonderTekstCount })}
              {summaryMissingPois.length > 0 ? t('stap6.naOphalen') : '.'}
            </p>
          )}
          <button
            type="button"
            className="btn btn-green btn-wide"
            onClick={() => runSummaries()}
            disabled={summaryLoading || summaryMissingPois.length === 0}
          >
            {summaryLoading
              ? t('stap6.bezig')
              : summaryMissingPois.length > 0
                ? t('stap6.ophalen', { aantal: summaryMissingPois.length })
                : t('stap6.allesOpgehaald')}
          </button>
          {summaryLoading && <p className="muted">{t('alg.schermAan')}</p>}
          {deeplUitkomst && deeplUitkomst.zonder > 0 && (
            <p className="muted">
              {t('stap6.deeplFout', {
                reden: t(`deepl.fout.${deeplUitkomst.fout || 'onbekend'}`),
                aantal: deeplUitkomst.zonder,
              })}
            </p>
          )}
          {summaryError && <p className="error">{summaryError}</p>}
          {/* ElevenLabs (0.33.0-beta, E3a): stem vooraf maken, niet automatisch. */}
          <ElevenStap6
            pois={meldPois}
            samenvattingen={summariesById}
            routePunten={routeInfo ? routeInfo.points : null}
            samenvattingenKlaar={!summaryLoading && summaryMissingPois.length === 0}
          />
          {!summaryLoading && (summaryError || summaryOpnieuwPois.length > 0 || vertaalOpnieuwIds.length > 0) && (
            <button type="button" className="btn btn-indigo btn-small" onClick={() => runSummaries(summaryOpnieuwPois)}>
              {summaryOpnieuwPois.length + vertaalOpnieuwIds.length > 0
                ? t('fout.opnieuwAantal', { aantal: summaryOpnieuwPois.length + vertaalOpnieuwIds.length })
                : t('fout.opnieuw')}
            </button>
          )}
          {corridorPois.some((p) => p.id in summariesById) && (
            <div className="niet-opgenomen">
              <button
                type="button"
                ref={samenvattingenKop}
                className="niet-opgenomen-kop"
                aria-expanded={toonSamenvattingen}
                onClick={() => setToonSamenvattingen((v) => !v)}
              >
                <span>{t('stap6.lijst', { aantal: corridorPois.filter((p) => p.id in summariesById).length })}</span>
                <KlapTeken open={toonSamenvattingen} />
              </button>
              {toonSamenvattingen && (
                <>
                <ul className="poi-list summary-list">
                  {corridorPois
                    .filter((p) => p.id in summariesById)
                    .map((poi) => {
                      const entry = summariesById[poi.id]
                      const fotoUrl = fotoUrlVan(entry)
                      const fotoMaker = entry.foto ? [entry.foto.maker, entry.foto.licentie].filter(Boolean) : []
                      const fotoBron = fotoMaker.length > 0 ? t('stap6.foto', { bron: fotoMaker.join(', ') }) : null
                      return (
                        <li key={poi.id}>
                          {fotoUrl && <img src={fotoUrl} alt="" />}
                          <span className="category-name">
                            <CategoryDot categoryKey={poi.categoryKey} />
                            {poi.label}
                          </span>
                          {poi.naamWikidata && !entry.viaLigging && (
                            <p className="summary-text muted">{t('stap6.naamUitArtikel', { naam: poi.naamWikidata })}</p>
                          )}
                          {entry.summary && entry.summary.viaWikidata ? (
                            <p className="summary-text">
                              <span className="muted">{t('stap6.samengesteld')} </span>
                              „{entry.summary.extractShort}”
                            </p>
                          ) : entry.summary ? (
                            <>
                              {entry.viaLigging && (
                                <p className="summary-text muted">
                                  {t('stap6.viaLigging', {
                                    wikidata:
                                      poi.naamWikidata && poi.naamWikidata !== poi.label
                                        ? t('stap6.inWikidata', { naam: poi.naamWikidata })
                                        : '',
                                  })}
                                </p>
                              )}
                              <p className="summary-text">{entry.summary.extractShort}</p>
                              {entry.vertaling && (
                                <p className="summary-text muted">
                                  {t('stap6.vertaald', { taal: taalNaam(entry.vertaling.van) })}
                                </p>
                              )}
                              {entry.summary.attribution && (
                                <p className="summary-text muted">{entry.summary.attribution}</p>
                              )}
                            </>
                          ) : !poi.wikipediaUrl ? (
                            <p className="summary-text muted">
                              {t('stap6.geenArtikel')}{' '}
                              {!meldtMee(poi)
                                ? t('stap6.geenTekstNietMee')
                                : poi.description
                                ? t('stap6.omschrijving', {
                                    // Eigen POI: zonder haakjes van de markering (0.37.0-beta, MK2a).
                                    tekst: poi.eigen ? zonderMarkering(poi.description) : poi.description,
                                  })
                                : t('stap6.geenOmschrijving')}
                            </p>
                          ) : (
                            <p className="summary-text muted">
                              {t('stap6.geenSamenvatting', {
                                reden: entry.summaryError
                                  ? netwerkFoutReden(entry.summaryError, 'Wikipedia')
                                  : t('stap6.onbekendeReden'),
                              })}
                              {meldtMee(poi) ? t('stap6.wikidataOmschrijving') : t('stap6.geenTekstPuntKomma')}
                            </p>
                          )}
                          {fotoUrl && fotoBron && <p className="summary-text muted foto-bron">{fotoBron}</p>}
                        </li>
                      )
                    })}
                </ul>
                  <button
                    type="button"
                    className="btn btn-indigo btn-small niet-opgenomen-inklappen"
                    onClick={() => {
                      setToonSamenvattingen(false)
                      const kop = samenvattingenKop.current
                      if (kop && kop.scrollIntoView) kop.scrollIntoView({ block: 'nearest' })
                    }}
                  >
                    {t('stap5.inklappen')}
                  </button>
                </>
              )}
            </div>
          )}
            </>
          )}
        </Step>

        <Step number={7} title={t('stap7.titel')} disabled={!searchDone} hint={t('alg.eerstZoeken')}>
          <label htmlFor="route-name" className="field-label">
            {t('stap7.routenaam')}
          </label>
          <input
            id="route-name"
            className="text-input"
            type="text"
            value={routeName}
            onChange={(e) => setRouteName(e.target.value)}
          />
          {routeNameDiffers && (
            <div style={{ marginBottom: '14px' }}>
              <p className="muted">{t('stap7.naamWijktAf', { naam: fileRouteName })}</p>
              <button
                type="button"
                className="btn btn-indigo btn-small"
                onClick={() => setRouteName(fileRouteName)}
              >
                {t('stap7.bestandsnaam')}
              </button>
            </div>
          )}
          {summaryMissingPois.length > 0 && (
            <p className="muted">{t('stap7.eerstOphalen', { aantal: summaryMissingPois.length })}</p>
          )}
          <label className="toggle-row">
            <input type="checkbox" checked={csvZonderAccenten} onChange={() => setCsvZonderAccenten((v) => !v)} />
            <span>
              {t('stap7.zonderAccenten')}
              <br />
              <span className="muted">{t('stap7.zonderAccentenUitleg')}</span>
            </span>
          </label>
          {exportStemmen.length > 0 && (
            <label className="toggle-row">
              <input type="checkbox" checked={stemmenMee} onChange={() => setStemmenMee((v) => !v)} />
              <span>
                {t('stap7.stemmen', { aantal: exportStemmen.length })}
                <br />
                <span className="muted">{t('stap7.stemmenUitleg')}</span>
              </span>
            </label>
          )}
          <button
            type="button"
            className="btn btn-pink btn-wide"
            onClick={exportCsv}
            disabled={corridorPois.length === 0 || summaryLoading}
          >
            {summaryLoading
              ? t('stap7.ophalen')
              : isNative
                ? t('stap7.delen', { aantal: exportCount })
                : t('stap7.opslaan', { aantal: exportCount })}
          </button>
          {exportZonderTekst > 0 && <p className="muted">{t('stap7.zonderTekst', { aantal: exportZonderTekst })}</p>}
          {exportMessage && <p className="success">{exportMessage}</p>}
          {exportError && <p className="error">{exportError}</p>}
        </Step>

        <Step
          number={8}
          title={t('stap8.titel')}
          disabled={corridorPois.length === 0}
          hint={t('stap8.hint')}
        >
          <Onderweg
            pois={meldPois}
            summariesById={summariesById}
            routePunten={routeInfo ? routeInfo.points : null}
            haalSamenvattingen={haalSamenvattingenVoorRit}
            onRit={setRitIds}
            standaardVervoer={instellingen.vervoer}
            keuzeMs={instellingen.keuzeS * 1000}
            herhaalMin={instellingen.herhaalMin}
          />
        </Step>
      </main>
    </>
  )
}

export default App
