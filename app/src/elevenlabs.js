/**
 * elevenlabs.js
 *
 * Voorlezen met ElevenLabs (0.33.0-beta, L1; akkoord Peter 8 dec: E1a–E10a).
 * Los van React en van Capacitor, zodat het zonder netwerk te testen is
 * (test-elevenlabs.js): het netwerk (`http`) en de opslag worden meegegeven.
 * In de app doet elevenlabsHttp.js de verzoeken via CapacitorHttp; de mp3's
 * bewaart onderweg/elevenOpslag.js. Alleen in de app, niet in de webversie (E7a).
 *
 * - Sleutel en stem (E1a): los van de andere instellingen bewaard
 *   (ELEVEN_SLEUTEL), nooit in logboek, export of "Logboek delen". Pas na een
 *   geslaagde controle (GET /v1/user/subscription) geldig; aan/uit met `uit`.
 * - Wat (E2a): naam + toelichting (ook de DeepL-vertaling), dezelfde tekst als
 *   de CSV-export (tekstMetNaam). De aankondiging (klok/afstand) blijft de
 *   telefoonstem.
 * - Vooraf en bewaard (E3a, E4a): een mp3 per stem + model + tekst
 *   (stemSleutel); dezelfde route nog eens kost niets.
 * - Model en stem (E5a): eleven_multilingual_v2, stability 0.5,
 *   similarity_boost 0.75; standaardstem STANDAARD_STEM.
 * - Tegoed (E9a): character_count / character_limit; te weinig → alleen de
 *   eerste POI's langs de route die passen (kiesBinnenTegoed), of afzien.
 */
import { leesbareToelichting, tekstMetNaam } from './onderweg/voorleestekst.js'

export const ELEVEN_SLEUTEL = 'wikipoi.elevenlabs'
export const API = 'https://api.elevenlabs.io'
// Standaardstem (0.33.1-beta, E14b): George, een standaardstem van ElevenLabs. Stemmen uit de
// openbare bibliotheek (zoals AVIlLDn2TVmdaDycgbo3, EuroPoi) werken met het gratis abonnement niet
// via de API (proef Peter 8 dec); standaardstemmen wel.
export const STANDAARD_STEM = 'JBFqnCBsd6RMkjVDRZzb'
// Korte proefzin bij Controleren (E13b): kost ± 10 tekens.
export const PROEFZIN = 'Hallo, WikiPoi.'
export const MODEL = 'eleven_multilingual_v2'
export const STEM_INSTELLINGEN = { stability: 0.5, similarity_boost: 0.75 }

function standaardOpslag() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

/** Opgeschoonde stem-ID; leeg → de standaardstem. */
export function schoneStem(stem) {
  const s = String(stem || '').trim()
  return s || STANDAARD_STEM
}

/**
 * Bewaarde sleutel en controle: { sleutel, stem, geldig, gebruikt, limiet, fout, uit }.
 * Zonder sleutel: sleutel '' en geldig false (stem dan de standaardstem).
 */
export function leesEleven(opslag = standaardOpslag()) {
  const leeg = {
    sleutel: '',
    stem: STANDAARD_STEM,
    geldig: false,
    gebruikt: null,
    limiet: null,
    fout: null,
    detail: null,
    stemFout: null,
    uit: false,
  }
  try {
    const r = JSON.parse((opslag && opslag.getItem(ELEVEN_SLEUTEL)) || 'null')
    if (!r || typeof r !== 'object') return leeg
    const sleutel = typeof r.sleutel === 'string' ? r.sleutel.trim() : ''
    return {
      sleutel,
      stem: schoneStem(r.stem),
      geldig: !!sleutel && r.geldig === true,
      gebruikt: Number.isFinite(r.gebruikt) ? r.gebruikt : null,
      limiet: Number.isFinite(r.limiet) ? r.limiet : null,
      fout: typeof r.fout === 'string' ? r.fout : null,
      detail: typeof r.detail === 'string' ? r.detail : null,
      stemFout: typeof r.stemFout === 'string' ? r.stemFout : null,
      uit: r.uit === true,
    }
  } catch {
    return leeg
  }
}

export function bewaarEleven(waarde, opslag = standaardOpslag()) {
  try {
    if (opslag) opslag.setItem(ELEVEN_SLEUTEL, JSON.stringify(waarde))
  } catch {
    // Opslag vol of geblokkeerd.
  }
}

export function wisEleven(opslag = standaardOpslag()) {
  try {
    if (opslag) opslag.removeItem(ELEVEN_SLEUTEL)
  } catch {
    // niets
  }
}

/** Mag ElevenLabs gebruikt worden? Geldige sleutel en niet uitgeschakeld. */
export function elevenActief(e) {
  return !!(e && e.sleutel && e.geldig && !e.uit)
}

/**
 * Stand voor het logboek (E8a; Nederlands, nooit de sleutel):
 * "ElevenLabs: aan, stem AVIlLDn2TVmdaDycgbo3", "ElevenLabs: uit (sleutel bewaard)", …
 */
export function elevenStandTekst(e) {
  if (!e || !e.sleutel) return 'ElevenLabs: geen sleutel'
  if (e.uit) return 'ElevenLabs: uit (sleutel bewaard)'
  if (!e.geldig) return 'ElevenLabs: sleutel niet geldig'
  return `ElevenLabs: aan, stem ${schoneStem(e.stem)}`
}

function alsObject(data) {
  if (data && typeof data === 'object') return data
  try {
    return JSON.parse(String(data || ''))
  } catch {
    return {}
  }
}

/**
 * Soort fout bij een antwoord van ElevenLabs: 'sleutel', 'tegoed', 'abonnement'
 * (stem alleen met een betaald abonnement, E13a), 'stem', 'rechten' (sleutel mist
 * een toestemming), 'druk' (429, 5xx) of 'onbekend'.
 * ElevenLabs geeft "tegoed op" als 401 met detail.status 'quota_exceeded'.
 */
export function foutSoort(status, data) {
  const d = alsObject(data).detail
  const veld = (k) => String((d && typeof d === 'object' ? d[k] : '') || '').toLowerCase()
  const s = veld('status')
  const code = veld('code') + ' ' + veld('type') + ' ' + veld('message')
  if (s === 'quota_exceeded') return 'tegoed'
  if (status === 402 || /payment_required|paid_plan|library voice|upgrade/.test(s + ' ' + code))
    return 'abonnement'
  if (s === 'voice_not_found' || (status === 404 && s.includes('voice'))) return 'stem'
  if (s === 'missing_permissions') return 'rechten'
  if (status === 401 || status === 403) return 'sleutel'
  if (status === 404) return 'stem'
  if (status === 429 || (status >= 500 && status < 600)) return 'druk'
  return 'onbekend'
}

/**
 * Letterlijke melding van ElevenLabs, kort (E12a): "402 payment_required: Free users cannot …".
 * Zonder bruikbare inhoud alleen de status ("HTTP 500"). Nooit de sleutel (die staat niet in een antwoord).
 */
export function foutDetail(status, data) {
  const o = alsObject(data)
  const d = o.detail
  let tekst = ''
  if (d && typeof d === 'object') {
    const code = d.status || d.code || d.type || ''
    tekst = [code, d.message].filter(Boolean).join(': ')
  } else if (typeof d === 'string') {
    tekst = d
  } else if (typeof data === 'string' && data.trim() && !data.trim().startsWith('{')) {
    tekst = data.trim()
  }
  tekst = String(tekst).replace(/\s+/g, ' ').trim()
  if (tekst.length > 140) tekst = tekst.slice(0, 137) + '…'
  return (status ? String(status) : 'HTTP ?') + (tekst ? ' ' + tekst : '')
}

function kop(sleutel) {
  return { 'xi-api-key': String(sleutel).trim() }
}

/**
 * Tegoed opvragen (E9a): GET /v1/user/subscription.
 * @returns {Promise<{gelukt:boolean, gebruikt?:number, limiet?:number, fout?:string}>}
 */
export async function haalTegoed(sleutel, http) {
  let r
  try {
    r = await http({ url: API + '/v1/user/subscription', method: 'GET', headers: kop(sleutel) })
  } catch {
    return { gelukt: false, fout: 'netwerk' }
  }
  if (!r || r.status !== 200) {
    return {
      gelukt: false,
      fout: foutSoort(r && r.status, r && r.data),
      detail: foutDetail(r && r.status, r && r.data),
    }
  }
  const d = alsObject(r.data)
  return { gelukt: true, gebruikt: Number(d.character_count) || 0, limiet: Number(d.character_limit) || 0 }
}

/**
 * Sleutel en stem controleren (E1a): eerst het tegoed (sleutel), dan de stem
 * (GET /v1/voices/<id>). Mist de sleutel alleen een toestemming om het
 * tegoed of de stem te lezen, dan geldt hij wel (tegoed dan onbekend).
 * @returns {Promise<{geldig:boolean, gebruikt?:number|null, limiet?:number|null, fout?:string}>}
 */
export async function controleerSleutel(sleutel, stem, http) {
  if (!String(sleutel || '').trim()) return { geldig: false, fout: 'sleutel' }
  const tegoed = await haalTegoed(sleutel, http)
  if (!tegoed.gelukt && tegoed.fout !== 'rechten') return { geldig: false, fout: tegoed.fout }
  let r
  try {
    r = await http({
      url: API + '/v1/voices/' + encodeURIComponent(schoneStem(stem)),
      method: 'GET',
      headers: kop(sleutel),
    })
  } catch {
    return { geldig: false, fout: 'netwerk' }
  }
  if (!r || r.status !== 200) {
    const soort = foutSoort(r && r.status, r && r.data)
    if (soort !== 'rechten')
      return { geldig: false, fout: soort, detail: foutDetail(r && r.status, r && r.data) }
  }
  // E13b: korte proefzin met deze stem. Lukt die niet (bijv. stem alleen met een betaald
  // abonnement, of tegoed op), dan blijft de sleutel geldig (bewaarde stemmen blijven bruikbaar),
  // maar krijgt de stem een waarschuwing (stemFout + detail).
  let stemFout = null
  let detail = null
  try {
    await maakStem(PROEFZIN, stem, sleutel, http)
  } catch (err) {
    stemFout = (err && err.soort) || 'onbekend'
    detail = (err && err.detail) || null
  }
  // Tegoed na de proefzin opnieuw opvragen (anders staat er 10 tekens te veel).
  const na = tegoed.gelukt && !stemFout ? await haalTegoed(sleutel, http) : tegoed
  const t = na.gelukt ? na : tegoed
  return {
    geldig: true,
    gebruikt: t.gelukt ? t.gebruikt : null,
    limiet: t.gelukt ? t.limiet : null,
    stemFout,
    detail,
  }
}

/** Fout met een soort ('sleutel', 'tegoed', 'stem', 'druk', 'netwerk', 'geenAudio', 'onbekend'). */
function elevenFout(soort, detail = null) {
  const e = new Error('ElevenLabs: ' + soort)
  e.soort = soort
  e.detail = detail
  return e
}

/**
 * Eén tekst laten uitspreken (E5a). http moet de mp3 als base64 teruggeven
 * (data). Gooit een fout met `.soort` als het mislukt.
 * @returns {Promise<string>} mp3 als base64
 */
export async function maakStem(tekst, stem, sleutel, http) {
  let r
  try {
    r = await http({
      url: API + '/v1/text-to-speech/' + encodeURIComponent(schoneStem(stem)),
      method: 'POST',
      headers: { ...kop(sleutel), 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: { text: String(tekst), model_id: MODEL, voice_settings: STEM_INSTELLINGEN },
      binair: true,
    })
  } catch {
    throw elevenFout('netwerk')
  }
  if (!r || r.status !== 200) {
    throw elevenFout(foutSoort(r && r.status, r && r.data), foutDetail(r && r.status, r && r.data))
  }
  const data = typeof r.data === 'string' ? r.data : ''
  if (data.length < 100) throw elevenFout('geenAudio')
  return data
}

// --- Tekst en sleutel per POI (E2a, E4a) -------------------------------------

/** Wat ElevenLabs bij een POI uitspreekt: naam + toelichting, of '' zonder toelichting. */
export function elevenTekst(poi, samenvattingen) {
  if (!poi) return ''
  return tekstMetNaam(poi.label, leesbareToelichting(poi, samenvattingen))
}

// FNV-1a 32 bits met een eigen beginwaarde, als hex.
function fnv(tekst, begin) {
  let h = begin >>> 0
  for (let i = 0; i < tekst.length; i += 1) {
    h ^= tekst.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

/**
 * Vaste sleutel (= bestandsnaam zonder .mp3) voor stem + model + tekst (E4a):
 * twee vingerafdrukken en de lengte, dus geen botsingen in de praktijk.
 */
export function stemSleutel(stem, tekst, model = MODEL) {
  const alles = schoneStem(stem) + '|' + model + '|' + String(tekst || '')
  return fnv(alles, 0x811c9dc5) + fnv(alles, 0x050c5d1f) + '-' + alles.length.toString(36)
}

/** Heeft deze POI een eigen mp3 (die houdt hij, E6a)? */
export function heeftEigenAudio(poi) {
  return !!(
    poi &&
    ((poi.audioLokaal && poi.audioLokaal.url) || /^https?:\/\//i.test(String(poi.mp3 || '').trim()))
  )
}

/**
 * POI's waarvoor een ElevenLabs-stem kan worden gemaakt, met tekst en sleutel.
 * Niet: POI's met een eigen mp3 en POI's zonder toelichting.
 * @param {Array<object>} pois
 * @param {Object} samenvattingen
 * @param {string} stem
 * @param {Set<string>|Object} bewaard - sleutels die al als mp3 bewaard zijn
 * @returns {Array<{id, label, tekst, sleutel, tekens:number, bewaard:boolean}>}
 */
export function kandidaten(pois, samenvattingen, stem, bewaard) {
  const heeft = (k) => (bewaard instanceof Set ? bewaard.has(k) : !!(bewaard && bewaard[k]))
  const uit = []
  ;(pois || []).forEach((p) => {
    if (heeftEigenAudio(p)) return
    const tekst = elevenTekst(p, samenvattingen)
    if (!tekst) return
    const sleutel = stemSleutel(stem, tekst)
    uit.push({ id: p.id, label: p.label, tekst, sleutel, tekens: tekst.length, bewaard: heeft(sleutel) })
  })
  return uit
}

/** Nog te maken: aantal POI's en tekens (dezelfde tekst één keer). */
export function nogTeMaken(lijst) {
  const gezien = new Set()
  const te = []
  ;(lijst || []).forEach((k) => {
    if (k.bewaard || gezien.has(k.sleutel)) return
    gezien.add(k.sleutel)
    te.push(k)
  })
  return { lijst: te, aantal: te.length, tekens: te.reduce((s, k) => s + k.tekens, 0) }
}

// Afstand in "graden" (genoeg om het dichtstbijzijnde routepunt te vinden).
function kwadraat(a, b) {
  const dx = (a.lng - b.lng) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180))
  const dy = a.lat - b.lat
  return dx * dx + dy * dy
}

/**
 * Volgorde langs de route (E9a "de eerste POI's"): index van het dichtstbijzijnde
 * routepunt. Zonder route of positie blijft de volgorde zoals hij was.
 * @param {Array<{id}>} lijst - kandidaten
 * @param {Array<{id,lat,lng}>} pois
 * @param {Array<{lat,lng}>|null} routePunten
 */
export function langsRoute(lijst, pois, routePunten) {
  if (!Array.isArray(routePunten) || routePunten.length === 0) return [...(lijst || [])]
  const poiVan = new Map((pois || []).map((p) => [p.id, p]))
  const plek = (k) => {
    const p = poiVan.get(k.id)
    if (!p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return Infinity
    let beste = Infinity
    let index = Infinity
    routePunten.forEach((r, i) => {
      const d = kwadraat(p, r)
      if (d < beste) {
        beste = d
        index = i
      }
    })
    return index
  }
  return (lijst || [])
    .map((k, i) => ({ k, i, plek: plek(k) }))
    .sort((a, b) => a.plek - b.plek || a.i - b.i)
    .map((x) => x.k)
}

/**
 * Eerste POI's (in de gegeven volgorde) die samen binnen het tegoed passen (E9a).
 * Stopt bij de eerste die niet past, zodat het echt "de eerste" zijn.
 * @returns {{lijst:Array, aantal:number, tekens:number}}
 */
export function kiesBinnenTegoed(lijst, over) {
  const uit = []
  let tekens = 0
  for (const k of lijst || []) {
    if (tekens + k.tekens > over) break
    uit.push(k)
    tekens += k.tekens
  }
  return { lijst: uit, aantal: uit.length, tekens }
}

/** Resterend tegoed (tekens), of null als onbekend. */
export function tegoedOver(t) {
  if (!t || !Number.isFinite(t.gebruikt) || !Number.isFinite(t.limiet) || t.limiet <= 0) return null
  return Math.max(0, t.limiet - t.gebruikt)
}

/**
 * Stemmen maken, één voor één (E3a). Bij "tegoed op" of een geweigerde sleutel
 * stopt het; bij andere fouten gaat het door met de volgende.
 * @param {Array<{sleutel,tekst,tekens}>} lijst
 * @param {{stem, sleutel, http, bewaar:function(sleutel, base64):Promise, voortgang?:function, afgebroken?:function}} opts
 * @returns {Promise<{gemaakt:number, totaal:number, tekens:number, fout:?string, mislukt:number}>}
 */
export async function maakStemmen(lijst, opts) {
  let gemaakt = 0
  let tekens = 0
  let fout = null
  let detail = null
  let mislukt = 0
  for (let i = 0; i < lijst.length; i += 1) {
    if (opts.afgebroken && opts.afgebroken()) break
    if (opts.voortgang) opts.voortgang({ klaar: i, totaal: lijst.length })
    const k = lijst[i]
    try {
      const mp3 = await maakStem(k.tekst, opts.stem, opts.sleutel, opts.http)
      await opts.bewaar(k.sleutel, mp3)
      gemaakt += 1
      tekens += k.tekens
    } catch (err) {
      const soort = (err && err.soort) || 'opslag'
      mislukt += 1
      if (!fout || fout === 'druk' || fout === 'onbekend') {
        fout = soort
        detail = (err && err.detail) || null
      }
      // Heeft geen zin om door te gaan: elke volgende POI krijgt hetzelfde antwoord.
      if (['tegoed', 'sleutel', 'stem', 'abonnement'].includes(soort)) {
        mislukt += lijst.length - i - 1
        break
      }
    }
  }
  if (opts.voortgang) opts.voortgang({ klaar: lijst.length, totaal: lijst.length })
  return { gemaakt, totaal: lijst.length, tekens, fout, detail, mislukt }
}

/** "8.400" — duizendtallen met een punt (logboek, Nederlands). */
export function tekensNl(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/**
 * Logregel na het maken (E8a, E12a): "stem gemaakt: 12 van 12 (8.400 tekens)" of met de reden en
 * de letterlijke melding: "…; alleen met betaald abonnement (402 payment_required: …)".
 */
export function maakRegel(u) {
  if (!u) return null
  const reden = u.fout ? '; ' + (FOUT_NL[u.fout] || u.fout) + (u.detail ? ` (${u.detail})` : '') : ''
  return `stem gemaakt: ${u.gemaakt} van ${u.totaal} (${tekensNl(u.tekens)} tekens)${reden}`
}

export const FOUT_NL = {
  sleutel: 'sleutel geweigerd',
  tegoed: 'tegoed op',
  abonnement: 'deze stem alleen met een betaald abonnement',
  stem: 'stem niet gevonden',
  rechten: 'sleutel mist toestemming',
  druk: 'ElevenLabs te druk',
  netwerk: 'geen verbinding',
  geenAudio: 'geen geluid ontvangen',
  opslag: 'bewaren mislukt',
  onbekend: 'onbekende fout',
}

// --- Onderweg (E6a) ------------------------------------------------------------

// Afspeeladressen van de bewaarde stemmen: { <sleutel>: url }. Gezet door de app
// (elevenOpslag.js) zodra ze geladen of gemaakt zijn.
let urls = {}
// Laatste uitslag van "Stem maken" (voor het logboek bij de start van een rit). E16a (0.33.2-beta):
// ook bewaard, zodat hij na een herstart van de app (bijv. na een update) nog in het logboek komt.
export const LAATSTE_SLEUTEL = 'wikipoi.elevenlabs.laatste'
let laatsteMaak = null

export function zetStemUrls(map) {
  urls = map && typeof map === 'object' ? { ...map } : {}
}
export function stemUrls() {
  return urls
}
export function zetLaatsteMaak(u, opslag = standaardOpslag(), nu = Date.now()) {
  laatsteMaak = u
    ? {
        gemaakt: u.gemaakt,
        totaal: u.totaal,
        tekens: u.tekens,
        fout: u.fout || null,
        detail: u.detail || null,
        tijd: Number.isFinite(u.tijd) ? u.tijd : nu,
      }
    : null
  try {
    if (!opslag) return
    if (laatsteMaak) opslag.setItem(LAATSTE_SLEUTEL, JSON.stringify(laatsteMaak))
    else opslag.removeItem(LAATSTE_SLEUTEL)
  } catch {
    // opslag vol of niet beschikbaar: alleen in het geheugen
  }
}
export function leesLaatsteMaak(opslag = standaardOpslag()) {
  if (laatsteMaak) return laatsteMaak
  try {
    const o = opslag && JSON.parse(opslag.getItem(LAATSTE_SLEUTEL) || 'null')
    if (o && Number.isFinite(o.gemaakt) && Number.isFinite(o.totaal)) laatsteMaak = o
  } catch {
    // kapotte waarde: negeren
  }
  return laatsteMaak
}

/** E16a: "stem gemaakt: 4 van 4 (770 tekens) (8-12 16:10)" voor het begin van een rit. */
export function laatsteMaakRegel(u) {
  const r = maakRegel(u)
  if (!r || !Number.isFinite(u.tijd)) return r
  const d = new Date(u.tijd)
  const twee = (n) => String(n).padStart(2, '0')
  return `${r} (${d.getDate()}-${d.getMonth() + 1} ${twee(d.getHours())}:${twee(d.getMinutes())})`
}

/**
 * Welke stem bij deze POI onderweg (E6a): { url } voor de ElevenLabs-mp3, of
 * { reden } voor de telefoonstem (voor het logboek), of null als ElevenLabs
 * niet meedoet (uit, geen sleutel, eigen mp3, niets voor te lezen).
 */
export function stemVoorPoi(poi, samenvattingen, e, map = urls) {
  if (!elevenActief(e) || heeftEigenAudio(poi)) return null
  const tekst = elevenTekst(poi, samenvattingen)
  if (!tekst) return null
  const url = map[stemSleutel(e.stem, tekst)]
  return url ? { url } : { reden: 'geen stem gemaakt' }
}

/**
 * Bewaarde stemmen die met de CSV naar EuroPoi mee kunnen (0.35.0-beta, X6a):
 * per POI zonder eigen mp3 met een gemaakte stem { poi, sleutel }. Ook als
 * ElevenLabs uit staat: de stemmen zijn al gemaakt en kosten niets meer.
 *
 * @param {object[]} pois
 * @param {object} samenvattingen
 * @param {{stem?:string}|null} e - leesEleven()
 * @param {(sleutel:string)=>boolean} heeft - is deze stem bewaard?
 */
export function stemmenVoorExport(pois, samenvattingen, e, heeft) {
  if (!e || !e.stem || typeof heeft !== 'function') return []
  const uit = []
  for (const poi of pois || []) {
    if (heeftEigenAudio(poi)) continue
    const tekst = elevenTekst(poi, samenvattingen)
    if (!tekst) continue
    const sleutel = stemSleutel(e.stem, tekst)
    if (heeft(sleutel)) uit.push({ poi, sleutel })
  }
  return uit
}

/**
 * Bestandsnaam van een stem voor "Bulk audio" in EuroPoi (X6a): de pluscode
 * zonder '+' (EuroPoi vergelijkt alleen letters en cijfers), bijv.
 * "9F485822222.mp3".
 */
export function stemBestandsnaam(pluscode) {
  const code = String(pluscode || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return code ? code + '.mp3' : ''
}

/** Logregel bij de start: "ElevenLabs: stem voor 10 van 12 POI's". */
export function ritRegel(pois, samenvattingen, e, map = urls) {
  if (!elevenActief(e)) return null
  let met = 0
  let totaal = 0
  ;(pois || []).forEach((p) => {
    const s = stemVoorPoi(p, samenvattingen, e, map)
    if (!s) return
    totaal += 1
    if (s.url) met += 1
  })
  return `ElevenLabs: stem voor ${met} van ${totaal} POI's`
}
